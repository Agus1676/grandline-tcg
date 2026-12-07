// Vercel Serverless Function: /api/store
// Grand Line TCG — Neon Serverless Postgres Backend API
import { neon } from '@neondatabase/serverless';

let _sql = null;
function getSql() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not configured');
    }
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

const mapCategory = (r) => ({
  id: r.id,
  name: r.name,
  slug: r.slug,
  game: r.game,
  description: r.description ?? undefined,
  imageUrl: r.image_url ?? undefined,
  sortOrder: Number(r.sort_order ?? 0),
});

const mapProduct = (r) => ({
  id: r.id,
  sku: r.sku ?? undefined,
  slug: r.slug,
  name: r.name,
  game: r.game,
  tcgCategory: r.tcg_category,
  expansion: r.expansion,
  cardRarity: r.card_rarity ?? undefined,
  cardNumber: r.card_number ?? undefined,
  language: r.language,
  condition: r.condition,
  tagline: r.tagline,
  description: r.description,
  status: r.status,
  priceUsd: Number(r.price_usd),
  costUsd: r.cost_usd !== null && r.cost_usd !== undefined ? Number(r.cost_usd) : undefined,
  compareAtPriceUsd:
    r.compare_at_price_usd !== null && r.compare_at_price_usd !== undefined
      ? Number(r.compare_at_price_usd)
      : undefined,
  stock: Number(r.stock),
  minStockAlert: Number(r.min_stock_alert ?? 3),
  hideWhenOutOfStock: Boolean(r.hide_when_out_of_stock),
  isFeatured: Boolean(r.is_featured),
  isNewArrival: Boolean(r.is_new_arrival),
  isBestSeller: Boolean(r.is_best_seller),
  isPreorder: Boolean(r.is_preorder),
  releaseDate: r.release_date ?? undefined,
  rating: Number(r.rating ?? 5),
  reviewCount: Number(r.review_count ?? 0),
  images: Array.isArray(r.images) ? r.images : [],
  variants: Array.isArray(r.variants) ? r.variants : [],
  features: Array.isArray(r.features) ? r.features : undefined,
  specs: r.specs && typeof r.specs === 'object' ? r.specs : undefined,
});

const mapOrder = (r) => ({
  id: r.id,
  orderNumber: r.order_number,
  createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
  customerName: r.customer_name,
  customerEmail: r.customer_email,
  customerPhone: r.customer_phone,
  customerDni: r.customer_dni,
  deliveryMethod: r.delivery_method,
  shippingAddress: r.shipping_address ?? undefined,
  items: Array.isArray(r.items) ? r.items : [],
  subtotalUsd: Number(r.subtotal_usd),
  subtotalArs: Number(r.subtotal_ars),
  shippingFeeArs: Number(r.shipping_fee_ars),
  discountArs: Number(r.discount_ars),
  gatewayFeeArs: Number(r.gateway_fee_ars ?? 0),
  totalArs: Number(r.total_ars),
  totalUsd: Number(r.total_usd),
  exchangeRateUsed: Number(r.exchange_rate_used),
  paymentStatus: r.payment_status,
  fulfillmentStatus: r.fulfillment_status,
  paymentMethod: r.payment_method,
  source: r.source ?? 'web',
  mercadopagoPaymentId: r.mercadopago_payment_id ?? undefined,
  trackingNumber: r.tracking_number ?? undefined,
  shippingCarrier: r.shipping_carrier ?? undefined,
  notes: r.notes ?? undefined,
});

const mapCoupon = (r) => ({
  id: r.id,
  code: r.code,
  type: r.type,
  value: Number(r.value),
  minPurchaseUsd: Number(r.min_purchase_usd),
  maxUses: Number(r.max_uses),
  usedCount: Number(r.used_count),
  expiresAt: r.expires_at,
  active: Boolean(r.active),
  categoryScope: r.category_scope,
});

const mapCustomer = (r) => ({
  id: r.id,
  name: r.name,
  email: r.email,
  phone: r.phone,
  dni: r.dni,
  totalSpentArs: Number(r.total_spent_ars),
  totalSpentUsd: Number(r.total_spent_usd),
  ordersCount: Number(r.orders_count),
  lastOrderAt: r.last_order_at instanceof Date ? r.last_order_at.toISOString() : r.last_order_at,
  tag: r.tag,
  notes: r.notes ?? undefined,
});

