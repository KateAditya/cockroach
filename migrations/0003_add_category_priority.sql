-- Add priority field to categories table
ALTER TABLE categories ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 0;

-- Create index for faster sorting
CREATE INDEX IF NOT EXISTS idx_categories_priority ON categories(priority DESC, name ASC);

