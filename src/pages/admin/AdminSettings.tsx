import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Check, Truck, Instagram, Building, ShieldCheck, RotateCcw, Layout } from 'lucide-react';
import { HeroSlide } from '../../types';

export const AdminSettings: React.FC = () => {
  const { settings, updateSettings, resetToDefaults } = useStore();

  const [formData, setFormData] = useState({
    storeName: settings.storeName,
    topBannerText: settings.topBannerText,
    sealedSectionTitle: settings.sealedSectionTitle || 'Material Sellado & Booster Boxes',
    singlesSectionTitle: settings.singlesSectionTitle || 'Singles & Cartas Sueltas Destacadas',
    accessoriesSectionTitle: settings.accessoriesSectionTitle || 'Accesorios para Coleccionistas',
    freeShippingThresholdArs: settings.freeShippingThresholdArs,
    flatShippingRateArs: settings.flatShippingRateArs,
    supportPhone: settings.supportPhone,
    supportPhoneRaw: settings.supportPhoneRaw,
    instagram: settings.instagram,
    instagramHandle: settings.instagramHandle,
    pickupAddress: settings.pickupAddress,
    bankAlias: settings.bankAlias,
    bankCbu: settings.bankCbu,
    bankHolder: settings.bankHolder,
    transferDiscountPercent: settings.transferDiscountPercent,
    installmentsCount: settings.installmentsCount || 6,
    developerCredit: settings.developerCredit || 'Agustín Pollán',
  });

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(settings.heroSlides || []);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSlideChange = (idx: number, field: keyof HeroSlide, value: string) => {
    setHeroSlides((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...formData,
      freeShippingThresholdArs: Number(formData.freeShippingThresholdArs),
      flatShippingRateArs: Number(formData.flatShippingRateArs),
      transferDiscountPercent: Number(formData.transferDiscountPercent),
      installmentsCount: Number(formData.installmentsCount),
      supportPhoneRaw: formData.supportPhoneRaw.replace(/\D/g, ''),
      heroSlides,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#FFFFFF',
    padding: '1.5rem',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.58rem 0.8rem',
    border: '1px solid #CBD5E1',
    borderRadius: '8px',
    fontSize: '0.88rem',
    backgroundColor: '#FFFFFF',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.3rem',
  };

  return (
    <div style={{ maxWidth: '940px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 900 }}>Editor Web & Configuración</h1>
          <p style={{ color: '#64748B', fontSize: '0.88rem', marginTop: '0.2rem' }}>
            Editá los banners de la Home, textos, envíos gratis, redes sociales y datos bancarios.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm('¿Restaurar toda la web a los valores iniciales?')) {
              resetToDefaults();
              window.location.reload();
            }
          }}
          className="btn btn-secondary"
          style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
        >
          <RotateCcw size={14} />
          <span>Restaurar Valores</span>
        </button>
      </div>

      {savedSuccess && (
        <div style={{ padding: '0.9rem 1rem', backgroundColor: '#DCFCE7', border: '1px solid #BBF7D0', borderRadius: '8px', color: '#15803D', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontWeight: 700 }}>
          <Check size={18} />
          <span>¡Cambios guardados y aplicados en toda la tienda!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Textos Generales y Secciones */}
        <div style={cardStyle}>
          <h2 style={{ fontSize: '1.08rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Layout size={18} color="#DC2626" />
            <span>Textos de la Tienda & Secciones</span>
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <label style={labelStyle}>Nombre de la Tienda</label>
              <input type="text" value={formData.storeName} onChange={(e) => setFormData((p) => ({ ...p, storeName: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Firma / Desarrollador (Footer)</label>
              <input type="text" value={formData.developerCredit} onChange={(e) => setFormData((p) => ({ ...p, developerCredit: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Texto Barra Superior (Topbar)</label>
              <input type="text" value={formData.topBannerText} onChange={(e) => setFormData((p) => ({ ...p, topBannerText: e.target.value }))} style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
              <div>
                <label style={labelStyle}>Título Sección Sellado</label>
                <input type="text" value={formData.sealedSectionTitle} onChange={(e) => setFormData((p) => ({ ...p, sealedSectionTitle: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Título Sección Singles</label>
                <input type="text" value={formData.singlesSectionTitle} onChange={(e) => setFormData((p) => ({ ...p, singlesSectionTitle: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Título Sección Accesorios</label>
                <input type="text" value={formData.accessoriesSectionTitle} onChange={(e) => setFormData((p) => ({ ...p, accessoriesSectionTitle: e.target.value }))} style={inputStyle} />
              </div>
            </div>
          </div>
        </div>

        {/* Editor de Banners Hero */}
        <div style={cardStyle}>
          <h2 style={{ fontSize: '1.08rem', marginBottom: '1rem' }}>Banners Principales (Hero Slider)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {heroSlides.map((slide, idx) => (
              <div key={slide.id} style={{ padding: '1rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#DC2626' }}>BANNER #{idx + 1}</div>
                <div className="gl-grid-2">
                  <div>
                    <label style={labelStyle}>Etiqueta (Badge)</label>
                    <input type="text" value={slide.badge} onChange={(e) => handleSlideChange(idx, 'badge', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Título Principal</label>
                    <input type="text" value={slide.title} onChange={(e) => handleSlideChange(idx, 'title', e.target.value)} style={inputStyle} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Subtítulo</label>
                  <input type="text" value={slide.subtitle} onChange={(e) => handleSlideChange(idx, 'subtitle', e.target.value)} style={inputStyle} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr', gap: '0.75rem' }}>
                  <div>
                    <label style={labelStyle}>Texto Botón</label>
                    <input type="text" value={slide.ctaText} onChange={(e) => handleSlideChange(idx, 'ctaText', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Enlace Botón</label>
                    <input type="text" value={slide.ctaLink} onChange={(e) => handleSlideChange(idx, 'ctaLink', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>URL Imagen Destacada</label>
                    <input type="url" value={slide.imageUrl} onChange={(e) => handleSlideChange(idx, 'imageUrl', e.target.value)} style={inputStyle} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Envíos */}
        <div style={cardStyle}>
          <h2 style={{ fontSize: '1.08rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Truck size={18} color="#16A34A" />
            <span>Envíos y Retiros</span>
          </h2>
          <div className="gl-grid-2" style={{ marginBottom: '0.9rem' }}>
            <div>
              <label style={labelStyle}>Envío Gratis desde (ARS)</label>
              <input type="number" value={formData.freeShippingThresholdArs} onChange={(e) => setFormData((p) => ({ ...p, freeShippingThresholdArs: Number(e.target.value) }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Costo Envío Fijo (ARS)</label>
              <input type="number" value={formData.flatShippingRateArs} onChange={(e) => setFormData((p) => ({ ...p, flatShippingRateArs: Number(e.target.value) }))} style={inputStyle} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Dirección / Nota de Retiro</label>
            <input type="text" value={formData.pickupAddress} onChange={(e) => setFormData((p) => ({ ...p, pickupAddress: e.target.value }))} style={inputStyle} />
          </div>
        </div>

        {/* Redes y WhatsApp */}
        <div style={cardStyle}>
          <h2 style={{ fontSize: '1.08rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Instagram size={18} color="#E1306C" />
            <span>Redes Sociales & WhatsApp</span>
          </h2>
          <div className="gl-grid-2">
            <div>
              <label style={labelStyle}>URL Instagram</label>
              <input type="url" value={formData.instagram} onChange={(e) => setFormData((p) => ({ ...p, instagram: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Handle Instagram</label>
              <input type="text" value={formData.instagramHandle} onChange={(e) => setFormData((p) => ({ ...p, instagramHandle: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>WhatsApp Visual</label>
              <input type="text" value={formData.supportPhone} onChange={(e) => setFormData((p) => ({ ...p, supportPhone: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Número WhatsApp (solo dígitos)</label>
              <input type="text" value={formData.supportPhoneRaw} onChange={(e) => setFormData((p) => ({ ...p, supportPhoneRaw: e.target.value }))} style={inputStyle} />
            </div>
          </div>
        </div>

        {/* Datos Bancarios & Cuotas */}
        <div style={cardStyle}>
          <h2 style={{ fontSize: '1.08rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Building size={18} color="#0284C7" />
            <span>Transferencia, Cuotas & Mercado Pago</span>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={labelStyle}>Alias Bancario</label>
              <input type="text" value={formData.bankAlias} onChange={(e) => setFormData((p) => ({ ...p, bankAlias: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>CBU / CVU</label>
              <input type="text" value={formData.bankCbu} onChange={(e) => setFormData((p) => ({ ...p, bankCbu: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Titular de Cuenta</label>
              <input type="text" value={formData.bankHolder} onChange={(e) => setFormData((p) => ({ ...p, bankHolder: e.target.value }))} style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>% OFF Transf.</label>
                <input type="number" value={formData.transferDiscountPercent} onChange={(e) => setFormData((p) => ({ ...p, transferDiscountPercent: Number(e.target.value) }))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Cuotas sin int.</label>
                <input type="number" value={formData.installmentsCount} onChange={(e) => setFormData((p) => ({ ...p, installmentsCount: Number(e.target.value) }))} style={inputStyle} />
              </div>
            </div>
          </div>

          <div style={{ padding: '0.85rem 1rem', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', fontSize: '0.8rem', color: '#15803D', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={17} />
            <span>Credenciales de Mercado Pago (Suplementos Nico) vinculadas y activas: <code>APP_USR-dacdc98f...</code></span>
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '0.96rem' }}>
            <Check size={18} />
            <span>Guardar Toda la Configuración</span>
          </button>
        </div>
      </form>
    </div>
  );
};
