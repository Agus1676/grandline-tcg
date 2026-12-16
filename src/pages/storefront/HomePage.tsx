import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { ProductCard } from '../../components/storefront/ProductCard';
import {
  Layers,
  MapPin,
  DollarSign,
  PackageCheck,
  Truck,
  Percent,
  Clock,
  Tag,
  Hourglass,
} from 'lucide-react';
import { formatCurrencyArs } from '../../lib/utils';

export const HomePage: React.FC = () => {
  const { products, categories, settings } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();

  const mainSlide = settings.heroSlides?.[0];

  // Mostrar solo productos publicados en la tienda pública
  const publishedProducts = products.filter((p) => p.status === 'published');
  const featuredCatalog = publishedProducts;
  const singles = publishedProducts.filter((p) => p.tcgCategory === 'singles');

  return (
    <div className="st-home">
      {/* DARK HERO ZONE — Full-Bleed Edge-to-Edge Banner + Floating 4-Col Bar */}
      <section className="st-hero-zone">
        <Link to={mainSlide?.ctaLink || '/catalogo'} className="st-hero-compact" aria-label="Explorar catálogo de Grand Line TCG">
          <img
            src={mainSlide?.imageUrl || '/hero-banner.jpg'}
            alt={mainSlide?.title || 'Grand Line TCG - Los Mejores TCG Originales de Japón y China'}
            fetchPriority="high"
            decoding="async"
            className="st-hero-bg-img"
          />
        </Link>

        <div className="container st-stats-float-wrap">
          {/* 4-Column Floating Pirate Navy / Gold / Cream Feature Bar */}
          <div className="st-dark-stats-bar">
            <div className="st-dark-stat">
              <Layers size={17} color="#F5B02E" strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>VARIEDAD DE SETS DISPONIBLES</strong>
                <span>Sellado, graduadas y singles</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <MapPin size={17} color="#F5B02E" strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>RETIRO PRESENCIAL</strong>
                <span>Recoleta, CABA (a coordinar)</span>
              </div>
            </div>
            <div className="st-dark-stat tabular-nums">
              <DollarSign size={17} color="#F5B02E" strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>DÓLAR BLUE: {formatCurrencyArs(exchangeSettings.blueRate)}</strong>
                <span>Referencia para precios en USD</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <PackageCheck size={17} color="#F5B02E" strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>DISPONIBLE PARA ENTREGA INMEDIATA</strong>
                <span>Stock verificado</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHITE CONTENT ZONE */}
      <section className="st-white-section">
        <div className="container">
          {/* CATEGORÍAS (Incluye Ofertas y Preventa al final) */}
          <div className="st-sec-heading">
            <h2>CATEGORÍAS</h2>
            <div className="st-sec-line" />
          </div>

          <div className="st-circles-row">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categoria/${cat.slug}`}
                className="st-circle-item"
              >
                <div className={`st-circle-bubble st-bubble--${cat.slug}`}>
                  <img src={cat.imageUrl} alt={cat.name} loading="lazy" decoding="async" />
                </div>
                <span>{cat.name.toUpperCase()}</span>
              </Link>
            ))}

            {/* OFERTAS al final */}
            <Link to="/catalogo" className="st-circle-item st-circle-offer">
              <div className="st-circle-bubble st-bubble-offer">
                <Tag size={42} color="#FFFFFF" strokeWidth={2.3} aria-hidden="true" />
              </div>
              <span>OFERTAS</span>
            </Link>

            {/* PREVENTA al final */}
            <Link to="/categoria/preventas" className="st-circle-item">
              <div className="st-circle-bubble st-bubble-preventa">
                <Hourglass size={42} color="#0B1E3A" strokeWidth={2.3} aria-hidden="true" />
              </div>
              <span>PREVENTA</span>
            </Link>
          </div>

          {/* Orange Promo Banner (Always 1 Line) */}
          <div className="st-orange-strip">
            <div className="st-orange-item">
              <Truck size={22} aria-hidden="true" />
              <div>
                <strong>ENVÍO GRATIS</strong>
                <span>En CABA +{formatCurrencyArs(settings.freeShippingThresholdArs)}</span>
              </div>
            </div>
            <div className="st-orange-item">
              <Percent size={22} aria-hidden="true" />
              <div>
                <strong>{settings.volumeDiscountPercent || 5}% OFF</strong>
                <span>+USD {settings.volumeDiscountThresholdUsd || 300} y {settings.volumeDiscountMinItems || 2}+ prod.</span>
              </div>
            </div>
            <div className="st-orange-item">
              <Clock size={22} aria-hidden="true" />
              <div>
                <strong>ENVÍOS RÁPIDOS</strong>
                <span>En el día o 24hs</span>
              </div>
            </div>
          </div>

          {/* NUEVOS INGRESOS & CATÁLOGO MULTI-FILA */}
          <div className="st-sec-heading" style={{ marginTop: '2.25rem' }}>
            <h2>NUEVOS INGRESOS</h2>
            <div className="st-sec-line" />
            <Link to="/catalogo" className="st-sec-more">Ver todos →</Link>
          </div>

          <div className="st-products-grid">
            {featuredCatalog.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>

          {/* GRADUADAS & SINGLES */}
          {singles.length > 0 && (
            <>
              <div className="st-sec-heading" style={{ marginTop: '2.75rem' }}>
                <h2>{(settings.singlesSectionTitle || 'GRADUADAS & SINGLES').toUpperCase()}</h2>
                <div className="st-sec-line" />
                <Link to="/categoria/graduadas" className="st-sec-more">Ver todas →</Link>
              </div>

              <div className="st-products-grid">
                {singles.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <style>{`
        .st-hero-zone {
          background: #0B1E3A;
          padding: 0 0 1.1rem;
          color: #F6E7C8;
          border-bottom: 2px solid #F5B02E;
        }
        .st-hero-compact {
          position: relative;
          width: 100%;
          border-radius: 0;
          background: #0B1E3A;
          border: none;
          box-shadow: none;
          display: block;
          overflow: hidden;
          margin: 0;
        }
        .st-hero-bg-img {
          width: 100%;
          height: auto;
          max-height: 410px;
          display: block;
          object-fit: cover;
          object-position: center;
          transition: transform 0.5s ease;
        }
        .st-hero-compact:hover .st-hero-bg-img {
          transform: scale(1.015);
        }
        .st-stats-float-wrap {
          position: relative;
          z-index: 5;
          margin-top: -32px;
        }

        /* Compact Floating 4-Col Bar */
        .st-dark-stats-bar {
          background: rgba(8, 22, 44, 0.96);
          backdrop-filter: blur(12px);
          border: 1.5px solid rgba(245, 176, 46, 0.65);
          border-radius: 12px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.55), 0 0 18px rgba(245, 176, 46, 0.14);
        }
        .st-dark-stat {
          padding: 0.68rem 0.75rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.32rem;
          border-right: 1px solid rgba(246, 231, 200, 0.12);
        }
        .st-dark-stat svg {
          filter: drop-shadow(0 0 6px rgba(245, 176, 46, 0.55));
        }
        .st-dark-stat:last-child {
          border-right: none;
        }
        .st-dark-stat strong {
          display: block;
          font-family: var(--font-display);
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.03em;
          color: #F6E7C8;
          line-height: 1.15;
          margin-bottom: 0.1rem;
        }
        .st-dark-stat span {
          display: block;
          font-family: var(--font-body);
          font-size: 0.64rem;
          font-weight: 400;
          color: rgba(246, 231, 200, 0.72);
          line-height: 1.15;
        }

        /* White Zone */
        .st-white-section {
          background: #FFFFFF;
          padding: 1.85rem 0 3.25rem;
        }
        .st-sec-heading {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.25rem;
        }
        .st-sec-heading h2 {
          font-size: 1.25rem;
          font-weight: 900;
          color: #0F172A;
          white-space: nowrap;
        }
        .st-sec-line {
          flex: 1;
          height: 2.5px;
          background: linear-gradient(90deg, #F5B02E 0%, #B41E27 100%);
          border-radius: 2px;
        }
        .st-sec-more {
          font-size: 0.82rem;
          font-weight: 800;
          color: #B41E27;
          white-space: nowrap;
        }

        /* Category Circles — Large 3D Bubbles in Single Horizontal Row */
        .st-circles-row {
          display: flex;
          align-items: flex-start;
          justify-content: center;
          gap: 1.75rem;
          flex-wrap: nowrap;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          padding: 0.5rem 0.25rem 0.9rem;
          margin-bottom: 1.5rem;
        }
        .st-circles-row::-webkit-scrollbar {
          display: none;
        }
        .st-circle-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
          flex: 0 0 auto;
          width: 120px;
          text-align: center;
          scroll-snap-align: start;
        }
        .st-circle-bubble {
          width: 112px;
          height: 112px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 25%, #FFFFFF 0%, #E5E7EB 100%);
          border: 2px solid #D1D5DB;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14), inset 0 -4px 10px rgba(0, 0, 0, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.45rem;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .st-bubble--pokemon {
          background: radial-gradient(circle at 30% 25%, #FFFFFF 0%, #DBEAFE 100%);
          border-color: #2563EB;
          padding: 0.65rem;
        }
        .st-bubble--one-piece {
          background: radial-gradient(circle at 30% 25%, #FFFFFF 0%, #FEF3C7 100%);
          border-color: #F5B02E;
          padding: 0.3rem;
        }
        .st-bubble--sellados {
          background: #FFFFFF;
          border-color: #D97706;
          padding: 0.35rem;
        }
        .st-bubble--graduadas {
          background: #FFFFFF;
          border-color: #DC2626;
          padding: 0.3rem;
        }
        .st-bubble--accesorios {
          background: #FFFFFF;
          border-color: #2563EB;
          padding: 0.35rem;
        }
        .st-bubble--sellados img,
        .st-bubble--graduadas img,
        .st-bubble--accesorios img {
          object-fit: contain;
        }
        .st-bubble-offer {
          background: radial-gradient(circle at 30% 25%, #EF4444 0%, #B41E27 100%);
          border-color: #FCA5A5;
        }
        .st-bubble-preventa {
          background: radial-gradient(circle at 30% 25%, #FDE047 0%, #F59E0B 100%);
          border-color: #FEF08A;
        }
        .st-circle-item:hover .st-circle-bubble {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(255, 107, 0, 0.25), inset 0 -4px 10px rgba(0, 0, 0, 0.08);
        }
        .st-circle-bubble img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .st-circle-item span {
          font-size: 0.78rem;
          font-weight: 800;
          color: #1F2937;
          letter-spacing: 0.03em;
          white-space: nowrap;
        }
        .st-circle-offer span {
          color: #DC2626;
        }

        /* Navy, Gold & Cream Promo Banner — Always 1 Horizontal Line */
        .st-orange-strip {
          background: #0B1E3A;
          border: 1.5px solid #F5B02E;
          color: #F6E7C8;
          border-radius: 12px;
          padding: 0.85rem 1rem;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          align-items: center;
          box-shadow: 0 8px 22px -4px rgba(11, 30, 58, 0.35);
        }
        .st-orange-item {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          padding: 0 0.65rem;
          border-right: 1px solid rgba(255, 255, 255, 0.25);
        }
        .st-orange-item:last-child {
          border-right: none;
        }
        .st-orange-item svg {
          flex-shrink: 0;
          color: #F5B02E;
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
        }
        .st-orange-item strong {
          display: block;
          font-family: var(--font-display);
          font-size: 0.9rem;
          font-weight: 800;
          letter-spacing: 0.03em;
          line-height: 1.1;
          white-space: nowrap;
        }
        .st-orange-item span {
          display: block;
          font-size: 0.7rem;
          opacity: 0.96;
          line-height: 1.2;
        }

        /* Products Grid — 4 cols Desktop, 2 full cols Mobile (multi-row) */
        .st-products-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 1.15rem;
        }

        @media (max-width: 1024px) {
          .st-products-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .st-dark-stats-bar {
            grid-template-columns: repeat(2, 1fr);
          }
          .st-dark-stat:nth-child(2) { border-right: none; }
          .st-dark-stat:nth-child(1),
          .st-dark-stat:nth-child(2) { border-bottom: 1px solid #2E3039; }
        }

        @media (max-width: 640px) {
          .st-hero-compact {
            margin: 0;
            border-radius: 0;
          }
          .st-stats-float-wrap {
            margin-top: 0.65rem;
          }
          .st-dark-stats-bar {
            grid-template-columns: repeat(2, 1fr);
          }
          .st-dark-stat {
            padding: 0.48rem 0.45rem;
            gap: 0.22rem;
          }
          .st-dark-stat strong {
            font-size: 0.64rem;
          }
          .st-dark-stat span {
            font-size: 0.56rem;
          }
          .st-hero-scrim {
            background: linear-gradient(90deg, rgba(10, 18, 32, 0.92) 0%, rgba(10, 18, 32, 0.72) 55%, rgba(10, 18, 32, 0.22) 100%);
          }
          .st-hero-top-row {
            gap: 0.85rem;
          }
          .st-hero-headline {
            border-left: none;
            padding-left: 0;
          }
          .st-hero-trust-row {
            gap: 0.7rem;
          }
          .st-hero-trust-item {
            font-size: 0.62rem;
          }
          .st-sec-heading {
            gap: 0.65rem;
          }
          .st-sec-heading h2 {
            font-size: 1.05rem;
            white-space: normal;
            line-height: 1.2;
          }
          .st-circles-row {
            justify-content: flex-start;
            gap: 0.85rem;
            margin-left: -1.25rem;
            margin-right: -1.25rem;
            padding: 0.5rem 1.25rem 0.9rem;
          }
          .st-circle-item {
            width: 88px;
          }
          .st-circle-bubble {
            width: 84px;
            height: 84px;
            padding: 0.4rem;
          }
          .st-bubble--pokemon {
            padding: 0.52rem;
          }
          .st-bubble--one-piece {
            padding: 0.25rem;
          }
          .st-circle-item span {
            font-size: 0.7rem;
          }
          .st-orange-strip {
            padding: 0.6rem 0.35rem;
            grid-template-columns: repeat(3, 1fr);
          }
          .st-orange-item {
            gap: 0.32rem;
            padding: 0 0.3rem;
          }
          .st-orange-item svg {
            width: 15px;
            height: 15px;
          }
          .st-orange-item strong {
            font-size: 0.62rem;
          }
          .st-orange-item span {
            font-size: 0.55rem;
          }
          .st-products-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 0.6rem;
          }
          .st-dark-stats-bar {
            grid-template-columns: repeat(2, 1fr);
          }
          .st-dark-stat {
            padding: 0.7rem 0.55rem;
          }
          .st-dark-stat:nth-child(2) { border-right: none; }
          .st-dark-stat:nth-child(1),
          .st-dark-stat:nth-child(2) { border-bottom: 1px solid #262626; }
        }
        @media (prefers-reduced-motion: reduce) {
          .st-hero-compact,
          .st-hero-bg-img,
          .st-side-card,
          .st-side-bg-icon {
            transition: none;
          }
          .st-hero-compact::after,
          .st-side-card::after {
            display: none;
          }
          .st-hero-compact:hover,
          .st-hero-compact:hover .st-hero-bg-img,
          .st-side-card:hover {
            transform: none;
          }
          .st-side-card:hover .st-side-bg-icon {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  );
};
