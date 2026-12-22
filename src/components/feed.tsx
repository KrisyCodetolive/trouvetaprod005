"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bookmark, Heart, Play, Search, Send } from "react-iconly";
import { toggleLike, toggleSave } from "@/app/actions";
import { OffersSheet } from "@/components/offers-sheet";
import type { FeedItem } from "@/lib/feed";

// Trois ambiances de fond (dégradés du design system), alternées d'une prod à l'autre.
const BACKDROPS = [
  "radial-gradient(130% 65% at 15% 100%, rgb(214 190 248 / .95) 0%, rgb(139 74 227 / .55) 35%, transparent 70%), radial-gradient(90% 60% at 95% 80%, rgb(139 74 227 / .85) 0%, transparent 65%), radial-gradient(100% 70% at 50% 55%, rgb(74 29 120 / .75) 0%, transparent 72%), linear-gradient(180deg,#000 0%,#0b0614 30%,#190b2e 100%)",
  "radial-gradient(120% 60% at 85% 100%, rgb(196 164 244 / .9) 0%, rgb(139 74 227 / .5) 40%, transparent 70%), radial-gradient(90% 65% at 5% 75%, rgb(109 50 192 / .8) 0%, transparent 65%), linear-gradient(200deg,#000 0%,#0b0614 35%,#1f1236 100%)",
  "radial-gradient(75% 50% at 50% 92%, rgb(232 214 255 / .95) 0%, rgb(139 74 227 / .7) 38%, transparent 75%), radial-gradient(110% 65% at 50% 60%, rgb(74 29 120 / .7) 0%, transparent 72%), linear-gradient(180deg,#000 0%,#0b0614 45%,#190b2e 100%)",
];

const tag = (s: string) => `#${s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "")}`;

