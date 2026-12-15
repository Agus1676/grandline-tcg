import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ConditionGuideContent } from '../../components/storefront/ConditionGuideContent';

export const ConditionGuidePage: React.FC = () => {
  return (
    <div style={{ padding: '2rem 0 4rem', backgroundColor: '#F8FAFC', minHeight: '72vh' }}>
      <div className="container" style={{ maxWidth: '860px' }}>
        <div style={{ fontSize: '0.8rem', color: '#64748B', display: 'flex', gap: '0.45rem', marginBottom: '1rem' }}>
          <Link to="/" style={{ color: '#475569' }}>Inicio</Link>
          <span>/</span>
          <Link to="/catalogo" style={{ color: '#475569' }}>Catálogo</Link>
          <span>/</span>
          <span style={{ color: '#0F172A', fontWeight: 600 }}>Guía de Estados</span>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '18px',
            padding: '1.75rem',
            boxShadow: '0 4px 18px rgba(15, 23, 42, 0.04)',
          }}
        >
          <ConditionGuideContent />

          <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link
              to="/categoria/graduadas"
              className="btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.7rem 1.25rem',
                borderRadius: '10px',
                fontWeight: 700,
              }}
            >
              <span>Ver Singles y Graduadas</span>
            </Link>
            <Link
              to="/catalogo"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.7rem 1.1rem',
                borderRadius: '10px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              <ArrowLeft size={16} />
              <span>Volver al Catálogo</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
