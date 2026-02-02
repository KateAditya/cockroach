-- Migration: Add address fields to orders table
ALTER TABLE "orders" 
ADD COLUMN "alternate_phone" text,
ADD COLUMN "address_line1" text NOT NULL DEFAULT '',
ADD COLUMN "address_line2" text,
ADD COLUMN "landmark" text,
ADD COLUMN "city" text NOT NULL DEFAULT '',
ADD COLUMN "state" text NOT NULL DEFAULT '',
ADD COLUMN "pincode" text NOT NULL DEFAULT '',
ADD COLUMN "country" text NOT NULL DEFAULT 'India';

-- Remove defaults after adding columns (they were only for existing rows)
ALTER TABLE "orders"
ALTER COLUMN "address_line1" DROP DEFAULT,
ALTER COLUMN "city" DROP DEFAULT,
ALTER COLUMN "state" DROP DEFAULT,
ALTER COLUMN "pincode" DROP DEFAULT;
