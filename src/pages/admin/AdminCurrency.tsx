import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  DollarSign,
  RotateCcw,
  Percent,
  CheckCircle2,
  Sliders,
  History,
  CreditCard,
} from 'lucide-react';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { useStore } from '../../context/StoreContext';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';
import { GameType } from '../../types';
import { useToast } from '../../components/admin/ToastContext';
import styles from './AdminModules.module.css';

const GAME_OPTIONS: Array<{ value: GameType; label: string }> = [
  { value: 'pokemon', label: 'Pokémon' },
  { value: 'onepiece', label: 'One Piece' },
  { value: 'yugioh', label: 'Yu-Gi-Oh!' },
  { value: 'magic', label: 'Magic' },
  { value: 'dragonball', label: 'Dragon Ball' },
  { value: 'accessories', label: 'Accesorios' },
  { value: 'other', label: 'Otros' },
];

export function AdminCurrency() {
  const { settings: exchangeSettings, updateSettings: updateExchange, fetchLiveRate, isLoading } = useExchangeRate();
  const { products, priceHistory, bulkUpdatePrices, rollbackPriceChange, settings, updateSettings, adminSession, refreshStoreFromDb } = useStore();
  const { showToast } = useToast();
  const [dryRunConfirmed, setDryRunConfirmed] = useState(false);
  const [expansionFilter, setExpansionFilter] = useState('');
  const [rarityFilter, setRarityFilter] = useState('');
  const [serverPreview, setServerPreview] = useState<Array<{ id: string; name: string; oldUsd: number; newUsd: number; newArs: number }> | null>(null);

  // Dólar Blue local form
  const [manualRate, setManualRate] = useState(String(exchangeSettings.blueRate));
  const [spreadPercent, setSpreadPercent] = useState(String(exchangeSettings.spreadPercent || 0));
  const [spreadFixedArs, setSpreadFixedArs] = useState(String(exchangeSettings.spreadFixedArs || 0));

  // Bulk Price Engine form
  const [scope, setScope] = useState<'all' | GameType>('all');
  const [mode, setMode] = useState<'percent' | 'fixed_usd'>('percent');
  const [amount, setAmount] = useState('10');
  const [roundArsTo, setRoundArsTo] = useState<0 | 100 | 500>(100);

  // Payment & Volume discount rules
  const [transferDiscount, setTransferDiscount] = useState(String(settings.transferDiscountPercent));
  const [volumeThresholdUsd, setVolumeThresholdUsd] = useState(String(settings.volumeDiscountThresholdUsd));
  const [volumeMinItems, setVolumeMinItems] = useState(String(settings.volumeDiscountMinItems ?? 2));
  const [volumeDiscount, setVolumeDiscount] = useState(String(settings.volumeDiscountPercent));
  const [installmentsCount, setInstallmentsCount] = useState(String(settings.installmentsCount));

  const effectiveRate = useMemo(() => {
    const base = Number(manualRate) || exchangeSettings.blueRate;
    const pct = Number(spreadPercent) || 0;
    const fixed = Number(spreadFixedArs) || 0;
    return Math.max(1, Math.round(base * (1 + pct / 100) + fixed));
  }, [manualRate, spreadPercent, spreadFixedArs, exchangeSettings.blueRate]);

  const affectedPreview = useMemo(() => {
    const list = scope === 'all' ? products : products.filter((p) => p.game === scope);
    const num = Number(amount) || 0;
    return list.slice(0, 5).map((p) => {
      const nextUsd =
        mode === 'percent'
          ? Math.max(0.5, Number((p.priceUsd * (1 + num / 100)).toFixed(2)))
          : Math.max(0.5, Number((p.priceUsd + num).toFixed(2)));
      let nextArs = Math.round(nextUsd * exchangeSettings.blueRate);
      if (roundArsTo > 0) {
        nextArs = Math.round(nextArs / roundArsTo) * roundArsTo;
      }
      return { id: p.id, name: p.name, oldUsd: p.priceUsd, newUsd: nextUsd, newArs: nextArs };
    });
  }, [products, scope, mode, amount, roundArsTo, exchangeSettings.blueRate]);

  const handleApplyExchange = () => {
    updateExchange({
      blueRate: effectiveRate,
      spreadPercent: Number(spreadPercent) || 0,
      spreadFixedArs: Number(spreadFixedArs) || 0,
      lastUpdated: new Date().toISOString(),
    });
    showToast('Cotización actualizada', {
      type: 'success',
      description: `Dólar Blue activo fijado en ${formatCurrencyArs(effectiveRate)}.`,
    });
  };

  const handleSyncApi = async () => {
    await fetchLiveRate();
    showToast('Sincronizado con dolarapi.com', { type: 'info' });
  };

  const handleDryRun = async () => {
    const num = Number(amount);
    if (Number.isNaN(num) || num === 0) {
      showToast('Ingresá un valor distinto de 0', { type: 'warning' });
      return;
    }
    try {
      const res = await fetch('/api/admin/prices-bulk', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(adminSession.csrfToken ? { 'x-csrf-token': adminSession.csrfToken } : {}),
        },
        body: JSON.stringify({
          action: 'dry_run',
          game: scope,
          expansion: expansionFilter || undefined,
          rarity: rarityFilter || undefined,
          mode,
          amount: num,
          roundArsTo,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setServerPreview(data.preview || []);
      }
    } catch {
      setServerPreview(null);
    }
    setDryRunConfirmed(true);
    showToast('Dry Run generado — revisá los precios antes de confirmar', { type: 'info' });
  };

  const handleApplyBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (Number.isNaN(num) || num === 0) {
      showToast('Ingresá un valor distinto de 0', { type: 'warning' });
      return;
    }
    if (!dryRunConfirmed) {
      await handleDryRun();
      return;
    }

    try {
      const res = await fetch('/api/admin/prices-bulk', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(adminSession.csrfToken ? { 'x-csrf-token': adminSession.csrfToken } : {}),
        },
        body: JSON.stringify({
          action: 'apply',
          game: scope,
          expansion: expansionFilter || undefined,
          rarity: rarityFilter || undefined,
          mode,
          amount: num,
          roundArsTo,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        await refreshStoreFromDb();
        setDryRunConfirmed(false);
        setServerPreview(null);
        showToast('Actualización masiva aplicada en SQL', {
          type: 'success',
          description: `${d.affectedCount} productos actualizados (${d.description}).`,
        });
        return;
      }
    } catch {
      // Fallback local
    }

    const entry = bulkUpdatePrices({
      scope,
      mode,
      amount: num,
      roundArsTo,
      blueRate: exchangeSettings.blueRate,
    });
    setDryRunConfirmed(false);
    showToast('Actualización masiva aplicada', {
      type: 'success',
      description: `${entry.affectedCount} productos actualizados (${entry.description}).`,
    });
  };

  const handleRollback = (historyId: string) => {
    const ok = rollbackPriceChange(historyId);
    if (ok) {
      showToast('Rollback completado', {
        type: 'success',
        description: 'Los precios volvieron exactamente al estado anterior.',
      });
    }
  };

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      transferDiscountPercent: Number(transferDiscount) || 0,
      volumeDiscountThresholdUsd: Math.max(300, Number(volumeThresholdUsd) || 300),
      volumeDiscountMinItems: Math.max(2, Number(volumeMinItems) || 2),
      volumeDiscountPercent: Number(volumeDiscount) || 0,
      installmentsCount: Number(installmentsCount) || 3,
    });
    showToast('Reglas comerciales guardadas', {
      type: 'success',
      description: 'Los descuentos y cuotas ya aplican en toda la tienda.',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Motor de Cotización & Precios Masivos</h1>
          <p className="adm-page-sub">
            Controlá el Dólar Blue con spread automático, actualizá precios por lote con redondeo ARS y revertí cambios en 1 clic.
          </p>
        </div>
        <button type="button" onClick={handleSyncApi} disabled={isLoading} className="adm-btn adm-btn-secondary">
          <RefreshCw size={14} />
          {isLoading ? 'Sincronizando...' : 'Sincronizar DolarAPI ahora'}
        </button>
      </div>

      <div className="adm-grid-2">
        <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <DollarSign size={17} color="#059669" />
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>Cotización Dólar Blue & Colchón</h2>
            </div>
            <span className="adm-badge adm-badge-success adm-num">
              Activo: {formatCurrencyArs(exchangeSettings.blueRate)}
            </span>
          </div>

          <div className="adm-tabs">
            <button
              type="button"
              className={`adm-tab ${exchangeSettings.isAuto ? 'active' : ''}`}
              onClick={() => updateExchange({ isAuto: true })}
            >
              Automático (dolarapi.com)
            </button>
            <button
              type="button"
              className={`adm-tab ${!exchangeSettings.isAuto ? 'active' : ''}`}
              onClick={() => updateExchange({ isAuto: false })}
            >
              Manual Fijo
            </button>
          </div>

          <div className="adm-field">
            <label htmlFor="manual-blue" className="adm-label">
              {exchangeSettings.isAuto ? 'Base Blue Actual (ARS)' : 'Cotización Manual (ARS)'}
            </label>
            <input
              id="manual-blue"
              type="number"
              value={manualRate}
              onChange={(e) => setManualRate(e.target.value)}
              className="adm-input adm-num"
            />
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="spread-pct" className="adm-label">Colchón Porcentual (+%)</label>
              <input
                id="spread-pct"
                type="number"
                step="0.5"
                value={spreadPercent}
                onChange={(e) => setSpreadPercent(e.target.value)}
                className="adm-input adm-num"
              />
            </div>
            <div className="adm-field">
              <label htmlFor="spread-fixed" className="adm-label">Colchón Fijo (+$ ARS)</label>
              <input
                id="spread-fixed"
                type="number"
                value={spreadFixedArs}
                onChange={(e) => setSpreadFixedArs(e.target.value)}
                className="adm-input adm-num"
              />
            </div>
          </div>

          <div
            style={{
              padding: '10px 14px',
              borderRadius: 9,
              background: 'var(--adm-surface-2)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Cotización final resultante:</span>
            <strong className="adm-num" style={{ fontSize: 16 }}>{formatCurrencyArs(effectiveRate)}</strong>
          </div>

          <button type="button" onClick={handleApplyExchange} className="adm-btn adm-btn-primary">
            <CheckCircle2 size={15} /> Aplicar Cotización en Toda la Web
          </button>
        </div>

        <form onSubmit={handleSaveRules} className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CreditCard size={17} color="#DC2626" />
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Reglas por Medio de Pago & Volumen</h2>
          </div>
          <p style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: -8 }}>
            Se reflejan automáticamente en la barra superior, fichas de producto y checkout.
          </p>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="rule-transfer" className="adm-label">Descuento Transferencia / Efectivo (%)</label>
              <input
                id="rule-transfer"
                type="number"
                min="0"
                max="60"
                value={transferDiscount}
                onChange={(e) => setTransferDiscount(e.target.value)}
                className="adm-input adm-num"
              />
            </div>
            <div className="adm-field">
              <label htmlFor="rule-installments" className="adm-label">Cuotas sin Interés</label>
              <input
                id="rule-installments"
                type="number"
                min="1"
                max="12"
                value={installmentsCount}
                onChange={(e) => setInstallmentsCount(e.target.value)}
                className="adm-input adm-num"
              />
            </div>
          </div>

          <div className="adm-grid-3">
            <div className="adm-field">
              <label htmlFor="rule-vol-usd" className="adm-label">Mínimo Descuento Volumen (USD)</label>
              <input
                id="rule-vol-usd"
                type="number"
                min="300"
                value={volumeThresholdUsd}
                onChange={(e) => setVolumeThresholdUsd(e.target.value)}
                className="adm-input adm-num"
              />
            </div>
            <div className="adm-field">
              <label htmlFor="rule-vol-items" className="adm-label">Mínimo Productos (SI O SI)</label>
              <input
                id="rule-vol-items"
                type="number"
                min="2"
                value={volumeMinItems}
                onChange={(e) => setVolumeMinItems(e.target.value)}
                className="adm-input adm-num"
              />
            </div>
            <div className="adm-field">
              <label htmlFor="rule-vol-pct" className="adm-label">Descuento por Volumen (%)</label>
              <input
                id="rule-vol-pct"
                type="number"
                min="0"
                max="50"
                value={volumeDiscount}
                onChange={(e) => setVolumeDiscount(e.target.value)}
                className="adm-input adm-num"
              />
            </div>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <button type="submit" className="adm-btn adm-btn-accent" style={{ width: '100%' }}>
              Guardar Reglas Comerciales
            </button>
          </div>
        </form>
      </div>

      {/* Bulk Price Engine */}
      <form onSubmit={handleApplyBulk} className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sliders size={17} color="#0F172A" />
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Actualización Masiva de Precios (Bulk Price Engine)</h2>
        </div>

        <div className="adm-grid-4">
          <div className="adm-field">
            <label htmlFor="bulk-scope" className="adm-label">Alcance</label>
            <select
              id="bulk-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value as 'all' | GameType)}
              className="adm-select"
            >
              <option value="all">Toda la tienda ({products.length} prod.)</option>
              {GAME_OPTIONS.map((g) => (
                <option key={g.value} value={g.value}>
                  Solo {g.label} ({products.filter((p) => p.game === g.value).length})
                </option>
              ))}
            </select>
          </div>

          <div className="adm-field">
            <label htmlFor="bulk-mode" className="adm-label">Tipo de Ajuste</label>
            <select
              id="bulk-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as 'percent' | 'fixed_usd')}
              className="adm-select"
            >
              <option value="percent">Porcentaje (+% / -%)</option>
              <option value="fixed_usd">Monto fijo USD (+$ / -$)</option>
            </select>
          </div>

          <div className="adm-field">
            <label htmlFor="bulk-amount" className="adm-label">Variación ({mode === 'percent' ? '%' : 'USD'})</label>
            <input
              id="bulk-amount"
              type="number"
              step="0.5"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="adm-input adm-num"
            />
          </div>

          <div className="adm-field">
            <label htmlFor="bulk-round" className="adm-label">Redondeo inteligente ARS</label>
            <select
              id="bulk-round"
              value={roundArsTo}
              onChange={(e) => setRoundArsTo(Number(e.target.value) as 0 | 100 | 500)}
              className="adm-select"
            >
              <option value={0}>Sin redondeo</option>
              <option value={100}>Múltiplo de $100 ARS</option>
              <option value={500}>Múltiplo de $500 ARS</option>
            </select>
          </div>
        </div>

        <div style={{ border: '1px solid var(--adm-border)', borderRadius: 10, overflow: 'hidden' }}>
          <div style={{ padding: '8px 14px', background: 'var(--adm-surface-2)', fontSize: 11.5, fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
            <span>Vista previa de impacto (primeros 5 ítems)</span>
            <Percent size={13} />
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Actual USD</th>
                  <th>Nuevo USD</th>
                  <th>Nuevo ARS (con redondeo)</th>
                </tr>
              </thead>
              <tbody>
                {(serverPreview || affectedPreview).slice(0, 8).map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td className="adm-num">{formatCurrencyUsd(item.oldUsd)}</td>
                    <td className="adm-num" style={{ fontWeight: 700, color: item.newUsd >= item.oldUsd ? '#059669' : '#DC2626' }}>
                      {formatCurrencyUsd(item.newUsd)}
                    </td>
                    <td className="adm-num" style={{ fontWeight: 700 }}>{formatCurrencyArs(item.newArs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="adm-grid-2">
          <div className="adm-field">
            <label htmlFor="bulk-exp" className="adm-label">Filtrar por Expansión / Set (opcional)</label>
            <input id="bulk-exp" value={expansionFilter} onChange={(e) => { setExpansionFilter(e.target.value); setDryRunConfirmed(false); }} placeholder="Ej: 151, Surging Sparks" className="adm-input" />
          </div>
          <div className="adm-field">
            <label htmlFor="bulk-rar" className="adm-label">Filtrar por Rareza (opcional)</label>
            <input id="bulk-rar" value={rarityFilter} onChange={(e) => { setRarityFilter(e.target.value); setDryRunConfirmed(false); }} placeholder="Ej: SIR, Secret Rare" className="adm-input" />
          </div>
        </div>

        {dryRunConfirmed && (
          <div className={styles.dryRunBanner}>
            <span><strong>Vista Previa (Dry Run) verificada.</strong> Revisá la tabla de arriba y confirmá para aplicar en Neon PostgreSQL.</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" onClick={handleDryRun} className="adm-btn adm-btn-secondary">
            1. Vista Previa (Dry Run)
          </button>
          <button type="submit" disabled={!dryRunConfirmed} className="adm-btn adm-btn-accent">
            2. Confirmar y Aplicar Lote
          </button>
        </div>
      </form>

      {/* Price Change History & Rollback */}
      <div className="adm-card adm-card-pad">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <History size={17} />
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Historial de Cambios Masivos & Rollback</h2>
        </div>

        {priceHistory.length === 0 ? (
          <p style={{ fontSize: 12.5, color: 'var(--adm-muted)' }}>
            Todavía no aplicaste actualizaciones masivas. Cuando lo hagas, aparecerán aquí con botón de Deshacer.
          </p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Resumen</th>
                  <th>Afectados</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {priceHistory.map((h) => (
                  <tr key={h.id}>
                    <td className="adm-num" style={{ fontSize: 12, color: 'var(--adm-muted)' }}>
                      {new Date(h.createdAt).toLocaleString('es-AR')}
                    </td>
                    <td style={{ fontWeight: 600 }}>{h.description}</td>
                    <td className="adm-num">{h.affectedCount} productos</td>
                    <td>
                      <span className={`adm-badge ${h.rolledBack ? 'adm-badge-neutral' : 'adm-badge-success'}`}>
                        {h.rolledBack ? 'Revertido' : 'Activo'}
                      </span>
                    </td>
                    <td>
                      {!h.rolledBack && (
                        <button
                          type="button"
                          onClick={() => handleRollback(h.id)}
                          className="adm-btn adm-btn-danger-soft adm-btn-sm"
                        >
                          <RotateCcw size={12} /> Deshacer (Rollback)
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
