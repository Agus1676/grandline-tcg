import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Search, MessageCircle, Eye, X } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd, getWhatsAppLink } from '../../lib/utils';
import { Order } from '../../types';

export const AdminOrders: React.FC = () => {
  const { orders, updateOrderStatus } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'approved' && o.paymentStatus !== 'approved') return false;
    if (statusFilter === 'pending' && o.paymentStatus !== 'pending') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 900 }}>Pedidos & Ventas</h1>
        <p style={{ color: '#64748B', fontSize: '0.88rem', marginTop: '0.2rem' }}>
          Controlá pagos de Mercado Pago / Transferencia y coordiná envíos por WhatsApp.
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', padding: '0.9rem 1rem', backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '320px' }}>
          <input
            type="text"
            placeholder="Buscar N° orden o cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '0.5rem 0.8rem 0.5rem 2.1rem', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.84rem' }}
          />
          <Search size={15} color="#64748B" style={{ position: 'absolute', left: '0.7rem', top: '0.68rem' }} />
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: `Todos (${orders.length})` },
            { id: 'approved', label: 'Pagados' },
            { id: 'pending', label: 'Pendientes' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 700,
                backgroundColor: statusFilter === tab.id ? '#0F172A' : '#F1F5F9',
                color: statusFilter === tab.id ? '#FFFFFF' : '#334155',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflowX: 'auto' }}>
        <table style={{ width: '100%', minWidth: '760px', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
              <th style={{ padding: '0.75rem 1rem' }}>Orden / Fecha</th>
              <th style={{ padding: '0.75rem 1rem' }}>Cliente</th>
              <th style={{ padding: '0.75rem 1rem' }}>Items</th>
              <th style={{ padding: '0.75rem 1rem' }}>Total</th>
              <th style={{ padding: '0.75rem 1rem' }}>Pago</th>
              <th style={{ padding: '0.75rem 1rem' }}>Envío</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((ord) => {
              const waUrl = getWhatsAppLink(
                ord.customerPhone || '5491130202194',
                `¡Hola ${ord.customerName}! Desde Grand Line TCG te avisamos sobre tu orden ${ord.orderNumber}.`
              );
              return (
                <tr key={ord.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <div style={{ fontWeight: 800, color: '#0F172A' }}>{ord.orderNumber}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                      {new Date(ord.createdAt).toLocaleDateString('es-AR')}
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <div style={{ fontWeight: 600 }}>{ord.customerName}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{ord.customerEmail}</div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    {ord.items.map((item, i) => (
                      <div key={i} style={{ fontSize: '0.8rem' }}>{item.quantity}x {item.productName}</div>
                    ))}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <div style={{ fontWeight: 800 }}>{formatCurrencyUsd(ord.totalUsd)}</div>
                    <div style={{ fontSize: '0.74rem', color: '#0284C7', fontWeight: 700 }}>{formatCurrencyArs(ord.totalArs)}</div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <select
                      value={ord.paymentStatus}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value as any, undefined)}
                      style={{ padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.78rem', fontWeight: 700, backgroundColor: ord.paymentStatus === 'approved' ? '#DCFCE7' : '#FEF3C7', color: ord.paymentStatus === 'approved' ? '#15803D' : '#B45309' }}
                    >
                      <option value="approved">Aprobado</option>
                      <option value="pending">Pendiente</option>
                      <option value="rejected">Rechazado</option>
                    </select>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <select
                      value={ord.fulfillmentStatus}
                      onChange={(e) => updateOrderStatus(ord.id, undefined, e.target.value as any)}
                      style={{ padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.78rem', backgroundColor: '#FFFFFF' }}
                    >
                      <option value="unfulfilled">Sin Procesar</option>
                      <option value="preparing">En Preparación</option>
                      <option value="ready_for_pickup">Listo para Retirar</option>
                      <option value="shipped">Despachado</option>
                      <option value="delivered">Entregado</option>
                    </select>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        style={{ padding: '0.32rem 0.55rem', border: '1px solid #CBD5E1', borderRadius: '6px', color: '#0F172A' }}
                        title="Ver detalle completo"
                      >
                        <Eye size={14} />
                      </button>
                      <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp" style={{ padding: '0.32rem 0.65rem', fontSize: '0.74rem' }}>
                        <MessageCircle size={13} />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Detalle de Orden */}
      {selectedOrder && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #E2E8F0' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem' }}>Orden {selectedOrder.orderNumber}</h2>
                <span style={{ fontSize: '0.76rem', color: '#64748B' }}>
                  {new Date(selectedOrder.createdAt).toLocaleString('es-AR')}
                </span>
              </div>
              <button onClick={() => setSelectedOrder(null)} style={{ color: '#64748B' }}><X size={20} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.86rem' }}>
              <div style={{ backgroundColor: '#F8FAFC', padding: '0.9rem', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: 800, marginBottom: '0.35rem', color: '#0F172A' }}>Datos del Comprador</div>
                <div><strong>Nombre:</strong> {selectedOrder.customerName}</div>
                <div><strong>DNI:</strong> {selectedOrder.customerDni}</div>
                <div><strong>Email:</strong> {selectedOrder.customerEmail}</div>
                <div><strong>Teléfono:</strong> {selectedOrder.customerPhone}</div>
              </div>

              <div style={{ backgroundColor: '#F8FAFC', padding: '0.9rem', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: 800, marginBottom: '0.35rem', color: '#0F172A' }}>Entrega & Dirección</div>
                <div><strong>Modalidad:</strong> {selectedOrder.deliveryMethod === 'shipping' ? 'Envío a Domicilio' : 'Retiro en Recoleta, CABA'}</div>
                {selectedOrder.shippingAddress && (
                  <div style={{ marginTop: '0.25rem', color: '#334155' }}>
                    {selectedOrder.shippingAddress.street} {selectedOrder.shippingAddress.number}{' '}
                    {selectedOrder.shippingAddress.apartment ? `(${selectedOrder.shippingAddress.apartment})` : ''} ·{' '}
                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.province} (CP {selectedOrder.shippingAddress.postalCode})
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontWeight: 800, marginBottom: '0.45rem' }}>Productos</div>
                {selectedOrder.items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #F1F5F9' }}>
                    <span>{item.quantity}x {item.productName}</span>
                    <strong>{formatCurrencyUsd(item.unitPriceUsd * item.quantity)} ({formatCurrencyArs(item.totalPriceArs)})</strong>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 900, paddingTop: '0.5rem' }}>
                <span>Total (Blue {formatCurrencyArs(selectedOrder.exchangeRateUsed)})</span>
                <span style={{ color: '#0284C7' }}>
                  {formatCurrencyUsd(selectedOrder.totalUsd)} / {formatCurrencyArs(selectedOrder.totalArs)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
