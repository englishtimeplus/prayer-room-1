ALTER TABLE "app_post" ADD COLUMN "is_repost" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "app_post" ADD COLUMN "original_post_id" text;--> statement-breakpoint
ALTER TABLE "app_post" ADD COLUMN "repost_count" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "app_post" ADD CONSTRAINT "app_post_original_post_id_app_post_id_fk" FOREIGN KEY ("original_post_id") REFERENCES "public"."app_post"("id") ON DELETE cascade ON UPDATE no action;