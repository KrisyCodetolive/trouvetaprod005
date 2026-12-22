"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { registerCreator } from "@/app/actions";
import { Area, Check, Field } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { GENRES, OPERATORS } from "@/lib/offers";

const STEPS = ["Ton profil", "Ton paiement", "Tes engagements"];

export function Wizard({ defaultName }: { defaultName: string }) {
  const [step, setStep] = useState(0);
  const [state, dispatch, pending] = useActionState(registerCreator, {});
  const [stepError, setStepError] = useState("");
  const form = useRef<HTMLFormElement>(null);

  function next() {
    const section = form.current!.querySelector(`[data-step="${step}"]`)!;
    const invalid = [...section.querySelectorAll<HTMLInputElement>("input, textarea")].find((el) => !el.checkValidity());
    if (invalid) return invalid.reportValidity();
    if (step === 0 && !section.querySelector("input[name=specialties]:checked")) {
      return setStepError("Choisis au moins une spécialité.");
    }
    setStepError("");
    setStep(step + 1);
  }

  return (
    <div className="space-y-5 p-6">
      <div>
        <p className="text-sm text-primary">Étape {step + 1} sur {STEPS.length}</p>
        <h1 className="text-2xl font-bold">{STEPS[step]}</h1>
        <div className="mt-3 flex gap-1">
          {STEPS.map((s, i) => <div key={s} className={`h-1 flex-1 rounded ${i <= step ? "bg-primary" : "bg-muted"}`} />)}
        </div>
      </div>
      <form
        ref={form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < STEPS.length - 1) return next();
          const data = new FormData(e.currentTarget);
          startTransition(() => dispatch(data));
        }}
        className="space-y-4"
      >
        <div data-step="0" className={step === 0 ? "space-y-4" : "hidden"}>
          <Field label="Nom d'artiste" name="stageName" required maxLength={60} defaultValue={defaultName} />
          <Field label="Ville" name="city" required maxLength={60} placeholder="Abidjan" />
          <Area label="Présentation" name="bio" required maxLength={500} placeholder="Ton style, ton parcours…" />
          <div className="space-y-2">
            <Label>Spécialités</Label>
            <div className="grid grid-cols-2 gap-2">
              {GENRES.map((g) => <Check key={g} name="specialties" value={g}>{g}</Check>)}
            </div>
          </div>
        </div>
        <div data-step="1" className={step === 1 ? "space-y-4" : "hidden"}>
          <Field label="Ton numéro de téléphone" name="phone" type="tel" required placeholder="07 00 00 00 00" hint="Nous t'appelons pour vérifier ton profil." />
          <div className="space-y-1.5">
            <Label htmlFor="payoutOperator">Recevoir ton argent sur</Label>
            <select id="payoutOperator" name="payoutOperator" className="h-11 w-full rounded-md border bg-background px-3 text-sm">
              {OPERATORS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <Field label="Numéro Mobile Money" name="payoutNumber" type="tel" required placeholder="07 00 00 00 00" />
          <Field label="Numéro de membre BURIDA (facultatif)" name="buridaNumber" />
        </div>
        <div data-step="2" className={step === 2 ? "space-y-4" : "hidden"}>
          <ul className="list-disc space-y-2 rounded-lg border p-4 pl-8 text-sm">
            <li>Je ne publie que des prods dont je détiens les droits, échantillons compris.</li>
            <li>L'inscription est gratuite. La plateforme prend 5 % sur chaque vente.</li>
            <li>Une prod vendue en exclusivité est retirée de la vente.</li>
            <li>Un contenu signalé peut être masqué, et un compte suspendu.</li>
          </ul>
          <Check name="terms">J&apos;accepte ces engagements.</Check>
        </div>
        {(stepError || state.error) && <p role="alert" className="text-sm text-red-300">{stepError || state.error}</p>}
        <div className="flex gap-3">
          {step > 0 && <Button type="button" variant="outline" className="h-11 flex-1" onClick={() => setStep(step - 1)}>Retour</Button>}
          <Button type="submit" className="h-11 flex-1" disabled={pending}>
            {step < STEPS.length - 1 ? "Continuer" : pending ? "Envoi…" : "Envoyer mon inscription"}
          </Button>
        </div>
      </form>
    </div>
  );
}
