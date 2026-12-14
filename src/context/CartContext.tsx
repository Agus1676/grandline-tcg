import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem, Product, ProductVariant } from '../types';
import { useExchangeRate } from './ExchangeRateContext';
import { useStore } from './StoreContext';

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, newQty: number) => void;
  clearCart: () => void;
  totalItemsCount: number;
  subtotalUsd: number;
  subtotalArs: number;
  shippingFeeArs: number;
  totalArs: number;
  totalUsd: number;
  isFreeShippingEligible: boolean;
  freeShippingProgress: number; // 0 to 100
  amountRemainingForFreeShipping: number;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = 'grandline_cart_v1';

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { usdToArs } = useExchangeRate();
  const { settings } = useStore();

  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Error saving cart to storage:', e);
    }
  }, [items]);

  const addItem = (product: Product, variant: ProductVariant, quantity = 1) => {
    if (variant.stock <= 0 || quantity <= 0) return;
    const compositeId = `${product.id}-${variant.id}`;

    setItems((prevItems) => {
      const existing = prevItems.find((i) => i.id === compositeId);
      const unitPriceArs = usdToArs(variant.priceUsd);

      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, variant.stock);
        return prevItems.map((i) =>
          i.id === compositeId ? { ...i, quantity: newQty, unitPriceArs } : i
        );
      }

      const newItem: CartItem = {
        id: compositeId,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        variantId: variant.id,
        variantTitle: variant.title,
        language: variant.language || product.language,
        condition: variant.condition || product.condition,
        game: product.game,
        priceUsd: variant.priceUsd,
        unitPriceArs,
        compareAtPriceUsd: variant.compareAtPriceUsd,
        imageUrl: product.images[0]?.url || 'https://images.pokemontcg.io/sv3pt5/199_hires.png',
        quantity: Math.min(quantity, variant.stock),
        maxStock: variant.stock,
      };

      return [...prevItems, newItem];
    });

    setIsCartDrawerOpen(true);
  };

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const updateQuantity = (itemId: string, newQty: number) => {
    if (newQty <= 0) {
      removeItem(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.min(newQty, item.maxStock) }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  // Mantener cada ítem sincronizado con la cotización vigente del Dólar Blue
  const liveItems = items.map((item) => ({
    ...item,
    unitPriceArs: usdToArs(item.priceUsd),
  }));

  const totalItemsCount = liveItems.reduce((sum, item) => sum + item.quantity, 0);

  // Subtotal en USD
  const subtotalUsd = liveItems.reduce((sum, item) => sum + item.priceUsd * item.quantity, 0);

  // Subtotal en ARS recalculado con la cotización del dólar blue vigente
  const subtotalArs = liveItems.reduce((sum, item) => sum + item.unitPriceArs * item.quantity, 0);

  // Envío gratis en CABA superando el umbral (por defecto $200.000 ARS)
  const freeShippingThreshold = settings.freeShippingThresholdArs || 200000;
  const isFreeShippingEligible = subtotalArs >= freeShippingThreshold;
  const shippingFeeArs = totalItemsCount === 0 ? 0 : isFreeShippingEligible ? 0 : settings.flatShippingRateArs || 7500;
  const totalArs = subtotalArs + shippingFeeArs;
  const totalUsd = subtotalUsd + (shippingFeeArs > 0 ? shippingFeeArs / (settings.exchangeRate.blueRate || 1700) : 0);

  const amountRemainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotalArs);
  const freeShippingProgress = freeShippingThreshold > 0
    ? Math.min(100, Math.round((subtotalArs / freeShippingThreshold) * 100))
    : 100;

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);

  return (
    <CartContext.Provider
      value={{
        items: liveItems,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItemsCount,
        subtotalUsd,
        subtotalArs,
        shippingFeeArs,
        totalArs,
        totalUsd,
        isFreeShippingEligible,
        freeShippingProgress,
        amountRemainingForFreeShipping,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de un CartProvider');
  }
  return context;
};
