import { StoreSettings } from '../types';

export type ShippingZoneId = 'caba' | 'gba1' | 'gba2' | 'gba3' | 'interior';

export interface ShippingQuoteResult {
  zone: ShippingZoneId;
  zoneLabel: string;
  partidosHint: string;
  costArs: number;
  isFree: boolean;
  isQuoteWhatsapp?: boolean;
  note: string;
}

export function detectShippingZone(postalCode: string, province = ''): ShippingZoneId {
  const digitsMatch = String(postalCode || '').match(/\d{4}/);
  const cp = digitsMatch ? Number(digitsMatch[0]) : NaN;
  const prov = String(province || '').toLowerCase();

  if (Number.isFinite(cp) && cp >= 1000 && cp <= 9999) {
    // CABA: 1000 - 1499
    if (cp >= 1000 && cp <= 1499) return 'caba';

    // GBA 3 / La Plata (Escobar, Pilar, La Plata, Berisso, Ensenada, Campana, Zárate)
    if ((cp >= 1625 && cp <= 1635) || (cp >= 1894 && cp <= 1925) || cp === 1629 || cp === 1631) {
      return 'gba3';
    }

    // GBA 1 (Primer Cordón: Vte. López, San Isidro, San Martín, Tres de Febrero, Morón, Lanús, Avellaneda, Lomas)
    if (
      (cp >= 1600 && cp <= 1646 && cp !== 1625 && cp !== 1629 && cp !== 1631 && cp !== 1635) ||
      (cp >= 1650 && cp <= 1678) ||
      (cp >= 1700 && cp <= 1712) ||
      (cp >= 1751 && cp <= 1754) ||
      (cp >= 1820 && cp <= 1875)
    ) {
      return 'gba1';
    }

    // GBA 2 (Segundo Cordón: Tigre, San Fernando, San Miguel, Malvinas, Moreno, Merlo, Ezeiza, Quilmes, Florencio Varela, Berazategui)
    if ((cp >= 1648 && cp <= 1699) || (cp >= 1714 && cp <= 1816) || (cp >= 1876 && cp <= 1893)) {
      return 'gba2';
    }

    return 'interior';
  }

  if (prov.includes('caba') || prov.includes('capital')) return 'caba';
  if (prov.includes('buenos aires')) return 'gba1';
  return 'interior';
}

export function quoteShippingByZone(
  zone: ShippingZoneId,
  subtotalArs: number,
  settings: Partial<StoreSettings>
): ShippingQuoteResult {
  const freeThresh = settings.freeShippingThresholdArs || 200000;
  const cabaFee = settings.cabaShippingArs ?? 5200;
  const gba1Fee = settings.gbaShippingArs ?? 6700;
  const gba2Fee = settings.gba2ShippingArs ?? 8700;
  const gba3Fee = settings.gba3ShippingArs ?? 9700;

  if (zone === 'caba') {
    const isFree = subtotalArs >= freeThresh;
    return {
      zone: 'caba',
      zoneLabel: 'CABA (Capital Federal)',
      partidosHint: 'Entrega en el día / 24 hs',
      costArs: isFree ? 0 : cabaFee,
      isFree,
      note: isFree
        ? `¡Envío GRATIS en CABA por superar $${freeThresh.toLocaleString('es-AR')}!`
        : `Entrega en el día / 24 hs (gratis superando $${freeThresh.toLocaleString('es-AR')})`,
    };
  }

  if (zone === 'gba1') {
    return {
      zone: 'gba1',
      zoneLabel: 'GBA 1 (Primer Cordón)',
      partidosHint: 'Vte. López, San Isidro, San Martín, Morón, Lanús, Avellaneda...',
      costArs: gba1Fee,
      isFree: false,
      note: 'Vte. López, San Isidro, San Martín, Morón, Lanús, Avellaneda (24 a 48 hs)',
    };
  }

  if (zone === 'gba2') {
    return {
      zone: 'gba2',
      zoneLabel: 'GBA 2 (Segundo Cordón)',
      partidosHint: 'Tigre, Quilmes, San Miguel, Moreno, Merlo, Ezeiza, Berazategui...',
      costArs: gba2Fee,
      isFree: false,
      note: 'Tigre, Quilmes, San Miguel, Moreno, Merlo, Ezeiza, Berazategui (24 a 48 hs)',
    };
  }

  if (zone === 'gba3') {
    return {
      zone: 'gba3',
      zoneLabel: 'GBA 3 / La Plata (Tercer Cordón)',
      partidosHint: 'Pilar, Escobar, La Plata, Berisso, Ensenada...',
      costArs: gba3Fee,
      isFree: false,
      note: 'Pilar, Escobar, La Plata, Berisso, Ensenada (48 a 72 hs)',
    };
  }

  return {
    zone: 'interior',
    zoneLabel: 'Resto del País (Interior de Argentina)',
    partidosHint: 'Cotizamos el envío oficial por Correo según tu localidad',
    costArs: 0,
    isFree: false,
    isQuoteWhatsapp: true,
    note: 'Cotizamos el envío oficial por Correo según tu localidad ($0 en checkout hasta coordinar).',
  };
}

export function quoteShipping(
  postalCode: string,
  province: string,
  subtotalArs: number,
  settings: Partial<StoreSettings>
): ShippingQuoteResult {
  const zone = detectShippingZone(postalCode, province);
  return quoteShippingByZone(zone, subtotalArs, settings);
}
