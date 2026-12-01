import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { Instagram, MessageCircle, MapPin, Lock } from 'lucide-react';
import { formatCurrencyArs } from '../../lib/utils';

export const Footer: React.FC = () => {
  const { settings } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="st-footer">
      <div className="container">
        <div className="st-footer-grid">
          {/* Col 1: Brand + Ubicación + Dólar Blue Pill */}
          <div className="st-footer-brand-col">
            <Link to="/" className="st-footer-brand" onClick={scrollToTop}>
              <div className="st-footer-logo-circle">
                <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                  <circle cx="18" cy="18" r="16" fill="#0A0A0A" stroke="#F59E0B" strokeWidth="2.5" />
                  <path d="M2 18C2 9.163 9.163 2 18 2C26.837 2 34 9.163 34 18H2Z" fill="#EA580C" />
                  <line x1="2" y1="18" x2="34" y2="18" stroke="#F59E0B" strokeWidth="2.2" />
                  <circle cx="18" cy="18" r="4.5" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="2" />
                </svg>
              </div>
              <div>
                <span className="st-footer-brand-name">{settings.storeName.toUpperCase()}</span>
                <span className="st-footer-brand-sub">ARGENTINA</span>
              </div>
            </Link>

            <p className="st-footer-desc">
              Tienda de TCG originales importados. Pokémon, One Piece y accesorios — 100% originales de Japón y USA.
            </p>

            <div className="st-footer-loc">
              <MapPin size={13} color="#F43F5E" />
              <span>Recoleta, Buenos Aires</span>
            </div>

            <div className="st-footer-blue-box">
              <span>💵 Dólar blue (venta):</span>
              <strong>{formatCurrencyArs(exchangeSettings.blueRate)}</strong>
            </div>
          </div>

          {/* Col 2: COLECCIONES */}
          <div>
            <h4 className="st-footer-heading">COLECCIONES</h4>
            <ul className="st-footer-links">
              <li><Link to="/categoria/pokemon-sellado">Pokémon Sellado</Link></li>
              <li><Link to="/categoria/cartas-sueltas">Singles & Promos</Link></li>
              <li><Link to="/categoria/one-piece-tcg">One Piece TCG</Link></li>
              <li><Link to="/categoria/preventas">Preventas 2025</Link></li>
              <li><Link to="/categoria/accesorios">Accesorios & Folios</Link></li>
              <li><Link to="/catalogo">Todo el Catálogo</Link></li>
            </ul>
          </div>

          {/* Col 3: TIENDA */}
          <div>
            <h4 className="st-footer-heading">TIENDA</h4>
            <ul className="st-footer-links">
              <li><Link to="/" onClick={scrollToTop}>Inicio</Link></li>
              <li><Link to="/catalogo">🔥 Ofertas</Link></li>
              <li><Link to="/categoria/preventas">🚀 Preventa</Link></li>
              <li>
                <a
                  href={`https://wa.me/${settings.supportPhoneRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="st-footer-green"
                >
                  <MessageCircle size={13} />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="st-footer-green"
                >
                  <Instagram size={13} />
                  <span>Instagram</span>
                </a>
              </li>
              <li>
                <Link to="/admin" className="st-footer-admin">
                  <Lock size={12} />
                  <span>Panel Admin</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: MEDIOS DE PAGO */}
          <div>
            <h4 className="st-footer-heading">MEDIOS DE PAGO</h4>
            <ul className="st-footer-links st-footer-payments">
              <li>💳 Mercado Pago (Cuotas)</li>
              <li>💸 Transferencia ({settings.transferDiscountPercent}% OFF)</li>
              <li>💵 Efectivo (ARS / USD)</li>
              <li>🚚 Envío gratis &gt; {formatCurrencyArs(settings.freeShippingThresholdArs)}</li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Signature */}
        <div className="st-footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.storeName} · Productos 100% originales importados ·{' '}
          </span>
          <a
            href="https://agustinpollan.vercel.app/#"
            target="_blank"
            rel="noopener noreferrer"
            className="st-footer-signature"
          >
            Desarrollado por <strong>{settings.developerCredit || 'Agustín Pollán'}</strong>
          </a>
        </div>
      </div>

      <style>{`
        .st-footer {
          background: #0A0A0A;
          color: #A1A1AA;
          border-top: 1px solid #1F1F1F;
          padding: 2.25rem 0 1.25rem;
          margin-top: auto;
          font-size: 0.8rem;
        }
        .st-footer-grid {
          display: grid;
          grid-template-columns: 1.45fr 1fr 1fr 1.15fr;
          gap: 2rem;
          padding-bottom: 1.75rem;
          border-bottom: 1px solid #1F1F1F;
        }
        @media (max-width: 900px) {
          .st-footer-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
          }
        }
        @media (max-width: 560px) {
          .st-footer-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }
        .st-footer-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          margin-bottom: 0.75rem;
        }
        .st-footer-logo-circle {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, #F59E0B, #EA580C);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2px;
        }
        .st-footer-brand-name {
          display: block;
          font-family: var(--font-display);
          font-size: 0.95rem;
          font-weight: 900;
          color: #FFFFFF;
          line-height: 1.1;
        }
        .st-footer-brand-sub {
          display: block;
          font-size: 0.65rem;
          font-weight: 700;
          color: #FBBF24;
          letter-spacing: 0.12em;
        }
        .st-footer-desc {
          font-size: 0.78rem;
          line-height: 1.5;
          color: #9CA3AF;
          max-width: 280px;
          margin-bottom: 0.65rem;
        }
        .st-footer-loc {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.75rem;
          color: #71717A;
          margin-bottom: 0.85rem;
        }
        .st-footer-blue-box {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 0.85rem;
          border-radius: 8px;
          background: rgba(234, 88, 12, 0.08);
          border: 1px solid rgba(234, 88, 12, 0.38);
          font-size: 0.78rem;
          color: #E4E4E7;
        }
        .st-footer-blue-box strong {
          color: #FB923C;
          font-weight: 800;
        }
        .st-footer-heading {
          font-family: var(--font-display);
          font-size: 0.76rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #FACC15;
          margin-bottom: 0.85rem;
        }
        .st-footer-links {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.48rem;
          font-size: 0.79rem;
        }
        .st-footer-links a {
          color: #A1A1AA;
          transition: color 0.15s;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }
        .st-footer-links a:hover {
          color: #FFFFFF;
        }
        .st-footer-green {
          color: #4ADE80 !important;
          font-weight: 600;
        }
        .st-footer-admin {
          color: #38BDF8 !important;
          font-weight: 600;
        }
        .st-footer-payments li {
          color: #D4D4D8;
        }
        .st-footer-bottom {
          padding-top: 1.05rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 0.35rem;
          font-size: 0.75rem;
          color: #71717A;
          text-align: center;
        }
        .st-footer-signature {
          color: #D4D4D8;
          transition: color 0.15s;
        }
        .st-footer-signature strong {
          color: #FB923C;
          font-weight: 700;
        }
        .st-footer-signature:hover strong {
          text-decoration: underline;
        }
      `}</style>
    </footer>
  );
};
