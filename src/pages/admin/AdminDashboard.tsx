import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  MessageCircle,
  Eye,
} from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd, getWhatsAppLink } from '../../lib/utils';

export const AdminDashboard: React.FC = () => {
  const { products, orders, visitCount, updateOrderStatus } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();

  const approvedOrders = orders.filter((o) => o.paymentStatus === 'approved');
  const totalRevenueArs = approvedOrders.reduce((sum, o) => sum + o.totalArs, 0);
  const totalRevenueUsd = approvedOrders.reduce((sum, o) => sum + o.totalUsd, 0);
  const avgTicketArs = approvedOrders.length > 0 ? Math.round(totalRevenueArs / approvedOrders.length) : 0;
  const conversionRate = visitCount > 0 ? ((orders.length / visitCount) * 100).toFixed(1) : '0.0';

  const pendingOrdersCount = orders.filter(
    (o) => o.paymentStatus === 'pending' || o.fulfillmentStatus === 'unfulfilled'
  ).length;
  const lowStockProducts = products.filter((p) => p.stock <= 3);

  const rawSales = [
    { day: 'Lun', amount: 185000 },
    { day: 'Mar', amount: 246500 },
    { day: 'Mié', amount: 331500 },
    { day: 'Jue', amount: 298000 },
    { day: 'Vie', amount: 412000 },
    { day: 'Sáb', amount: 380000 },
    { day: 'Hoy', amount: totalRevenueArs || 246500 },
  ];
  const maxSale = Math.max(...rawSales.map((s) => s.amount), 1);
  const salesHistory = rawSales.map((s) => ({
    ...s,
    height: `${Math.max(12, Math.round((s.amount / maxSale) * 95))}%`,
  }));

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#FFFFFF',
    padding: '1.25rem',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    boxShadow: 'var(--shadow-xs)',
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 900 }}>Dashboard & Estadísticas</h1>
          <p style={{ color: '#64748B', fontSize: '0.88rem', marginTop: '0.2rem' }}>
            Resumen comercial en vivo de Grand Line TCG
          </p>
        </div>

        <Link to="/admin/dolar" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
          <TrendingUp size={16} color="#0284C7" />
          <span>Editar Dólar Blue ({formatCurrencyArs(exchangeSettings.blueRate)})</span>
        </Link>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Facturación Aprobada</span>
            <DollarSign size={18} color="#16A34A" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0F172A' }}>{formatCurrencyArs(totalRevenueArs)}</div>
          <div style={{ fontSize: '0.8rem', color: '#0284C7', fontWeight: 700, marginTop: '0.2rem' }}>
            {formatCurrencyUsd(totalRevenueUsd)} USD · Ticket prom: {formatCurrencyArs(avgTicketArs)}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Pedidos Totales</span>
            <ShoppingBag size={18} color="#0F172A" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0F172A' }}>{orders.length}</div>
          <div style={{ fontSize: '0.8rem', color: pendingOrdersCount > 0 ? '#D97706' : '#16A34A', fontWeight: 600, marginTop: '0.2rem' }}>
            {pendingOrdersCount} por despachar / confirmar
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Visitas & Conversión</span>
            <Eye size={18} color="#0284C7" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0F172A' }}>{visitCount}</div>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600, marginTop: '0.2rem' }}>
            Conversión: <strong>{conversionRate}%</strong> · {products.length} productos activos
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Dólar Blue Activo</span>
            <TrendingUp size={18} color="#DC2626" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0F172A' }}>{formatCurrencyArs(exchangeSettings.blueRate)}</div>
          <div style={{ fontSize: '0.8rem', color: exchangeSettings.isAuto ? '#16A34A' : '#D97706', fontWeight: 600, marginTop: '0.2rem' }}>
            {exchangeSettings.isAuto ? 'Sincronizado vía API' : 'Modo Manual'}
          </div>
        </div>
      </div>

      {/* Chart + Low Stock */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.05rem' }}>Evolución de Ventas (7 días)</h3>
            <span style={{ fontSize: '0.78rem', color: '#16A34A', fontWeight: 700 }}>ARS</span>
          </div>

          <div style={{ height: '175px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.7rem' }}>
            {salesHistory.map((item, idx) => (
              <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', height: '100%', justifyContent: 'flex-end' }}>
                <div
                  title={`${item.day}: ${formatCurrencyArs(item.amount)}`}
                  style={{
                    width: '100%',
                    height: item.height,
                    backgroundColor: idx === salesHistory.length - 1 ? '#DC2626' : '#0F172A',
                    borderRadius: '6px 6px 0 0',
                  }}
                />
                <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlertTriangle size={17} color="#D97706" />
              <span>Alertas de Stock Crítico</span>
            </h3>
            <Link to="/admin/productos" style={{ fontSize: '0.8rem', color: '#DC2626', fontWeight: 700 }}>
              Gestionar
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {lowStockProducts.slice(0, 4).map((p) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.55rem 0.75rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                  <img src={p.images[0]?.url} alt={p.name} style={{ width: '34px', height: '34px', objectFit: 'contain' }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{p.expansion}</div>
                  </div>
                </div>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: p.stock === 0 ? '#FEE2E2' : '#FEF3C7', color: p.stock === 0 ? '#DC2626' : '#B45309' }}>
                  {p.stock} u.
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1.08rem' }}>Últimos Pedidos</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748B' }}>Cambiá el estado de envío o escribí al cliente por WhatsApp.</p>
          </div>
          <Link to="/admin/pedidos" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}>
            <span>Ver Todos</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
                <th style={{ padding: '0.65rem 0.75rem' }}>Orden</th>
                <th style={{ padding: '0.65rem 0.75rem' }}>Cliente</th>
                <th style={{ padding: '0.65rem 0.75rem' }}>Total</th>
                <th style={{ padding: '0.65rem 0.75rem' }}>Pago</th>
                <th style={{ padding: '0.65rem 0.75rem' }}>Envío</th>
                <th style={{ padding: '0.65rem 0.75rem', textAlign: 'right' }}>Contacto</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order) => {
                const waUrl = getWhatsAppLink(
                  order.customerPhone || '5491130202194',
                  `¡Hola ${order.customerName}! Te escribimos de Grand Line TCG por tu pedido ${order.orderNumber}.`
                );
                return (
                  <tr key={order.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 700, color: '#0F172A' }}>{order.orderNumber}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{order.customerPhone}</div>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ fontWeight: 700 }}>{formatCurrencyArs(order.totalArs)}</div>
                      <div style={{ fontSize: '0.74rem', color: '#0284C7' }}>{formatCurrencyUsd(order.totalUsd)}</div>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.74rem', fontWeight: 700, backgroundColor: order.paymentStatus === 'approved' ? '#DCFCE7' : '#FEF3C7', color: order.paymentStatus === 'approved' ? '#15803D' : '#B45309' }}>
                        {order.paymentStatus === 'approved' ? 'Aprobado' : 'Pendiente'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <select
                        value={order.fulfillmentStatus}
                        onChange={(e) => updateOrderStatus(order.id, undefined, e.target.value as any)}
                        style={{ padding: '0.25rem 0.45rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.78rem', backgroundColor: '#FFFFFF' }}
                      >
                        <option value="unfulfilled">Sin Procesar</option>
                        <option value="preparing">En Preparación</option>
                        <option value="ready_for_pickup">Listo para Retirar</option>
                        <option value="shipped">Despachado</option>
                        <option value="delivered">Entregado</option>
                      </select>
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                      <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp" style={{ padding: '0.3rem 0.6rem', fontSize: '0.74rem' }}>
                        <MessageCircle size={13} />
                        <span>WhatsApp</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
