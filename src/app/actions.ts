"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { clearFeed } from "@/lib/feed";
import { GENRES, OFFERS, OPERATORS, type OfferType } from "@/lib/offers";
import { createBeatOrder, createProposalOrder, settleOrder } from "@/lib/orders";
import { creatorProfileOf, requireAdmin, requireUser } from "@/lib/session";
import { savePreview, savePrivate, UserError } from "@/lib/storage";

export type FormState = { error?: string; ok?: string };
const { user, creatorProfile, beat, offer, saved, beatLike, request, proposal, report, order } = schema;

async function guard(fn: () => Promise<FormState | void>): Promise<FormState> {
  try {
    return (await fn()) ?? {};
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    throw e; // inclut les redirections de Next.js
  }
}

function text(form: FormData, name: string, label: string, max = 200) {
  const v = String(form.get(name) ?? "").trim();
  if (!v) throw new UserError(`Champ obligatoire : ${label}.`);
  if (v.length > max) throw new UserError(`${label} : ${max} caractères maximum.`);
  return v;
}

function phone(form: FormData, name: string, label: string) {
  const v = text(form, name, label, 30).replace(/[\s.-]/g, "");
  if (!/^(\+225|00225)?\d{10}$/.test(v)) throw new UserError(`${label} : numéro ivoirien à 10 chiffres.`);
  return v;
}

function amount(form: FormData, name: string, min: number) {
  const n = Number(form.get(name));
  if (!Number.isInteger(n) || n < min || n > 10_000_000) throw new UserError(`Prix invalide (minimum ${min} FCFA).`);
  return n;
}

const upload = (form: FormData, name: string) => {
  const f = form.get(name);
  return f instanceof File && f.size > 0 ? f : null;
};

function required(file: File | null, label: string) {
  if (!file) throw new UserError(`Fichier obligatoire : ${label}.`);
  return file;
}

async function approvedCreator() {
  const u = await requireUser("/studio");
  const profile = await creatorProfileOf(u.id);
  if (!profile) redirect("/devenir-arrangeur");
  if (profile.status === "rejected") throw new UserError("Votre profil arrangeur n'a pas été accepté.");
  return { u, profile };
}

/* Inscription */
export async function chooseArtist() {
  const u = await requireUser("/bienvenue");
  if (!u.role) await db.update(user).set({ role: "artist" }).where(eq(user.id, u.id));
  redirect("/");
}

export async function registerCreator(_: FormState, form: FormData) {
  return guard(async () => {
    const u = await requireUser("/devenir-arrangeur");
    if (await creatorProfileOf(u.id)) redirect("/studio");
    const specialties = form.getAll("specialties").map(String).filter((s) => GENRES.includes(s));
    if (!specialties.length) throw new UserError("Choisissez au moins une spécialité.");
    const payoutOperator = String(form.get("payoutOperator"));
    if (!OPERATORS.includes(payoutOperator)) throw new UserError("Choisissez votre opérateur de paiement.");
    if (!form.get("terms")) throw new UserError("Vous devez accepter les engagements.");
    const values = {
      userId: u.id,
      stageName: text(form, "stageName", "Nom d'artiste", 60),
      city: text(form, "city", "Ville", 60),
      bio: text(form, "bio", "Présentation", 500),
      specialties: specialties.join(", "),
      phone: phone(form, "phone", "Téléphone"),
      payoutOperator,
      payoutNumber: phone(form, "payoutNumber", "Numéro Mobile Money"),
      buridaNumber: String(form.get("buridaNumber") ?? "").trim() || null,
      termsAcceptedAt: new Date(),
    };
    await db.insert(creatorProfile).values(values);
    await db.update(user).set({ role: "creator" }).where(eq(user.id, u.id));
    redirect("/studio?bienvenue=1");
  });
}

/* Prods */
export async function publishBeat(_: FormState, form: FormData) {
  return guard(async () => {
    const { u } = await approvedCreator();
    const title = text(form, "title", "Titre", 80);
    const genre = String(form.get("genre"));
    if (!GENRES.includes(genre)) throw new UserError("Choisissez un genre.");
    const mood = text(form, "mood", "Ambiance", 40);
    if (!form.get("rights")) throw new UserError("Vous devez certifier détenir les droits.");
    const types = (Object.keys(OFFERS) as OfferType[]).filter((t) => form.get(`on_${t}`));
    if (!types.length) throw new UserError("Activez au moins une offre.");
    // On valide tout avant d'écrire le moindre fichier.
    const chosen = types.map((type) => ({
      type,
      price: type === "maquette" ? 0 : amount(form, `price_${type}`, OFFERS[type].min),
      upload: required(upload(form, `file_${type}`), OFFERS[type].label),
    }));
    const previewFile = await savePreview(required(upload(form, "preview"), "Extrait à écouter"));
    const files: { type: OfferType; price: number; fileName: string; file: string }[] = [];
    for (const c of chosen) {
      files.push({ type: c.type, price: c.price, fileName: c.upload.name, file: await savePrivate(c.upload, { zip: c.type === "exclusive" }) });
    }
    await db.transaction(async (tx) => {
      const [b] = await tx.insert(beat)
        .values({ creatorId: u.id, title, genre, mood, previewFile, rightsCertifiedAt: new Date() })
        .returning({ id: beat.id });
      await tx.insert(offer).values(files.map((f) => ({ ...f, beatId: b.id })));
    });
    await clearFeed();
    redirect("/studio?publie=1");
  });
}

export async function toggleSave(beatId: string) {
  const u = await requireUser(`/prods/${beatId}`);
  const where = and(eq(saved.userId, u.id), eq(saved.beatId, beatId));
  const removed = await db.delete(saved).where(where).returning();
  if (!removed.length) await db.insert(saved).values({ userId: u.id, beatId }).onConflictDoNothing();
  await clearFeed();
  revalidatePath(`/prods/${beatId}`);
  return !removed.length;
}

