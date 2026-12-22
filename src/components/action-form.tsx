"use client";

import { startTransition, useActionState } from "react";
export type FormState = { error?: string; ok?: string };


type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  children: React.ReactNode;
  className?: string;
};

/** Formulaire avec message d'erreur. La saisie est conservée si le serveur refuse. */
export function ActionForm({ action, submit, children, className = "space-y-4" }: Props) {
  const [state, dispatch, pending] = useActionState(action, {});
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => dispatch(data));
      }}
    >
      {children}
      {state.error && <p role="alert" className="rounded-md bg-destructive/15 p-3 text-sm text-red-300">{state.error}</p>}
      {state.ok && <p role="status" className="rounded-md bg-emerald-500/15 p-3 text-sm text-emerald-300">{state.ok}</p>}
      <button type="submit" className="h-11 w-full rounded-xl bg-lilac-300 font-bold text-night-950 disabled:opacity-60" disabled={pending}>
        {pending ? "Patientez…" : submit}
      </button>
    </form>
  );
}
