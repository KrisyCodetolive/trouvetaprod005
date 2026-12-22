CREATE TABLE "waitlist" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"source" text DEFAULT 'arrangeur' NOT NULL,
	"consent_at" timestamp DEFAULT now() NOT NULL,
	"welcome_sent_at" timestamp,
	"welcome_error" text,
	"invite_token" text,
	"invited_at" timestamp,
	"invite_opened_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "waitlist_email_unique" UNIQUE("email"),
	CONSTRAINT "waitlist_invite_token_unique" UNIQUE("invite_token")
);
