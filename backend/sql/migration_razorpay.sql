-- Run this on your PostgreSQL database (ecommerce_multi_org)
-- Razorpay payment records linked to logged-in users

-- Store Razorpay IDs on completed orders
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS razorpay_order_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS razorpay_payment_id VARCHAR(100);

-- Pending / completed online payment attempts (per user)
CREATE TABLE IF NOT EXISTS payment_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  razorpay_order_id VARCHAR(100) NOT NULL UNIQUE,
  razorpay_payment_id VARCHAR(100),
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  amount_rupees NUMERIC(12,2) NOT NULL CHECK (amount_rupees > 0),
  shipping_address TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payment_sessions_user ON payment_sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_payment_sessions_org ON payment_sessions (organization_id);
CREATE INDEX IF NOT EXISTS idx_orders_razorpay_order ON orders (razorpay_order_id);
