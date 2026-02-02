import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();
const { Pool } = pkg;

if (!process.env.DATABASE_URL) {
  console.warn("⚠️  DATABASE_URL not set in environment variables");
  console.warn("⚠️  Database operations will fail. Set DATABASE_URL in .env file");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Add connection timeout and retry settings
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 80000,
});

// Test connection
pool.connect()
  .then((client) => {
    console.log("✅ PostgreSQL connected successfully");
    client.release();
  })
  .catch((err) => {
    console.error("❌ PostgreSQL connection error:", err.message);
    console.error("❌ Make sure DATABASE_URL is set correctly in .env file");
    console.error("❌ Example: DATABASE_URL=postgres://user:password@localhost:5432/dbname");
  });

const db = drizzle(pool);

export default db;
