"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { MAX_ORDER_ITEM_QUANTITY } from "@/lib/validations/order";
import type { CartItem } from "@/types/cart";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  updateItemNote: (cartItemId: string, note: string) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "restaurant-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (raw) {
      try {
        setItems(JSON.parse(raw) as CartItem[]);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [isLoaded, items]);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = items.reduce((sum, item) => sum + item.totalPrice * item.quantity, 0);

    return {
      items,
      itemCount,
      totalAmount,
      addItem: (item) =>
        setItems((current) => {
          const existing = current.find((entry) => entry.cartItemId === item.cartItemId);
          const addedQuantity = Math.min(Math.max(item.quantity ?? 1, 1), MAX_ORDER_ITEM_QUANTITY);

          if (existing) {
            return current.map((entry) =>
              entry.cartItemId === item.cartItemId
                ? {
                    ...entry,
                    quantity: Math.min(entry.quantity + addedQuantity, MAX_ORDER_ITEM_QUANTITY),
                    note: item.note,
                  }
                : entry,
            );
          }

          return [...current, { ...item, quantity: addedQuantity }];
        }),
      updateQuantity: (cartItemId, quantity) =>
        setItems((current) =>
          current.flatMap((item) => {
            if (item.cartItemId !== cartItemId) {
              return [item];
            }

            if (quantity <= 0) {
              return [];
            }

            return [{ ...item, quantity: Math.min(quantity, MAX_ORDER_ITEM_QUANTITY) }];
          }),
        ),
      updateItemNote: (cartItemId, note) =>
        setItems((current) =>
          current.map((item) =>
            item.cartItemId === cartItemId
              ? {
                  ...item,
                  note,
                }
              : item,
          ),
        ),
      removeItem: (cartItemId) => setItems((current) => current.filter((item) => item.cartItemId !== cartItemId)),
      clearCart: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
