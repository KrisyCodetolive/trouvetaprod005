"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { PosterArt } from "./poster-art";
import { LandingSound } from "./landing-sound";
import type { joinWaitlist } from "@/app/waitlist-actions";
import { StatusIcon } from "@/components/status-icon";
import { LOGO_DOT, LOGO_LETTERS, LOGO_SHADOW } from "@/components/logo-paths";

// Du sommet vers la base. Les coordonnées indiquent le centre horizontal,
// le haut et la largeur de chaque portrait dans l’affiche.
const PORTRAITS = [
  [2, 24, 13, 32, 2],
  [3, 75, 13, 32, 2],
  [4, 50,  3, 36, 3],
  [6, 12, 42, 26, 4],
  [1, 89, 42, 26, 4],
  [7, 25, 55, 30, 5],
  [9, 82, 56, 34, 5],
  [5, 59, 46, 27, 6],
  [8, 43, 48, 35, 7],
].map(([id, x, top, w, depth]) => ({ src: `/arrangeurs/a${id}.webp`, x, top, w, depth }));

const MESSAGES = [
  "30 secondes pour trouver, convaincre un artiste et vendre ta prod.",
  "Ta prod mérite mieux qu'une discussion WhatsApp.",
  "Les artistes de Côte d'Ivoire t'attendent.",
];
const STEP = 40; // ms entre deux lettres
const HOLD = 2400; // lecture
const FADE = 500; // dissolution dans le flou

/**
 * Texte qui apparaît lettre par lettre avec un flou de mouvement, puis se dissout dans le flou.
 * Le décalage de chaque lettre est géré par le CSS (et non par des minuteurs JavaScript) :
 * le texte reste fluide et visible même sur un téléphone lent.
 */
