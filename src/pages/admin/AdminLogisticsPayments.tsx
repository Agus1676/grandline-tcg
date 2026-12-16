import React, { useState } from 'react';
import { Truck, CreditCard, MapPin, Save, Landmark } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../components/admin/ToastContext';

export function AdminLogisticsPayments() {
  const { settings, updateSettings } = useStore();
  const { showToast } = useToast();

  const [pickupAddress, setPickupAddress] = useState(settings.pickupAddress);
  const [hoursDescription, setHoursDescription] = useState(settings.hoursDescription);
  const [cabaShippingArs, setCabaShippingArs] = useState(String(settings.cabaShippingArs ?? 5500));
  const [gbaShippingArs, setGbaShippingArs] = useState(String(settings.gbaShippingArs ?? 7500));
  const [gba2ShippingArs, setGba2ShippingArs] = useState(String(settings.gba2ShippingArs ?? 9500));
  const [gba3ShippingArs, setGba3ShippingArs] = useState(String(settings.gba3ShippingArs ?? 11000));
  const [interiorShippingArs, setInteriorShippingArs] = useState(String(settings.interiorShippingArs ?? 11500));
  const [freeShippingThresholdArs, setFreeShippingThresholdArs] = useState(String(settings.freeShippingThresholdArs));

  const [mpEnabled, setMpEnabled] = useState(settings.mpEnabled ?? true);
  const [mpPublicKey, setMpPublicKey] = useState(settings.mpPublicKey || '');
  const [mpAccessToken, setMpAccessToken] = useState(settings.mpAccessToken || '');
  const [bankName, setBankName] = useState(settings.bankName || 'Ualá Bank S.A.U.');
  const [bankAlias, setBankAlias] = useState(settings.bankAlias);
  const [bankCbu, setBankCbu] = useState(settings.bankCbu);
  const [bankHolder, setBankHolder] = useState(settings.bankHolder);
  const [cuit, setCuit] = useState(settings.cuit || '');
  const [bankUsdName, setBankUsdName] = useState(settings.bankUsdName || 'Banco Galicia');
  const [bankUsdHolder, setBankUsdHolder] = useState(settings.bankUsdHolder || 'Nicolas Fernandez Garavano');
  const [bankUsdAlias, setBankUsdAlias] = useState(settings.bankUsdAlias || 'Grandline.usd');
  const [bankUsdAccount, setBankUsdAccount] = useState(settings.bankUsdAccount || '4031840-1 011-4');
  const [bankUsdCbu, setBankUsdCbu] = useState(settings.bankUsdCbu || '00700115-31004031840145');
  const [bankUsdCuil, setBankUsdCuil] = useState(settings.bankUsdCuil || '20384650784');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      pickupAddress,
      hoursDescription,
      cabaShippingArs: Number(cabaShippingArs) || 0,
      gbaShippingArs: Number(gbaShippingArs) || 0,
      gba2ShippingArs: Number(gba2ShippingArs) || 0,
      gba3ShippingArs: Number(gba3ShippingArs) || 0,
      interiorShippingArs: Number(interiorShippingArs) || 0,
      freeShippingThresholdArs: Number(freeShippingThresholdArs) || 0,
      mpEnabled,
      mpPublicKey,
      mpAccessToken,
      bankName,
      bankAlias,
      bankCbu,
      bankHolder,
      cuit,
      bankUsdName,
      bankUsdHolder,
      bankUsdAlias,
      bankUsdAccount,
      bankUsdCbu,
      bankUsdCuil,
    });
    showToast('Logística y medios de pago guardados', { type: 'success' });
  };

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Logística, Envíos & Medios de Pago</h1>
          <p className="adm-page-sub">
            Configurá tarifas por zona, puntos de retiro, datos bancarios para transferencia y credenciales de Mercado Pago.
          </p>
        </div>
        <button type="submit" className="adm-btn adm-btn-accent">
          <Save size={15} /> Guardar Configuración
        </button>
      </div>

      <div className="adm-grid-2">
        <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Truck size={16} color="#0F172A" />
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Zonas de Envío & Retiro</h2>
          </div>

          <div className="adm-field">
            <label htmlFor="log-addr" className="adm-label">
              <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} /> Dirección de Retiro Presencial
            </label>
            <input id="log-addr" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} className="adm-input" />
          </div>

          <div className="adm-field">
            <label htmlFor="log-hours" className="adm-label">Horarios de Retiro</label>
            <input id="log-hours" value={hoursDescription} onChange={(e) => setHoursDescription(e.target.value)} className="adm-input" />
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="log-caba" className="adm-label">Envío Moto CABA (ARS)</label>
              <input id="log-caba" type="number" value={cabaShippingArs} onChange={(e) => setCabaShippingArs(e.target.value)} className="adm-input adm-num" />
            </div>
            <div className="adm-field">
              <label htmlFor="log-gba" className="adm-label">AMBA 1er Cordón (ARS)</label>
              <input id="log-gba" type="number" value={gbaShippingArs} onChange={(e) => setGbaShippingArs(e.target.value)} className="adm-input adm-num" />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="log-gba2" className="adm-label">AMBA 2do Cordón (ARS)</label>
              <input id="log-gba2" type="number" value={gba2ShippingArs} onChange={(e) => setGba2ShippingArs(e.target.value)} className="adm-input adm-num" />
            </div>
            <div className="adm-field">
              <label htmlFor="log-gba3" className="adm-label">AMBA 3er Cordón / La Plata (ARS)</label>
              <input id="log-gba3" type="number" value={gba3ShippingArs} onChange={(e) => setGba3ShippingArs(e.target.value)} className="adm-input adm-num" />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="log-int" className="adm-label">Interior (0 = Cotizar WhatsApp)</label>
              <input id="log-int" type="number" value={interiorShippingArs} onChange={(e) => setInteriorShippingArs(e.target.value)} className="adm-input adm-num" />
            </div>
            <div className="adm-field">
              <label htmlFor="log-free" className="adm-label">Envío Gratis en CABA desde (ARS)</label>
              <input id="log-free" type="number" value={freeShippingThresholdArs} onChange={(e) => setFreeShippingThresholdArs(e.target.value)} className="adm-input adm-num" />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Landmark size={16} color="#059669" />
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>Transferencia Bancaria</h2>
            </div>

            <div className="adm-field">
              <label htmlFor="pay-bankname" className="adm-label">Banco (Cuenta en Pesos ARS)</label>
              <input id="pay-bankname" value={bankName} onChange={(e) => setBankName(e.target.value)} className="adm-input" />
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label htmlFor="pay-alias" className="adm-label">Alias (ARS)</label>
                <input id="pay-alias" value={bankAlias} onChange={(e) => setBankAlias(e.target.value)} className="adm-input" />
              </div>
              <div className="adm-field">
                <label htmlFor="pay-cbu" className="adm-label">CBU / CVU (ARS)</label>
                <input id="pay-cbu" value={bankCbu} onChange={(e) => setBankCbu(e.target.value)} className="adm-input adm-num" />
              </div>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label htmlFor="pay-holder" className="adm-label">Titular (ARS)</label>
                <input id="pay-holder" value={bankHolder} onChange={(e) => setBankHolder(e.target.value)} className="adm-input" />
              </div>
              <div className="adm-field">
                <label htmlFor="pay-cuit" className="adm-label">CUIT / CUIL (ARS)</label>
                <input id="pay-cuit" value={cuit} onChange={(e) => setCuit(e.target.value)} className="adm-input adm-num" />
              </div>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 12, marginTop: 4 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#166534', marginBottom: 8 }}>Cuenta en Dólares (USD)</div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label htmlFor="pay-usd-bank" className="adm-label">Banco (USD)</label>
                  <input id="pay-usd-bank" value={bankUsdName} onChange={(e) => setBankUsdName(e.target.value)} className="adm-input" />
                </div>
                <div className="adm-field">
                  <label htmlFor="pay-usd-holder" className="adm-label">Titular (USD)</label>
                  <input id="pay-usd-holder" value={bankUsdHolder} onChange={(e) => setBankUsdHolder(e.target.value)} className="adm-input" />
                </div>
              </div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label htmlFor="pay-usd-alias" className="adm-label">Alias (USD)</label>
                  <input id="pay-usd-alias" value={bankUsdAlias} onChange={(e) => setBankUsdAlias(e.target.value)} className="adm-input" />
                </div>
                <div className="adm-field">
                  <label htmlFor="pay-usd-cta" className="adm-label">N° Cuenta / CTA (USD)</label>
                  <input id="pay-usd-cta" value={bankUsdAccount} onChange={(e) => setBankUsdAccount(e.target.value)} className="adm-input adm-num" />
                </div>
              </div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label htmlFor="pay-usd-cbu" className="adm-label">CBU (USD)</label>
                  <input id="pay-usd-cbu" value={bankUsdCbu} onChange={(e) => setBankUsdCbu(e.target.value)} className="adm-input adm-num" />
                </div>
                <div className="adm-field">
                  <label htmlFor="pay-usd-cuil" className="adm-label">CUIL (USD)</label>
                  <input id="pay-usd-cuil" value={bankUsdCuil} onChange={(e) => setBankUsdCuil(e.target.value)} className="adm-input adm-num" />
                </div>
              </div>
            </div>
          </div>

          <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CreditCard size={16} color="#0284C7" />
                <h2 style={{ fontSize: 15, fontWeight: 700 }}>Mercado Pago</h2>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={mpEnabled} onChange={(e) => setMpEnabled(e.target.checked)} />
                <span>Habilitado</span>
              </label>
            </div>

            <div className="adm-field">
              <label htmlFor="mp-pk" className="adm-label">Public Key</label>
              <input id="mp-pk" value={mpPublicKey} onChange={(e) => setMpPublicKey(e.target.value)} placeholder="APP_USR-..." className="adm-input" />
            </div>
            <div className="adm-field">
              <label htmlFor="mp-at" className="adm-label">Access Token (Privado)</label>
              <input id="mp-at" type="password" value={mpAccessToken} onChange={(e) => setMpAccessToken(e.target.value)} placeholder="APP_USR-..." className="adm-input" />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
