import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { ShoppingCart, Check, Flame } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';
import { getShortConditionBadge } from './ConditionGuideContent';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addItem } = useCart();
  const { usdToArs } = useExchangeRate();
  const [added, setAdded] = useState(false);

  const defaultVariant = product.variants[0] || {
    id: `var-${product.id}`,
    productId: product.id,
    sku: `GL-${product.id}`,
    title: 'Edición Estándar',
    priceUsd: product.priceUsd,
    stock: product.stock,
  };

  const isSingleVariant = product.variants.length <= 1;
  const priceUsd = isSingleVariant ? product.priceUsd : defaultVariant.priceUsd;
  const compareUsd = (isSingleVariant ? product.compareAtPriceUsd : defaultVariant.compareAtPriceUsd) || product.compareAtPriceUsd || 0;
  const discountPercent =
    compareUsd > priceUsd ? Math.round(((compareUsd - priceUsd) / compareUsd) * 100) : 0;

  const priceArs = usdToArs(priceUsd);
  const currentStock = isSingleVariant ? product.stock : (defaultVariant.stock ?? product.stock);
  const isOutOfStock = currentStock <= 0;
  const isLastStock = currentStock === 1;
  const isPsaGraded = /^Graded PSA/i.test(product.condition || '');
  const psaGradeNum = isPsaGraded ? (product.condition || '').replace(/^Graded PSA\s*/i, '').trim() : '';
  const conditionBadge =
    !isPsaGraded && product.tcgCategory === 'singles'
      ? getShortConditionBadge(product.condition)
      : null;

  const gameLabel =
    product.game === 'pokemon'
      ? 'POKÉMON'
      : product.game === 'onepiece'
      ? 'ONE PIECE'
      : 'ACCESORIOS';

  const topBadge = product.isBestSeller
    ? { label: 'MÁS VENDIDO', cls: 'st-badge-bestseller' }
    : product.isPreorder
    ? { label: 'PREVENTA', cls: 'st-badge-preorder' }
    : { label: 'NUEVO', cls: 'st-badge-new' };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem(product, defaultVariant, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="st-card">
      <Link to={`/producto/${product.slug}`} className="st-card-link">
        <div className="st-card-media">
          <span className={`st-badge-top ${topBadge.cls}`}>
            {topBadge.label}
          </span>

          {discountPercent > 0 && (
            <span className="st-badge-off">
              -{discountPercent}%<small>OFF</small>
            </span>
          )}

          {isPsaGraded && (
            <span
              className="st-badge-psa"
              style={discountPercent > 0 ? { top: '56px' } : undefined}
              title={`Carta certificada ${product.condition}`}
              aria-label={`Certificación PSA ${psaGradeNum}`}
            >
              <span className="st-badge-psa-brand">PSA</span>
              {psaGradeNum && <span className="st-badge-psa-grade">{psaGradeNum}</span>}
            </span>
          )}

          {isLastStock && (
            <span className="st-badge-last-stock">
              <Flame size={12} strokeWidth={2.5} aria-hidden="true" />
              <span>¡ÚLTIMO EN STOCK!</span>
            </span>
          )}

          <img
            src={product.images[0]?.url}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="st-card-img"
          />
        </div>

        <div className="st-card-body">
          <div
            className="st-card-game"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}
          >
            <span>{gameLabel}</span>
            {conditionBadge && (
              <span
                style={{
                  padding: '0.1rem 0.42rem',
                  borderRadius: '5px',
                  fontSize: '0.67rem',
                  fontWeight: 900,
                  letterSpacing: '0.03em',
                  backgroundColor: conditionBadge.bg,
                  color: conditionBadge.color,
                  border: `1px solid ${conditionBadge.border}`,
                  whiteSpace: 'nowrap',
                }}
                title={`Estado de conservación: ${product.condition}`}
              >
                ESTADO: {conditionBadge.code}
              </span>
            )}
          </div>
          <h3 className="st-card-title">{product.name}</h3>

          <div className="st-card-prices tabular-nums">
            {compareUsd > priceUsd && (
              <div className="st-price-old">USD {formatCurrencyUsd(compareUsd)}</div>
            )}
            <div className="st-price-row">
              <span className="st-price-usd">USD {formatCurrencyUsd(priceUsd)}</span>
              <span className="st-price-ars">({formatCurrencyArs(priceArs)} pesos)</span>
            </div>
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isOutOfStock}
        className={`st-card-btn ${added ? 'added' : ''}`}
      >
        {isOutOfStock ? (
          'Sin stock'
        ) : added ? (
          <>
            <Check size={18} strokeWidth={2.4} aria-hidden="true" />
            <span>Agregado</span>
          </>
        ) : (
          <>
            <ShoppingCart size={18} strokeWidth={2.2} aria-hidden="true" />
            <span>Agregar al carrito</span>
          </>
        )}
      </button>

      <style>{`
        .st-card {
          background: #FFFFFF;
          border: 1px solid #E5E7EB;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          height: 100%;
          min-width: 0;
          overflow: hidden;
          padding: 0.85rem;
          box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .st-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 32px -8px rgba(15, 23, 42, 0.16), 0 4px 10px rgba(15, 23, 42, 0.06);
          border-color: #D1D5DB;
        }
        .st-card-link {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .st-card-media {
          position: relative;
          aspect-ratio: 1 / 1;
          background: #FAFAFA;
          border-radius: 12px;
          border: 1px solid #F3F4F6;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.85rem;
          overflow: hidden;
          margin-bottom: 0.75rem;
        }
        .st-card-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform 0.25s ease;
        }
        .st-card:hover .st-card-img {
          transform: scale(1.04);
        }
        .st-badge-top {
          position: absolute;
          top: 6px;
          left: 6px;
          font-size: 0.64rem;
          font-weight: 900;
          padding: 0.22rem 0.6rem;
          border-radius: 9999px;
          z-index: 2;
          letter-spacing: 0.04em;
        }
        .st-badge-new {
          background: #FACC15;
          color: #111827;
          box-shadow: 0 2px 8px rgba(250, 204, 21, 0.45);
        }
        .st-badge-bestseller {
          background: linear-gradient(90deg, #FF9800 0%, #FF3D00 100%);
          color: #FFFFFF;
          box-shadow: 0 2px 10px rgba(255, 61, 0, 0.45);
        }
        .st-badge-preorder {
          background: #0F172A;
          color: #38BDF8;
          border: 1px solid #38BDF8;
        }
        .st-badge-off {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #B41E27;
          color: #F6E7C8;
          border: 1px solid #F5B02E;
          font-size: 0.74rem;
          font-weight: 900;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          line-height: 1;
          z-index: 2;
          box-shadow: 0 4px 12px rgba(180, 30, 39, 0.4);
        }
        .st-badge-off small {
          font-size: 0.54rem;
          font-weight: 800;
        }
        .st-badge-psa {
          position: absolute;
          top: 6px;
          right: 6px;
          display: inline-flex;
          align-items: center;
          background: #FFFFFF;
          border: 2px solid #D91E2A;
          border-radius: 6px;
          overflow: hidden;
          z-index: 2;
          box-shadow: 0 3px 10px rgba(15, 23, 42, 0.22);
          line-height: 1;
        }
        .st-badge-psa-brand {
          background: #D91E2A;
          color: #FFFFFF;
          font-size: 0.68rem;
          font-weight: 900;
          letter-spacing: 0.06em;
          padding: 0.24rem 0.4rem;
          font-family: var(--font-display, sans-serif);
        }
        .st-badge-psa-grade {
          color: #0F172A;
          font-size: 0.72rem;
          font-weight: 900;
          padding: 0.24rem 0.38rem;
          background: #FFFFFF;
        }
        .st-badge-last-stock {
          position: absolute;
          bottom: 6px;
          left: 6px;
          display: inline-flex;
          align-items: center;
          gap: 0.28rem;
          background: linear-gradient(90deg, #DC2626 0%, #EA580C 100%);
          color: #FFFFFF;
          font-size: 0.62rem;
          font-weight: 900;
          letter-spacing: 0.04em;
          padding: 0.24rem 0.6rem;
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.35);
          box-shadow: 0 3px 10px rgba(220, 38, 38, 0.48);
          z-index: 2;
          animation: glLastStockPulse 2.2s ease-in-out infinite;
        }
        @keyframes glLastStockPulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 3px 10px rgba(220, 38, 38, 0.45);
          }
          50% {
            transform: scale(1.03);
            box-shadow: 0 4px 14px rgba(234, 88, 12, 0.68);
          }
        }
        .st-card-body {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .st-card-game {
          font-size: 0.68rem;
          font-weight: 800;
          color: #4B5563;
          letter-spacing: 0.05em;
          margin-bottom: 0.2rem;
        }
        .st-card-title {
          font-size: 0.9rem;
          font-weight: 800;
          color: #0F172A;
          line-height: 1.32;
          margin-bottom: 1.25rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 2.38rem;
        }
        .st-card-prices {
          margin-top: auto;
          padding-top: 0.3rem;
          margin-bottom: 0.9rem;
        }
        .st-price-old {
          font-size: 0.78rem;
          color: #9CA3AF;
          text-decoration: line-through;
          line-height: 1.2;
          font-weight: 600;
        }
        .st-price-row {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 0.35rem;
        }
        .st-price-usd {
          font-family: var(--font-display);
          font-size: 1.18rem;
          font-weight: 900;
          color: #B41E27;
          letter-spacing: -0.02em;
        }
        .st-price-ars {
          font-size: 0.84rem;
          font-weight: 700;
          color: #374151;
        }
        .st-card-btn {
          width: 100%;
          padding: 0.72rem 0.6rem;
          border-radius: 10px;
          background: linear-gradient(135deg, #FF6B00 0%, #FF8C00 100%);
          color: #FFFFFF;
          font-family: var(--font-display);
          font-size: clamp(0.7rem, 2.05vw, 0.8rem);
          font-weight: 800;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          border: none;
          box-shadow: 0 4px 14px rgba(255, 107, 0, 0.38);
          transition: transform 0.15s, box-shadow 0.15s, filter 0.15s;
        }
        .st-card-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #F95700 0%, #FF7700 100%);
          box-shadow: 0 6px 20px rgba(255, 107, 0, 0.5);
          transform: translateY(-1px);
        }
        .st-card-btn.added {
          background: #16A34A;
          box-shadow: 0 4px 14px rgba(22, 163, 74, 0.35);
        }
        .st-card-btn:disabled {
          background: #E5E7EB;
          color: #9CA3AF;
          box-shadow: none;
          cursor: not-allowed;
        }
        @media (max-width: 480px) {
          .st-card {
            padding: 0.6rem;
            border-radius: 13px;
          }
          .st-card-media {
            padding: 0.55rem;
            margin-bottom: 0.55rem;
          }
          .st-card-title {
            font-size: 0.82rem;
            min-height: 2.15rem;
          }
          .st-price-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.08rem;
          }
          .st-price-usd {
            font-size: 1.02rem;
          }
          .st-price-ars {
            font-size: 0.76rem;
          }
          .st-card-btn {
            padding: 0.58rem 0.35rem;
            font-size: 0.63rem;
            gap: 0.28rem;
            letter-spacing: 0.01em;
          }
          .st-card-btn svg {
            width: 14px;
            height: 14px;
            flex-shrink: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .st-card,
          .st-card-img,
          .st-card-btn {
            transition: none;
          }
          .st-card:hover,
          .st-card:hover .st-card-img,
          .st-card-btn:hover:not(:disabled) {
            transform: none;
          }
        }
      `}</style>
    </article>
  );
};
