import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  DollarSign,
  Package,
  Boxes,
  ShoppingBag,
  Users,
  Megaphone,
  LayoutTemplate,
  Truck,
  BarChart3,
  Settings,
  ExternalLink,
  Menu,
  X,
  Search,
  Bell,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  AlertTriangle,
  LogOut,
} from 'lucide-react';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { useStore } from '../../context/StoreContext';
import { formatCurrencyArs } from '../../lib/utils';
import { CommandPalette } from '../admin/CommandPalette';
import { AdminLogin } from '../../pages/admin/AdminLogin';
import { AdminRole } from '../../types';
import '../../styles/admin.css';

interface NavGroup {
  label: string;
  items: Array<{
    to: string;
    label: string;
    icon: React.ReactNode;
    exact?: boolean;
    badge?: number;
    roles: AdminRole[];
  }>;
}

export function AdminLayout() {
  const { settings: exchangeSettings } = useExchangeRate();
  const { orders, products, activeAdminUser, adminSession, logoutAdmin, auditLogs, settings } = useStore();
  const location = useLocation();

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return (localStorage.getItem('grandline_admin_theme') as 'light' | 'dark') || 'light';
    } catch {
      return 'light';
    }
  });
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('grandline_admin_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pendingOrdersCount = orders.filter(
    (o) => o.paymentStatus === 'pending' || o.fulfillmentStatus === 'unfulfilled' || o.fulfillmentStatus === 'preparing'
  ).length;
  const lowStockCount = products.filter((p) => p.stock <= (p.minStockAlert ?? 3)).length;

  const navGroups = useMemo<NavGroup[]>(
    () => [
      {
        label: 'Operación',
        items: [
          {
            to: '/admin',
            label: 'Dashboard',
            icon: <LayoutDashboard size={16} />,
            exact: true,
            roles: ['admin_total', 'deposito', 'editor_catalogo'],
          },
          {
            to: '/admin/pedidos',
            label: 'Pedidos & Ventas',
            icon: <ShoppingBag size={16} />,
            badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
            roles: ['admin_total', 'deposito'],
          },
          {
            to: '/admin/clientes',
            label: 'Clientes (CRM)',
            icon: <Users size={16} />,
            roles: ['admin_total'],
          },
        ],
      },
      {
        label: 'Catálogo & Precios',
        items: [
          {
            to: '/admin/productos',
            label: 'Productos & Cartas',
            icon: <Package size={16} />,
            roles: ['admin_total', 'editor_catalogo'],
          },
          {
            to: '/admin/stock',
            label: 'Control de Stock',
            icon: <Boxes size={16} />,
            badge: lowStockCount > 0 ? lowStockCount : undefined,
            roles: ['admin_total', 'deposito', 'editor_catalogo'],
          },
          {
            to: '/admin/dolar',
            label: 'Dólar & Precios Masivos',
            icon: <DollarSign size={16} />,
            roles: ['admin_total'],
          },
        ],
      },
      {
        label: 'Crecimiento & Web',
        items: [
          {
            to: '/admin/marketing',
            label: 'Marketing & Cupones',
            icon: <Megaphone size={16} />,
            roles: ['admin_total', 'editor_catalogo'],
          },
          {
            to: '/admin/cms',
            label: 'Editor Visual CMS',
            icon: <LayoutTemplate size={16} />,
            roles: ['admin_total', 'editor_catalogo'],
          },
          {
            to: '/admin/logistica',
            label: 'Logística & Pagos',
            icon: <Truck size={16} />,
            roles: ['admin_total'],
          },
        ],
      },
      {
        label: 'Inteligencia & Sistema',
        items: [
          {
            to: '/admin/reportes',
            label: 'Reportes & Auditoría',
            icon: <BarChart3 size={16} />,
            roles: ['admin_total'],
          },
          {
            to: '/admin/configuracion',
            label: 'Config, SEO & Roles',
            icon: <Settings size={16} />,
            roles: ['admin_total'],
          },
        ],
      },
    ],
    [pendingOrdersCount, lowStockCount]
  );

  const notifications = useMemo(() => {
    const items: Array<{ id: string; title: string; detail: string; to: string; level: 'danger' | 'warning' }> = [];
    orders
      .filter((o) => o.paymentStatus === 'pending')
      .slice(0, 3)
      .forEach((o) => {
        items.push({
          id: `pay-${o.id}`,
          title: `Pago pendiente #${o.orderNumber}`,
          detail: `${o.customerName} • ${formatCurrencyArs(o.totalArs)}`,
          to: `/admin/pedidos?order=${encodeURIComponent(o.id)}`,
          level: 'warning',
        });
      });
    products
      .filter((p) => p.stock <= (p.minStockAlert ?? 3))
      .slice(0, 3)
      .forEach((p) => {
        items.push({
          id: `stk-${p.id}`,
          title: `Stock crítico: ${p.stock} u.`,
          detail: p.name,
          to: '/admin/stock',
          level: 'danger',
        });
      });
    auditLogs
      .filter((a) => a.action.includes('FAILED') || a.action.includes('LOCKED') || a.action.includes('INVALID'))
      .slice(0, 3)
      .forEach((a) => {
        items.push({
          id: `sec-${a.id}`,
          title: `Alerta de seguridad: ${a.action}`,
          detail: `${a.userEmail || a.ip || 'Origen desconocido'}`,
          to: '/admin/reportes',
          level: 'danger',
        });
      });
    return items;
  }, [orders, products, auditLogs]);

  if (adminSession.loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0B1120', color: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>
        Verificando sesión segura...
      </div>
    );
  }

  if (!adminSession.authenticated) {
    return <AdminLogin />;
  }

  return (
    <div className="adm-root" data-admin-theme={theme}>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 6, 23, 0.55)',
            zIndex: 35,
          }}
        />
      )}

      <aside className={`adm-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="adm-sidebar-header">
          <div className="adm-brand">
            <div className="adm-brand-mark">GL</div>
            {!collapsed && (
              <div className="adm-brand-text">
                <div className="adm-brand-title">GRAND LINE TCG</div>
                <div className="adm-brand-sub">Control Center</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
            className="adm-hide-sm"
            style={{ color: '#64748B', padding: 4, borderRadius: 6 }}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú"
            className="adm-mobile-only"
            style={{ color: '#94A3B8', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="adm-sidebar-nav" aria-label="Navegación administrativa">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) => item.roles.includes(activeAdminUser.role));
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label}>
                {!collapsed && <div className="adm-nav-group-label">{group.label}</div>}
                <div className="adm-nav-list">
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.exact}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) => `adm-nav-link ${isActive ? 'active' : ''}`}
                    >
                      <span style={{ flexShrink: 0, display: 'inline-flex' }}>{item.icon}</span>
                      {!collapsed && <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
                      {!collapsed && item.badge !== undefined && (
                        <span className="adm-nav-badge adm-num">{item.badge}</span>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="adm-sidebar-footer">
          {!collapsed && (
            <div
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid #1E293B',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 10.5, color: '#94A3B8', fontWeight: 600 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <ShieldCheck size={12} color="#10B981" />
                  {activeAdminUser.totpEnabled ? '2FA Activo' : 'Sesión RBAC'}
                </span>
                <span style={{ color: '#F59E0B', fontWeight: 700 }}>
                  {activeAdminUser.role === 'admin_total' ? 'SuperAdmin' : activeAdminUser.role === 'deposito' ? 'Operador' : 'Editor'}
                </span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#F8FAFC', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeAdminUser.name}
              </div>
              <button
                type="button"
                onClick={logoutAdmin}
                className="adm-btn adm-btn-secondary adm-btn-sm"
                style={{ width: '100%', background: 'rgba(220,38,38,0.12)', color: '#FCA5A5', borderColor: 'rgba(220,38,38,0.3)' }}
              >
                <LogOut size={12} /> Cerrar Sesión
              </button>
            </div>
          )}

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="adm-nav-link"
            style={{
              justifyContent: collapsed ? 'center' : 'flex-start',
              background: 'rgba(255,255,255,0.05)',
              color: '#E2E8F0',
            }}
          >
            <ExternalLink size={15} />
            {!collapsed && <span>Vista Previa Tienda</span>}
          </Link>
        </div>
      </aside>

      <div className="adm-main-col">
        <header className="adm-topbar no-print">
          <div className="adm-topbar-left">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú lateral"
              className="adm-icon-btn adm-mobile-only"
            >
              <Menu size={17} />
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="adm-cmd-btn"
              aria-label="Abrir buscador rápido Command K"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Search size={14} />
                <span className="adm-hide-sm">Buscar pedido, carta, cliente...</span>
                <span className="adm-mobile-only">Buscar...</span>
              </span>
              <kbd className="adm-kbd adm-hide-sm">Ctrl K</kbd>
            </button>

            {settings.maintenanceMode && (
              <Link to="/admin/configuracion" className="adm-badge adm-badge-danger">
                <AlertTriangle size={12} />
                <span>Mantenimiento ON</span>
              </Link>
            )}
          </div>

          <div className="adm-topbar-right">
            <Link to="/admin/dolar" className="adm-blue-pill adm-num" title="Configurar Dólar Blue">
              <span className="adm-dot-live" />
              <span className="adm-hide-sm">Blue:</span>
              <strong>{formatCurrencyArs(exchangeSettings.blueRate)}</strong>
            </Link>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="adm-icon-btn"
                aria-label="Ver notificaciones"
              >
                <Bell size={16} />
                {notifications.length > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 5,
                      right: 6,
                      width: 7,
                      height: 7,
                      borderRadius: 999,
                      background: '#DC2626',
                    }}
                  />
                )}
              </button>

              {notifOpen && (
                <div
                  className="adm-card"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 42,
                    width: 300,
                    zIndex: 50,
                    boxShadow: 'var(--adm-shadow-lg)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      padding: '10px 14px',
                      borderBottom: '1px solid var(--adm-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontWeight: 700,
                      fontSize: 12,
                    }}
                  >
                    <span>Alertas en Tiempo Real</span>
                    <span className="adm-badge adm-badge-neutral adm-num">{notifications.length}</span>
                  </div>
                  <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <p style={{ padding: 16, textAlign: 'center', color: 'var(--adm-muted)', fontSize: 12 }}>
                        Todo al día. Sin alertas pendientes.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={n.to}
                          onClick={() => setNotifOpen(false)}
                          style={{
                            display: 'block',
                            padding: '10px 14px',
                            borderBottom: '1px solid var(--adm-border)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span
                              style={{
                                width: 6,
                                height: 6,
                                borderRadius: 999,
                                background: n.level === 'danger' ? '#DC2626' : '#D97706',
                              }}
                            />
                            <span style={{ fontWeight: 600, fontSize: 12 }}>{n.title}</span>
                          </div>
                          <p style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 2 }}>{n.detail}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              className="adm-icon-btn"
              aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
              title={theme === 'light' ? 'Modo Oscuro' : 'Modo Claro'}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn-secondary adm-btn-sm adm-hide-sm"
            >
              <ExternalLink size={13} />
              <span>Ver Tienda</span>
            </Link>
          </div>
        </header>

        <main className="adm-content">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
