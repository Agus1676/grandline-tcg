// Vercel Serverless Function: /api/create-preference
// Grand Line TCG - Mercado Pago Checkout Pro
// Recalcula TODOS los precios, descuentos y envío desde Neon DB en el servidor (nunca confía en precios del cliente).

import { getSql, getClientIp, checkRateLimit, verifyOrigin } from './_lib/security.js';

function sanitizeText(val, maxLen = 100) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[<>'"`;(){}]/g, '')
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120;
}

function resolveSafeBaseUrl(req) {
  const host = req.headers.host || '';
  if (host.startsWith('localhost:')) return `http://${host}`;
  if (host === 'grandline-tcg-olive.vercel.app' || host === 'grandline-tcg.vercel.app') {
    return `https://${host}`;
  }
  return process.env.VITE_SITE_URL || 'https://grandline-tcg-olive.vercel.app';
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  const allowedOrigins = [
    'https://grandline-tcg-olive.vercel.app',
    'https://grandline-tcg.vercel.app',
    'http://localhost:3000',
    'http://localhost:5173',
  ];

  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  if (!verifyOrigin(req)) {
    return res.status(403).json({ error: 'Origin no autorizado' });
  }

  const sql = getSql();
  const ip = getClientIp(req);
  const rl = await checkRateLimit(sql, `mp-pref:${ip}`, 25, 60 * 5);
  if (!rl.allowed) {
    return res.status(429).json({ error: 'Demasiadas solicitudes de pago. Esperá unos minutos.' });
  }

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(503).json({
      configured: false,
      error: 'MERCADOPAGO_ACCESS_TOKEN no configurado en el servidor.',
    });
  }

  try {
    const { items, customer, orderNumber, deliveryMethod, shippingZone } = req.body || {};

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({ error: 'Lista de productos inválida o vacía.' });
    }

    if (!customer || typeof customer !== 'object') {
      return res.status(400).json({ error: 'Datos de comprador inválidos.' });
    }

    const cleanFirstName = sanitizeText(customer.firstName, 60);
    const cleanLastName = sanitizeText(customer.lastName, 60);
    const cleanEmail = String(customer.email || '').trim().toLowerCase();
    const cleanPhone = String(customer.phone || '').replace(/[^\d+]/g, '').slice(0, 20);
    const cleanDni = String(customer.dni || '').replace(/\D/g, '').slice(0, 12);
    const cleanOrderNumber = sanitizeText(orderNumber || `GL-${Date.now().toString().slice(-6)}`, 30);
    const baseUrl = resolveSafeBaseUrl(req);

    // 1. Si ya existe la orden en gl_orders (creada por /api/checkout), usar los montos verificados de la DB
    const existingOrders = cleanOrderNumber
      ? await sql`SELECT order_number, items, total_ars, shipping_fee_ars, discount_ars FROM gl_orders WHERE order_number = ${cleanOrderNumber} LIMIT 1`
      : [];

    let mpItems = [];

    if (existingOrders.length > 0 && Number(existingOrders[0].total_ars) > 0) {
      const ord = existingOrders[0];
      mpItems = [
        {
          id: ord.order_number,
          title: `Pedido Grand Line TCG #${ord.order_number}`,
          quantity: 1,
          unit_price: Math.max(1, Math.round(Number(ord.total_ars))),
          currency_id: 'ARS',
        },
      ];
    } else {
      // 2. Recalcular precios estrictamente desde gl_products y gl_store_settings en Neon DB
      const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
      const settings = settRows[0]?.settings || {};
      const blueRate = Number(settings?.exchangeRate?.blueRate || 1700);

      let subtotalUsd = 0;
      let subtotalArs = 0;

      for (const reqItem of items) {
        const prodId = sanitizeText(reqItem.id || reqItem.productId || '', 100);
        const quantity = Math.max(1, Math.min(50, parseInt(reqItem.quantity, 10) || 1));
        if (!prodId) {
          return res.status(400).json({ error: 'ID de producto inválido.' });
        }
        const prodRows = await sql`
          SELECT id, name, price_usd FROM gl_products WHERE id = ${prodId} AND status = 'published' LIMIT 1
        `;
        if (prodRows.length === 0) {
          return res.status(400).json({ error: `Producto no disponible: ${prodId}` });
        }
        const unitPriceUsd = Number(prodRows[0].price_usd);
        const unitPriceArs = Math.max(1, Math.round(unitPriceUsd * blueRate));
        subtotalUsd += unitPriceUsd * quantity;
        subtotalArs += unitPriceArs * quantity;

        mpItems.push({
          id: prodRows[0].id,
          title: sanitizeText(prodRows[0].name, 120),
          quantity,
          unit_price: unitPriceArs,
          currency_id: 'ARS',
        });
      }

      // Descuento por volumen si corresponde (+USD 300 y 2 productos o más)
      const totalUnits = mpItems.reduce((sum, it) => sum + Number(it.quantity || 0), 0);
      const volThresholdUsd = Math.max(300, Number(settings.volumeDiscountThresholdUsd ?? 300));
      const volMinItems = Math.max(2, Number(settings.volumeDiscountMinItems ?? 2));
      const volPct = Number(settings.volumeDiscountPercent ?? 5);
      if (totalUnits >= volMinItems && subtotalUsd >= volThresholdUsd && volPct > 0) {
        const discountRatio = Math.max(0, 1 - volPct / 100);
        mpItems = mpItems.map((it) => ({
          ...it,
          unit_price: Math.max(1, Math.round(it.unit_price * discountRatio)),
        }));
      }

      // Envío recalculado desde settings del servidor (gratis solo en CABA superando el umbral)
      const freeThresh = Number(settings.freeShippingThresholdArs ?? 200000);
      const qualifiesFreeCaba = shippingZone === 'caba' && subtotalArs >= freeThresh;
      if (deliveryMethod === 'shipping' && !qualifiesFreeCaba) {
        let shippingFeeArs = Number(settings.interiorShippingArs ?? 11500);
        if (shippingZone === 'caba') shippingFeeArs = Number(settings.cabaShippingArs ?? 5500);
        else if (shippingZone === 'gba') shippingFeeArs = Number(settings.gbaShippingArs ?? 7500);
        if (shippingFeeArs > 0) {
          mpItems.push({
            id: 'SHIPPING',
            title: 'Costo de Envío Nacional',
            quantity: 1,
            unit_price: Math.round(shippingFeeArs),
            currency_id: 'ARS',
          });
        }
      }
    }

    const preferenceData = {
      items: mpItems,
      payer: {
        name: cleanFirstName || 'Coleccionista',
        surname: cleanLastName || 'TCG',
        email: isValidEmail(cleanEmail) ? cleanEmail : 'cliente@grandlinetcg.ar',
        phone: {
          area_code: '',
          number: cleanPhone || '1130202194',
        },
        identification: {
          type: 'DNI',
          number: cleanDni || '11111111',
        },
      },
      back_urls: {
        success: `${baseUrl}/pago-resultado?status=approved&order=${encodeURIComponent(cleanOrderNumber)}`,
        pending: `${baseUrl}/pago-resultado?status=pending&order=${encodeURIComponent(cleanOrderNumber)}`,
        failure: `${baseUrl}/pago-resultado?status=failure&order=${encodeURIComponent(cleanOrderNumber)}`,
      },
      auto_return: 'approved',
      external_reference: cleanOrderNumber,
      statement_descriptor: 'GRAND LINE TCG',
      expires: false,
    };

    const mpResponse = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(preferenceData),
    });

    const mpData = await mpResponse.json();

    if (!mpResponse.ok) {
      console.error('Error de Mercado Pago:', mpData);
      return res.status(502).json({
        error: 'Error al comunicarse con Mercado Pago',
      });
    }

    return res.status(200).json({
      id: mpData.id,
      init_point: mpData.init_point,
      sandbox_init_point: mpData.sandbox_init_point,
      orderNumber: cleanOrderNumber,
    });
  } catch (error) {
    console.error('Preference exception:', error);
    return res.status(500).json({
      error: 'Error interno del servidor al crear la preferencia de pago',
    });
  }
}
