"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "elan-cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (item) =>
                typeof item.id === "string" &&
                typeof item.name === "string" &&
                typeof item.price === "string" &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            )
          );
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addToCart = useCallback((perfume, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === perfume.id);

      if (existing) {
        return current.map((item) =>
          item.id === perfume.id
            ? {
                ...item,
                quantity: Math.min(99, item.quantity + quantity),
              }
            : item
        );
      }

      return [
        ...current,
        {
          id: perfume.id,
          name: perfume.name,
          price: perfume.price,
          image: perfume.images?.[0] || perfume.image || "",
          category: perfume.category,
          quantity: Math.min(99, quantity),
        },
      ];
    });

    setNotice(`${perfume.name} added to your bag.`);
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) return;

    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(99, quantity) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const openCart = useCallback(() => {
    setNotice("");
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => setNotice(""), 2500);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  const cartCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartSubtotal = items.reduce((total, item) => {
    const price = Number(
      String(item.price).replace(/[$,\s]/g, "")
    );

    return total + (Number.isFinite(price) ? price * item.quantity : 0);
  }, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        cartCount,
        cartSubtotal,
        isCartOpen,
        notice,
        isLoaded,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }

  return context;
}