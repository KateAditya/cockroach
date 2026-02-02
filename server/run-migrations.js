import pkg from "pg";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function runMigrations() {
  const client = await pool.connect();
  try {
    console.log("🔄 Starting database migrations...\n");

    // Create migrations tracking table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) UNIQUE NOT NULL,
        executed_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Get list of migration files
    const migrations = [
      "0001_add_selected_addons_to_orders.sql",
      "0002_add_reviews_table.sql",
      "0003_add_category_priority.sql",
      "0004_add_video_fields.sql",
      "0005_cockroach_paste_conversion.sql",
      "0006_add_site_settings.sql",
      "0007_add_cart_and_customers.sql",
    ];

    for (const migrationFile of migrations) {
      // Check if migration has already been run
      const checkResult = await client.query(
        "SELECT filename FROM _migrations WHERE filename = $1",
        [migrationFile],
      );

      if (checkResult.rows.length > 0) {
        console.log(`⏭️  Skipping ${migrationFile} (already executed)`);
        continue;
      }

      console.log(`📝 Running ${migrationFile}...`);

      try {
        const migrationPath = join(
          __dirname,
          "..",
          "migrations",
          migrationFile,
        );
        const migrationSQL = readFileSync(migrationPath, "utf-8");

        // Execute migration
        await client.query(migrationSQL);

        // Record migration
        await client.query("INSERT INTO _migrations (filename) VALUES ($1)", [
          migrationFile,
        ]);

        console.log(`✅ Successfully executed ${migrationFile}\n`);
      } catch (error) {
        console.error(`❌ Error executing ${migrationFile}:`, error.message);
        throw error;
      }
    }

    console.log("✅ All migrations completed successfully!");
  } catch (error) {
    console.error("❌ Migration failed:", error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
