"use client";
import Link from "next/link";
import toast from "react-hot-toast";
import { HeartOff, ShoppingCart } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { ProductCard, EmptyState } from "@/components/ui";
import { api } from "@/lib/api";
import { useCart } from "@/components/cart";
import type { Product } from "@/lib/types";

export default function BuyerWishlist() {
  const { data, error, loading, reload } = useApi<{ products: Product[] }>("/api/me/wishlist");
  const cart = useCart();
  const remove = async (p: Product) => {
    try { await api(`/api/me/wishlist/${p._id}`, { method: "DELETE", auth: true }); toast.success("Removed from wishlist"); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Remove failed"); }
  };
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && (data.products.length === 0
        ? <EmptyState title="Nothing saved yet" sub="Tap the heart on any product page to keep it here for later." action={<Link href="/explore" className="btn btn-primary">Explore products</Link>} />
        : <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {data.products.map((p) => (
              <div key={p._id} className="flex flex-col gap-3">
                <ProductCard p={p} />
                <div className="flex gap-3">
                  <button onClick={() => { cart.add(p); toast.success("Added to cart"); }} className="btn btn-outline flex-1 !py-2.5"><ShoppingCart size={15} /> Add to cart</button>
                  <button onClick={() => remove(p)} className="btn btn-outline flex-1 !py-2.5 text-red"><HeartOff size={15} /> Remove</button>
                </div>
              </div>
            ))}
          </div>)}
    </ApiState>
  );
}
