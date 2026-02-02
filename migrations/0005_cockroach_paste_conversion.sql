-- Migration to convert ProjectMart to Cockroach Paste Site

-- Add new columns to projects table
ALTER TABLE projects ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS quantities JSONB DEFAULT '[]'::jsonb;

-- Make zipUrl nullable and remove techStack requirement
ALTER TABLE projects ALTER COLUMN zip_url DROP NOT NULL;
ALTER TABLE projects ALTER COLUMN zip_url DROP DEFAULT;
ALTER TABLE projects DROP COLUMN IF EXISTS tech_stack;

-- Create units table for quantity units (ml, l, kg, etc.)
CREATE TABLE IF NOT EXISTS units (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Insert default units
INSERT INTO units (name, display_name) VALUES
  ('ml', 'Milliliters'),
  ('l', 'Liters'),
  ('g', 'Grams'),
  ('kg', 'Kilograms'),
  ('oz', 'Ounces'),
  ('lb', 'Pounds')
ON CONFLICT (name) DO NOTHING;

-- Update existing projects to have empty images array if null
UPDATE projects SET images = '[]'::jsonb WHERE images IS NULL;
UPDATE projects SET quantities = '[]'::jsonb WHERE quantities IS NULL;

-- Add comments
COMMENT ON COLUMN projects.images IS 'Array of image URLs in display order';
COMMENT ON COLUMN projects.quantities IS 'Array of {value, unit, sufficientFor, price} objects';
COMMENT ON TABLE units IS 'Available units for product quantities';
