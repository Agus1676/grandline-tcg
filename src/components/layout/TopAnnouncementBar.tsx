import React from 'react';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { Instagram, MessageCircle, TrendingUp } from 'lucide-react';
import { formatCurrencyArs } from '../../lib/utils';

export const TopAnnouncementBar: React.FC = () => {
  const { settings } = useStore();
  const { settings: exchangeSettings } = useExchangeRate();

  return (
    <div className="gl-topbar">
      <div className="container gl-topbar-inner">
        <span className="gl-topbar-text">{settings.topBannerText}</span>

        <div className="gl-topbar-right">
          <span className="gl-blue-pill" title="Cotización Dólar Blue activa para conversión a pesos">
            <TrendingUp size={13} />
            Dólar Blue: <strong>{formatCurrencyArs(exchangeSettings.blueRate)}</strong>
          </span>

          <span className="gl-topbar-sep">|</span>

          <a
            href={settings.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="gl-topbar-link"
          >
            <Instagram size={13} />
            <span>{settings.instagramHandle}</span>
          </a>

          <span className="gl-topbar-sep">|</span>

          <a
            href={`https://wa.me/${settings.supportPhoneRaw}`}
            target="_blank"
            rel="noopener noreferrer"
            className="gl-topbar-link gl-topbar-wa"
          >
            <MessageCircle size={13} />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      <style>{`
        .gl-topbar {
          background-color: #0F172A;
          color: #E2E8F0;
          font-size: 0.76rem;
          padding: 0.45rem 0;
          border-bottom: 1px solid #1E293B;
        }
        .gl-topbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }
        .gl-topbar-text {
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .gl-topbar-right {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-shrink: 0;
        }
        .gl-blue-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          background: rgba(56, 189, 248, 0.14);
          color: #38BDF8;
          padding: 0.15rem 0.55rem;
          border-radius: 9999px;
          font-size: 0.74rem;
        }
        .gl-topbar-sep {
          color: #475569;
        }
        .gl-topbar-link {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          color: #CBD5E1;
          font-weight: 500;
          transition: color 0.15s;
        }
        .gl-topbar-link:hover {
          color: #FFFFFF;
        }
        .gl-topbar-wa {
          color: #4ADE80;
          font-weight: 600;
        }
        @media (max-width: 768px) {
          .gl-topbar-right { display: none; }
          .gl-topbar-text { font-size: 0.72rem; text-align: center; width: 100%; }
        }
      `}</style>
    </div>
  );
};
