import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { CreditCard, ShieldCheck, ArrowLeft, AlertCircle, MessageCircle } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd, getWhatsAppLink } from '../../lib/utils';
import { quoteShippingByZone, detectShippingZone, ShippingZoneId } from '../../lib/shipping';
import { Order } from '../../types';

export const CheckoutPage: React.FC = () => {
  const { items, subtotalUsd, subtotalArs, totalItemsCount, clearCart } = useCart();
  const { settings, addOrder } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dni: '',
    deliveryMethod: 'shipping' as 'shipping' | 'pickup',
    street: '',
    number: '',
    apartment: '',
    neighborhood: '',
    city: '',
    province: 'CABA',
    postalCode: '',
    deliveryPhone: '',
    notes: '',
    paymentMethod: 'mercadopago' as 'mercadopago' | 'transferencia' | 'efectivo_ars' | 'efectivo_usd' | 'efectivo_retiro' | 'paypal',
  });

  const [manualZone, setManualZone] = useState<ShippingZoneId | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '5rem 1rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>Tu carrito está vacío</h2>
        <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>No tenés productos seleccionados para finalizar la compra.</p>
        <Link to="/catalogo" className="btn btn-primary">
          <ArrowLeft size={17} />
          <span>Ir al Catálogo</span>
        </Link>
      </div>
    );
  }

  // Descuento automático llevando USD $300+ y 2 productos o más (SI O SI ambos requisitos)
  const volThresholdUsd = Math.max(300, settings.volumeDiscountThresholdUsd || 300);
  const volMinItems = Math.max(2, settings.volumeDiscountMinItems || 2);
  const volPct = settings.volumeDiscountPercent || 5;
  const qualifiesVolumeDiscount = totalItemsCount >= volMinItems && subtotalUsd >= volThresholdUsd;
  const volumeDiscountArs = qualifiesVolumeDiscount ? Math.round(subtotalArs * (volPct / 100)) : 0;

  // Zona de envío según selector o código postal (CABA, GBA 1, GBA 2, GBA 3 / La Plata, Resto del País)
  const detectedZone = manualZone || detectShippingZone(formData.postalCode, formData.province);
  const shippingQuote = quoteShippingByZone(detectedZone, subtotalArs, settings);
  const effectiveShippingFee = formData.deliveryMethod === 'pickup' ? 0 : shippingQuote.costArs;
  const finalTotalArs = Math.max(0, subtotalArs + effectiveShippingFee - volumeDiscountArs);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'postalCode') setManualZone(null);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.dni) {
      setErrorMsg('Por favor completá todos los datos obligatorios del comprador.');
      return;
    }

    if (formData.deliveryMethod === 'shipping' && (!formData.street || !formData.number || !formData.city || !formData.postalCode || !formData.deliveryPhone.trim())) {
      setErrorMsg('Por favor completá los datos de tu dirección de entrega y el celular de contacto.');
      return;
    }

    setIsSubmitting(true);
    let finalOrderId = `ord-${Date.now()}`;
    let finalOrderNumber = `GL-${Math.floor(100000 + Math.random() * 900000)}`;
    let serverSubtotalArs = subtotalArs;
    let serverSubtotalUsd = subtotalUsd;
    let serverTotalArs = finalTotalArs;
    let serverTotalUsd =
      volumeDiscountArs === 0 && effectiveShippingFee === 0
        ? subtotalUsd
        : Number(Math.max(0, subtotalUsd + (effectiveShippingFee - volumeDiscountArs) / (exchangeSettings.blueRate || 1700)).toFixed(2));
    let serverShippingArs = effectiveShippingFee;
    let serverDiscountArs = volumeDiscountArs;
    let serverBlueRate = exchangeSettings.blueRate || 1700;
    let serverItems: Order['items'] | null = null;

    try {
      const checkoutRes = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          deliveryMethod: formData.deliveryMethod,
          shippingZone: detectedZone,
          paymentMethod: formData.paymentMethod,
          customer: {
            fullName: `${formData.firstName} ${formData.lastName}`.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            dni: formData.dni.trim(),
            street: formData.street.trim(),
            number: formData.number.trim(),
            apartment: formData.apartment.trim() || undefined,
            city: formData.city.trim(),
            province: formData.province.trim(),
            postalCode: formData.postalCode.trim(),
            deliveryNotes: [
              formData.neighborhood.trim() ? `Barrio: ${formData.neighborhood.trim()}` : '',
              formData.deliveryPhone.trim() ? `Cel. entrega: ${formData.deliveryPhone.trim()}` : '',
              formData.notes.trim(),
            ]
              .filter(Boolean)
              .join(' | ') || undefined,
          },
        }),
      });

      if (checkoutRes.status !== 404) {
        const checkoutData = await checkoutRes.json().catch(() => ({}));
        if (!checkoutRes.ok) {
          setErrorMsg(checkoutData.error || 'No se pudo procesar el pedido. Verificá los datos e intentá nuevamente.');
          setIsSubmitting(false);
          return;
        }
        if (checkoutData.orderId) finalOrderId = checkoutData.orderId;
        if (checkoutData.orderNumber) finalOrderNumber = checkoutData.orderNumber;
        if (typeof checkoutData.subtotalArs === 'number') serverSubtotalArs = checkoutData.subtotalArs;
        if (typeof checkoutData.subtotalUsd === 'number') serverSubtotalUsd = checkoutData.subtotalUsd;
        if (typeof checkoutData.totalArs === 'number') serverTotalArs = checkoutData.totalArs;
        if (typeof checkoutData.totalUsd === 'number') serverTotalUsd = checkoutData.totalUsd;
        if (typeof checkoutData.shippingFeeArs === 'number') serverShippingArs = checkoutData.shippingFeeArs;
        if (typeof checkoutData.discountArs === 'number') serverDiscountArs = checkoutData.discountArs;
        if (typeof checkoutData.blueRateUsed === 'number') serverBlueRate = checkoutData.blueRateUsed;
        if (Array.isArray(checkoutData.items) && checkoutData.items.length > 0) serverItems = checkoutData.items;
      }
    } catch (err) {
      console.warn('Checkout API no disponible localmente, usando modo fallback:', err);
    }

    const newOrder: Order = {
      id: finalOrderId,
      orderNumber: finalOrderNumber,
      createdAt: new Date().toISOString(),
      customerName: `${formData.firstName} ${formData.lastName}`.trim(),
      customerEmail: formData.email,
      customerPhone: formData.phone,
      customerDni: formData.dni,
      deliveryMethod: formData.deliveryMethod,
      shippingAddress:
        formData.deliveryMethod === 'shipping'
          ? {
              fullName: `${formData.firstName} ${formData.lastName}`.trim(),
              email: formData.email,
              phone: formData.phone,
              dni: formData.dni,
              deliveryMethod: 'shipping',
              street: formData.street,
              number: formData.number,
              apartment: formData.apartment,
              city: formData.city,
              province: formData.province,
              postalCode: formData.postalCode,
              deliveryNotes: formData.notes,
            }
          : undefined,
      items: serverItems || items.map((item) => ({
        id: `item-${Date.now()}-${item.id}`,
        orderId: `ord-${Date.now()}`,
        productId: item.productId,
        productName: item.productName,
        variantId: item.variantId,
        variantTitle: item.variantTitle,
        sku: `SKU-${item.productId}`,
        unitPriceUsd: item.priceUsd,
        unitPriceArs: item.unitPriceArs,
        quantity: item.quantity,
        totalPriceArs: item.unitPriceArs * item.quantity,
      })),
      subtotalUsd: serverSubtotalUsd,
      subtotalArs: serverSubtotalArs,
      shippingFeeArs: serverShippingArs,
      discountArs: serverDiscountArs,
      totalArs: serverTotalArs,
      totalUsd: serverTotalUsd,
      exchangeRateUsed: serverBlueRate,
      paymentStatus: 'pending',
      fulfillmentStatus: 'unfulfilled',
      paymentMethod: formData.paymentMethod,
      notes: formData.notes,
    };

    addOrder(newOrder);

    if (formData.paymentMethod === 'mercadopago') {
      try {
        const res = await fetch('/api/create-preference', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: items.map((i) => ({
              id: i.productId,
              title: `${i.productName} (${i.variantTitle})`,
              quantity: i.quantity,
              unitPriceArs: i.unitPriceArs,
            })),
            customer: {
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
              phone: formData.phone,
              dni: formData.dni,
            },
            orderNumber: finalOrderNumber,
            deliveryMethod: formData.deliveryMethod,
            shippingZone: detectedZone,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.init_point) {
            clearCart();
            window.location.href = data.init_point;
            return;
          }
        }
      } catch (err) {
        console.warn('API Mercado Pago no disponible localmente, redirigiendo a confirmación:', err);
      }
    }

    clearCart();
    navigate(`/pago-resultado?status=pending&order=${finalOrderNumber}&method=${formData.paymentMethod}`, {
      state: { order: newOrder },
    });
    setIsSubmitting(false);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.62rem 0.85rem',
    backgroundColor: '#FFFFFF',
    border: '1px solid #CBD5E1',
    borderRadius: '8px',
    color: '#0F172A',
    fontSize: '0.9rem',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.8rem',
    color: '#334155',
    marginBottom: '0.3rem',
    fontWeight: 700,
  };

  return (
    <div style={{ padding: '2rem 0 4.5rem', backgroundColor: '#F8FAFC' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', color: '#64748B', marginBottom: '1rem' }}>
          <Link to="/">Inicio</Link>
          <span>/</span>
          <span style={{ color: '#0F172A', fontWeight: 600 }}>Finalizar Compra</span>
        </div>

        <h1 style={{ fontSize: '1.85rem', fontWeight: 900, marginBottom: '1.75rem' }}>Finalizar Compra</h1>

        {errorMsg && (
          <div style={{ padding: '0.9rem 1rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', color: '#DC2626', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <AlertCircle size={18} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Paso 1 */}
            <div style={{ backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <h2 style={{ fontSize: '1.08rem', marginBottom: '1.1rem' }}>1. Datos del Comprador</h2>
              <div className="gl-grid-2" style={{ marginBottom: '0.9rem' }}>
                <div>
                  <label htmlFor="checkout-firstName" style={labelStyle}>Nombre *</label>
                  <input id="checkout-firstName" type="text" name="firstName" autoComplete="given-name" required value={formData.firstName} onChange={handleInputChange} placeholder="Lucas" style={inputStyle} />
                </div>
                <div>
                  <label htmlFor="checkout-lastName" style={labelStyle}>Apellido *</label>
                  <input id="checkout-lastName" type="text" name="lastName" autoComplete="family-name" required value={formData.lastName} onChange={handleInputChange} placeholder="Rossi" style={inputStyle} />
                </div>
              </div>
              <div className="gl-grid-2" style={{ marginBottom: '0.9rem' }}>
                <div>
                  <label htmlFor="checkout-email" style={labelStyle}>Email *</label>
                  <input id="checkout-email" type="email" name="email" autoComplete="email" required value={formData.email} onChange={handleInputChange} placeholder="correo@ejemplo.com" style={inputStyle} />
                </div>
                <div>
                  <label htmlFor="checkout-phone" style={labelStyle}>WhatsApp *</label>
                  <input id="checkout-phone" type="tel" name="phone" autoComplete="tel" required value={formData.phone} onChange={handleInputChange} placeholder="11 3020-2194" style={inputStyle} />
                </div>
              </div>
              <div>
                <label htmlFor="checkout-dni" style={labelStyle}>DNI / CUIT *</label>
                <input id="checkout-dni" type="text" name="dni" inputMode="numeric" required value={formData.dni} onChange={handleInputChange} placeholder="Sin puntos" style={inputStyle} />
              </div>
            </div>

            {/* Paso 2 */}
            <div style={{ backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <h2 style={{ fontSize: '1.08rem', marginBottom: '1.1rem' }}>2. Forma de Entrega</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.9rem', borderRadius: '8px', border: formData.deliveryMethod === 'shipping' ? '2px solid #0F172A' : '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="shipping"
                      checked={formData.deliveryMethod === 'shipping'}
                      onChange={() =>
                        setFormData((p) => ({
                          ...p,
                          deliveryMethod: 'shipping',
                          paymentMethod: p.paymentMethod.startsWith('efectivo') ? 'mercadopago' : p.paymentMethod,
                        }))
                      }
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Envío a Domicilio ({shippingQuote.zoneLabel})</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{shippingQuote.note}</div>
                    </div>
                  </div>
                  <strong style={{ color: shippingQuote.costArs === 0 ? '#16A34A' : '#0F172A' }}>
                    {shippingQuote.isQuoteWhatsapp
                      ? 'Cotizar WhatsApp ($0)'
                      : shippingQuote.costArs === 0
                        ? 'GRATIS (CABA)'
                        : formatCurrencyArs(shippingQuote.costArs)}
                  </strong>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.9rem', borderRadius: '8px', border: formData.deliveryMethod === 'pickup' ? '2px solid #0F172A' : '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <input type="radio" name="deliveryMethod" value="pickup" checked={formData.deliveryMethod === 'pickup'} onChange={() => setFormData((p) => ({ ...p, deliveryMethod: 'pickup' }))} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Retiro en Punto de Entrega (Recoleta, CABA)</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Coordinación por WhatsApp tras la compra</div>
                    </div>
                  </div>
                  <strong style={{ color: '#16A34A' }}>Sin Cargo</strong>
                </label>
              </div>

              {formData.deliveryMethod === 'shipping' && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.95rem',
                    padding: '1.25rem',
                    marginTop: '0.25rem',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F8FAFC',
                  }}
                >
                  <div>
                    <label htmlFor="checkout-zone" style={labelStyle}>Zona de Envío (o se detecta automático al poner tu Código Postal)</label>
                    <select
                      id="checkout-zone"
                      value={detectedZone}
                      onChange={(e) => setManualZone(e.target.value as ShippingZoneId)}
                      style={{ ...inputStyle, paddingRight: '2rem', textOverflow: 'ellipsis' }}
                    >
                      <option value="caba">
                        CABA (Capital Federal) — {subtotalArs >= (settings.freeShippingThresholdArs || 200000) ? '¡GRATIS!' : formatCurrencyArs(settings.cabaShippingArs ?? 5200)}
                      </option>
                      <option value="gba1">
                        GBA 1 (Primer Cordón) — {formatCurrencyArs(settings.gbaShippingArs ?? 6700)}
                      </option>
                      <option value="gba2">
                        GBA 2 (Segundo Cordón) — {formatCurrencyArs(settings.gba2ShippingArs ?? 8700)}
                      </option>
                      <option value="gba3">
                        GBA 3 / La Plata (Tercer Cordón) — {formatCurrencyArs(settings.gba3ShippingArs ?? 9700)}
                      </option>
                      <option value="interior">
                        Resto del País (Interior) — Cotizar WhatsApp ($0)
                      </option>
                    </select>
                    <div style={{ fontSize: '0.73rem', color: '#64748B', marginTop: '0.3rem' }}>
                      {shippingQuote.partidosHint}
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 800, color: '#0F172A', margin: '0.25rem 0 0', paddingTop: '0.65rem', borderTop: '1px solid #E2E8F0' }}>
                    Dirección de Entrega
                  </h3>
                  <div className="gl-grid-2-1">
                    <div>
                      <label htmlFor="checkout-street" style={labelStyle}>Calle *</label>
                      <input id="checkout-street" type="text" name="street" autoComplete="address-line1" required value={formData.street} onChange={handleInputChange} placeholder="Ej: Av. Santa Fe" style={inputStyle} />
                    </div>
                    <div>
                      <label htmlFor="checkout-number" style={labelStyle}>Número *</label>
                      <input id="checkout-number" type="text" name="number" required value={formData.number} onChange={handleInputChange} placeholder="Ej: 1420" style={inputStyle} />
                    </div>
                  </div>
                  <div className="gl-grid-2">
                    <div>
                      <label htmlFor="checkout-apartment" style={labelStyle}>Piso / Depto (Opcional)</label>
                      <input id="checkout-apartment" type="text" name="apartment" autoComplete="address-line2" value={formData.apartment} onChange={handleInputChange} placeholder="Ej: 4to B" style={inputStyle} />
                    </div>
                    <div>
                      <label htmlFor="checkout-neighborhood" style={labelStyle}>Barrio (Opcional)</label>
                      <input id="checkout-neighborhood" type="text" name="neighborhood" value={formData.neighborhood} onChange={handleInputChange} placeholder="Ej: Recoleta / Palermo" style={inputStyle} />
                    </div>
                  </div>
                  <div className="gl-grid-3">
                    <div>
                      <label htmlFor="checkout-province" style={labelStyle}>Provincia *</label>
                      <input id="checkout-province" type="text" name="province" autoComplete="address-level1" required value={formData.province} onChange={handleInputChange} placeholder="CABA" style={inputStyle} />
                    </div>
                    <div>
                      <label htmlFor="checkout-city" style={labelStyle}>Localidad / Ciudad *</label>
                      <input id="checkout-city" type="text" name="city" autoComplete="address-level2" required value={formData.city} onChange={handleInputChange} placeholder="Ciudad Autónoma de Bs. As." style={inputStyle} />
                    </div>
                    <div>
                      <label htmlFor="checkout-postalCode" style={labelStyle}>Código Postal *</label>
                      <input id="checkout-postalCode" type="text" name="postalCode" autoComplete="postal-code" required value={formData.postalCode} onChange={handleInputChange} placeholder="Ej: 1425" style={inputStyle} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="checkout-deliveryPhone" style={labelStyle}>Número de celular para la entrega *</label>
                    <input id="checkout-deliveryPhone" type="tel" name="deliveryPhone" autoComplete="tel" required value={formData.deliveryPhone} onChange={handleInputChange} placeholder="Ej: 11 6565-2990 (para coordinar con el repartidor)" style={inputStyle} />
                  </div>
                  <div>
                    <label htmlFor="checkout-notes" style={labelStyle}>Indicaciones para el transportista (Opcional)</label>
                    <textarea id="checkout-notes" name="notes" rows={2} value={formData.notes} onChange={handleInputChange} placeholder="Ej: Tocar timbre en portería, dejar con encargado las 24hs..." style={{ ...inputStyle, resize: 'vertical' }} />
                  </div>
                  {shippingQuote.isQuoteWhatsapp && (
                    <div style={{ padding: '0.75rem 0.9rem', borderRadius: '8px', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', fontSize: '0.8rem', color: '#166534' }}>
                      <span><strong>Resto del País (Interior):</strong> se suma $0 ahora y coordinamos el envío por Correo Argentino / Andreani.</span>
                      <a
                        href={getWhatsAppLink(
                          settings.supportPhoneRaw,
                          `¡Hola Grand Line TCG! Quería cotizar el envío al CP ${formData.postalCode || '(interior)'} para mi compra.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.38rem 0.75rem', borderRadius: '6px', backgroundColor: '#16A34A', color: '#FFFFFF', fontWeight: 700, fontSize: '0.76rem' }}
                      >
                        <MessageCircle size={13} />
                        <span>Cotizar por WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Paso 3 */}
            <div style={{ backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <h2 style={{ fontSize: '1.08rem', marginBottom: '1.1rem' }}>3. Medio de Pago</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.9rem', borderRadius: '8px', border: formData.paymentMethod === 'mercadopago' ? '2px solid #0284C7' : '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <input type="radio" name="paymentMethod" value="mercadopago" checked={formData.paymentMethod === 'mercadopago'} onChange={() => setFormData((p) => ({ ...p, paymentMethod: 'mercadopago' }))} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Mercado Pago (Checkout Oficial · 3 cuotas sin interés)</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                        3 cuotas sin interés de {formatCurrencyArs(Math.round(Math.round(finalTotalArs * 1.235) / 3))} (Total con tarjeta +23,5%: {formatCurrencyArs(Math.round(finalTotalArs * 1.235))} ARS)
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }} title="Mercado Pago">
                    <img
                      src="/mercadopago-logo.svg"
                      alt="Mercado Pago"
                      style={{ height: '28px', width: 'auto', display: 'block' }}
                    />
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', padding: '0.9rem', borderRadius: '8px', border: formData.paymentMethod === 'transferencia' ? '2px solid #16A34A' : '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <input type="radio" name="paymentMethod" value="transferencia" checked={formData.paymentMethod === 'transferencia'} onChange={() => setFormData((p) => ({ ...p, paymentMethod: 'transferencia' }))} style={{ marginTop: '0.2rem' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.35rem' }}>
                      Transferencia Bancaria (Pesos ARS o Dólares USD)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.5rem', fontSize: '0.75rem', color: '#334155' }}>
                      <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.5rem 0.65rem', lineHeight: 1.45 }}>
                        <div style={{ fontWeight: 800, color: '#0F172A', marginBottom: '0.15rem' }}>Cuenta en Pesos (ARS)</div>
                        <div><strong>Banco:</strong> {settings.bankName || 'Ualá Bank S.A.U.'}</div>
                        <div><strong>Titular:</strong> {settings.bankHolder}</div>
                        <div><strong>Alias:</strong> {settings.bankAlias}</div>
                        <div><strong>CBU:</strong> {settings.bankCbu}</div>
                      </div>
                      <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '6px', padding: '0.5rem 0.65rem', lineHeight: 1.45 }}>
                        <div style={{ fontWeight: 800, color: '#166534', marginBottom: '0.15rem' }}>Cuenta en Dólares (USD)</div>
                        <div><strong>Banco:</strong> {settings.bankUsdName || 'Banco Galicia'}</div>
                        <div><strong>Titular:</strong> {settings.bankUsdHolder || 'Nicolas Fernandez Garavano'}</div>
                        <div><strong>Alias:</strong> {settings.bankUsdAlias || 'Grandline.usd'}</div>
                        <div><strong>CTA:</strong> {settings.bankUsdAccount || '4031840-1 011-4'}</div>
                        <div><strong>CBU:</strong> {settings.bankUsdCbu || '00700115-31004031840145'}</div>
                        <div><strong>CUIL:</strong> {settings.bankUsdCuil || '20384650784'}</div>
                      </div>
                    </div>
                  </div>
                </label>

                {formData.deliveryMethod === 'pickup' && (
                  <div className="gl-grid-2">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.85rem', borderRadius: '8px', border: formData.paymentMethod === 'efectivo_ars' ? '2px solid #16A34A' : '1px solid #E2E8F0', cursor: 'pointer' }}>
                      <input type="radio" name="paymentMethod" value="efectivo_ars" checked={formData.paymentMethod === 'efectivo_ars'} onChange={() => setFormData((p) => ({ ...p, paymentMethod: 'efectivo_ars' }))} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Efectivo (Pesos ARS)</div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Abonás en pesos al retirar en local</div>
                      </div>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.85rem', borderRadius: '8px', border: formData.paymentMethod === 'efectivo_usd' ? '2px solid #16A34A' : '1px solid #E2E8F0', cursor: 'pointer' }}>
                      <input type="radio" name="paymentMethod" value="efectivo_usd" checked={formData.paymentMethod === 'efectivo_usd'} onChange={() => setFormData((p) => ({ ...p, paymentMethod: 'efectivo_usd' }))} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Efectivo (Dólares USD)</div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Abonás en USD billete al retirar en local</div>
                      </div>
                    </label>
                  </div>
                )}

                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.65rem', padding: '0.85rem 0.9rem', borderRadius: '8px', border: formData.paymentMethod === 'paypal' ? '2px solid #003087' : '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <input type="radio" name="paymentMethod" value="paypal" checked={formData.paymentMethod === 'paypal'} onChange={() => setFormData((p) => ({ ...p, paymentMethod: 'paypal' }))} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>PayPal (Dólares USD)</div>
                      <div style={{ fontSize: '0.76rem', color: '#64748B' }}>Coordinamos el link de pago por WhatsApp / Email tras confirmar</div>
                    </div>
                  </div>
                  <span style={{ fontWeight: 900, fontSize: '0.86rem', color: '#003087', background: '#EFF6FF', padding: '0.22rem 0.55rem', borderRadius: '6px', border: '1px solid #BFDBFE' }}>
                    PayPal
                  </span>
                </label>

                <div style={{ padding: '0.75rem 0.95rem', borderRadius: '8px', backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', fontSize: '0.78rem', color: '#78350F', lineHeight: 1.45 }}>
                  <div style={{ fontWeight: 800, color: '#92400E', marginBottom: '0.2rem' }}>MEDIOS DE PAGO ACEPTADOS</div>
                  <div>Mercado Pago · Transferencia (ARS / USD) · Efectivo al Retirar (ARS / USD) · PayPal</div>
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div style={{ position: 'sticky', top: '130px', backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Resumen del Pedido</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '240px', overflowY: 'auto', marginBottom: '1rem' }}>
              {items.map((item) => (
                <div key={item.id} style={{ display: 'flex', gap: '0.7rem', alignItems: 'center' }}>
                  <img src={item.imageUrl} alt={item.productName} style={{ width: '44px', height: '44px', borderRadius: '6px', objectFit: 'contain', backgroundColor: '#F8FAFC' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.productName}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Cant: {item.quantity}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0F172A' }}>
                      {formData.paymentMethod === 'mercadopago'
                        ? formatCurrencyArs(Math.round(item.unitPriceArs * item.quantity * 1.235))
                        : formatCurrencyArs(item.unitPriceArs * item.quantity)}{' '}
                      ARS
                    </div>
                    <div style={{ fontSize: '0.71rem', color: '#64748B', fontWeight: 600 }}>
                      {formData.paymentMethod === 'mercadopago'
                        ? `Lista MP (+23,5%) · Transf: ${formatCurrencyArs(item.unitPriceArs * item.quantity)}`
                        : `Transf. · Lista MP: ${formatCurrencyArs(Math.round(item.unitPriceArs * item.quantity * 1.235))}`}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>Subtotal USD:</span>
                <strong>{formatCurrencyUsd(subtotalUsd)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>
                  {formData.paymentMethod === 'mercadopago'
                    ? 'Subtotal Lista / MP (ARS):'
                    : 'Subtotal Transferencia / Efectivo (ARS):'}
                </span>
                <strong>
                  {formatCurrencyArs(
                    formData.paymentMethod === 'mercadopago'
                      ? items.reduce((acc, it) => acc + Math.round(it.unitPriceArs * it.quantity * 1.235), 0)
                      : subtotalArs
                  )}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>
                  {formData.deliveryMethod === 'pickup'
                    ? 'Retiro en punto:'
                    : `Envío (${shippingQuote.zoneLabel}):`}
                </span>
                <strong style={{ color: effectiveShippingFee === 0 ? '#16A34A' : '#0F172A' }}>
                  {formData.deliveryMethod === 'pickup'
                    ? 'GRATIS'
                    : shippingQuote.isQuoteWhatsapp
                      ? 'Cotizar WhatsApp ($0)'
                      : effectiveShippingFee === 0
                        ? 'GRATIS'
                        : formatCurrencyArs(effectiveShippingFee)}
                </strong>
              </div>
              {volumeDiscountArs > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A' }}>
                  <span>Descuento {volPct}% OFF (+USD {volThresholdUsd} y {volMinItems}+ prod.):</span>
                  <strong>
                    -{' '}
                    {formatCurrencyArs(
                      formData.paymentMethod === 'mercadopago'
                        ? Math.round(
                            items.reduce((acc, it) => acc + Math.round(it.unitPriceArs * it.quantity * 1.235), 0) *
                              (volPct / 100)
                          )
                        : volumeDiscountArs
                    )}
                  </strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 900, paddingTop: '0.6rem', borderTop: '1px solid #E2E8F0' }}>
                <span>Total a Pagar:</span>
                {(() => {
                  const listSub = items.reduce((acc, it) => acc + Math.round(it.unitPriceArs * it.quantity * 1.235), 0);
                  const listDisc = qualifiesVolumeDiscount ? Math.round(listSub * (volPct / 100)) : 0;
                  const activeTotal =
                    formData.paymentMethod === 'mercadopago'
                      ? Math.max(0, listSub + effectiveShippingFee - listDisc)
                      : finalTotalArs;
                  return (
                    <div style={{ textAlign: 'right' }}>
                      <div>{formatCurrencyArs(activeTotal)} ARS</div>
                      <div style={{ fontSize: '0.78rem', color: '#0284C7', fontWeight: 700 }}>
                        ≈ USD {formatCurrencyUsd(activeTotal / (exchangeSettings.blueRate || 1700))} (Blue {formatCurrencyArs(exchangeSettings.blueRate)})
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', marginTop: '1.25rem', padding: '0.85rem' }}>
              {isSubmitting ? 'Procesando...' : 'Confirmar y Pagar'}
            </button>

            <div style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: '#64748B', fontSize: '0.74rem' }}>
              <ShieldCheck size={15} color="#16A34A" />
              <span>Pago seguro procesado por Mercado Pago</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