export async function toggleLike(beatId: string) {
  const u = await requireUser(`/prods/${beatId}`);
  const where = and(eq(beatLike.userId, u.id), eq(beatLike.beatId, beatId));
  const removed = await db.delete(beatLike).where(where).returning();
  if (!removed.length) await db.insert(beatLike).values({ userId: u.id, beatId }).onConflictDoNothing();
  await clearFeed();
  return !removed.length;
}

export async function reportBeat(_: FormState, form: FormData) {
  return guard(async () => {
    const beatId = String(form.get("beatId"));
    const u = await requireUser(`/prods/${beatId}`);
    await db.insert(report).values({ beatId, reporterId: u.id, reason: text(form, "reason", "Motif", 500) });
    return { ok: "Signalement envoyé. Merci." };
  });
}

/* Achats */
export async function buyOffer(_: FormState, form: FormData) {
  return guard(async () => {
    const beatId = String(form.get("beatId"));
    const u = await requireUser(`/prods/${beatId}`);
    const type = String(form.get("type")) as OfferType;
    if (!(type in OFFERS)) throw new UserError("Choisissez une offre.");
    if (!form.get("accept")) throw new UserError("Acceptez les conditions de la licence.");
    const id = await createBeatOrder(u.id, beatId, type);
    redirect(`/paiement/${id}`);
  });
}

export async function buyProposal(_: FormState, form: FormData) {
  return guard(async () => {
    const u = await requireUser("/demandes");
    if (!form.get("accept")) throw new UserError("Acceptez les conditions de la licence.");
    const id = await createProposalOrder(u.id, String(form.get("proposalId")));
    redirect(`/paiement/${id}`);
  });
}

export async function simulatePayment(_: FormState, form: FormData) {
  return guard(async () => {
    if (process.env.PAYMENT_MODE !== "simulation") throw new UserError("La simulation de paiement est désactivée.");
    const u = await requireUser("/moi");
    const id = String(form.get("orderId"));
    const [o] = await db.select().from(order).where(and(eq(order.id, id), eq(order.buyerId, u.id)));
    if (!o) throw new UserError("Commande introuvable.");
    await settleOrder(id, form.get("result") === "success");
    await clearFeed();
    redirect(`/paiement/${id}`);
  });
}

/* Demandes */
export async function createRequest(_: FormState, form: FormData) {
  return guard(async () => {
    const u = await requireUser("/demandes/nouvelle");
    const title = text(form, "title", "Titre", 80);
    const description = text(form, "description", "Votre idée", 1000);
    const genre = String(form.get("genre"));
    if (!GENRES.includes(genre)) throw new UserError("Choisissez un genre.");
    const budget = form.get("budget") ? amount(form, "budget", 0) : null;
    const audio = upload(form, "audio");
    const audioFile = audio ? await savePreview(audio) : null;
    const [r] = await db.insert(request).values({ artistId: u.id, title, description, genre, budget, audioFile })
      .returning({ id: request.id });
    redirect(`/demandes/${r.id}`);
  });
}

export async function sendProposal(_: FormState, form: FormData) {
  return guard(async () => {
    const { u, profile } = await approvedCreator();
    if (profile.status !== "approved") throw new UserError("Votre profil doit d'abord être vérifié.");
    const requestId = String(form.get("requestId"));
    const [r] = await db.select().from(request).where(eq(request.id, requestId));
    if (!r || r.status !== "open") throw new UserError("Cette demande est clôturée.");
    if (r.artistId === u.id) throw new UserError("C'est votre propre demande.");
    const [already] = await db.select().from(proposal).where(and(eq(proposal.requestId, requestId), eq(proposal.creatorId, u.id)));
    if (already) throw new UserError("Vous avez déjà envoyé une proposition.");
    const message = text(form, "message", "Message", 500);
    const price = amount(form, "price", 1000);
    if (!form.get("rights")) throw new UserError("Vous devez certifier détenir les droits.");
    const full = required(upload(form, "file"), "Production complète");
    const previewFile = await savePreview(required(upload(form, "preview"), "Extrait"));
    const file = await savePrivate(full, { zip: true });
    await db.insert(proposal).values({ requestId, creatorId: u.id, message, price, previewFile, file, fileName: full.name });
    revalidatePath(`/demandes/${requestId}`);
    return { ok: "Proposition envoyée." };
  });
}

/* Administration */
export async function setCreatorStatus(form: FormData) {
  await requireAdmin();
  const status = String(form.get("status"));
  if (!["approved", "rejected", "pending"].includes(status)) return;
  await db.update(creatorProfile).set({ status }).where(eq(creatorProfile.userId, String(form.get("userId"))));
  await clearFeed();
  revalidatePath("/admin");
}

export async function setBeatStatus(form: FormData) {
  await requireAdmin();
  const id = String(form.get("beatId"));
  const [b] = await db.select().from(beat).where(eq(beat.id, id));
  if (!b || b.status === "sold") return;
  await db.update(beat).set({ status: b.status === "hidden" ? "published" : "hidden" }).where(eq(beat.id, id));
  await clearFeed();
  revalidatePath("/admin");
}

export async function setSuspended(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("userId"));
  if (id === admin.id) return;
  await db.update(user).set({ suspended: form.get("suspended") === "true" }).where(eq(user.id, id));
  await clearFeed();
  revalidatePath("/admin");
}

export async function closeReport(form: FormData) {
  await requireAdmin();
  await db.update(report).set({ status: "closed" }).where(eq(report.id, String(form.get("reportId"))));
  revalidatePath("/admin");
}
