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
  Truck,
  Percent,
  Clock,
  Tag,
  Hourglass,
  Zap,
  Gem,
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
      {/* DARK HERO ZONE — Exact Bento Layout (Main Banner + Stacked Ofertas / Preventa) */}
      <section className="st-hero-zone">
        <div className="container">
          <div className="st-bento-grid">
            <Link to={mainSlide?.ctaLink || '/catalogo'} className="st-hero-compact">
              <img
                src="/hero-banner.jpg"
                alt="Grand Line TCG - Mar Pirata Épico"
                fetchPriority="high"
                decoding="async"
                className="st-hero-bg-img"
              />
              <div className="st-hero-scrim" aria-hidden="true" />

              <div className="st-hero-content">
                <div className="st-hero-top-row">
                  {/* Logo a la izquierda + Letras al costado */}
                  <div className="st-hero-brand-lockup">
                    <div className="st-hero-logo-box">GL</div>
                    <div>
                      <strong className="st-hero-brand-title">{settings.storeName.toUpperCase()}</strong>
                      <span className="st-hero-brand-sub">ARGENTINA</span>
                    </div>
                  </div>

                  {/* Título al costado */}
                  <div className="st-hero-headline">
                    <span className="st-hero-kicker">LOS MEJORES</span>
                    <h1>
                      TCG ORIGINALES
                      <span>DE JAPÓN Y USA</span>
                    </h1>
                  </div>
                </div>

                {/* 3 Sellos compactos */}
                <div className="st-hero-trust-row">
                  <div className="st-hero-trust-item">
                    <ShieldCheck size={16} color="#F59E0B" aria-hidden="true" />
                    <span>100%<br />ORIGINALES</span>
                  </div>
                  <div className="st-hero-trust-item">
                    <Plane size={16} color="#F59E0B" aria-hidden="true" />
                    <span>IMPORTADOS<br />DIRECTAMENTE</span>
                  </div>
                  <div className="st-hero-trust-item">
                    <Award size={16} color="#F59E0B" aria-hidden="true" />
                    <span>CALIDAD<br />GARANTIZADA</span>
                  </div>
                </div>
              </div>
            </Link>

            {/* Right Stacked Cards: OFERTAS & PREVENTA (exact position & style) */}
            <div className="st-bento-side">
              <Link to="/catalogo" className="st-side-card st-side-offers">
                <Zap size={38} strokeWidth={1.6} className="st-side-bg-icon" aria-hidden="true" />
                <div className="st-side-text">
                  <h3>OFERTAS</h3>
                  <span>DESCUENTOS ESPECIALES</span>
                </div>
              </Link>

              <Link to="/categoria/preventas" className="st-side-card st-side-preorder">
                <Gem size={38} strokeWidth={1.6} className="st-side-bg-icon" aria-hidden="true" />
                <div className="st-side-text">
                  <h3>PREVENTA</h3>
                  <span>NUEVOS LANZAMIENTOS</span>
                </div>
              </Link>
            </div>
          </div>

          {/* 4-Column Dark Feature Bar */}
          <div className="st-dark-stats-bar">
            <div className="st-dark-stat">
              <Layers size={17} color="#F97316" aria-hidden="true" />
              <div>
                <strong>+100 SETS DISPONIBLES</strong>
                <span>Amplio catálogo actualizado</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <MapPin size={17} color="#F97316" aria-hidden="true" />
              <div>
                <strong>RETIRO PRESENCIAL</strong>
                <span>Recoleta, CABA (a coordinar)</span>
              </div>
            </div>
            <div className="st-dark-stat tabular-nums">
              <DollarSign size={17} color="#F97316" aria-hidden="true" />
              <div>
                <strong>DÓLAR BLUE: {formatCurrencyArs(exchangeSettings.blueRate)}</strong>
                <span>Referencia para precios en USD</span>
              </div>
            </div>
            <div className="st-dark-stat">
              <PackageCheck size={17} color="#F97316" aria-hidden="true" />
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
                <Tag size={42} color="#EA580C" strokeWidth={2.1} aria-hidden="true" />
              </div>
              <span>OFERTAS</span>
            </Link>

            {/* PREVENTA al final */}
            <Link to="/categoria/preventas" className="st-circle-item">
              <div className="st-circle-bubble">
                <Hourglass size={42} color="#0F172A" strokeWidth={2.1} aria-hidden="true" />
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
          background: #0A0A0A;
          padding: 1rem 0 1.35rem;
          color: #FFFFFF;
        }
        .st-bento-grid {
          display: grid;
          grid-template-columns: 2.45fr 1fr;
          gap: 0.85rem;
          margin-bottom: 0.9rem;
        }
        .st-hero-compact {
          position: relative;
          border-radius: 14px;
          padding: 1.75rem 2.1rem;
          background: #0B192C;
          border: 1px solid #262626;
          display: flex;
          align-items: center;
          overflow: hidden;
          min-height: 268px;
          transition: border-color 0.25s ease, box-shadow 0.3s ease, transform 0.25s ease;
        }
        .st-hero-compact::after {
          content: '';
          position: absolute;
          top: 0;
          left: -75%;
          width: 45%;
          height: 100%;
          background: linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.12) 50%, transparent 80%);
          transform: skewX(-20deg);
          pointer-events: none;
          z-index: 3;
          transition: left 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .st-hero-compact:hover {
          border-color: #F97316;
          box-shadow: 0 14px 34px -10px rgba(249, 115, 22, 0.35);
          transform: translateY(-2px);
        }
        .st-hero-compact:hover::after {
          left: 130%;
        }
        .st-hero-bg-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center right;
          z-index: 0;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .st-hero-compact:hover .st-hero-bg-img {
          transform: scale(1.06);
        }
        .st-bento-side {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        .st-side-card {
          position: relative;
          flex: 1;
          border-radius: 12px;
          padding: 1.15rem 1.35rem;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          border: 1px solid #262626;
          overflow: hidden;
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .st-side-card::after {
          content: '';
          position: absolute;
          top: 0;
          left: -80%;
          width: 50%;
          height: 100%;
          background: linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.14) 50%, transparent 80%);
          transform: skewX(-20deg);
          pointer-events: none;
          transition: left 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .st-side-card:hover {
          transform: translateY(-3px);
          border-color: #F97316;
          box-shadow: 0 12px 26px -8px rgba(249, 115, 22, 0.35);
        }
        .st-side-card:hover::after {
          left: 135%;
        }
        .st-side-offers {
          background: linear-gradient(115deg, #141414 15%, #9A3412 68%, #EA580C 100%);
        }
        .st-side-preorder {
          background: linear-gradient(115deg, #141414 15%, #3F2A08 75%, #5C3D0C 100%);
        }
        .st-side-bg-icon {
          position: absolute;
          top: 16%;
          left: 50%;
          transform: translateX(-50%);
          color: rgba(255, 255, 255, 0.2);
          pointer-events: none;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), color 0.3s ease;
        }
        .st-side-card:hover .st-side-bg-icon {
          transform: translateX(-50%) scale(1.18) rotate(-6deg);
          color: rgba(255, 255, 255, 0.42);
        }
        .st-side-text {
          position: relative;
          z-index: 2;
        }
        .st-side-text h3 {
          font-size: 1.05rem;
          font-weight: 900;
          color: #FFFFFF;
          line-height: 1.1;
          margin-bottom: 0.15rem;
        }
        .st-side-text span {
          display: block;
          font-size: 0.65rem;
          font-weight: 700;
          color: #E4E4E7;
          letter-spacing: 0.04em;
        }
        .st-hero-compact:hover {
          border-color: #F97316;
        }
        .st-hero-bg-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center right;
          z-index: 0;
        }
        .st-hero-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(10, 18, 32, 0.92) 0%, rgba(10, 18, 32, 0.72) 44%, rgba(10, 18, 32, 0.08) 82%);
          z-index: 1;
        }
        .st-hero-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 0.95rem;
          max-width: 620px;
        }
        .st-hero-top-row {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }
        .st-hero-brand-lockup {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          flex-shrink: 0;
        }
        .st-hero-logo-box {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: linear-gradient(135deg, #FF9800 0%, #FF3D00 100%);
          color: #FFFFFF;
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 900;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(255, 61, 0, 0.45);
        }
        .st-hero-brand-title {
          display: block;
          font-family: var(--font-display);
          font-size: 0.98rem;
          font-weight: 900;
          color: #FFFFFF;
          line-height: 1.1;
        }
        .st-hero-brand-sub {
          display: block;
          font-size: 0.66rem;
          font-weight: 800;
          color: #FBBF24;
          letter-spacing: 0.14em;
        }
        .st-hero-headline {
          border-left: 2px solid rgba(251, 191, 36, 0.45);
          padding-left: 1.25rem;
        }
        .st-hero-kicker {
          display: block;
          font-family: var(--font-display);
          font-size: 0.84rem;
          font-weight: 900;
          color: #FBBF24;
          letter-spacing: 0.06em;
        }
        .st-hero-headline h1 {
          font-size: clamp(1.3rem, 2.5vw, 1.85rem);
          font-weight: 900;
          color: #FFFFFF;
          line-height: 1.08;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.55);
        }
        .st-hero-headline h1 span {
          display: block;
          color: #FDE68A;
        }
        .st-hero-trust-row {
          display: flex;
          align-items: center;
          gap: 1.35rem;
          flex-wrap: wrap;
        }
        .st-hero-trust-item {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.68rem;
          font-weight: 800;
          color: #F8FAFC;
          letter-spacing: 0.03em;
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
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
          padding: 0.78rem 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.3rem;
          border-right: 1px solid #262626;
        }
        .st-dark-stat:last-child {
          border-right: none;
        }
        .st-dark-stat strong {
          display: block;
          font-size: 0.74rem;
          font-weight: 800;
          color: #FFFFFF;
        }
        .st-dark-stat span {
          display: block;
          font-size: 0.68rem;
          color: #A1A1AA;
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
          padding: 1rem;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .st-circle-item:hover .st-circle-bubble {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(234, 88, 12, 0.24), inset 0 -4px 10px rgba(0, 0, 0, 0.06);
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

        /* Orange Promo Banner — Always 1 Horizontal Line */
        .st-orange-strip {
          background: linear-gradient(90deg, #FF5722 0%, #FF8A00 50%, #FF5722 100%);
          color: #FFFFFF;
          border-radius: 10px;
          padding: 0.8rem 1rem;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          align-items: center;
          box-shadow: 0 8px 20px -6px rgba(255, 87, 34, 0.5);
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
          .st-bento-grid {
            grid-template-columns: 1fr;
          }
          .st-bento-side {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.75rem;
          }
          .st-side-card {
            min-height: 92px;
          }
          .st-products-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .st-dark-stats-bar {
            grid-template-columns: repeat(2, 1fr);
          }
          .st-dark-stat:nth-child(2) { border-right: none; }
          .st-dark-stat:nth-child(1),
          .st-dark-stat:nth-child(2) { border-bottom: 1px solid #262626; }
        }

        @media (max-width: 640px) {
          .st-hero-compact {
            padding: 1.2rem 1rem;
            min-height: 192px;
          }
          .st-bento-side {
            gap: 0.6rem;
          }
          .st-side-card {
            padding: 0.8rem 0.9rem;
            min-height: 82px;
          }
          .st-side-bg-icon {
            width: 28px;
            height: 28px;
            top: 12%;
          }
          .st-side-text h3 {
            font-size: 0.94rem;
          }
          .st-side-text span {
            font-size: 0.58rem;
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
