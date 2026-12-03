"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartItem } from "@/lib/site";

const CART_KEY = "ssc-cart";

type CartContextValue = {
  items: CartItem[];
  count: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (entry: Omit<CartItem, "qty" | "colour"> & { qty?: number; colour?: string }) => void;
  setQty: (index: number, qty: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setItems(readCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((n, it) => n + (it.qty || 0), 0);
    return {
      items,
      count,
      open,
      setOpen,
      add(entry) {
        const colour = entry.colour || "";
        const qty = entry.qty || 1;
        setItems((prev) => {
          const next = prev.map((it) => ({ ...it }));
          const found = next.find(
            (it) => it.id === entry.id && it.size === entry.size && (it.colour || "") === colour,
          );
          if (found) found.qty = Math.min(20, (found.qty || 1) + qty);
          else {
            next.push({
              id: entry.id,
              name: entry.name,
              cat: entry.cat,
              img: entry.img,
              imageSrc: entry.imageSrc,
              size: entry.size,
              colour,
              qty,
            });
          }
          return next;
        });
        setOpen(true);
      },
      setQty(index, qty) {
        setItems((prev) => {
          if (!prev[index]) return prev;
          const next = prev.map((it) => ({ ...it }));
          if (qty < 1) next.splice(index, 1);
          else next[index].qty = Math.min(20, qty);
          return next;
        });
      },
    };
  }, [items, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
