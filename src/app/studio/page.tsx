import { and, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { db, schema } from "@/db";
import { fcfa } from "@/lib/offers";
import { creatorProfileOf, requireUser } from "@/lib/session";

const STATUS: Record<string, string> = { published: "En ligne", hidden: "Masquée", sold: "Vendue en exclusivité" };

export default async function Page() {
  const u = await requireUser("/studio");
  const profile = await creatorProfileOf(u.id);
  if (!profile) {
    // Pour les artistes : espace pas encore ouvert.
    return (
      <div className="fx-mesh-calm flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center gap-4 px-8 text-center">
        <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">Bientôt</span>
        <h1 className="text-2xl font-bold">Le Studio arrive</h1>
        <p className="text-text-2">Bientôt, tu pourras poser ta voix directement sur les prods que tu aimes, sans quitter l&apos;appli.</p>
        <p className="text-sm text-text-3">On te prévient dès que c&apos;est ouvert.</p>
      </div>
    );
  }
  const [beats, sales, proposals] = await Promise.all([
    db.select().from(schema.beat).where(eq(schema.beat.creatorId, u.id)).orderBy(desc(schema.beat.createdAt)),
    db.select().from(schema.order).where(and(eq(schema.order.sellerId, u.id), eq(schema.order.status, "paid"))).orderBy(desc(schema.order.paidAt)),
    db.select({ p: schema.proposal, r: schema.request }).from(schema.proposal)
      .innerJoin(schema.request, eq(schema.request.id, schema.proposal.requestId))
      .where(eq(schema.proposal.creatorId, u.id)).orderBy(desc(schema.proposal.createdAt)),
  ]);
  const income = sales.reduce((sum, s) => sum + s.price - s.commission, 0);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">{profile.stageName}</h1>
        <p className="text-sm text-muted-foreground">{profile.city} · {profile.specialties}</p>
      </div>
      {profile.status === "pending" && (
        <p className="rounded-lg border border-primary/50 p-4 text-sm">
          <b>Inscription reçue.</b> Nous vérifions ton numéro. Tu peux déjà publier : tes prods apparaîtront dès que ton profil sera validé.
        </p>
      )}
      {profile.status === "rejected" && <p className="rounded-lg border border-red-500/50 p-4 text-sm">Ton profil n&apos;a pas été accepté.</p>}
      {profile.status !== "rejected" && (
        <Link href="/studio/publier" className="block rounded-md bg-primary p-3 text-center font-medium text-primary-foreground">Publier une prod</Link>
      )}
      <section className="space-y-2">
        <h2 className="font-semibold">Mes prods ({beats.length})</h2>
        {beats.map((b) => (
          <div key={b.id} className="flex items-center justify-between rounded-lg border p-3">
            <span>{b.title}</span><Badge variant="secondary">{STATUS[b.status]}</Badge>
          </div>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Mes ventes ({sales.length}) · {income.toLocaleString("fr-FR")} FCFA pour toi</h2>
        {sales.map((s) => (
          <div key={s.id} className="rounded-lg border p-3 text-sm">{s.title} · {s.buyerName} · {fcfa(s.price)}</div>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Mes propositions ({proposals.length})</h2>
        {proposals.map(({ p, r }) => (
          <Link key={p.id} href={`/demandes/${r.id}`} className="block rounded-lg border p-3 text-sm">{r.title} · {fcfa(p.price)}</Link>
        ))}
      </section>
    </div>
  );
}
