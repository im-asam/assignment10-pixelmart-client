"use client";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart";
import { money } from "@/lib/types";
import { EmptyState } from "@/components/ui";

export default function CartPage() {
  const cart = useCart();
  return (
    <div className="wrap py-12">
      <p className="font-mono text-xs text-teal">Your cart</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Cart</h1>
      {cart.items.length === 0 ? (
        <div className="mt-10"><EmptyState title="Your cart is empty" sub="Digital products download instantly after payment — no shipping, no waiting." action={<Link href="/explore" className="btn btn-primary"><ShoppingCart size={16} /> Explore products</Link>} /></div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <ul className="divide-y divide-line border-y border-line">
            {cart.items.map((i) => (
              <li key={i.productId} className="flex gap-4 py-5">
                <Link href={`/products/${i.productId}`} className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-raised">
                  {i.thumbnail && <Image src={i.thumbnail} alt={i.name} fill sizes="112px" className="object-cover" />}
                </Link>
                <div className="flex-1">
                  <Link href={`/products/${i.productId}`} className="font-display text-lg font-medium leading-snug hover:text-teal-dark">{i.name}</Link>
                  {i.sellerName && <p className="mt-0.5 text-sm text-ink2">by {i.sellerName}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <span className="flex items-center rounded-lg border border-line2">
                      <button onClick={() => cart.setQty(i.productId, i.quantity - 1)} className="px-2.5 py-1.5 hover:text-teal" aria-label="Decrease quantity"><Minus size={14} /></button>
                      <span className="min-w-7 text-center font-mono text-sm">{i.quantity}</span>
                      <button onClick={() => cart.setQty(i.productId, i.quantity + 1)} className="px-2.5 py-1.5 hover:text-teal" aria-label="Increase quantity"><Plus size={14} /></button>
                    </span>
                    <button onClick={() => cart.remove(i.productId)} className="flex items-center gap-1.5 text-sm font-medium text-red"><Trash2 size={14} /> Remove</button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono font-medium">{money(i.price * i.quantity)}</p>
                  {i.regularPrice > i.price && <p className="font-mono text-sm text-muted line-through">{money(i.regularPrice * i.quantity)}</p>}
                </div>
              </li>
            ))}
          </ul>
          <aside className="card h-fit p-6">
            <h2 className="font-display text-xl font-medium">Order summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-ink2">Subtotal</dt><dd className="font-mono">{money(cart.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink2">Discount</dt><dd className="font-mono text-teal">-{money(cart.discount)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-medium"><dt>Final amount</dt><dd className="font-mono">{money(cart.total)}</dd></div>
            </dl>
            <Link href="/checkout" className="btn btn-primary mt-6 w-full !py-3">Proceed to checkout</Link>
            <Link href="/explore" className="btn btn-outline mt-3 w-full">Continue shopping</Link>
            <p className="mt-4 text-xs leading-relaxed text-muted">Prices are re-checked on the server at checkout. Downloads unlock after verified Stripe payment.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
