import db from "./db.js";
import { sql } from "drizzle-orm";
import dotenv from "dotenv";

dotenv.config();

async function runMigration() {
    try {
        console.log("🔄 Running migration: Allow multi-item orders...");

        // Make project_id nullable and add items column
        await db.execute(sql`
      ALTER TABLE "orders" ALTER COLUMN "project_id" DROP NOT NULL;
      ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "items" JSONB DEFAULT '[]';
    `);

        console.log("✅ Migration completed successfully!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Migration failed:", error);
        process.exit(1);
    }
}

runMigration();
