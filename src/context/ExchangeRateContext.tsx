import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ExchangeRateSettings } from '../types';
import { STORE_SETTINGS } from '../lib/mockData';

interface ExchangeRateContextType {
  settings: ExchangeRateSettings;
  updateSettings: (newSettings: Partial<ExchangeRateSettings>) => void;
  fetchLiveRate: () => Promise<void>;
  isLoading: boolean;
  usdToArs: (usd: number) => number;
}

const ExchangeRateContext = createContext<ExchangeRateContextType | undefined>(undefined);

const STORAGE_KEY = 'grandline_exchange_rate_v1';

export const ExchangeRateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<ExchangeRateSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error reading saved exchange rate:', e);
    }
    return STORE_SETTINGS.exchangeRate;
  });

  const [isLoading, setIsLoading] = useState(false);

  // Guardar en localStorage ante cualquier cambio
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Error saving exchange rate to localStorage:', e);
    }
  }, [settings]);

  // Consulta la API de Dólar Blue oficial (dolarapi.com)
  const fetchLiveRate = async () => {
    if (!settings.isAuto) return;
    setIsLoading(true);
    try {
      const res = await fetch('https://dolarapi.com/v1/dolares/blue');
      if (res.ok) {
        const data = await res.json();
        const blueVenta = Number(data.venta);
        if (!isNaN(blueVenta) && blueVenta > 0) {
          setSettings((prev) => ({
            ...prev,
            blueRate: blueVenta,
            lastUpdated: new Date().toISOString(),
          }));
        }
      }
    } catch (err) {
      console.warn('No se pudo conectar a dolarapi.com, usando cotización de respaldo:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveRate();
    // Revalidar cada 15 minutos si está en modo automático
    const interval = setInterval(fetchLiveRate, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, [settings.isAuto]);

  const updateSettings = (newSettings: Partial<ExchangeRateSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...newSettings,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const usdToArs = (usd: number): number => {
    const base = settings.blueRate || 1700;
    const spread = 1 + (settings.spreadPercent || 0) / 100;
    return Math.round(usd * base * spread);
  };

  return (
    <ExchangeRateContext.Provider
      value={{
        settings,
        updateSettings,
        fetchLiveRate,
        isLoading,
        usdToArs,
      }}
    >
      {children}
    </ExchangeRateContext.Provider>
  );
};

export const useExchangeRate = (): ExchangeRateContextType => {
  const context = useContext(ExchangeRateContext);
  if (!context) {
    throw new Error('useExchangeRate debe usarse dentro de un ExchangeRateProvider');
  }
  return context;
};
