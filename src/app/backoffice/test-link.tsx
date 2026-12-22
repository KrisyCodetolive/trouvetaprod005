"use client";

import { useState } from "react";
import { revokeTestLink } from "./actions";

export function TestLink({ id, name }: { id: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState("");
  async function copy() {
    const url = new URL(`/invitation/test-${id}`, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setManual(url);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <button type="button" onClick={copy} aria-live="polite" className="rounded-lg bg-white/10 px-3 py-2">
        {copied ? "Lien copié" : "Copier le lien"}
      </button>
      <form action={revokeTestLink.bind(null, id)} onSubmit={(e) => {
        if (!window.confirm(`Désactiver définitivement le lien de ${name} ?`)) e.preventDefault();
      }}>
        <button className="rounded-lg px-3 py-2 text-red-300">Révoquer</button>
      </form>
      {manual && <input aria-label="Lien à copier" readOnly value={manual} onFocus={(e) => e.target.select()} className="w-full rounded-lg bg-white/10 p-2" />}
    </div>
  );
}
