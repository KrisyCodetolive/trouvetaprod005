import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { buyOffer, reportBeat, toggleSave } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Area, Check } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { db, schema } from "@/db";
import { fcfa, OFFERS, type OfferType } from "@/lib/offers";
import { currentUser } from "@/lib/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [row] = await db.select({ beat: schema.beat, profile: schema.creatorProfile }).from(schema.beat)
    .innerJoin(schema.creatorProfile, eq(schema.creatorProfile.userId, schema.beat.creatorId))
    .where(eq(schema.beat.id, id));
  if (!row || row.beat.status === "hidden" || row.profile.status !== "approved") notFound();
  const { beat, profile } = row;
  const u = await currentUser();
  const offers = await db.select().from(schema.offer).where(eq(schema.offer.beatId, id));
  offers.sort((a, b) => a.price - b.price);
  const isSaved = u
    ? (await db.select().from(schema.saved).where(and(eq(schema.saved.userId, u.id), eq(schema.saved.beatId, id)))).length > 0
    : false;
  const standardSold = (await db.select().from(schema.order)
    .where(and(eq(schema.order.beatId, id), eq(schema.order.offerType, "standard"), eq(schema.order.status, "paid")))).length;

  return (
    <div className="space-y-5 p-6">
      <div>
        <p className="text-sm text-muted-foreground">{beat.genre} · {beat.mood}</p>
        <h1 className="text-2xl font-bold">{beat.title}</h1>
        <p>par <b>{profile.stageName}</b> · {profile.city}</p>
        <p className="mt-1 text-sm text-muted-foreground">{profile.bio}</p>
      </div>
      <audio controls preload="metadata" src={`/api/media/${beat.previewFile.split("/")[1]}`} className="w-full" />
      <form action={async () => { "use server"; await toggleSave(id); }}>
        <Button type="submit" variant="outline" className="w-full">{isSaved ? "Retirer de mes sauvegardes" : "Sauvegarder"}</Button>
      </form>

      {beat.status === "sold" ? (
        <p className="rounded-lg border p-4">Cette prod a été vendue en exclusivité.</p>
      ) : (
        <ActionForm action={buyOffer} submit="Continuer">
          <input type="hidden" name="beatId" value={id} />
          <h2 className="font-semibold">Choisis ton offre</h2>
          {offers.map((o) => {
            const info = OFFERS[o.type as OfferType];
            return (
              <label key={o.type} className="block rounded-lg border p-4 has-checked:border-primary">
                <span className="flex items-center gap-3">
                  <input type="radio" name="type" value={o.type} required className="size-4 accent-primary" />
                  <b className="flex-1">{info.label}</b>
                  <b className="text-primary">{fcfa(o.price)}</b>
                </span>
                <span className="mt-2 block text-sm text-muted-foreground">{info.files}</span>
                <ul className="mt-1 list-disc pl-5 text-sm">{info.rights.map((r) => <li key={r}>{r}</li>)}</ul>
                {o.type === "exclusive" && standardSold > 0 && (
                  <span className="mt-2 block text-sm text-primary">Licences Standard déjà vendues : {standardSold}</span>
                )}
              </label>
            );
          })}
          <Check name="accept">J&apos;accepte les conditions de la licence choisie.</Check>
        </ActionForm>
      )}

      <details className="text-sm">
        <summary className="cursor-pointer text-muted-foreground">Signaler cette prod</summary>
        <ActionForm action={reportBeat} submit="Envoyer le signalement" className="mt-3 space-y-3">
          <input type="hidden" name="beatId" value={id} />
          <Area label="Pourquoi ?" name="reason" required maxLength={500} />
        </ActionForm>
      </details>
    </div>
  );
}
