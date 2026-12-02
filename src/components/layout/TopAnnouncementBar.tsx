import React from 'react';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { formatCurrencyArs } from '../../lib/utils';

export const TopAnnouncementBar: React.FC = () => {
  const { settings } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();

  const items = [
    `Envío gratis en compras mayores a ${formatCurrencyArs(settings.freeShippingThresholdArs)}`,
    `${settings.transferDiscountPercent}% OFF por Transferencia Bancaria`,
    `Dólar Blue (venta): ${formatCurrencyArs(exchangeSettings.blueRate)}`,
    `Envíos en el día / 24hs a todo el país`,
    `Retiro coordinado en Recoleta, CABA`,
  ];

  return (
    <div className="st-topbar">
      <div className="st-topbar-track">
        {[...items, ...items].map((text, idx) => (
          <span key={idx} className="st-topbar-item">
            {text}
          </span>
        ))}
      </div>

      <style>{`
        .st-topbar {
          background: #EA580C;
          color: #FFFFFF;
          font-size: 0.76rem;
          font-weight: 700;
          height: 32px;
          width: 100%;
          max-width: 100vw;
          display: flex;
          align-items: center;
          overflow: hidden;
          white-space: nowrap;
        }
        .st-topbar-track {
          display: inline-flex;
          align-items: center;
          gap: 3rem;
          padding-left: 100%;
          animation: st-marquee 28s linear infinite;
        }
        .st-topbar:hover .st-topbar-track {
          animation-play-state: paused;
        }
        .st-topbar-item {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
        }
        @keyframes st-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};
