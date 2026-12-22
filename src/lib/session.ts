import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { auth } from "./auth";

/** Utilisateur connecté, relu en base pour que rôle et suspension soient toujours à jour. */
export async function currentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const [u] = await db.select().from(schema.user).where(eq(schema.user.id, session.user.id));
  return u && !u.suspended ? u : null;
}

export async function requireUser(next = "/") {
  const u = await currentUser();
  if (!u) redirect(`/connexion?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireAdmin() {
  const u = await requireUser("/admin");
  if (!u.isAdmin) redirect("/");
  return u;
}

export async function creatorProfileOf(userId: string) {
  const [p] = await db.select().from(schema.creatorProfile).where(eq(schema.creatorProfile.userId, userId));
  return p ?? null;
}
