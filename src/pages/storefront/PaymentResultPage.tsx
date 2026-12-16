import React from 'react';
import { useSearchParams, useLocation, Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { CheckCircle2, MessageCircle, ArrowLeft, Clock, Receipt, AlertTriangle, MapPin } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd, getWhatsAppLink } from '../../lib/utils';
import { Order } from '../../types';

export const PaymentResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { settings, orders } = useStore();

  const paymentMethod = searchParams.get('method') || 'mercadopago';
  const rawStatus = searchParams.get('status') || (paymentMethod === 'transferencia' ? 'pending' : 'approved');
  const isTransferPending = paymentMethod === 'transferencia' || rawStatus !== 'approved';
  const orderNumber = searchParams.get('order') || `GL-${Math.floor(100000 + Math.random() * 900000)}`;

  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const order = stateOrder || orders.find((o) => o.orderNumber === orderNumber);

  const whatsappMessage = `¡Hola Grand Line TCG! Acabo de realizar el pedido N° *${orderNumber}*. Adjunto el comprobante de pago para confirmar la compra.`;
  const whatsappUrl = getWhatsAppLink(settings.supportPhoneRaw, whatsappMessage);

  return (
    <div style={{ padding: '3rem 0 5rem', backgroundColor: '#F8FAFC' }}>
      <div className="container" style={{ maxWidth: '680px' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            padding: '2rem 1.5rem',
            textAlign: 'center',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: isTransferPending ? '#FEF3C7' : '#DCFCE7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.15rem',
              color: isTransferPending ? '#D97706' : '#16A34A',
            }}
          >
            {isTransferPending ? <Clock size={34} /> : <CheckCircle2 size={34} />}
          </div>

          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '0.45rem', color: '#0F172A' }}>
            {isTransferPending ? 'Pedido Pendiente de Pago' : '¡Pedido Confirmado!'}
          </h1>
          <p style={{ color: '#475569', fontSize: '0.92rem', marginBottom: '1.35rem', lineHeight: 1.5 }}>
            {isTransferPending
              ? 'Registramos tu orden correctamente. El pedido quedará pendiente de pago hasta recibir la transferencia y el comprobante.'
              : 'Gracias por tu compra en Grand Line TCG. Tu pago fue acreditado y ya confirmamos tu orden.'}
          </p>

          <div
            style={{
              backgroundColor: '#F8FAFC',
              borderRadius: '10px',
              padding: '0.95rem 1rem',
              border: '1px solid #E2E8F0',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 700 }}>NÚMERO DE ORDEN</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#0F172A' }}>{orderNumber}</div>
            </div>
            <span
              style={{
                fontSize: '0.76rem',
                backgroundColor: isTransferPending ? '#FEF3C7' : '#DCFCE7',
                color: isTransferPending ? '#B45309' : '#15803D',
                padding: '0.3rem 0.7rem',
                borderRadius: '6px',
                fontWeight: 800,
              }}
            >
              {isTransferPending ? 'Pendiente de pago' : 'Confirmado'}
            </span>
          </div>

          {paymentMethod === 'transferencia' && (
            <>
              <div
                style={{
                  backgroundColor: '#FFFBEB',
                  border: '1px solid #FDE68A',
                  borderRadius: '10px',
                  padding: '0.9rem 1rem',
                  textAlign: 'left',
                  marginBottom: '1.15rem',
                  display: 'flex',
                  gap: '0.6rem',
                  alignItems: 'flex-start',
                  fontSize: '0.84rem',
                  color: '#92400E',
                  lineHeight: 1.45,
                }}
              >
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '0.1rem', color: '#D97706' }} />
                <div>
                  <strong>Importante:</strong> Sí o sí tenés que enviar el comprobante de transferencia por WhatsApp.{' '}
                  Una vez recibido el comprobante en WhatsApp y acreditado el dinero, te mandamos la confirmación del pedido por email.
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '0.75rem',
                  textAlign: 'left',
                  marginBottom: '1.25rem',
                  fontSize: '0.83rem',
                  color: '#0F172A',
                }}
              >
                <div style={{ backgroundColor: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: '10px', padding: '0.95rem', lineHeight: 1.55 }}>
                  <h4 style={{ color: '#0369A1', marginBottom: '0.4rem', fontWeight: 800 }}>Transferencia en Pesos (ARS)</h4>
                  <div><strong>Banco:</strong> {settings.bankName || 'Ualá Bank S.A.U.'}</div>
                  <div><strong>Titular:</strong> {settings.bankHolder}</div>
                  <div><strong>Alias:</strong> {settings.bankAlias}</div>
                  <div><strong>CBU:</strong> {settings.bankCbu}</div>
                </div>

                <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', padding: '0.95rem', lineHeight: 1.55 }}>
                  <h4 style={{ color: '#166534', marginBottom: '0.4rem', fontWeight: 800 }}>Transferencia en Dólares (USD)</h4>
                  <div><strong>Banco:</strong> {settings.bankUsdName || 'Banco Galicia'}</div>
                  <div><strong>Titular:</strong> {settings.bankUsdHolder || 'Nicolas Fernandez Garavano'}</div>
                  <div><strong>Alias:</strong> {settings.bankUsdAlias || 'Grandline.usd'}</div>
                  <div><strong>CTA:</strong> {settings.bankUsdAccount || '4031840-1 011-4'}</div>
                  <div><strong>CBU:</strong> {settings.bankUsdCbu || '00700115-31004031840145'}</div>
                  <div><strong>CUIL:</strong> {settings.bankUsdCuil || '20384650784'}</div>
                </div>
              </div>
            </>
          )}

          {order && (
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '1rem',
                textAlign: 'left',
                marginBottom: '1.35rem',
                fontSize: '0.84rem',
                color: '#1E293B',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.75rem', fontSize: '0.92rem' }}>
                <Receipt size={16} color="#0284C7" />
                <span>Remito / Detalle de tu Compra</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.5rem', marginBottom: '0.85rem', paddingBottom: '0.75rem', borderBottom: '1px solid #E2E8F0', fontSize: '0.8rem', color: '#475569' }}>
                <div>
                  <div><strong>Cliente:</strong> {order.customerName}</div>
                  <div><strong>Email:</strong> {order.customerEmail}</div>
                  <div><strong>Teléfono:</strong> {order.customerPhone}</div>
                  {order.customerDni && <div><strong>DNI:</strong> {order.customerDni}</div>}
                </div>
                <div>
                  <div>
                    <strong>Entrega:</strong>{' '}
                    {order.deliveryMethod === 'shipping' ? 'Envío a Domicilio' : 'Retiro en Punto de Entrega (Recoleta, CABA)'}
                  </div>
                  {order.deliveryMethod === 'shipping' && order.shippingAddress && (
                    <div>
                      <strong>Dirección:</strong> {order.shippingAddress.street} {order.shippingAddress.number}
                      {order.shippingAddress.apartment ? ` (${order.shippingAddress.apartment})` : ''}, {order.shippingAddress.city},{' '}
                      {order.shippingAddress.province} (CP {order.shippingAddress.postalCode})
                    </div>
                  )}
                  <div>
                    <strong>Medio de pago:</strong>{' '}
                    {order.paymentMethod === 'transferencia'
                      ? 'Transferencia Bancaria (ARS / USD)'
                      : order.paymentMethod === 'mercadopago'
                        ? 'Mercado Pago'
                        : order.paymentMethod === 'efectivo_usd'
                          ? 'Efectivo (Dólares USD)'
                          : order.paymentMethod === 'efectivo_ars'
                            ? 'Efectivo (Pesos ARS)'
                            : order.paymentMethod === 'paypal'
                              ? 'PayPal (USD)'
                              : 'Efectivo al Retirar'}
                  </div>
                </div>
              </div>

              {/* Recuadrito destacado de Modalidad (igual a Suplementos Top) */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '10px',
                  padding: '0.85rem 1rem',
                  marginBottom: '0.95rem',
                  display: 'flex',
                  gap: '0.7rem',
                  alignItems: 'flex-start',
                }}
              >
                <MapPin size={18} color="#475569" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
                <div style={{ fontSize: '0.8rem', color: '#334155', lineHeight: 1.5 }}>
                  <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: '0.2rem' }}>
                    {order.deliveryMethod === 'pickup'
                      ? 'MODALIDAD: RETIRO EN PUNTO DE ENTREGA RECOLETA'
                      : 'MODALIDAD: ENVÍO A DOMICILIO'}
                  </div>
                  {order.deliveryMethod === 'pickup' ? (
                    <>
                      <div><strong>Punto de entrega:</strong> {settings.pickupAddress}</div>
                      <div>
                        <strong>Horarios:</strong> {settings.hoursDescription}. Podés acercarte presentando tu DNI ({order.customerDni}) o indicando tu número #{order.orderNumber}.
                      </div>
                    </>
                  ) : (
                    <>
                      {order.shippingAddress && (
                        <div>
                          <strong>Dirección:</strong> {order.shippingAddress.street} {order.shippingAddress.number}
                          {order.shippingAddress.apartment ? ` (${order.shippingAddress.apartment})` : ''}, {order.shippingAddress.city},{' '}
                          {order.shippingAddress.province} (CP {order.shippingAddress.postalCode})
                        </div>
                      )}
                      <div><strong>Celular de entrega:</strong> {order.customerPhone}</div>
                    </>
                  )}
                </div>
              </div>

              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.45rem' }}>
                DETALLE DE PRODUCTOS COMPRADOS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '0.8rem' }}>
                {order.items.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'baseline' }}>
                    <span style={{ color: '#0F172A', fontWeight: 600 }}>
                      {item.quantity}x {item.productName}
                    </span>
                    <span style={{ fontWeight: 700, whiteSpace: 'nowrap', color: '#0F172A' }}>
                      USD {formatCurrencyUsd(item.unitPriceUsd * item.quantity)} · {formatCurrencyArs(item.totalPriceArs)} ARS
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.82rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span>Subtotal:</span>
                  <span>USD {formatCurrencyUsd(order.subtotalUsd)} · {formatCurrencyArs(order.subtotalArs)} ARS</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span>Envío:</span>
                  <span style={{ color: order.shippingFeeArs === 0 ? '#16A34A' : '#0F172A', fontWeight: 700 }}>
                    {order.shippingFeeArs === 0 ? 'GRATIS / Sin cargo' : `${formatCurrencyArs(order.shippingFeeArs)} ARS`}
                  </span>
                </div>
                {order.discountArs > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A', fontWeight: 700 }}>
                    <span>Descuento aplicado:</span>
                    <span>- {formatCurrencyArs(order.discountArs)} ARS</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: '0.98rem', color: '#0F172A', paddingTop: '0.35rem', borderTop: '1px dashed #CBD5E1' }}>
                  <span>TOTAL A ABONAR:</span>
                  <span>USD {formatCurrencyUsd(order.totalUsd)} · {formatCurrencyArs(order.totalArs)} ARS</span>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              style={{
                width: '100%',
                height: 'auto',
                minHeight: '46px',
                padding: '0.8rem 1rem',
                whiteSpace: 'normal',
                textAlign: 'center',
                lineHeight: 1.35,
              }}
            >
              <MessageCircle size={18} style={{ flexShrink: 0 }} />
              <span>Enviar Comprobante por WhatsApp (Obligatorio)</span>
            </a>
            <Link to="/catalogo" className="btn btn-secondary" style={{ width: '100%' }}>
              <ArrowLeft size={16} />
              <span>Volver a la Tienda</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
