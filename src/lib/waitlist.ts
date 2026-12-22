import { publicOrigin } from "./app-url";
import { eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db, schema } from "@/db";
import { sendTemplate } from "./mail";

const { waitlist } = schema;

export const appUrl = () => publicOrigin() ?? "http://localhost:3100";

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 300);

export async function sendWelcome(id: string) {
  const [w] = await db.select().from(waitlist).where(eq(waitlist.id, id));
  if (!w) return;
  try {
    await sendTemplate("bienvenue", w.email, w.name);
    await db.update(waitlist).set({ welcomeSentAt: new Date(), welcomeError: null }).where(eq(waitlist.id, id));
  } catch (e) {
    console.error("[waitlist] bienvenue non envoyé", w.email, errText(e));
    await db.update(waitlist).set({ welcomeError: errText(e) }).where(eq(waitlist.id, id));
  }
}

/** Crée (une seule fois) le lien personnel du testeur et lui envoie l'invitation. */
export async function sendInvite(id: string) {
  const [w] = await db.select().from(waitlist).where(eq(waitlist.id, id));
  if (!w) return false;
  const token = w.inviteToken ?? randomBytes(24).toString("base64url");
  try {
    await sendTemplate("invitation", w.email, w.name, { lien: `${appUrl()}/invitation/${token}` });
  } catch (e) {
    console.error("[waitlist] invitation non envoyée", w.email, errText(e));
    return false;
  }
  await db.update(waitlist).set({ inviteToken: token, invitedAt: new Date() }).where(eq(waitlist.id, id));
  return true;
}
