import React, { useMemo, useState } from 'react';
import { Boxes, AlertTriangle, Plus, Minus, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';
import { useToast } from '../../components/admin/ToastContext';

export function AdminStock() {
  const { products, updateProduct, stockMovements } = useStore();
  const { usdToArs } = useExchangeRate();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (onlyLow && p.stock > (p.minStockAlert ?? 3)) return false;
        if (!q) return true;
        return p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      })
      .sort((a, b) => a.stock - b.stock);
  }, [products, search, onlyLow]);

  const totalUnits = products.reduce((acc, p) => acc + p.stock, 0);
  const criticalCount = products.filter((p) => p.stock <= (p.minStockAlert ?? 3)).length;
  const outCount = products.filter((p) => p.stock === 0).length;

  const adjust = (id: string, name: string, nextStock: number, delta: number) => {
    const safe = Math.max(0, nextStock);
    updateProduct(id, { stock: safe }, delta > 0 ? 'reposicion' : 'ajuste_admin');
    showToast(`Stock actualizado: ${name}`, {
      type: 'info',
      description: `Nuevo stock: ${safe} unidades.`,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Control de Stock & Reposición</h1>
          <p className="adm-page-sub">
            Ajuste rápido de inventario físico, umbrales críticos y registro de movimientos.
          </p>
        </div>
      </div>

      <div className="adm-grid-3">
        <div className="adm-card adm-card-pad">
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase' }}>
            Unidades Totales
          </div>
          <div className="adm-num" style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{totalUnits} u.</div>
        </div>
        <div className="adm-card adm-card-pad">
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase' }}>
            Stock Crítico
          </div>
          <div className="adm-num" style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: '#D97706' }}>
            {criticalCount} ítems
          </div>
        </div>
        <div className="adm-card adm-card-pad">
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase' }}>
            Agotados (0 u.)
          </div>
          <div className="adm-num" style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: '#DC2626' }}>
            {outCount} ítems
          </div>
        </div>
      </div>

      <div className="adm-card adm-card-pad" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--adm-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar carta o SKU..."
            aria-label="Buscar en control de stock"
            className="adm-input"
            style={{ paddingLeft: 32 }}
          />
        </div>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
          <input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} />
          <AlertTriangle size={14} color="#D97706" /> Mostrar solo stock crítico
        </label>
      </div>

      <div className="adm-card" style={{ overflow: 'hidden' }}>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>SKU</th>
                <th>Precio</th>
                <th>Mínimo</th>
                <th>Stock Actual</th>
                <th style={{ textAlign: 'right' }}>Ajuste Rápido</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const isLow = p.stock <= (p.minStockAlert ?? 3);
                return (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{p.game} • {p.expansion}</div>
                    </td>
                    <td className="adm-num" style={{ fontSize: 12 }}>{p.sku || '—'}</td>
                    <td className="adm-num">
                      <div style={{ fontWeight: 700 }}>{formatCurrencyUsd(p.priceUsd)}</div>
                      <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{formatCurrencyArs(usdToArs(p.priceUsd))}</div>
                    </td>
                    <td className="adm-num">{p.minStockAlert ?? 3} u.</td>
                    <td className="adm-num">
                      <span className={`adm-badge ${p.stock === 0 ? 'adm-badge-danger' : isLow ? 'adm-badge-warning' : 'adm-badge-success'}`}>
                        {p.stock} u.
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => adjust(p.id, p.name, p.stock - 1, -1)}
                          aria-label={`Restar 1 a ${p.name}`}
                          className="adm-btn adm-btn-secondary adm-btn-sm"
                        >
                          <Minus size={12} /> 1
                        </button>
                        <button
                          type="button"
                          onClick={() => adjust(p.id, p.name, p.stock + 1, 1)}
                          aria-label={`Sumar 1 a ${p.name}`}
                          className="adm-btn adm-btn-secondary adm-btn-sm"
                        >
                          <Plus size={12} /> 1
                        </button>
                        <button
                          type="button"
                          onClick={() => adjust(p.id, p.name, p.stock + 5, 5)}
                          className="adm-btn adm-btn-primary adm-btn-sm"
                        >
                          <Plus size={12} /> 5
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="adm-card adm-card-pad">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Boxes size={16} />
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Últimos Movimientos de Stock</h2>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Producto</th>
                <th>Motivo</th>
                <th>Cambio</th>
                <th>Stock Final</th>
              </tr>
            </thead>
            <tbody>
              {stockMovements.slice(0, 10).map((m) => (
                <tr key={m.id}>
                  <td className="adm-num" style={{ fontSize: 11.5, color: 'var(--adm-muted)' }}>
                    {new Date(m.createdAt).toLocaleString('es-AR')}
                  </td>
                  <td style={{ fontWeight: 600 }}>{m.productName}</td>
                  <td><span className="adm-badge adm-badge-neutral">{m.reason}</span></td>
                  <td className="adm-num" style={{ fontWeight: 700, color: m.delta >= 0 ? '#059669' : '#DC2626' }}>
                    {m.delta >= 0 ? `+${m.delta}` : m.delta}
                  </td>
                  <td className="adm-num">{m.newStock} u.</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
