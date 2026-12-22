import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { isBackoffice } from "@/lib/backoffice";

/** Neutralise les formules Excel (=, +, -, @) et protège les guillemets. */
const cell = (v: string | Date | null) => {
  let s = v instanceof Date ? v.toISOString() : (v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  if (!(await isBackoffice())) return new Response("Non autorisé", { status: 401 });
  const rows = await db.select().from(schema.waitlist).orderBy(desc(schema.waitlist.createdAt));
  const lines = [["Nom", "Email", "Inscrit le", "Mail bienvenue", "Invité le", "Lien ouvert le"].join(",")];
  for (const r of rows) lines.push([r.name, r.email, r.createdAt, r.welcomeSentAt, r.invitedAt, r.inviteOpenedAt].map(cell).join(","));
  return new Response("﻿" + lines.join("\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="liste-attente.csv"', "cache-control": "no-store" },
  });
}
