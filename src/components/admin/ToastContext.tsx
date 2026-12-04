import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

interface ToastContextValue {
  showToast: (title: string, options?: { type?: ToastType; description?: string; durationMs?: number }) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      title: string,
      options?: { type?: ToastType; description?: string; durationMs?: number }
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const type = options?.type ?? 'success';
      const durationMs = options?.durationMs ?? 3800;

      setToasts((prev) => [...prev.slice(-3), { id, type, title, description: options?.description }]);
      window.setTimeout(() => {
        dismiss(id);
      }, durationMs);
    },
    [dismiss]
  );

  const iconFor = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: 1 }} />;
      case 'error':
        return <XCircle size={16} color="#DC2626" style={{ flexShrink: 0, marginTop: 1 }} />;
      case 'warning':
        return <AlertTriangle size={16} color="#D97706" style={{ flexShrink: 0, marginTop: 1 }} />;
      case 'info':
      default:
        return <Info size={16} color="#0284C7" style={{ flexShrink: 0, marginTop: 1 }} />;
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div aria-live="polite" className="adm-toast-stack">
        {toasts.map((toast) => (
          <div key={toast.id} role="status" className="adm-toast">
            {iconFor(toast.type)}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.3 }}>{toast.title}</p>
              {toast.description && (
                <p style={{ fontSize: 11.5, color: '#64748B', marginTop: 2, lineHeight: 1.35 }}>
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Cerrar notificación"
              style={{ color: '#94A3B8', padding: 2, borderRadius: 4 }}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast debe usarse dentro de ToastProvider');
  }
  return ctx;
}
