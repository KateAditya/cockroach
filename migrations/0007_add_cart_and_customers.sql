-- Add customers table
CREATE TABLE IF NOT EXISTS "customers" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL UNIQUE,
	"phone" text UNIQUE,
	"name" text NOT NULL,
	"google_id" text UNIQUE,
	"phone_verified" timestamp,
	"email_verified" timestamp,
	"profile_picture" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"last_login_at" timestamp
);

-- Add customer_addresses table
CREATE TABLE IF NOT EXISTS "customer_addresses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" varchar NOT NULL,
	"full_name" text NOT NULL,
	"phone" text NOT NULL,
	"alternate_phone" text,
	"address_line1" text NOT NULL,
	"address_line2" text,
	"landmark" text,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"pincode" text NOT NULL,
	"country" text NOT NULL DEFAULT 'India',
	"address_type" text NOT NULL DEFAULT 'home',
	"is_default" integer NOT NULL DEFAULT 0,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE
);

-- Add cart table
CREATE TABLE IF NOT EXISTS "cart" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" varchar NOT NULL,
	"project_id" varchar NOT NULL,
	"quantity_option" jsonb NOT NULL,
	"selected_addons" jsonb DEFAULT '[]',
	"quantity" integer NOT NULL DEFAULT 1,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE,
	FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE
);

-- Add customer_sessions table
CREATE TABLE IF NOT EXISTS "customer_sessions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" varchar NOT NULL,
	"token" text NOT NULL UNIQUE,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE
);

-- Add otp_verifications table
CREATE TABLE IF NOT EXISTS "otp_verifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifier" text NOT NULL,
	"otp" text NOT NULL,
	"type" text NOT NULL,
	"verified" integer NOT NULL DEFAULT 0,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS "idx_customers_email" ON "customers"("email");
CREATE INDEX IF NOT EXISTS "idx_customers_phone" ON "customers"("phone");
CREATE INDEX IF NOT EXISTS "idx_customers_google_id" ON "customers"("google_id");
CREATE INDEX IF NOT EXISTS "idx_customer_addresses_customer_id" ON "customer_addresses"("customer_id");
CREATE INDEX IF NOT EXISTS "idx_cart_customer_id" ON "cart"("customer_id");
CREATE INDEX IF NOT EXISTS "idx_cart_project_id" ON "cart"("project_id");
CREATE INDEX IF NOT EXISTS "idx_customer_sessions_customer_id" ON "customer_sessions"("customer_id");
CREATE INDEX IF NOT EXISTS "idx_customer_sessions_token" ON "customer_sessions"("token");
CREATE INDEX IF NOT EXISTS "idx_otp_verifications_identifier" ON "otp_verifications"("identifier");

-- Add unique constraint on cart to prevent duplicate items
CREATE UNIQUE INDEX IF NOT EXISTS "idx_cart_unique_item" ON "cart"("customer_id", "project_id", "quantity_option");
