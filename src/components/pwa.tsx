"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    // Seulement en production : en développement le cache gênerait.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
