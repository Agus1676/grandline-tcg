import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Product,
  Category,
  Order,
  StoreSettings,
  Coupon,
  PriceHistoryEntry,
  StockMovement,
  CustomerRecord,
  AdminUser,
  GameType,
} from '../types';
import {
  PRODUCTS,
  CATEGORIES,
  INITIAL_ORDERS,
  STORE_SETTINGS,
  INITIAL_COUPONS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_CUSTOMERS,
  INITIAL_ADMIN_USERS,
} from '../lib/mockData';

interface BulkPriceInput {
  scope: 'all' | GameType | 'selected';
  selectedIds?: string[];
  mode: 'percent' | 'fixed_usd';
  amount: number;
  roundArsTo?: 0 | 100 | 500;
  blueRate?: number;
}

interface StoreContextType {
  products: Product[];
  categories: Category[];
  orders: Order[];
  settings: StoreSettings;
  coupons: Coupon[];
  priceHistory: PriceHistoryEntry[];
  stockMovements: StockMovement[];
  customers: CustomerRecord[];
  adminUsers: AdminUser[];
  activeAdminUser: AdminUser;
  setActiveAdminUser: (userId: string) => void;
  visitCount: number;
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>, reason?: StockMovement['reason']) => void;
  deleteProduct: (id: string) => void;
  bulkUpdatePrices: (input: BulkPriceInput) => PriceHistoryEntry;
  rollbackPriceChange: (historyId: string) => boolean;
  updateOrderStatus: (
    orderId: string,
    paymentStatus?: Order['paymentStatus'],
    fulfillmentStatus?: Order['fulfillmentStatus'],
    trackingInfo?: { trackingNumber?: string; shippingCarrier?: string }
  ) => void;
  addOrder: (order: Order) => void;
  addCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => void;
  toggleCoupon: (id: string) => void;
  deleteCoupon: (id: string) => void;
  updateCustomer: (id: string, updates: Partial<CustomerRecord>) => void;
  addAdminUser: (user: Omit<AdminUser, 'id'>) => void;
  toggleAdminUser: (id: string) => void;
  updateSettings: (newSettings: Partial<StoreSettings>) => void;
  resetToDefaults: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const PROD_KEY = 'grandline_products_v3';
