import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export interface ConditionGradeItem {
  code: string;
  label: string;
  shortDesc: string;
  details: string;
  badgeBg: string;
  badgeColor: string;
  badgeBorder: string;
  matches: (cond?: string) => boolean;
}

export const CONDITION_GRADES: ConditionGradeItem[] = [
  {
    code: 'NM',
    label: 'Near Mint',
    shortDesc: 'Casi impecable.',
    details:
      'Puede presentar mínimos detalles de manipulación, muy leves y difíciles de apreciar. Superficie, bordes y esquinas se conservan en excelente estado.',
    badgeBg: '#ECFDF5',
    badgeColor: '#047857',
    badgeBorder: '#A7F3D0',
    matches: (c) => Boolean(c && (c.includes('Near Mint') || c === 'Mint' || c.includes('(NM)'))),
  },
  {
    code: 'LP',
    label: 'Lightly Played',
    shortDesc: 'Levemente jugada.',
    details:
      'Pequeñas marcas de uso o desgaste ligero en bordes, esquinas o superficie. La carta mantiene una muy buena presentación general.',
    badgeBg: '#EFF6FF',
    badgeColor: '#1D4ED8',
    badgeBorder: '#BFDBFE',
    matches: (c) => Boolean(c && (c.includes('Lightly Played') || c.includes('(LP)'))),
  },
  {
    code: 'MP',
    label: 'Moderately Played',
    shortDesc: 'Moderadamente jugada.',
    details:
      'Desgaste visible, como whitening en bordes, rayas superficiales o marcas de manipulación. Sin daños estructurales importantes.',
    badgeBg: '#FFFBEB',
    badgeColor: '#B45309',
    badgeBorder: '#FDE68A',
    matches: (c) => Boolean(c && (c.includes('Moderately Played') || c.includes('(MP)'))),
  },
  {
    code: 'HP',
    label: 'Heavily Played',
    shortDesc: 'Muy jugada.',
    details:
      'Desgaste considerable y evidente. Puede presentar múltiples rayas, bordes muy gastados, pliegues leves u otras marcas notorias.',
    badgeBg: '#FFF7ED',
    badgeColor: '#C2410C',
    badgeBorder: '#FED7AA',
    matches: (c) => Boolean(c && (c.includes('Heavily Played') || c.includes('(HP)'))),
  },
  {
    code: 'Damaged',
    label: 'Dañada',
    shortDesc: 'Dañada.',
    details:
      'Presenta daños importantes, como dobleces marcados, rasgaduras, humedad, separación de capas o deterioro estructural. Su condición afecta claramente la integridad de la carta.',
    badgeBg: '#FEF2F2',
    badgeColor: '#B91C1C',
    badgeBorder: '#FECACA',
    matches: (c) => Boolean(c && c.toLowerCase().includes('damaged')),
  },
];

export function getShortConditionBadge(condition?: string): { code: string; bg: string; color: string; border: string } | null {
  if (!condition) return null;
  const found = CONDITION_GRADES.find((g) => g.matches(condition));
  if (!found) return null;
  return {
    code: found.code,
    bg: found.badgeBg,
    color: found.badgeColor,
    border: found.badgeBorder,
  };
}

interface Props {
  activeCondition?: string;
}

export const ConditionGuideContent: React.FC<Props> = ({ activeCondition }) => {
  return (
    <div>
      <div style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '0.75rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
            color: '#EA580C',
            marginBottom: '0.35rem',
          }}
        >
          <ShieldCheck size={15} />
          <span>Grand Line TCG · Guía Oficial</span>
        </div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0F172A', margin: 0 }}>
          ¿Qué significa cada estado de conservación?
        </h2>
        <p style={{ fontSize: '0.9rem', color: '#475569', marginTop: '0.35rem', lineHeight: 1.55 }}>
          La clasificación describe el estado físico de cada carta suelta (single). Se utiliza como referencia para que puedas saber exactamente qué nivel de desgaste esperar antes de comprar.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gap: '0.65rem',
          marginBottom: '1.25rem',
        }}
      >
        {CONDITION_GRADES.map((grade) => {
          const isActive = grade.matches(activeCondition);
          return (
            <div
              key={grade.code}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(115px, 145px) 1fr',
                gap: '0.85rem',
                padding: '0.9rem 1rem',
                borderRadius: '12px',
                backgroundColor: isActive ? '#FFF7ED' : '#FFFFFF',
                border: isActive ? '2px solid #F97316' : '1px solid #E2E8F0',
                alignItems: 'start',
              }}
            >
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0.22rem 0.55rem',
                    borderRadius: '6px',
                    fontSize: '0.78rem',
                    fontWeight: 900,
                    backgroundColor: grade.badgeBg,
                    color: grade.badgeColor,
                    border: `1px solid ${grade.badgeBorder}`,
                  }}
                >
                  {grade.code}
                </span>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0F172A', marginTop: '0.35rem' }}>
                  {grade.label}
                </div>
                {isActive && (
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: '0.3rem',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      color: '#EA580C',
                      textTransform: 'uppercase',
                    }}
                  >
                    Estado de esta carta
                  </span>
                )}
              </div>

              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.2rem' }}>
                  {grade.shortDesc}
                </div>
                <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0, lineHeight: 1.55 }}>
                  {grade.details}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          padding: '1rem 1.1rem',
          borderRadius: '12px',
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '0.88rem',
            fontWeight: 800,
            color: '#0F172A',
            marginBottom: '0.4rem',
          }}
        >
          <Info size={16} color="#0284C7" />
          <span>A tener en cuenta</span>
        </div>
        <p style={{ fontSize: '0.84rem', color: '#475569', margin: 0, lineHeight: 1.55 }}>
          La clasificación puede variar ligeramente entre vendedores y plataformas. En <strong>Grand Line TCG</strong> indicamos el estado de cada carta de forma individual. Las fotografías ayudan a evaluar el ejemplar, pero ante cualquier duda podés solicitar imágenes adicionales de frente, dorso, bordes y esquinas por WhatsApp.
        </p>
        <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A', marginTop: '0.55rem', marginBottom: 0 }}>
          NM es el estado de mayor conservación dentro de esta escala; Damaged indica el nivel de deterioro más alto.
        </p>
      </div>
    </div>
  );
};
