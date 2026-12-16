import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Package, CheckCircle2, Clock, Truck, AlertCircle } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

interface TrackedOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerMaskedName: string;
  customerMaskedEmail: string;
  deliveryMethod: 'shipping' | 'pickup';
  paymentMethod: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  trackingNumber: string | null;
  shippingCarrier: string | null;
  totalArs: number;
  totalUsd: number;
  shippingFeeArs: number;
  items: Array<{ productName: string; variantTitle: string; quantity: number; totalPriceArs: number }>;
}

export const OrderTrackingPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<TrackedOrder[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (clean.length < 4) {
      setError('Ingresá tu N° de pedido (ej: GL-123456) o tu DNI completo.');
      return;
    }
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res = await fetch(`/api/store?action=track_order&q=${encodeURIComponent(clean)}&_t=${Date.now()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo consultar el seguimiento.');
        setResults([]);
      } else {
        const list: TrackedOrder[] = Array.isArray(data.orders) ? data.orders : [];
        setResults(list);
        setSelectedId(list[0]?.id || '');
      }
    } catch {
      setError('Error de conexión al consultar tu pedido.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const activeOrder = results.find((r) => r.id === selectedId) || results[0];

  const getFulfillmentLabel = (status: string) => {
    switch (status) {
      case 'preparing': return 'En preparación';
      case 'ready_for_pickup':
      case 'ready_pickup': return 'Listo para retirar';
      case 'shipped': return 'Despachado';
      case 'delivered': return 'Entregado';
      case 'cancelled': return 'Cancelado';
      default: return 'Sin procesar';
    }
  };

  const getTimelineSteps = (ord: TrackedOrder) => {
    const isPaid = ord.paymentStatus === 'approved';
    const isPreparing = ['preparing', 'ready_for_pickup', 'ready_pickup', 'shipped', 'delivered'].includes(ord.fulfillmentStatus);
    const isDispatched = ['ready_for_pickup', 'ready_pickup', 'shipped', 'delivered'].includes(ord.fulfillmentStatus);
    const isDelivered = ord.fulfillmentStatus === 'delivered';

    // Priorizar el estado logístico real del pedido para evitar contradicciones
    // (ej: pedido marcado como "Despachado" no debe mostrar "Listo para Retirar").
    const isPickupStep =
      ord.fulfillmentStatus === 'shipped'
        ? false
        : ord.fulfillmentStatus === 'ready_for_pickup' || ord.fulfillmentStatus === 'ready_pickup'
          ? true
          : ord.deliveryMethod === 'pickup';

    return [
      {
        label: isPaid ? 'Pago Aprobado' : 'Pago Pendiente (Esperando transferencia)',
        desc: isPaid
          ? 'Tu pago fue acreditado correctamente.'
          : 'Aguardamos tu comprobante / acreditación para confirmar.',
        done: isPaid,
        pending: !isPaid,
      },
      {
        label: 'Preparando Pedido',
        desc: 'Embalaje seguro con sleeve + toploader / caja protectora.',
        done: isPreparing,
        pending: false,
      },
      {
        label: isPickupStep ? 'Listo para Retirar' : 'Despachado / En Camino',
        desc: isPickupStep
          ? 'Te avisamos para coordinar el retiro en Recoleta.'
          : ord.trackingNumber
            ? `${ord.shippingCarrier || 'Correo'} · Guía: ${ord.trackingNumber}`
            : ord.fulfillmentStatus === 'shipped'
              ? 'Tu pedido ya fue despachado y está en camino.'
              : 'Se asignará código de seguimiento al despachar.',
        done: isDispatched,
        pending: false,
      },
      {
        label: 'Entregado',
        desc: 'Compra finalizada.',
        done: isDelivered,
        pending: false,
      },
    ];
  };

  return (
    <div style={{ padding: '2.5rem 0 4.5rem', backgroundColor: '#F8FAFC', minHeight: '72vh' }}>
      <div className="container" style={{ maxWidth: '760px' }}>
        <div style={{ fontSize: '0.8rem', color: '#64748B', display: 'flex', gap: '0.45rem', marginBottom: '0.75rem' }}>
          <Link to="/" style={{ color: '#475569' }}>Inicio</Link>
          <span>/</span>
          <span style={{ color: '#0F172A', fontWeight: 600 }}>Seguimiento de Pedidos</span>
        </div>

        <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0F172A', marginBottom: '0.35rem' }}>
          Seguimiento de Pedidos
        </h1>
        <p style={{ color: '#475569', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
          Consultá el estado de tu compra ingresando tu <strong>N° de Pedido</strong> (ej: GL-123456) o tu <strong>DNI</strong>.
        </p>

        <form
          onSubmit={handleSearch}
          style={{
            display: 'flex',
            gap: '0.6rem',
            flexWrap: 'wrap',
            backgroundColor: '#FFFFFF',
            padding: '1rem',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            marginBottom: '1.5rem',
          }}
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ej: GL-123456 o tu DNI sin puntos"
            style={{
              flex: 1,
              minWidth: '220px',
              padding: '0.68rem 0.9rem',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '0.92rem',
              color: '#0F172A',
            }}
          />
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.68rem 1.25rem' }}
          >
            <Search size={17} />
            <span>{loading ? 'Buscando...' : 'Buscar Pedido'}</span>
          </button>
        </form>

        {error && (
          <div style={{ padding: '0.9rem 1rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '10px', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '0.88rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {searched && !loading && !error && results.length === 0 && (
          <div style={{ padding: '3rem 1.5rem', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <Package size={42} color="#CBD5E1" style={{ margin: '0 auto 0.65rem' }} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0F172A' }}>No encontramos pedidos con ese dato</h2>
            <p style={{ fontSize: '0.86rem', color: '#64748B', marginTop: '0.3rem' }}>
              Verificá que el número de orden o DNI sea correcto.
            </p>
          </div>
        )}

        {results.length > 1 && (
          <div style={{ marginBottom: '1rem', backgroundColor: '#FFFFFF', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
            <label htmlFor="track-select" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.35rem' }}>
              Encontramos {results.length} pedidos asociados a ese DNI. Seleccioná uno:
            </label>
            <select
              id="track-select"
              value={activeOrder?.id || ''}
              onChange={(e) => setSelectedId(e.target.value)}
              style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
            >
              {results.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.orderNumber} — {new Date(r.createdAt).toLocaleDateString('es-AR')} — {formatCurrencyArs(r.totalArs)} ({r.paymentStatus === 'approved' ? 'Pago Aprobado' : 'Pago Pendiente'})
                </option>
              ))}
            </select>
          </div>
        )}

        {activeOrder && (
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', paddingBottom: '1rem', borderBottom: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748B' }}>ORDEN</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#0F172A' }}>{activeOrder.orderNumber}</div>
                <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                  {activeOrder.customerMaskedName} ({activeOrder.customerMaskedEmail}) · {new Date(activeOrder.createdAt).toLocaleDateString('es-AR')}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                  <span
                    style={{
                      padding: '0.22rem 0.6rem',
                      borderRadius: '9999px',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      backgroundColor: activeOrder.fulfillmentStatus === 'delivered' ? '#DCFCE7' : '#EFF6FF',
                      color: activeOrder.fulfillmentStatus === 'delivered' ? '#15803D' : '#1D4ED8',
                      border: '1px solid #BFDBFE',
                    }}
                  >
                    {getFulfillmentLabel(activeOrder.fulfillmentStatus)}
                  </span>
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#0F172A' }}>{formatCurrencyArs(activeOrder.totalArs)} ARS</div>
                <div style={{ fontSize: '0.76rem', color: '#64748B' }}>USD {formatCurrencyUsd(activeOrder.totalUsd)}</div>
              </div>
            </div>

            {/* Timeline */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.4rem' }}>
              {getTimelineSteps(activeOrder).map((st, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: st.done ? '#DCFCE7' : st.pending ? '#FEF3C7' : '#F1F5F9',
                      color: st.done ? '#16A34A' : st.pending ? '#D97706' : '#94A3B8',
                    }}
                  >
                    {st.done ? <CheckCircle2 size={16} /> : st.pending ? <Clock size={16} /> : <Truck size={15} />}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: st.done ? '#15803D' : st.pending ? '#B45309' : '#334155' }}>
                      {st.label}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>{st.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Items */}
            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '1rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Productos del pedido
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
                {activeOrder.items.map((it, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span>{it.quantity}x {it.productName}</span>
                    <strong>{formatCurrencyArs(it.totalPriceArs)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
