CREATE TYPE "public"."compat_af" AS ENUM('full', 'limited', 'manual');--> statement-breakpoint
CREATE TYPE "public"."condition" AS ENUM('new', 'used');--> statement-breakpoint
CREATE TYPE "public"."home_section_type" AS ENUM('hero', 'shootBy', 'featured', 'newArrivals', 'brands', 'shotOn', 'kitTeaser', 'trust');--> statement-breakpoint
CREATE TYPE "public"."kit_budget" AS ENUM('starter', 'pro', 'flagship');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('new', 'paid', 'packed', 'shipped', 'delivered', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."price_source" AS ENUM('manual', 'csv', 'sync');--> statement-breakpoint
CREATE TYPE "public"."product_status" AS ENUM('draft', 'published', 'scheduled');--> statement-breakpoint
CREATE TYPE "public"."quote_status" AS ENUM('new', 'replied', 'won', 'lost');--> statement-breakpoint
CREATE TYPE "public"."rental_status" AS ENUM('requested', 'confirmed', 'out', 'returned', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."sensor" AS ENUM('full-frame', 'aps-c', 'm43', 'medium-format', '1-inch');--> statement-breakpoint
CREATE TYPE "public"."shoot_type" AS ENUM('wedding', 'wildlife', 'cinema', 'travel', 'astro', 'street');--> statement-breakpoint
CREATE TYPE "public"."trade_in_condition" AS ENUM('like-new', 'good', 'fair', 'worn');--> statement-breakpoint
CREATE TYPE "public"."trade_in_status" AS ENUM('new', 'inspecting', 'offered', 'accepted', 'declined');--> statement-breakpoint
CREATE TYPE "public"."used_grade" AS ENUM('A', 'B', 'C');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('owner', 'staff', 'editor');--> statement-breakpoint
CREATE TABLE "brands" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"story" text,
	"authorised" boolean NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "brands_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"spec_template_id" text NOT NULL,
	"parent_id" text,
	"render_image" jsonb,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "credits" (
	"id" serial PRIMARY KEY NOT NULL,
	"asset" text NOT NULL,
	"author" text NOT NULL,
	"url" text NOT NULL,
	"license" text NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "home_sections" (
	"id" text PRIMARY KEY NOT NULL,
	"type" "home_section_type" NOT NULL,
	"enabled" boolean NOT NULL,
	"order" integer NOT NULL,
	"config" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journal_posts" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"excerpt" text NOT NULL,
	"cover" jsonb NOT NULL,
	"body" jsonb NOT NULL,
	"product_ids" jsonb NOT NULL,
	"published_at" timestamp with time zone NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "journal_posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "kits" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"shoot_type" "shoot_type" NOT NULL,
	"budget" "kit_budget" NOT NULL,
	"product_ids" jsonb NOT NULL,
	"note" text NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "kits_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "mount_compat" (
	"lens_mount_id" text NOT NULL,
	"body_mount_id" text NOT NULL,
	"adapter" text,
	"af" "compat_af" NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "mount_compat_lens_mount_id_body_mount_id_pk" PRIMARY KEY("lens_mount_id","body_mount_id")
);
--> statement-breakpoint
CREATE TABLE "mounts" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"brand_ids" jsonb NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"number" text NOT NULL,
	"customer" jsonb NOT NULL,
	"items" jsonb NOT NULL,
	"totals" jsonb NOT NULL,
	"status" "order_status" NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "orders_number_unique" UNIQUE("number")
);
--> statement-breakpoint
CREATE TABLE "price_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"variant_id" text NOT NULL,
	"price" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"source" "price_source" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prices" (
	"variant_id" text PRIMARY KEY NOT NULL,
	"price" integer NOT NULL,
	"mrp" integer,
	"sale" jsonb,
	"cost" integer,
	"verified_at" timestamp with time zone NOT NULL,
	"source" "price_source" NOT NULL,
	"locked" boolean
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"brand_id" text NOT NULL,
	"category_id" text NOT NULL,
	"mount_id" text,
	"sensor" "sensor",
	"condition" "condition" NOT NULL,
	"used_grade" "used_grade",
	"shutter_count" integer,
	"warranty_months" integer,
	"pitch" text NOT NULL,
	"description" text NOT NULL,
	"specs" jsonb NOT NULL,
	"in_the_box" jsonb NOT NULL,
	"accent_color" text,
	"show_on_home" boolean NOT NULL,
	"featured" boolean NOT NULL,
	"is_new" boolean NOT NULL,
	"rentable" jsonb,
	"price_on_request" boolean NOT NULL,
	"status" "product_status" NOT NULL,
	"publish_at" timestamp with time zone,
	"media" jsonb NOT NULL,
	"pairings" jsonb NOT NULL,
	"seo" jsonb,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "products_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "qa" (
	"id" serial PRIMARY KEY NOT NULL,
	"category_id" text NOT NULL,
	"q" text NOT NULL,
	"a" text NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" text PRIMARY KEY NOT NULL,
	"customer" jsonb NOT NULL,
	"items" jsonb NOT NULL,
	"message" text NOT NULL,
	"status" "quote_status" NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rentals" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"from" timestamp with time zone NOT NULL,
	"to" timestamp with time zone NOT NULL,
	"customer" jsonb NOT NULL,
	"deposit" integer NOT NULL,
	"status" "rental_status" NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"data" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shoot_pages" (
	"slug" "shoot_type" PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"line" text NOT NULL,
	"intro" text NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shot_on" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"camera_id" text NOT NULL,
	"lens_id" text NOT NULL,
	"exif" jsonb NOT NULL,
	"photographer" text NOT NULL,
	"image" jsonb,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "spec_templates" (
	"id" text PRIMARY KEY NOT NULL,
	"fields" jsonb NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trade_ins" (
	"id" text PRIMARY KEY NOT NULL,
	"customer" jsonb NOT NULL,
	"item" text NOT NULL,
	"condition" "trade_in_condition" NOT NULL,
	"photos" jsonb NOT NULL,
	"estimate" jsonb NOT NULL,
	"status" "trade_in_status" NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"role" "user_role" NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "variants" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"sku" text NOT NULL,
	"label" text NOT NULL,
	"stock" integer NOT NULL,
	"pos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "variants_sku_unique" UNIQUE("sku")
);
--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_spec_template_id_spec_templates_id_fk" FOREIGN KEY ("spec_template_id") REFERENCES "public"."spec_templates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mount_compat" ADD CONSTRAINT "mount_compat_lens_mount_id_mounts_id_fk" FOREIGN KEY ("lens_mount_id") REFERENCES "public"."mounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mount_compat" ADD CONSTRAINT "mount_compat_body_mount_id_mounts_id_fk" FOREIGN KEY ("body_mount_id") REFERENCES "public"."mounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_history" ADD CONSTRAINT "price_history_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prices" ADD CONSTRAINT "prices_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_mount_id_mounts_id_fk" FOREIGN KEY ("mount_id") REFERENCES "public"."mounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rentals" ADD CONSTRAINT "rentals_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variants" ADD CONSTRAINT "variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "price_history_variant_idx" ON "price_history" USING btree ("variant_id","at");--> statement-breakpoint
CREATE INDEX "products_category_idx" ON "products" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "products_status_idx" ON "products" USING btree ("status");--> statement-breakpoint
CREATE INDEX "variants_product_idx" ON "variants" USING btree ("product_id");