import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import {
  Instagram,
  MessageCircle,
  MapPin,
  Lock,
  CreditCard,
  Landmark,
  Banknote,
  Truck,
  DollarSign,
} from 'lucide-react';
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
          {/* Col 1: Brand + Ubicación + Dólar Blue */}
          <div className="st-footer-brand-col">
            <Link to="/" className="st-footer-brand" onClick={scrollToTop}>
              <div className="st-footer-monogram">GL</div>
              <div>
                <span className="st-footer-brand-name">{settings.storeName.toUpperCase()}</span>
                <span className="st-footer-brand-sub">TCG COLLECTIBLES · ARGENTINA</span>
              </div>
            </Link>

            <p className="st-footer-desc">
              Tienda especializada en Pokémon TCG, One Piece Card Game y accesorios de colección. Material 100% original importado de Japón y Estados Unidos.
            </p>

            <div className="st-footer-loc">
              <MapPin size={14} color="#EA580C" />
              <span>Recoleta, Buenos Aires, Argentina</span>
            </div>

            <div className="st-footer-blue-box">
              <DollarSign size={14} color="#FB923C" />
              <span>Dólar Blue (venta):</span>
              <strong>{formatCurrencyArs(exchangeSettings.blueRate)}</strong>
            </div>
          </div>

          {/* Col 2: COLECCIONES */}
          <div>
            <h4 className="st-footer-heading">COLECCIONES</h4>
            <ul className="st-footer-links">
              <li><Link to="/categoria/pokemon-sellado">Pokémon Sellado</Link></li>
              <li><Link to="/categoria/cartas-sueltas">Singles &amp; Promos</Link></li>
              <li><Link to="/categoria/one-piece-tcg">One Piece TCG</Link></li>
              <li><Link to="/categoria/preventas">Preventas 2025</Link></li>
              <li><Link to="/categoria/accesorios">Accesorios &amp; Folios</Link></li>
              <li><Link to="/catalogo">Catálogo Completo</Link></li>
            </ul>
          </div>

          {/* Col 3: TIENDA */}
          <div>
            <h4 className="st-footer-heading">TIENDA</h4>
            <ul className="st-footer-links">
              <li><Link to="/" onClick={scrollToTop}>Inicio</Link></li>
              <li><Link to="/catalogo">Ofertas</Link></li>
              <li><Link to="/categoria/preventas">Preventa</Link></li>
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
              <li>
                <CreditCard size={14} color="#94A3B8" />
                <span>Mercado Pago (Cuotas)</span>
              </li>
              <li>
                <Landmark size={14} color="#94A3B8" />
                <span>Transferencia ({settings.transferDiscountPercent}% OFF)</span>
              </li>
              <li>
                <Banknote size={14} color="#94A3B8" />
                <span>Efectivo (ARS / USD)</span>
              </li>
              <li>
                <Truck size={14} color="#94A3B8" />
                <span>Envío gratis &gt; {formatCurrencyArs(settings.freeShippingThresholdArs)}</span>
              </li>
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
          grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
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
        .st-footer-brand-col {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .st-footer-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.7rem;
          margin-bottom: 0.8rem;
        }
        .st-footer-monogram {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background: #EA580C;
          color: #FFFFFF;
          font-family: var(--font-display);
          font-size: 0.95rem;
          font-weight: 900;
          letter-spacing: 0.04em;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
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
          font-size: 0.64rem;
          font-weight: 700;
          color: #A1A1AA;
          letter-spacing: 0.1em;
          margin-top: 2px;
        }
        .st-footer-desc {
          font-size: 0.78rem;
          line-height: 1.55;
          color: #9CA3AF;
          max-width: 300px;
          margin-bottom: 0.75rem;
        }
        .st-footer-loc {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.76rem;
          color: #A1A1AA;
          margin-bottom: 0.75rem;
        }
        .st-footer-blue-box {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.42rem 0.8rem;
          border-radius: 6px;
          background: #141414;
          border: 1px solid #2A2A2A;
          font-size: 0.78rem;
          color: #E4E4E7;
        }
        .st-footer-blue-box strong {
          color: #FB923C;
          font-weight: 800;
        }
        .st-footer-heading {
          font-family: var(--font-display);
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #F59E0B;
          margin-bottom: 0.85rem;
        }
        .st-footer-links {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.52rem;
          font-size: 0.79rem;
        }
        .st-footer-links a {
          color: #A1A1AA;
          transition: color 0.15s;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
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
          display: flex;
          align-items: center;
          gap: 0.5rem;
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
