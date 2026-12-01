import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Category, Order, StoreSettings } from '../types';
import { PRODUCTS, CATEGORIES, INITIAL_ORDERS, STORE_SETTINGS } from '../lib/mockData';

interface StoreContextType {
  products: Product[];
  categories: Category[];
  orders: Order[];
  settings: StoreSettings;
  visitCount: number;
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (orderId: string, paymentStatus?: Order['paymentStatus'], fulfillmentStatus?: Order['fulfillmentStatus']) => void;
  addOrder: (order: Order) => void;
  updateSettings: (newSettings: Partial<StoreSettings>) => void;
  resetToDefaults: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const PROD_KEY = 'grandline_products_v2';
const ORDERS_KEY = 'grandline_orders_v2';
const SETTINGS_KEY = 'grandline_settings_v2';
const VISITS_KEY = 'grandline_visits_v2';

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PROD_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading products:', e);
    }
    return PRODUCTS;
  });

  const [categories] = useState<Category[]>(CATEGORIES);

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading orders:', e);
    }
    return INITIAL_ORDERS;
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return { ...STORE_SETTINGS, ...JSON.parse(saved) };
    } catch (e) {
      console.warn('Error loading settings:', e);
    }
    return STORE_SETTINGS;
  });

  const [visitCount, setVisitCount] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(VISITS_KEY) || 142);
      return saved + 1;
    } catch {
      return 143;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(VISITS_KEY, String(visitCount));
    } catch {}
  }, [visitCount]);

  useEffect(() => {
    try {
      localStorage.setItem(PROD_KEY, JSON.stringify(products));
    } catch (e) {
      console.error('Error saving products:', e);
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch (e) {
      console.error('Error saving orders:', e);
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Error saving settings:', e);
    }
  }, [settings]);

  const addProduct = (prodData: Omit<Product, 'id'>): Product => {
    const newId = `pkm-${Date.now().toString(36)}`;
    const newProduct: Product = { ...prodData, id: newId };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const updateOrderStatus = (
    orderId: string,
    paymentStatus?: Order['paymentStatus'],
    fulfillmentStatus?: Order['fulfillmentStatus']
  ) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          paymentStatus: paymentStatus || ord.paymentStatus,
          fulfillmentStatus: fulfillmentStatus || ord.fulfillmentStatus,
        };
      })
    );
  };

  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
  };

  const updateSettings = (newSettings: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const resetToDefaults = () => {
    setProducts(PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setSettings(STORE_SETTINGS);
    localStorage.removeItem(PROD_KEY);
    localStorage.removeItem(ORDERS_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        orders,
        settings,
        visitCount,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        addOrder,
        updateSettings,
        resetToDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore debe usarse dentro de un StoreProvider');
  return context;
};
