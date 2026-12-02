import React from 'react';
import { Outlet } from 'react-router-dom';
import { TopAnnouncementBar } from './TopAnnouncementBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const StoreLayout: React.FC = () => {
  const { settings } = useStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>
      <TopAnnouncementBar />
      <Header />
      <main id="main-content" tabIndex={-1} style={{ flex: 1, outline: 'none' }}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />

      {/* Floating WhatsApp Pill Button */}
      <a
        href={`https://wa.me/${settings.supportPhoneRaw}?text=${encodeURIComponent('¡Hola Grand Line TCG! Quería consultar por stock y disponibilidad.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        className="st-wa-float"
      >
        <MessageCircle size={19} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      <style>{`
        .st-wa-float {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 45;
          background-color: #16A34A;
          color: #FFFFFF;
          padding: 0.62rem 1.05rem;
          border-radius: 9999px;
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-weight: 700;
          font-size: 0.86rem;
          box-shadow: 0 6px 20px rgba(22, 163, 74, 0.38);
          transition: transform 0.2s ease, background-color 0.15s ease;
        }
        .st-wa-float:hover {
          background-color: #15803D;
          transform: translateY(-2px);
        }
        @media (prefers-reduced-motion: reduce) {
          .st-wa-float {
            transition: background-color 0.15s ease;
          }
          .st-wa-float:hover {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
};
