import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  TrendingUp,
  Settings,
  ExternalLink,
  Menu,
  X,
  Boxes,
  BarChart3,
} from 'lucide-react';
import { formatCurrencyArs } from '../../lib/utils';

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const { settings: exchangeSettings } = useExchangeRate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard & Estadísticas', path: '/admin', icon: LayoutDashboard },
    { label: 'Cotización Dólar Blue', path: '/admin/dolar', icon: TrendingUp },
    { label: 'Productos & Cartas', path: '/admin/productos', icon: Package },
    { label: 'Control de Stock', path: '/admin/stock', icon: Boxes },
    { label: 'Pedidos & Ventas', path: '/admin/pedidos', icon: ShoppingBag },
    { label: 'Reportes & CSV', path: '/admin/reportes', icon: BarChart3 },
    { label: 'Editor Web & Config', path: '/admin/configuracion', icon: Settings },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC', color: '#0F172A' }}>
      {/* Mobile Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.85rem 1.25rem',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 60,
        }}
        className="admin-mobile-header"
      >
        <span style={{ fontWeight: 800 }}>Grand Line Admin</span>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ color: '#FFFFFF' }}>
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Dark Sidebar */}
      <aside
        style={{
          width: '260px',
          backgroundColor: '#0F172A',
          color: '#E2E8F0',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 70,
          transition: 'transform 0.25s ease',
        }}
        className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}
      >
        <div style={{ padding: '1.35rem', borderBottom: '1px solid #1E293B' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>
            GRAND LINE TCG
          </div>
          <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginTop: '0.2rem' }}>
            Panel Administrador
          </div>
        </div>

        <div style={{ padding: '0.9rem 1.25rem', backgroundColor: '#1E293B', borderBottom: '1px solid #334155' }}>
          <div style={{ fontSize: '0.7rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
            Dólar Blue Activo
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#38BDF8', marginTop: '0.1rem' }}>
            {formatCurrencyArs(exchangeSettings.blueRate)} ARS
          </div>
          <div style={{ fontSize: '0.7rem', color: exchangeSettings.isAuto ? '#4ADE80' : '#FBBF24' }}>
            {exchangeSettings.isAuto ? '● Automático (dolarapi)' : '● Fijado Manualmente'}
          </div>
        </div>

        <nav style={{ padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.7rem',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '8px',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  backgroundColor: isActive ? '#DC2626' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#CBD5E1',
                  transition: 'background 0.15s',
                }}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid #1E293B' }}>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.68rem',
              backgroundColor: '#1E293B',
              borderRadius: '8px',
              color: '#FFFFFF',
              fontSize: '0.84rem',
              fontWeight: 600,
            }}
          >
            <span>Ver Tienda Pública</span>
            <ExternalLink size={15} />
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', minWidth: 0 }} className="admin-main">
        <Outlet />
      </main>

      <style>{`
        @media (max-width: 900px) {
          .admin-mobile-header { display: flex !important; }
          .admin-sidebar {
            position: fixed !important;
            top: 52px;
            bottom: 0;
            left: 0;
            transform: translateX(-100%);
          }
          .admin-sidebar.open { transform: translateX(0) !important; }
          .admin-main { padding: 4.5rem 1rem 2rem !important; }
        }
        @media (min-width: 901px) {
          .admin-mobile-header { display: none !important; }
          .admin-sidebar {
            position: sticky !important;
            top: 0;
            height: 100vh;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
};
