import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { ProductCard } from '../../components/storefront/ProductCard';
import {
  ArrowRight,
  TrendingUp,
  Truck,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Instagram,
  MessageCircle,
} from 'lucide-react';
import { formatCurrencyArs } from '../../lib/utils';

export const HomePage: React.FC = () => {
  const { products, categories, settings } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = settings.heroSlides || [];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[currentSlide] || slides[0];

  const sealedBoxes = products.filter(
    (p) => p.tcgCategory === 'booster_box' || p.tcgCategory === 'etb' || p.tcgCategory === 'preorder'
  );
  const singles = products.filter((p) => p.tcgCategory === 'singles');
  const accessories = products.filter((p) => p.tcgCategory === 'accessories');

  return (
    <div className="gl-home">
      {/* Hero Banner (Clean Split Showcase) */}
      {activeSlide && (
        <section className="gl-hero">
          <div className="container gl-hero-grid">
            <div className="gl-hero-content">
              <span className="gl-hero-badge">{activeSlide.badge}</span>
              <h1 className="gl-hero-title">{activeSlide.title}</h1>
              <p className="gl-hero-subtitle">{activeSlide.subtitle}</p>
              <div className="gl-hero-actions">
                <Link to={activeSlide.ctaLink} className="btn btn-accent">
                  <span>{activeSlide.ctaText}</span>
                  <ArrowRight size={17} />
                </Link>
                {activeSlide.secondaryText && activeSlide.secondaryLink && (
                  <Link to={activeSlide.secondaryLink} className="btn gl-hero-btn-sec">
                    <span>{activeSlide.secondaryText}</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="gl-hero-visual">
              <img
                src={activeSlide.imageUrl}
                alt={activeSlide.title}
                className="gl-hero-card-img"
              />
            </div>
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                className="gl-hero-arrow gl-hero-prev"
                onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                aria-label="Anterior"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="gl-hero-arrow gl-hero-next"
                onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                aria-label="Siguiente"
              >
                <ChevronRight size={20} />
              </button>
              <div className="gl-hero-dots">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`gl-hero-dot ${idx === currentSlide ? 'active' : ''}`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* Commercial Info Strip */}
      <section className="gl-info-strip">
        <div className="container gl-info-strip-inner">
          <div className="gl-info-pill">
            <TrendingUp size={16} color="#0284C7" />
            <span>
              Dólar Blue Hoy: <strong>{formatCurrencyArs(exchangeSettings.blueRate)} ARS</strong>
            </span>
          </div>
          <div className="gl-info-pill">
            <Truck size={16} color="#16A34A" />
            <span>
              Envíos Gratis desde <strong>{formatCurrencyArs(settings.freeShippingThresholdArs)}</strong>
            </span>
          </div>
          <div className="gl-info-pill">
            <ShieldCheck size={16} color="#DC2626" />
            <span>
              <strong>{settings.transferDiscountPercent}% OFF</strong> abonando por Transferencia Bancaria
            </span>
          </div>
        </div>
      </section>

      {/* Category Tiles */}
      <section className="gl-section">
        <div className="container">
          <div className="gl-sec-head">
            <div>
              <h2>Explorá por Categoría</h2>
              <p>Material sellado oficial, cartas sueltas certificadas y accesorios</p>
            </div>
            <Link to="/catalogo" className="gl-sec-link">
              Ver todo el catálogo <ArrowRight size={15} />
            </Link>
          </div>

          <div className="gl-cat-grid">
            {categories.map((cat) => (
              <Link key={cat.id} to={`/categoria/${cat.slug}`} className="gl-cat-card">
                <div className="gl-cat-media">
                  <img src={cat.imageUrl} alt={cat.name} loading="lazy" />
                </div>
                <div className="gl-cat-info">
                  <h3>{cat.name}</h3>
                  <span>Ver productos →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sealed Booster Boxes & ETBs */}
      <section className="gl-section gl-section-alt">
        <div className="container">
          <div className="gl-sec-head">
            <div>
              <h2>{settings.sealedSectionTitle || 'Material Sellado & Booster Boxes'}</h2>
              <p>Cajas cerradas de fábrica importadas de Japón y Estados Unidos</p>
            </div>
            <Link to="/categoria/pokemon-sellado" className="gl-sec-link">
              Ver más sellado <ArrowRight size={15} />
            </Link>
          </div>

          <div className="gl-prod-grid">
            {sealedBoxes.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      </section>

      {/* Singles & Promos */}
      <section className="gl-section">
        <div className="container">
          <div className="gl-sec-head">
            <div>
              <h2>{settings.singlesSectionTitle || 'Singles & Cartas Sueltas Destacadas'}</h2>
              <p>Estado Near Mint / Pack Fresh protegidas con sleeve y toploader</p>
            </div>
            <Link to="/categoria/cartas-sueltas" className="gl-sec-link">
              Ver todas las singles <ArrowRight size={15} />
            </Link>
          </div>

          <div className="gl-prod-grid">
            {singles.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      </section>

      {/* Accessories */}
      {accessories.length > 0 && (
        <section className="gl-section gl-section-alt">
          <div className="container">
            <div className="gl-sec-head">
              <div>
                <h2>{settings.accessoriesSectionTitle || 'Accesorios para Coleccionistas'}</h2>
                <p>Protegé tus cartas con Dragon Shield, Vault X y toploaders</p>
              </div>
              <Link to="/categoria/accesorios" className="gl-sec-link">
                Ver accesorios <ArrowRight size={15} />
              </Link>
            </div>

            <div className="gl-prod-grid">
              {accessories.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Community / Instagram & WhatsApp CTA */}
      <section className="gl-community">
        <div className="container gl-community-inner">
          <div>
            <span className="gl-community-tag">COMUNIDAD GRAND LINE TCG</span>
            <h2>¿Buscás una carta específica o querés encargar una caja?</h2>
            <p>
              Seguinos en Instagram <strong>{settings.instagramHandle}</strong> para enterarte de aperturas, ingresos semanales y preventas, o escribinos directo por WhatsApp.
            </p>
          </div>
          <div className="gl-community-actions">
            <a
              href={settings.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <Instagram size={18} color="#E1306C" />
              <span>Seguir en Instagram</span>
            </a>
            <a
              href={`https://wa.me/${settings.supportPhoneRaw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              <MessageCircle size={18} />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      <style>{`
        .gl-hero {
          position: relative;
          background: linear-gradient(120deg, #0F172A 0%, #1E293B 100%);
          color: #FFFFFF;
          padding: 3rem 0 3.5rem;
          overflow: hidden;
        }
        .gl-hero-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.75fr;
          gap: 2.5rem;
          align-items: center;
        }
        .gl-hero-badge {
          display: inline-block;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.22);
          color: #F8FAFC;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          padding: 0.3rem 0.75rem;
          border-radius: 6px;
          margin-bottom: 1rem;
        }
        .gl-hero-title {
          font-size: clamp(1.85rem, 3.8vw, 2.85rem);
          font-weight: 900;
          color: #FFFFFF;
          margin-bottom: 0.9rem;
          line-height: 1.15;
        }
        .gl-hero-subtitle {
          font-size: 1rem;
          color: #CBD5E1;
          line-height: 1.6;
          margin-bottom: 1.75rem;
          max-width: 560px;
        }
        .gl-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.85rem;
        }
        .gl-hero-btn-sec {
          background: rgba(255, 255, 255, 0.1);
          color: #FFFFFF;
          border: 1px solid rgba(255, 255, 255, 0.25);
        }
        .gl-hero-btn-sec:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        .gl-hero-visual {
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .gl-hero-card-img {
          max-height: 310px;
          width: auto;
          object-fit: contain;
          filter: drop-shadow(0 20px 30px rgba(0, 0, 0, 0.45));
          transition: transform 0.3s ease;
        }
        .gl-hero-card-img:hover {
          transform: scale(1.04);
        }
        .gl-hero-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.12);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.15s;
        }
        .gl-hero-arrow:hover {
          background: rgba(255, 255, 255, 0.25);
        }
        .gl-hero-prev { left: 16px; }
        .gl-hero-next { right: 16px; }
        .gl-hero-dots {
          position: absolute;
          bottom: 14px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 0.45rem;
        }
        .gl-hero-dot {
          width: 8px;
          height: 8px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.35);
          transition: all 0.25s;
        }
        .gl-hero-dot.active {
          width: 22px;
          background: #FFFFFF;
        }

        /* Info Strip */
        .gl-info-strip {
          background: #FFFFFF;
          border-bottom: 1px solid #E2E8F0;
          padding: 0.9rem 0;
        }
        .gl-info-strip-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }
        .gl-info-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: #334155;
        }

        /* Sections */
        .gl-section {
          padding: 3rem 0;
          background: #FFFFFF;
        }
        .gl-section-alt {
          background: #F8FAFC;
          border-top: 1px solid #E2E8F0;
          border-bottom: 1px solid #E2E8F0;
        }
        .gl-sec-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.75rem;
          flex-wrap: wrap;
        }
        .gl-sec-head h2 {
          font-size: 1.55rem;
          color: #0F172A;
          margin-bottom: 0.25rem;
        }
        .gl-sec-head p {
          font-size: 0.88rem;
          color: #64748B;
        }
        .gl-sec-link {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.85rem;
          font-weight: 700;
          color: #DC2626;
        }
        .gl-sec-link:hover {
          text-decoration: underline;
        }

        /* Category Grid */
        .gl-cat-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 1rem;
        }
        .gl-cat-card {
          display: flex;
          align-items: center;
          gap: 0.9rem;
          padding: 0.9rem;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          transition: all 0.2s ease;
        }
        .gl-cat-card:hover {
          border-color: #0F172A;
          box-shadow: var(--shadow-md);
          transform: translateY(-2px);
        }
        .gl-cat-media {
          width: 58px;
          height: 58px;
          border-radius: 8px;
          background: #F8FAFC;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.35rem;
          flex-shrink: 0;
        }
        .gl-cat-media img {
          max-height: 100%;
          max-width: 100%;
          object-fit: contain;
        }
        .gl-cat-info h3 {
          font-size: 0.94rem;
          color: #0F172A;
          margin-bottom: 0.15rem;
        }
        .gl-cat-info span {
          font-size: 0.76rem;
          font-weight: 600;
          color: #DC2626;
        }

        /* Product Grid */
        .gl-prod-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 1.25rem;
        }

        /* Community */
        .gl-community {
          background: #FFFFFF;
          padding: 3rem 0;
        }
        .gl-community-inner {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          padding: 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.5rem;
        }
        .gl-community-tag {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 800;
          color: #DC2626;
          letter-spacing: 0.06em;
          margin-bottom: 0.35rem;
        }
        .gl-community-inner h2 {
          font-size: 1.35rem;
          margin-bottom: 0.4rem;
        }
        .gl-community-inner p {
          font-size: 0.9rem;
          color: #475569;
          max-width: 580px;
        }
        .gl-community-actions {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        @media (max-width: 820px) {
          .gl-hero-grid {
            grid-template-columns: 1fr;
            text-align: center;
          }
          .gl-hero-actions {
            justify-content: center;
          }
          .gl-hero-card-img {
            max-height: 230px;
          }
          .gl-hero-arrow {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};
