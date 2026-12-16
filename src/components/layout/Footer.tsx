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
              <img src="/logo.png" alt={settings.storeName} className="st-footer-logo-img" />
              <div>
                <span className="st-footer-brand-name">{settings.storeName.toUpperCase()}</span>
                <span className="st-footer-brand-sub">COLLECTIBLES · ARGENTINA</span>
              </div>
            </Link>

            <p className="st-footer-desc">
              Material sellado japonés e inglés, singles graduables y accesorios para coleccionistas. Productos 100% originales.
            </p>

            <div className="st-footer-meta-list">
              <div className="st-footer-meta-item">
                <MapPin size={14} />
                <span>Recoleta, Buenos Aires</span>
              </div>
              <div className="st-footer-blue-inline">
                <span>Dólar Blue (venta):</span>
                <strong>{formatCurrencyArs(exchangeSettings.blueRate)} ARS</strong>
              </div>
            </div>
          </div>

          {/* Col 2: Colecciones */}
          <div>
            <h4 className="st-footer-heading">Colecciones</h4>
            <ul className="st-footer-links">
              <li><Link to="/categoria/pokemon">Pokémon</Link></li>
              <li><Link to="/categoria/one-piece">One Piece</Link></li>
              <li><Link to="/categoria/sellados">Sellados</Link></li>
              <li><Link to="/categoria/singles">Singles (Sueltas)</Link></li>
              <li><Link to="/categoria/graduadas">Graduadas (PSA)</Link></li>
              <li><Link to="/categoria/accesorios">Accesorios</Link></li>
              <li><Link to="/catalogo">Catálogo Completo</Link></li>
            </ul>
          </div>

          {/* Col 3: Tienda */}
          <div>
            <h4 className="st-footer-heading">Tienda</h4>
            <ul className="st-footer-links">
              <li><Link to="/" onClick={scrollToTop}>Inicio</Link></li>
              <li><Link to="/catalogo">Ofertas</Link></li>
              <li><Link to="/categoria/preventas">Preventa</Link></li>
              <li><Link to="/guia-estados" onClick={scrollToTop}>Guía de Estados (NM / LP / MP)</Link></li>
              <li><Link to="/seguimiento" onClick={scrollToTop}>Seguimiento de Pedidos</Link></li>
              <li>
                <a href={`https://wa.me/${settings.supportPhoneRaw}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={13} />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer">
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

          {/* Col 4: Medios de Pago */}
          <div>
            <h4 className="st-footer-heading">Medios de Pago</h4>
            <ul className="st-footer-links st-footer-payments">
              <li>
                <CreditCard size={14} />
                <span>Mercado Pago (Cuotas)</span>
              </li>
              <li>
                <Landmark size={14} />
                <span>Transferencia Bancaria</span>
              </li>
              <li>
                <Banknote size={14} />
                <span>5% OFF (+USD 300 y 2+ prod.)</span>
              </li>
              <li>
                <Truck size={14} />
                <span>Envío gratis en CABA &gt; {formatCurrencyArs(settings.freeShippingThresholdArs)}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="st-footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.storeName} · Todos los derechos reservados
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
          background: #0B1E3A;
          color: rgba(246, 231, 200, 0.78);
          border-top: 2px solid #F5B02E;
          box-shadow: 0 -6px 24px rgba(11, 30, 58, 0.25);
          padding: 2.25rem 0 1.25rem;
          margin-top: auto;
          font-size: 0.8rem;
        }
        .st-footer-grid {
          display: grid;
          grid-template-columns: 1.45fr 1fr 1fr 1.2fr;
          gap: 2.25rem;
          padding-bottom: 1.75rem;
          border-bottom: 1px solid #1C1C1E;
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
          gap: 0.65rem;
          margin-bottom: 0.75rem;
        }
        .st-footer-logo-img {
          width: 46px;
          height: 46px;
          object-fit: contain;
          flex-shrink: 0;
        }
        .st-footer-brand-name {
          display: block;
          font-family: var(--font-display);
          font-size: 0.92rem;
          font-weight: 800;
          color: #FFFFFF;
          line-height: 1.1;
          letter-spacing: 0.02em;
        }
        .st-footer-brand-sub {
          display: block;
          font-size: 0.62rem;
          font-weight: 600;
          color: #71717A;
          letter-spacing: 0.1em;
          margin-top: 2px;
        }
        .st-footer-desc {
          font-size: 0.78rem;
          line-height: 1.55;
          color: #71717A;
          max-width: 290px;
          margin-bottom: 0.85rem;
        }
        .st-footer-meta-list {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          font-size: 0.77rem;
        }
        .st-footer-meta-item {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          color: #A1A1AA;
        }
        .st-footer-blue-inline {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          color: #A1A1AA;
        }
        .st-footer-blue-inline strong {
          color: #FFFFFF;
          font-weight: 700;
        }
        .st-footer-heading {
          font-family: var(--font-display);
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #FFFFFF;
          margin-bottom: 0.9rem;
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
        .st-footer-admin {
          color: #71717A !important;
        }
        .st-footer-admin:hover {
          color: #FFFFFF !important;
        }
        .st-footer-payments li {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #A1A1AA;
        }
        .st-footer-bottom {
          padding-top: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.5rem;
          font-size: 0.75rem;
          color: #52525B;
        }
        .st-footer-signature {
          color: #71717A;
          transition: color 0.15s;
        }
        .st-footer-signature strong {
          color: #D4D4D8;
          font-weight: 600;
        }
        .st-footer-signature:hover,
        .st-footer-signature:hover strong {
          color: #FFFFFF;
        }
        @media (max-width: 600px) {
          .st-footer-bottom {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>
    </footer>
  );
};
