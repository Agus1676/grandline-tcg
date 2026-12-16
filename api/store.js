// Vercel Serverless Function: /api/store
// Grand Line TCG — Neon Serverless Postgres Backend API with RBAC, Zod, CSRF & Audit Logs
import crypto from 'node:crypto';
import { z } from 'zod';
import { sendCustomerPaymentApprovedEmail } from './_lib/mailer.js';
import {
  getSql,
  getClientIp,
  checkRateLimit,
  verifyOrigin,
  getAdminSession,
  requireAdminSession,
  logAudit,
  hashPassword,
} from './_lib/security.js';

const mapCategory = (r) => ({
  id: r.id,
  name: r.name,
  slug: r.slug,
  game: r.game,
  description: r.description ?? undefined,
  imageUrl: r.image_url ?? undefined,
  sortOrder: Number(r.sort_order ?? 0),
});

const mapProduct = (r, includePrivateCost = false) => ({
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
  finish: r.finish ?? 'Normal',
  realPhotoUrl: r.real_photo_url ?? undefined,
  tagline: r.tagline,
  description: r.description,
  status: r.status,
  priceUsd: Number(r.price_usd),
  costUsd: includePrivateCost && r.cost_usd !== null && r.cost_usd !== undefined ? Number(r.cost_usd) : undefined,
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
  receiptId: r.receipt_id ?? undefined,
  notes: r.notes ?? undefined,
});

