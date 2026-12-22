"use server";

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { loginBackoffice, logoutBackoffice, requireBackoffice } from "@/lib/backoffice";
import { sendInvite, sendWelcome } from "@/lib/waitlist";

export async function login(form: FormData) {
  const err = await loginBackoffice(String(form.get("password") ?? ""));
  redirect(err ? `/backoffice?err=${encodeURIComponent(err)}` : "/backoffice");
}

export async function logout() {
  await logoutBackoffice();
  redirect("/backoffice");
}

/** Action groupée sur les lignes cochées : inviter / renvoyer le mail de bienvenue / supprimer. */
export async function bulk(form: FormData) {
  await requireBackoffice();
  const ids = form.getAll("ids").map(String);
  const op = String(form.get("op"));
  let msg = "Coche au moins une personne.";
  if (ids.length) {
    if (op === "invite") {
      let ok = 0;
      for (const id of ids) if (await sendInvite(id)) ok++;
      msg = `${ok}/${ids.length} invitation(s) envoyée(s).${ok < ids.length ? " Les autres ont échoué (voir les logs / la config SMTP)." : ""}`;
    } else if (op === "welcome") {
      for (const id of ids) await sendWelcome(id);
      msg = `Mail de bienvenue renvoyé à ${ids.length} personne(s).`;
    } else if (op === "delete") {
      await db.delete(schema.waitlist).where(inArray(schema.waitlist.id, ids));
      msg = `${ids.length} inscription(s) supprimée(s).`;
    }
  }
  revalidatePath("/backoffice");
  redirect(`/backoffice?msg=${encodeURIComponent(msg)}`);
}

export async function createTestLink(form: FormData) {
  await requireBackoffice();
  const name = String(form.get("name") ?? "").trim();
  if (!name || name.length > 60) redirect("/backoffice?err=Nom+invalide");
  await db.insert(schema.testLinks).values({ name });
  revalidatePath("/backoffice");
}

export async function revokeTestLink(id: string) {
  await requireBackoffice();
  await db.delete(schema.testLinks).where(eq(schema.testLinks.id, id));
  revalidatePath("/backoffice");
}
