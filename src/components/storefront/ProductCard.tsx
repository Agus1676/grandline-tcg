import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { Star, Check } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addItem } = useCart();
  const { settings } = useStore();
  const { usdToArs, settings: exchangeSettings } = useExchangeRate();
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
  const blueRate = exchangeSettings.blueRate || 1700;
  const transferDiscount = settings.transferDiscountPercent || 10;
  const transferPriceArs = Math.round(priceArs * (1 - transferDiscount / 100));
  const installments = settings.installmentsCount || 6;
  const installmentPriceArs = Math.round(priceArs / installments);

  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem(product, defaultVariant, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="gl-card">
      <Link to={`/producto/${product.slug}`} className="gl-card-link">
        <div className="gl-card-media">
          {discountPercent > 0 && (
            <span className="gl-card-ribbon">{discountPercent}% OFF</span>
          )}
          {product.isPreorder && (
            <span className="gl-card-preorder">PREVENTA</span>
          )}
          <span className="gl-card-meta-tag">
            {product.language} · {product.condition === 'Sellado Nuevo' ? 'Sellado' : 'NM'}
          </span>

          <img
            src={product.images[0]?.url}
            alt={product.name}
            loading="lazy"
            className="gl-card-img"
          />
        </div>

        <div className="gl-card-body">
          <div className="gl-card-exp">
            {product.expansion}
            {product.cardNumber ? ` · #${product.cardNumber}` : ''}
          </div>

          <h3 className="gl-card-title">{product.name}</h3>

          <div className="gl-card-rating">
            <span className="gl-stars">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={12} fill="#F59E0B" color="#F59E0B" />
              ))}
            </span>
            <span className="gl-rating-num">
              <strong>{product.rating.toFixed(1)}</strong> ({product.reviewCount})
            </span>
          </div>

          {/* Dual Pricing: Principal USD + Abajo conversión ARS al Dólar Blue */}
          <div className="gl-price-block">
            <div className="gl-price-usd-row">
              <span className="gl-price-usd">USD {formatCurrencyUsd(priceUsd)}</span>
              {compareUsd > priceUsd && (
                <span className="gl-price-usd-old">{formatCurrencyUsd(compareUsd)}</span>
              )}
            </div>
            <div className="gl-price-ars">
              <span>{formatCurrencyArs(priceArs)} ARS</span>
              <span className="gl-blue-tag">Blue {formatCurrencyArs(blueRate)}</span>
            </div>
          </div>

          {/* Transfer Discount Box */}
          <div className="gl-transfer-box">
            <strong>{formatCurrencyArs(transferPriceArs)}</strong> por Transferencia ({transferDiscount}% OFF)
          </div>

          {/* Mercado Pago Installments */}
          <div className="gl-mp-box">
            <span>
              <strong>{installments} x {formatCurrencyArs(installmentPriceArs)}</strong> sin interés con
            </span>
            <img
              src="https://http2.mlstatic.com/frontend-assets/ui-navigation/5.19.5/mercadopago/logo__small@2x.png"
              alt="Mercado Pago"
              className="gl-mp-logo"
            />
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isOutOfStock}
        className={`gl-card-btn ${added ? 'added' : ''}`}
      >
        {isOutOfStock ? (
          'Sin stock'
        ) : added ? (
          <>
            <Check size={15} />
            <span>Agregado al carrito</span>
          </>
        ) : (
          'Agregar al carrito'
        )}
      </button>

      <style>{`
        .gl-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: 0.75rem;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .gl-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 24px -8px rgba(15, 23, 42, 0.12);
          border-color: #CBD5E1;
        }
        .gl-card-link {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .gl-card-media {
          position: relative;
          aspect-ratio: 1 / 1;
          background: #F8FAFC;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.85rem;
          overflow: hidden;
          margin-bottom: 0.75rem;
        }
        .gl-card-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform 0.25s ease;
        }
        .gl-card:hover .gl-card-img {
          transform: scale(1.04);
        }
        .gl-card-ribbon {
          position: absolute;
          top: 8px;
          left: 8px;
          background: #DC2626;
          color: #FFFFFF;
          font-size: 0.68rem;
          font-weight: 800;
          padding: 0.2rem 0.45rem;
          border-radius: 4px;
          z-index: 2;
        }
        .gl-card-preorder {
          position: absolute;
          top: 8px;
          right: 8px;
          background: #0F172A;
          color: #FFFFFF;
          font-size: 0.66rem;
          font-weight: 800;
          padding: 0.2rem 0.45rem;
          border-radius: 4px;
          z-index: 2;
        }
        .gl-card-meta-tag {
          position: absolute;
          bottom: 8px;
          left: 8px;
          background: rgba(255, 255, 255, 0.92);
          border: 1px solid #E2E8F0;
          color: #334155;
          font-size: 0.68rem;
          font-weight: 600;
          padding: 0.15rem 0.45rem;
          border-radius: 4px;
          z-index: 2;
        }
        .gl-card-body {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .gl-card-exp {
          font-size: 0.72rem;
          font-weight: 700;
          color: #64748B;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          margin-bottom: 0.25rem;
        }
        .gl-card-title {
          font-size: 0.92rem;
          font-weight: 700;
          color: #0F172A;
          line-height: 1.35;
          margin-bottom: 0.45rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 2.5rem;
        }
        .gl-card-rating {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          margin-bottom: 0.65rem;
        }
        .gl-stars {
          display: inline-flex;
          gap: 1px;
        }
        .gl-rating-num {
          font-size: 0.74rem;
          color: #64748B;
        }
        .gl-price-block {
          margin-bottom: 0.5rem;
        }
        .gl-price-usd-row {
          display: flex;
          align-items: baseline;
          gap: 0.45rem;
        }
        .gl-price-usd {
          font-family: var(--font-display);
          font-size: 1.32rem;
          font-weight: 900;
          color: #0F172A;
          letter-spacing: -0.02em;
        }
        .gl-price-usd-old {
          font-size: 0.82rem;
          color: #94A3B8;
          text-decoration: line-through;
        }
        .gl-price-ars {
          font-size: 0.84rem;
          font-weight: 700;
          color: #0284C7;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.35rem;
          margin-top: 0.2rem;
        }
        .gl-blue-tag {
          font-size: 0.66rem;
          font-weight: 700;
          background: #E0F2FE;
          color: #0369A1;
          padding: 0.08rem 0.35rem;
          border-radius: 4px;
        }
        .gl-transfer-box {
          background: #F0FDF4;
          border: 1px solid #BBF7D0;
          color: #15803D;
          font-size: 0.74rem;
          font-weight: 600;
          padding: 0.3rem 0.5rem;
          border-radius: 6px;
          margin-bottom: 0.45rem;
        }
        .gl-mp-box {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.35rem;
          font-size: 0.73rem;
          color: #475569;
          margin-bottom: 0.85rem;
        }
        .gl-mp-logo {
          height: 15px;
          width: auto;
          object-fit: contain;
        }
        .gl-card-btn {
          width: 100%;
          padding: 0.65rem;
          border-radius: 8px;
          background: #0F172A;
          color: #FFFFFF;
          font-size: 0.84rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          transition: background 0.15s;
          margin-top: auto;
        }
        .gl-card-btn:hover:not(:disabled) {
          background: #DC2626;
        }
        .gl-card-btn.added {
          background: #16A34A;
        }
        .gl-card-btn:disabled {
          background: #CBD5E1;
          color: #64748B;
          cursor: not-allowed;
        }
      `}</style>
    </article>
  );
};
