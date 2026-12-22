import { and, eq, inArray, lt, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { COMMISSION_RATE, CUSTOM_RIGHTS, OFFERS, type OfferType } from "./offers";
import { UserError } from "./storage";

const RESERVATION_MINUTES = 15;
const { order, beat, offer, proposal, request, creatorProfile, user } = schema;

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Libère les réservations dont le délai de paiement est dépassé. */
async function expireOld(tx: Tx) {
  await tx.update(order).set({ status: "failed" }).where(and(eq(order.status, "pending"), lt(order.expiresAt, new Date())));
}

async function names(tx: Tx, buyerId: string, sellerId: string) {
  const [buyer] = await tx.select().from(user).where(eq(user.id, buyerId));
  const [seller] = await tx.select().from(creatorProfile).where(eq(creatorProfile.userId, sellerId));
  if (!seller || seller.status !== "approved") throw new UserError("Ce beatmaker ne peut pas encore vendre.");
  return { buyerName: buyer.name, sellerName: seller.stageName };
}

const expiry = () => new Date(Date.now() + RESERVATION_MINUTES * 60_000);

export async function createBeatOrder(buyerId: string, beatId: string, type: OfferType) {
  return db.transaction(async (tx) => {
    await expireOld(tx);
    // Verrou sur la prod : deux acheteurs simultanés passent l'un après l'autre.
    const [b] = await tx.select().from(beat).where(eq(beat.id, beatId)).for("update");
    if (!b || b.status !== "published") throw new UserError("Cette prod n'est plus en vente.");
    if (b.creatorId === buyerId) throw new UserError("Vous ne pouvez pas acheter votre propre prod.");
    const [o] = await tx.select().from(offer).where(and(eq(offer.beatId, beatId), eq(offer.type, type)));
    if (!o) throw new UserError("Cette offre n'existe pas.");

    const pendingExclusive = await tx.select().from(order)
      .where(and(eq(order.beatId, beatId), eq(order.offerType, "exclusive"), eq(order.status, "pending")));
    if (pendingExclusive.length) {
      if (pendingExclusive[0].buyerId === buyerId && type === "exclusive") return pendingExclusive[0].id;
      throw new UserError("Cette prod est réservée pendant un paiement en cours. Réessayez dans quelques minutes.");
    }

    const free = o.price === 0;
    const [created] = await tx.insert(order).values({
      buyerId,
      sellerId: b.creatorId,
      beatId,
      offerType: type,
      title: b.title,
      ...(await names(tx, buyerId, b.creatorId)),
      price: o.price,
      commission: Math.round(o.price * COMMISSION_RATE),
      rights: OFFERS[type].rights.join("\n"),
      file: o.file,
      fileName: o.fileName,
      status: free ? "paid" : "pending",
      paidAt: free ? new Date() : null,
      expiresAt: expiry(),
    }).returning({ id: order.id });
    return created.id;
  });
}

export async function createProposalOrder(buyerId: string, proposalId: string) {
  return db.transaction(async (tx) => {
    await expireOld(tx);
    const [p] = await tx.select().from(proposal).where(eq(proposal.id, proposalId));
    if (!p) throw new UserError("Proposition introuvable.");
    const [r] = await tx.select().from(request).where(eq(request.id, p.requestId)).for("update");
    if (r.artistId !== buyerId) throw new UserError("Cette demande n'est pas la vôtre.");
    if (r.status !== "open") throw new UserError("Cette demande est clôturée.");
    const [existing] = await tx.select().from(order).where(and(eq(order.requestId, r.id), eq(order.status, "pending")));
    if (existing) {
      if (existing.proposalId === proposalId) return existing.id;
      // L'artiste a changé d'avis : on annule sa réservation précédente.
      await tx.update(order).set({ status: "failed" }).where(eq(order.id, existing.id));
    }
    const [created] = await tx.insert(order).values({
      buyerId,
      sellerId: p.creatorId,
      proposalId,
      requestId: r.id,
      offerType: "exclusive",
      title: r.title,
      ...(await names(tx, buyerId, p.creatorId)),
      price: p.price,
      commission: Math.round(p.price * COMMISSION_RATE),
      rights: CUSTOM_RIGHTS.join("\n"),
      file: p.file,
      fileName: p.fileName,
      expiresAt: expiry(),
    }).returning({ id: order.id });
    return created.id;
  });
}

/** Confirme ou refuse un paiement. Appelé par le serveur uniquement. */
export async function settleOrder(orderId: string, success: boolean) {
  return db.transaction(async (tx) => {
    await expireOld(tx);
    const [o] = await tx.select().from(order).where(eq(order.id, orderId)).for("update");
    if (!o || o.status !== "pending") throw new UserError("Ce paiement n'est plus en attente (délai dépassé ?).");
    await tx.update(order)
      .set(success ? { status: "paid", paidAt: new Date() } : { status: "failed" })
      .where(eq(order.id, orderId));
    if (!success) return;
    if (o.requestId) await tx.update(request).set({ status: "closed" }).where(eq(request.id, o.requestId));
    if (o.beatId && o.offerType === "exclusive") {
      await tx.update(beat).set({ status: "sold" }).where(eq(beat.id, o.beatId));
      await tx.update(order).set({ status: "failed" })
        .where(and(eq(order.beatId, o.beatId), ne(order.id, o.id), inArray(order.status, ["pending"])));
    }
  });
}
