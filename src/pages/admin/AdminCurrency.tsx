import React, { useState } from 'react';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { useStore } from '../../context/StoreContext';
import { RefreshCw, Check } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

export const AdminCurrency: React.FC = () => {
  const { settings: exchangeSettings, updateSettings, fetchLiveRate, isLoading } = useExchangeRate();
  const { products } = useStore();

  const [isAuto, setIsAuto] = useState(exchangeSettings.isAuto);
  const [blueRate, setBlueRate] = useState(exchangeSettings.blueRate);
  const [spreadPercent, setSpreadPercent] = useState(exchangeSettings.spreadPercent || 0);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      isAuto,
      blueRate: Number(blueRate),
      spreadPercent: Number(spreadPercent),
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 900 }}>Gestor de Dólar Blue</h1>
        <p style={{ color: '#64748B', fontSize: '0.88rem', marginTop: '0.2rem' }}>
          Controlá la cotización con la que se convierten todos los precios en USD a Pesos Argentinos.
        </p>
      </div>

      {savedSuccess && (
        <div style={{ padding: '0.9rem 1rem', backgroundColor: '#DCFCE7', border: '1px solid #BBF7D0', borderRadius: '8px', color: '#15803D', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontWeight: 700 }}>
          <Check size={18} />
          <span>¡Cotización actualizada en toda la tienda!</span>
        </div>
      )}

      <div style={{ backgroundColor: '#FFFFFF', padding: '1.75rem', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1.5rem' }}>
        <form onSubmit={handleSave}>
          <div style={{ marginBottom: '1.35rem' }}>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.5rem' }}>Modo de Cotización</label>
            <div className="gl-grid-2">
              <button
                type="button"
                onClick={() => setIsAuto(true)}
                style={{
                  padding: '0.9rem',
                  borderRadius: '8px',
                  border: isAuto ? '2px solid #0F172A' : '1px solid #E2E8F0',
                  backgroundColor: isAuto ? '#F8FAFC' : '#FFFFFF',
                  textAlign: 'left',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Automático (API Dólar Blue)</div>
                <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '0.2rem' }}>Consulta dolarapi.com cada 15 min.</div>
              </button>

              <button
                type="button"
                onClick={() => setIsAuto(false)}
                style={{
                  padding: '0.9rem',
                  borderRadius: '8px',
                  border: !isAuto ? '2px solid #DC2626' : '1px solid #E2E8F0',
                  backgroundColor: !isAuto ? '#FEF2F2' : '#FFFFFF',
                  textAlign: 'left',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Manual (Valor Fijo)</div>
                <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '0.2rem' }}>Usás el valor exacto que vos definas.</div>
              </button>
            </div>
          </div>

          <div className="gl-grid-2" style={{ marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.35rem' }}>Valor Dólar Blue (ARS)</label>
              <input
                type="number"
                min="1"
                value={blueRate}
                onChange={(e) => setBlueRate(Number(e.target.value))}
                style={{ width: '100%', padding: '0.65rem 0.85rem', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '1.05rem', fontWeight: 700 }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.35rem' }}>Margen / Spread (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                value={spreadPercent}
                onChange={(e) => setSpreadPercent(Number(e.target.value))}
                style={{ width: '100%', padding: '0.65rem 0.85rem', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '1.05rem', fontWeight: 700 }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary">
              <Check size={17} />
              <span>Guardar Cotización</span>
            </button>
            {isAuto && (
              <button type="button" onClick={fetchLiveRate} disabled={isLoading} className="btn btn-secondary">
                <RefreshCw size={15} />
                <span>{isLoading ? 'Consultando...' : 'Actualizar desde API ahora'}</span>
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.85rem' }}>Vista Previa en Productos</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {products.slice(0, 3).map((p) => {
            const sim = Math.round(p.priceUsd * Number(blueRate) * (1 + Number(spreadPercent) / 100));
            return (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{p.name}</span>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, color: '#0284C7' }}>{formatCurrencyArs(sim)} ARS</div>
                  <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{formatCurrencyUsd(p.priceUsd)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
