import { desc, eq } from "drizzle-orm";
import { closeReport, setBeatStatus, setCreatorStatus, setSuspended } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { db, schema } from "@/db";
import { fcfa } from "@/lib/offers";
import { requireAdmin } from "@/lib/session";

function Act({ action, fields, label }: { action: (f: FormData) => Promise<void>; fields: Record<string, string>; label: string }) {
  return (
    <form action={action}>
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <Button type="submit" size="sm" variant="outline">{label}</Button>
    </form>
  );
}

export default async function Page() {
  const admin = await requireAdmin();
  const { creatorProfile, beat, report, order, user } = schema;
  const [creators, beats, reports, sales, users] = await Promise.all([
    db.select().from(creatorProfile).orderBy(desc(creatorProfile.createdAt)),
    db.select().from(beat).orderBy(desc(beat.createdAt)),
    db.select({ report, title: beat.title }).from(report).innerJoin(beat, eq(beat.id, report.beatId)).where(eq(report.status, "open")),
    db.select().from(order).where(eq(order.status, "paid")).orderBy(desc(order.paidAt)),
    db.select().from(user).orderBy(desc(user.createdAt)),
  ]);
  return (
    <div className="space-y-8 p-6">
      <h1 className="text-2xl font-bold">Administration</h1>
      <section className="space-y-3">
        <h2 className="font-semibold">Arrangeurs à vérifier ({creators.filter((c) => c.status === "pending").length})</h2>
        {creators.map((c) => (
          <div key={c.userId} className="space-y-2 rounded-lg border p-3 text-sm">
            <p><b>{c.stageName}</b> · {c.city} · {c.status}</p>
            <p>Tél. {c.phone} · {c.payoutOperator} {c.payoutNumber}</p>
            <div className="flex gap-2">
              {c.status !== "approved" && <Act action={setCreatorStatus} fields={{ userId: c.userId, status: "approved" }} label="Valider" />}
              {c.status !== "rejected" && <Act action={setCreatorStatus} fields={{ userId: c.userId, status: "rejected" }} label="Refuser" />}
            </div>
          </div>
        ))}
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">Signalements ({reports.length})</h2>
        {reports.map(({ report: r, title }) => (
          <div key={r.id} className="space-y-2 rounded-lg border p-3 text-sm">
            <p><b>{title}</b> : {r.reason}</p>
            <div className="flex gap-2">
              <Act action={setBeatStatus} fields={{ beatId: r.beatId }} label="Masquer / réafficher" />
              <Act action={closeReport} fields={{ reportId: r.id }} label="Clore" />
            </div>
          </div>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Productions ({beats.length})</h2>
        {beats.map((b) => (
          <div key={b.id} className="flex items-center justify-between gap-2 rounded-lg border p-3 text-sm">
            <span>{b.title} · {b.status}</span>
            {b.status !== "sold" && <Act action={setBeatStatus} fields={{ beatId: b.id }} label={b.status === "hidden" ? "Réafficher" : "Masquer"} />}
          </div>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Ventes ({sales.length})</h2>
        {sales.map((s) => <p key={s.id} className="text-sm">{s.title} · {s.sellerName} → {s.buyerName} · {fcfa(s.price)} (commission {s.commission})</p>)}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Comptes ({users.length})</h2>
        {users.map((x) => (
          <div key={x.id} className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate">{x.email}{x.suspended ? " (suspendu)" : ""}</span>
            {x.id !== admin.id && <Act action={setSuspended} fields={{ userId: x.id, suspended: String(!x.suspended) }} label={x.suspended ? "Réactiver" : "Suspendre"} />}
          </div>
        ))}
      </section>
    </div>
  );
}
