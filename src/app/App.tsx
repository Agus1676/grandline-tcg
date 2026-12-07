import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { StoreProvider } from '../context/StoreContext';
import { AuthProvider } from '../context/AuthContext';
import { ExchangeRateProvider } from '../context/ExchangeRateContext';
import { CartProvider } from '../context/CartContext';
import { ToastProvider } from '../components/admin/ToastContext';
import { AppRoutes } from './routes';
import '../styles/base.css';

const ScrollToTop: React.FC = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search]);
  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <StoreProvider>
        <AuthProvider>
          <ExchangeRateProvider>
            <CartProvider>
              <ToastProvider>
                <AppRoutes />
              </ToastProvider>
            </CartProvider>
          </ExchangeRateProvider>
        </AuthProvider>
      </StoreProvider>
    </BrowserRouter>
  );
};
