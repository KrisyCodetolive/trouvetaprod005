import { eq } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { db, schema } from "@/db";
import { contractPdf } from "@/lib/contract";
import { currentUser } from "@/lib/session";
import { filePath } from "@/lib/storage";

/** Téléchargement du fichier ou du contrat, réservé à l'acheteur d'une commande payée. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params;
  const u = await currentUser();
  if (!u) return new Response("Connexion requise", { status: 401 });
  const [o] = await db.select().from(schema.order).where(eq(schema.order.id, id));
  if (!o || o.status !== "paid" || (o.buyerId !== u.id && !u.isAdmin)) return new Response("Introuvable", { status: 404 });

  const attachment = (body: Uint8Array, type: string, name: string) =>
    new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": type,
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
        "Cache-Control": "private, no-store",
      },
    });

  if (kind === "contrat") return attachment(await contractPdf(o), "application/pdf", `contrat-${o.id.slice(0, 8)}.pdf`);
  if (kind === "fichier") {
    return attachment(await readFile(filePath(o.file)), "application/octet-stream", `${o.title}${path.extname(o.fileName)}`);
  }
  return new Response("Introuvable", { status: 404 });
}
