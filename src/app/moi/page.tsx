import { and, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { Downloads } from "@/components/downloads";
import { db, schema } from "@/db";
import { fcfa } from "@/lib/offers";
import { creatorProfileOf, requireUser } from "@/lib/session";
import { SignOut } from "./sign-out";

export default async function Page() {
  const u = await requireUser("/moi");
  const { order } = schema;
  const [purchases, profile] = await Promise.all([
    db.select().from(order).where(and(eq(order.buyerId, u.id), eq(order.status, "paid"))).orderBy(desc(order.paidAt)),
    creatorProfileOf(u.id),
  ]);
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-violet-800 text-2xl font-bold">{u.name.slice(0, 1).toUpperCase()}</span>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold">{u.name}</h1>
          <p className="truncate text-sm text-text-2">{u.email}</p>
        </div>
      </div>
      <section className="space-y-3">
        <h2 className="font-semibold">Mes achats ({purchases.length})</h2>
        {purchases.map((o) => (
          <div key={o.id} className="space-y-2 rounded-2xl border border-white/10 bg-night-900 p-3">
            <p>{o.title} · {o.sellerName} · {fcfa(o.price)}</p>
            <Downloads orderId={o.id} />
          </div>
        ))}
        {!purchases.length && <p className="text-sm text-text-2">Tes achats apparaîtront ici, avec le téléchargement et le contrat.</p>}
      </section>
      {!profile && (
        <Link href="/devenir-arrangeur" className="block rounded-2xl border border-white/15 p-4">
          <b>Tu produis des prods ?</b>
          <span className="block text-sm text-text-2">Deviens arrangeur et vends tes instrus.</span>
        </Link>
      )}
      {u.isAdmin && <Link href="/admin" className="block underline">Administration</Link>}
      <div className="flex gap-4 text-sm text-muted-foreground">
        <Link href="/mentions-legales" className="underline">Mentions légales</Link>
        <Link href="/confidentialite" className="underline">Confidentialité</Link>
      </div>
      <SignOut />
    </div>
  );
}
