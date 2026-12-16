"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "rawaj_cart_v1";
const CartContext = createContext(null);

const lineKey = (item) => `${item.productId}|${item.size || ""}|${item.color || ""}`;

function readStorage() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // Read after mount so server and client HTML match
  useEffect(() => {
    setItems(readStorage());
    setHydrated(true);

    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) setItems(readStorage());
    };
    window.addEventListener("storage", onStorage); // keep other tabs in sync
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage full or blocked: cart still works for this session
    }
  }, [items, hydrated]);

  // item: { productId, name, price, image, size, color }
  const addItem = useCallback((item, quantity = 1) => {
    setItems((current) => {
      const key = lineKey(item);
      const existing = current.find((line) => lineKey(line) === key);
      if (existing) {
        return current.map((line) =>
          lineKey(line) === key
            ? { ...line, quantity: Math.min(line.quantity + quantity, 20) }
            : line
        );
      }
      return [...current, { ...item, quantity }];
    });
  }, []);

  const setQuantity = useCallback((key, quantity) => {
    setItems((current) =>
      quantity < 1
        ? current.filter((line) => lineKey(line) !== key)
        : current.map((line) =>
            lineKey(line) === key ? { ...line, quantity: Math.min(quantity, 20) } : line
          )
    );
  }, []);

  const removeItem = useCallback((key) => {
    setItems((current) => current.filter((line) => lineKey(line) !== key));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      hydrated,
      count: items.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: items.reduce((sum, line) => sum + line.price * line.quantity, 0), // display only
      lineKey,
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [items, hydrated, addItem, setQuantity, removeItem, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}