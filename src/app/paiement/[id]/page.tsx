import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { simulatePayment } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Downloads } from "@/components/downloads";
import { db, schema } from "@/db";
import { fcfa } from "@/lib/offers";
import { requireUser } from "@/lib/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser(`/paiement/${id}`);
  const [o] = await db.select().from(schema.order).where(and(eq(schema.order.id, id), eq(schema.order.buyerId, u.id)));
  if (!o) notFound();
  const expired = o.status === "pending" && o.expiresAt < new Date();

  return (
    <div className="space-y-5 p-6">
      <h1 className="text-2xl font-bold">{o.status === "paid" ? "C'est à toi !" : "Paiement"}</h1>
      <div className="rounded-lg border p-4">
        <p className="font-semibold">{o.title}</p>
        <p className="text-sm text-muted-foreground">par {o.sellerName}</p>
        <p className="mt-2 text-xl font-bold text-primary">{fcfa(o.price)}</p>
      </div>
      {o.status === "paid" && <Downloads orderId={o.id} />}
      {(o.status === "failed" || expired) && <p>Le paiement n&apos;a pas abouti. Tu n&apos;as pas été débité.</p>}
      {o.status === "pending" && !expired && (
        process.env.PAYMENT_MODE === "simulation" ? (
          <div className="space-y-3">
            <p className="rounded-lg border border-primary/50 p-4 text-sm">
              <b>Mode test :</b> aucun argent n&apos;est débité. La prod est réservée 15 minutes.
            </p>
            <ActionForm action={simulatePayment} submit="Simuler un paiement réussi">
              <input type="hidden" name="orderId" value={o.id} />
              <input type="hidden" name="result" value="success" />
            </ActionForm>
            <ActionForm action={simulatePayment} submit="Simuler un échec">
              <input type="hidden" name="orderId" value={o.id} />
              <input type="hidden" name="result" value="failure" />
            </ActionForm>
          </div>
        ) : <p>Le paiement Mobile Money n&apos;est pas encore disponible.</p>
      )}
      <Link href="/moi" className="block text-center underline">Mes achats</Link>
    </div>
  );
}
