import { and, eq, isNull, sql } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { StatusIcon } from "@/components/status-icon";
import { db, schema } from "@/db";

export const metadata: Metadata = { title: "Invitation bêta · TrouveTaprod", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [w] = token.length === 41 && token.startsWith("test-")
    ? await db.update(schema.testLinks)
        .set({ openedAt: sql`coalesce(${schema.testLinks.openedAt}, now())` })
        .where(eq(schema.testLinks.id, token.slice(5)))
        .returning({ name: schema.testLinks.name })
    : await getWaitlistInvite(token);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-6 text-center text-foreground">
      <div className="max-w-sm space-y-4">
        {w ? (
          <>
            <div className="flex justify-center"><StatusIcon kind="ok" size={44} /></div>
            <p className="text-3xl font-extrabold">Bienvenue {w.name.split(" ")[0]}</p>
            <p className="text-mist-100/80">Tu fais partie des premiers testeurs. Connecte-toi et dis-nous ce que tu en penses.</p>
            <Link href="/connexion?next=/devenir-arrangeur" className="flex h-12 items-center justify-center rounded-2xl bg-lilac-300 font-extrabold text-night-950">Commencer</Link>
          </>
        ) : (
          <>
            <p className="text-2xl font-extrabold">Lien invalide</p>
            <p className="text-mist-100/80">Ce lien d&apos;invitation n&apos;existe pas ou plus.</p>
            <Link href="/arrangeur" className="underline">Retour</Link>
          </>
        )}
      </div>
    </div>
  );
}

async function getWaitlistInvite(token: string) {
  const [w] = await db.select().from(schema.waitlist).where(eq(schema.waitlist.inviteToken, token));
  if (w) await db.update(schema.waitlist).set({ inviteOpenedAt: new Date() }).where(and(eq(schema.waitlist.id, w.id), isNull(schema.waitlist.inviteOpenedAt)));
  return [w];
}
