import React, { useState, useRef } from 'react';
import { LayoutTemplate, ArrowUp, ArrowDown, Eye, EyeOff, Save, FileText, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../components/admin/ToastContext';

export function AdminCms() {
  const { settings, updateSettings } = useStore();
  const { showToast } = useToast();

  const firstSlide = settings.heroSlides[0];
  const [storeName, setStoreName] = useState(settings.storeName);
  const [heroBadge, setHeroBadge] = useState(firstSlide?.badge || '');
  const [heroTitle, setHeroTitle] = useState(firstSlide?.title || '');
  const [heroSubtitle, setHeroSubtitle] = useState(firstSlide?.subtitle || '');
  const [heroImageUrl, setHeroImageUrl] = useState(firstSlide?.imageUrl || '');
  const bannerFileRef = useRef<HTMLInputElement>(null);

  const handleBannerUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxDim = 1920;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setHeroImageUrl(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const webpDataUrl = canvas.toDataURL('image/webp', 0.86);
        setHeroImageUrl(webpDataUrl);
        showToast('Imagen del banner cargada (recordá Guardar Cambios)', { type: 'success' });
      };
      img.onerror = () => {
        setHeroImageUrl(rawUrl);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };
  const [sections, setSections] = useState(settings.homeSections ?? []);
  const [faqContent, setFaqContent] = useState(settings.faqContent || '');
  const [shippingPolicyContent, setShippingPolicyContent] = useState(settings.shippingPolicyContent || '');
  const [termsContent, setTermsContent] = useState(settings.termsContent || '');

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setSections(copy.map((s, idx) => ({ ...s, order: idx + 1 })));
  };

  const toggleSection = (id: string) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedSlides = settings.heroSlides.length
      ? settings.heroSlides.map((s, idx) =>
          idx === 0 ? { ...s, badge: heroBadge, title: heroTitle, subtitle: heroSubtitle, imageUrl: heroImageUrl } : s
        )
      : [
          {
            id: 'slide-1',
            badge: heroBadge,
            title: heroTitle,
            subtitle: heroSubtitle,
            ctaText: 'Ver Catálogo',
            ctaLink: '/catalogo',
            imageUrl: heroImageUrl,
          },
        ];

    updateSettings({
      storeName,
      heroSlides: updatedSlides,
      homeSections: sections,
      faqContent,
      shippingPolicyContent,
      termsContent,
    });
    showToast('Diseño y contenidos publicados', {
      type: 'success',
      description: 'Los cambios ya se ven reflejados en la tienda pública.',
    });
  };

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Editor Visual CMS No-Code</h1>
          <p className="adm-page-sub">
            Editá el Hero Banner, reordená u ocultá secciones de la Home y actualizá páginas institucionales sin código.
          </p>
        </div>
        <button type="submit" className="adm-btn adm-btn-accent">
          <Save size={15} /> Publicar Cambios en la Tienda
        </button>
      </div>

      <div className="adm-grid-2">
        <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <LayoutTemplate size={16} color="#DC2626" />
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Identidad & Hero Banner</h2>
          </div>

          <div className="adm-field">
            <label htmlFor="cms-name" className="adm-label">Nombre Comercial</label>
            <input id="cms-name" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="adm-input" />
          </div>

          <div className="adm-field">
            <label htmlFor="cms-tag" className="adm-label">Etiqueta Superior del Hero</label>
            <input id="cms-tag" value={heroBadge} onChange={(e) => setHeroBadge(e.target.value)} className="adm-input" />
          </div>

          <div className="adm-field">
            <label htmlFor="cms-title" className="adm-label">Titular Principal</label>
            <input id="cms-title" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="adm-input" />
          </div>

          <div className="adm-field">
            <label htmlFor="cms-sub" className="adm-label">Subtítulo / Bajada</label>
            <input id="cms-sub" value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="adm-input" />
          </div>

          <div className="adm-field">
            <label htmlFor="cms-img" className="adm-label">Imagen de Fondo del Banner (URL, /ruta o subir foto)</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                id="cms-img"
                value={heroImageUrl}
                onChange={(e) => setHeroImageUrl(e.target.value)}
                placeholder="https://... o /hero-banner.jpg"
                className="adm-input"
                style={{ flex: 1 }}
              />
              <input
                ref={bannerFileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleBannerUpload(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => bannerFileRef.current?.click()}
                className="adm-btn adm-btn-secondary"
                style={{ whiteSpace: 'nowrap' }}
              >
                <Upload size={14} /> Subir Foto
              </button>
            </div>
            {heroImageUrl && (
              <div style={{ marginTop: 8, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--adm-border)', maxHeight: 130, background: '#0F172A' }}>
                <img
                  src={heroImageUrl}
                  alt="Vista previa del banner"
                  style={{ width: '100%', height: 130, objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Constructor de Secciones de la Home</h2>
          <p style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: -4 }}>
            Activá, ocultá o cambiá el orden en que aparecen los módulos en la portada.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 9,
                  border: '1px solid var(--adm-border)',
                  background: sec.enabled ? 'var(--adm-bg)' : 'var(--adm-surface-2)',
                  opacity: sec.enabled ? 1 : 0.65,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{sec.label}</div>
                  <div className="adm-num" style={{ fontSize: 11, color: 'var(--adm-muted)' }}>Posición #{idx + 1}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Subir ${sec.label}`}
                    className="adm-btn adm-btn-secondary adm-btn-sm"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === sections.length - 1}
                    aria-label={`Bajar ${sec.label}`}
                    className="adm-btn adm-btn-secondary adm-btn-sm"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className={`adm-btn adm-btn-sm ${sec.enabled ? 'adm-btn-primary' : 'adm-btn-secondary'}`}
                  >
                    {sec.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                    {sec.enabled ? 'Visible' : 'Oculta'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={16} />
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Páginas Institucionales & Legales</h2>
        </div>

        <div className="adm-grid-3">
          <div className="adm-field">
            <label htmlFor="cms-faq" className="adm-label">Preguntas Frecuentes (FAQ)</label>
            <textarea id="cms-faq" rows={4} value={faqContent} onChange={(e) => setFaqContent(e.target.value)} className="adm-textarea" />
          </div>
          <div className="adm-field">
            <label htmlFor="cms-ship" className="adm-label">Política de Envíos</label>
            <textarea id="cms-ship" rows={4} value={shippingPolicyContent} onChange={(e) => setShippingPolicyContent(e.target.value)} className="adm-textarea" />
          </div>
          <div className="adm-field">
            <label htmlFor="cms-terms" className="adm-label">Términos y Condiciones</label>
            <textarea id="cms-terms" rows={4} value={termsContent} onChange={(e) => setTermsContent(e.target.value)} className="adm-textarea" />
          </div>
        </div>
      </div>
    </form>
  );
}
