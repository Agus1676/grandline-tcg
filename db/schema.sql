-- Grand Line TCG — Neon Serverless Postgres Schema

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
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_gl_orders_created_at ON gl_orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gl_orders_status ON gl_orders (payment_status, fulfillment_status);

CREATE TABLE IF NOT EXISTS gl_coupons (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  value NUMERIC(12, 2) NOT NULL DEFAULT 0,
  min_purchase_usd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  max_uses INTEGER NOT NULL DEFAULT 100,
  used_count INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  category_scope TEXT NOT NULL DEFAULT 'all',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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

CREATE TABLE IF NOT EXISTS gl_admin_users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS gl_store_settings (
  id TEXT PRIMARY KEY,
  settings JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
