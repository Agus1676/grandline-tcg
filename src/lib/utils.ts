import { ExchangeRateSettings } from '../types';

/**
 * Formatea un monto en Pesos Argentinos (ARS)
 */
export function formatCurrencyArs(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formatea un monto en Dólares Estadounidenses (USD)
 */
export function formatCurrencyUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Convierte un precio en USD a ARS usando la tasa de cambio Dólar Blue activa
 */
export function convertUsdToArs(priceUsd: number, exchangeSettings: ExchangeRateSettings): number {
  const baseRate = exchangeSettings.blueRate || 1700;
  const spread = 1 + (exchangeSettings.spreadPercent || 0) / 100;
  const effectiveRate = baseRate * spread;
  return Math.round(priceUsd * effectiveRate);
}

/**
 * Calcula el porcentaje de descuento
 */
export function calculateDiscount(price: number, comparePrice?: number): number | null {
  if (!comparePrice || comparePrice <= price) return null;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

/**
 * Normaliza slugs
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

/**
 * Genera link directo a WhatsApp con mensaje codificado
 */
export function getWhatsAppLink(phoneRaw: string, message: string): string {
  const cleanPhone = phoneRaw.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
