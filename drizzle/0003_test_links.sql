CREATE TABLE "test_links" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"opened_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
