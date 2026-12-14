import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { Pause, Play } from 'lucide-react';
import { formatCurrencyArs } from '../../lib/utils';

export const TopAnnouncementBar: React.FC = () => {
  const { settings } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();
  const [isPaused, setIsPaused] = useState(false);

  const items = [
    `🚚 Envío GRATIS en CABA en compras mayores a ${formatCurrencyArs(settings.freeShippingThresholdArs)}`,
    `🔥 5% OFF llevando más de USD $300 y 2 productos o más`,
    `💵 Dólar Blue (venta): ${formatCurrencyArs(exchangeSettings.blueRate)}`,
    `⚡ Envíos en el día / 24hs a todo el país`,
    `🏴‍☠️ Productos 100% originales importados de Japón y USA`,
  ];

  return (
    <div className="st-topbar">
      <div className="st-topbar-viewport">
        <div className={`st-topbar-track ${isPaused ? 'paused' : ''}`}>
          {[...items, ...items].map((text, idx) => (
            <span key={idx} className="st-topbar-item">
              {text}
            </span>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsPaused((p) => !p)}
        className="st-topbar-toggle"
        aria-label={isPaused ? 'Reanudar anuncios' : 'Pausar anuncios'}
      >
        {isPaused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
      </button>

      <style>{`
        .st-topbar {
          background: #B41E27;
          border-bottom: 1.5px solid #F5B02E;
          box-shadow: 0 2px 10px rgba(11, 30, 58, 0.35);
          color: #F6E7C8;
          font-family: var(--font-display);
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.03em;
          text-shadow: 0 1px 2px rgba(11, 30, 58, 0.45);
          height: 34px;
          width: 100%;
          max-width: 100vw;
          display: flex;
          align-items: center;
          overflow: hidden;
          position: relative;
        }
        .st-topbar-viewport {
          flex: 1;
          overflow: hidden;
          white-space: nowrap;
        }
        .st-topbar-track {
          display: inline-flex;
          align-items: center;
          gap: 3rem;
          padding-left: 100%;
          animation: st-marquee 26s linear infinite;
        }
        .st-topbar-track.paused,
        .st-topbar:hover .st-topbar-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .st-topbar-track {
            animation-duration: 90s;
          }
        }
        .st-topbar-item {
          display: inline-flex;
          align-items: center;
        }
        .st-topbar-toggle {
          flex-shrink: 0;
          width: 28px;
          height: 34px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #FFFFFF;
          background: rgba(0, 0, 0, 0.2);
          border-left: 1px solid rgba(255, 255, 255, 0.22);
        }
        .st-topbar-toggle:hover {
          background: rgba(0, 0, 0, 0.35);
        }
        @keyframes st-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};
