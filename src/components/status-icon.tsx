"use client";

import { CloseSquare, Message, TickSquare } from "react-iconly";

/** Petites icônes Iconly (même famille que le reste de l'appli) utilisables depuis les pages serveur. */
export function StatusIcon({ kind, size = 18 }: { kind: "ok" | "fail" | "mail"; size?: number }) {
  if (kind === "ok") return <TickSquare set="bold" size={size} primaryColor="#6ee7b7" />;
  if (kind === "fail") return <CloseSquare set="bold" size={size} primaryColor="#fca5a5" />;
  return <Message set="bold" size={size} primaryColor="#c4a4f4" />;
}
