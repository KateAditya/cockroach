import db from "./db.js";
import { sql } from "drizzle-orm";
import dotenv from "dotenv";

dotenv.config();

async function runMigration() {
  try {
    console.log("🔄 Running migration: Add address fields to orders table...");

    // Add columns
    await db.execute(sql`
      ALTER TABLE "orders" 
      ADD COLUMN IF NOT EXISTS "alternate_phone" text,
      ADD COLUMN IF NOT EXISTS "address_line1" text,
      ADD COLUMN IF NOT EXISTS "address_line2" text,
      ADD COLUMN IF NOT EXISTS "landmark" text,
      ADD COLUMN IF NOT EXISTS "city" text,
      ADD COLUMN IF NOT EXISTS "state" text,
      ADD COLUMN IF NOT EXISTS "pincode" text,
      ADD COLUMN IF NOT EXISTS "country" text DEFAULT 'India'
    `);

    console.log("✅ Migration completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
}

runMigration();
