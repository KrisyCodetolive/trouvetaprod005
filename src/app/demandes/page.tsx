import { count, desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { db, schema } from "@/db";
import { fcfa } from "@/lib/offers";
import { creatorProfileOf, currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Page() {
  const u = await currentUser();
  if (!u) {
    return (
      <div className="fx-mesh-calm flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center gap-4 px-8 text-center">
        <h1 className="text-2xl font-bold">Tes demandes</h1>
        <p className="text-text-2">Connecte-toi pour retrouver tes idées et les propositions des beatmakers.</p>
        <Link href="/connexion?next=/demandes" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Se connecter</Link>
      </div>
    );
  }
  const { request, proposal } = schema;
  const profile = await creatorProfileOf(u.id);
  const mine = await db.select().from(request).where(eq(request.artistId, u.id)).orderBy(desc(request.createdAt)).limit(100);
  const counts = mine.length
    ? await db.select({ requestId: proposal.requestId, n: count() }).from(proposal).where(inArray(proposal.requestId, mine.map((r) => r.id))).groupBy(proposal.requestId)
    : [];
  const received = (id: string) => counts.find((c) => c.requestId === id)?.n ?? 0;
  // Les arrangeurs validés voient aussi les demandes ouvertes des artistes.
  const open = profile?.status === "approved"
    ? (await db.select().from(request).where(eq(request.status, "open")).orderBy(desc(request.createdAt)).limit(100)).filter((r) => r.artistId !== u.id)
    : [];

  return (
    <div className="space-y-6 p-4 pt-6">
      <div>
        <h1 className="text-2xl font-bold">Mes demandes</h1>
        <p className="text-sm text-text-2">Tes idées et les propositions des beatmakers. Pour une nouvelle idée, touche le micro en bas.</p>
      </div>

      <section className="space-y-2">
        {mine.map((r) => {
          const n = received(r.id);
          return (
            <Link key={r.id} href={`/demandes/${r.id}`} className="block rounded-2xl border border-white/10 bg-night-900 p-4">
              <span className="flex items-start justify-between gap-2">
                <b className="min-w-0 truncate">{r.title}</b>
                {r.status === "closed" ? <Badge variant="secondary">Clôturée</Badge> : n > 0 ? <Badge>{n} proposition{n > 1 ? "s" : ""}</Badge> : <Badge variant="secondary">En attente</Badge>}
              </span>
              <span className="mt-1 block text-sm text-text-2">{r.genre} · {r.budget ? `Budget ${fcfa(r.budget)}` : "Budget libre"} · {r.createdAt.toLocaleDateString("fr-FR")}</span>
            </Link>
          );
        })}
        {!mine.length && (
          <div className="rounded-2xl border border-dashed border-white/20 p-6 text-center text-sm text-text-2">
            Aucune demande pour le moment. Touche le micro en bas pour fredonner ta première idée.
          </div>
        )}
      </section>

      {open.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Demandes ouvertes aux arrangeurs</h2>
          {open.map((r) => (
            <Link key={r.id} href={`/demandes/${r.id}`} className="block rounded-2xl border border-white/10 bg-night-900 p-4">
              <span className="flex justify-between gap-2"><b>{r.title}</b><Badge variant="secondary">{r.genre}</Badge></span>
              <span className="block text-sm text-text-2">{r.budget ? `Budget ${fcfa(r.budget)}` : "Budget libre"}</span>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
