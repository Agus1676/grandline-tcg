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
      <TopAnnouncementBar />
      <Header />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />

      {/* Floating WhatsApp Pill Button (Sunset TCG style) */}
      <a
        href={`https://wa.me/${settings.supportPhoneRaw}?text=${encodeURIComponent('¡Hola Grand Line TCG! Quería consultar por stock y disponibilidad.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 90,
          backgroundColor: '#25D366',
          color: '#FFFFFF',
          padding: '0.62rem 1.05rem',
          borderRadius: '9999px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          fontWeight: 700,
          fontSize: '0.86rem',
          boxShadow: '0 6px 20px rgba(37, 211, 102, 0.42)',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        <MessageCircle size={19} />
        <span>WhatsApp</span>
      </a>
    </div>
  );
};
