// Vercel Serverless Function: /api/create-preference
// Grand Line TCG - Mercado Pago Checkout Pro
// Recibe los items del carrito en ARS (calculados en base al Dólar Blue) y genera la preferencia de pago oficial.

import { getSql, getClientIp, checkRateLimit } from './_lib/security.js';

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

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  const allowedOrigins = [
    'https://grandline-tcg.vercel.app',
    'http://localhost:3000',
    'http://localhost:5173',
  ];

  if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }

  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const sql = getSql();
    const ip = getClientIp(req);
    const rl = await checkRateLimit(sql, `mp-pref:${ip}`, 25, 60 * 5);
    if (!rl.allowed) {
      return res.status(429).json({ error: 'Demasiadas solicitudes de pago. Esperá unos minutos.' });
    }
  } catch {
    // Allow fallback if DB env not present
  }

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN || 'APP_USR-3563957452802670-111920-1e381a76431d4b946230e7ac19858236-686195568';
  if (!accessToken) {
    return res.status(200).json({
      configured: false,
      message: 'MERCADOPAGO_ACCESS_TOKEN no configurado.',
    });
  }

  try {
    const { items, customer, shippingFeeInCents = 0, orderNumber, siteUrl, exchangeRate = 1700 } = req.body || {};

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

    const baseUrl = siteUrl || process.env.VITE_SITE_URL || 'http://localhost:5173';

    // Formatear items para Mercado Pago
    // Los montos unit_price deben ir en pesos argentinos enteros o con 2 decimales
    const mpItems = items.map((item) => {
      const title = sanitizeText(item.title || item.name || 'Producto Grand Line TCG', 120);
      const quantity = Math.max(1, Math.min(99, parseInt(item.quantity, 10) || 1));
      // Si el item viene con precio en centavos de ARS o precio unitario
      const unitPrice = typeof item.unitPriceArs === 'number' 
        ? item.unitPriceArs 
        : (item.priceInCents ? item.priceInCents / 100 : Math.round((item.priceUsd || 10) * exchangeRate));

      return {
        id: sanitizeText(item.id || item.productId || 'item', 40),
        title: title,
        quantity: quantity,
        unit_price: Math.max(1, Math.round(unitPrice)),
        currency_id: 'ARS',
      };
    });

    // Agregar costo de envío si corresponde (si no califica a envío gratis > $150.000)
    if (shippingFeeInCents > 0) {
      mpItems.push({
        id: 'SHIPPING',
        title: 'Costo de Envío Nacional',
        quantity: 1,
        unit_price: Math.round(shippingFeeInCents / 100),
        currency_id: 'ARS',
      });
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
        details: mpData.message || mpData,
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