function Typewriter({ still }: { still: boolean }) {
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const msg = MESSAGES[i];

  useEffect(() => {
    if (still) return;
    const end = msg.length * STEP + 500 + HOLD;
    const a = setTimeout(() => setLeaving(true), end);
    const b = setTimeout(() => { setLeaving(false); setI((x) => (x + 1) % MESSAGES.length); }, end + FADE);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [i, still, msg]);

  const hot = msg.startsWith("30 secondes") ? "30 secondes".length : 0;
  let k = 0;
  const message = still ? MESSAGES[0] : msg;
  return (
    <p aria-hidden key={i} className={`mx-auto max-w-3xl text-balance text-[26px] font-extrabold leading-[1.12] tracking-tight transition-[filter,opacity] duration-500 md:text-4xl lg:text-5xl ${leaving ? "opacity-0 blur-lg" : "opacity-100"}`}>
      {message.split(" ").map((w, wi, all) => (
        <Fragment key={wi}>
          <span className="inline-block whitespace-nowrap">
            {[...w].map((ch) => {
              const idx = k++;
              return (
                <span key={idx} className={`inline-block ${idx < hot ? "text-lilac-300" : ""} ${still ? "" : "blur-in"}`} style={still ? undefined : { animationDelay: `${idx * STEP}ms` }}>{ch}</span>
              );
            })}
          </span>
          {wi < all.length - 1 && (k++, " ")}
        </Fragment>
      ))}
    </p>
  );
}

/** Écran de chargement : la carte du logo apparaît, l'ombre se déploie, les lettres semblent sortir de l'écran puis passent devant. */
const CARD_VIEWBOX = "-46.5 -103.5 560 250";
function Splash({ exiting }: { exiting: boolean }) {
  return (
    <div aria-hidden={exiting} role="status" aria-label="Chargement" className={`fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-night-950 ${exiting ? "ld-exit pointer-events-none" : ""}`}>
      <div className="absolute size-[70vmin] rounded-full bg-violet-500/30 blur-3xl" aria-hidden />
      <div className="absolute inset-0" aria-hidden><div className="fx-grain h-full w-full" /></div>
      <div className="ld-wrap relative aspect-[560/250] w-[min(78vw,440px)]">
        <div className="ld-card squircle absolute inset-0 overflow-hidden bg-mist-100 [--sq-r:2rem]">
          <svg viewBox={CARD_VIEWBOX} className="absolute inset-0 block h-full w-full" aria-hidden>
            <path className="ld-shadow" d={LOGO_SHADOW} fill="#190b2e" />
          </svg>
        </div>
        <svg viewBox={CARD_VIEWBOX} className="ld-letters-svg absolute inset-0 block h-full w-full overflow-visible" role="img" aria-label="trouvetaprod">
          <g className="ld-letters" fill="#8b4ae3">
            {LOGO_LETTERS.map((l) => <path key={l.transform} transform={l.transform} d={l.d} />)}
            <circle cx={LOGO_DOT.cx} cy={LOGO_DOT.cy} r={LOGO_DOT.r} />
          </g>
        </svg>
      </div>
    </div>
  );
}

const ALL_IMAGES = PORTRAITS.map(c => c.src);
const MIN_SPLASH = 1350; // le temps de voir l'animation du logo
const MAX_SPLASH = 6000; // on n'attend jamais plus, même si une image traîne

/** Page d'accueil des arrangeurs : un seul écran, sans défilement, façon affiche. */
type LandingProps = {
  joinAction: typeof joinWaitlist;
  loginLink?: React.ReactNode;
  footerLink?: React.ReactNode;
};

export function ArrangeurLanding({ joinAction, loginLink, footerLink }: LandingProps) {
  const soundButton = useRef<HTMLButtonElement>(null);
  const [audible, setAudible] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [calm, setCalm] = useState(false);
  const [popped, setPopped] = useState<number | null>(null);
  const [join, setJoin] = useState(false);
  const [phase, setPhase] = useState<"loading" | "exit" | "done">("loading");

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => { setCalm(rm.matches); };
    set();
    rm.addEventListener("change", set);
    return () => { rm.removeEventListener("change", set); };
  }, []);

  // Le logo sert de loader : on attend que les photos soient chargées (au moins MIN_SPLASH), puis il passe au premier plan.
  useEffect(() => {
    const t0 = performance.now();
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const loads = ALL_IMAGES.map((src) => new Promise<void>((ok) => {
      const img = new Image();
      img.onload = img.onerror = () => ok();
      img.src = src;
    }));
    const cap = new Promise<void>((ok) => timers.push(setTimeout(ok, MAX_SPLASH)));
    Promise.race([Promise.all(loads), cap]).then(() => {
      if (!alive) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const wait = Math.max(0, (reduced ? 300 : MIN_SPLASH) - (performance.now() - t0));
      timers.push(setTimeout(() => {
        setPhase("exit");
        timers.push(setTimeout(() => setPhase("done"), reduced ? 50 : 780));
      }, wait));
    });
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, []);

  // Parallaxe : chaque personnage se décale selon sa profondeur quand le doigt ou la souris bouge.
  function move(e: React.PointerEvent) {
    if (calm || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    stage.current.style.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  }


  const on = phase !== "loading"; // la page apparaît quand le logo passe au premier plan
  return (
    <div data-on={on} className="arr-poster fixed inset-0 z-40 flex flex-col overflow-hidden bg-night-950 text-mist-100" onPointerMove={move}
      onClick={event => {
        if (!on || join || !(event.target instanceof Element)) return;
        if (event.target.closest("a, button, input, [role=dialog]")) return;
        soundButton.current?.click();
      }}>
      <PosterArt />

      <header className="rise relative z-10 flex items-start justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-8 md:pt-6">
        <span className="squircle block overflow-hidden bg-mist-100 [--sq-r:1.6rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-c-empile.svg" alt="trouvetaprod" className="block h-14 w-auto md:h-[4.5rem]" />
        </span>
        {loginLink}
      </header>

      <div className="arr-title relative z-10 text-center">
        <p className="t-micro rise mb-2 flex items-center justify-center gap-2" style={{ animationDelay: "0.15s" }}>
          <span aria-hidden className="flex h-3 w-5 overflow-hidden rounded-[2px]">
            <i className="flex-1 bg-[#f77f00]" /><i className="flex-1 bg-white" /><i className="flex-1 bg-[#009e60]" />
          </span>
          Arrangeurs de Côte d&apos;Ivoire
        </p>
        <h1 className="sr-only">Tu as 30 secondes pour trouver un artiste pour ta prod et la vendre.</h1>
        {on && <Typewriter still={calm} />}
      </div>

      {/* Affiche : les arrangeurs */}
      <div className="arr-stage relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-hidden [container-type:size]">
        <LandingSound calm={calm} ready={on} buttonRef={soundButton} audible={audible} setAudible={setAudible} />
        <div ref={stage} className="arr-collage">
          <svg aria-hidden className="absolute inset-0 size-full overflow-visible" viewBox="0 0 1000 800">
            <path fill="#d9ff69" d="M54 705 13 403 142 352 169 164 309 91 354 120 384 28 600 8 670 124 789 99 864 201 866 337 963 390 992 723Z"/>
            <path fill="#f8efff" stroke="#211139" strokeWidth="5" d="M73 49Q87 145 158 150Q83 161 76 245Q60 159 -4 153Q65 141 73 49ZM893 63Q909 118 954 120Q910 128 901 183Q887 128 844 126Q892 118 893 63Z"/>
            <path d="M962 205l-6 41-26 31 38-11 39 8-25-30Z" fill="#d9ff69" />
          </svg>
          {PORTRAITS.map((c, i) => {
            const width = c.w;
            return (
              <div key={c.src} className="absolute" style={{
                left: `${c.x - width / 2}%`, top: `${c.top}%`, width: `${width}%`, zIndex: i + 1,
                transform: `translate3d(calc(var(--px) * ${c.depth}px * -1), calc(var(--py) * ${c.depth * 0.6}px * -1), 0)`,
                transition: "transform 0.25s ease-out",
              }}>
                <div className="artist-entry" style={{
                    animationDelay: `${[660, 710, 505, 820, 860, 940, 970, 1040, 1120][i]}ms`,
                    ["--from-x" as string]: `${(c.x - 50) * 2}%`,
                    ["--tilt" as string]: `${(c.x - 50) * 0.45}deg`,
                  }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.src} alt="" draggable={false} onPointerDown={() => { setPopped(i); setTimeout(() => setPopped(null), 350); }}
                    className={`cutout block h-auto w-full select-none ${calm ? "" : "motion-safe:animate-[float_6s_ease-in-out_infinite]"} ${popped === i ? "scale-105" : "scale-100"} transition-transform duration-300`}
                    style={{ animationDelay: `${i * -0.7}s` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="arr-footer relative z-20 text-center">
        <button type="button" onClick={() => setJoin(true)}
          className="arr-reserve squircle mx-auto flex h-12 items-center justify-center bg-lilac-300 text-[16px] font-extrabold text-night-950 transition-transform active:scale-[0.98] md:h-14 md:text-lg">
          Réserver ma place
        </button>
        {footerLink}
      </footer>

      {join && <JoinSheet joinAction={joinAction} onClose={() => setJoin(false)} />}

      {phase !== "done" && <Splash exiting={phase === "exit"} />}
    </div>
  );
}

/** Fenêtre d'inscription à la liste d'attente (nom + e-mail). */
function JoinSheet({ onClose, joinAction }: { onClose: () => void; joinAction: typeof joinWaitlist }) {
  const [done, setDone] = useState<string | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const field = "squircle h-12 w-full bg-white/10 px-4 text-[16px] text-mist-100 outline-none placeholder:text-mist-100/40 focus:ring-2 focus:ring-lilac-300 [--sq-r:1rem]";
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Liste d'attente">
      <div className="squircle pop-in w-full max-w-md bg-night-950 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-mist-100 [--sq-r:1.75rem]" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="space-y-4 py-4 text-center">
            <div className="flex justify-center"><StatusIcon kind="ok" size={48} /></div>
            <p className="text-2xl font-extrabold">C&apos;est noté</p>
            <p className="text-[15px] text-mist-100/80">{done}</p>
            <button type="button" onClick={onClose} className="squircle h-12 w-full bg-lilac-300 [--sq-r:1.4rem] font-extrabold text-night-950">Fermer</button>
          </div>
        ) : (
          <>
            <p className="text-2xl font-extrabold leading-tight">Rejoins les premiers arrangeurs</p>
            <p className="mb-4 mt-1 text-[14px] text-mist-100/70">Laisse ton nom et ton e-mail. Certains inscrits seront invités à tester en avant-première.</p>
            <ActionForm
              action={async (s, f) => { const r = await joinAction(s, f); if (r.ok) setDone(r.ok); return r; }}
              submit="Réserver ma place"
              className="space-y-3"
            >
              <input name="name" required minLength={2} maxLength={60} autoComplete="name" placeholder="Ton nom" className={field} />
              <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="Ton e-mail" className={field} />
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              <label className="flex items-start gap-2 text-[13px] text-mist-100/70">
                <input type="checkbox" name="consent" required className="mt-0.5 size-4 accent-[#C9B3F5]" />
                J&apos;accepte d&apos;être recontacté(e) par e-mail à propos de TrouveTaprod.
              </label>
            </ActionForm>
          </>
        )}
      </div>
    </div>
  );
}
