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
  AbandonedCart,
  AuditLogEntry,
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

interface AdminSessionState {
  authenticated: boolean;
  loading: boolean;
  user: AdminUser | null;
  csrfToken: string | null;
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
  abandonedCarts: AbandonedCart[];
  auditLogs: AuditLogEntry[];
  adminUsers: AdminUser[];
  activeAdminUser: AdminUser;
  adminSession: AdminSessionState;
  loginAdmin: (email: string, password: string, totpCode?: string) => Promise<{ ok: boolean; requires2FA?: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  refreshStoreFromDb: () => Promise<void>;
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
  ) => Promise<{ ok?: boolean; buyerEmailSent?: boolean; emailError?: string } | null>;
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

async function syncDb(
  action: string,
  payload: unknown,
  csrfToken?: string | null
): Promise<{ ok?: boolean; buyerEmailSent?: boolean; emailError?: string } | null> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (csrfToken) {
      headers['x-csrf-token'] = csrfToken;
    }
    const res = await fetch('/api/store', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({ action, payload }),
    });
    return await res.json().catch(() => null);
  } catch (err) {
    console.warn(`[Neon SQL sync:${action}]`, err);
    return null;
  }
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
  const [abandonedCarts, setAbandonedCarts] = useState<AbandonedCart[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(() => loadJson(USERS_KEY, INITIAL_ADMIN_USERS));
  const [activeUserId, setActiveUserId] = useState<string>(INITIAL_ADMIN_USERS[0].id);
  const [adminSession, setAdminSession] = useState<AdminSessionState>({
    authenticated: false,
    loading: true,
    user: null,
    csrfToken: null,
  });

  const [visitCount] = useState<number>(() => {
    try {
      const next = Number(localStorage.getItem(VISITS_KEY) || 184) + 1;
      localStorage.setItem(VISITS_KEY, String(next));
      return next;
    } catch {
      return 185;
    }
  });

  const refreshStoreFromDb = async () => {
    try {
      const res = await fetch('/api/store', { credentials: 'same-origin' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data?.ok) return;

      if (!data.products || data.products.length === 0) {
        await syncDb('seed_initial', {
          categories: CATEGORIES,
          products: PRODUCTS,
          orders: INITIAL_ORDERS,
          coupons: INITIAL_COUPONS,
          customers: INITIAL_CUSTOMERS,
          stockMovements: INITIAL_STOCK_MOVEMENTS,
          adminUsers: INITIAL_ADMIN_USERS,
          settings: STORE_SETTINGS,
        });
        return;
      }

      setProducts(data.products);
      if (data.orders) setOrders(data.orders);
      if (data.coupons) setCoupons(data.coupons);
      if (data.customers) setCustomers(data.customers);
      if (data.priceHistory) setPriceHistory(data.priceHistory);
      if (data.stockMovements) setStockMovements(data.stockMovements);
      if (data.abandonedCarts) setAbandonedCarts(data.abandonedCarts);
      if (data.auditLogs) setAuditLogs(data.auditLogs);
      if (data.adminUsers?.length) setAdminUsers(data.adminUsers);
      if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
    } catch {
      // Fallback silencioso a localStorage en modo offline/local sin Vercel Functions
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const authRes = await fetch('/api/auth?action=me', { credentials: 'same-origin' });
        if (authRes.ok) {
          const authData = await authRes.json();
          if (active) {
            setAdminSession({
              authenticated: Boolean(authData.authenticated),
              loading: false,
              user: authData.user || null,
              csrfToken: authData.csrfToken || null,
            });
          }
        } else if (active) {
          setAdminSession((s) => ({ ...s, loading: false }));
        }
      } catch {
        if (active) setAdminSession((s) => ({ ...s, loading: false }));
      }
      if (active) {
        await refreshStoreFromDb();
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loginAdmin = async (
    email: string,
    password: string,
    totpCode?: string
  ): Promise<{ ok: boolean; requires2FA?: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth?action=login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, totpCode }),
      });
      const data = await res.json();
      if (data.requires2FA && !data.authenticated) {
        return { ok: false, requires2FA: true, error: data.error };
      }
      if (!res.ok || !data.authenticated) {
        return { ok: false, error: data.error || 'Error de autenticación' };
      }
      setAdminSession({
        authenticated: true,
        loading: false,
        user: data.user,
        csrfToken: data.csrfToken,
      });
      await refreshStoreFromDb();
      return { ok: true };
    } catch {
      return { ok: false, error: 'No se pudo conectar con /api/auth (¿estás usando vercel dev o producción?)' };
    }
  };

  const logoutAdmin = async () => {
    try {
      await fetch('/api/auth?action=logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: adminSession.csrfToken ? { 'x-csrf-token': adminSession.csrfToken } : {},
      });
    } catch {
      // ignore
    }
    setAdminSession({ authenticated: false, loading: false, user: null, csrfToken: null });
  };

  useEffect(() => { try { localStorage.setItem(PROD_KEY, JSON.stringify(products)); } catch {} }, [products]);
  useEffect(() => { try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch {} }, [orders]);
  useEffect(() => { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {} }, [settings]);
  useEffect(() => { try { localStorage.setItem(COUPONS_KEY, JSON.stringify(coupons)); } catch {} }, [coupons]);
  useEffect(() => { try { localStorage.setItem(PRICE_HIST_KEY, JSON.stringify(priceHistory)); } catch {} }, [priceHistory]);
  useEffect(() => { try { localStorage.setItem(STOCK_MOV_KEY, JSON.stringify(stockMovements)); } catch {} }, [stockMovements]);
  useEffect(() => { try { localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers)); } catch {} }, [customers]);
  useEffect(() => { try { localStorage.setItem(USERS_KEY, JSON.stringify(adminUsers)); } catch {} }, [adminUsers]);

  const activeAdminUser = adminSession.user || adminUsers.find((u) => u.id === activeUserId) || adminUsers[0];
  const csrf = adminSession.csrfToken;

  const setActiveAdminUser = (userId: string) => setActiveUserId(userId);

  const addProduct = (prodData: Omit<Product, 'id'>): Product => {
    const newId = `pkm-${Date.now().toString(36)}`;
    const newProduct: Product = { ...prodData, id: newId };
    setProducts((prev) => [newProduct, ...prev]);
    const mov: StockMovement | undefined =
      newProduct.stock > 0
        ? {
            id: `mov-${Date.now()}`,
            createdAt: new Date().toISOString(),
            productId: newId,
            productName: newProduct.name,
            delta: newProduct.stock,
            previousStock: 0,
            newStock: newProduct.stock,
            reason: 'reposicion',
            note: 'Alta inicial de producto',
          }
        : undefined;
    if (mov) {
      setStockMovements((prev) => [mov, ...prev]);
    }
    void syncDb('upsert_product', { product: newProduct, stockMovement: mov }, csrf);
    return newProduct;
  };

  const updateProduct = (
    id: string,
    updates: Partial<Product>,
    reason: StockMovement['reason'] = 'ajuste_admin'
  ) => {
    const current = products.find((p) => p.id === id);
    if (!current) return;

    const syncedVariants =
      typeof updates.stock === 'number' && !updates.variants && Array.isArray(current.variants) && current.variants.length > 0
        ? current.variants.map((v, idx) => (idx === 0 ? { ...v, stock: updates.stock! } : v))
        : updates.variants ?? current.variants;

    const updatedProd: Product = {
      ...current,
      ...updates,
      variants: syncedVariants,
    };

    let mov: StockMovement | undefined;
    if (typeof updates.stock === 'number' && updates.stock !== current.stock) {
      const delta = updates.stock - current.stock;
      mov = {
        id: `mov-${Date.now()}-${id}`,
        createdAt: new Date().toISOString(),
        productId: id,
        productName: updatedProd.name,
        delta,
        previousStock: current.stock,
        newStock: updates.stock,
        reason: delta > 0 ? 'reposicion' : reason,
        note: delta > 0 ? 'Reposición desde Admin' : 'Ajuste manual',
      };
      setStockMovements((m) => [mov!, ...m]);
    }

    setProducts((prev) => prev.map((p) => (p.id === id ? updatedProd : p)));
    void syncDb('upsert_product', { product: updatedProd, stockMovement: mov }, csrf);
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    void syncDb('delete_product', { id }, csrf);
  };

  const bulkUpdatePrices = (input: BulkPriceInput): PriceHistoryEntry => {
    const previousPrices: Record<string, { priceUsd: number; compareAtPriceUsd?: number }> = {};
    let affectedCount = 0;
    const rate = input.blueRate || 1700;

    const updatesList: Array<{ id: string; priceUsd: number; variants: Product['variants'] }> = [];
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

        updatesList.push({ id: p.id, priceUsd: nextUsd, variants: updatedVariants });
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
    void syncDb('bulk_update_prices', { updates: updatesList, historyEntry: entry }, csrf);
    return entry;
  };

  const rollbackPriceChange = (historyId: string): boolean => {
    const entry = priceHistory.find((h) => h.id === historyId && !h.rolledBack);
    if (!entry) return false;

    const updatesList: Array<{ id: string; priceUsd: number; variants: Product['variants'] }> = [];
    setProducts((prev) =>
      prev.map((p) => {
        const prevSnap = entry.previousPrices[p.id];
        if (!prevSnap) return p;
        const updatedVariants = p.variants.map((v, idx) =>
          idx === 0 ? { ...v, priceUsd: prevSnap.priceUsd } : v
        );
        updatesList.push({ id: p.id, priceUsd: prevSnap.priceUsd, variants: updatedVariants });
        return { ...p, priceUsd: prevSnap.priceUsd, compareAtPriceUsd: prevSnap.compareAtPriceUsd, variants: updatedVariants };
      })
    );

    setPriceHistory((prev) => prev.map((h) => (h.id === historyId ? { ...h, rolledBack: true } : h)));
    void syncDb('rollback_price', { historyId, updates: updatesList }, csrf);
    return true;
  };

  const updateOrderStatus = async (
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
    return await syncDb(
      'update_order_status',
      {
        orderId,
        paymentStatus,
        fulfillmentStatus,
        trackingNumber: trackingInfo?.trackingNumber,
        shippingCarrier: trackingInfo?.shippingCarrier,
      },
      csrf
    );
  };

  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);

    const stockUpdates: Array<{ productId: string; newStock: number }> = [];
    const newMovs: StockMovement[] = [];

    // Descontar stock automáticamente
    setProducts((prevProds) =>
      prevProds.map((p) => {
        const boughtQty = order.items
          .filter((i) => i.productId === p.id)
          .reduce((s, i) => s + i.quantity, 0);
        if (boughtQty <= 0) return p;
        const nextStock = Math.max(0, p.stock - boughtQty);
        stockUpdates.push({ productId: p.id, newStock: nextStock });
        const mov: StockMovement = {
          id: `mov-${Date.now()}-${p.id}`,
          createdAt: new Date().toISOString(),
          productId: p.id,
          productName: p.name,
          delta: -boughtQty,
          previousStock: p.stock,
          newStock: nextStock,
          reason: order.source && order.source !== 'web' ? 'venta_manual' : 'venta_web',
          note: `Orden ${order.orderNumber}`,
        };
        newMovs.push(mov);
        const updatedVariants = p.variants.map((v, idx) =>
          idx === 0 ? { ...v, stock: nextStock } : v
        );
        return { ...p, stock: nextStock, variants: updatedVariants };
      })
    );
    if (newMovs.length > 0) {
      setStockMovements((m) => [...newMovs, ...m]);
    }

    let syncedCustomer: CustomerRecord | undefined;
    // Registrar o actualizar CRM del cliente
    setCustomers((prevCusts) => {
      const existing = prevCusts.find(
        (c) => c.email.toLowerCase() === order.customerEmail.toLowerCase() || c.phone === order.customerPhone
      );
      if (existing) {
        syncedCustomer = {
          ...existing,
          totalSpentArs: existing.totalSpentArs + order.totalArs,
          totalSpentUsd: existing.totalSpentUsd + order.totalUsd,
          ordersCount: existing.ordersCount + 1,
          lastOrderAt: order.createdAt,
        };
        return prevCusts.map((c) => (c.id === existing.id ? syncedCustomer! : c));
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
      syncedCustomer = newCust;
      return [newCust, ...prevCusts];
    });

    void syncDb(
      'create_order',
      {
        order,
        stockUpdates,
        stockMovements: newMovs,
        customer: syncedCustomer,
      },
      csrf
    );
  };

  const addCoupon = (c: Omit<Coupon, 'id' | 'usedCount'>) => {
    const newCoupon: Coupon = { ...c, id: `cup-${Date.now()}`, usedCount: 0 };
    setCoupons((prev) => [newCoupon, ...prev]);
    void syncDb('upsert_coupon', { coupon: newCoupon }, csrf);
  };

  const toggleCoupon = (id: string) => {
    let toggled: Coupon | undefined;
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        toggled = { ...c, active: !c.active };
        return toggled;
      })
    );
    if (toggled) void syncDb('upsert_coupon', { coupon: toggled }, csrf);
  };

  const deleteCoupon = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    void syncDb('delete_coupon', { id }, csrf);
  };

  const updateCustomer = (id: string, updates: Partial<CustomerRecord>) => {
    let updated: CustomerRecord | undefined;
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, ...updates };
        return updated;
      })
    );
    if (updated) void syncDb('update_customer', { customer: updated }, csrf);
  };

  const addAdminUser = (u: Omit<AdminUser, 'id'>) => {
    const newUser: AdminUser = { ...u, id: `usr-${Date.now()}` };
    setAdminUsers((prev) => [...prev, newUser]);
    void syncDb('upsert_admin_user', { user: newUser }, csrf);
  };

  const toggleAdminUser = (id: string) => {
    let updated: AdminUser | undefined;
    setAdminUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        updated = { ...u, active: !u.active };
        return updated;
      })
    );
    if (updated) void syncDb('upsert_admin_user', { user: updated }, csrf);
  };

  const updateSettings = (newSettings: Partial<StoreSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...newSettings };
      void syncDb('update_settings', { settings: next }, csrf);
      return next;
    });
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
        abandonedCarts,
        auditLogs,
        adminUsers,
        activeAdminUser,
        adminSession,
        loginAdmin,
        logoutAdmin,
        refreshStoreFromDb,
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
