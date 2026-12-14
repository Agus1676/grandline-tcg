import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck, ArrowRight, KeyRound, AlertCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import '../../styles/admin.css';

export function AdminLogin() {
  const { loginAdmin } = useStore();
  const [email, setEmail] = useState('nico@grandlinetcg.com.ar');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await loginAdmin(email, password, requires2FA ? totpCode : undefined);
    setSubmitting(false);

    if (res.requires2FA) {
      setRequires2FA(true);
      if (res.error) setError(res.error);
      return;
    }
    if (!res.ok) {
      setError(res.error || 'No se pudo iniciar sesión');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0B1120',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: 410,
          background: '#FFFFFF',
          borderRadius: 16,
          padding: '28px 26px',
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.45)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #DC2626, #991B1B)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 15,
            }}
          >
            GL
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
              Grand Line Control Center
            </h1>
            <p style={{ fontSize: 12, color: '#64748B' }}>
              Acceso seguro RBAC + 2FA TOTP
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 9,
              background: 'rgba(220, 38, 38, 0.08)',
              border: '1px solid rgba(220, 38, 38, 0.25)',
              color: '#B91C1C',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <div className="adm-field">
          <label htmlFor="login-email" className="adm-label" style={{ color: '#1E293B' }}>Email de Operador</label>
          <div style={{ position: 'relative' }}>
            <Mail size={14} style={{ position: 'absolute', left: 11, top: 12, color: '#64748B' }} />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="username"
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="adm-input"
              style={{ paddingLeft: 34, background: '#F8FAFC', color: '#0F172A', border: '1px solid #CBD5E1' }}
            />
          </div>
        </div>

        <div className="adm-field">
          <label htmlFor="login-pass" className="adm-label" style={{ color: '#1E293B' }}>Contraseña</label>
          <div style={{ position: 'relative' }}>
            <Lock size={14} style={{ position: 'absolute', left: 11, top: 12, color: '#64748B' }} />
            <input
              id="login-pass"
              type="password"
              required
              autoComplete="current-password"
              enterKeyHint="go"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="adm-input"
              style={{ paddingLeft: 34, background: '#F8FAFC', color: '#0F172A', border: '1px solid #CBD5E1' }}
            />
          </div>
        </div>

        {requires2FA && (
          <div className="adm-field">
            <label htmlFor="login-totp" className="adm-label" style={{ color: '#1E293B' }}>
              <KeyRound size={12} style={{ display: 'inline', marginRight: 4 }} /> Código 2FA (6 dígitos)
            </label>
            <input
              id="login-totp"
              type="text"
              inputMode="numeric"
              enterKeyHint="go"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="adm-input adm-num"
              style={{ textAlign: 'center', fontSize: 18, letterSpacing: '0.25em', fontWeight: 700, background: '#F8FAFC', color: '#0F172A', border: '1px solid #CBD5E1' }}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="adm-btn"
          style={{
            width: '100%',
            minHeight: 46,
            padding: '12px 16px',
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: '0.03em',
            background: submitting ? '#94A3B8' : 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 10,
            boxShadow: '0 6px 16px rgba(220, 38, 38, 0.35)',
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          <span>{submitting ? 'Verificando...' : requires2FA ? 'LOGIN — Verificar 2FA' : 'LOGIN'}</span>
          <ArrowRight size={16} />
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            justifyContent: 'center',
            fontSize: 11,
            color: '#64748B',
            paddingTop: 4,
          }}
        >
          <ShieldCheck size={13} color="#059669" />
          <span>Protegido con sesiones HttpOnly, CSRF y bloqueo anti-fuerza bruta</span>
        </div>
      </form>
    </div>
  );
}
