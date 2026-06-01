-- Run once in pgAdmin against ecommerce_multi_org database.

-- Color variant groups (link similar products e.g. same t-shirt in different colors)
CREATE TABLE IF NOT EXISTS product_variant_groups (
  id SERIAL PRIMARY KEY,
  organization_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS variant_group_id INTEGER REFERENCES product_variant_groups(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS color_label VARCHAR(60);

CREATE INDEX IF NOT EXISTS idx_products_variant_group ON products (variant_group_id);

-- Cart line size (clothes only; empty string for non-sized items)
ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS selected_size VARCHAR(20) NOT NULL DEFAULT '';

ALTER TABLE cart_items DROP CONSTRAINT IF EXISTS cart_items_user_id_product_id_key;

CREATE UNIQUE INDEX IF NOT EXISTS idx_cart_user_product_size
  ON cart_items (user_id, product_id, selected_size);
