import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();

// Get the raw pool for direct SQL execution
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function initializeDatabase() {
  const client = await pool.connect();
  try {
    // Check if users table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);

    const tablesExist = tableCheck.rows[0]?.exists;

    if (!tablesExist) {
      console.log("📦 Database tables not found. Creating tables...");

      // Create users table
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          username TEXT NOT NULL UNIQUE,
          password TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'admin',
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);

      // Create categories table
      await client.query(`
        CREATE TABLE IF NOT EXISTS categories (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          name TEXT NOT NULL UNIQUE,
          description TEXT,
          priority INTEGER DEFAULT 0,
          parent_id VARCHAR REFERENCES categories(id) ON DELETE CASCADE,
          custom_fields JSONB,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);
      
      // Add priority column if it doesn't exist (for existing databases)
      await client.query(`
        ALTER TABLE categories ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 0;
      `);
      
      // Add parent_id column if it doesn't exist (for existing databases)
      await client.query(`
        ALTER TABLE categories ADD COLUMN IF NOT EXISTS parent_id VARCHAR;
      `);
      
      // Add foreign key constraint for parent_id if it doesn't exist
      await client.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'categories_parent_id_fkey'
          ) THEN
            ALTER TABLE categories ADD CONSTRAINT categories_parent_id_fkey 
            FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE;
          END IF;
        END $$;
      `);
      
      // Create index for priority sorting
      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_categories_priority ON categories(priority DESC, name ASC);
      `);
      
      // Create index for parent_id
      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
      `);

      // Create projects table
      await client.query(`
        CREATE TABLE IF NOT EXISTS projects (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          image_url TEXT NOT NULL,
          zip_url TEXT NOT NULL DEFAULT 'https://drive.google.com/file/d/1A2B3C4D5E6F7G8H9I0J/view?usp=sharing',
          tech_stack TEXT[] NOT NULL,
          addons JSONB NOT NULL DEFAULT '[]',
          price DECIMAL(10, 2) NOT NULL,
          discount DECIMAL(5, 2) DEFAULT '0',
          demo_url TEXT,
          custom_fields JSONB,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);
      
      // Add demo_url column to existing projects table if it doesn't exist
      await client.query(`
        ALTER TABLE projects ADD COLUMN IF NOT EXISTS demo_url TEXT;
      `);

      // Create project_categories join table
      await client.query(`
        CREATE TABLE IF NOT EXISTS project_categories (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          project_id VARCHAR NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          category_id VARCHAR NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);

      // Create orders table
      await client.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          user_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          project_id VARCHAR NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          amount DECIMAL(10, 2) NOT NULL,
          razorpay_order_id TEXT,
          razorpay_payment_id TEXT,
          razorpay_signature TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          download_token TEXT UNIQUE,
          token_expiry TIMESTAMP,
          selected_addons JSONB DEFAULT '[]',
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);
      
      // Add selected_addons column to existing orders table if it doesn't exist
      await client.query(`
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS selected_addons JSONB DEFAULT '[]';
      `);

      // Create reviews table
      await client.query(`
        CREATE TABLE IF NOT EXISTS reviews (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          project_id VARCHAR NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          order_id VARCHAR REFERENCES orders(id) ON DELETE SET NULL,
          user_name TEXT NOT NULL,
          email TEXT NOT NULL,
          rating INTEGER NOT NULL,
          comment TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);

      console.log("✅ Database tables created successfully");
      
      // Create default admin user if it doesn't exist
      await createDefaultAdmin(client);
      
      return true;
    } else {
      console.log("✅ Database tables already exist");
      
      // Ensure selected_addons column exists in orders table (for existing databases)
      try {
        await client.query(`
          ALTER TABLE orders ADD COLUMN IF NOT EXISTS selected_addons JSONB DEFAULT '[]';
        `);
        console.log("✅ Ensured selected_addons column exists in orders table");
      } catch (error) {
        console.log("⚠️  Note: selected_addons column check:", error.message);
      }
      
      // Ensure demo_url column exists in projects table (for existing databases)
      try {
        await client.query(`
          ALTER TABLE projects ADD COLUMN IF NOT EXISTS demo_url TEXT;
        `);
        console.log("✅ Ensured demo_url column exists in projects table");
      } catch (error) {
        console.log("⚠️  Note: demo_url column check:", error.message);
      }
      
      // Ensure parent_id column exists in categories table (for existing databases)
      try {
        await client.query(`
          ALTER TABLE categories ADD COLUMN IF NOT EXISTS parent_id VARCHAR;
        `);
        // Add foreign key constraint if it doesn't exist
        await client.query(`
          DO $$
          BEGIN
            IF NOT EXISTS (
              SELECT 1 FROM pg_constraint WHERE conname = 'categories_parent_id_fkey'
            ) THEN
              ALTER TABLE categories ADD CONSTRAINT categories_parent_id_fkey 
              FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE;
            END IF;
          END $$;
        `);
        // Create index for parent_id if it doesn't exist
        await client.query(`
          CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
        `);
        console.log("✅ Ensured parent_id column exists in categories table");
      } catch (error) {
        console.log("⚠️  Note: parent_id column check:", error.message);
      }
      
      // Check if admin user exists, create if not
      await createDefaultAdmin(client);
      
      return false;
    }
  } catch (error) {
    console.error("❌ Error initializing database:", error.message);
    throw error;
  } finally {
    client.release();
  }
}

async function createDefaultAdmin(client) {
  try {
    // Check if admin user exists
    const userCheck = await client.query(`
      SELECT id FROM users WHERE username = 'admin' LIMIT 1;
    `);

    if (userCheck.rows.length === 0) {
      console.log("👤 Creating default admin user...");
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await client.query(`
        INSERT INTO users (username, password, role)
        VALUES ('admin', $1, 'admin')
        ON CONFLICT (username) DO NOTHING;
      `, [hashedPassword]);
      
      console.log("✅ Default admin user created (username: admin, password: admin123)");
    }
  } catch (error) {
    console.error("⚠️  Error creating default admin user:", error.message);
    // Don't throw - this is not critical
  }
}

