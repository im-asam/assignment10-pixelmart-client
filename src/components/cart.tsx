"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/lib/types";
import { effectivePrice } from "@/lib/types";
export interface CartItem { productId: string; name: string; thumbnail: string; price: number; regularPrice: number; sellerName?: string; quantity: number; }
interface CartCtx { items: CartItem[]; count: number; subtotal: number; discount: number; total: number; add: (p: Product) => void; remove: (id: string) => void; setQty: (id: string, q: number) => void; clear: () => void; has: (id: string) => boolean; }
const Ctx = createContext<CartCtx | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem("pixelmart-cart") ?? "[]")); } catch { setItems([]); } setReady(true); }, []);
  useEffect(() => { if (ready) localStorage.setItem("pixelmart-cart", JSON.stringify(items)); }, [items, ready]);
  const value = useMemo<CartCtx>(() => ({
    items, count: items.reduce((s, i) => s + i.quantity, 0),
    subtotal: items.reduce((s, i) => s + i.regularPrice * i.quantity, 0),
    discount: items.reduce((s, i) => s + (i.regularPrice - i.price) * i.quantity, 0),
    total: items.reduce((s, i) => s + i.price * i.quantity, 0),
    add: (p) => setItems((prev) => prev.some((i) => i.productId === p._id) ? prev : [...prev, { productId: p._id, name: p.name, thumbnail: p.thumbnail, price: effectivePrice(p), regularPrice: p.price, sellerName: p.sellerName, quantity: 1 }]),
    remove: (id) => setItems((prev) => prev.filter((i) => i.productId !== id)),
    setQty: (id, q) => setItems((prev) => prev.map((i) => i.productId === id ? { ...i, quantity: Math.max(1, Math.min(10, q)) } : i)),
    clear: () => setItems([]),
    has: (id) => items.some((i) => i.productId === id),
  }), [items]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useCart() { const c = useContext(Ctx); if (!c) throw new Error("useCart outside provider"); return c; }
