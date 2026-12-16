"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as cartApi from "../api/cart";
import { getErrorMessage } from "../api/errors";
import { getProductById } from "../api/product";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const EMPTY_CART = { items: [], totalItems: 0, totalPrice: 0 };
const LEGACY_CART_KEY = "rawaj_cart_v1";
const LEGACY_IMPORT_KEY = "rawaj_cart_import_id";

function createImportId() {
  if (typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function migrateLegacyCart() {
  const storedCart = window.localStorage.getItem(LEGACY_CART_KEY);
  if (storedCart === null) return;

  const legacyItems = JSON.parse(storedCart);
  if (!Array.isArray(legacyItems)) {
    throw new Error("Saved cart data is invalid and could not be imported.");
  }
  if (legacyItems.length === 0) {
    window.localStorage.removeItem(LEGACY_CART_KEY);
    return;
  }

  const items = [];
  for (const legacyItem of legacyItems) {
    let variantId = null;
    try {
      const productResponse = await getProductById(legacyItem.productId);
      const product = productResponse.data;
      const variant = product?.variants?.find(
        (candidate) =>
          candidate.size === legacyItem.size &&
          candidate.color === legacyItem.color
      );
      variantId = variant?._id || null;
    } catch (error) {
      if (error.response?.status !== 404) throw error;
    }

    items.push({
      productId: legacyItem.productId,
      variantId,
      quantity: legacyItem.quantity || 1,
    });
  }

  let importId = window.localStorage.getItem(LEGACY_IMPORT_KEY);
  if (!importId) {
    importId = createImportId();
    window.localStorage.setItem(LEGACY_IMPORT_KEY, importId);
  }

  await cartApi.importLegacyCart(importId, items);
  window.localStorage.removeItem(LEGACY_CART_KEY);
  window.localStorage.removeItem(LEGACY_IMPORT_KEY);
}

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartOwner, setCartOwner] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return undefined;
    let active = true;

    async function loadCart() {
      let migrationError = null;
      if (!user) {
        try {
          await migrateLegacyCart();
        } catch (requestError) {
          migrationError = requestError;
        }
      }

      try {
        const nextCart = await cartApi.getCart();
        if (active) {
          setCart(nextCart || EMPTY_CART);
          setCartOwner(user);
          setError(migrationError ? getErrorMessage(migrationError) : "");
        }
      } catch (requestError) {
        if (active) {
          setCart(EMPTY_CART);
          setCartOwner(user);
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (active) {
          setHydrated(true);
          setLoading(false);
        }
      }
    }

    void loadCart();
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const mutate = useCallback(async (action) => {
    setMutating(true);
    setError("");
    try {
      const updatedCart = await action();
      setCart(updatedCart || EMPTY_CART);
      return updatedCart;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      throw requestError;
    } finally {
      setMutating(false);
    }
  }, []);

  const addItem = useCallback(
    (item, quantity = 1) =>
      mutate(() =>
        cartApi.addCartItem({
          productId: item.productId,
          variantId: item.variantId || null,
          quantity,
        })
      ),
    [mutate]
  );

  const setQuantity = useCallback(
    (itemId, quantity) =>
      quantity < 1
        ? mutate(() => cartApi.removeCartItem(itemId))
        : mutate(() => cartApi.updateCartItem(itemId, quantity)),
    [mutate]
  );

  const removeItem = useCallback(
    (itemId) => mutate(() => cartApi.removeCartItem(itemId)),
    [mutate]
  );

  const clear = useCallback(
    () => mutate(() => cartApi.clearCart()),
    [mutate]
  );

  const value = useMemo(() => {
    const ownsLoadedCart = cartOwner === user;
    const visibleCart = ownsLoadedCart ? cart : EMPTY_CART;

    return {
      items: visibleCart.items,
      hydrated,
      loading: loading || !ownsLoadedCart,
      mutating,
      error,
      count: visibleCart.totalItems,
      subtotal: visibleCart.totalPrice,
      totalPrice: visibleCart.totalPrice,
      addItem,
      setQuantity,
      removeItem,
      clear,
    };
  },
    [
      cart,
      cartOwner,
      user,
      hydrated,
      loading,
      mutating,
      error,
      addItem,
      setQuantity,
      removeItem,
      clear,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
