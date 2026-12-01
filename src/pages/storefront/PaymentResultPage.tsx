import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { CheckCircle2, MessageCircle, ArrowLeft, Clock } from 'lucide-react';
import { getWhatsAppLink } from '../../lib/utils';

export const PaymentResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { settings } = useStore();

  const status = searchParams.get('status') || 'approved';
  const orderNumber = searchParams.get('order') || `GL-${Math.floor(100000 + Math.random() * 900000)}`;
  const paymentMethod = searchParams.get('method') || 'mercadopago';

  const whatsappMessage = `¡Hola Grand Line TCG! Acabo de realizar el pedido N° *${orderNumber}*. Quería confirmar el pago y coordinar la entrega.`;
  const whatsappUrl = getWhatsAppLink(settings.supportPhoneRaw, whatsappMessage);

  return (
    <div style={{ padding: '4rem 0 5rem', backgroundColor: '#F8FAFC' }}>
      <div className="container" style={{ maxWidth: '600px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '2.25rem', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: status === 'approved' ? '#DCFCE7' : '#FEF3C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
              color: status === 'approved' ? '#16A34A' : '#D97706',
            }}
          >
            {status === 'approved' ? <CheckCircle2 size={34} /> : <Clock size={34} />}
          </div>

          <h1 style={{ fontSize: '1.65rem', fontWeight: 900, marginBottom: '0.45rem' }}>
            {status === 'approved' ? '¡Pedido Confirmado!' : 'Pedido Pendiente de Pago'}
          </h1>
          <p style={{ color: '#64748B', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            Gracias por tu compra en Grand Line TCG. Ya registramos tu orden.
          </p>

          <div style={{ backgroundColor: '#F8FAFC', borderRadius: '10px', padding: '1rem', border: '1px solid #E2E8F0', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 700 }}>NÚMERO DE ORDEN</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#0F172A' }}>{orderNumber}</div>
            </div>
            <span style={{ fontSize: '0.76rem', backgroundColor: '#DCFCE7', color: '#15803D', padding: '0.25rem 0.65rem', borderRadius: '6px', fontWeight: 700 }}>
              Registrado
            </span>
          </div>

          {paymentMethod === 'transferencia' && (
            <div style={{ backgroundColor: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: '10px', padding: '1rem', textAlign: 'left', marginBottom: '1.5rem', fontSize: '0.86rem', color: '#0F172A' }}>
              <h4 style={{ color: '#0369A1', marginBottom: '0.4rem' }}>Datos para Transferencia ({settings.transferDiscountPercent}% OFF)</h4>
              <p><strong>Alias:</strong> {settings.bankAlias}</p>
              <p><strong>CBU:</strong> {settings.bankCbu}</p>
              <p><strong>Titular:</strong> {settings.bankHolder}</p>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp" style={{ width: '100%' }}>
              <MessageCircle size={18} />
              <span>Enviar Comprobante / Coordinar por WhatsApp</span>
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
