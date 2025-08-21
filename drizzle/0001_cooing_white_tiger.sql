CREATE TABLE "app_comment" (
	"id" text PRIMARY KEY NOT NULL,
	"content" text NOT NULL,
	"user_id" text NOT NULL,
	"post_id" text NOT NULL,
	"parent_id" text,
	"likes_count" integer DEFAULT 0,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app_comment_like" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"comment_id" text NOT NULL,
	"created_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app_like" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"post_id" text NOT NULL,
	"created_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app_post" (
	"id" text PRIMARY KEY NOT NULL,
	"content" text NOT NULL,
	"user_id" text NOT NULL,
	"images" text[],
	"background_type" text DEFAULT 'gradient',
	"background_color" text DEFAULT 'from-pink-400 via-purple-500 to-indigo-500',
	"reply_setting" text DEFAULT 'everyone',
	"likes_count" integer DEFAULT 0,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "app_user" ALTER COLUMN "role" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "app_comment" ADD CONSTRAINT "app_comment_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_comment" ADD CONSTRAINT "app_comment_post_id_app_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."app_post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_comment" ADD CONSTRAINT "app_comment_parent_id_app_comment_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."app_comment"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_comment_like" ADD CONSTRAINT "app_comment_like_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_comment_like" ADD CONSTRAINT "app_comment_like_comment_id_app_comment_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."app_comment"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_like" ADD CONSTRAINT "app_like_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_like" ADD CONSTRAINT "app_like_post_id_app_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."app_post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_post" ADD CONSTRAINT "app_post_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;