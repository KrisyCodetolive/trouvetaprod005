"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { db, schema } from "@/db";
import { redis } from "@/lib/redis";
import { sendWelcome } from "@/lib/waitlist";
import type { FormState } from "./actions";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Max 5 inscriptions par heure et par adresse IP (si Redis est indisponible, on laisse passer). */
async function tooMany() {
  try {
    const h = await headers();
    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnu";
    const key = `rl:waitlist:${ip}`;
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, 3600);
    return n > 5;
  } catch {
    return false;
  }
}

export async function joinWaitlist(_: FormState, form: FormData): Promise<FormState> {
  if (String(form.get("website") ?? "")) return { ok: "Merci !" }; // piège à robots : champ caché rempli
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (name.length < 2 || name.length > 60) return { error: "Entre ton nom (2 à 60 caractères)." };
  if (email.length > 254 || !EMAIL.test(email)) return { error: "Cette adresse e-mail n'a pas l'air valide." };
  if (!form.get("consent")) return { error: "Coche la case pour accepter d'être recontacté(e)." };
  if (await tooMany()) return { error: "Trop de tentatives. Réessaie dans une heure." };

  const [row] = await db.insert(schema.waitlist).values({ name, email }).onConflictDoNothing().returning({ id: schema.waitlist.id });
  // déjà inscrit : même réponse (on ne révèle pas qui est inscrit) et pas de second mail
  if (row) after(() => sendWelcome(row.id));
  return { ok: `Merci ${name.split(" ")[0]} ! Ta place est réservée. Regarde ta boîte mail.` };
}
