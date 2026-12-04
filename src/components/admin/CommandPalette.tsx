import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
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
  ArrowRight,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface CommandEntry {
  id: string;
  group: 'Navegación' | 'Productos & Cartas' | 'Pedidos' | 'Clientes';
  title: string;
  subtitle: string;
  badge?: string;
  to: string;
  icon: React.ReactNode;
}

const ADMIN_ROUTES: Array<{ title: string; subtitle: string; to: string; icon: React.ReactNode }> = [
  { title: 'Dashboard Ejecutivo', subtitle: 'KPIs, ganancia neta, gráficos y alertas', to: '/admin', icon: <LayoutDashboard size={15} /> },
  { title: 'Cotización & Precios Masivos', subtitle: 'Dólar Blue API, spread, aumentos y rollback', to: '/admin/dolar', icon: <DollarSign size={15} /> },
  { title: 'Productos & Cartas TCG', subtitle: 'Catálogo, rarezas, costos y edición inline', to: '/admin/productos', icon: <Package size={15} /> },
  { title: 'Control de Stock', subtitle: 'Alertas críticas y reposición rápida', to: '/admin/stock', icon: <Boxes size={15} /> },
  { title: 'Pedidos & Ventas', subtitle: 'Pipeline Kanban, remitos y venta manual', to: '/admin/pedidos', icon: <ShoppingBag size={15} /> },
  { title: 'Base de Clientes (CRM)', subtitle: 'VIPs, mayoristas, historial y notas', to: '/admin/clientes', icon: <Users size={15} /> },
  { title: 'Marketing, Cupones & Promos', subtitle: 'Códigos de descuento y barra superior', to: '/admin/marketing', icon: <Megaphone size={15} /> },
  { title: 'Editor Visual CMS', subtitle: 'Secciones de Home, banner e institucional', to: '/admin/cms', icon: <LayoutTemplate size={15} /> },
  { title: 'Logística & Medios de Pago', subtitle: 'Zonas de envío, Mercado Pago y transferencia', to: '/admin/logistica', icon: <Truck size={15} /> },
  { title: 'Reportes Contables & CSV', subtitle: 'Rentabilidad, stock valorizado y auditoría', to: '/admin/reportes', icon: <BarChart3 size={15} /> },
  { title: 'Configuración, SEO & Roles', subtitle: 'Pixels, usuarios y modo mantenimiento', to: '/admin/configuracion', icon: <Settings size={15} /> },
];

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { products, orders, customers } = useStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setQuery('');
      setSelectedIndex(0);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const entries = useMemo<CommandEntry[]>(() => {
    const q = query.trim().toLowerCase();

    const routeItems: CommandEntry[] = ADMIN_ROUTES.map((r) => ({
      id: `route-${r.to}`,
      group: 'Navegación',
      title: r.title,
      subtitle: r.subtitle,
      to: r.to,
      icon: r.icon,
    }));

    const productItems: CommandEntry[] = products.map((p) => ({
      id: `prod-${p.id}`,
      group: 'Productos & Cartas',
      title: p.name,
      subtitle: `${p.game} • ${p.expansion} • Stock: ${p.stock} u.`,
      badge: formatCurrencyUsd(p.priceUsd),
      to: `/admin/productos?search=${encodeURIComponent(p.sku || p.name)}`,
      icon: <Package size={15} />,
    }));

    const orderItems: CommandEntry[] = orders.map((o) => ({
      id: `ord-${o.id}`,
      group: 'Pedidos',
      title: `Pedido #${o.orderNumber} — ${o.customerName}`,
      subtitle: `${o.paymentMethod} • ${o.fulfillmentStatus}`,
      badge: formatCurrencyArs(o.totalArs),
      to: `/admin/pedidos?order=${encodeURIComponent(o.id)}`,
      icon: <ShoppingBag size={15} />,
    }));

    const customerItems: CommandEntry[] = customers.map((c) => ({
      id: `cust-${c.id}`,
      group: 'Clientes',
      title: c.name,
      subtitle: `${c.email} • ${c.ordersCount} pedidos`,
      badge: formatCurrencyArs(c.totalSpentArs),
      to: `/admin/clientes?search=${encodeURIComponent(c.name)}`,
      icon: <Users size={15} />,
    }));

    const all = [...routeItems, ...orderItems, ...productItems, ...customerItems];
    if (!q) {
      return [...routeItems.slice(0, 6), ...orderItems.slice(0, 3), ...productItems.slice(0, 3)];
    }

    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.badge && item.badge.toLowerCase().includes(q))
      )
      .slice(0, 14);
  }, [query, products, orders, customers]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (entry: CommandEntry) => {
    onClose();
    navigate(entry.to);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (entries.length ? (prev + 1) % entries.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (entries.length ? (prev - 1 + entries.length) % entries.length : 0));
    } else if (e.key === 'Enter' && entries[selectedIndex]) {
      e.preventDefault();
      handleSelect(entries[selectedIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="adm-dialog"
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 16px',
          borderBottom: '1px solid var(--adm-border, #E2E8F0)',
        }}
      >
        <Search size={16} style={{ color: 'var(--adm-muted, #64748B)', flexShrink: 0 }} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Buscar pedidos (#GL-...), cartas, SKU, clientes o módulos..."
          aria-label="Buscador global del panel"
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontSize: 13.5,
            color: 'inherit',
          }}
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar buscador"
          className="adm-btn-ghost"
          style={{ padding: 4, borderRadius: 6 }}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ maxHeight: 380, overflowY: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {entries.length === 0 ? (
          <div style={{ padding: '36px 16px', textAlign: 'center', color: 'var(--adm-muted, #64748B)', fontSize: 12.5 }}>
            No encontramos resultados para &ldquo;{query}&rdquo;.
          </div>
        ) : (
          entries.map((entry, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleSelect(entry)}
                onMouseEnter={() => setSelectedIndex(idx)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '8px 10px',
                  borderRadius: 9,
                  textAlign: 'left',
                  background: isSelected ? 'var(--adm-surface-2, #F1F5F9)' : 'transparent',
                  color: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: '1px solid var(--adm-border, #E2E8F0)',
                      background: 'var(--adm-surface, #FFFFFF)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      color: isSelected ? '#DC2626' : 'var(--adm-muted, #64748B)',
                    }}
                  >
                    {entry.icon}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {entry.title}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--adm-muted, #64748B)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {entry.group} • {entry.subtitle}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  {entry.badge && (
                    <span className="adm-badge adm-badge-neutral adm-num">{entry.badge}</span>
                  )}
                  <ArrowRight size={14} style={{ color: isSelected ? '#DC2626' : '#94A3B8' }} />
                </div>
              </button>
            );
          })
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 14px',
          borderTop: '1px solid var(--adm-border, #E2E8F0)',
          background: 'var(--adm-surface-2, #F1F5F9)',
          fontSize: 11,
          color: 'var(--adm-muted, #64748B)',
        }}
      >
        <div style={{ display: 'flex', gap: 12 }}>
          <span><kbd className="adm-kbd">↑↓</kbd> navegar</span>
          <span><kbd className="adm-kbd">Enter</kbd> abrir</span>
        </div>
        <span><kbd className="adm-kbd">Esc</kbd> cerrar</span>
      </div>
    </dialog>
  );
}
