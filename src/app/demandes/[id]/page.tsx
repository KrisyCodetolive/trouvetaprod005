import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { buyProposal, sendProposal } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Area, Check, Field } from "@/components/fields";
import { db, schema } from "@/db";
import { CUSTOM_RIGHTS, fcfa } from "@/lib/offers";
import { creatorProfileOf, requireUser } from "@/lib/session";

const media = (key: string) => `/api/media/${key.split("/")[1]}`;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser(`/demandes/${id}`);
  const [r] = await db.select().from(schema.request).where(eq(schema.request.id, id));
  if (!r) notFound();
  const mine = r.artistId === u.id;
  const profile = await creatorProfileOf(u.id);
  if (!mine && profile?.status !== "approved") notFound();
  const all = await db.select({ p: schema.proposal, creator: schema.creatorProfile }).from(schema.proposal)
    .innerJoin(schema.creatorProfile, eq(schema.creatorProfile.userId, schema.proposal.creatorId))
    .where(eq(schema.proposal.requestId, id)).orderBy(asc(schema.proposal.price));
  // Un arrangeur ne voit que sa propre proposition.
  const proposals = mine ? all : all.filter(({ p }) => p.creatorId === u.id);

  return (
    <div className="space-y-5 p-6">
      <div>
        <p className="text-sm text-muted-foreground">{r.genre} · {r.budget ? `Budget ${fcfa(r.budget)}` : "Budget libre"}</p>
        <h1 className="text-2xl font-bold">{r.title}</h1>
        <p className="mt-2 whitespace-pre-wrap">{r.description}</p>
      </div>
      {r.audioFile && <audio controls preload="metadata" src={media(r.audioFile)} className="w-full" />}
      {r.status === "closed" && <p className="rounded-lg border p-3 text-sm">Demande clôturée.</p>}

      <section className="space-y-4">
        <h2 className="font-semibold">{mine ? `Propositions reçues (${proposals.length})` : "Ma proposition"}</h2>
        {proposals.map(({ p, creator }) => (
          <div key={p.id} className="space-y-3 rounded-lg border p-4">
            <div className="flex justify-between"><b>{creator.stageName}</b><b className="text-primary">{fcfa(p.price)}</b></div>
            <p className="text-sm">{p.message}</p>
            <audio controls preload="none" src={media(p.previewFile)} className="w-full" />
            {mine && r.status === "open" && (
              <ActionForm action={buyProposal} submit="Choisir cette prod" className="space-y-3">
                <input type="hidden" name="proposalId" value={p.id} />
                <ul className="list-disc pl-5 text-sm text-muted-foreground">{CUSTOM_RIGHTS.map((x) => <li key={x}>{x}</li>)}</ul>
                <Check name="accept">J&apos;accepte ces conditions.</Check>
              </ActionForm>
            )}
          </div>
        ))}
      </section>

      {!mine && r.status === "open" && !proposals.length && (
        <ActionForm action={sendProposal} submit="Envoyer ma proposition">
          <input type="hidden" name="requestId" value={r.id} />
          <Area label="Ton interprétation" name="message" required maxLength={500} />
          <Field label="Extrait à écouter" name="preview" type="file" accept="audio/*" required />
          <Field label="Production complète (livrée après paiement)" name="file" type="file" accept="audio/*,.zip" required />
          <Field label="Ton prix (FCFA)" name="price" type="number" min={1000} required />
          <Check name="rights">Je certifie détenir tous les droits sur cette prod.</Check>
        </ActionForm>
      )}
    </div>
  );
}
