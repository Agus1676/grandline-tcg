import { StoreSettings } from '../types';

export type ShippingZoneId = 'caba' | 'gba1' | 'gba2' | 'gba3' | 'interior';

export interface ShippingQuoteResult {
  zone: ShippingZoneId;
  zoneLabel: string;
  costArs: number;
  isFree: boolean;
  isQuoteWhatsapp?: boolean;
  note: string;
}

const AMBA_CORDON_1_RANGES: Array<[number, number]> = [
  [1602, 1609], // Vicente López, Florida, Munro, Olivos
  [1636, 1657], // San Isidro, San Fernando, San Martín, Villa Ballester
  [1672, 1699], // Tres de Febrero, Caseros, Ciudadela
  [1702, 1716], // Ramos Mejía, Morón, Castelar, Ituzaingó, Hurlingham
  [1752, 1766], // La Matanza Norte (San Justo, Lomas del Mirador, Tablada, Isidro Casanova)
  [1822, 1846], // Lanús, Avellaneda, Lomas de Zamora, Banfield, Temperley, Adrogué
  [1870, 1881], // Avellaneda, Dock Sud, Sarandí, Wilde, Bernal, Quilmes
];

const AMBA_CORDON_2_RANGES: Array<[number, number]> = [
  [1610, 1624], // Tigre, Don Torcuato, Pacheco, Benavídez, Malvinas Argentinas
  [1658, 1671], // San Miguel, José C. Paz, Tortuguitas, Bella Vista
  [1718, 1748], // Merlo, Moreno, Paso del Rey, Libertad, Marcos Paz
  [1768, 1816], // Laferrere, Virrey del Pino, Ezeiza, Tristán Suárez, Monte Grande
  [1847, 1868], // Burzaco, Longchamps, Glew, Guernica, Alejandro Korn
  [1882, 1899], // Berazategui, Ezpeleta, Florencio Varela, Ranelagh, City Bell
];

export function isCordon1PostalCode(cp: number): boolean {
  return AMBA_CORDON_1_RANGES.some(([min, max]) => cp >= min && cp <= max);
}

export function isCordon2PostalCode(cp: number): boolean {
  return AMBA_CORDON_2_RANGES.some(([min, max]) => cp >= min && cp <= max);
}

export function detectShippingZone(postalCode: string, province = ''): ShippingZoneId {
  const digits = String(postalCode || '').replace(/\D/g, '');
  const cp = parseInt(digits, 10);
  const prov = String(province || '').toLowerCase();

  if (!Number.isNaN(cp)) {
    if (cp >= 1000 && cp <= 1499) return 'caba';
    if (cp >= 1500 && cp <= 1999) {
      if (isCordon1PostalCode(cp)) return 'gba1';
      if (isCordon2PostalCode(cp)) return 'gba2';
      return 'gba3';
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
  const gba3Fee = settings.gba3ShippingArs ?? 11000;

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
      zoneLabel: 'AMBA · GBA 1er Cordón',
      costArs: gba1Fee,
      isFree: false,
      note: 'Mensajería AMBA 1er Cordón (24hs a 48hs)',
    };
  }

  if (zone === 'gba2') {
    return {
      zone: 'gba2',
      zoneLabel: 'AMBA · GBA 2do Cordón',
      costArs: gba2Fee,
      isFree: false,
      note: 'Mensajería AMBA 2do Cordón (24hs a 72hs)',
    };
  }

  if (zone === 'gba3') {
    return {
      zone: 'gba3',
      zoneLabel: 'AMBA · GBA 3er Cordón / La Plata',
      costArs: gba3Fee,
      isFree: false,
      note: 'Mensajería / Correo GBA 3er Cordón y La Plata (48hs a 72hs)',
    };
  }

  return {
    zone: 'interior',
    zoneLabel: 'Resto del País (Interior)',
    costArs: 0,
    isFree: false,
    isQuoteWhatsapp: true,
    note: 'Cotizar por WhatsApp — coordinamos envío por Correo Argentino / Andreani ($0 en checkout hasta coordinar).',
  };
}
