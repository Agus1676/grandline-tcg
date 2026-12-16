// Server-side shipping fee calculation (CABA, GBA 1, GBA 2, GBA 3 / La Plata, Interior = $0 WhatsApp quote)

const AMBA_CORDON_1_RANGES = [
  [1602, 1609],
  [1636, 1657],
  [1672, 1699],
  [1702, 1716],
  [1752, 1766],
  [1822, 1846],
  [1870, 1881],
];

const AMBA_CORDON_2_RANGES = [
  [1610, 1624],
  [1658, 1671],
  [1718, 1748],
  [1768, 1816],
  [1847, 1868],
  [1882, 1899],
];

export function detectZoneFromCp(postalCode, province = '') {
  const digits = String(postalCode || '').replace(/\D/g, '');
  const cp = parseInt(digits, 10);
  const prov = String(province || '').toLowerCase();

  if (!Number.isNaN(cp)) {
    if (cp >= 1000 && cp <= 1499) return 'caba';
    if (cp >= 1500 && cp <= 1999) {
      if (AMBA_CORDON_1_RANGES.some(([min, max]) => cp >= min && cp <= max)) return 'gba1';
      if (AMBA_CORDON_2_RANGES.some(([min, max]) => cp >= min && cp <= max)) return 'gba2';
      return 'gba3';
    }
    if (cp >= 2000) return 'interior';
  }

  if (prov.includes('caba') || prov.includes('capital')) return 'caba';
  if (prov.includes('buenos aires')) return 'gba1';
  return 'interior';
}

export function calculateShippingFeeArs({
  shippingZone,
  postalCode,
  province,
  deliveryMethod,
  subtotalArs,
  freeShippingFromCoupon = false,
  settings = {},
}) {
  if (deliveryMethod !== 'shipping' || freeShippingFromCoupon) return 0;

  const zone = shippingZone || detectZoneFromCp(postalCode, province);
  const freeThresh = Number(settings.freeShippingThresholdArs ?? 200000);

  if (zone === 'caba') {
    if (subtotalArs >= freeThresh) return 0;
    return Number(settings.cabaShippingArs ?? 5500);
  }
  if (zone === 'gba1' || zone === 'gba') {
    return Number(settings.gbaShippingArs ?? 7500);
  }
  if (zone === 'gba2') {
    return Number(settings.gba2ShippingArs ?? 9500);
  }
  if (zone === 'gba3') {
    return Number(settings.gba3ShippingArs ?? 11000);
  }
  // Resto del país (interior): se cotiza por WhatsApp, $0 en checkout
  return 0;
}
