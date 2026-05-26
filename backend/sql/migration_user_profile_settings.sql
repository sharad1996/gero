-- Run inside ecommerce_multi_org database (after schema.sql)

-- User shipping / profile address
ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT;

-- Per-organization contact shown on user Contact / Support page
CREATE TABLE IF NOT EXISTS organization_contact (
  organization_id INTEGER PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  phone VARCHAR(40),
  email VARCHAR(140),
  address_text TEXT,
  support_hours VARCHAR(120),
  extra_note TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Per-organization shop filter configuration (JSON array)
CREATE TABLE IF NOT EXISTS organization_shop_filters (
  organization_id INTEGER PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  filters_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMP DEFAULT NOW()
);
