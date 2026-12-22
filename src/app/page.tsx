import { eq } from "drizzle-orm";
import Link from "next/link";
import { Feed } from "@/components/feed";
import { db, schema } from "@/db";
import { getFeed } from "@/lib/feed";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [items, u] = await Promise.all([getFeed(), currentUser()]);
  const saved = u ? await db.select().from(schema.saved).where(eq(schema.saved.userId, u.id)) : [];
  const liked = u ? await db.select().from(schema.beatLike).where(eq(schema.beatLike.userId, u.id)) : [];

  if (!items.length) {
    return (
      <div className="flex min-h-[80dvh] flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-2xl font-bold">TrouveTaprod</h1>
        <p className="text-muted-foreground">Aucune prod pour le moment. Tu es arrangeur ? Publie la première.</p>
        <Link href="/devenir-arrangeur" className="rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground">
          Devenir arrangeur
        </Link>
      </div>
    );
  }
  return <Feed items={items} savedIds={saved.map((s) => s.beatId)} likedIds={liked.map((l) => l.beatId)} loggedIn={!!u} />;
}
