import { and, count, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { redis } from "./redis";

const KEY = "feed:v3";
const { beat, offer, creatorProfile, user } = schema;

export type FeedItem = {
  id: string;
  title: string;
  genre: string;
  mood: string;
  preview: string;
  creator: string;
  city: string;
  minPrice: number | null;
  saves: number;
  likes: number;
  offers: { type: string; price: number }[];
  hashtags: string[];
};

async function load(): Promise<FeedItem[]> {
  const rows = await db.select({ beat, profile: creatorProfile, offer })
    .from(beat)
    .innerJoin(creatorProfile, eq(creatorProfile.userId, beat.creatorId))
    .innerJoin(user, eq(user.id, beat.creatorId))
    .innerJoin(offer, eq(offer.beatId, beat.id))
    .where(and(eq(beat.status, "published"), eq(creatorProfile.status, "approved"), eq(user.suspended, false)))
    .orderBy(desc(beat.createdAt))
    .limit(150);
  const items = new Map<string, FeedItem>();
  for (const { beat: b, profile, offer: o } of rows) {
    const item = items.get(b.id) ?? {
      id: b.id, title: b.title, genre: b.genre, mood: b.mood,
      preview: `/api/media/${b.previewFile.split("/")[1]}`,
      creator: profile.stageName, city: profile.city, minPrice: null, saves: 0, likes: 0, offers: [],
      hashtags: [b.genre, b.mood],
    };
    item.offers.push({ type: o.type, price: o.price });
    if (o.price > 0 && (item.minPrice === null || o.price < item.minPrice)) item.minPrice = o.price;
    items.set(b.id, item);
  }
  const saves = await db.select({ beatId: schema.saved.beatId, n: count() }).from(schema.saved).groupBy(schema.saved.beatId);
  for (const s of saves) { const it = items.get(s.beatId); if (it) it.saves = s.n; }
  const likes = await db.select({ beatId: schema.beatLike.beatId, n: count() }).from(schema.beatLike).groupBy(schema.beatLike.beatId);
  for (const l of likes) { const it = items.get(l.beatId); if (it) it.likes = l.n; }
  const order = ["maquette", "standard", "exclusive"];
  for (const it of items.values()) it.offers.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  return [...items.values()];
}

/** Flux mis en cache 60 s dans Redis ; si Redis est indisponible, on lit la base. */
export async function getFeed() {
  const cached = await redis.get(KEY).catch(() => null);
  if (cached) return JSON.parse(cached) as FeedItem[];
  const items = await load();
  await redis.set(KEY, JSON.stringify(items), "EX", 60).catch(() => {});
  return items;
}

export const clearFeed = () => redis.del(KEY).catch(() => {});
