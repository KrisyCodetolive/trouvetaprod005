import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

const email = process.argv[2]?.toLowerCase();
if (!email) {
  console.error("Usage : npm run admin -- adresse@exemple.com (le compte doit déjà exister)");
  process.exit(1);
}
const rows = await db.update(schema.user).set({ isAdmin: true }).where(eq(schema.user.email, email)).returning();
console.log(rows.length ? `${email} est administrateur.` : "Aucun compte avec cet e-mail.");
process.exit(rows.length ? 0 : 1);
