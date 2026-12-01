import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import {
  Instagram,
  MessageCircle,
  MapPin,
  Mail,
  ShieldCheck,
  Truck,
  CreditCard,
  Lock,
  ArrowUp,
} from 'lucide-react';
import { formatCurrencyArs } from '../../lib/utils';

export const Footer: React.FC = () => {
  const { settings } = useStore();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="gl-footer">
      {/* Trust Strip */}
      <div className="gl-trust-strip">
        <div className="container gl-trust-grid">
          <div className="gl-trust-item">
            <div className="gl-trust-icon"><Truck size={21} /></div>
            <div>
              <h4>Envíos Gratis a todo el país</h4>
              <p>En compras mayores a {formatCurrencyArs(settings.freeShippingThresholdArs)} por Correo Argentino o Andreani.</p>
            </div>
          </div>

          <div className="gl-trust-item">
            <div className="gl-trust-icon"><ShieldCheck size={21} /></div>
            <div>
              <h4>100% Originales & Sellados</h4>
              <p>Importación oficial de Japón y USA. Singles protegidas en sleeve + toploader.</p>
            </div>
          </div>

          <div className="gl-trust-item">
            <div className="gl-trust-icon"><CreditCard size={21} /></div>
            <div>
              <h4>Mercado Pago & {settings.transferDiscountPercent}% OFF Transferencia</h4>
              <p>Precios en USD convertidos al Dólar Blue del día. Pagá en cuotas o transferencia.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main White Footer */}
      <div className="gl-footer-white">
        <div className="container">
          <div className="gl-footer-grid">
            {/* Col 1: Brand & Social */}
            <div className="gl-footer-brand-col">
              <Link to="/" className="gl-footer-brand" onClick={scrollToTop}>
                <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                  <circle cx="18" cy="18" r="16" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
                  <path d="M2 18C2 9.163 9.163 2 18 2C26.837 2 34 9.163 34 18H2Z" fill="#DC2626" stroke="#0F172A" strokeWidth="2.5" />
                  <line x1="2" y1="18" x2="34" y2="18" stroke="#0F172A" strokeWidth="2.5" />
                  <circle cx="18" cy="18" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
                  <circle cx="18" cy="18" r="2" fill="#0F172A" />
                </svg>
                <div>
                  <span className="gl-footer-brand-title">{settings.storeName.toUpperCase()}</span>
                  <span className="gl-footer-brand-sub">Pokémon & One Piece TCG · Argentina</span>
                </div>
              </Link>

              <p className="gl-footer-desc">
                Especialistas en material sellado japonés e inglés, cartas sueltas graduables y accesorios para coleccionistas en toda la Argentina.
              </p>

              <div className="gl-footer-trust-pill">
                <ShieldCheck size={15} color="#16A34A" />
                <span>Garantía de autenticidad 100% original</span>
              </div>

              <div className="gl-footer-socials">
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="gl-footer-social-link">
                  <Instagram size={16} color="#E1306C" />
                  <span>{settings.instagramHandle}</span>
                </a>
                <a href={`https://wa.me/${settings.supportPhoneRaw}`} target="_blank" rel="noopener noreferrer" className="gl-footer-social-link">
                  <MessageCircle size={16} color="#16A34A" />
                  <span>{settings.supportPhone}</span>
                </a>
              </div>
            </div>

            {/* Col 2: Categorías */}
            <div>
              <h4 className="gl-footer-heading">Categorías</h4>
              <ul className="gl-footer-links">
                <li><Link to="/categoria/pokemon-sellado">Pokémon Sellado</Link></li>
                <li><Link to="/categoria/cartas-sueltas">Singles & Promos</Link></li>
                <li><Link to="/categoria/one-piece-tcg">One Piece Card Game</Link></li>
                <li><Link to="/categoria/preventas">Preventas 2025</Link></li>
                <li><Link to="/categoria/accesorios">Accesorios & Folios</Link></li>
                <li><Link to="/catalogo" className="gl-footer-highlight">Ver catálogo completo →</Link></li>
              </ul>
            </div>

            {/* Col 3: Compra Segura */}
            <div>
              <h4 className="gl-footer-heading">Información</h4>
              <ul className="gl-footer-links">
                <li>Envíos gratis &gt; {formatCurrencyArs(settings.freeShippingThresholdArs)}</li>
                <li>Precios en USD al Dólar Blue en vivo</li>
                <li>Despacho por Correo Argentino y Andreani</li>
                <li>Retiro coordinado en Recoleta, CABA</li>
                <li>
                  <Link to="/admin" className="gl-footer-admin">
                    <Lock size={13} />
                    <span>Acceso Administrador</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Atención y Medios de Pago */}
            <div>
              <h4 className="gl-footer-heading">Atención & Pagos</h4>
              <div className="gl-footer-info">
                <div className="gl-footer-info-row">
                  <MapPin size={16} color="#DC2626" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Buenos Aires, Argentina</strong>
                    <span>{settings.pickupAddress}</span>
                  </div>
                </div>

                <div className="gl-footer-info-row">
                  <Mail size={16} color="#0284C7" style={{ flexShrink: 0, marginTop: 2 }} />
                  <a href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>
                </div>

                <div className="gl-footer-pay-box">
                  <strong>{settings.transferDiscountPercent}% OFF por Transferencia</strong>
                  <span>Hasta {settings.installmentsCount || 6} cuotas con Mercado Pago</span>
                </div>

                <button type="button" onClick={scrollToTop} className="gl-scroll-top-btn">
                  <ArrowUp size={14} />
                  <span>Volver arriba</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Bar + Developer Signature */}
          <div className="gl-footer-bottom">
            <p className="gl-footer-copy">
              © {new Date().getFullYear()} {settings.legalName} · Todos los derechos reservados.
            </p>

            <a
              href="https://agustinpollan.vercel.app/#"
              target="_blank"
              rel="noopener noreferrer"
              className="gl-footer-signature"
            >
              <span>Desarrollado por </span>
              <strong>{settings.developerCredit || 'Agustín Pollán'}</strong>
            </a>

            <div className="gl-footer-bottom-links">
              <Link to="/catalogo">Catálogo</Link>
              <span>·</span>
              <a href={`https://wa.me/${settings.supportPhoneRaw}`} target="_blank" rel="noopener noreferrer">Contacto</a>
              <span>·</span>
              <Link to="/admin">Admin</Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .gl-footer {
          margin-top: auto;
          font-size: 0.85rem;
          color: #475569;
        }
        .gl-trust-strip {
          background: #F8FAFC;
          border-top: 1px solid #E2E8F0;
          border-bottom: 1px solid #E2E8F0;
          padding: 1rem 0;
        }
        .gl-trust-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1rem;
        }
        .gl-trust-item {
          display: flex;
          align-items: center;
          gap: 0.7rem;
        }
        .gl-trust-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          color: #0F172A;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .gl-trust-item h4 {
          font-size: 0.84rem;
          color: #0F172A;
          margin-bottom: 0.1rem;
        }
        .gl-trust-item p {
          font-size: 0.74rem;
          color: #64748B;
          line-height: 1.35;
        }
        .gl-footer-white {
          background: #FFFFFF;
          padding: 1.85rem 0 1.15rem;
        }
        .gl-footer-grid {
          display: grid;
          grid-template-columns: 1.35fr 0.95fr 1fr 1.2fr;
          gap: 1.5rem;
          padding-bottom: 1.35rem;
          border-bottom: 1px solid #E2E8F0;
        }
        @media (max-width: 960px) {
          .gl-footer-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 2rem;
          }
        }
        @media (max-width: 600px) {
          .gl-footer-grid {
            grid-template-columns: 1fr;
            gap: 1.75rem;
          }
        }
        .gl-footer-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.7rem;
          margin-bottom: 0.85rem;
        }
        .gl-footer-brand-title {
          display: block;
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 900;
          color: #0F172A;
        }
        .gl-footer-brand-sub {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          color: #DC2626;
        }
        .gl-footer-desc {
          font-size: 0.83rem;
          line-height: 1.55;
          color: #64748B;
          margin-bottom: 0.9rem;
          max-width: 320px;
        }
        .gl-footer-trust-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: #F0FDF4;
          border: 1px solid #BBF7D0;
          color: #15803D;
          font-size: 0.74rem;
          font-weight: 700;
          padding: 0.32rem 0.65rem;
          border-radius: 6px;
          margin-bottom: 1rem;
        }
        .gl-footer-socials {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }
        .gl-footer-social-link {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.83rem;
          font-weight: 600;
          color: #334155;
        }
        .gl-footer-social-link:hover {
          color: #0F172A;
        }
        .gl-footer-heading {
          font-size: 0.8rem;
          font-weight: 800;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          color: #0F172A;
          margin-bottom: 1rem;
        }
        .gl-footer-links {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          font-size: 0.83rem;
          color: #64748B;
        }
        .gl-footer-links a:hover {
          color: #0F172A;
        }
        .gl-footer-highlight {
          color: #DC2626 !important;
          font-weight: 700;
        }
        .gl-footer-admin {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          color: #0284C7 !important;
          font-weight: 700;
          margin-top: 0.25rem;
        }
        .gl-footer-info {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          font-size: 0.82rem;
        }
        .gl-footer-info-row {
          display: flex;
          gap: 0.55rem;
          align-items: flex-start;
        }
        .gl-footer-info-row strong {
          display: block;
          color: #0F172A;
        }
        .gl-footer-info-row span {
          color: #64748B;
          font-size: 0.78rem;
        }
        .gl-footer-pay-box {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 8px;
          padding: 0.65rem 0.85rem;
        }
        .gl-footer-pay-box strong {
          display: block;
          color: #16A34A;
          font-size: 0.82rem;
        }
        .gl-footer-pay-box span {
          font-size: 0.76rem;
          color: #475569;
        }
        .gl-scroll-top-btn {
          align-self: flex-start;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.4rem 0.75rem;
          border-radius: 6px;
          border: 1px solid #E2E8F0;
          background: #FFFFFF;
          color: #334155;
          font-size: 0.78rem;
          font-weight: 700;
          transition: all 0.15s;
        }
        .gl-scroll-top-btn:hover {
          border-color: #0F172A;
          color: #0F172A;
        }
        .gl-footer-bottom {
          padding-top: 0.95rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          font-size: 0.76rem;
          color: #64748B;
        }
        .gl-footer-signature {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          padding: 0.28rem 0.75rem;
          border-radius: 9999px;
          color: #334155;
          transition: all 0.15s ease;
        }
        .gl-footer-signature:hover {
          border-color: #0F172A;
          background: #0F172A;
          color: #FFFFFF;
        }
        .gl-footer-signature strong {
          color: #0F172A;
          font-weight: 800;
        }
        .gl-footer-signature:hover strong {
          color: #FFFFFF;
        }
        .gl-footer-bottom-links {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .gl-footer-bottom-links a:hover {
          color: #0F172A;
        }
        @media (max-width: 640px) {
          .gl-footer-bottom {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>
    </footer>
  );
};
