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

  // Mostrar todos los productos en grilla multi-fila debajo de categorías (4-8+ productos hacia abajo)
  const featuredCatalog = products;
  const singles = products.filter((p) => p.tcgCategory === 'singles');

  return (
    <div className="st-home">
      {/* DARK HERO ZONE — Clean Illustrated Banner + Neon-Cyan Oceanic 4-Col Trust Bar */}
      <section className="st-hero-zone">
        <div className="container">
          <Link to={mainSlide?.ctaLink || '/catalogo'} className="st-hero-compact" aria-label="Explorar catálogo de Grand Line TCG">
            <img
              src="/hero-banner.jpg"
              alt="Grand Line TCG - Los Mejores TCG Originales de Japón y China"
              fetchPriority="high"
              decoding="async"
              className="st-hero-bg-img"
            />
          </Link>

          {/* 4-Column Pirate Gold & Crimson Feature Bar */}
          <div className="st-dark-stats-bar">
            <div className="st-dark-stat">
              <Layers size={17} color="#FBBF24" strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>+100 SETS DISPONIBLES</strong>
                <span>Amplio catálogo actualizado</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <MapPin size={17} color="#FBBF24" strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>RETIRO PRESENCIAL</strong>
                <span>Recoleta, CABA (a coordinar)</span>
              </div>
            </div>
            <div className="st-dark-stat tabular-nums">
              <DollarSign size={17} color="#FBBF24" strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>DÓLAR BLUE: {formatCurrencyArs(exchangeSettings.blueRate)}</strong>
                <span>Referencia para precios en USD</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <PackageCheck size={17} color="#FBBF24" strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>STOCK REAL ACTUALIZADO</strong>
                <span>Disponibilidad verificada</span>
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
                <div className="st-circle-bubble">
                  <img src={cat.imageUrl} alt={cat.name} loading="lazy" decoding="async" />
                </div>
                <span>{cat.name.toUpperCase()}</span>
              </Link>
            ))}

            {/* OFERTAS al final */}
            <Link to="/catalogo" className="st-circle-item st-circle-offer">
              <div className="st-circle-bubble st-bubble-offer">
                <Tag size={40} color="#DC2626" strokeWidth={2.2} aria-hidden="true" />
              </div>
              <span>OFERTAS</span>
            </Link>

            {/* PREVENTA al final */}
            <Link to="/categoria/preventas" className="st-circle-item">
              <div className="st-circle-bubble">
                <Hourglass size={40} color="#D97706" strokeWidth={2.2} aria-hidden="true" />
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
                <span>Compras +{formatCurrencyArs(settings.freeShippingThresholdArs)}</span>
              </div>
            </div>
            <div className="st-orange-item">
              <Percent size={22} aria-hidden="true" />
              <div>
                <strong>5% OFF</strong>
                <span>En pedidos +USD 300</span>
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
          background: linear-gradient(180deg, #070B14 0%, #0A111F 100%);
          padding: 0 0 0.85rem;
          color: #FFFFFF;
          border-bottom: 1px solid rgba(245, 158, 11, 0.25);
        }
        .st-hero-compact {
          position: relative;
          border-radius: 10px;
          background: transparent;
          border: none;
          box-shadow: none;
          display: block;
          overflow: hidden;
          margin: 0.45rem 0 0.65rem;
          transition: transform 0.25s ease;
        }
        .st-hero-compact:hover {
          transform: translateY(-1px);
        }
        .st-hero-bg-img {
          width: 100%;
          height: auto;
          display: block;
          object-fit: cover;
        }

        /* Compact 4-Col Bar (Pirate Gold + Crimson accents, flattened & tight) */
        .st-dark-stats-bar {
          background: #141720;
          border: 1px solid rgba(245, 158, 11, 0.28);
          border-radius: 10px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
        }
        .st-dark-stat {
          padding: 0.68rem 0.75rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.32rem;
          border-right: 1px solid rgba(255, 255, 255, 0.08);
        }
        .st-dark-stat svg {
          filter: drop-shadow(0 0 6px rgba(251, 191, 36, 0.55));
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
          color: #FFFFFF;
          line-height: 1.15;
          margin-bottom: 0.1rem;
        }
        .st-dark-stat span {
          display: block;
          font-family: var(--font-body);
          font-size: 0.64rem;
          font-weight: 400;
          color: #94A3B8;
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
          background: linear-gradient(90deg, #F59E0B 0%, #DC2626 60%, #991B1B 100%);
          box-shadow: 0 0 8px rgba(245, 158, 11, 0.35);
          border-radius: 2px;
        }
        .st-sec-more {
          font-size: 0.82rem;
          font-weight: 800;
          color: #DC2626;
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
          border: 1px solid #D1D5DB;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12), inset 0 -4px 10px rgba(0, 0, 0, 0.06);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.9rem;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .st-circle-item:hover .st-circle-bubble {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(220, 38, 38, 0.24), inset 0 -4px 10px rgba(0, 0, 0, 0.06);
        }
        .st-circle-bubble img {
          max-width: 100%;
          max-height: 100%;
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

        /* Crimson & Gold Promo Banner — Always 1 Horizontal Line */
        .st-orange-strip {
          background: linear-gradient(90deg, #991B1B 0%, #DC2626 50%, #D97706 100%);
          border: 1px solid rgba(251, 191, 36, 0.45);
          color: #FFFFFF;
          border-radius: 12px;
          padding: 0.85rem 1rem;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          align-items: center;
          box-shadow: 0 8px 24px -4px rgba(220, 38, 38, 0.42);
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
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.22));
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
          grid-template-columns: repeat(4, 1fr);
          gap: 1.15rem;
        }

        @media (max-width: 1024px) {
          .st-products-grid {
            grid-template-columns: repeat(2, 1fr);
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
            margin: 0 -1rem 0.6rem;
            border-radius: 0;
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
            gap: 1rem;
          }
          .st-circle-item {
            width: 92px;
          }
          .st-circle-bubble {
            width: 86px;
            height: 86px;
            padding: 0.75rem;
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
            grid-template-columns: repeat(2, 1fr);
            gap: 0.7rem;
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
