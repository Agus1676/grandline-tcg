import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import {
  ShoppingBag,
  Check,
  MessageCircle,
  Truck,
  ShieldCheck,
  ArrowLeft,
  CreditCard,
  Flame,
  HelpCircle,
  MapPin,
} from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd, getWhatsAppLink } from '../../lib/utils';
import { quoteShipping, quoteShippingByZone } from '../../lib/shipping';
import { ConditionGuideModal } from '../../components/storefront/ConditionGuideModal';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, settings } = useStore();
  const { addItem } = useCart();
  const { usdToArs, settings: exchangeSettings } = useExchangeRate();

  const product = products.find((p) => p.slug === slug);
  const [selectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [zipInput, setZipInput] = useState('');
  const [zipQuote, setZipQuote] = useState<{ zone: string; costArs: number; isQuoteWhatsapp?: boolean; note: string } | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showConditionGuide, setShowConditionGuide] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setActiveImageIndex(0);
    setAdded(false);
  }, [slug]);

  if (!product) {
    return (
      <div className="container" style={{ padding: '5rem 1rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '0.75rem' }}>Producto no encontrado</h2>
        <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>La carta o caja que buscás no está disponible.</p>
        <Link to="/catalogo" className="btn btn-primary">
          <ArrowLeft size={17} />
          <span>Volver al Catálogo</span>
        </Link>
      </div>
    );
  }

  const rawVariant = product.variants[selectedVariantIndex] || {
    id: `var-${product.id}`,
    productId: product.id,
    sku: `GL-${product.id}`,
    title: 'Edición Estándar',
    priceUsd: product.priceUsd,
    stock: product.stock,
  };
  const activeVariant =
    product.variants.length <= 1
      ? { ...rawVariant, priceUsd: product.priceUsd, compareAtPriceUsd: product.compareAtPriceUsd, stock: product.stock }
      : rawVariant;

  const priceArs = usdToArs(activeVariant.priceUsd);
  const totalSelectionArs = priceArs * quantity;
  const listPriceArs = Math.round(priceArs * 1.235);
  const quota3Ars = Math.round(listPriceArs / 3);

  const handleQuoteShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = zipInput.replace(/\D/g, '');
    const cp = parseInt(digits, 10);
    if (!digits || digits.length < 4 || Number.isNaN(cp)) {
      setZipQuote({ zone: 'error', costArs: -1, note: 'Ingresá un código postal válido de 4 dígitos (ej: 1425, 1640, 1878).' });
      return;
    }
    const q = quoteShipping(digits, '', totalSelectionArs, settings);
    setZipQuote({
      zone: q.zoneLabel,
      costArs: q.costArs,
      isQuoteWhatsapp: q.isQuoteWhatsapp,
      note: q.note,
    });
  };

  const handleAddToCart = () => {
    addItem(product, activeVariant, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const whatsappInquiryUrl = getWhatsAppLink(
    settings.supportPhoneRaw,
    `¡Hola Grand Line TCG! Quería consultar por: ${product.name} (${formatCurrencyUsd(activeVariant.priceUsd)} USD).`
  );

  return (
    <div style={{ padding: '2rem 0 4.5rem', backgroundColor: '#FFFFFF' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', color: '#64748B', marginBottom: '1.75rem' }}>
          <Link to="/">Inicio</Link>
          <span>/</span>
          <Link to="/catalogo">Catálogo</Link>
          <span>/</span>
          <span style={{ color: '#0F172A', fontWeight: 600 }}>{product.name}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.75rem', alignItems: 'start' }}>
          {/* Gallery */}
          <div>
            <div style={{ borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', padding: '1.5rem', position: 'relative' }}>
              <img
                src={product.images[activeImageIndex]?.url || product.images[0]?.url}
                alt={product.name}
                style={{ width: '100%', aspectRatio: '1/1', objectFit: 'contain', maxHeight: '460px' }}
              />
            </div>

            {product.images.length > 1 && (
              <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.85rem' }}>
                {product.images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImageIndex(i)}
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '8px',
                      border: activeImageIndex === i ? '2px solid #0F172A' : '1px solid #E2E8F0',
                      backgroundColor: '#F8FAFC',
                      padding: '0.25rem',
                    }}
                  >
                    <img src={img.url} alt={img.altText} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#DC2626', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
              {product.expansion} {product.cardNumber ? `· #${product.cardNumber}` : ''}
            </div>

            <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0F172A', lineHeight: 1.2, marginBottom: '0.75rem' }}>
              {product.name}
            </h1>

            <p style={{ fontSize: '0.96rem', color: '#475569', lineHeight: 1.55, marginBottom: '1.25rem' }}>
              {product.tagline}
            </p>

            {/* Price Card: Principal USD + Abajo conversión ARS al Dólar Blue */}
            <div style={{ padding: '1.25rem', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.65rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '2.15rem', fontWeight: 900, color: '#0F172A', fontFamily: 'var(--font-display)' }}>
                  USD {formatCurrencyUsd(activeVariant.priceUsd)}
                </span>
                {activeVariant.compareAtPriceUsd && activeVariant.compareAtPriceUsd > activeVariant.priceUsd && (
                  <>
                    <span style={{ fontSize: '1rem', color: '#94A3B8', textDecoration: 'line-through' }}>
                      USD {formatCurrencyUsd(activeVariant.compareAtPriceUsd)}
                    </span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 800, backgroundColor: '#FEE2E2', color: '#DC2626', padding: '0.18rem 0.55rem', borderRadius: '9999px' }}>
                      -{Math.round(((activeVariant.compareAtPriceUsd - activeVariant.priceUsd) / activeVariant.compareAtPriceUsd) * 100)}% OFF
                    </span>
                  </>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0284C7' }}>
                  ≈ {formatCurrencyArs(priceArs)} ARS
                </span>
                <span style={{ fontSize: '0.74rem', backgroundColor: '#E0F2FE', color: '#0369A1', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px' }}>
                  Dólar Blue: {formatCurrencyArs(exchangeSettings.blueRate)}
                </span>
              </div>

              <div style={{ marginTop: '0.75rem', padding: '0.65rem 0.75rem', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E3A8A', borderRadius: '8px', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CreditCard size={15} color="#0284C7" />
                  <span>3 cuotas sin interés con Mercado Pago:</span>
                </div>
                <div>
                  <strong>3 cuotas sin interés</strong> de {formatCurrencyArs(quota3Ars)}{' '}
                  <span style={{ color: '#475569', fontSize: '0.75rem' }}>
                    (Precio de lista / MP: {formatCurrencyArs(listPriceArs)} ARS · Transferencia/Efectivo: {formatCurrencyArs(priceArs)} ARS)
                  </span>
                </div>
              </div>

              {priceArs >= (settings.freeShippingThresholdArs || 200000) && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#16A34A', fontSize: '0.84rem', fontWeight: 700, marginTop: '0.75rem' }}>
                  <Truck size={16} />
                  <span>¡Este producto incluye ENVÍO GRATIS en CABA!</span>
                </div>
              )}
            </div>

            {/* Meta Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.35rem', fontSize: '0.8rem' }}>
              <span style={{ padding: '0.35rem 0.7rem', background: '#F1F5F9', borderRadius: '6px' }}>
                <strong>Idioma:</strong> {product.language}
              </span>
              <span style={{ padding: '0.35rem 0.7rem', background: '#F1F5F9', borderRadius: '6px' }}>
                <strong>Condición:</strong> {product.condition}
              </span>
              {product.tcgCategory === 'singles' && !/^Graded PSA/i.test(product.condition || '') && (
                <button
                  type="button"
                  onClick={() => setShowConditionGuide(true)}
                  style={{
                    padding: '0.35rem 0.7rem',
                    background: '#FFF7ED',
                    color: '#C2410C',
                    border: '1px solid #FED7AA',
                    borderRadius: '6px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    cursor: 'pointer',
                  }}
                >
                  <HelpCircle size={13} />
                  <span>¿Qué significa este estado?</span>
                </button>
              )}
              <span
                style={{
                  padding: '0.35rem 0.7rem',
                  background: activeVariant.stock === 1 ? '#FEF2F2' : '#F1F5F9',
                  border: activeVariant.stock === 1 ? '1px solid #FECACA' : '1px solid transparent',
                  borderRadius: '6px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <strong>Stock:</strong>{' '}
                {activeVariant.stock === 1 ? (
                  <span style={{ color: '#DC2626', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Flame size={14} strokeWidth={2.4} />
                    ¡Último disponible! (1 u.)
                  </span>
                ) : (
                  <span style={{ color: activeVariant.stock > 0 ? '#16A34A' : '#DC2626', fontWeight: 700 }}>
                    {activeVariant.stock > 0 ? `${activeVariant.stock} disponibles` : 'Agotado'}
                  </span>
                )}
              </span>
            </div>

            {activeVariant.stock === 1 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.7rem 0.9rem',
                  background: 'linear-gradient(90deg, #FEF2F2 0%, #FFF7ED 100%)',
                  border: '1px solid #FDBA74',
                  borderRadius: '10px',
                  color: '#9A3412',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  marginBottom: '1rem',
                }}
              >
                <Flame size={18} color="#DC2626" style={{ flexShrink: 0 }} />
                <span>
                  <strong style={{ color: '#DC2626' }}>¡Última unidad disponible!</strong> Aprovechá ahora antes de que se agote.
                </span>
              </div>
            )}

            {/* Quantity & Add */}
            <div style={{ display: 'flex', gap: '0.85rem', marginBottom: '0.9rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: '8px', background: '#FFFFFF' }}>
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{ padding: '0.6rem 0.9rem', fontWeight: 700 }}>-</button>
                <span style={{ padding: '0 0.75rem', fontWeight: 700 }}>{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(activeVariant.stock, quantity + 1))}
                  disabled={quantity >= activeVariant.stock}
                  style={{ padding: '0.6rem 0.9rem', fontWeight: 700 }}
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={activeVariant.stock <= 0}
                className="btn"
                style={{
                  flex: 1,
                  background: added
                    ? '#16A34A'
                    : activeVariant.stock <= 0
                      ? '#E5E7EB'
                      : 'linear-gradient(135deg, #FF6B00 0%, #FF8C00 100%)',
                  color: activeVariant.stock <= 0 ? '#9CA3AF' : '#FFFFFF',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  letterSpacing: '0.03em',
                  textTransform: 'uppercase',
                  boxShadow: added
                    ? '0 4px 14px rgba(22, 163, 74, 0.35)'
                    : activeVariant.stock <= 0
                      ? 'none'
                      : '0 4px 14px rgba(255, 107, 0, 0.38)',
                }}
              >
                {added ? <><Check size={18} /> Agregado</> : <><ShoppingBag size={18} /> Agregar al carrito</>}
              </button>
            </div>

            <a href={whatsappInquiryUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp" style={{ width: '100%', marginBottom: '1rem' }}>
              <MessageCircle size={18} />
              <span>Consultar por WhatsApp</span>
            </a>

            {/* Cotizador de Envío por Código Postal (idéntico a Suplementos Top) */}
            <form onSubmit={handleQuoteShipping} style={{ padding: '1rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.6rem' }}>
                <Truck size={16} color="#DC2626" />
                <span>Calculá el costo y tiempo de envío a tu código postal</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={zipInput}
                  onChange={(e) => setZipInput(e.target.value)}
                  placeholder="Tu Código Postal (ej: 1425, 1640, 1900)"
                  style={{ flex: 1, padding: '0.55rem 0.75rem', borderRadius: '7px', border: '1px solid #CBD5E1', fontSize: '0.84rem', backgroundColor: '#FFFFFF', color: '#0F172A' }}
                />
                <button
                  type="submit"
                  className="btn btn-secondary"
                  style={{ padding: '0.55rem 0.95rem', fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase' }}
                >
                  Calcular
                </button>
              </div>

              {zipQuote && (
                <div style={{ marginTop: '0.65rem' }}>
                  {zipQuote.costArs < 0 ? (
                    <div style={{ fontSize: '0.8rem', color: '#DC2626', fontWeight: 600 }}>{zipQuote.note}</div>
                  ) : (
                    <div style={{ padding: '0.65rem 0.85rem', borderRadius: '8px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Truck size={16} color="#059669" />
                        <div>
                          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#065F46' }}>
                            CP {zipInput.trim()} — {zipQuote.zone}
                          </div>
                          <div style={{ fontSize: '0.73rem', color: '#047857' }}>{zipQuote.note}</div>
                        </div>
                      </div>
                      {zipQuote.isQuoteWhatsapp ? (
                        <a
                          href={getWhatsAppLink(
                            settings.supportPhoneRaw,
                            `¡Hola Grand Line TCG! Quería cotizar el envío al CP ${zipInput} para: ${product.name}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ padding: '0.35rem 0.7rem', borderRadius: '6px', backgroundColor: '#16A34A', color: '#FFFFFF', fontWeight: 700, fontSize: '0.75rem' }}
                        >
                          Cotizar por WhatsApp
                        </a>
                      ) : (
                        <strong style={{ fontSize: '0.88rem', color: zipQuote.costArs === 0 ? '#059669' : '#0F172A' }}>
                          {zipQuote.costArs === 0 ? '¡GRATIS!' : formatCurrencyArs(zipQuote.costArs)}
                        </strong>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Lista completa de zonas y tarifas AMBA + Interior (siempre visible) */}
              <div style={{ marginTop: '0.75rem', borderTop: '1px solid #E2E8F0', paddingTop: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <MapPin size={14} color="#DC2626" style={{ flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>Retiro sin cargo en Recoleta</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{settings.pickupAddress}</div>
                    </div>
                  </div>
                  <strong style={{ color: '#16A34A', whiteSpace: 'nowrap' }}>¡GRATIS!</strong>
                </div>

                {(['caba', 'gba1', 'gba2', 'gba3'] as const).map((zId) => {
                  const z = quoteShippingByZone(zId, totalSelectionArs, settings);
                  return (
                    <div key={zId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.78rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Truck size={14} color="#DC2626" style={{ flexShrink: 0 }} />
                        <div>
                          <div style={{ fontWeight: 700, color: '#0F172A' }}>{z.zoneLabel}</div>
                          <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{z.partidosHint}</div>
                        </div>
                      </div>
                      <strong style={{ color: z.costArs === 0 ? '#16A34A' : '#0F172A', whiteSpace: 'nowrap' }}>
                        {z.costArs === 0 ? '¡GRATIS!' : formatCurrencyArs(z.costArs)}
                      </strong>
                    </div>
                  );
                })}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Truck size={14} color="#DC2626" style={{ flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>Resto del País (Interior de Argentina)</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Cotizamos el envío oficial por Correo según tu localidad</div>
                    </div>
                  </div>
                  <a
                    href={getWhatsAppLink(
                      settings.supportPhoneRaw,
                      `¡Hola Grand Line TCG! Quería cotizar envío al interior para: ${product.name}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '6px',
                      backgroundColor: '#16A34A',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Cotizar por WhatsApp
                  </a>
                </div>
              </div>
            </form>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem', color: '#475569' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                <ShieldCheck size={18} color="#0F172A" />
                <span>100% Original Garantizado</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                <CreditCard size={18} color="#0284C7" />
                <span>Cuotas con Mercado Pago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Description & Specs */}
        <div style={{ marginTop: '3.5rem', paddingTop: '2.5rem', borderTop: '1px solid #E2E8F0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Descripción del Producto</h2>
            <p style={{ color: '#334155', lineHeight: 1.7, marginBottom: '1.25rem' }}>{product.description}</p>
            {product.features && (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {product.features.map((f, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#334155', fontSize: '0.9rem' }}>
                    <Check size={16} color="#16A34A" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {product.specs && (
            <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', alignSelf: 'start' }}>
              <div style={{ padding: '0.75rem 1rem', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontWeight: 700 }}>
                Ficha Técnica
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <tbody>
                  {Object.entries(product.specs).map(([k, v], i) => (
                    <tr key={k} style={{ borderBottom: i < Object.entries(product.specs!).length - 1 ? '1px solid #E2E8F0' : 'none' }}>
                      <td style={{ padding: '0.65rem 1rem', color: '#64748B', fontWeight: 600, width: '40%' }}>{k}</td>
                      <td style={{ padding: '0.65rem 1rem', color: '#0F172A' }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <ConditionGuideModal
        open={showConditionGuide}
        onClose={() => setShowConditionGuide(false)}
        activeCondition={product.condition}
      />
    </div>
  );
};
