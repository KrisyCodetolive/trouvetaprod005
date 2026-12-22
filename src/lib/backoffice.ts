import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { redis } from "./redis";

const COOKIE = "ttp_bo";
const MAX_AGE = 60 * 60 * 12; // 12 h

const secret = () => process.env.BETTER_AUTH_SECRET ?? "";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = createHmac("sha256", "cmp").update(a).digest();
  const y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
}

export const backofficeEnabled = () => Boolean(process.env.BACKOFFICE_PASSWORD && secret());

export async function isBackoffice() {
  if (!backofficeEnabled()) return false;
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return false;
  const [exp, sig] = c.split(".");
  return Boolean(exp && sig && Number(exp) > Date.now() && safeEqual(sig, sign(exp)));
}

export async function requireBackoffice() {
  if (!(await isBackoffice())) redirect("/backoffice");
}

/** Vérifie le mot de passe (10 essais max par 15 min et par IP) et pose le cookie signé. */
export async function loginBackoffice(password: string): Promise<string | null> {
  if (!backofficeEnabled()) return "Back-office non configuré (BACKOFFICE_PASSWORD).";
  try {
    const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnu";
    const key = `rl:bo:${ip}`;
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, 900);
    if (n > 10) return "Trop d'essais. Réessaie dans 15 minutes.";
  } catch {}
  if (!safeEqual(password, process.env.BACKOFFICE_PASSWORD!)) return "Mot de passe incorrect.";
  const exp = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE,
  });
  return null;
}

export async function logoutBackoffice() {
  (await cookies()).delete(COOKIE);
}
