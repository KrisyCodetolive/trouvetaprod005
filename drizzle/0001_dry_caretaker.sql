CREATE TABLE "beat_like" (
	"user_id" text NOT NULL,
	"beat_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "beat_like_user_id_beat_id_pk" PRIMARY KEY("user_id","beat_id")
);
--> statement-breakpoint
ALTER TABLE "beat_like" ADD CONSTRAINT "beat_like_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beat_like" ADD CONSTRAINT "beat_like_beat_id_beat_id_fk" FOREIGN KEY ("beat_id") REFERENCES "public"."beat"("id") ON DELETE cascade ON UPDATE no action;