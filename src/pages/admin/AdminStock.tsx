import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Search, AlertTriangle, CheckCircle2, PackageX } from 'lucide-react';
import { formatCurrencyUsd } from '../../lib/utils';

export const AdminStock: React.FC = () => {
  const { products, updateProduct } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');

  const filtered = products.filter((p) => {
    if (filter === 'low' && (p.stock === 0 || p.stock > 3)) return false;
    if (filter === 'out' && p.stock > 0) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.expansion.toLowerCase().includes(q);
    }
    return true;
  });

  const adjustStock = (id: string, currentStock: number, delta: number) => {
    const next = Math.max(0, currentStock + delta);
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    const updatedVariants = prod.variants.map((v, i) => (i === 0 ? { ...v, stock: next } : v));
    updateProduct(id, { stock: next, variants: updatedVariants });
  };

  const setExactStock = (id: string, value: number) => {
    const next = Math.max(0, isNaN(value) ? 0 : value);
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    const updatedVariants = prod.variants.map((v, i) => (i === 0 ? { ...v, stock: next } : v));
    updateProduct(id, { stock: next, variants: updatedVariants });
  };

  const outCount = products.filter((p) => p.stock === 0).length;
  const lowCount = products.filter((p) => p.stock > 0 && p.stock <= 3).length;

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 900 }}>Control Rápido de Stock</h1>
        <p style={{ color: '#64748B', fontSize: '0.88rem', marginTop: '0.2rem' }}>
          Ajustá las unidades disponibles de cartas y cajas en un clic.
        </p>
      </div>

      {/* Summary Pills */}
      <div className="gl-grid-3" style={{ marginBottom: '1.25rem' }}>
        <div style={{ background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <CheckCircle2 size={22} color="#16A34A" />
          <div>
            <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 700 }}>TOTAL PRODUCTOS</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>{products.length}</div>
          </div>
        </div>
        <div style={{ background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <AlertTriangle size={22} color="#D97706" />
          <div>
            <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 700 }}>STOCK BAJO (1-3 u.)</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#D97706' }}>{lowCount}</div>
          </div>
        </div>
        <div style={{ background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <PackageX size={22} color="#DC2626" />
          <div>
            <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 700 }}>SIN STOCK</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#DC2626' }}>{outCount}</div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem', padding: '0.9rem 1rem', backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '320px' }}>
          <input
            type="text"
            placeholder="Buscar producto o set..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '0.5rem 0.8rem 0.5rem 2.1rem', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.84rem' }}
          />
          <Search size={15} color="#64748B" style={{ position: 'absolute', left: '0.7rem', top: '0.68rem' }} />
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'Todos' },
            { id: 'low', label: `Stock Bajo (${lowCount})` },
            { id: 'out', label: `Agotados (${outCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 700,
                backgroundColor: filter === tab.id ? '#0F172A' : '#F1F5F9',
                color: filter === tab.id ? '#FFFFFF' : '#334155',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflowX: 'auto' }}>
        <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
              <th style={{ padding: '0.75rem 1rem' }}>Producto</th>
              <th style={{ padding: '0.75rem 1rem' }}>Precio USD</th>
              <th style={{ padding: '0.75rem 1rem' }}>Estado</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Ajuste Rápido</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <img src={p.images[0]?.url} alt={p.name} style={{ width: '36px', height: '36px', objectFit: 'contain', backgroundColor: '#F8FAFC', borderRadius: '6px' }} />
                    <div>
                      <div style={{ fontWeight: 700 }}>{p.name}</div>
                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{p.expansion} · {p.language}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>{formatCurrencyUsd(p.priceUsd)}</td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span
                    style={{
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      backgroundColor: p.stock === 0 ? '#FEE2E2' : p.stock <= 3 ? '#FEF3C7' : '#DCFCE7',
                      color: p.stock === 0 ? '#DC2626' : p.stock <= 3 ? '#B45309' : '#15803D',
                    }}
                  >
                    {p.stock === 0 ? 'Sin stock' : p.stock <= 3 ? `Bajo (${p.stock} u.)` : `${p.stock} u.`}
                  </span>
                </td>
                <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <button onClick={() => adjustStock(p.id, p.stock, -1)} style={{ padding: '0.3rem 0.6rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontWeight: 700 }}>
                      -1
                    </button>
                    <input
                      type="number"
                      min="0"
                      value={p.stock}
                      onChange={(e) => setExactStock(p.id, parseInt(e.target.value, 10))}
                      style={{ width: '56px', textAlign: 'center', padding: '0.3rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontWeight: 700 }}
                    />
                    <button onClick={() => adjustStock(p.id, p.stock, 1)} style={{ padding: '0.3rem 0.6rem', border: '1px solid #CBD5E1', borderRadius: '6px', fontWeight: 700 }}>
                      +1
                    </button>
                    <button onClick={() => adjustStock(p.id, p.stock, 5)} style={{ padding: '0.3rem 0.6rem', backgroundColor: '#0F172A', color: '#FFFFFF', borderRadius: '6px', fontWeight: 700, fontSize: '0.76rem' }}>
                      +5
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
