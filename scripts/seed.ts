/** Données d'exemple : un arrangeur validé et des sons synthétiques (libres de droits). */
import { execFileSync } from "node:child_process";
import { mkdirSync, copyFileSync } from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { clearFeed } from "@/lib/feed";
import { filePath } from "@/lib/storage";

const USER_ID = "demo-arrangeur";
const existing = await db.select().from(schema.user).where(eq(schema.user.id, USER_ID));
if (existing.length) {
  console.log("Les données d'exemple existent déjà.");
  process.exit(0);
}

await db.insert(schema.user).values({ id: USER_ID, name: "Démo", email: "demo@exemple.invalid", role: "creator" });
await db.insert(schema.creatorProfile).values({
  userId: USER_ID, stageName: "DJ Démo", bio: "Compte d'exemple.", city: "Abidjan", specialties: "Zouglou, Afrobeats",
  phone: "0700000000", payoutOperator: "Wave", payoutNumber: "0700000000", status: "approved", termsAcceptedAt: new Date(),
});

const demos = [
  { title: "Soleil de Yop", genre: "Afrobeats", mood: "Festif", freq: 220, beat: 2 },
  { title: "Nuit à Cocody", genre: "Rap ivoire", mood: "Sombre", freq: 110, beat: 1.4 },
  { title: "Maquis du soir", genre: "Zouglou", mood: "Chaleureux", freq: 330, beat: 3 },
];

for (const d of demos) {
  const preview = `preview/${crypto.randomUUID()}.mp3`;
  const full = `private/${crypto.randomUUID()}.mp3`;
  for (const key of [preview, full]) mkdirSync(path.dirname(filePath(key)), { recursive: true });
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", `sine=frequency=${d.freq}:duration=20`, "-af", `tremolo=f=${d.beat}:d=0.9,volume=0.6`, "-ac", "1", "-b:a", "64k", filePath(preview)]);
  copyFileSync(filePath(preview), filePath(full));
  const [b] = await db.insert(schema.beat)
    .values({ creatorId: USER_ID, title: d.title, genre: d.genre, mood: d.mood, previewFile: preview, rightsCertifiedAt: new Date() })
    .returning();
  await db.insert(schema.offer).values(
    ([["maquette", 0], ["standard", 5000], ["exclusive", 50000]] as const).map(([type, price]) => ({
      beatId: b.id, type, price, file: full, fileName: "demo.mp3",
    })),
  );
}
await clearFeed();
console.log("3 prods d'exemple créées.");
process.exit(0);
