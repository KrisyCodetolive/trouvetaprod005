"use client";

import { createAuthClient } from "better-auth/react";
import { useState } from "react";
import { Field } from "@/components/fields";
import { Button } from "@/components/ui/button";

const client = createAuthClient();

export function LoginForm({ next, google }: { next: string; google: boolean }) {
  const [signup, setSignup] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  // Après inscription, on passe par /bienvenue pour choisir artiste ou arrangeur.
  const after = next === "/" ? "/bienvenue" : next;

  async function withGoogle() {
    setError("");
    const res = await client.signIn.social({ provider: "google", callbackURL: after, errorCallbackURL: "/connexion" });
    if (res.error) setError("La connexion Google a échoué.");
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    const res = signup
      ? await client.signUp.email({ email, password, name: String(f.get("name")) })
      : await client.signIn.email({ email, password });
    if (res.error) {
      setPending(false);
      setError(
        res.error.status === 429 ? "Trop d'essais. Patientez une minute."
        : signup && res.error.status === 422 ? "Un compte existe déjà avec cet e-mail."
        : signup ? "Inscription impossible. Mot de passe de 8 caractères minimum."
        : "E-mail ou mot de passe incorrect.",
      );
      return;
    }
    window.location.assign(after);
  }

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">{signup ? "Créer un compte" : "Se connecter"}</h1>
      <Button onClick={withGoogle} disabled={!google} variant="outline" className="h-12 w-full">
        Continuer avec Google
      </Button>
      {!google && <p className="text-xs text-muted-foreground">Google sera actif dès que les clés Google seront configurées.</p>}
      <p className="text-center text-sm text-muted-foreground">ou avec un e-mail</p>
      <form onSubmit={submit} className="space-y-4">
        {signup && <Field label="Ton nom" name="name" required autoComplete="name" />}
        <Field label="E-mail" name="email" type="email" required autoComplete="email" />
        <Field label="Mot de passe" name="password" type="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} />
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <Button type="submit" className="h-11 w-full" disabled={pending}>
          {pending ? "Patientez…" : signup ? "Créer mon compte" : "Me connecter"}
        </Button>
      </form>
      <button className="w-full text-sm underline" onClick={() => setSignup(!signup)}>
        {signup ? "J'ai déjà un compte" : "Je n'ai pas de compte"}
      </button>
    </div>
  );
}
