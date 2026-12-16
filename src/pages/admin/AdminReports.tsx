import React, { useMemo, useState } from 'react';
import { Download, Printer, BarChart3, DollarSign, Boxes, History, CheckCircle2, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { formatCurrencyArs, formatCurrencyUsd, getWhatsAppLink } from '../../lib/utils';
import { useToast } from '../../components/admin/ToastContext';

type ReportTab = 'ventas' | 'rentabilidad' | 'inventario' | 'movimientos' | 'auditoria';

export function AdminReports() {
  const { orders, products, stockMovements, auditLogs, updateOrderStatus } = useStore();
  const { usdToArs, settings: exchangeSettings } = useExchangeRate();
  const { showToast } = useToast();
  const [tab, setTab] = useState<ReportTab>('ventas');

  const inventoryStats = useMemo(() => {
    const totalCostUsd = products.reduce((acc, p) => acc + (p.costUsd ?? 0) * p.stock, 0);
    const totalSaleUsd = products.reduce((acc, p) => acc + p.priceUsd * p.stock, 0);
    return {
      totalCostUsd,
      totalSaleUsd,
      totalSaleArs: usdToArs(totalSaleUsd),
      potentialProfitUsd: Math.max(0, totalSaleUsd - totalCostUsd),
    };
  }, [products, usdToArs]);

  const profitabilityRows = useMemo(() => {
    return products.map((p) => {
      const cost = p.costUsd ?? 0;
      const profitUsd = p.priceUsd - cost;
      const margin = p.priceUsd > 0 ? (profitUsd / p.priceUsd) * 100 : 0;
      return {
        ...p,
        cost,
        profitUsd,
        margin,
      };
    });
  }, [products]);

  const downloadCsv = (filename: string, headers: string[], rows: Array<Array<string | number>>) => {
    const csv = [
      headers.join(','),
      ...rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Reporte ${filename} descargado`, { type: 'success' });
  };

  const handleExportCurrent = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    if (tab === 'ventas') {
      downloadCsv(
        `libro-ventas-${dateStr}.csv`,
        ['Pedido', 'Fecha', 'Cliente', 'Canal', 'MedioPago', 'EstadoPago', 'TotalUSD', 'TotalARS'],
        orders.map((o) => [
          o.orderNumber,
          o.createdAt,
          o.customerName,
          o.source || 'web',
          o.paymentMethod,
          o.paymentStatus,
          o.totalUsd,
          o.totalArs,
        ])
      );
    } else if (tab === 'rentabilidad') {
      downloadCsv(
        `rentabilidad-productos-${dateStr}.csv`,
        ['SKU', 'Producto', 'Juego', 'CostoUSD', 'VentaUSD', 'GananciaUSD', 'MargenPct'],
        profitabilityRows.map((r) => [r.sku || '', r.name, r.game, r.cost, r.priceUsd, r.profitUsd.toFixed(2), `${r.margin.toFixed(1)}%`])
      );
    } else if (tab === 'inventario') {
      downloadCsv(
        `inventario-valorizado-${dateStr}.csv`,
        ['SKU', 'Producto', 'Stock', 'CostoTotalUSD', 'VentaTotalUSD', 'VentaTotalARS'],
        products.map((p) => [
          p.sku || '',
          p.name,
          p.stock,
          ((p.costUsd ?? 0) * p.stock).toFixed(2),
          (p.priceUsd * p.stock).toFixed(2),
          usdToArs(p.priceUsd * p.stock),
        ])
      );
    } else {
      downloadCsv(
        `auditoria-stock-${dateStr}.csv`,
        ['Fecha', 'Producto', 'Motivo', 'Delta', 'StockFinal'],
        stockMovements.map((m) => [m.createdAt, m.productName, m.reason, m.delta, m.newStock])
      );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-page-header no-print">
        <div>
          <h1 className="adm-page-title">Reportes Contables & Auditoría</h1>
          <p className="adm-page-sub">
            Libro de ventas, rentabilidad por carta, inventario valorizado al Dólar Blue ({formatCurrencyArs(exchangeSettings.blueRate)}) y exportación CSV/PDF.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => window.print()} className="adm-btn adm-btn-secondary">
            <Printer size={14} /> Imprimir / PDF
          </button>
          <button type="button" onClick={handleExportCurrent} className="adm-btn adm-btn-accent">
            <Download size={14} /> Exportar CSV / Excel
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="adm-grid-3">
        <div className="adm-card adm-card-pad">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase' }}>
            <DollarSign size={14} /> Capital en Costo (Stock)
          </div>
          <div className="adm-num" style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>
            {formatCurrencyUsd(inventoryStats.totalCostUsd)}
          </div>
        </div>
        <div className="adm-card adm-card-pad">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase' }}>
            <Boxes size={14} /> Valor Venta Potencial
          </div>
          <div className="adm-num" style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>
            {formatCurrencyUsd(inventoryStats.totalSaleUsd)}
          </div>
          <div className="adm-num" style={{ fontSize: 12, color: 'var(--adm-muted)' }}>
            {formatCurrencyArs(inventoryStats.totalSaleArs)}
          </div>
        </div>
        <div className="adm-card adm-card-pad">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase' }}>
            <BarChart3 size={14} /> Ganancia Bruta Latente
          </div>
          <div className="adm-num" style={{ fontSize: 24, fontWeight: 800, marginTop: 4, color: '#059669' }}>
            {formatCurrencyUsd(inventoryStats.potentialProfitUsd)}
          </div>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="adm-tabs no-print">
        <button type="button" className={`adm-tab ${tab === 'ventas' ? 'active' : ''}`} onClick={() => setTab('ventas')}>
          Libro de Ventas
        </button>
        <button type="button" className={`adm-tab ${tab === 'rentabilidad' ? 'active' : ''}`} onClick={() => setTab('rentabilidad')}>
          Rentabilidad por Carta
        </button>
        <button type="button" className={`adm-tab ${tab === 'inventario' ? 'active' : ''}`} onClick={() => setTab('inventario')}>
          Inventario Valorizado
        </button>
        <button type="button" className={`adm-tab ${tab === 'movimientos' ? 'active' : ''}`} onClick={() => setTab('movimientos')}>
          Auditoría de Stock
        </button>
        <button type="button" className={`adm-tab ${tab === 'auditoria' ? 'active' : ''}`} onClick={() => setTab('auditoria')}>
          Audit Log Inmutable ({auditLogs.length})
        </button>
      </div>

      <div className="adm-card" style={{ overflow: 'hidden' }}>
        <div className="adm-table-wrap" style={{ maxHeight: 460, overflow: 'auto' }}>
          {tab === 'ventas' && (
            <table className="adm-table">
              <thead style={{ position: 'sticky', top: 0, background: '#FFFFFF', zIndex: 2 }}>
                <tr>
                  <th>Pedido</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Entrega</th>
                  <th>Pago</th>
                  <th>Total USD</th>
                  <th>Total ARS</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="adm-num" style={{ fontWeight: 700 }}>#{o.orderNumber}</td>
                    <td className="adm-num" style={{ fontSize: 12 }}>{new Date(o.createdAt).toLocaleDateString('es-AR')}</td>
                    <td>{o.customerName}</td>
                    <td>{o.deliveryMethod === 'pickup' ? 'Retiro' : 'Envío'}</td>
                    <td>
                      <span className={`adm-badge ${o.paymentStatus === 'approved' ? 'adm-badge-success' : 'adm-badge-warning'}`}>
                        {o.paymentStatus === 'approved' ? 'Aprobado' : 'Pendiente'}
                      </span>
                    </td>
                    <td className="adm-num">{formatCurrencyUsd(o.totalUsd)}</td>
                    <td className="adm-num" style={{ fontWeight: 700 }}>{formatCurrencyArs(o.totalArs)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', whiteSpace: 'nowrap' }}>
                        {o.paymentStatus !== 'approved' && (
                          <button
                            type="button"
                            className="adm-btn adm-btn-sm"
                            style={{ background: '#DCFCE7', color: '#166534', border: '1px solid #BBF7D0', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}
                            onClick={async () => {
                              if (!window.confirm(`¿Confirmás aprobar el pago del pedido #${o.orderNumber}?`)) return;
                              const res = await updateOrderStatus(o.id, 'approved', o.fulfillmentStatus === 'unfulfilled' ? 'preparing' : o.fulfillmentStatus);
                              if (res?.buyerEmailSent) {
                                showToast(`Pago aprobado para #${o.orderNumber}`, { type: 'success', description: `Email enviado a ${o.customerEmail}` });
                              } else if (res?.emailError) {
                                showToast(`Pago aprobado para #${o.orderNumber}`, { type: 'warning', description: res.emailError });
                              } else {
                                showToast(`Pago aprobado para #${o.orderNumber}`, { type: 'success' });
                              }
                            }}
                          >
                            <CheckCircle2 size={13} /> Aprobar Pago
                          </button>
                        )}
                        {o.customerPhone && (
                          <a
                            href={getWhatsAppLink(o.customerPhone, `¡Hola ${o.customerName}! Te escribimos de Grand Line TCG por tu pedido #${o.orderNumber}.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="adm-btn adm-btn-sm"
                            style={{ background: '#16A34A', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}
                          >
                            <MessageCircle size={13} /> WhatsApp
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'rentabilidad' && (
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Producto / Carta</th>
                  <th>Costo USD</th>
                  <th>Venta USD</th>
                  <th>Ganancia Unit.</th>
                  <th>Margen %</th>
                </tr>
              </thead>
              <tbody>
                {profitabilityRows.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.name}</td>
                    <td className="adm-num">{formatCurrencyUsd(r.cost)}</td>
                    <td className="adm-num">{formatCurrencyUsd(r.priceUsd)}</td>
                    <td className="adm-num" style={{ color: '#059669', fontWeight: 700 }}>{formatCurrencyUsd(r.profitUsd)}</td>
                    <td className="adm-num">
                      <span className={`adm-badge ${r.margin >= 25 ? 'adm-badge-success' : 'adm-badge-warning'}`}>
                        {r.margin.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'inventario' && (
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Stock</th>
                  <th>Costo Val. USD</th>
                  <th>Venta Val. USD</th>
                  <th>Venta Val. ARS</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td className="adm-num">{p.stock} u.</td>
                    <td className="adm-num">{formatCurrencyUsd((p.costUsd ?? 0) * p.stock)}</td>
                    <td className="adm-num">{formatCurrencyUsd(p.priceUsd * p.stock)}</td>
                    <td className="adm-num" style={{ fontWeight: 700 }}>{formatCurrencyArs(usdToArs(p.priceUsd * p.stock))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'movimientos' && (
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
                {stockMovements.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--adm-muted)' }}>
                      <History size={20} style={{ margin: '0 auto 6px', opacity: 0.4 }} />
                      Sin movimientos registrados aún.
                    </td>
                  </tr>
                ) : (
                  stockMovements.map((m) => (
                    <tr key={m.id}>
                      <td className="adm-num" style={{ fontSize: 12 }}>{new Date(m.createdAt).toLocaleString('es-AR')}</td>
                      <td style={{ fontWeight: 600 }}>{m.productName}</td>
                      <td><span className="adm-badge adm-badge-neutral">{m.reason}</span></td>
                      <td className="adm-num" style={{ fontWeight: 700, color: m.delta >= 0 ? '#059669' : '#DC2626' }}>
                        {m.delta >= 0 ? `+${m.delta}` : m.delta}
                      </td>
                      <td className="adm-num">{m.newStock} u.</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {tab === 'auditoria' && (
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Usuario</th>
                  <th>IP</th>
                  <th>Acción</th>
                  <th>Entidad</th>
                  <th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--adm-muted)' }}>
                      Sin registros de auditoría aún.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((a) => (
                    <tr key={a.id}>
                      <td className="adm-num" style={{ fontSize: 11.5 }}>{new Date(a.createdAt).toLocaleString('es-AR')}</td>
                      <td style={{ fontWeight: 600, fontSize: 12 }}>{a.userEmail || 'Sistema / Checkout'}</td>
                      <td className="adm-num" style={{ fontSize: 11.5, color: 'var(--adm-muted)' }}>{a.ip || '—'}</td>
                      <td><span className="adm-badge adm-badge-neutral">{a.action}</span></td>
                      <td style={{ fontSize: 12 }}>{a.entityType} {a.entityId ? `#${a.entityId}` : ''}</td>
                      <td style={{ fontSize: 11, color: 'var(--adm-muted)', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {a.newValue ? JSON.stringify(a.newValue) : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
