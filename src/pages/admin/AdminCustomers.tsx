import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Users, MessageCircle, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrencyArs, getWhatsAppLink } from '../../lib/utils';
import { CustomerRecord } from '../../types';
import { useToast } from '../../components/admin/ToastContext';

const TAGS: Array<CustomerRecord['tag']> = ['Habitual', 'VIP', 'Mayorista', 'Nuevo'];

export function AdminCustomers() {
  const { customers, updateCustomer, settings } = useStore();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [tagFilter, setTagFilter] = useState<'all' | CustomerRecord['tag']>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers
      .filter((c) => {
        if (tagFilter !== 'all' && c.tag !== tagFilter) return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.totalSpentArs - a.totalSpentArs);
  }, [customers, search, tagFilter]);

  const tagBadge = (tag: CustomerRecord['tag']) => {
    if (tag === 'VIP') return 'adm-badge-success';
    if (tag === 'Mayorista') return 'adm-badge-info';
    if (tag === 'Nuevo') return 'adm-badge-warning';
    return 'adm-badge-neutral';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Base de Clientes (CRM)</h1>
          <p className="adm-page-sub">
            Historial de compras, segmentación VIP/Mayorista y notas privadas de atención.
          </p>
        </div>
      </div>

      <div className="adm-card adm-card-pad" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--adm-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente por nombre, email o teléfono..."
            aria-label="Buscar clientes"
            className="adm-input"
            style={{ paddingLeft: 32 }}
          />
        </div>
        <select
          aria-label="Filtrar por etiqueta"
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value as 'all' | CustomerRecord['tag'])}
          className="adm-select"
          style={{ width: 180 }}
        >
          <option value="all">Todas las etiquetas</option>
          {TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="adm-card" style={{ overflow: 'hidden' }}>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Etiqueta</th>
                <th>Pedidos</th>
                <th>Total Gastado</th>
                <th>Última Compra</th>
                <th>Notas Internas</th>
                <th style={{ textAlign: 'right' }}>Contacto</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: 'var(--adm-muted)' }}>
                    <Users size={24} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                    No hay clientes que coincidan.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{c.email} • {c.phone}</div>
                    </td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Tag size={12} color="var(--adm-muted)" />
                        <select
                          aria-label={`Etiqueta de ${c.name}`}
                          value={c.tag}
                          onChange={(e) => {
                            updateCustomer(c.id, { tag: e.target.value as CustomerRecord['tag'] });
                            showToast(`Etiqueta actualizada para ${c.name}`, { type: 'info' });
                          }}
                          className={`adm-badge ${tagBadge(c.tag)}`}
                          style={{ border: 'none', cursor: 'pointer' }}
                        >
                          {TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </td>
                    <td className="adm-num" style={{ fontWeight: 700 }}>{c.ordersCount}</td>
                    <td className="adm-num" style={{ fontWeight: 700 }}>{formatCurrencyArs(c.totalSpentArs)}</td>
                    <td className="adm-num" style={{ fontSize: 12, color: 'var(--adm-muted)' }}>
                      {new Date(c.lastOrderAt).toLocaleDateString('es-AR')}
                    </td>
                    <td>
                      <input
                        type="text"
                        defaultValue={c.notes}
                        onBlur={(e) => {
                          if (e.target.value !== c.notes) {
                            updateCustomer(c.id, { notes: e.target.value });
                            showToast('Nota interna guardada', { type: 'success' });
                          }
                        }}
                        placeholder="Agregar nota privada..."
                        className="adm-input adm-input-sm"
                        style={{ minWidth: 180 }}
                      />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <a
                        href={getWhatsAppLink(c.phone, `¡Hola ${c.name}! Te escribimos de ${settings.storeName}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                      >
                        <MessageCircle size={13} color="#059669" /> WhatsApp
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
