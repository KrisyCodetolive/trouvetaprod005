import Link from "next/link";
import { getFeed } from "@/lib/feed";
import { fcfa, GENRES } from "@/lib/offers";

export const dynamic = "force-dynamic";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 60);
  const words = norm(q).split(/\s+/).filter(Boolean);
  const items = await getFeed();
  // Tous les mots doivent se retrouver dans le titre, le genre, l'ambiance, l'arrangeur ou la ville.
  const results = words.length
    ? items.filter((i) => {
        const hay = norm(`${i.title} ${i.genre} ${i.mood} ${i.creator} ${i.city}`);
        return words.every((w) => hay.includes(w));
      })
    : [];

  return (
    <div className="space-y-5 p-4 pt-6">
      <form action="/recherche" className="flex items-center gap-2">
        <input name="q" defaultValue={q} autoFocus type="search" placeholder="Titre, genre, ambiance, arrangeur…" maxLength={60}
          className="h-11 flex-1 rounded-full border border-white/20 bg-night-800 px-4 text-base outline-none focus:border-primary" />
        <button type="submit" className="h-11 rounded-full bg-primary px-4 font-semibold text-primary-foreground">Chercher</button>
      </form>

      {!q && (
        <div className="space-y-3">
          <p className="text-sm text-text-2">Genres</p>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <Link key={g} href={`/recherche?q=${encodeURIComponent(g)}`} className="rounded-full border border-white/20 px-4 py-2 text-sm">{g}</Link>
            ))}
          </div>
        </div>
      )}

      {q && (
        <p className="text-sm text-text-2">{results.length} résultat{results.length > 1 ? "s" : ""} pour « {q} »</p>
      )}
      <div className="space-y-2">
        {results.map((i) => (
          <Link key={i.id} href={`/prods/${i.id}`} className="block rounded-2xl border border-white/10 bg-night-900 p-4">
            <span className="flex items-baseline justify-between gap-3">
              <b className="truncate">{i.title}</b>
              <span className="shrink-0 text-sm text-primary">{i.minPrice ? `Dès ${fcfa(i.minPrice)}` : "Gratuit"}</span>
            </span>
            <span className="block text-sm text-text-2">{i.creator} · {i.genre} · {i.mood} · {i.city}</span>
          </Link>
        ))}
      </div>
      {q && !results.length && <p className="text-sm text-text-2">Aucune prod ne correspond. Essaie un autre mot, ou publie une demande : les arrangeurs te proposeront une prod.</p>}
    </div>
  );
}
