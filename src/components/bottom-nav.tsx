"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Message, User, Voice, VolumeUp } from "react-iconly";

const ITEMS = [
  { href: "/", label: "Accueil", Icon: Home },
  { href: "/demandes", label: "Demandes", Icon: Message },
  { href: "/demandes/nouvelle", label: "Fredonner une idée", Icon: Voice, center: true },
  { href: "/studio", label: "Studio", Icon: VolumeUp },
  { href: "/moi", label: "Profil", Icon: User },
] as const;

/** Barre du bas façon TikTok : 5 entrées, bouton central pour publier une inspiration. */
export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-20 bg-background pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex h-14 max-w-md items-center">
        {ITEMS.map((it) => {
          if ("center" in it) {
            return (
              <Link key={it.href} href={it.href} aria-label={it.label} className="flex flex-1 items-center justify-center">
                <span className="relative block h-8 w-[3.25rem]">
                  <span className="absolute inset-y-0 left-0 w-[2.75rem] rounded-[10px] bg-violet-500" />
                  <span className="absolute inset-y-0 right-0 w-[2.75rem] rounded-[10px] bg-lilac-300" />
                  <span className="absolute inset-y-0 left-[3px] right-[3px] flex items-center justify-center rounded-[10px] bg-mist-100 text-night-950">
                    <it.Icon set="bold" size={22} primaryColor="currentColor" />
                  </span>
                </span>
              </Link>
            );
          }
          const active = it.href === "/" ? path === "/" : path.startsWith(it.href);
          return (
            <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined}
              className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${active ? "text-white" : "text-white/60"}`}>
              <it.Icon set={active ? "bold" : "light"} size={24} primaryColor="currentColor" />
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