export function Feed({ items: all, savedIds, likedIds, loggedIn }: { items: FeedItem[]; savedIds: string[]; likedIds: string[]; loggedIn: boolean }) {
  const [tab, setTab] = useState<"all" | "saved">("all");
  // Photo des sauvegardes au moment où on ouvre l'onglet : une prod retirée ne disparaît pas sous les doigts.
  const [snapshot, setSnapshot] = useState<Set<string>>(new Set());
  const [sheet, setSheet] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Les navigateurs n'autorisent le son qu'après un premier toucher.
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saved, setSaved] = useState(() => new Set(savedIds));
  const [liked, setLiked] = useState(() => new Set(likedIds));
  const [counts, setCounts] = useState(() => Object.fromEntries(all.map((i) => [i.id, { saves: i.saves, likes: i.likes }])));
  const audio = useRef<HTMLAudioElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const tap = useRef<ReturnType<typeof setTimeout> | null>(null);
  const items = tab === "saved" ? all.filter((i) => snapshot.has(i.id)) : all;

  function switchTab(next: "all" | "saved") {
    if (next === tab) return;
    if (next === "saved") setSnapshot(new Set(saved));
    audio.current?.pause();
    setTab(next);
    setActive(0);
    list.current?.scrollTo({ top: 0 });
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root: list.current, threshold: 0.6 },
    );
    list.current?.querySelectorAll("[data-index]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  // Un seul lecteur : on change de source quand on swipe (un seul extrait téléchargé à la fois).
  useEffect(() => {
    const a = audio.current;
    const current = items[active];
    if (!a || !current) return;
    a.src = current.preview;
    setProgress(0);
    if (started) a.play().catch(() => {});
  }, [active, items, started]);

  function toggle() {
    const a = audio.current!;
    setStarted(true);
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }

  const bump = (id: string, key: "saves" | "likes", on: boolean) =>
    setCounts((c) => ({ ...c, [id]: { ...c[id], [key]: Math.max(0, (c[id]?.[key] ?? 0) + (on ? 1 : -1)) } }));

  async function like(id: string, only?: "add") {
    if (only === "add" && liked.has(id)) return;
    const on = await toggleLike(id);
    setLiked((prev) => { const n = new Set(prev); if (on) n.add(id); else n.delete(id); return n; });
    bump(id, "likes", on);
  }

  async function save(id: string) {
    const on = await toggleSave(id);
    setSaved((prev) => { const n = new Set(prev); if (on) n.add(id); else n.delete(id); return n; });
    bump(id, "saves", on);
  }

  // Un toucher = lecture/pause ; deux touchers = j'aime (comme sur TikTok).
  function onTap(id: string) {
    if (tap.current) {
      clearTimeout(tap.current);
      tap.current = null;
      void like(id, "add");
      return;
    }
    tap.current = setTimeout(() => {
      tap.current = null;
      toggle();
    }, 230);
  }

  async function share(item: FeedItem) {
    const url = `${location.origin}/prods/${item.id}`;
    try {
      if (navigator.share) await navigator.share({ title: `${item.title} · ${item.creator}`, url });
      else await navigator.clipboard.writeText(url);
    } catch {}
  }

  const sheetItem = all.find((i) => i.id === sheet);

  return (
    <div className="relative">
      {/* Haut de l'écran : onglets + recherche */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-center gap-5 pt-[max(0.75rem,env(safe-area-inset-top))] text-base font-semibold">
        {(["saved", "all"] as const).map((t) => (
          <button key={t} onClick={() => switchTab(t)} aria-current={tab === t ? "page" : undefined}
            className={`relative min-h-11 px-1 ${tab === t ? "text-white" : "text-white/70"}`}>
            {t === "all" ? "Pour toi" : "Sauvegardées"}
            {tab === t && <span className="absolute inset-x-0 bottom-1 mx-auto h-0.5 w-6 rounded-full bg-white" />}
          </button>
        ))}
        <Link href="/recherche" aria-label="Rechercher" className="absolute right-2 top-[max(0.75rem,env(safe-area-inset-top))] flex size-11 items-center justify-center text-white">
          <Search set="light" size={26} primaryColor="currentColor" />
        </Link>
      </div>

      <audio ref={audio} loop preload="metadata"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)} />

      <div ref={list} className="h-[calc(100dvh-3.5rem-env(safe-area-inset-bottom))] snap-y snap-mandatory overflow-y-scroll [scrollbar-width:none]">
        {!items.length && (
          <div className="fx-mesh-calm flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
            <Bookmark set="bold" size={44} primaryColor="#c4a4f4" />
            <p className="text-lg font-bold">Rien de sauvegardé</p>
            <p className="text-sm text-text-2">
              {loggedIn ? "Touche le ruban sur une prod pour la retrouver ici." : "Connecte-toi pour retrouver tes prods sauvegardées."}
            </p>
            {!loggedIn && <Link href="/connexion?next=/" className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Se connecter</Link>}
          </div>
        )}
        {items.map((item, i) => {
          const isActive = i === active;
          const isSaved = saved.has(item.id);
          const isLiked = liked.has(item.id);
          return (
            <section key={item.id} data-index={i} className="fx-grain relative h-full snap-start snap-always overflow-hidden" style={{ background: BACKDROPS[i % BACKDROPS.length] }}>
              <button onClick={() => onTap(item.id)} aria-label={playing && isActive ? "Mettre en pause" : "Écouter"} className="absolute inset-0 z-[2] flex items-center justify-center">
                {!(playing && isActive) && (
                  <span className="rounded-full bg-black/25 p-5 text-white/85"><Play set="bold" size={44} primaryColor="currentColor" /></span>
                )}
              </button>

              {!started && isActive && (
                <p className="pointer-events-none absolute inset-x-0 top-[58%] z-[3] text-center text-sm text-white/70">Touche pour écouter</p>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-1/3 bg-gradient-to-t from-black/60 to-transparent" />

              {/* Colonne d'actions à droite */}
              <div className="absolute bottom-6 right-3 z-[4] flex flex-col items-center gap-5 text-white">
                <span aria-hidden className="flex size-12 items-center justify-center rounded-full border-2 border-white bg-violet-800 text-lg font-bold">
                  {item.creator.slice(0, 1).toUpperCase()}
                </span>
                <button onClick={() => void like(item.id)} aria-label={isLiked ? "Je n'aime plus" : "J'aime"} aria-pressed={isLiked} className="flex min-h-11 min-w-11 flex-col items-center gap-1">
                  <Heart set="bold" size={34} primaryColor={isLiked ? "#c4a4f4" : "#ffffff"} />
                  <span className="text-[13px] font-semibold">{counts[item.id]?.likes ?? 0}</span>
                </button>
                <button onClick={() => void save(item.id)} aria-label={isSaved ? "Retirer des sauvegardes" : "Sauvegarder"} aria-pressed={isSaved} className="flex min-h-11 min-w-11 flex-col items-center gap-1">
                  <Bookmark set="bold" size={34} primaryColor={isSaved ? "#c4a4f4" : "#ffffff"} />
                  <span className="text-[13px] font-semibold">{counts[item.id]?.saves ?? 0}</span>
                </button>
                <button onClick={() => void share(item)} aria-label="Partager" className="flex min-h-11 min-w-11 flex-col items-center gap-1">
                  <Send set="bold" size={34} primaryColor="#ffffff" />
                  <span className="text-[13px] font-semibold">Partager</span>
                </button>
                <span aria-hidden className={`mt-1 flex size-10 items-center justify-center rounded-full border-[6px] border-night-800 bg-lilac-300 text-xs font-bold text-night-950 motion-safe:animate-[spin_6s_linear_infinite] ${playing && isActive ? "" : "[animation-play-state:paused]"}`}>
                  <span className="size-2 rounded-full bg-night-950" />
                </span>
              </div>

              {/* Texte en bas à gauche */}
              <div className="absolute bottom-4 left-3 right-20 z-[4] space-y-1.5 text-white">
                <p className="text-[17px] font-bold">@{item.creator.replace(/\s+/g, "").toLowerCase()}</p>
                <p className="text-[15px] leading-snug">{item.title}</p>
                <p className="text-[15px] font-semibold leading-snug">{item.hashtags.map(tag).join(" ")} {tag(item.city)}</p>
                <button onClick={() => setSheet(item.id)} aria-label={`Voir les offres pour ${item.title}`}
                  className="cta-offers mt-2 flex min-h-9 items-center rounded-full px-4 text-[13px] font-extrabold">
                  Voir les offres
                </button>
              </div>
            </section>
          );
        })}
      </div>

      {/* Barre de progression fine, au bord de la barre du bas */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[3px] bg-white/25" aria-hidden>
        <div className="h-full bg-white" style={{ width: `${progress * 100}%` }} />
      </div>

      {sheetItem && <OffersSheet beatId={sheetItem.id} title={sheetItem.title} creator={sheetItem.creator} offers={sheetItem.offers} onClose={() => setSheet(null)} />}
    </div>
  );
}
