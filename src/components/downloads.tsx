export function Downloads({ orderId }: { orderId: string }) {
  return (
    <div className="flex gap-3">
      <a href={`/api/orders/${orderId}/fichier`} className="flex-1 rounded-md bg-primary p-3 text-center text-sm font-medium text-primary-foreground">Télécharger la prod</a>
      <a href={`/api/orders/${orderId}/contrat`} className="flex-1 rounded-md border p-3 text-center text-sm">Contrat PDF</a>
    </div>
  );
}
