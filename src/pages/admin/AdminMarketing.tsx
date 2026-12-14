import React, { useState } from 'react';
import { Megaphone, Plus, Trash2, Tag, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Coupon, GameType } from '../../types';
import { useToast } from '../../components/admin/ToastContext';

const GAME_OPTIONS: Array<{ value: GameType; label: string }> = [
  { value: 'pokemon', label: 'Pokémon' },
  { value: 'onepiece', label: 'One Piece' },
  { value: 'yugioh', label: 'Yu-Gi-Oh!' },
  { value: 'magic', label: 'Magic' },
  { value: 'dragonball', label: 'Dragon Ball' },
  { value: 'accessories', label: 'Accesorios' },
  { value: 'other', label: 'Otros' },
];

export function AdminMarketing() {
  const { coupons, addCoupon, toggleCoupon, deleteCoupon, settings, updateSettings } = useStore();
  const { showToast } = useToast();

  const [code, setCode] = useState('');
  const [type, setType] = useState<Coupon['type']>('percent');
  const [value, setValue] = useState('10');
  const [minPurchaseUsd, setMinPurchaseUsd] = useState('0');
  const [maxUses, setMaxUses] = useState('100');
  const [expiresAt, setExpiresAt] = useState('2027-06-30');
  const [categoryScope, setCategoryScope] = useState<'all' | GameType>('all');

  const [topBannerText, setTopBannerText] = useState(settings.topBannerText);
  const [topBannerEnabled, setTopBannerEnabled] = useState(settings.topBannerEnabled ?? true);
  const [freeShippingArs, setFreeShippingArs] = useState(String(settings.freeShippingThresholdArs));
  const [volumeThresholdUsd, setVolumeThresholdUsd] = useState(String(settings.volumeDiscountThresholdUsd));
  const [volumeMinItems, setVolumeMinItems] = useState(String(settings.volumeDiscountMinItems ?? 2));
  const [volumeDiscountPct, setVolumeDiscountPct] = useState(String(settings.volumeDiscountPercent));

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      showToast('Ingresá un código de cupón', { type: 'warning' });
      return;
    }
    addCoupon({
      code: code.trim().toUpperCase(),
      type,
      value: Number(value) || 0,
      minPurchaseUsd: Number(minPurchaseUsd) || 0,
      maxUses: Number(maxUses) || 50,
      expiresAt,
      active: true,
      categoryScope,
    });
    setCode('');
    showToast(`Cupón ${code.trim().toUpperCase()} creado`, { type: 'success' });
  };

  const handleSavePromos = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      topBannerText,
      topBannerEnabled,
      freeShippingThresholdArs: Number(freeShippingArs) || 0,
      volumeDiscountThresholdUsd: Math.max(300, Number(volumeThresholdUsd) || 300),
      volumeDiscountMinItems: Math.max(2, Number(volumeMinItems) || 2),
      volumeDiscountPercent: Number(volumeDiscountPct) || 0,
    });
    showToast('Promociones y barra superior actualizadas', { type: 'success' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Marketing, Cupones & Promociones</h1>
          <p className="adm-page-sub">
            Creá códigos de descuento, configurá promociones automáticas por volumen y editá el cintillo superior de la web.
          </p>
        </div>
      </div>

      <div className="adm-grid-2">
        <form onSubmit={handleCreateCoupon} className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag size={16} color="#DC2626" />
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Generador de Cupones</h2>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="c-code" className="adm-label">Código del Cupón *</label>
              <input
                id="c-code"
                type="text"
                placeholder="EJ: GRANDLINE10"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="adm-input"
                style={{ textTransform: 'uppercase', fontWeight: 700 }}
              />
            </div>
            <div className="adm-field">
              <label htmlFor="c-type" className="adm-label">Tipo de Beneficio</label>
              <select id="c-type" value={type} onChange={(e) => setType(e.target.value as Coupon['type'])} className="adm-select">
                <option value="percent">Porcentaje (% OFF)</option>
                <option value="fixed_usd">Monto Fijo (USD)</option>
                <option value="fixed_ars">Monto Fijo (ARS)</option>
                <option value="free_shipping">Envío Gratis</option>
              </select>
            </div>
          </div>

          <div className="adm-grid-3">
            <div className="adm-field">
              <label htmlFor="c-val" className="adm-label">Valor</label>
              <input id="c-val" type="number" value={value} onChange={(e) => setValue(e.target.value)} className="adm-input adm-num" />
            </div>
            <div className="adm-field">
              <label htmlFor="c-min" className="adm-label">Compra mín. (USD)</label>
              <input id="c-min" type="number" value={minPurchaseUsd} onChange={(e) => setMinPurchaseUsd(e.target.value)} className="adm-input adm-num" />
            </div>
            <div className="adm-field">
              <label htmlFor="c-uses" className="adm-label">Límite usos</label>
              <input id="c-uses" type="number" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} className="adm-input adm-num" />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="c-exp" className="adm-label">Vencimiento</label>
              <input id="c-exp" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="adm-input" />
            </div>
            <div className="adm-field">
              <label htmlFor="c-scope" className="adm-label">Aplicar a</label>
              <select id="c-scope" value={categoryScope} onChange={(e) => setCategoryScope(e.target.value as 'all' | GameType)} className="adm-select">
                <option value="all">Toda la tienda</option>
                {GAME_OPTIONS.map((g) => <option key={g.value} value={g.value}>Solo {g.label}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="adm-btn adm-btn-accent">
            <Plus size={15} /> Crear Cupón
          </button>
        </form>

        <form onSubmit={handleSavePromos} className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Megaphone size={16} color="#0F172A" />
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Barra de Anuncios & Promos Automáticas</h2>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
            <input type="checkbox" checked={topBannerEnabled} onChange={(e) => setTopBannerEnabled(e.target.checked)} />
            <span>Mostrar barra móvil superior en la tienda</span>
          </label>

          <div className="adm-field">
            <label htmlFor="ann-text" className="adm-label">Texto del Cintillo Superior</label>
            <textarea id="ann-text" rows={2} value={topBannerText} onChange={(e) => setTopBannerText(e.target.value)} className="adm-textarea" />
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="p-ship" className="adm-label">Envío Gratis desde (ARS)</label>
              <input id="p-ship" type="number" value={freeShippingArs} onChange={(e) => setFreeShippingArs(e.target.value)} className="adm-input adm-num" />
            </div>
            <div className="adm-field">
              <label htmlFor="p-vol-usd" className="adm-label">Descuento desde (USD)</label>
              <input id="p-vol-usd" type="number" min="300" value={volumeThresholdUsd} onChange={(e) => setVolumeThresholdUsd(e.target.value)} className="adm-input adm-num" />
            </div>
            <div className="adm-field">
              <label htmlFor="p-vol-items" className="adm-label">Mínimo Productos (SI O SI)</label>
              <input id="p-vol-items" type="number" min="2" value={volumeMinItems} onChange={(e) => setVolumeMinItems(e.target.value)} className="adm-input adm-num" />
            </div>
            <div className="adm-field">
              <label htmlFor="p-vol-pct" className="adm-label">% Descuento Auto</label>
              <input id="p-vol-pct" type="number" value={volumeDiscountPct} onChange={(e) => setVolumeDiscountPct(e.target.value)} className="adm-input adm-num" />
            </div>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <button type="submit" className="adm-btn adm-btn-primary" style={{ width: '100%' }}>
              <Sparkles size={14} /> Guardar Marketing & Promos
            </button>
          </div>
        </form>
      </div>

      <div className="adm-card" style={{ overflow: 'hidden' }}>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Beneficio</th>
                <th>Mínimo</th>
                <th>Alcance</th>
                <th>Usos</th>
                <th>Vence</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 800, letterSpacing: '0.03em' }}>{c.code}</td>
                  <td className="adm-num" style={{ fontWeight: 600 }}>
                    {c.type === 'percent'
                      ? `${c.value}% OFF`
                      : c.type === 'fixed_usd'
                      ? `USD $${c.value}`
                      : c.type === 'fixed_ars'
                      ? `$${c.value} ARS`
                      : 'Envío Gratis'}
                  </td>
                  <td className="adm-num">{c.minPurchaseUsd > 0 ? `USD $${c.minPurchaseUsd}` : 'Sin mínimo'}</td>
                  <td>{c.categoryScope === 'all' ? 'Toda la tienda' : c.categoryScope}</td>
                  <td className="adm-num">{c.usedCount} / {c.maxUses}</td>
                  <td className="adm-num" style={{ fontSize: 12 }}>{c.expiresAt}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        toggleCoupon(c.id);
                        showToast(`Cupón ${c.code} ${c.active ? 'pausado' : 'activado'}`, { type: 'info' });
                      }}
                      className={`adm-badge ${c.active ? 'adm-badge-success' : 'adm-badge-neutral'}`}
                    >
                      {c.active ? 'Activo' : 'Pausado'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={() => {
                        deleteCoupon(c.id);
                        showToast(`Cupón ${c.code} eliminado`, { type: 'warning' });
                      }}
                      aria-label={`Eliminar cupón ${c.code}`}
                      className="adm-btn adm-btn-danger-soft adm-btn-sm"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
