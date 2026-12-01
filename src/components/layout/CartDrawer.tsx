import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { X, Trash2, ShoppingBag, ArrowRight, Truck, CheckCircle2 } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartDrawerOpen,
    closeCartDrawer,
    removeItem,
    updateQuantity,
    subtotalUsd,
    subtotalArs,
    shippingFeeArs,
    totalArs,
    totalUsd,
    isFreeShippingEligible,
    freeShippingProgress,
    amountRemainingForFreeShipping,
  } = useCart();
  const { settings } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();
  const navigate = useNavigate();

  if (!isCartDrawerOpen) return null;

  const handleGoToCheckout = () => {
    closeCartDrawer();
    navigate('/checkout');
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
      <div
        onClick={closeCartDrawer}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.55)',
          backdropFilter: 'blur(2px)',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '440px',
          height: '100%',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-8px 0 30px rgba(15, 23, 42, 0.18)',
          zIndex: 101,
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.1rem 1.35rem',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <ShoppingBag size={20} color="#0F172A" />
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#0F172A' }}>Tu Carrito</h2>
            <span
              style={{
                fontSize: '0.74rem',
                backgroundColor: '#F1F5F9',
                color: '#0F172A',
                padding: '0.15rem 0.5rem',
                borderRadius: '9999px',
                fontWeight: 700,
              }}
            >
              {items.length}
            </span>
          </div>

          <button onClick={closeCartDrawer} aria-label="Cerrar carrito" style={{ padding: '0.35rem', color: '#64748B' }}>
            <X size={20} />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div style={{ padding: '0.8rem 1.35rem', backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem' }}>
            {isFreeShippingEligible ? (
              <span style={{ color: '#16A34A', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <CheckCircle2 size={15} /> ¡Tenés ENVÍO GRATIS a todo el país!
              </span>
            ) : (
              <span style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Truck size={15} color="#0F172A" />
                Sumá <strong>{formatCurrencyArs(amountRemainingForFreeShipping)}</strong> para ENVÍO GRATIS
              </span>
            )}
            <span style={{ color: '#64748B' }}>{freeShippingProgress}%</span>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: '#E2E8F0', borderRadius: '9999px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${freeShippingProgress}%`,
                height: '100%',
                backgroundColor: isFreeShippingEligible ? '#16A34A' : '#0F172A',
                transition: 'width 0.35s ease',
              }}
            />
          </div>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.35rem' }}>
          {items.length === 0 ? (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#64748B', gap: '0.9rem' }}>
              <ShoppingBag size={44} strokeWidth={1.5} color="#CBD5E1" />
              <p style={{ fontSize: '0.92rem' }}>Tu carrito está vacío.</p>
              <button onClick={closeCartDrawer} className="btn btn-secondary" style={{ fontSize: '0.84rem' }}>
                Explorar Catálogo
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: '0.85rem',
                    padding: '0.75rem',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    style={{ width: '64px', height: '64px', objectFit: 'contain', borderRadius: '6px', backgroundColor: '#F8FAFC', padding: '0.2rem' }}
                  />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h3 style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.3 }}>
                          {item.productName}
                        </h3>
                        <button onClick={() => removeItem(item.id)} aria-label="Eliminar" style={{ color: '#EF4444', padding: '0.15rem', marginLeft: '0.4rem' }}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.2rem' }}>
                        {item.variantTitle} {item.condition ? `· ${item.condition}` : ''}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0F172A' }}>
                          {formatCurrencyUsd(item.priceUsd)}
                        </div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284C7' }}>
                          {formatCurrencyArs(item.unitPriceArs)} ARS
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={{ padding: '0.2rem 0.55rem', color: '#0F172A', fontWeight: 700 }}>
                          -
                        </button>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, padding: '0 0.4rem' }}>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          style={{ padding: '0.2rem 0.55rem', color: item.quantity >= item.maxStock ? '#CBD5E1' : '#0F172A', fontWeight: 700 }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: '1.15rem 1.35rem', backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#475569' }}>
              <span>Subtotal USD</span>
              <strong style={{ color: '#0F172A' }}>{formatCurrencyUsd(subtotalUsd)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#475569' }}>
              <span>Subtotal ARS (Dólar Blue)</span>
              <strong style={{ color: '#0F172A' }}>{formatCurrencyArs(subtotalArs)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#475569' }}>
              <span>Envío</span>
              {isFreeShippingEligible ? (
                <strong style={{ color: '#16A34A' }}>GRATIS</strong>
              ) : (
                <strong style={{ color: '#0F172A' }}>{formatCurrencyArs(shippingFeeArs)}</strong>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.08rem', fontWeight: 900, color: '#0F172A', paddingTop: '0.5rem', borderTop: '1px solid #E2E8F0' }}>
              <span>Total</span>
              <div style={{ textAlign: 'right' }}>
                <div>USD {formatCurrencyUsd(totalUsd)}</div>
                <div style={{ fontSize: '0.82rem', color: '#0284C7', fontWeight: 800 }}>
                  ≈ {formatCurrencyArs(totalArs)} ARS (Blue {formatCurrencyArs(exchangeSettings.blueRate)})
                </div>
              </div>
            </div>

            <button onClick={handleGoToCheckout} className="btn btn-primary" style={{ width: '100%', marginTop: '0.4rem', padding: '0.82rem' }}>
              <span>Iniciar Compra</span>
              <ArrowRight size={17} />
            </button>
            <p style={{ fontSize: '0.72rem', color: '#16A34A', textAlign: 'center', fontWeight: 600 }}>
              {settings.transferDiscountPercent}% OFF adicional pagando por Transferencia Bancaria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
