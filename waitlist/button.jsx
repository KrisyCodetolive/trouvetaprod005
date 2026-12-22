// Le mini-site utilise le formulaire partagé sans charger le kit UI complet.
export function Button({ className, ...props }) {
  return <button {...props} className={`rounded-xl bg-lilac-300 font-bold text-night-950 disabled:opacity-60 ${className}`} />;
}
