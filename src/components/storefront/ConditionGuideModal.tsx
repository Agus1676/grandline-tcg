import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ConditionGuideContent } from './ConditionGuideContent';

interface ConditionGuideModalProps {
  open: boolean;
  onClose: () => void;
  activeCondition?: string;
}

export const ConditionGuideModal: React.FC<ConditionGuideModalProps> = ({
  open,
  onClose,
  activeCondition,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Guía de estados de conservación"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '720px',
          maxHeight: '88vh',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          padding: '1.5rem',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.35)',
          position: 'relative',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar guía de estados"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            width: '34px',
            height: '34px',
            borderRadius: '9999px',
            backgroundColor: '#F1F5F9',
            color: '#334155',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={18} />
        </button>

        <ConditionGuideContent activeCondition={activeCondition} />
      </div>
    </div>
  );
};
