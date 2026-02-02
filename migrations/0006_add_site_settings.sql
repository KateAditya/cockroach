-- Add site_settings table for managing logo, title, and other site configurations
CREATE TABLE IF NOT EXISTS "site_settings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"site_name" text DEFAULT 'ProjectMart' NOT NULL,
	"logo_url" text,
	"favicon_url" text,
	"primary_color" text DEFAULT '#000000',
	"secondary_color" text DEFAULT '#ffffff',
	"description" text,
	"contact_email" text,
	"contact_phone" text,
	"social_links" jsonb DEFAULT '{}'::jsonb,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Insert default settings
INSERT INTO "site_settings" (site_name, description) 
VALUES ('Cockroach Paste Store', 'Premium cockroach paste products for your home');
