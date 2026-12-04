import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { StoreLayout } from '../components/layout/StoreLayout';
import { HomePage } from '../pages/storefront/HomePage';

const named = <T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  key: keyof T
) => lazy(() => loader().then((m) => ({ default: m[key] as React.ComponentType })));

// Storefront code-split
const CatalogPage = named(() => import('../pages/storefront/CatalogPage'), 'CatalogPage');
const ProductDetailPage = named(() => import('../pages/storefront/ProductDetailPage'), 'ProductDetailPage');
const CheckoutPage = named(() => import('../pages/storefront/CheckoutPage'), 'CheckoutPage');
const PaymentResultPage = named(() => import('../pages/storefront/PaymentResultPage'), 'PaymentResultPage');

// Admin code-split
const AdminLayout = named(() => import('../components/layout/AdminLayout'), 'AdminLayout');
const AdminDashboard = named(() => import('../pages/admin/AdminDashboard'), 'AdminDashboard');
const AdminCurrency = named(() => import('../pages/admin/AdminCurrency'), 'AdminCurrency');
const AdminProducts = named(() => import('../pages/admin/AdminProducts'), 'AdminProducts');
const AdminStock = named(() => import('../pages/admin/AdminStock'), 'AdminStock');
const AdminOrders = named(() => import('../pages/admin/AdminOrders'), 'AdminOrders');
const AdminCustomers = named(() => import('../pages/admin/AdminCustomers'), 'AdminCustomers');
const AdminMarketing = named(() => import('../pages/admin/AdminMarketing'), 'AdminMarketing');
const AdminCms = named(() => import('../pages/admin/AdminCms'), 'AdminCms');
const AdminLogisticsPayments = named(() => import('../pages/admin/AdminLogisticsPayments'), 'AdminLogisticsPayments');
const AdminReports = named(() => import('../pages/admin/AdminReports'), 'AdminReports');
const AdminSettings = named(() => import('../pages/admin/AdminSettings'), 'AdminSettings');

const PageFallback: React.FC = () => (
  <div
    role="status"
    aria-label="Cargando"
    style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
  >
    <span
      style={{
        width: 36,
        height: 36,
        borderRadius: '50%',
        border: '3px solid #1E293B',
        borderTopColor: '#00D2FF',
        animation: 'spin 0.8s linear infinite',
      }}
    />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Storefront */}
        <Route element={<StoreLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/categoria/:slug" element={<CatalogPage />} />
          <Route path="/producto/:slug" element={<ProductDetailPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/pago-resultado" element={<PaymentResultPage />} />
        </Route>

        {/* Admin Panel */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dolar" element={<AdminCurrency />} />
          <Route path="productos" element={<AdminProducts />} />
          <Route path="stock" element={<AdminStock />} />
          <Route path="pedidos" element={<AdminOrders />} />
          <Route path="clientes" element={<AdminCustomers />} />
          <Route path="marketing" element={<AdminMarketing />} />
          <Route path="cms" element={<AdminCms />} />
          <Route path="logistica" element={<AdminLogisticsPayments />} />
          <Route path="reportes" element={<AdminReports />} />
          <Route path="configuracion" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};
