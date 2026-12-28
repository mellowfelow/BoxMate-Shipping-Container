'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ConditionChoice, Product, PRODUCTS, getProductConditionOption } from '@/config/site';
import CartDrawer from './CartDrawer';
import CompareModal from './CompareModal';

export interface CartItem {
  product: Product;
  condition: ConditionChoice;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    product: Product,
    quantity?: number,
    openDrawer?: boolean,
    condition?: ConditionChoice
  ) => void;
  updateQuantity: (productId: string, condition: ConditionChoice, delta: number) => void;
  updateItemCondition: (
    productId: string,
    currentCondition: ConditionChoice,
    nextCondition: ConditionChoice
  ) => void;
  removeItem: (productId: string, condition: ConditionChoice) => void;
  clearCart: () => void;
  compareList: Product[];
  compareOpen: boolean;
  toggleCompare: (product: Product) => void;
  openCompare: () => void;
  closeCompare: () => void;
  clearCompare: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = 'boxmate_quote_cart_v3';
const LEGACY_STORAGE_KEY = 'boxmate_quote_cart_v2';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Restore non-sensitive shopping cart items across page navigations, hydrating fresh catalog entries
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved =
          window.localStorage.getItem(STORAGE_KEY) ||
          window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const hydratedItems: CartItem[] = [];
            for (const entry of parsed) {
              const catalogMatch = PRODUCTS.find(
                (p) => p.id === entry?.product?.id || p.slug === entry?.product?.slug
              );
              if (!catalogMatch) continue;
              const opt = getProductConditionOption(catalogMatch, entry?.condition);
              const qty = Math.max(1, Math.min(25, Number(entry?.quantity) || 1));
              const existing = hydratedItems.find(
                (h) => h.product.id === catalogMatch.id && h.condition === opt.id
              );
              if (existing) {
                existing.quantity = Math.min(25, existing.quantity + qty);
              } else {
                hydratedItems.push({
                  product: catalogMatch,
                  condition: opt.id,
                  quantity: qty,
                });
              }
            }
            setItems(hydratedItems);
          }
        }
      } catch {
        // Ignore storage read issues
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write issues
    }
  }, [items, hydrated]);

  const addToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      openDrawer = false,
      requestedCondition?: ConditionChoice
    ) => {
      const opt = getProductConditionOption(product, requestedCondition);
      const condition = opt.id;
      setItems((prev) => {
        const existing = prev.find(
          (i) => i.product.id === product.id && i.condition === condition
        );
        if (existing) {
          return prev.map((i) =>
            i.product.id === product.id && i.condition === condition
              ? { ...i, quantity: Math.min(25, i.quantity + quantity) }
              : i
          );
        }
        return [...prev, { product, condition, quantity: Math.max(1, quantity) }];
      });
      if (openDrawer) {
        setCartOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, condition: ConditionChoice, delta: number) => {
      setItems((prev) =>
        prev
          .map((i) =>
            i.product.id === productId && i.condition === condition
              ? { ...i, quantity: Math.min(25, i.quantity + delta) }
              : i
          )
          .filter((i) => i.quantity > 0)
      );
    },
    []
  );

  const updateItemCondition = useCallback(
    (
      productId: string,
      currentCondition: ConditionChoice,
      nextCondition: ConditionChoice
    ) => {
      if (currentCondition === nextCondition) return;
      setItems((prev) => {
        const moving = prev.find(
          (i) => i.product.id === productId && i.condition === currentCondition
        );
        if (!moving) return prev;
        const validNext = getProductConditionOption(moving.product, nextCondition).id;
        if (validNext === currentCondition) return prev;

        const targetExisting = prev.find(
          (i) => i.product.id === productId && i.condition === validNext
        );

        if (targetExisting) {
          return prev
            .filter(
              (i) => !(i.product.id === productId && i.condition === currentCondition)
            )
            .map((i) =>
              i.product.id === productId && i.condition === validNext
                ? { ...i, quantity: Math.min(25, i.quantity + moving.quantity) }
                : i
            );
        }

        return prev.map((i) =>
          i.product.id === productId && i.condition === currentCondition
            ? { ...i, condition: validNext }
            : i
        );
      });
    },
    []
  );

  const removeItem = useCallback((productId: string, condition: ConditionChoice) => {
    setItems((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.condition === condition))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleCompare = useCallback((product: Product) => {
    setCompareList((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), product];
      }
      return [...prev, product];
    });
  }, []);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        cartOpen,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        addToCart,
        updateQuantity,
        updateItemCondition,
        removeItem,
        clearCart,
        compareList,
        compareOpen,
        toggleCompare,
        openCompare: () => setCompareOpen(true),
        closeCompare: () => setCompareOpen(false),
        clearCompare: () => setCompareList([]),
      }}
    >
      {children}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={items}
        onUpdateQty={updateQuantity}
        onUpdateCondition={updateItemCondition}
        onRemove={removeItem}
        onClear={clearCart}
      />
      <CompareModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        products={compareList}
        onRemove={(id) => setCompareList((prev) => prev.filter((p) => p.id !== id))}
        onAddToCart={(product, condition) => {
          addToCart(product, 1, true, condition);
          setCompareOpen(false);
        }}
      />
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
