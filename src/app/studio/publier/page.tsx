import { redirect } from "next/navigation";
import { publishBeat } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Check, Field, GenreSelect } from "@/components/fields";
import { OFFERS, type OfferType } from "@/lib/offers";
import { creatorProfileOf, requireUser } from "@/lib/session";

export default async function Page() {
  const u = await requireUser("/studio/publier");
  if (!(await creatorProfileOf(u.id))) redirect("/devenir-arrangeur");
  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Publier une prod</h1>
      <ActionForm action={publishBeat} submit="Publier">
        <Field label="Titre" name="title" required maxLength={80} />
        <GenreSelect />
        <Field label="Ambiance" name="mood" required maxLength={40} placeholder="Festif, mélancolique…" />
        <Field label="Extrait à écouter" name="preview" type="file" accept="audio/*" required hint="Les 60 premières secondes seront publiques. Ajoute ta signature audio." />
        {(Object.keys(OFFERS) as OfferType[]).map((type) => (
          <fieldset key={type} className="space-y-3 rounded-lg border p-4">
            <Check name={`on_${type}`}><b>Offre {OFFERS[type].label}</b><br /><span className="text-muted-foreground">{OFFERS[type].files}</span></Check>
            {type !== "maquette" && (
              <Field label="Prix (FCFA)" name={`price_${type}`} type="number" min={OFFERS[type].min} defaultValue={OFFERS[type].suggested} hint={`Minimum ${OFFERS[type].min} FCFA`} />
            )}
            <Field label={`Fichier livré (${OFFERS[type].label})`} name={`file_${type}`} type="file" accept={type === "exclusive" ? "audio/*,.zip" : "audio/*"} />
          </fieldset>
        ))}
        <Check name="rights">Je certifie détenir tous les droits sur cette prod, échantillons compris.</Check>
      </ActionForm>
    </div>
  );
}
