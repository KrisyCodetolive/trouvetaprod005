"use client";

import { useEffect, useState } from "react";
import { buyOffer } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Check } from "@/components/fields";
import { fcfa, OFFERS, type OfferType } from "@/lib/offers";

type Props = {
  beatId: string;
  title: string;
  creator: string;
  offers: { type: string; price: number }[];
  onClose: () => void;
};

/** Feuille qui monte du bas : l'artiste compare les offres, en choisit une, puis passe au paiement. */
export function OffersSheet({ beatId, title, creator, offers, onClose }: Props) {
  const [chosen, setChosen] = useState<string>(offers.find((o) => o.type === "standard")?.type ?? offers[0]?.type ?? "");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Offres pour ${title}`}>
      <button aria-label="Fermer" onClick={onClose} className="absolute inset-0 bg-black/60 animate-in fade-in duration-200" />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[88dvh] max-w-md overflow-y-auto rounded-t-3xl bg-night-900 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 animate-in slide-in-from-bottom duration-300">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold">{title}</h2>
            <p className="text-sm text-text-2">par {creator}</p>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl">×</button>
        </div>

        <ActionForm action={buyOffer} submit="Acheter" className="space-y-3">
          <input type="hidden" name="beatId" value={beatId} />
          {offers.map((o) => {
            const info = OFFERS[o.type as OfferType];
            if (!info) return null;
            const on = chosen === o.type;
            return (
              <label key={o.type} className={`block cursor-pointer rounded-2xl border p-4 transition-colors ${on ? "border-primary bg-primary/10" : "border-white/15"}`}>
                <span className="flex items-center gap-3">
                  <input type="radio" name="type" value={o.type} checked={on} onChange={() => setChosen(o.type)} required className="size-5 accent-primary" />
                  <b className="flex-1 text-base">{info.label}</b>
                  <b className="text-base text-primary">{fcfa(o.price)}</b>
                </span>
                <span className="mt-2 block text-sm text-text-2">{info.files}</span>
                {on && <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm">{info.rights.map((r) => <li key={r}>{r}</li>)}</ul>}
              </label>
            );
          })}
          <Check name="accept">J&apos;accepte les conditions de la licence choisie.</Check>
        </ActionForm>
      </div>
    </div>
  );
}
