import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { ShoppingCart, Check } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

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

  const priceUsd = defaultVariant.priceUsd;
  const compareUsd = defaultVariant.compareAtPriceUsd || product.compareAtPriceUsd || 0;
  const discountPercent =
    compareUsd > priceUsd ? Math.round(((compareUsd - priceUsd) / compareUsd) * 100) : 0;

  const priceArs = usdToArs(priceUsd);
  const isOutOfStock = product.stock <= 0;

  const gameLabel =
    product.game === 'pokemon'
      ? 'POKÉMON'
      : product.game === 'onepiece'
      ? 'ONE PIECE'
      : 'ACCESORIOS';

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
          <span className="st-badge-new">
            {product.isPreorder ? 'PREVENTA' : 'NUEVO'}
          </span>

          {discountPercent > 0 && (
            <span className="st-badge-off">
              -{discountPercent}%<small>OFF</small>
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
          <div className="st-card-game">{gameLabel}</div>
          <h3 className="st-card-title">{product.name}</h3>

          <div className="st-card-prices tabular-nums">
            {compareUsd > priceUsd && (
              <div className="st-price-old">USD {formatCurrencyUsd(compareUsd)}</div>
            )}
            <div className="st-price-row">
              <span className="st-price-usd">USD {formatCurrencyUsd(priceUsd)}</span>
              <span className="st-price-ars">({formatCurrencyArs(priceArs)})</span>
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
            <Check size={15} />
            <span>Agregado</span>
          </>
        ) : (
          <>
            <ShoppingCart size={15} />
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
          padding: 0.85rem;
          box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.04);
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
        .st-badge-new {
          position: absolute;
          top: 4px;
          left: 4px;
          background: #FACC15;
          color: #111827;
          font-size: 0.65rem;
          font-weight: 900;
          padding: 0.2rem 0.55rem;
          border-radius: 9999px;
          z-index: 2;
          letter-spacing: 0.03em;
        }
        .st-badge-off {
          position: absolute;
          top: 4px;
          right: 4px;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: #DC2626;
          color: #FFFFFF;
          font-size: 0.72rem;
          font-weight: 900;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          line-height: 1;
          z-index: 2;
        }
        .st-badge-off small {
          font-size: 0.54rem;
          font-weight: 700;
        }
        .st-card-body {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .st-card-game {
          font-size: 0.68rem;
          font-weight: 700;
          color: #6B7280;
          letter-spacing: 0.05em;
          margin-bottom: 0.2rem;
        }
        .st-card-title {
          font-size: 0.88rem;
          font-weight: 700;
          color: #111827;
          line-height: 1.35;
          margin-bottom: 0.65rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 2.4rem;
        }
        .st-card-prices {
          margin-top: auto;
          margin-bottom: 0.7rem;
        }
        .st-price-old {
          font-size: 0.76rem;
          color: #9CA3AF;
          text-decoration: line-through;
          line-height: 1.2;
        }
        .st-price-row {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 0.35rem;
        }
        .st-price-usd {
          font-family: var(--font-display);
          font-size: 1.12rem;
          font-weight: 900;
          color: #DC2626;
        }
        .st-price-ars {
          font-size: 0.82rem;
          font-weight: 600;
          color: #6B7280;
        }
        .st-card-btn {
          width: 100%;
          padding: 0.6rem 0.75rem;
          border-radius: 8px;
          background: linear-gradient(90deg, #F59E0B 0%, #EA580C 100%);
          color: #FFFFFF;
          font-size: 0.82rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          transition: opacity 0.15s, transform 0.15s;
        }
        .st-card-btn:hover:not(:disabled) {
          opacity: 0.94;
          transform: translateY(-1px);
        }
        .st-card-btn.added {
          background: #16A34A;
        }
        .st-card-btn:disabled {
          background: #E5E7EB;
          color: #9CA3AF;
          cursor: not-allowed;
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