const mapCoupon = (r) => ({
  id: r.id,
  code: r.code,
  type: r.type,
  value: Number(r.value),
  minPurchaseUsd: Number(r.min_purchase_usd),
  maxUses: Number(r.max_uses),
  maxUsesPerUser: Number(r.max_uses_per_user ?? 1),
  usedCount: Number(r.used_count),
  expiresAt: r.expires_at,
  active: Boolean(r.active),
  excludePreorder: Boolean(r.exclude_preorder ?? true),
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

const mapAbandonedCart = (r) => ({
  id: r.id,
  sessionId: r.session_id,
  customerName: r.customer_name ?? undefined,
  customerEmail: r.customer_email ?? undefined,
  customerPhone: r.customer_phone ?? undefined,
  items: Array.isArray(r.items) ? r.items : [],
  totalUsd: Number(r.total_usd),
  totalArs: Number(r.total_ars),
  recovered: Boolean(r.recovered),
  createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
  updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : r.updated_at,
});

const mapAuditLog = (r) => ({
  id: r.id,
  createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
  userId: r.user_id ?? undefined,
  userEmail: r.user_email ?? undefined,
  ip: r.ip ?? undefined,
  action: r.action,
  entityType: r.entity_type,
  entityId: r.entity_id ?? undefined,
  oldValue: r.old_value ?? undefined,
  newValue: r.new_value ?? undefined,
});

async function upsertProduct(sql, p) {
  await sql`
    INSERT INTO gl_products (
      id, sku, slug, name, game, tcg_category, expansion, card_rarity, card_number,
      language, condition, finish, real_photo_url, tagline, description, status, price_usd, cost_usd,
      compare_at_price_usd, stock, min_stock_alert, hide_when_out_of_stock,
      is_featured, is_new_arrival, is_best_seller, is_preorder, release_date,
      rating, review_count, images, variants, features, specs, updated_at
    ) VALUES (
      ${p.id}, ${p.sku ?? null}, ${p.slug}, ${p.name}, ${p.game}, ${p.tcgCategory},
      ${p.expansion ?? ''}, ${p.cardRarity ?? null}, ${p.cardNumber ?? null},
      ${p.language ?? 'Inglés'}, ${p.condition ?? 'Sellado Nuevo'}, ${p.finish ?? 'Normal'},
      ${p.realPhotoUrl ?? null}, ${p.tagline ?? ''}, ${p.description ?? ''},
      ${p.status ?? 'published'}, ${p.priceUsd ?? 0}, ${p.costUsd ?? null},
      ${p.compareAtPriceUsd ?? null}, ${p.stock ?? 0}, ${p.minStockAlert ?? 3},
      ${Boolean(p.hideWhenOutOfStock)}, ${Boolean(p.isFeatured)}, ${Boolean(p.isNewArrival)},
      ${Boolean(p.isBestSeller)}, ${Boolean(p.isPreorder)}, ${p.releaseDate ?? null},
      ${p.rating ?? 5}, ${p.reviewCount ?? 0}, ${JSON.stringify(p.images ?? [])}::jsonb,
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
      finish = EXCLUDED.finish,
      real_photo_url = EXCLUDED.real_photo_url,
      tagline = EXCLUDED.tagline,
      description = EXCLUDED.description,
      status = EXCLUDED.status,
      price_usd = EXCLUDED.price_usd,
      cost_usd = COALESCE(EXCLUDED.cost_usd, gl_products.cost_usd),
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

const reserveSchema = z.object({
  productId: z.string().min(1).max(100),
  sessionId: z.string().min(4).max(120),
  quantity: z.number().int().min(1).max(50),
});

const abandonedCartSchema = z.object({
  sessionId: z.string().min(4).max(120),
  customerName: z.string().max(120).optional(),
  customerEmail: z.string().max(120).optional(),
  customerPhone: z.string().max(40).optional(),
  items: z.array(z.any()).max(40),
  totalUsd: z.number().min(0),
  totalArs: z.number().min(0),
});

function sanitizePublicSettings(s) {
  if (!s) return null;
  const {
    mpAccessToken: _t,
    mpPublicKey: _pk,
    saleNotificationEmail: _sne,
    saleNotificationsEnabled: _snOn,
    resendApiKey: _rak,
    ...pub
  } = s;
  return pub;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-csrf-token');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const sql = getSql();
  const ip = getClientIp(req);

  try {
    if (req.method === 'GET') {
      if (req.query?.action === 'track_order') {
        const rlTrack = await checkRateLimit(sql, `track:${ip}`, 25, 60 * 5);
        if (!rlTrack.allowed) {
          return res.status(429).json({ error: 'Demasiadas consultas. Esperá unos minutos.' });
        }
        const rawQ = String(req.query?.q || '').trim();
        const digitsOnly = rawQ.replace(/\D/g, '');
        if (!rawQ || rawQ.length < 4) {
          return res.status(400).json({ error: 'Ingresá un número de orden o DNI válido.' });
        }

        const maskName = (name) => {
          const parts = String(name || '').trim().split(/\s+/);
          if (parts.length <= 1) return parts[0] || 'Cliente';
          return `${parts[0]} ${parts[1][0]}.`;
        };
        const maskEmail = (email) => {
          const [u, d] = String(email || '').split('@');
          if (!u || !d) return '***';
          return `${u[0]}***@${d}`;
        };

        const rows = /^GL-/i.test(rawQ)
          ? await sql`SELECT * FROM gl_orders WHERE UPPER(order_number) = UPPER(${rawQ}) ORDER BY created_at DESC LIMIT 10`
          : digitsOnly.length >= 6
            ? await sql`SELECT * FROM gl_orders WHERE REGEXP_REPLACE(COALESCE(customer_dni, ''), '\\D', '', 'g') = ${digitsOnly} ORDER BY created_at DESC LIMIT 20`
            : await sql`SELECT * FROM gl_orders WHERE UPPER(order_number) = UPPER(${rawQ}) ORDER BY created_at DESC LIMIT 10`;

        return res.status(200).json({
          orders: rows.map((r) => ({
            id: r.id,
            orderNumber: r.order_number,
            createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
            customerMaskedName: maskName(r.customer_name),
            customerMaskedEmail: maskEmail(r.customer_email),
            deliveryMethod: r.delivery_method,
            paymentMethod: r.payment_method,
            paymentStatus: r.payment_status,
            fulfillmentStatus: r.fulfillment_status,
            trackingNumber: r.tracking_number || null,
            shippingCarrier: r.shipping_carrier || null,
            totalArs: Number(r.total_ars),
            totalUsd: Number(r.total_usd),
            shippingFeeArs: Number(r.shipping_fee_ars || 0),
            items: (Array.isArray(r.items) ? r.items : []).map((it) => ({
              productName: it.productName,
              variantTitle: it.variantTitle,
              quantity: Number(it.quantity || 1),
              totalPriceArs: Number(it.totalPriceArs || 0),
            })),
          })),
        });
      }

      const session = await getAdminSession(req, sql);
      const isSuperAdmin = session?.user?.role === 'admin_total';
      const isAdmin = Boolean(session);

      const [cats, prods, sett] = await Promise.all([
        sql`SELECT * FROM gl_categories ORDER BY sort_order ASC`,
        isAdmin
          ? sql`SELECT * FROM gl_products ORDER BY created_at DESC`
          : sql`SELECT * FROM gl_products WHERE status = 'published' ORDER BY created_at DESC`,
        sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`,
      ]);

      const rawSettings = sett[0]?.settings ?? null;

      if (!isAdmin) {
        return res.status(200).json({
          ok: true,
          categories: cats.map(mapCategory),
          products: prods.map((r) => mapProduct(r, false)),
          settings: sanitizePublicSettings(rawSettings),
        });
      }

      const [ords, coups, custs, hist, movs, users, abandoned, audits] = await Promise.all([
        sql`SELECT * FROM gl_orders ORDER BY created_at DESC`,
        sql`SELECT * FROM gl_coupons ORDER BY created_at DESC`,
        isSuperAdmin ? sql`SELECT * FROM gl_customers ORDER BY total_spent_ars DESC` : Promise.resolve([]),
        isSuperAdmin ? sql`SELECT * FROM gl_price_history ORDER BY created_at DESC` : Promise.resolve([]),
        sql`SELECT * FROM gl_stock_movements ORDER BY created_at DESC LIMIT 100`,
        isSuperAdmin
          ? sql`SELECT id, name, email, role, active, totp_enabled, last_login_at FROM gl_admin_users ORDER BY id ASC`
          : Promise.resolve([]),
        sql`SELECT * FROM gl_abandoned_carts WHERE recovered = FALSE ORDER BY updated_at DESC LIMIT 50`,
        isSuperAdmin ? sql`SELECT * FROM gl_audit_logs ORDER BY created_at DESC LIMIT 150` : Promise.resolve([]),
      ]);

      return res.status(200).json({
        ok: true,
        categories: cats.map(mapCategory),
        products: prods.map((r) => mapProduct(r, isSuperAdmin)),
        orders: ords.map(mapOrder),
        coupons: coups.map(mapCoupon),
        customers: custs.map(mapCustomer),
        priceHistory: hist.map(mapPriceHistory),
        stockMovements: movs.map(mapStockMovement),
        adminUsers: users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          active: Boolean(u.active),
          totpEnabled: Boolean(u.totp_enabled),
          lastLoginAt: u.last_login_at,
        })),
        abandonedCarts: abandoned.map(mapAbandonedCart),
        auditLogs: audits.map(mapAuditLog),
        settings: isSuperAdmin ? rawSettings : sanitizePublicSettings(rawSettings),
      });
    }

    if (req.method === 'POST') {
      if (!verifyOrigin(req)) {
        return res.status(403).json({ error: 'Origin no autorizado' });
      }
      const { action, payload } = req.body || {};

      // Public actions (rate limited)
      if (action === 'seed_initial') {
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
        if (payload.settings) {
          await sql`
            INSERT INTO gl_store_settings (id, settings, updated_at)
            VALUES ('default', ${JSON.stringify(payload.settings)}::jsonb, NOW())
            ON CONFLICT (id) DO NOTHING
          `;
        }
        return res.status(200).json({ ok: true, seeded: true });
      }

      if (action === 'reserve_stock') {
        const rl = await checkRateLimit(sql, `reserve:${ip}`, 40, 60);
        if (!rl.allowed) return res.status(429).json({ error: 'Rate limit exceeded' });
        const parsed = reserveSchema.safeParse(payload);
        if (!parsed.success) return res.status(400).json({ error: 'Reserva inválida' });

        const { productId, sessionId, quantity } = parsed.data;
        await sql`DELETE FROM gl_stock_reservations WHERE expires_at <= NOW()`;

        const prodRows = await sql`SELECT stock FROM gl_products WHERE id = ${productId} LIMIT 1`;
        if (prodRows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });

        const others = await sql`
          SELECT COALESCE(SUM(quantity), 0)::int AS qty
          FROM gl_stock_reservations
          WHERE product_id = ${productId} AND session_id <> ${sessionId} AND expires_at > NOW()
        `;
        const available = Number(prodRows[0].stock) - Number(others[0]?.qty || 0);
        if (available < quantity) {
          return res.status(409).json({ error: `Solo quedan ${Math.max(0, available)} unidades disponibles` });
        }

        const resId = `res-${sessionId}-${productId}`;
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        await sql`
          INSERT INTO gl_stock_reservations (id, product_id, session_id, quantity, expires_at)
          VALUES (${resId}, ${productId}, ${sessionId}, ${quantity}, ${expiresAt})
          ON CONFLICT (id) DO UPDATE SET quantity = EXCLUDED.quantity, expires_at = EXCLUDED.expires_at
        `;
        return res.status(200).json({ ok: true, expiresAt });
      }

      if (action === 'track_abandoned_cart') {
        const rl = await checkRateLimit(sql, `abandoned:${ip}`, 30, 60);
        if (!rl.allowed) return res.status(429).json({ error: 'Rate limit exceeded' });
        const parsed = abandonedCartSchema.safeParse(payload);
        if (!parsed.success) return res.status(400).json({ error: 'Carrito inválido' });

        const c = parsed.data;
        await sql`
          INSERT INTO gl_abandoned_carts (id, session_id, customer_name, customer_email, customer_phone, items, total_usd, total_ars, recovered, updated_at)
          VALUES (
            ${`abn-${crypto.randomUUID()}`}, ${c.sessionId}, ${c.customerName ?? null},
            ${c.customerEmail ?? null}, ${c.customerPhone ?? null},
            ${JSON.stringify(c.items)}::jsonb, ${c.totalUsd}, ${c.totalArs}, FALSE, NOW()
          )
          ON CONFLICT (session_id) DO UPDATE SET
            customer_name = COALESCE(EXCLUDED.customer_name, gl_abandoned_carts.customer_name),
            customer_email = COALESCE(EXCLUDED.customer_email, gl_abandoned_carts.customer_email),
            customer_phone = COALESCE(EXCLUDED.customer_phone, gl_abandoned_carts.customer_phone),
            items = EXCLUDED.items,
            total_usd = EXCLUDED.total_usd,
            total_ars = EXCLUDED.total_ars,
            updated_at = NOW()
        `;
        return res.status(200).json({ ok: true });
      }

      // Admin-only actions below (require valid HttpOnly session + CSRF + RBAC)
      switch (action) {
        case 'upsert_product': {
          const session = await requireAdminSession(req, res, sql, ['admin_total', 'editor_catalogo', 'deposito']);
          if (!session) return;
          const prev = await sql`SELECT price_usd, stock FROM gl_products WHERE id = ${payload.product.id} LIMIT 1`;
          await upsertProduct(sql, payload.product);
          if (payload.stockMovement) {
            const m = payload.stockMovement;
            await sql`
              INSERT INTO gl_stock_movements (id, created_at, product_id, product_name, delta, previous_stock, new_stock, reason, note)
              VALUES (${m.id}, ${m.createdAt}, ${m.productId}, ${m.productName}, ${m.delta}, ${m.previousStock}, ${m.newStock}, ${m.reason}, ${m.note ?? null})
            `;
          }
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: prev.length ? 'UPDATE_PRODUCT' : 'CREATE_PRODUCT',
            entityType: 'product',
            entityId: payload.product.id,
            oldValue: prev[0] ?? null,
            newValue: { name: payload.product.name, priceUsd: payload.product.priceUsd, stock: payload.product.stock },
          });
          return res.status(200).json({ ok: true });
        }

        case 'delete_product': {
          const session = await requireAdminSession(req, res, sql, ['admin_total', 'editor_catalogo']);
          if (!session) return;
          const prev = await sql`SELECT name, sku FROM gl_products WHERE id = ${payload.id} LIMIT 1`;
          await sql`DELETE FROM gl_products WHERE id = ${payload.id}`;
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'DELETE_PRODUCT',
            entityType: 'product',
            entityId: payload.id,
            oldValue: prev[0] ?? null,
          });
          return res.status(200).json({ ok: true });
        }

        case 'bulk_update_prices': {
          const session = await requireAdminSession(req, res, sql, ['admin_total']);
          if (!session) return;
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
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'BULK_PRICE_UPDATE',
            entityType: 'pricing',
            entityId: h?.id,
            newValue: { description: h?.description, affectedCount: h?.affectedCount },
          });
          return res.status(200).json({ ok: true });
        }

        case 'rollback_price': {
          const session = await requireAdminSession(req, res, sql, ['admin_total']);
          if (!session) return;
          for (const u of payload.updates || []) {
            await sql`
              UPDATE gl_products
              SET price_usd = ${u.priceUsd}, variants = ${JSON.stringify(u.variants)}::jsonb, updated_at = NOW()
              WHERE id = ${u.id}
            `;
          }
          await sql`UPDATE gl_price_history SET rolled_back = TRUE WHERE id = ${payload.historyId}`;
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'ROLLBACK_PRICE_UPDATE',
            entityType: 'pricing',
            entityId: payload.historyId,
          });
          return res.status(200).json({ ok: true });
        }

        case 'create_order': {
          const session = await requireAdminSession(req, res, sql, ['admin_total', 'deposito']);
          if (!session) return;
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
              ${o.fulfillmentStatus}, ${o.paymentMethod}, ${o.source ?? 'mostrador'},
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
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'CREATE_MANUAL_ORDER',
            entityType: 'order',
            entityId: o.id,
            newValue: { orderNumber: o.orderNumber, totalArs: o.totalArs, source: o.source },
          });
          return res.status(200).json({ ok: true });
        }

        case 'update_order_status': {
          const session = await requireAdminSession(req, res, sql, ['admin_total', 'deposito']);
          if (!session) return;
          const prevRows = await sql`SELECT payment_status, fulfillment_status, items, order_number, customer_email, customer_name, total_ars, total_usd FROM gl_orders WHERE id = ${payload.orderId} LIMIT 1`;
          const prev = prevRows[0];

          await sql`
            UPDATE gl_orders
            SET
              payment_status = COALESCE(${payload.paymentStatus ?? null}, payment_status),
              fulfillment_status = COALESCE(${payload.fulfillmentStatus ?? null}, fulfillment_status),
              tracking_number = COALESCE(${payload.trackingNumber ?? null}, tracking_number),
              shipping_carrier = COALESCE(${payload.shippingCarrier ?? null}, shipping_carrier)
            WHERE id = ${payload.orderId}
          `;

          // Reposición automática de stock al cancelar si no estaba cancelado antes
          if (prev && prev.fulfillment_status !== 'cancelled' && payload.fulfillmentStatus === 'cancelled') {
            const items = Array.isArray(prev.items) ? prev.items : [];
            for (const it of items) {
              const pr = await sql`SELECT stock, name FROM gl_products WHERE id = ${it.productId} LIMIT 1`;
              if (pr.length > 0) {
                const prevStock = Number(pr[0].stock);
                const newStock = prevStock + Number(it.quantity || 0);
                await sql`UPDATE gl_products SET stock = ${newStock}, updated_at = NOW() WHERE id = ${it.productId}`;
                await sql`
                  INSERT INTO gl_stock_movements (id, product_id, product_name, delta, previous_stock, new_stock, reason, note)
                  VALUES (${`mov-${Date.now()}-${it.productId}`}, ${it.productId}, ${pr[0].name}, ${Number(it.quantity || 0)}, ${prevStock}, ${newStock}, 'reposicion', ${`Cancelación orden ${prev.order_number}`})
                `;
              }
            }
          }

          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: payload.paymentStatus === 'approved' ? 'APPROVE_ORDER_PAYMENT' : 'UPDATE_ORDER_STATUS',
            entityType: 'order',
            entityId: payload.orderId,
            oldValue: prev ? { paymentStatus: prev.payment_status, fulfillmentStatus: prev.fulfillment_status } : null,
            newValue: { paymentStatus: payload.paymentStatus, fulfillmentStatus: payload.fulfillmentStatus, trackingNumber: payload.trackingNumber },
          });
          return res.status(200).json({ ok: true });
        }

        case 'upsert_coupon': {
          const session = await requireAdminSession(req, res, sql, ['admin_total', 'editor_catalogo']);
          if (!session) return;
          const cp = payload.coupon;
          await sql`
            INSERT INTO gl_coupons (id, code, type, value, min_purchase_usd, max_uses, max_uses_per_user, used_count, expires_at, active, exclude_preorder, category_scope)
            VALUES (${cp.id}, ${cp.code}, ${cp.type}, ${cp.value}, ${cp.minPurchaseUsd}, ${cp.maxUses}, ${cp.maxUsesPerUser ?? 1}, ${cp.usedCount}, ${cp.expiresAt}, ${cp.active}, ${cp.excludePreorder ?? true}, ${cp.categoryScope})
            ON CONFLICT (id) DO UPDATE SET active = EXCLUDED.active, used_count = EXCLUDED.used_count
          `;
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'UPSERT_COUPON',
            entityType: 'coupon',
            entityId: cp.code,
            newValue: cp,
          });
          return res.status(200).json({ ok: true });
        }

        case 'delete_coupon': {
          const session = await requireAdminSession(req, res, sql, ['admin_total', 'editor_catalogo']);
          if (!session) return;
          await sql`DELETE FROM gl_coupons WHERE id = ${payload.id}`;
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'DELETE_COUPON',
            entityType: 'coupon',
            entityId: payload.id,
          });
          return res.status(200).json({ ok: true });
        }

        case 'update_customer': {
          const session = await requireAdminSession(req, res, sql, ['admin_total']);
          if (!session) return;
          const cu = payload.customer;
          await sql`UPDATE gl_customers SET tag = ${cu.tag}, notes = ${cu.notes ?? null} WHERE id = ${cu.id}`;
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'UPDATE_CUSTOMER_CRM',
            entityType: 'customer',
            entityId: cu.id,
            newValue: { tag: cu.tag, notes: cu.notes },
          });
          return res.status(200).json({ ok: true });
        }

        case 'upsert_admin_user': {
          const session = await requireAdminSession(req, res, sql, ['admin_total']);
          if (!session) return;
          const u = payload.user;
          if (!u?.email || !u?.name || !u?.role) {
            return res.status(400).json({ error: 'Datos de usuario inválidos' });
          }
          if (u.password && String(u.password).length < 10) {
            return res.status(400).json({ error: 'La contraseña debe tener al menos 10 caracteres' });
          }
          const initialPass = u.password || crypto.randomBytes(24).toString('hex');
          await sql`
            INSERT INTO gl_admin_users (id, name, email, role, active, password_hash)
            VALUES (${u.id}, ${u.name}, ${String(u.email).trim().toLowerCase()}, ${u.role}, ${Boolean(u.active)}, ${hashPassword(initialPass)})
            ON CONFLICT (id) DO UPDATE SET active = EXCLUDED.active, role = EXCLUDED.role
          `;
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'UPSERT_ADMIN_USER',
            entityType: 'admin_user',
            entityId: u.email,
            newValue: { role: u.role, active: u.active },
          });
          return res.status(200).json({ ok: true });
        }

        case 'update_settings': {
          const session = await requireAdminSession(req, res, sql, ['admin_total', 'editor_catalogo']);
          if (!session) return;
          const prevRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
          const prevSettings = prevRows[0]?.settings || {};
          // Operadores no admin_total no pueden sobrescribir credenciales de pago ni dólar blue
          const safeSettings =
            session.user.role === 'admin_total'
              ? payload.settings
              : {
                  ...prevSettings,
                  ...payload.settings,
                  exchangeRate: prevSettings.exchangeRate,
                  saleNotificationEmail: prevSettings.saleNotificationEmail,
                  saleNotificationsEnabled: prevSettings.saleNotificationsEnabled,
                  mpAccessToken: prevSettings.mpAccessToken,
                  mpPublicKey: prevSettings.mpPublicKey,
                  bankCbu: prevSettings.bankCbu,
                  bankAlias: prevSettings.bankAlias,
                };

          await sql`
            INSERT INTO gl_store_settings (id, settings, updated_at)
            VALUES ('default', ${JSON.stringify(safeSettings)}::jsonb, NOW())
            ON CONFLICT (id) DO UPDATE SET settings = EXCLUDED.settings, updated_at = NOW()
          `;
          // Enviar Mail #2 al cliente cuando el admin aprueba un pago pendiente
          if (payload.paymentStatus === 'approved' && prev && prev.payment_status !== 'approved' && prev.customer_email) {
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            await sendCustomerPaymentApprovedEmail({
              customerEmail: prev.customer_email,
              customerName: prev.customer_name,
              orderNumber: prev.order_number,
              totalArs: Number(prev.total_ars),
              totalUsd: Number(prev.total_usd),
              settings,
            }).catch((err) => console.warn('Admin approve email error:', err.message));
          }

          await logAudit(sql, {
            user: session.user,
            ip,
            action: 'UPDATE_STORE_SETTINGS',
            entityType: 'settings',
            entityId: 'default',
            oldValue: { blueRate: prevSettings?.exchangeRate?.blueRate },
            newValue: { blueRate: safeSettings?.exchangeRate?.blueRate },
          });
          return res.status(200).json({ ok: true });
        }

        default:
          return res.status(400).json({ error: 'Unknown action' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Neon /api/store error:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
