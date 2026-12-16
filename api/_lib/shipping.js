// Server-side shipping fee calculation (aligned 1:1 with Suplementos Top AMBA rates)

export function detectZoneFromCp(postalCode, province = '') {
  const digitsMatch = String(postalCode || '').match(/\d{4}/);
  const cp = digitsMatch ? Number(digitsMatch[0]) : NaN;
  const prov = String(province || '').toLowerCase();

  if (Number.isFinite(cp) && cp >= 1000 && cp <= 9999) {
    if (cp >= 1000 && cp <= 1499) return 'caba';
    if ((cp >= 1625 && cp <= 1635) || (cp >= 1894 && cp <= 1925) || cp === 1629 || cp === 1631) {
      return 'gba3';
    }
    if (
      (cp >= 1600 && cp <= 1646 && cp !== 1625 && cp !== 1629 && cp !== 1631 && cp !== 1635) ||
      (cp >= 1650 && cp <= 1678) ||
      (cp >= 1700 && cp <= 1712) ||
      (cp >= 1751 && cp <= 1754) ||
      (cp >= 1820 && cp <= 1875)
    ) {
      return 'gba1';
    }
    if ((cp >= 1648 && cp <= 1699) || (cp >= 1714 && cp <= 1816) || (cp >= 1876 && cp <= 1893)) {
      return 'gba2';
    }
    return 'interior';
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
    return Number(settings.cabaShippingArs ?? 5200);
  }
  if (zone === 'gba1' || zone === 'gba') {
    return Number(settings.gbaShippingArs ?? 6700);
  }
  if (zone === 'gba2') {
    return Number(settings.gba2ShippingArs ?? 8700);
  }
  if (zone === 'gba3') {
    return Number(settings.gba3ShippingArs ?? 9700);
  }
  // Resto del país (interior): se cotiza por WhatsApp, $0 en checkout
  return 0;
}
