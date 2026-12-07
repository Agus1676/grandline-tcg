-- Grand Line TCG — Neon Serverless Postgres Enterprise Schema

CREATE TABLE IF NOT EXISTS gl_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  game TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS gl_products (
  id TEXT PRIMARY KEY,
  sku TEXT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  game TEXT NOT NULL,
  tcg_category TEXT NOT NULL,
  expansion TEXT NOT NULL DEFAULT '',
  card_rarity TEXT,
  card_number TEXT,
  language TEXT NOT NULL DEFAULT 'Inglés',
  condition TEXT NOT NULL DEFAULT 'Sellado Nuevo',
  finish TEXT NOT NULL DEFAULT 'Normal',
  real_photo_url TEXT,
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published',
  price_usd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cost_usd NUMERIC(12, 2),
  compare_at_price_usd NUMERIC(12, 2),
  stock INTEGER NOT NULL DEFAULT 0,
  min_stock_alert INTEGER NOT NULL DEFAULT 3,
  hide_when_out_of_stock BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  is_preorder BOOLEAN NOT NULL DEFAULT FALSE,
  release_date TEXT,
  rating NUMERIC(3, 2) NOT NULL DEFAULT 5.0,
  review_count INTEGER NOT NULL DEFAULT 0,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE gl_products ADD COLUMN IF NOT EXISTS finish TEXT NOT NULL DEFAULT 'Normal';
ALTER TABLE gl_products ADD COLUMN IF NOT EXISTS real_photo_url TEXT;

CREATE INDEX IF NOT EXISTS idx_gl_products_game ON gl_products (game);
CREATE INDEX IF NOT EXISTS idx_gl_products_status ON gl_products (status);
CREATE INDEX IF NOT EXISTS idx_gl_products_category ON gl_products (tcg_category);

CREATE TABLE IF NOT EXISTS gl_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_dni TEXT NOT NULL DEFAULT '',
  delivery_method TEXT NOT NULL,
  shipping_address JSONB,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal_usd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  subtotal_ars NUMERIC(14, 2) NOT NULL DEFAULT 0,
  shipping_fee_ars NUMERIC(14, 2) NOT NULL DEFAULT 0,
  discount_ars NUMERIC(14, 2) NOT NULL DEFAULT 0,
  gateway_fee_ars NUMERIC(14, 2) NOT NULL DEFAULT 0,
  total_ars NUMERIC(14, 2) NOT NULL DEFAULT 0,
  total_usd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  exchange_rate_used NUMERIC(12, 2) NOT NULL DEFAULT 1665,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  fulfillment_status TEXT NOT NULL DEFAULT 'unfulfilled',
  payment_method TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'web',
  mercadopago_payment_id TEXT,
  tracking_number TEXT,
  shipping_carrier TEXT,
  receipt_id TEXT,
  notes TEXT
);

ALTER TABLE gl_orders ADD COLUMN IF NOT EXISTS receipt_id TEXT;

CREATE INDEX IF NOT EXISTS idx_gl_orders_created_at ON gl_orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gl_orders_status ON gl_orders (payment_status, fulfillment_status);

CREATE TABLE IF NOT EXISTS gl_coupons (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  value NUMERIC(12, 2) NOT NULL DEFAULT 0,
  min_purchase_usd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  max_uses INTEGER NOT NULL DEFAULT 100,
  max_uses_per_user INTEGER NOT NULL DEFAULT 1,
  used_count INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  exclude_preorder BOOLEAN NOT NULL DEFAULT TRUE,
  category_scope TEXT NOT NULL DEFAULT 'all',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE gl_coupons ADD COLUMN IF NOT EXISTS max_uses_per_user INTEGER NOT NULL DEFAULT 1;
ALTER TABLE gl_coupons ADD COLUMN IF NOT EXISTS exclude_preorder BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS gl_customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  dni TEXT NOT NULL DEFAULT '',
  total_spent_ars NUMERIC(14, 2) NOT NULL DEFAULT 0,
  total_spent_usd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  orders_count INTEGER NOT NULL DEFAULT 0,
  last_order_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  tag TEXT NOT NULL DEFAULT 'Nuevo',
  notes TEXT
);

CREATE TABLE IF NOT EXISTS gl_price_history (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  description TEXT NOT NULL,
  affected_count INTEGER NOT NULL DEFAULT 0,
  previous_prices JSONB NOT NULL DEFAULT '{}'::jsonb,
  rolled_back BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS gl_stock_movements (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  delta INTEGER NOT NULL,
  previous_stock INTEGER NOT NULL,
  new_stock INTEGER NOT NULL,
  reason TEXT NOT NULL,
  note TEXT
);

CREATE INDEX IF NOT EXISTS idx_gl_stock_movements_created ON gl_stock_movements (created_at DESC);

CREATE TABLE IF NOT EXISTS gl_stock_reservations (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gl_reservations_prod_exp ON gl_stock_reservations (product_id, expires_at);

CREATE TABLE IF NOT EXISTS gl_abandoned_carts (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL UNIQUE,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_usd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_ars NUMERIC(14, 2) NOT NULL DEFAULT 0,
  recovered BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gl_admin_users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  password_hash TEXT,
  totp_secret TEXT,
  totp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ
);

ALTER TABLE gl_admin_users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE gl_admin_users ADD COLUMN IF NOT EXISTS totp_secret TEXT;
ALTER TABLE gl_admin_users ADD COLUMN IF NOT EXISTS totp_enabled BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE gl_admin_users ADD COLUMN IF NOT EXISTS failed_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE gl_admin_users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
ALTER TABLE gl_admin_users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS gl_admin_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  csrf_token TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT,
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gl_sessions_token ON gl_admin_sessions (token_hash);

CREATE TABLE IF NOT EXISTS gl_audit_logs (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id TEXT,
  user_email TEXT,
  ip TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  old_value JSONB,
  new_value JSONB
);

CREATE INDEX IF NOT EXISTS idx_gl_audit_created ON gl_audit_logs (created_at DESC);

CREATE TABLE IF NOT EXISTS gl_rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gl_transfer_receipts (
  id TEXT PRIMARY KEY,
  order_id TEXT,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gl_store_settings (
  id TEXT PRIMARY KEY,
  settings JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
