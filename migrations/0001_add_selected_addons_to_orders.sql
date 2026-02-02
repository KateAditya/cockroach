-- Add selected_addons column to orders table
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "selected_addons" jsonb DEFAULT '[]';

