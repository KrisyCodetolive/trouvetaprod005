import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { db, schema } from "@/db";
import { StatusIcon } from "@/components/status-icon";
import { backofficeEnabled, isBackoffice } from "@/lib/backoffice";
import { TestLink } from "./test-link";
import { createTestLink, bulk, login, logout } from "./actions";

export const metadata: Metadata = { title: "Back-office · TrouveTaprod", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const fmt = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan" }).format(d) : "—";

export default async function Page({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string; q?: string; f?: string }> }) {
  const sp = await searchParams;
  const shell = "fixed inset-0 z-50 overflow-y-auto bg-background text-foreground";

  if (!(await isBackoffice())) {
    return (
      <div className={`${shell} flex items-center justify-center p-6`}>
        <form action={login} className="w-full max-w-sm space-y-4 rounded-2xl bg-white/5 p-6">
          <h1 className="text-xl font-extrabold">Back-office</h1>
          {!backofficeEnabled() && <p className="text-sm text-red-300">Non configuré : définis BACKOFFICE_PASSWORD dans .env.</p>}
          {sp.err && <p role="alert" className="rounded-md bg-destructive/15 p-3 text-sm text-red-300">{sp.err}</p>}
          <input name="password" type="password" required autoFocus placeholder="Mot de passe" className="h-11 w-full rounded-lg bg-white/10 px-3 outline-none focus:ring-2 focus:ring-lilac-300" />
          <button type="submit" className="h-11 w-full rounded-lg bg-lilac-300 font-bold text-night-950">Entrer</button>
        </form>
      </div>
    );
  }

  const links = await db.select().from(schema.testLinks).orderBy(desc(schema.testLinks.createdAt));
  const all = await db.select().from(schema.waitlist).orderBy(desc(schema.waitlist.createdAt));
  const day = 86_400_000;
  const now = new Date().getTime();
  const stats = [
    ["Inscrits", all.length],
    ["Aujourd'hui", all.filter((r) => now - +r.createdAt < day).length],
    ["7 jours", all.filter((r) => now - +r.createdAt < 7 * day).length],
    ["Invités bêta", all.filter((r) => r.invitedAt).length],
    ["Lien ouvert", all.filter((r) => r.inviteOpenedAt).length],
    ["Mails en échec", all.filter((r) => !r.welcomeSentAt && r.welcomeError).length],
  ] as const;

  const q = (sp.q ?? "").trim().toLowerCase();
  const f = sp.f ?? "";
  const rows = all.filter((r) =>
    (!q || r.name.toLowerCase().includes(q) || r.email.includes(q)) &&
    (f === "" || (f === "invited" ? r.invitedAt : f === "waiting" ? !r.invitedAt : f === "failed" ? !r.welcomeSentAt && r.welcomeError : true)));

  const tab = (v: string, label: string) => (
    <a key={v} href={`?f=${v}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={`rounded-full px-3 py-1 text-sm ${f === v ? "bg-lilac-300 font-bold text-night-950" : "bg-white/10"}`}>{label}</a>
  );

  return (
    <div className={shell}>
      <div className="mx-auto max-w-5xl space-y-5 p-4 md:p-8">
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold">Back-office</h1>
          <div className="flex gap-2 text-sm">
            <a href="/backoffice/export" className="rounded-lg bg-white/10 px-3 py-2">Exporter CSV</a>
            <form action={logout}><button type="submit" className="rounded-lg bg-white/10 px-3 py-2">Quitter</button></form>
          </div>
        </header>

        <section className="space-y-4 rounded-2xl border border-lilac-300/20 bg-lilac-300/5 p-5">
          <h2 className="text-xl font-bold">Liens de test</h2>
          <p className="text-sm text-mist-100/80">Crée un lien personnel à partager sans e-mail. Toute personne qui le reçoit peut l’ouvrir jusqu’à sa révocation.</p>
          <form action={createTestLink} className="flex flex-wrap gap-2">
            <input name="name" aria-label="Prénom ou pseudo" placeholder="Prénom ou pseudo" required maxLength={60} className="h-11 min-w-0 flex-auto rounded-lg bg-white/10 px-3" />
            <button className="h-11 rounded-lg bg-lilac-300 px-4 font-bold text-night-950">Créer le lien</button>
          </form>
          {sp.err && <p role="alert" className="text-red-300">{sp.err}</p>}
          {links.map((link) => (
            <div key={link.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <div className="min-w-0">
                <p className="font-semibold break-all">{link.name}</p>
                <p className="text-xs text-mist-100/70">Créé le {fmt(link.createdAt)} · {link.openedAt ? "Ouvert le " + fmt(link.openedAt) : "Pas encore ouvert"}</p>
              </div>
              <TestLink id={link.id} name={link.name} />
            </div>
          ))}
        </section>
        <h2 className="text-xl font-bold">Liste d’attente</h2>
        {sp.msg && <p role="status" className="rounded-lg bg-emerald-500/15 p-3 text-sm text-emerald-300">{sp.msg}</p>}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
          {stats.map(([l, n]) => (
            <div key={l} className="rounded-xl bg-white/5 p-3"><p className="text-2xl font-extrabold">{n}</p><p className="text-xs text-mist-100/70">{l}</p></div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab("", "Tous")}{tab("waiting", "En attente")}{tab("invited", "Invités")}{tab("failed", "Mail en échec")}
          <form className="ml-auto">
            {f && <input type="hidden" name="f" value={f} />}
            <input name="q" defaultValue={sp.q} placeholder="Rechercher nom ou e-mail" className="h-9 rounded-lg bg-white/10 px-3 text-sm outline-none" />
          </form>
        </div>

        <form action={bulk} className="space-y-3">
          <div className="flex flex-wrap gap-2 text-sm">
            <button name="op" value="invite" className="rounded-lg bg-lilac-300 px-3 py-2 font-bold text-night-950">Inviter à la bêta</button>
            <button name="op" value="welcome" className="rounded-lg bg-white/10 px-3 py-2">Renvoyer le mail de bienvenue</button>
            <button name="op" value="delete" className="rounded-lg bg-red-500/20 px-3 py-2 text-red-300">Supprimer</button>
          </div>
          <div className="overflow-x-auto rounded-xl bg-white/5">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-mist-100/60">
                <tr><th className="p-3"></th><th className="p-3">Nom</th><th className="p-3">E-mail</th><th className="p-3">Inscrit</th><th className="p-3">Bienvenue</th><th className="p-3">Invitation</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-white/5">
                    <td className="p-3"><input type="checkbox" name="ids" value={r.id} className="size-4 accent-[#C9B3F5]" aria-label={`Sélectionner ${r.name}`} /></td>
                    <td className="p-3 font-semibold">{r.name}</td>
                    <td className="p-3">{r.email}</td>
                    <td className="p-3 whitespace-nowrap">{fmt(r.createdAt)}</td>
                    <td className="p-3 whitespace-nowrap">{r.welcomeSentAt ? <span className="inline-flex items-center gap-1.5"><StatusIcon kind="ok" size={16} />{fmt(r.welcomeSentAt)}</span> : r.welcomeError ? <span title={r.welcomeError} className="inline-flex items-center gap-1.5 text-red-300"><StatusIcon kind="fail" size={16} />échec</span> : "…"}</td>
                    <td className="p-3 whitespace-nowrap">{r.inviteOpenedAt ? <span className="inline-flex items-center gap-1.5"><StatusIcon kind="ok" size={16} />ouvert {fmt(r.inviteOpenedAt)}</span> : r.invitedAt ? `envoyée ${fmt(r.invitedAt)}` : "—"}</td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={6} className="p-6 text-center text-mist-100/60">Personne pour le moment.</td></tr>}
              </tbody>
            </table>
          </div>
        </form>
      </div>
    </div>
  );
}
