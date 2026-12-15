import { StoreSettings } from '../types';

export type ShippingZoneId = 'caba' | 'gba1' | 'gba2' | 'interior';

export interface ShippingQuoteResult {
  zone: ShippingZoneId;
  zoneLabel: string;
  costArs: number;
  isFree: boolean;
  note: string;
}

const AMBA_CORDON_1_RANGES: Array<[number, number]> = [
  [1602, 1657], // Vicente López, San Isidro, San Fernando, Tigre, San Martín
  [1672, 1699], // Tres de Febrero, Caseros, Ciudadela
  [1702, 1716], // Ramos Mejía, Morón, Castelar, Ituzaingó, Hurlingham
  [1752, 1766], // La Matanza Norte (San Justo, Lomas del Mirador, Tablada, Isidro Casanova)
  [1822, 1846], // Lanús, Avellaneda, Lomas de Zamora, Banfield, Temperley, Adrogué
  [1870, 1881], // Avellaneda, Dock Sud, Sarandí, Wilde, Bernal, Quilmes
];

export function isCordon1PostalCode(cp: number): boolean {
  return AMBA_CORDON_1_RANGES.some(([min, max]) => cp >= min && cp <= max);
}

export function detectShippingZone(postalCode: string, province = ''): ShippingZoneId {
  const digits = String(postalCode || '').replace(/\D/g, '');
  const cp = parseInt(digits, 10);
  const prov = String(province || '').toLowerCase();

  if (!Number.isNaN(cp)) {
    if (cp >= 1000 && cp <= 1499) return 'caba';
    if (cp >= 1500 && cp <= 1999) {
      return isCordon1PostalCode(cp) ? 'gba1' : 'gba2';
    }
    if (cp >= 2000) return 'interior';
  }

  if (prov.includes('caba') || prov.includes('capital')) return 'caba';
  if (prov.includes('buenos aires')) return 'gba1';
  return 'interior';
}

export function quoteShipping(
  postalCode: string,
  province: string,
  subtotalArs: number,
  settings: Partial<StoreSettings>
): ShippingQuoteResult {
  const zone = detectShippingZone(postalCode, province);
  const freeThresh = settings.freeShippingThresholdArs || 200000;
  const cabaFee = settings.cabaShippingArs ?? 5500;
  const gba1Fee = settings.gbaShippingArs ?? 7500;
  const gba2Fee = settings.gba2ShippingArs ?? 9500;
  const interiorFee = settings.interiorShippingArs ?? 11500;

  if (zone === 'caba') {
    const isFree = subtotalArs >= freeThresh;
    return {
      zone: 'caba',
      zoneLabel: 'CABA',
      costArs: isFree ? 0 : cabaFee,
      isFree,
      note: isFree
        ? `¡Envío GRATIS en CABA por superar $${freeThresh.toLocaleString('es-AR')}!`
        : `Moto en el día / 24hs en CABA (gratis superando $${freeThresh.toLocaleString('es-AR')})`,
    };
  }

  if (zone === 'gba1') {
    return {
      zone: 'gba1',
      zoneLabel: 'AMBA · 1er Cordón',
      costArs: gba1Fee,
      isFree: false,
      note: 'Mensajería AMBA 1er Cordón (24hs a 48hs)',
    };
  }

  if (zone === 'gba2') {
    return {
      zone: 'gba2',
      zoneLabel: 'AMBA · 2do / 3er Cordón',
      costArs: gba2Fee,
      isFree: false,
      note: 'Mensajería / Correo AMBA 2do y 3er Cordón (24hs a 72hs)',
    };
  }

  return {
    zone: 'interior',
    zoneLabel: 'Interior del país',
    costArs: interiorFee,
    isFree: false,
    note: 'Envío asegurado por Correo Argentino / Andreani (2 a 5 días hábiles)',
  };
}
