import { publicOrigin } from "./app-url";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db, schema } from "@/db";
import { redis } from "./redis";

export const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  baseURL: publicOrigin(),
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // Redis : sessions et limitation des essais de mot de passe
  secondaryStorage: {
    get: (key) => redis.get(`auth:${key}`),
    set: async (key, value, ttl) => {
      if (ttl) await redis.set(`auth:${key}`, value, "EX", ttl);
      else await redis.set(`auth:${key}`, value);
    },
    delete: async (key) => {
      await redis.del(`auth:${key}`);
    },
    getAndDelete: (key) => redis.getdel(`auth:${key}`),
    // Compteur atomique : l'expiration n'est posée qu'à la création.
    increment: async (key, ttl) =>
      Number(await redis.eval(
        "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end return n",
        1, `auth:${key}`, ttl,
      )),
  },
  session: { storeSessionInDatabase: true },
  rateLimit: { storage: "secondary-storage" },
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders: googleEnabled
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } }
    : {},
  user: {
    additionalFields: {
      role: { type: "string", required: false, input: false },
      isAdmin: { type: "boolean", required: false, defaultValue: false, input: false },
      suspended: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  plugins: [nextCookies()],
});