const mapPriceHistory = (r) => ({
  id: r.id,
  createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
  description: r.description,
  affectedCount: Number(r.affected_count),
  previousPrices: r.previous_prices ?? {},
  rolledBack: Boolean(r.rolled_back),
});

const mapStockMovement = (r) => ({
  id: r.id,
  createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
  productId: r.product_id,
  productName: r.product_name,
  delta: Number(r.delta),
  previousStock: Number(r.previous_stock),
  newStock: Number(r.new_stock),
  reason: r.reason,
  note: r.note ?? undefined,
});

async function upsertProduct(sql, p) {
  await sql`
    INSERT INTO gl_products (
      id, sku, slug, name, game, tcg_category, expansion, card_rarity, card_number,
      language, condition, tagline, description, status, price_usd, cost_usd,
      compare_at_price_usd, stock, min_stock_alert, hide_when_out_of_stock,
      is_featured, is_new_arrival, is_best_seller, is_preorder, release_date,
      rating, review_count, images, variants, features, specs, updated_at
    ) VALUES (
      ${p.id}, ${p.sku ?? null}, ${p.slug}, ${p.name}, ${p.game}, ${p.tcgCategory},
      ${p.expansion ?? ''}, ${p.cardRarity ?? null}, ${p.cardNumber ?? null},
      ${p.language ?? 'Inglés'}, ${p.condition ?? 'Sellado Nuevo'}, ${p.tagline ?? ''},
      ${p.description ?? ''}, ${p.status ?? 'published'}, ${p.priceUsd ?? 0},
      ${p.costUsd ?? null}, ${p.compareAtPriceUsd ?? null}, ${p.stock ?? 0},
      ${p.minStockAlert ?? 3}, ${Boolean(p.hideWhenOutOfStock)},
      ${Boolean(p.isFeatured)}, ${Boolean(p.isNewArrival)}, ${Boolean(p.isBestSeller)},
      ${Boolean(p.isPreorder)}, ${p.releaseDate ?? null}, ${p.rating ?? 5},
      ${p.reviewCount ?? 0}, ${JSON.stringify(p.images ?? [])}::jsonb,
      ${JSON.stringify(p.variants ?? [])}::jsonb, ${JSON.stringify(p.features ?? [])}::jsonb,
      ${JSON.stringify(p.specs ?? {})}::jsonb, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      sku = EXCLUDED.sku,
      slug = EXCLUDED.slug,
      name = EXCLUDED.name,
      game = EXCLUDED.game,
      tcg_category = EXCLUDED.tcg_category,
      expansion = EXCLUDED.expansion,
      card_rarity = EXCLUDED.card_rarity,
      card_number = EXCLUDED.card_number,
      language = EXCLUDED.language,
      condition = EXCLUDED.condition,
      tagline = EXCLUDED.tagline,
      description = EXCLUDED.description,
      status = EXCLUDED.status,
      price_usd = EXCLUDED.price_usd,
      cost_usd = EXCLUDED.cost_usd,
      compare_at_price_usd = EXCLUDED.compare_at_price_usd,
      stock = EXCLUDED.stock,
      min_stock_alert = EXCLUDED.min_stock_alert,
      hide_when_out_of_stock = EXCLUDED.hide_when_out_of_stock,
      is_featured = EXCLUDED.is_featured,
      is_new_arrival = EXCLUDED.is_new_arrival,
      is_best_seller = EXCLUDED.is_best_seller,
      is_preorder = EXCLUDED.is_preorder,
      release_date = EXCLUDED.release_date,
      images = EXCLUDED.images,
      variants = EXCLUDED.variants,
      features = EXCLUDED.features,
      specs = EXCLUDED.specs,
      updated_at = NOW()
  `;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const sql = getSql();

    if (req.method === 'GET') {
      const [cats, prods, ords, coups, custs, hist, movs, users, sett] = await Promise.all([
        sql`SELECT * FROM gl_categories ORDER BY sort_order ASC`,
        sql`SELECT * FROM gl_products ORDER BY created_at DESC`,
        sql`SELECT * FROM gl_orders ORDER BY created_at DESC`,
        sql`SELECT * FROM gl_coupons ORDER BY created_at DESC`,
        sql`SELECT * FROM gl_customers ORDER BY total_spent_ars DESC`,
        sql`SELECT * FROM gl_price_history ORDER BY created_at DESC`,
        sql`SELECT * FROM gl_stock_movements ORDER BY created_at DESC LIMIT 100`,
        sql`SELECT * FROM gl_admin_users ORDER BY id ASC`,
        sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`,
      ]);

      return res.status(200).json({
        ok: true,
        categories: cats.map(mapCategory),
        products: prods.map(mapProduct),
        orders: ords.map(mapOrder),
        coupons: coups.map(mapCoupon),
        customers: custs.map(mapCustomer),
        priceHistory: hist.map(mapPriceHistory),
        stockMovements: movs.map(mapStockMovement),
        adminUsers: users,
        settings: sett[0]?.settings ?? null,
      });
    }

    if (req.method === 'POST') {
      const { action, payload } = req.body || {};

      switch (action) {
        case 'seed_initial': {
          const existing = await sql`SELECT COUNT(*)::int AS cnt FROM gl_products`;
          if (existing[0]?.cnt > 0) {
            return res.status(200).json({ ok: true, skipped: true });
          }

          for (const c of payload.categories || []) {
            await sql`
              INSERT INTO gl_categories (id, name, slug, game, description, image_url, sort_order)
              VALUES (${c.id}, ${c.name}, ${c.slug}, ${c.game}, ${c.description ?? null}, ${c.imageUrl ?? null}, ${c.sortOrder ?? 0})
              ON CONFLICT (id) DO NOTHING
            `;
          }
          for (const p of payload.products || []) {
            await upsertProduct(sql, p);
          }
          for (const o of payload.orders || []) {
            await sql`
              INSERT INTO gl_orders (
                id, order_number, created_at, customer_name, customer_email, customer_phone,
                customer_dni, delivery_method, shipping_address, items, subtotal_usd, subtotal_ars,
                shipping_fee_ars, discount_ars, gateway_fee_ars, total_ars, total_usd,
                exchange_rate_used, payment_status, fulfillment_status, payment_method,
                source, tracking_number, shipping_carrier, notes
              ) VALUES (
                ${o.id}, ${o.orderNumber}, ${o.createdAt}, ${o.customerName}, ${o.customerEmail},
                ${o.customerPhone}, ${o.customerDni ?? ''}, ${o.deliveryMethod},
                ${o.shippingAddress ? JSON.stringify(o.shippingAddress) : null}::jsonb,
                ${JSON.stringify(o.items ?? [])}::jsonb, ${o.subtotalUsd}, ${o.subtotalArs},
                ${o.shippingFeeArs}, ${o.discountArs}, ${o.gatewayFeeArs ?? 0},
                ${o.totalArs}, ${o.totalUsd}, ${o.exchangeRateUsed}, ${o.paymentStatus},
                ${o.fulfillmentStatus}, ${o.paymentMethod}, ${o.source ?? 'web'},
                ${o.trackingNumber ?? null}, ${o.shippingCarrier ?? null}, ${o.notes ?? null}
              ) ON CONFLICT (id) DO NOTHING
            `;
          }
          for (const cp of payload.coupons || []) {
            await sql`
              INSERT INTO gl_coupons (id, code, type, value, min_purchase_usd, max_uses, used_count, expires_at, active, category_scope)
              VALUES (${cp.id}, ${cp.code}, ${cp.type}, ${cp.value}, ${cp.minPurchaseUsd}, ${cp.maxUses}, ${cp.usedCount}, ${cp.expiresAt}, ${cp.active}, ${cp.categoryScope})
              ON CONFLICT (id) DO NOTHING
            `;
          }
          for (const cu of payload.customers || []) {
            await sql`
              INSERT INTO gl_customers (id, name, email, phone, dni, total_spent_ars, total_spent_usd, orders_count, last_order_at, tag, notes)
              VALUES (${cu.id}, ${cu.name}, ${cu.email}, ${cu.phone}, ${cu.dni ?? ''}, ${cu.totalSpentArs}, ${cu.totalSpentUsd}, ${cu.ordersCount}, ${cu.lastOrderAt}, ${cu.tag}, ${cu.notes ?? null})
              ON CONFLICT (id) DO NOTHING
            `;
          }
          for (const m of payload.stockMovements || []) {
            await sql`
              INSERT INTO gl_stock_movements (id, created_at, product_id, product_name, delta, previous_stock, new_stock, reason, note)
              VALUES (${m.id}, ${m.createdAt}, ${m.productId}, ${m.productName}, ${m.delta}, ${m.previousStock}, ${m.newStock}, ${m.reason}, ${m.note ?? null})
              ON CONFLICT (id) DO NOTHING
            `;
          }
          for (const u of payload.adminUsers || []) {
            await sql`
              INSERT INTO gl_admin_users (id, name, email, role, active)
              VALUES (${u.id}, ${u.name}, ${u.email}, ${u.role}, ${u.active})
              ON CONFLICT (id) DO NOTHING
            `;
          }
          if (payload.settings) {
            await sql`
              INSERT INTO gl_store_settings (id, settings, updated_at)
              VALUES ('default', ${JSON.stringify(payload.settings)}::jsonb, NOW())
              ON CONFLICT (id) DO NOTHING
            `;
          }
          return res.status(200).json({ ok: true, seeded: true });
        }

        case 'upsert_product': {
          await upsertProduct(sql, payload.product);
          if (payload.stockMovement) {
            const m = payload.stockMovement;
            await sql`
              INSERT INTO gl_stock_movements (id, created_at, product_id, product_name, delta, previous_stock, new_stock, reason, note)
              VALUES (${m.id}, ${m.createdAt}, ${m.productId}, ${m.productName}, ${m.delta}, ${m.previousStock}, ${m.newStock}, ${m.reason}, ${m.note ?? null})
            `;
          }
          return res.status(200).json({ ok: true });
        }

        case 'delete_product': {
          await sql`DELETE FROM gl_products WHERE id = ${payload.id}`;
          return res.status(200).json({ ok: true });
        }

        case 'bulk_update_prices': {
          for (const u of payload.updates || []) {
            await sql`
              UPDATE gl_products
              SET price_usd = ${u.priceUsd}, variants = ${JSON.stringify(u.variants)}::jsonb, updated_at = NOW()
              WHERE id = ${u.id}
            `;
          }
          const h = payload.historyEntry;
          if (h) {
            await sql`
              INSERT INTO gl_price_history (id, created_at, description, affected_count, previous_prices, rolled_back)
              VALUES (${h.id}, ${h.createdAt}, ${h.description}, ${h.affectedCount}, ${JSON.stringify(h.previousPrices)}::jsonb, FALSE)
            `;
          }
          return res.status(200).json({ ok: true });
        }

        case 'rollback_price': {
          for (const u of payload.updates || []) {
            await sql`
              UPDATE gl_products
              SET price_usd = ${u.priceUsd}, variants = ${JSON.stringify(u.variants)}::jsonb, updated_at = NOW()
              WHERE id = ${u.id}
            `;
          }
          await sql`UPDATE gl_price_history SET rolled_back = TRUE WHERE id = ${payload.historyId}`;
          return res.status(200).json({ ok: true });
        }

        case 'create_order': {
          const o = payload.order;
          await sql`
            INSERT INTO gl_orders (
              id, order_number, created_at, customer_name, customer_email, customer_phone,
              customer_dni, delivery_method, shipping_address, items, subtotal_usd, subtotal_ars,
              shipping_fee_ars, discount_ars, gateway_fee_ars, total_ars, total_usd,
              exchange_rate_used, payment_status, fulfillment_status, payment_method,
              source, tracking_number, shipping_carrier, notes
            ) VALUES (
              ${o.id}, ${o.orderNumber}, ${o.createdAt}, ${o.customerName}, ${o.customerEmail},
              ${o.customerPhone}, ${o.customerDni ?? ''}, ${o.deliveryMethod},
              ${o.shippingAddress ? JSON.stringify(o.shippingAddress) : null}::jsonb,
              ${JSON.stringify(o.items ?? [])}::jsonb, ${o.subtotalUsd}, ${o.subtotalArs},
              ${o.shippingFeeArs}, ${o.discountArs}, ${o.gatewayFeeArs ?? 0},
              ${o.totalArs}, ${o.totalUsd}, ${o.exchangeRateUsed}, ${o.paymentStatus},
              ${o.fulfillmentStatus}, ${o.paymentMethod}, ${o.source ?? 'web'},
              ${o.trackingNumber ?? null}, ${o.shippingCarrier ?? null}, ${o.notes ?? null}
            )
          `;
          for (const st of payload.stockUpdates || []) {
            await sql`UPDATE gl_products SET stock = ${st.newStock}, updated_at = NOW() WHERE id = ${st.productId}`;
          }
          for (const m of payload.stockMovements || []) {
            await sql`
              INSERT INTO gl_stock_movements (id, created_at, product_id, product_name, delta, previous_stock, new_stock, reason, note)
              VALUES (${m.id}, ${m.createdAt}, ${m.productId}, ${m.productName}, ${m.delta}, ${m.previousStock}, ${m.newStock}, ${m.reason}, ${m.note ?? null})
            `;
          }
          if (payload.customer) {
            const cu = payload.customer;
            await sql`
              INSERT INTO gl_customers (id, name, email, phone, dni, total_spent_ars, total_spent_usd, orders_count, last_order_at, tag, notes)
              VALUES (${cu.id}, ${cu.name}, ${cu.email}, ${cu.phone}, ${cu.dni ?? ''}, ${cu.totalSpentArs}, ${cu.totalSpentUsd}, ${cu.ordersCount}, ${cu.lastOrderAt}, ${cu.tag}, ${cu.notes ?? null})
              ON CONFLICT (email) DO UPDATE SET
                name = EXCLUDED.name,
                phone = EXCLUDED.phone,
                total_spent_ars = EXCLUDED.total_spent_ars,
                total_spent_usd = EXCLUDED.total_spent_usd,
                orders_count = EXCLUDED.orders_count,
                last_order_at = EXCLUDED.last_order_at
            `;
          }
          return res.status(200).json({ ok: true });
        }

        case 'update_order_status': {
          await sql`
            UPDATE gl_orders
            SET
              payment_status = COALESCE(${payload.paymentStatus ?? null}, payment_status),
              fulfillment_status = COALESCE(${payload.fulfillmentStatus ?? null}, fulfillment_status),
              tracking_number = COALESCE(${payload.trackingNumber ?? null}, tracking_number),
              shipping_carrier = COALESCE(${payload.shippingCarrier ?? null}, shipping_carrier)
            WHERE id = ${payload.orderId}
          `;
          return res.status(200).json({ ok: true });
        }

        case 'upsert_coupon': {
          const cp = payload.coupon;
          await sql`
            INSERT INTO gl_coupons (id, code, type, value, min_purchase_usd, max_uses, used_count, expires_at, active, category_scope)
            VALUES (${cp.id}, ${cp.code}, ${cp.type}, ${cp.value}, ${cp.minPurchaseUsd}, ${cp.maxUses}, ${cp.usedCount}, ${cp.expiresAt}, ${cp.active}, ${cp.categoryScope})
            ON CONFLICT (id) DO UPDATE SET
              active = EXCLUDED.active,
              used_count = EXCLUDED.used_count
          `;
          return res.status(200).json({ ok: true });
        }

        case 'delete_coupon': {
          await sql`DELETE FROM gl_coupons WHERE id = ${payload.id}`;
          return res.status(200).json({ ok: true });
        }

        case 'update_customer': {
          const cu = payload.customer;
          await sql`
            UPDATE gl_customers
            SET tag = ${cu.tag}, notes = ${cu.notes ?? null}
            WHERE id = ${cu.id}
          `;
          return res.status(200).json({ ok: true });
        }

        case 'upsert_admin_user': {
          const u = payload.user;
          await sql`
            INSERT INTO gl_admin_users (id, name, email, role, active)
            VALUES (${u.id}, ${u.name}, ${u.email}, ${u.role}, ${u.active})
            ON CONFLICT (id) DO UPDATE SET active = EXCLUDED.active, role = EXCLUDED.role
          `;
          return res.status(200).json({ ok: true });
        }

        case 'update_settings': {
          await sql`
            INSERT INTO gl_store_settings (id, settings, updated_at)
            VALUES ('default', ${JSON.stringify(payload.settings)}::jsonb, NOW())
            ON CONFLICT (id) DO UPDATE SET settings = EXCLUDED.settings, updated_at = NOW()
          `;
          return res.status(200).json({ ok: true });
        }

        default:
          return res.status(400).json({ error: 'Unknown action' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Neon /api/store error:', err);
    return res.status(500).json({ error: err.message || 'Database error' });
  }
}
