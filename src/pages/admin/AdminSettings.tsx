import React, { useEffect, useState } from 'react';
import { Settings, Globe, Shield, Save, Plus, RotateCcw, AlertTriangle, MonitorSmartphone, MailCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AdminRole } from '../../types';
import { useToast } from '../../components/admin/ToastContext';
import styles from './AdminModules.module.css';

export function AdminSettings() {
  const { settings, updateSettings, adminUsers, addAdminUser, toggleAdminUser, resetToDefaults, adminSession, activeAdminUser } = useStore();
  const { showToast } = useToast();
  const [totpSetup, setTotpSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [totpConfirmCode, setTotpConfirmCode] = useState('');
  const [activeSessions, setActiveSessions] = useState<Array<{ id: string; ip: string; userAgent: string; userEmail: string; lastActivityAt: string; isCurrent: boolean }>>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/sessions', { credentials: 'same-origin' });
        if (res.ok) {
          const d = await res.json();
          if (d.sessions) setActiveSessions(d.sessions);
        }
      } catch {
        // ignore offline
      }
    })();
  }, []);

  // Contact & SEO & Tracking
  const [supportPhoneRaw, setSupportPhoneRaw] = useState(settings.supportPhoneRaw);
  const [instagramHandle, setInstagramHandle] = useState(settings.instagramHandle);
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail);
  const [saleNotificationsEnabled, setSaleNotificationsEnabled] = useState(settings.saleNotificationsEnabled ?? true);
  const [saleNotificationEmail, setSaleNotificationEmail] = useState(settings.saleNotificationEmail || settings.supportEmail);
  const [testingEmail, setTestingEmail] = useState(false);
  const [seoTitle, setSeoTitle] = useState(settings.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(settings.seoDescription || '');
  const [ga4Id, setGa4Id] = useState(settings.ga4Id || '');
  const [metaPixelId, setMetaPixelId] = useState(settings.metaPixelId || '');
  const [tiktokPixelId, setTiktokPixelId] = useState(settings.tiktokPixelId || '');
  const [maintenanceMode, setMaintenanceMode] = useState(settings.maintenanceMode ?? false);

  // New user form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<AdminRole>('deposito');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      supportPhoneRaw,
      instagramHandle,
      instagram: `https://www.instagram.com/${instagramHandle.replace(/^@/, '').trim()}/`,
      supportEmail,
      saleNotificationsEnabled,
      saleNotificationEmail,
      seoTitle,
      seoDescription,
      ga4Id,
      metaPixelId,
      tiktokPixelId,
      maintenanceMode,
    });
    showToast('Configuración general, SEO y tracking guardados', { type: 'success' });
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      showToast('Completá nombre y email del operador', { type: 'warning' });
      return;
    }
    addAdminUser({
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      active: true,
    });
    setNewUserName('');
    setNewUserEmail('');
    showToast('Operador agregado con éxito', { type: 'success' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Configuración General, SEO & Seguridad</h1>
          <p className="adm-page-sub">
            Datos de contacto, meta tags SEO, píxeles de conversión (GA4, Meta, TikTok), roles de equipo y modo mantenimiento.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetToDefaults();
            showToast('Datos restaurados a valores iniciales', { type: 'warning' });
          }}
          className="adm-btn adm-btn-danger-soft"
        >
          <RotateCcw size={14} /> Restaurar Demo
        </button>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="adm-grid-2">
          {/* Contact & Maintenance */}
          <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Settings size={16} />
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>Contacto & Modo Mantenimiento</h2>
            </div>

            <div className="adm-field">
              <label htmlFor="cfg-wa" className="adm-label">WhatsApp Comercial (sin +)</label>
              <input id="cfg-wa" value={supportPhoneRaw} onChange={(e) => setSupportPhoneRaw(e.target.value)} className="adm-input adm-num" />
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label htmlFor="cfg-ig" className="adm-label">Instagram</label>
                <input id="cfg-ig" value={instagramHandle} onChange={(e) => setInstagramHandle(e.target.value)} className="adm-input" />
              </div>
              <div className="adm-field">
                <label htmlFor="cfg-email" className="adm-label">Email de Contacto</label>
                <input id="cfg-email" type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="adm-input" />
              </div>
            </div>

            <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--adm-border)', background: 'var(--adm-bg)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 12.5 }}>
                  <MailCheck size={15} color="#059669" /> Avisos por Email al Vender
                </div>
                <input
                  type="checkbox"
                  aria-label="Activar avisos por email al vender"
                  checked={saleNotificationsEnabled}
                  onChange={(e) => setSaleNotificationsEnabled(e.target.checked)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="email"
                  aria-label="Email para recibir avisos de venta"
                  value={saleNotificationEmail}
                  onChange={(e) => setSaleNotificationEmail(e.target.value)}
                  placeholder="tu-email@gmail.com"
                  className="adm-input adm-input-sm"
                  style={{ flex: '1 1 200px' }}
                />
                <button
                  type="button"
                  disabled={testingEmail}
                  onClick={async () => {
                    setTestingEmail(true);
                    try {
                      const res = await fetch('/api/admin/test-email', {
                        method: 'POST',
                        credentials: 'same-origin',
                        headers: {
                          'Content-Type': 'application/json',
                          ...(adminSession.csrfToken ? { 'x-csrf-token': adminSession.csrfToken } : {}),
                        },
                        body: JSON.stringify({ toEmail: saleNotificationEmail }),
                      });
                      const d = await res.json();
                      if (res.ok && d.ok) {
                        showToast(`Email de prueba enviado a ${d.to}`, { type: 'success', description: `Proveedor: ${d.provider}` });
                      } else {
                        showToast(d.error || 'No se pudo enviar el email', { type: 'error' });
                      }
                    } catch {
                      showToast('Error conectando con /api/admin/test-email', { type: 'error' });
                    } finally {
                      setTestingEmail(false);
                    }
                  }}
                  className="adm-btn adm-btn-secondary adm-btn-sm"
                >
                  {testingEmail ? 'Enviando...' : 'Probar Email'}
                </button>
              </div>
            </div>

            <div
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid rgba(220, 38, 38, 0.25)',
                background: 'var(--adm-accent-soft)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 12.5, color: '#DC2626' }}>
                  <AlertTriangle size={14} /> Modo Mantenimiento
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--adm-muted)' }}>
                  Pausa la tienda pública temporalmente mientras actualizás stock o precios.
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Activar modo mantenimiento"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
            </div>
          </div>

          {/* SEO & Tracking Pixels */}
          <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe size={16} color="#0284C7" />
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>SEO & Píxeles de Medición</h2>
            </div>

            <div className="adm-field">
              <label htmlFor="cfg-seo-t" className="adm-label">Meta Title (Google)</label>
              <input id="cfg-seo-t" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="adm-input" />
            </div>

            <div className="adm-field">
              <label htmlFor="cfg-seo-d" className="adm-label">Meta Description</label>
              <textarea id="cfg-seo-d" rows={2} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} className="adm-textarea" />
            </div>

            <div className="adm-grid-3">
              <div className="adm-field">
                <label htmlFor="cfg-ga4" className="adm-label">Google Analytics 4</label>
                <input id="cfg-ga4" placeholder="G-XXXXXXXX" value={ga4Id} onChange={(e) => setGa4Id(e.target.value)} className="adm-input" />
              </div>
              <div className="adm-field">
                <label htmlFor="cfg-meta" className="adm-label">Meta Pixel ID</label>
                <input id="cfg-meta" placeholder="1234567890" value={metaPixelId} onChange={(e) => setMetaPixelId(e.target.value)} className="adm-input" />
              </div>
              <div className="adm-field">
                <label htmlFor="cfg-tt" className="adm-label">TikTok Pixel ID</label>
                <input id="cfg-tt" placeholder="CXXXXXXXXX" value={tiktokPixelId} onChange={(e) => setTiktokPixelId(e.target.value)} className="adm-input" />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="adm-btn adm-btn-accent">
            <Save size={15} /> Guardar Configuración General
          </button>
        </div>
      </form>

      {/* 2FA TOTP Security Card */}
      <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Autenticación de Dos Factores (2FA / TOTP)</h2>
            <p style={{ fontSize: 12, color: 'var(--adm-muted)' }}>
              Protegé tu cuenta ({activeAdminUser.email}) con Google Authenticator, Authy o 1Password.
            </p>
          </div>
          {activeAdminUser.totpEnabled ? (
            <span className="adm-badge adm-badge-success">2FA Activo</span>
          ) : (
            <button
              type="button"
              onClick={async () => {
                const res = await fetch('/api/auth?action=setup-2fa', {
                  method: 'POST',
                  credentials: 'same-origin',
                  headers: adminSession.csrfToken ? { 'x-csrf-token': adminSession.csrfToken } : {},
                });
                const d = await res.json();
                if (res.ok && d.secret) setTotpSetup(d);
                else showToast(d.error || 'No se pudo iniciar 2FA', { type: 'error' });
              }}
              className="adm-btn adm-btn-primary adm-btn-sm"
            >
              Configurar 2FA TOTP
            </button>
          )}
        </div>

        {totpSetup && !activeAdminUser.totpEnabled && (
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--adm-surface-2)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12 }}>
              <strong>Clave Secreta (Base32):</strong> <code className="adm-num">{totpSetup.secret}</code>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="text"
                maxLength={6}
                placeholder="Código de 6 dígitos"
                value={totpConfirmCode}
                onChange={(e) => setTotpConfirmCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="adm-input adm-input-sm adm-num"
                style={{ width: 160 }}
              />
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch('/api/auth?action=enable-2fa', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                      'Content-Type': 'application/json',
                      ...(adminSession.csrfToken ? { 'x-csrf-token': adminSession.csrfToken } : {}),
                    },
                    body: JSON.stringify({ code: totpConfirmCode }),
                  });
                  const d = await res.json();
                  if (res.ok && d.totpEnabled) {
                    setTotpSetup(null);
                    showToast('2FA TOTP activado correctamente', { type: 'success' });
                  } else {
                    showToast(d.error || 'Código incorrecto', { type: 'error' });
                  }
                }}
                className="adm-btn adm-btn-accent adm-btn-sm"
              >
                Confirmar y Activar 2FA
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Active Sessions & Remote Revoke */}
      <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MonitorSmartphone size={16} color="#0284C7" />
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Sesiones Activas & Cierre Remoto</h2>
        </div>
        {activeSessions.length === 0 ? (
          <p style={{ fontSize: 12, color: 'var(--adm-muted)' }}>No hay otras sesiones registradas en Neon PostgreSQL.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {activeSessions.map((s) => (
              <div key={s.id} className={styles.sessionRow}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                    {s.userEmail} {s.isCurrent && <span className="adm-badge adm-badge-success">Sesión Actual</span>}
                  </div>
                  <div className={styles.sessionMeta}>
                    IP: {s.ip} • Última actividad: {new Date(s.lastActivityAt).toLocaleString('es-AR')}
                  </div>
                </div>
                {!s.isCurrent && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(`/api/admin/sessions?id=${encodeURIComponent(s.id)}`, {
                        method: 'DELETE',
                        credentials: 'same-origin',
                        headers: adminSession.csrfToken ? { 'x-csrf-token': adminSession.csrfToken } : {},
                      });
                      if (res.ok) {
                        setActiveSessions((prev) => prev.filter((x) => x.id !== s.id));
                        showToast('Sesión cerrada remotamente', { type: 'info' });
                      }
                    }}
                    className="adm-btn adm-btn-danger-soft adm-btn-sm"
                  >
                    Revocar Sesión
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Multi-user Roles */}
      <div className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield size={16} color="#059669" />
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Equipo & Permisos por Rol</h2>
        </div>

        <form onSubmit={handleCreateUser} className="adm-grid-4" style={{ alignItems: 'end' }}>
          <div className="adm-field">
            <label htmlFor="u-name" className="adm-label">Nombre</label>
            <input id="u-name" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} placeholder="Ej: Lucas" className="adm-input" />
          </div>
          <div className="adm-field">
            <label htmlFor="u-email" className="adm-label">Email</label>
            <input id="u-email" type="email" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} placeholder="lucas@grandline.com.ar" className="adm-input" />
          </div>
          <div className="adm-field">
            <label htmlFor="u-role" className="adm-label">Rol</label>
            <select id="u-role" value={newUserRole} onChange={(e) => setNewUserRole(e.target.value as AdminRole)} className="adm-select">
              <option value="admin_total">Admin Total</option>
              <option value="deposito">Depósito (Stock y Despacho)</option>
              <option value="editor_catalogo">Editor de Catálogo</option>
            </select>
          </div>
          <button type="submit" className="adm-btn adm-btn-primary">
            <Plus size={14} /> Agregar Operador
          </button>
        </form>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {adminUsers.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td style={{ color: 'var(--adm-muted)' }}>{u.email}</td>
                  <td>
                    <span className="adm-badge adm-badge-neutral">
                      {u.role === 'admin_total' ? 'Admin Total' : u.role === 'deposito' ? 'Depósito' : 'Editor Catálogo'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        toggleAdminUser(u.id);
                        showToast(`Usuario ${u.name} ${u.active ? 'desactivado' : 'activado'}`, { type: 'info' });
                      }}
                      className={`adm-badge ${u.active ? 'adm-badge-success' : 'adm-badge-neutral'}`}
                    >
                      {u.active ? 'Activo' : 'Inactivo'}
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
