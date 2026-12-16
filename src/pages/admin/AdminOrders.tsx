import React, { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  LayoutList,
  Columns3,
  MessageCircle,
  CheckCircle2,
  Printer,
  Truck,
  X,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { formatCurrencyArs, formatCurrencyUsd, getWhatsAppLink } from '../../lib/utils';
import { FulfillmentStatus, Order, PaymentStatus } from '../../types';
import { useToast } from '../../components/admin/ToastContext';

const FULFILLMENT_COLS: Array<{ status: FulfillmentStatus; label: string }> = [
  { status: 'unfulfilled', label: 'Sin procesar' },
  { status: 'preparing', label: 'En preparación' },
  { status: 'ready_for_pickup', label: 'Listo para retirar' },
  { status: 'shipped', label: 'Despachado' },
  { status: 'delivered', label: 'Entregado' },
];

export function AdminOrders() {
  const { orders, products, abandonedCarts, updateOrderStatus, addOrder, settings } = useStore();
  const { settings: exchangeSettings, usdToArs } = useExchangeRate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'table' | 'kanban' | 'abandoned'>('table');
  const [search, setSearch] = useState(searchParams.get('order') || '');
  const [statusFilter, setStatusFilter] = useState<'all' | FulfillmentStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(searchParams.get('order'));

  const [trackingCodeInput, setTrackingCodeInput] = useState('');
  const [trackingCarrierInput, setTrackingCarrierInput] = useState('Andreani');

  const manualDialogRef = useRef<HTMLDialogElement>(null);
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('+54 9 11 ');
  const [manualEmail, setManualEmail] = useState('');
  const [manualSource, setManualSource] = useState<NonNullable<Order['source']>>('instagram');
  const [manualPaymentMethod, setManualPaymentMethod] = useState<Order['paymentMethod']>('transferencia');
  const [manualProductId, setManualProductId] = useState(products[0]?.id || '');
  const [manualQty, setManualQty] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.fulfillmentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const activeOrder: Order | undefined = useMemo(
    () => orders.find((o) => o.id === selectedOrderId || o.orderNumber === selectedOrderId),
    [orders, selectedOrderId]
  );

  const openOrderDetail = (o: Order) => {
    setSelectedOrderId(o.id);
    setTrackingCodeInput(o.trackingNumber || '');
    setTrackingCarrierInput(o.shippingCarrier || 'Andreani');
  };

  const handleApprovePayment = async (o: Order) => {
    if (!window.confirm(`¿Confirmás aprobar el pago del pedido #${o.orderNumber}?\nSe enviará el email de confirmación al cliente.`)) {
      return;
    }
    const res = await updateOrderStatus(
      o.id,
      'approved',
      o.fulfillmentStatus === 'unfulfilled' ? 'preparing' : o.fulfillmentStatus
    );
    if (res?.buyerEmailSent) {
      showToast(`Pago aprobado para #${o.orderNumber}`, {
        type: 'success',
        description: `Email de confirmación enviado a ${o.customerEmail}`,
      });
    } else if (res?.emailError) {
      showToast(`Pago aprobado para #${o.orderNumber}`, {
        type: 'warning',
        description: `No se pudo enviar el email al cliente: ${res.emailError}`,
      });
    } else {
      showToast(`Pago aprobado para #${o.orderNumber}`, { type: 'success' });
    }
  };

  const handleSaveTracking = (o: Order) => {
    updateOrderStatus(o.id, o.paymentStatus, 'shipped', {
      trackingNumber: trackingCodeInput.trim(),
      shippingCarrier: trackingCarrierInput,
    });
    showToast(`Pedido #${o.orderNumber} marcado como Despachado`, {
      type: 'success',
      description: trackingCodeInput ? `Tracking ${trackingCarrierInput}: ${trackingCodeInput}` : undefined,
    });
  };

  const handleCreateManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === manualProductId);
    if (!prod || !manualName.trim()) {
      showToast('Completá cliente y producto', { type: 'warning' });
      return;
    }
    const qty = Math.max(1, manualQty);
    const totalUsd = Number((prod.priceUsd * qty).toFixed(2));
    const unitArs = usdToArs(prod.priceUsd);
    const totalArs = unitArs * qty;
    const orderNumber = `GL-${Math.floor(100000 + Math.random() * 899999)}`;
    const id = `ord-${Date.now()}`;

    const newOrder: Order = {
      id,
      orderNumber,
      createdAt: new Date().toISOString(),
      customerName: manualName.trim(),
      customerEmail: manualEmail.trim() || 'venta-manual@grandline.com.ar',
      customerPhone: manualPhone.trim(),
      customerDni: '00000000',
      deliveryMethod: 'pickup',
      source: manualSource,
      shippingFeeArs: 0,
      paymentMethod: manualPaymentMethod,
      paymentStatus: 'approved',
      fulfillmentStatus: 'delivered',
      items: [
        {
          id: `oi-${Date.now()}`,
          orderId: id,
          productId: prod.id,
          productName: prod.name,
          variantId: prod.variants[0]?.id || 'default',
          variantTitle: prod.condition,
          sku: prod.sku || prod.slug,
          quantity: qty,
          unitPriceUsd: prod.priceUsd,
          unitPriceArs: unitArs,
          unitCostUsd: prod.costUsd,
          totalPriceArs: totalArs,
        },
      ],
      subtotalUsd: totalUsd,
      subtotalArs: totalArs,
      discountArs: 0,
      gatewayFeeArs: 0,
      totalUsd,
      totalArs,
      exchangeRateUsed: exchangeSettings.blueRate,
      notes: `Venta manual registrada desde ${manualSource}`,
    };

    addOrder(newOrder);
    manualDialogRef.current?.close();
    setManualName('');
    setManualEmail('');
    setManualQty(1);
    showToast(`Venta manual #${orderNumber} creada`, {
      type: 'success',
      description: `Stock descontado (${qty} u.) y sumado a facturación.`,
    });
  };

  const buildWaMessage = (o: Order) => {
    if (o.fulfillmentStatus === 'ready_for_pickup') {
      return `Hola ${o.customerName}, tu pedido #${o.orderNumber} de ${settings.storeName} ya está listo para retirar por ${settings.pickupAddress}.`;
    }
    if (o.fulfillmentStatus === 'shipped') {
      return `Hola ${o.customerName}, despachamos tu pedido #${o.orderNumber} por ${o.shippingCarrier || 'correo'}${o.trackingNumber ? ` (código: ${o.trackingNumber})` : ''}. ¡Gracias por tu compra!`;
    }
    return `Hola ${o.customerName}, te escribimos de ${settings.storeName} por tu pedido #${o.orderNumber} (${formatCurrencyArs(o.totalArs)}).`;
  };

  const paymentLabel = (s: PaymentStatus) =>
    s === 'approved' ? 'Aprobado' : s === 'pending' ? 'Pendiente' : s === 'rejected' ? 'Rechazado' : 'Cancelado';

  const paymentBadgeClass = (s: PaymentStatus) =>
    s === 'approved' ? 'adm-badge-success' : s === 'pending' ? 'adm-badge-warning' : 'adm-badge-danger';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Pedidos, Ventas & Despachos</h1>
          <p className="adm-page-sub">
            Aprobá transferencias en 1 clic, cargá tracking, imprimí remitos y registrá ventas de mostrador o Instagram.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <div className="adm-tabs">
            <button
              type="button"
              className={`adm-tab ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <LayoutList size={14} /> Tabla
            </button>
            <button
              type="button"
              className={`adm-tab ${viewMode === 'kanban' ? 'active' : ''}`}
              onClick={() => setViewMode('kanban')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Columns3 size={14} /> Kanban
            </button>
            <button
              type="button"
              className={`adm-tab ${viewMode === 'abandoned' ? 'active' : ''}`}
              onClick={() => setViewMode('abandoned')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              Carritos Abandonados ({abandonedCarts.length})
            </button>
          </div>

          <button type="button" onClick={() => manualDialogRef.current?.showModal()} className="adm-btn adm-btn-accent">
            <Plus size={15} /> Venta Manual (Mostrador / IG)
          </button>
        </div>
      </div>

      <div className="adm-card adm-card-pad" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--adm-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por #GL-, cliente, email o teléfono..."
            aria-label="Buscar pedidos"
            className="adm-input"
            style={{ paddingLeft: 32 }}
          />
        </div>
        <select
          aria-label="Filtrar por estado de envío"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | FulfillmentStatus)}
          className="adm-select"
          style={{ width: 200 }}
        >
          <option value="all">Todos los estados</option>
          {FULFILLMENT_COLS.map((st) => (
            <option key={st.status} value={st.status}>{st.label}</option>
          ))}
          <option value="cancelled">Cancelado</option>
        </select>
      </div>

      {viewMode === 'abandoned' ? (
        <div className="adm-card" style={{ overflow: 'hidden' }}>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Sesión / Fecha</th>
                  <th>Cliente</th>
                  <th>Cartas Dejadas</th>
                  <th>Total Estimado</th>
                  <th style={{ textAlign: 'right' }}>Recuperar</th>
                </tr>
              </thead>
              <tbody>
                {abandonedCarts.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 36, color: 'var(--adm-muted)' }}>
                      No hay carritos abandonados pendientes de recuperación.
                    </td>
                  </tr>
                ) : (
                  abandonedCarts.map((ac) => (
                    <tr key={ac.id}>
                      <td className="adm-num" style={{ fontSize: 12 }}>
                        <div>{new Date(ac.updatedAt).toLocaleString('es-AR')}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{ac.customerName || 'Visitante'}</div>
                        <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{ac.customerEmail || ac.customerPhone || 'Sin contacto'}</div>
                      </td>
                      <td style={{ fontSize: 12 }}>
                        {ac.items.map((it) => `${it.quantity}x ${it.productName}`).join(', ')}
                      </td>
                      <td className="adm-num" style={{ fontWeight: 700 }}>{formatCurrencyArs(ac.totalArs)}</td>
                      <td style={{ textAlign: 'right' }}>
                        {ac.customerPhone && (
                          <a
                            href={getWhatsAppLink(
                              ac.customerPhone,
                              `¡Hola ${ac.customerName || ''}! Vimos que dejaste cartas en tu carrito de ${settings.storeName}. Podés retomar tu compra acá: ${window.location.origin}/checkout`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="adm-btn adm-btn-secondary adm-btn-sm"
                          >
                            <MessageCircle size={13} color="#059669" /> Recuperar WA
                          </a>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="adm-card" style={{ overflow: 'hidden' }}>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Cliente & Canal</th>
                  <th>Total</th>
                  <th>Pago</th>
                  <th>Estado Logístico</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: 'var(--adm-muted)' }}>
                      <ShoppingBag size={24} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                      No hay pedidos para mostrar.
                    </td>
                  </tr>
                ) : (
                  filtered.map((o) => (
                    <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => openOrderDetail(o)}>
                      <td>
                        <div className="adm-num" style={{ fontWeight: 700 }}>#{o.orderNumber}</div>
                        <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>
                          {new Date(o.createdAt).toLocaleDateString('es-AR')}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{o.customerName}</div>
                        <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>
                          {o.source || 'web'} • {o.paymentMethod}
                        </div>
                      </td>
                      <td className="adm-num">
                        <div style={{ fontWeight: 700 }}>{formatCurrencyArs(o.totalArs)}</div>
                        <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{formatCurrencyUsd(o.totalUsd)}</div>
                      </td>
                      <td>
                        <span className={`adm-badge ${paymentBadgeClass(o.paymentStatus)}`}>
                          {paymentLabel(o.paymentStatus)}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <select
                          aria-label={`Cambiar estado de ${o.orderNumber}`}
                          value={o.fulfillmentStatus}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as FulfillmentStatus;
                            const res = await updateOrderStatus(o.id, o.paymentStatus, nextStatus);
                            if (res && res.ok === false) {
                              showToast(`No se pudo guardar el estado de #${o.orderNumber}`, { type: 'warning' });
                            } else {
                              showToast(`Pedido #${o.orderNumber} actualizado`, { type: 'info' });
                            }
                          }}
                          className="adm-select adm-input-sm"
                          style={{ width: 165 }}
                        >
                          {FULFILLMENT_COLS.map((st) => (
                            <option key={st.status} value={st.status}>{st.label}</option>
                          ))}
                          <option value="cancelled">Cancelado</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'inline-flex', gap: 6, whiteSpace: 'nowrap' }}>
                          {o.paymentStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleApprovePayment(o)}
                              className="adm-btn adm-btn-primary adm-btn-sm"
                              style={{ whiteSpace: 'nowrap' }}
                            >
                              <CheckCircle2 size={12} /> Aprobar Pago
                            </button>
                          )}
                          <a
                            href={getWhatsAppLink(o.customerPhone, buildWaMessage(o))}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="adm-btn adm-btn-secondary adm-btn-sm"
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            <MessageCircle size={13} color="#059669" /> WA
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="adm-kanban">
          {FULFILLMENT_COLS.map((col) => {
            const colOrders = filtered.filter((o) => o.fulfillmentStatus === col.status);
            return (
              <div key={col.status} className="adm-kanban-col">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 4px' }}>
                  <span style={{ fontWeight: 700, fontSize: 12 }}>{col.label}</span>
                  <span className="adm-badge adm-badge-neutral adm-num">{colOrders.length}</span>
                </div>
                {colOrders.map((o) => (
                  <div key={o.id} className="adm-kanban-card" onClick={() => openOrderDetail(o)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="adm-num" style={{ fontWeight: 700, fontSize: 12 }}>#{o.orderNumber}</span>
                      <span className={`adm-badge ${paymentBadgeClass(o.paymentStatus)}`}>{paymentLabel(o.paymentStatus)}</span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 12.5 }}>{o.customerName}</div>
                    <div className="adm-num" style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>
                      {formatCurrencyArs(o.totalArs)}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>
                      {o.items.length} ítem(s) • {o.deliveryMethod === 'pickup' ? 'Retiro' : 'Envío'}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {activeOrder && (
        <div className="adm-drawer-backdrop" onClick={() => setSelectedOrderId(null)}>
          <div className="adm-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="adm-drawer-header">
              <div>
                <h2 className="adm-num" style={{ fontSize: 17, fontWeight: 800 }}>Pedido #{activeOrder.orderNumber}</h2>
                <p style={{ fontSize: 11.5, color: 'var(--adm-muted)' }}>
                  {new Date(activeOrder.createdAt).toLocaleString('es-AR')} • Canal: {activeOrder.source || 'web'}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedOrderId(null)} aria-label="Cerrar detalle" className="adm-btn-ghost" style={{ padding: 6 }}>
                <X size={18} />
              </button>
            </div>

            <div className="adm-drawer-body">
              <div className="adm-card adm-card-pad" style={{ background: 'var(--adm-bg)' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{activeOrder.customerName}</div>
                <div style={{ fontSize: 12, color: 'var(--adm-muted)' }}>
                  {activeOrder.customerEmail} • {activeOrder.customerPhone} {activeOrder.customerDni ? `• DNI: ${activeOrder.customerDni}` : ''}
                </div>
                <div style={{ fontSize: 12, marginTop: 6 }}>
                  <strong>Entrega:</strong> {activeOrder.deliveryMethod === 'pickup' ? 'Retiro en Local Recoleta' : 'Envío a domicilio'}
                  {activeOrder.shippingAddress && (
                    <div style={{ marginTop: 4, lineHeight: 1.45 }}>
                      <div>
                        <strong>Dirección:</strong> {activeOrder.shippingAddress.street} {activeOrder.shippingAddress.number}
                        {activeOrder.shippingAddress.apartment ? ` (${activeOrder.shippingAddress.apartment})` : ''}, {activeOrder.shippingAddress.city},{' '}
                        {activeOrder.shippingAddress.province} (CP {activeOrder.shippingAddress.postalCode})
                      </div>
                      {activeOrder.shippingAddress.deliveryNotes && (
                        <div style={{ color: 'var(--adm-muted)', marginTop: 2 }}>
                          <strong>Notas / Celular entrega:</strong> {activeOrder.shippingAddress.deliveryNotes}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {activeOrder.paymentStatus === 'pending' && (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid rgba(217, 119, 6, 0.3)',
                    background: 'var(--adm-warning-soft)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 12 }}>
                    <strong>Pago Pendiente ({activeOrder.paymentMethod})</strong>
                    <div>Verificá el comprobante y aprobá en 1 clic.</div>
                  </div>
                  <button type="button" onClick={() => handleApprovePayment(activeOrder)} className="adm-btn adm-btn-primary adm-btn-sm">
                    <CheckCircle2 size={13} /> Aprobar Pago
                  </button>
                </div>
              )}

              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Ítems del Pedido</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {activeOrder.items.map((it) => (
                    <div
                      key={it.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--adm-border)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 12.5 }}>{it.productName}</div>
                        <div className="adm-num" style={{ fontSize: 11, color: 'var(--adm-muted)' }}>
                          {it.quantity} x {formatCurrencyUsd(it.unitPriceUsd)} ({formatCurrencyArs(it.unitPriceArs)})
                        </div>
                      </div>
                      <strong className="adm-num">{formatCurrencyArs(it.totalPriceArs)}</strong>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--adm-border)', fontWeight: 800, fontSize: 15 }}>
                  <span>Total Cobrado</span>
                  <span className="adm-num">{formatCurrencyArs(activeOrder.totalArs)}</span>
                </div>
              </div>

              <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13 }}>
                  <Truck size={15} /> Código de Seguimiento (Despacho)
                </div>
                <div className="adm-grid-2">
                  <select aria-label="Correo" value={trackingCarrierInput} onChange={(e) => setTrackingCarrierInput(e.target.value)} className="adm-select">
                    <option value="Andreani">Andreani</option>
                    <option value="Correo Argentino">Correo Argentino</option>
                    <option value="OCA">OCA</option>
                    <option value="Motomensajería">Motomensajería</option>
                  </select>
                  <input type="text" value={trackingCodeInput} onChange={(e) => setTrackingCodeInput(e.target.value)} placeholder="Ej: AR-9948210" className="adm-input" />
                </div>
                <button type="button" onClick={() => handleSaveTracking(activeOrder)} className="adm-btn adm-btn-secondary adm-btn-sm">
                  Guardar Tracking & Marcar Despachado
                </button>
              </div>
            </div>

            <div className="adm-drawer-footer">
              <button type="button" onClick={() => window.print()} className="adm-btn adm-btn-secondary">
                <Printer size={14} /> Imprimir Remito / PDF
              </button>
              <a
                href={getWhatsAppLink(activeOrder.customerPhone, buildWaMessage(activeOrder))}
                target="_blank"
                rel="noopener noreferrer"
                className="adm-btn adm-btn-accent"
              >
                <MessageCircle size={14} /> Enviar WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      <dialog
        ref={manualDialogRef}
        onClick={(e) => {
          if (e.target === manualDialogRef.current) manualDialogRef.current?.close();
        }}
        className="adm-dialog"
      >
        <form onSubmit={handleCreateManualOrder} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Registrar Venta Manual (Mostrador / IG / WA)</h2>
            <button type="button" onClick={() => manualDialogRef.current?.close()} aria-label="Cerrar" className="adm-btn-ghost" style={{ padding: 4 }}>
              <X size={16} />
            </button>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="m-name" className="adm-label">Nombre del Cliente *</label>
              <input id="m-name" required value={manualName} onChange={(e) => setManualName(e.target.value)} className="adm-input" />
            </div>
            <div className="adm-field">
              <label htmlFor="m-phone" className="adm-label">WhatsApp / Teléfono</label>
              <input id="m-phone" value={manualPhone} onChange={(e) => setManualPhone(e.target.value)} className="adm-input" />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="m-source" className="adm-label">Canal de Venta</label>
              <select id="m-source" value={manualSource} onChange={(e) => setManualSource(e.target.value as NonNullable<Order['source']>)} className="adm-select">
                <option value="instagram">Instagram</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="mostrador">Mostrador / Local</option>
              </select>
            </div>
            <div className="adm-field">
              <label htmlFor="m-pay" className="adm-label">Medio de Pago</label>
              <select id="m-pay" value={manualPaymentMethod} onChange={(e) => setManualPaymentMethod(e.target.value as Order['paymentMethod'])} className="adm-select">
                <option value="transferencia">Transferencia Bancaria</option>
                <option value="efectivo_retiro">Efectivo en Local</option>
                <option value="mercadopago">Mercado Pago</option>
                <option value="cripto_usd">Cripto / USD</option>
              </select>
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="m-prod" className="adm-label">Producto / Carta</label>
              <select id="m-prod" value={manualProductId} onChange={(e) => setManualProductId(e.target.value)} className="adm-select">
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatCurrencyUsd(p.priceUsd)} • Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div className="adm-field">
              <label htmlFor="m-qty" className="adm-label">Cantidad</label>
              <input id="m-qty" type="number" min="1" value={manualQty} onChange={(e) => setManualQty(Number(e.target.value))} className="adm-input adm-num" />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 6 }}>
            <button type="button" onClick={() => manualDialogRef.current?.close()} className="adm-btn adm-btn-secondary">Cancelar</button>
            <button type="submit" className="adm-btn adm-btn-accent">Registrar Venta & Descontar Stock</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
