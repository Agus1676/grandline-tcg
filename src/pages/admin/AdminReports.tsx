import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Download, DollarSign, ShoppingBag, CreditCard, TrendingUp } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

export const AdminReports: React.FC = () => {
  const { orders, products } = useStore();

  const approvedOrders = orders.filter((o) => o.paymentStatus === 'approved');
  const totalArs = approvedOrders.reduce((s, o) => s + o.totalArs, 0);
  const totalUsd = approvedOrders.reduce((s, o) => s + o.totalUsd, 0);

  const byPayment = [
    {
      label: 'Mercado Pago',
      count: orders.filter((o) => o.paymentMethod === 'mercadopago').length,
      ars: orders.filter((o) => o.paymentMethod === 'mercadopago').reduce((s, o) => s + o.totalArs, 0),
    },
    {
      label: 'Transferencia Bancaria',
      count: orders.filter((o) => o.paymentMethod === 'transferencia').length,
      ars: orders.filter((o) => o.paymentMethod === 'transferencia').reduce((s, o) => s + o.totalArs, 0),
    },
    {
      label: 'Efectivo / Dólares al retirar',
      count: orders.filter((o) => o.paymentMethod === 'efectivo_retiro').length,
      ars: orders.filter((o) => o.paymentMethod === 'efectivo_retiro').reduce((s, o) => s + o.totalArs, 0),
    },
  ];

  const downloadCsv = (filename: string, rows: string[][]) => {
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportOrders = () => {
    const header = ['Orden', 'Fecha', 'Cliente', 'Email', 'Teléfono', 'Método Pago', 'Estado Pago', 'Estado Envío', 'Total USD', 'Total ARS'];
    const rows = orders.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toLocaleDateString('es-AR'),
      o.customerName,
      o.customerEmail,
      o.customerPhone,
      o.paymentMethod,
      o.paymentStatus,
      o.fulfillmentStatus,
      o.totalUsd.toFixed(2),
      String(o.totalArs),
    ]);
    downloadCsv('grandline-pedidos.csv', [header, ...rows]);
  };

  const handleExportProducts = () => {
    const header = ['ID', 'Nombre', 'Juego', 'Expansión', 'Idioma', 'Condición', 'Precio USD', 'Stock'];
    const rows = products.map((p) => [
      p.id,
      p.name,
      p.game,
      p.expansion,
      p.language,
      p.condition,
      String(p.priceUsd),
      String(p.stock),
    ]);
    downloadCsv('grandline-catalogo.csv', [header, ...rows]);
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#FFFFFF',
    padding: '1.35rem',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
  };

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 900 }}>Reportes & Exportación</h1>
          <p style={{ color: '#64748B', fontSize: '0.88rem', marginTop: '0.2rem' }}>
            Métricas detalladas de facturación y exportación a Excel / CSV.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button onClick={handleExportOrders} className="btn btn-primary" style={{ fontSize: '0.84rem' }}>
            <Download size={16} />
            <span>Exportar Pedidos (CSV)</span>
          </button>
          <button onClick={handleExportProducts} className="btn btn-secondary" style={{ fontSize: '0.84rem' }}>
            <Download size={16} />
            <span>Exportar Catálogo (CSV)</span>
          </button>
        </div>
      </div>

      <div className="gl-grid-3" style={{ marginBottom: '1.5rem' }}>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B' }}>INGRESOS APROBADOS (ARS)</span>
            <DollarSign size={18} color="#16A34A" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>{formatCurrencyArs(totalArs)}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B' }}>INGRESOS APROBADOS (USD)</span>
            <TrendingUp size={18} color="#0284C7" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>{formatCurrencyUsd(totalUsd)}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B' }}>ÓRDENES PROCESADAS</span>
            <ShoppingBag size={18} color="#0F172A" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>{orders.length}</div>
        </div>
      </div>

      <div style={cardStyle}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <CreditCard size={18} color="#0284C7" />
          <span>Ventas por Medio de Pago</span>
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {byPayment.map((row) => (
            <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{row.label}</div>
                <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{row.count} órdenes</div>
              </div>
              <div style={{ fontWeight: 800, color: '#0F172A' }}>{formatCurrencyArs(row.ars)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
