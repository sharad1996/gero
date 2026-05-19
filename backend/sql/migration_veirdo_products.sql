-- Run inside database: ecommerce_multi_org
-- psql -U postgres -d ecommerce_multi_org -f backend/sql/migration_veirdo_products.sql

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS original_price NUMERIC(12, 2),
  ADD COLUMN IF NOT EXISTS best_price NUMERIC(12, 2),
  ADD COLUMN IF NOT EXISTS rating NUMERIC(3, 2) DEFAULT 4.5,
  ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS badge VARCHAR(60),
  ADD COLUMN IF NOT EXISTS sizes TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS colors TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS fabric VARCHAR(80),
  ADD COLUMN IF NOT EXISTS character_name VARCHAR(80),
  ADD COLUMN IF NOT EXISTS pattern_type VARCHAR(80),
  ADD COLUMN IF NOT EXISTS pattern_coverage VARCHAR(80),
  ADD COLUMN IF NOT EXISTS product_sub_type VARCHAR(80),
  ADD COLUMN IF NOT EXISTS is_sold_out BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;

-- Backfill MRP from current price where missing
UPDATE products
SET original_price = price
WHERE original_price IS NULL;

UPDATE products
SET best_price = ROUND(price * 0.85, 2)
WHERE best_price IS NULL;

CREATE INDEX IF NOT EXISTS idx_products_featured ON products (organization_id, is_featured);
CREATE INDEX IF NOT EXISTS idx_products_price ON products (organization_id, price);
CREATE INDEX IF NOT EXISTS idx_products_fabric ON products (organization_id, fabric);
