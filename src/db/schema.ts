import { sql } from "drizzle-orm";
import { boolean, integer, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at").notNull().defaultNow();
const updatedAt = () => timestamp("updated_at").notNull().defaultNow();

/* Tables attendues par Better Auth */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role"), // "artist" | "creator", null tant que non choisi
  isAdmin: boolean("is_admin").notNull().default(false),
  suspended: boolean("suspended").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/* Métier */
export const creatorProfile = pgTable("creator_profile", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  stageName: text("stage_name").notNull(),
  bio: text("bio").notNull(),
  city: text("city").notNull(),
  specialties: text("specialties").notNull(),
  phone: text("phone").notNull(),
  payoutOperator: text("payout_operator").notNull(),
  payoutNumber: text("payout_number").notNull(),
  buridaNumber: text("burida_number"),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  termsAcceptedAt: timestamp("terms_accepted_at").notNull(),
  createdAt: createdAt(),
});

export const beat = pgTable("beat", {
  id: id(),
  creatorId: text("creator_id").notNull().references(() => user.id),
  title: text("title").notNull(),
  genre: text("genre").notNull(),
  mood: text("mood").notNull(),
  previewFile: text("preview_file").notNull(),
  status: text("status").notNull().default("published"), // published | hidden | sold
  rightsCertifiedAt: timestamp("rights_certified_at").notNull(),
  createdAt: createdAt(),
});

export const offer = pgTable("offer", {
  beatId: text("beat_id").notNull().references(() => beat.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // maquette | standard | exclusive
  price: integer("price").notNull(),
  file: text("file").notNull(),
  fileName: text("file_name").notNull(),
}, (t) => [primaryKey({ columns: [t.beatId, t.type] })]);

export const saved = pgTable("saved", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  beatId: text("beat_id").notNull().references(() => beat.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.userId, t.beatId] })]);

export const beatLike = pgTable("beat_like", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  beatId: text("beat_id").notNull().references(() => beat.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.userId, t.beatId] })]);

export const request = pgTable("request", {
  id: id(),
  artistId: text("artist_id").notNull().references(() => user.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  genre: text("genre").notNull(),
  budget: integer("budget"),
  audioFile: text("audio_file"),
  status: text("status").notNull().default("open"), // open | closed
  createdAt: createdAt(),
});

export const proposal = pgTable("proposal", {
  id: id(),
  requestId: text("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  creatorId: text("creator_id").notNull().references(() => user.id),
  message: text("message").notNull(),
  price: integer("price").notNull(),
  previewFile: text("preview_file").notNull(),
  file: text("file").notNull(),
  fileName: text("file_name").notNull(),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("one_proposal_per_creator").on(t.requestId, t.creatorId)]);

export const order = pgTable("order", {
  id: id(),
  buyerId: text("buyer_id").notNull().references(() => user.id),
  sellerId: text("seller_id").notNull().references(() => user.id),
  beatId: text("beat_id").references(() => beat.id),
  proposalId: text("proposal_id").references(() => proposal.id),
  requestId: text("request_id").references(() => request.id),
  offerType: text("offer_type").notNull(),
  title: text("title").notNull(),
  buyerName: text("buyer_name").notNull(),
  sellerName: text("seller_name").notNull(),
  price: integer("price").notNull(),
  commission: integer("commission").notNull(),
  rights: text("rights").notNull(), // copie des droits au moment de l'achat
  file: text("file").notNull(),
  fileName: text("file_name").notNull(),
  status: text("status").notNull().default("pending"), // pending | paid | failed
  expiresAt: timestamp("expires_at").notNull(),
  paidAt: timestamp("paid_at"),
  createdAt: createdAt(),
}, (t) => [
  // La base elle-même interdit deux ventes exclusives de la même prod, ou deux achats pour une demande.
  uniqueIndex("one_exclusive_per_beat").on(t.beatId).where(sql`${t.offerType} = 'exclusive' and ${t.status} in ('pending','paid')`),
  uniqueIndex("one_purchase_per_request").on(t.requestId).where(sql`${t.status} in ('pending','paid')`),
]);

export const report = pgTable("report", {
  id: id(),
  beatId: text("beat_id").notNull().references(() => beat.id, { onDelete: "cascade" }),
  reporterId: text("reporter_id").notNull().references(() => user.id),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("open"), // open | closed
  createdAt: createdAt(),
});

/** Liste d'attente : les personnes intéressées avant l'ouverture, puis les invitations bêta envoyées depuis le back-office. */
export const waitlist = pgTable("waitlist", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(), // toujours en minuscules
  source: text("source").notNull().default("arrangeur"),
  consentAt: timestamp("consent_at").notNull().defaultNow(),
  welcomeSentAt: timestamp("welcome_sent_at"),
  welcomeError: text("welcome_error"),
  inviteToken: text("invite_token").unique(),
  invitedAt: timestamp("invited_at"),
  inviteOpenedAt: timestamp("invite_opened_at"),
  createdAt: createdAt(),
});

export const testLinks = pgTable("test_links", {
  id: id(),
  name: text("name").notNull(),
  openedAt: timestamp("opened_at"),
  createdAt: createdAt(),
});