const ORDERS_KEY = 'grandline_orders_v3';
const SETTINGS_KEY = 'grandline_settings_v3';
const COUPONS_KEY = 'grandline_coupons_v3';
const PRICE_HIST_KEY = 'grandline_price_hist_v3';
const STOCK_MOV_KEY = 'grandline_stock_mov_v3';
const CUSTOMERS_KEY = 'grandline_customers_v3';
const USERS_KEY = 'grandline_users_v3';
const VISITS_KEY = 'grandline_visits_v3';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn(`Error reading ${key}:`, e);
  }
  return fallback;
}

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => loadJson(PROD_KEY, PRODUCTS));
  const [categories] = useState<Category[]>(CATEGORIES);
  const [orders, setOrders] = useState<Order[]>(() => loadJson(ORDERS_KEY, INITIAL_ORDERS));
  const [settings, setSettings] = useState<StoreSettings>(() => ({
    ...STORE_SETTINGS,
    ...loadJson<Partial<StoreSettings>>(SETTINGS_KEY, {}),
  }));
  const [coupons, setCoupons] = useState<Coupon[]>(() => loadJson(COUPONS_KEY, INITIAL_COUPONS));
  const [priceHistory, setPriceHistory] = useState<PriceHistoryEntry[]>(() => loadJson(PRICE_HIST_KEY, []));
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() =>
    loadJson(STOCK_MOV_KEY, INITIAL_STOCK_MOVEMENTS)
  );
  const [customers, setCustomers] = useState<CustomerRecord[]>(() => loadJson(CUSTOMERS_KEY, INITIAL_CUSTOMERS));
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(() => loadJson(USERS_KEY, INITIAL_ADMIN_USERS));
  const [activeUserId, setActiveUserId] = useState<string>(INITIAL_ADMIN_USERS[0].id);

  const [visitCount] = useState<number>(() => {
    try {
      const next = Number(localStorage.getItem(VISITS_KEY) || 184) + 1;
      localStorage.setItem(VISITS_KEY, String(next));
      return next;
    } catch {
      return 185;
    }
  });

  useEffect(() => { try { localStorage.setItem(PROD_KEY, JSON.stringify(products)); } catch {} }, [products]);
  useEffect(() => { try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch {} }, [orders]);
  useEffect(() => { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {} }, [settings]);
  useEffect(() => { try { localStorage.setItem(COUPONS_KEY, JSON.stringify(coupons)); } catch {} }, [coupons]);
  useEffect(() => { try { localStorage.setItem(PRICE_HIST_KEY, JSON.stringify(priceHistory)); } catch {} }, [priceHistory]);
  useEffect(() => { try { localStorage.setItem(STOCK_MOV_KEY, JSON.stringify(stockMovements)); } catch {} }, [stockMovements]);
  useEffect(() => { try { localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers)); } catch {} }, [customers]);
  useEffect(() => { try { localStorage.setItem(USERS_KEY, JSON.stringify(adminUsers)); } catch {} }, [adminUsers]);

  const activeAdminUser = adminUsers.find((u) => u.id === activeUserId) || adminUsers[0];

  const setActiveAdminUser = (userId: string) => setActiveUserId(userId);

  const addProduct = (prodData: Omit<Product, 'id'>): Product => {
    const newId = `pkm-${Date.now().toString(36)}`;
    const newProduct: Product = { ...prodData, id: newId };
    setProducts((prev) => [newProduct, ...prev]);
    if (newProduct.stock > 0) {
      setStockMovements((prev) => [
        {
          id: `mov-${Date.now()}`,
          createdAt: new Date().toISOString(),
          productId: newId,
          productName: newProduct.name,
          delta: newProduct.stock,
          previousStock: 0,
          newStock: newProduct.stock,
          reason: 'reposicion',
          note: 'Alta inicial de producto',
        },
        ...prev,
      ]);
    }
    return newProduct;
  };

  const updateProduct = (
    id: string,
    updates: Partial<Product>,
    reason: StockMovement['reason'] = 'ajuste_admin'
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (typeof updates.stock === 'number' && updates.stock !== p.stock) {
          const delta = updates.stock - p.stock;
          setStockMovements((m) => [
            {
              id: `mov-${Date.now()}-${id}`,
              createdAt: new Date().toISOString(),
              productId: id,
              productName: updates.name || p.name,
              delta,
              previousStock: p.stock,
              newStock: updates.stock!,
              reason: delta > 0 ? 'reposicion' : reason,
              note: delta > 0 ? 'Reposición desde Admin' : 'Ajuste manual',
            },
            ...m,
          ]);
        }
        return { ...p, ...updates };
      })
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const bulkUpdatePrices = (input: BulkPriceInput): PriceHistoryEntry => {
    const previousPrices: Record<string, { priceUsd: number; compareAtPriceUsd?: number }> = {};
    let affectedCount = 0;
    const rate = input.blueRate || 1700;

    setProducts((prev) =>
      prev.map((p) => {
        const matches =
          input.scope === 'all' ||
          (input.scope === 'selected' && input.selectedIds?.includes(p.id)) ||
          p.game === input.scope;

        if (!matches) return p;

        affectedCount++;
        previousPrices[p.id] = { priceUsd: p.priceUsd, compareAtPriceUsd: p.compareAtPriceUsd };

        let nextUsd =
          input.mode === 'percent'
            ? p.priceUsd * (1 + input.amount / 100)
            : p.priceUsd + input.amount;

        nextUsd = Math.max(1, Math.round(nextUsd * 100) / 100);

        if (input.roundArsTo && input.roundArsTo > 0) {
          const rawArs = nextUsd * rate;
          const roundedArs = Math.round(rawArs / input.roundArsTo) * input.roundArsTo;
          nextUsd = Math.max(1, Math.round((roundedArs / rate) * 100) / 100);
        }

        const updatedVariants = p.variants.map((v, idx) =>
          idx === 0 ? { ...v, priceUsd: nextUsd } : v
        );

        return { ...p, priceUsd: nextUsd, variants: updatedVariants };
      })
    );

    const scopeLabel =
      input.scope === 'all' ? 'Toda la tienda' : input.scope === 'selected' ? 'Selección manual' : input.scope;
    const opLabel = input.mode === 'percent' ? `${input.amount > 0 ? '+' : ''}${input.amount}%` : `${input.amount > 0 ? '+' : ''}${input.amount} USD`;

    const entry: PriceHistoryEntry = {
      id: `ph-${Date.now()}`,
      createdAt: new Date().toISOString(),
      description: `${opLabel} en ${scopeLabel}`,
      affectedCount,
      previousPrices,
      rolledBack: false,
    };

    setPriceHistory((prev) => [entry, ...prev]);
    return entry;
  };

  const rollbackPriceChange = (historyId: string): boolean => {
    const entry = priceHistory.find((h) => h.id === historyId && !h.rolledBack);
    if (!entry) return false;

    setProducts((prev) =>
      prev.map((p) => {
        const prevSnap = entry.previousPrices[p.id];
        if (!prevSnap) return p;
        const updatedVariants = p.variants.map((v, idx) =>
          idx === 0 ? { ...v, priceUsd: prevSnap.priceUsd } : v
        );
        return { ...p, priceUsd: prevSnap.priceUsd, compareAtPriceUsd: prevSnap.compareAtPriceUsd, variants: updatedVariants };
      })
    );

    setPriceHistory((prev) => prev.map((h) => (h.id === historyId ? { ...h, rolledBack: true } : h)));
    return true;
  };

  const updateOrderStatus = (
    orderId: string,
    paymentStatus?: Order['paymentStatus'],
    fulfillmentStatus?: Order['fulfillmentStatus'],
    trackingInfo?: { trackingNumber?: string; shippingCarrier?: string }
  ) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          paymentStatus: paymentStatus || ord.paymentStatus,
          fulfillmentStatus: fulfillmentStatus || ord.fulfillmentStatus,
          trackingNumber: trackingInfo?.trackingNumber ?? ord.trackingNumber,
          shippingCarrier: trackingInfo?.shippingCarrier ?? ord.shippingCarrier,
        };
      })
    );
  };

  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);

    // Descontar stock automáticamente
    setProducts((prevProds) =>
      prevProds.map((p) => {
        const boughtQty = order.items
          .filter((i) => i.productId === p.id)
          .reduce((s, i) => s + i.quantity, 0);
        if (boughtQty <= 0) return p;
        const nextStock = Math.max(0, p.stock - boughtQty);
        setStockMovements((m) => [
          {
            id: `mov-${Date.now()}-${p.id}`,
            createdAt: new Date().toISOString(),
            productId: p.id,
            productName: p.name,
            delta: -boughtQty,
            previousStock: p.stock,
            newStock: nextStock,
            reason: order.source && order.source !== 'web' ? 'venta_manual' : 'venta_web',
            note: `Orden ${order.orderNumber}`,
          },
          ...m,
        ]);
        const updatedVariants = p.variants.map((v, idx) =>
          idx === 0 ? { ...v, stock: nextStock } : v
        );
        return { ...p, stock: nextStock, variants: updatedVariants };
      })
    );

    // Registrar o actualizar CRM del cliente
    setCustomers((prevCusts) => {
      const existing = prevCusts.find(
        (c) => c.email.toLowerCase() === order.customerEmail.toLowerCase() || c.phone === order.customerPhone
      );
      if (existing) {
        return prevCusts.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                totalSpentArs: c.totalSpentArs + order.totalArs,
                totalSpentUsd: c.totalSpentUsd + order.totalUsd,
                ordersCount: c.ordersCount + 1,
                lastOrderAt: order.createdAt,
              }
            : c
        );
      }
      const newCust: CustomerRecord = {
        id: `cust-${Date.now()}`,
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
        dni: order.customerDni,
        totalSpentArs: order.totalArs,
        totalSpentUsd: order.totalUsd,
        ordersCount: 1,
        lastOrderAt: order.createdAt,
        tag: order.totalUsd >= 300 ? 'VIP' : 'Nuevo',
      };
      return [newCust, ...prevCusts];
    });
  };

  const addCoupon = (c: Omit<Coupon, 'id' | 'usedCount'>) => {
    setCoupons((prev) => [{ ...c, id: `cup-${Date.now()}`, usedCount: 0 }, ...prev]);
  };

  const toggleCoupon = (id: string) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  };

  const deleteCoupon = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCustomer = (id: string, updates: Partial<CustomerRecord>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const addAdminUser = (u: Omit<AdminUser, 'id'>) => {
    setAdminUsers((prev) => [...prev, { ...u, id: `usr-${Date.now()}` }]);
  };

  const toggleAdminUser = (id: string) => {
    setAdminUsers((prev) => prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)));
  };

  const updateSettings = (newSettings: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const resetToDefaults = () => {
    setProducts(PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setSettings(STORE_SETTINGS);
    setCoupons(INITIAL_COUPONS);
    setPriceHistory([]);
    setStockMovements(INITIAL_STOCK_MOVEMENTS);
    setCustomers(INITIAL_CUSTOMERS);
    setAdminUsers(INITIAL_ADMIN_USERS);
    [PROD_KEY, ORDERS_KEY, SETTINGS_KEY, COUPONS_KEY, PRICE_HIST_KEY, STOCK_MOV_KEY, CUSTOMERS_KEY, USERS_KEY].forEach((k) =>
      localStorage.removeItem(k)
    );
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        orders,
        settings,
        coupons,
        priceHistory,
        stockMovements,
        customers,
        adminUsers,
        activeAdminUser,
        setActiveAdminUser,
        visitCount,
        addProduct,
        updateProduct,
        deleteProduct,
        bulkUpdatePrices,
        rollbackPriceChange,
        updateOrderStatus,
        addOrder,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        updateCustomer,
        addAdminUser,
        toggleAdminUser,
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
