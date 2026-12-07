import React from 'react';
import { Outlet } from 'react-router-dom';
import { TopAnnouncementBar } from './TopAnnouncementBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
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

      {/* Floating Official Neon WhatsApp Pill Button */}
      <a
        href={`https://wa.me/${settings.supportPhoneRaw}?text=${encodeURIComponent('¡Hola Grand Line TCG! Quería consultar por stock y disponibilidad.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        className="st-wa-float"
      >
        <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            fill="#FFFFFF"
            d="M16.01 3.2C8.94 3.2 3.2 8.94 3.2 16.01c0 2.26.59 4.46 1.71 6.4L3.08 29l6.76-1.77a12.76 12.76 0 0 0 6.17 1.59h.01c7.07 0 12.81-5.74 12.81-12.81 0-3.42-1.33-6.64-3.75-9.06A12.72 12.72 0 0 0 16.01 3.2Zm7.47 18.23c-.32.9-1.85 1.72-2.55 1.83-.66.1-1.5.14-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.67-6.4-5.57-6.59-5.83-.19-.26-1.57-2.09-1.57-3.99 0-1.9.99-2.83 1.34-3.22.35-.39.77-.49 1.03-.49.26 0 .51.01.74.02.24.01.56-.09.88.67.32.77 1.1 2.67 1.2 2.86.1.19.16.42.03.68-.13.26-.19.42-.39.65-.19.23-.41.51-.58.68-.19.19-.39.4-.17.79.23.39 1 1.65 2.15 2.67 1.48 1.32 2.72 1.73 3.11 1.92.39.19.61.16.84-.1.23-.26.97-1.13 1.23-1.52.26-.39.51-.32.87-.19.35.13 2.26 1.07 2.64 1.26.39.19.65.29.74.45.1.16.1.93-.22 1.83Z"
          />
        </svg>
        <span>WhatsApp</span>
      </a>

      <style>{`
        .st-wa-float {
          position: fixed;
          bottom: 22px;
          right: 22px;
          z-index: 45;
          background: linear-gradient(135deg, #25D366 0%, #00E676 100%);
          color: #FFFFFF;
          padding: 0.68rem 1.2rem;
          border-radius: 9999px;
          border: 1.5px solid rgba(255, 255, 255, 0.55);
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          font-family: 'Space Grotesk', var(--font-display), sans-serif;
          font-weight: 700;
          font-size: 0.92rem;
          letter-spacing: 0.02em;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
          box-shadow: 0 0 20px rgba(37, 211, 102, 0.72), 0 0 40px rgba(0, 230, 118, 0.35), 0 8px 20px rgba(0, 0, 0, 0.25);
          transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
        }
        .st-wa-float:hover {
          filter: brightness(1.06);
          box-shadow: 0 0 26px rgba(37, 211, 102, 0.95), 0 0 50px rgba(0, 230, 118, 0.55);
          transform: translateY(-2px) scale(1.03);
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
