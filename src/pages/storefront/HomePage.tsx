import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { ProductCard } from '../../components/storefront/ProductCard';
import {
  ShieldCheck,
  Plane,
  Award,
  Layers,
  MapPin,
  DollarSign,
  PackageCheck,
  ArrowRight,
  Truck,
  Percent,
  Clock,
} from 'lucide-react';
import { formatCurrencyArs } from '../../lib/utils';

export const HomePage: React.FC = () => {
  const { products, categories, settings } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();

  const mainSlide = settings.heroSlides?.[0];

  const newArrivals = products.slice(0, 4);
  const sealedAndOnePiece = products.filter(
    (p) => p.tcgCategory === 'booster_box' || p.tcgCategory === 'etb' || p.tcgCategory === 'preorder'
  );
  const singles = products.filter((p) => p.tcgCategory === 'singles');

  const circleCategories = categories;

  return (
    <div className="st-home">
      {/* DARK HERO ZONE (Sunset TCG Bento Style) */}
      <section className="st-hero-zone">
        <div className="container">
          <div className="st-bento-grid">
            {/* Left Main Banner (Real Studio Photography Background + High Priority LCP) */}
            <Link to={mainSlide?.ctaLink || '/catalogo'} className="st-bento-main">
              <img
                src="/hero-banner.jpg"
                alt=""
                fetchPriority="high"
                decoding="async"
                className="st-bento-bg-img"
              />
              <div className="st-bento-bg-scrim" aria-hidden="true" />
              <div className="st-bento-main-left">
                <div className="st-bento-logo-wrap">
                  <div className="st-bento-logo-monogram">GL</div>
                  <div className="st-bento-logo-text">
                    <strong>{settings.storeName.toUpperCase()}</strong>
                    <span>ARGENTINA</span>
                  </div>
                </div>

                <div className="st-bento-copy">
                  <span className="st-bento-kicker">IMPORTACIÓN DIRECTA</span>
                  <h1>
                    TCG ORIGINALES
                    <span>DE JAPÓN Y USA</span>
                  </h1>
                </div>

                <div className="st-bento-trust-row">
                  <div className="st-bento-trust-item">
                    <ShieldCheck size={15} color="#FBBF24" />
                    <span>100% ORIGINALES</span>
                  </div>
                  <div className="st-bento-trust-item">
                    <Plane size={15} color="#FBBF24" />
                    <span>SELLADO DE FÁBRICA</span>
                  </div>
                  <div className="st-bento-trust-item">
                    <Award size={15} color="#FBBF24" />
                    <span>CALIDAD GARANTIZADA</span>
                  </div>
                </div>
              </div>
            </Link>

            {/* Right Stacked Cards */}
            <div className="st-bento-side">
              <Link to="/catalogo" className="st-side-card st-side-offers">
                <div className="st-side-text">
                  <span className="st-side-kicker">DESCUENTOS ESPECIALES</span>
                  <h3>OFERTAS</h3>
                  <span className="st-side-cta">
                    Ver catálogo <ArrowRight size={14} />
                  </span>
                </div>
              </Link>

              <Link to="/categoria/preventas" className="st-side-card st-side-preorder">
                <div className="st-side-text">
                  <span className="st-side-kicker">NUEVOS LANZAMIENTOS</span>
                  <h3>PREVENTA</h3>
                  <span className="st-side-cta">
                    Reservar ahora <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {/* 4-Column Dark Feature Bar */}
          <div className="st-dark-stats-bar">
            <div className="st-dark-stat">
              <Layers size={18} color="#F97316" />
              <div>
                <strong>+100 SETS DISPONIBLES</strong>
                <span>Amplio catálogo actualizado</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <MapPin size={18} color="#F97316" />
              <div>
                <strong>RETIRO PRESENCIAL</strong>
                <span>Recoleta, CABA (a coordinar)</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <DollarSign size={18} color="#F97316" />
              <div>
                <strong>DÓLAR BLUE: {formatCurrencyArs(exchangeSettings.blueRate)}</strong>
                <span>Referencia para precios en USD</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <PackageCheck size={18} color="#F97316" />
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
          {/* CATEGORÍAS */}
          <div className="st-sec-heading">
            <h2>CATEGORÍAS</h2>
            <div className="st-sec-line" />
          </div>

          <div className="st-circles-row">
            {circleCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categoria/${cat.slug}`}
                className="st-circle-item"
              >
                <div className="st-circle-bubble">
                  <img src={cat.imageUrl} alt={cat.name} loading="lazy" />
                </div>
                <span>{cat.name.toUpperCase()}</span>
              </Link>
            ))}
          </div>

          {/* Orange Promo Banner */}
          <div className="st-orange-strip">
            <div className="st-orange-item">
              <Truck size={24} />
              <div>
                <strong>ENVÍO GRATIS</strong>
                <span>Compras mayores a {formatCurrencyArs(settings.freeShippingThresholdArs)}</span>
              </div>
            </div>
            <div className="st-orange-item">
              <Percent size={24} />
              <div>
                <strong>{settings.transferDiscountPercent}% OFF</strong>
                <span>Abonando por Transferencia Bancaria</span>
              </div>
            </div>
            <div className="st-orange-item">
              <Clock size={24} />
              <div>
                <strong>ENVÍOS RÁPIDOS</strong>
                <span>Despacho en 24hs a todo el país</span>
              </div>
            </div>
          </div>

          {/* NUEVOS INGRESOS */}
          <div className="st-sec-heading" style={{ marginTop: '2.5rem' }}>
            <h2>NUEVOS INGRESOS</h2>
            <div className="st-sec-line" />
            <Link to="/catalogo" className="st-sec-more">Ver todos →</Link>
          </div>

          <div className="st-products-grid">
            {newArrivals.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>

          {/* MATERIAL SELLADO & ONE PIECE */}
          <div className="st-sec-heading" style={{ marginTop: '3rem' }}>
            <h2>{(settings.sealedSectionTitle || 'POKÉMON & ONE PIECE SELLADO').toUpperCase()}</h2>
            <div className="st-sec-line" />
            <Link to="/categoria/sellados" className="st-sec-more">Ver más →</Link>
          </div>

          <div className="st-products-grid">
            {sealedAndOnePiece.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>

          {/* GRADUADAS & SINGLES */}
          <div className="st-sec-heading" style={{ marginTop: '3rem' }}>
            <h2>{(settings.singlesSectionTitle || 'GRADUADAS & SINGLES').toUpperCase()}</h2>
            <div className="st-sec-line" />
            <Link to="/categoria/graduadas" className="st-sec-more">Ver todas →</Link>
          </div>

          <div className="st-products-grid">
            {singles.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .st-hero-zone {
          background: #0A0A0A;
          padding: 1.5rem 0 2rem;
          color: #FFFFFF;
        }
        .st-bento-grid {
          display: grid;
          grid-template-columns: 2.15fr 1fr;
          gap: 1rem;
          margin-bottom: 1.15rem;
        }
        .st-bento-main {
          position: relative;
          border-radius: 14px;
          padding: 2rem 2.25rem;
          background: #0A0A0A;
          border: 1px solid #262626;
          display: flex;
          align-items: center;
          overflow: hidden;
          min-height: 280px;
          transition: border-color 0.2s;
        }
        .st-bento-bg-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center right;
          z-index: 0;
        }
        .st-bento-bg-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(10, 10, 10, 0.92) 0%, rgba(10, 10, 10, 0.72) 48%, rgba(10, 10, 10, 0.18) 100%);
          z-index: 1;
        }
        .st-bento-main:hover {
          border-color: #EA580C;
        }
        .st-bento-main-left {
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
          max-width: 500px;
          z-index: 2;
        }
        .st-bento-logo-wrap {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
        }
        .st-bento-logo-monogram {
          width: 44px;
          height: 44px;
          border-radius: 9px;
          background: #EA580C;
          color: #FFFFFF;
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 900;
          letter-spacing: 0.04em;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255, 255, 255, 0.25);
        }
        .st-bento-logo-text strong {
          display: block;
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 900;
          color: #FFFFFF;
          line-height: 1.1;
        }
        .st-bento-logo-text span {
          font-size: 0.7rem;
          font-weight: 700;
          color: #FBBF24;
          letter-spacing: 0.14em;
        }
        .st-bento-kicker {
          display: block;
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 900;
          color: #FBBF24;
          letter-spacing: 0.04em;
        }
        .st-bento-copy h1 {
          font-size: clamp(1.55rem, 2.8vw, 2.25rem);
          font-weight: 900;
          color: #FFFFFF;
          line-height: 1.08;
        }
        .st-bento-copy h1 span {
          display: block;
          color: #FDBA74;
        }
        .st-bento-main-right {
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .st-bento-card-img {
          max-height: 185px;
          width: auto;
          object-fit: contain;
          filter: drop-shadow(0 14px 24px rgba(0, 0, 0, 0.55));
          transform: rotate(4deg);
          transition: transform 0.25s ease;
        }
        .st-bento-main:hover .st-bento-card-img {
          transform: rotate(0deg) scale(1.04);
        }
        .st-bento-trust-row {
          grid-column: 1 / -1;
          display: flex;
          align-items: center;
          gap: 1.75rem;
          flex-wrap: wrap;
          padding-top: 0.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
        }
        .st-bento-trust-item {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.68rem;
          font-weight: 800;
          color: #FDE68A;
          line-height: 1.15;
          letter-spacing: 0.03em;
        }

        /* Side Cards */
        .st-bento-side {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .st-side-card {
          flex: 1;
          border-radius: 14px;
          padding: 1.35rem 1.5rem;
          display: flex;
          align-items: center;
          border: 1px solid #262626;
          transition: transform 0.2s ease, border-color 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        .st-side-card:hover {
          transform: translateY(-2px);
          border-color: #EA580C;
        }
        .st-side-offers {
          background: linear-gradient(135deg, #141414 30%, #7C2D12 100%);
          border-left: 3px solid #EA580C;
        }
        .st-side-preorder {
          background: linear-gradient(135deg, #141414 30%, #451A03 100%);
          border-left: 3px solid #F59E0B;
        }
        .st-side-kicker {
          display: block;
          font-size: 0.68rem;
          font-weight: 700;
          color: #A1A1AA;
          letter-spacing: 0.08em;
          margin-bottom: 0.2rem;
        }
        .st-side-text h3 {
          font-size: 1.35rem;
          font-weight: 900;
          color: #FFFFFF;
          margin-bottom: 0.35rem;
        }
        .st-side-cta {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.78rem;
          font-weight: 700;
          color: #FB923C;
        }

        /* Dark 4-Col Bar */
        .st-dark-stats-bar {
          background: #141414;
          border: 1px solid #262626;
          border-radius: 12px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
        }
        .st-dark-stat {
          padding: 0.9rem 1.1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.35rem;
          border-right: 1px solid #262626;
        }
        .st-dark-stat:last-child {
          border-right: none;
        }
        .st-dark-stat strong {
          display: block;
          font-size: 0.76rem;
          font-weight: 800;
          color: #FFFFFF;
          letter-spacing: 0.02em;
        }
        .st-dark-stat span {
          display: block;
          font-size: 0.7rem;
          color: #A1A1AA;
        }

        /* White Zone */
        .st-white-section {
          background: #FFFFFF;
          padding: 2.25rem 0 3.5rem;
        }
        .st-sec-heading {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .st-sec-heading h2 {
          font-size: 1.3rem;
          font-weight: 900;
          color: #111827;
          white-space: nowrap;
        }
        .st-sec-line {
          flex: 1;
          height: 2px;
          background: linear-gradient(90deg, #F59E0B 0%, #EA580C 50%, #DC2626 100%);
          border-radius: 2px;
        }
        .st-sec-more {
          font-size: 0.82rem;
          font-weight: 800;
          color: #EA580C;
          white-space: nowrap;
        }

        /* Category Circles — Single Horizontal Row with Smooth Side Scroll */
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
          padding: 0.35rem 0.25rem 0.75rem;
          margin-bottom: 1.5rem;
        }
        .st-circles-row::-webkit-scrollbar {
          display: none;
        }
        .st-circle-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          flex: 0 0 auto;
          width: 96px;
          text-align: center;
          scroll-snap-align: start;
        }
        .st-circle-bubble {
          width: 84px;
          height: 84px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #FFFFFF 0%, #E5E7EB 100%);
          border: 1px solid #E5E7EB;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.85rem;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .st-circle-item:hover .st-circle-bubble {
          transform: translateY(-4px);
          box-shadow: 0 10px 22px rgba(234, 88, 12, 0.2);
        }
        .st-circle-bubble img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .st-circle-item span {
          font-size: 0.72rem;
          font-weight: 800;
          color: #1F2937;
          letter-spacing: 0.02em;
          white-space: nowrap;
        }

        /* Orange Promo Banner — Always 1 Horizontal Line */
        .st-orange-strip {
          background: linear-gradient(90deg, #EA580C 0%, #F97316 50%, #EA580C 100%);
          color: #FFFFFF;
          border-radius: 10px;
          padding: 0.8rem 1rem;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          align-items: center;
          box-shadow: 0 8px 20px -6px rgba(234, 88, 12, 0.45);
        }
        .st-orange-item {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          padding: 0 0.65rem;
          border-right: 1px solid rgba(255, 255, 255, 0.22);
        }
        .st-orange-item:last-child {
          border-right: none;
        }
        .st-orange-item svg {
          flex-shrink: 0;
        }
        .st-orange-item strong {
          display: block;
          font-size: 0.86rem;
          font-weight: 900;
          line-height: 1.1;
          white-space: nowrap;
        }
        .st-orange-item span {
          display: block;
          font-size: 0.7rem;
          opacity: 0.95;
          line-height: 1.2;
        }

        /* Products Grid */
        .st-products-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.15rem;
        }

        @media (max-width: 1024px) {
          .st-products-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .st-bento-grid {
            grid-template-columns: 1fr;
          }
          .st-bento-side {
            flex-direction: row;
          }
          .st-dark-stats-bar {
            grid-template-columns: repeat(2, 1fr);
          }
          .st-dark-stat:nth-child(2) { border-right: none; }
          .st-dark-stat:nth-child(1),
          .st-dark-stat:nth-child(2) { border-bottom: 1px solid #262626; }
        }

        @media (max-width: 640px) {
          .st-sec-heading {
            gap: 0.65rem;
          }
          .st-sec-heading h2 {
            font-size: 1.05rem;
            white-space: normal;
            line-height: 1.2;
          }
          .st-bento-main {
            text-align: left;
            padding: 1.35rem 1.15rem;
            min-height: 220px;
          }
          .st-bento-trust-row { gap: 0.85rem; }
          .st-bento-side { flex-direction: row; gap: 0.65rem; }
          .st-side-card { padding: 1rem; }
          .st-side-text h3 { font-size: 1.05rem; }
          .st-circles-row {
            justify-content: flex-start;
            gap: 0.9rem;
          }
          .st-circle-item {
            width: 78px;
          }
          .st-circle-bubble {
            width: 72px;
            height: 72px;
            padding: 0.65rem;
          }
          .st-circle-item span {
            font-size: 0.66rem;
          }
          .st-orange-strip {
            padding: 0.6rem 0.35rem;
            grid-template-columns: repeat(3, 1fr);
          }
          .st-orange-item {
            gap: 0.35rem;
            padding: 0 0.35rem;
          }
          .st-orange-item svg {
            width: 16px;
            height: 16px;
          }
          .st-orange-item strong {
            font-size: 0.62rem;
          }
          .st-orange-item span {
            font-size: 0.56rem;
          }
          .st-products-grid {
            display: flex;
            flex-wrap: nowrap;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            gap: 0.9rem;
            padding: 0.35rem 0.25rem 1rem;
          }
          .st-products-grid::-webkit-scrollbar {
            display: none;
          }
          .st-products-grid > * {
            flex: 0 0 70%;
            max-width: 265px;
            scroll-snap-align: start;
          }
          .st-dark-stats-bar {
            grid-template-columns: repeat(2, 1fr);
          }
          .st-dark-stat {
            padding: 0.75rem 0.6rem;
          }
          .st-dark-stat:nth-child(2) { border-right: none; }
          .st-dark-stat:nth-child(1),
          .st-dark-stat:nth-child(2) { border-bottom: 1px solid #262626; }
        }
      `}</style>
    </div>
  );
};
