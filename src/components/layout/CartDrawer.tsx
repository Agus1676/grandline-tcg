import React, { useEffect, useRef } from 'react';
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
    totalItemsCount,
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
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isCartDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isCartDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isCartDrawerOpen]);

  // Fallback para navegadores sin `closedby="any"` (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) closeCartDrawer();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [closeCartDrawer]);

  const handleGoToCheckout = () => {
    closeCartDrawer();
    navigate('/checkout');
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      onClose={closeCartDrawer}
      {...({ closedby: 'any' } as any)}
      className="st-cart-dialog"
    >
      <div className="st-cart-panel">
        {/* Header */}
        <div className="st-cart-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <ShoppingBag size={20} color="#111827" aria-hidden="true" />
            <h1 id="cart-drawer-title" style={{ fontSize: '1.06rem', fontWeight: 800, color: '#111827' }}>
              Tu Carrito
            </h1>
            <span className="st-cart-count tabular-nums">{items.length}</span>
          </div>

          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Cerrar carrito"
            className="st-cart-close"
            autoFocus
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="st-cart-shipping">
          <div className="st-cart-shipping-row">
            {isFreeShippingEligible ? (
              <span style={{ color: '#16A34A', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <CheckCircle2 size={15} aria-hidden="true" /> ¡Tenés ENVÍO GRATIS en CABA!
              </span>
            ) : (
              <span style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Truck size={15} color="#111827" aria-hidden="true" />
                Sumá <strong className="tabular-nums">{formatCurrencyArs(amountRemainingForFreeShipping)}</strong> para envío gratis en CABA
              </span>
            )}
            <span className="tabular-nums" style={{ color: '#64748B' }}>{freeShippingProgress}%</span>
          </div>
          <div className="st-cart-progress-track">
            <div
              className="st-cart-progress-fill"
              style={{
                width: `${freeShippingProgress}%`,
                backgroundColor: isFreeShippingEligible ? '#16A34A' : '#EA580C',
              }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="st-cart-items">
          {items.length === 0 ? (
            <div className="st-cart-empty">
              <ShoppingBag size={44} strokeWidth={1.5} color="#CBD5E1" aria-hidden="true" />
              <p>Tu carrito está vacío.</p>
              <button type="button" onClick={closeCartDrawer} className="btn btn-secondary" style={{ fontSize: '0.84rem' }}>
                Explorar Catálogo
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {items.map((item) => (
                <div key={item.id} className="st-cart-item">
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    decoding="async"
                    className="st-cart-item-img"
                  />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h2 style={{ fontSize: '0.84rem', fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>
                          {item.productName}
                        </h2>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Eliminar ${item.productName} del carrito`}
                          style={{ color: '#EF4444', padding: '0.2rem', marginLeft: '0.4rem' }}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.18rem' }}>
                        {item.variantTitle} {item.condition ? `· ${item.condition}` : ''}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                      <div className="tabular-nums">
                        <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#DC2626' }}>
                          USD {formatCurrencyUsd(item.priceUsd * item.quantity)}
                        </div>
                        <div style={{ fontSize: '0.73rem', fontWeight: 700, color: '#0F172A' }}>
                          {formatCurrencyArs(item.unitPriceArs * item.quantity)} Transf./Ef.
                        </div>
                        <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#64748B' }}>
                          Lista MP (+23.5%): {formatCurrencyArs(Math.round(item.unitPriceArs * item.quantity * 1.235))}
                        </div>
                      </div>

                      <div className="st-cart-qty">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label={`Disminuir cantidad de ${item.productName}`}
                        >
                          -
                        </button>
                        <span className="tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          aria-label={`Aumentar cantidad de ${item.productName}`}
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
          <div className="st-cart-footer tabular-nums">
            <div className="st-cart-line">
              <span>Subtotal USD</span>
              <strong>{formatCurrencyUsd(subtotalUsd)}</strong>
            </div>
            <div className="st-cart-line">
              <span>Subtotal Transferencia / Efectivo</span>
              <strong>{formatCurrencyArs(subtotalArs)}</strong>
            </div>
            <div className="st-cart-line">
              <span>Subtotal Lista / MP (3 cuotas s/i)</span>
              <strong>{formatCurrencyArs(Math.round(subtotalArs * 1.235))}</strong>
            </div>
            <div className="st-cart-line">
              <span>Envío</span>
              <strong style={{ color: isFreeShippingEligible ? '#16A34A' : '#111827' }}>
                {isFreeShippingEligible ? 'GRATIS' : formatCurrencyArs(shippingFeeArs)}
              </strong>
            </div>

            <div className="st-cart-total">
              <span>Total</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#DC2626' }}>USD {formatCurrencyUsd(totalUsd)}</div>
                <div style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 700 }}>
                  ≈ {formatCurrencyArs(totalArs)} ARS (Blue {formatCurrencyArs(exchangeSettings.blueRate)})
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoToCheckout}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.4rem', padding: '0.82rem', background: 'linear-gradient(90deg, #F59E0B, #EA580C)' }}
            >
              <span>Iniciar Compra</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p style={{ fontSize: '0.72rem', color: '#16A34A', textAlign: 'center', fontWeight: 700 }}>
              {(() => {
                const minUsd = Math.max(300, settings.volumeDiscountThresholdUsd || 300);
                const minItems = Math.max(2, settings.volumeDiscountMinItems || 2);
                const pct = settings.volumeDiscountPercent || 5;
                return subtotalUsd >= minUsd && totalItemsCount >= minItems
                  ? `🔥 ¡Calificás al ${pct}% OFF (+USD $${minUsd} y ${minItems}+ productos)!`
                  : `Llevando desde USD $${minUsd} y ${minItems} productos o más tenés ${pct}% OFF automático.`;
              })()}
            </p>
          </div>
        )}
      </div>

      <style>{`
        .st-cart-dialog {
          border: none;
          padding: 0;
          margin: 0 0 0 auto;
          width: 100%;
          max-width: 440px;
          height: 100dvh;
          max-height: 100dvh;
          background: #FFFFFF;
          box-shadow: -8px 0 30px rgba(15, 23, 42, 0.22);
        }
        .st-cart-dialog:not([open]) {
          display: none;
        }
        .st-cart-panel {
          display: flex;
          flex-direction: column;
          height: 100%;
          width: 100%;
        }
        .st-cart-header {
          flex-shrink: 0;
          padding: 1.05rem 1.3rem;
          border-bottom: 1px solid #E2E8F0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .st-cart-count {
          font-size: 0.74rem;
          background: #F1F5F9;
          color: #111827;
          padding: 0.15rem 0.5rem;
          border-radius: 9999px;
          font-weight: 700;
        }
        .st-cart-close {
          padding: 0.35rem;
          color: #64748B;
          border-radius: 6px;
        }
        .st-cart-close:hover {
          background: #F1F5F9;
          color: #111827;
        }
        .st-cart-shipping {
          flex-shrink: 0;
          padding: 0.8rem 1.3rem;
          background: #F8FAFC;
          border-bottom: 1px solid #E2E8F0;
        }
        .st-cart-shipping-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.78rem;
          font-weight: 600;
          margin-bottom: 0.4rem;
        }
        .st-cart-progress-track {
          width: 100%;
          height: 6px;
          background: #E2E8F0;
          border-radius: 9999px;
          overflow: hidden;
        }
        .st-cart-progress-fill {
          height: 100%;
          transition: width 0.3s ease;
        }
        .st-cart-items {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding: 1rem 1.3rem;
        }
        .st-cart-empty {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          color: #64748B;
          gap: 0.9rem;
        }
        .st-cart-item {
          display: flex;
          gap: 0.85rem;
          padding: 0.75rem;
          background: #FFFFFF;
          border-radius: 10px;
          border: 1px solid #E2E8F0;
        }
        .st-cart-item-img {
          width: 64px;
          height: 64px;
          object-fit: contain;
          border-radius: 6px;
          background: #F8FAFC;
          padding: 0.2rem;
          flex-shrink: 0;
        }
        .st-cart-qty {
          display: flex;
          align-items: center;
          background: #F8FAFC;
          border-radius: 6px;
          border: 1px solid #E2E8F0;
        }
        .st-cart-qty button {
          padding: 0.22rem 0.6rem;
          color: #111827;
          font-weight: 700;
        }
        .st-cart-qty button:disabled {
          color: #CBD5E1;
          cursor: not-allowed;
        }
        .st-cart-qty span {
          font-size: 0.8rem;
          font-weight: 700;
          padding: 0 0.4rem;
        }
        .st-cart-footer {
          flex-shrink: 0;
          padding: 1.1rem 1.3rem;
          background: #F8FAFC;
          border-top: 1px solid #E2E8F0;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .st-cart-line {
          display: flex;
          justify-content: space-between;
          font-size: 0.84rem;
          color: #475569;
        }
        .st-cart-line strong {
          color: #111827;
        }
        .st-cart-total {
          display: flex;
          justify-content: space-between;
          font-size: 1.06rem;
          font-weight: 900;
          color: #111827;
          padding-top: 0.5rem;
          border-top: 1px solid #E2E8F0;
        }
      `}</style>
    </dialog>
  );
};
