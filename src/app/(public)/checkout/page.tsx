"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/components/cart";
import { api } from "@/lib/api";
import { money } from "@/lib/types";
import { EmptyState, Spinner } from "@/components/ui";

export default function CheckoutPage() {
  const { data: session, isPending } = useSession();
  const cart = useCart(); const router = useRouter();
  const [busy, setBusy] = useState(false);
  const user = session?.user as { role?: string; status?: string; name?: string; email?: string } | undefined;

  if (isPending) return <Spinner label="Checking your session" />;
  if (!user) return <div className="wrap py-16"><EmptyState title="Log in to check out" sub="Your cart is saved in this browser. Log in and we will bring you straight back to checkout." action={<Link href="/login?redirect=/checkout" className="btn btn-primary">Login to continue</Link>} /></div>;
  if (user.status === "blocked") return <div className="wrap py-16"><EmptyState title="Account blocked" sub="Blocked accounts cannot purchase. Contact support if you believe this is a mistake." /></div>;
  if (user.role !== "buyer") return <div className="wrap py-16"><EmptyState title="Buyer account required" sub="Only buyer accounts can purchase products on PixelMart." action={<Link href="/explore" className="btn btn-outline">Back to catalogue</Link>} /></div>;
  if (cart.items.length === 0) return <div className="wrap py-16"><EmptyState title="Nothing to check out" sub="Add a product to your cart first." action={<Link href="/explore" className="btn btn-primary">Explore products</Link>} /></div>;

  const pay = async () => {
    setBusy(true);
    try {
      const d = await api<{ url: string; orderId: string }>("/api/checkout", { method: "POST", auth: true, body: { items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })) } });
      if (!d.url) throw new Error("Checkout session was not created. Try again.");
      toast.success("Redirecting to Stripe…");
      window.location.href = d.url;
    } catch (e) { setBusy(false); toast.error(e instanceof Error ? e.message : "Checkout failed"); }
  };
  return (
    <div className="wrap py-12">
      <p className="font-mono text-xs text-teal">Checkout</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Review and pay</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {cart.items.map((i) => (
              <li key={i.productId} className="flex items-center gap-4 py-4">
                <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-raised">{i.thumbnail && <Image src={i.thumbnail} alt={i.name} fill sizes="80px" className="object-cover" />}</span>
                <span className="flex-1"><span className="block font-medium">{i.name}</span><span className="font-mono text-xs text-muted">Qty {i.quantity}{i.sellerName ? ` · ${i.sellerName}` : ""}</span></span>
                <span className="font-mono">{money(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="card mt-6 flex gap-3 p-5 text-sm text-ink2">
            <ShieldCheck size={20} strokeWidth={1.5} className="shrink-0 text-teal" />
            <p>Payment runs on Stripe&apos;s hosted checkout. Our server re-prices every item from the database and verifies the payment before your downloads unlock — the amounts here are a preview.</p>
          </div>
        </div>
        <aside className="card h-fit p-6">
          <h2 className="font-display text-xl font-medium">Order summary</h2>
          <p className="mt-1 text-sm text-ink2">{user.name} · {user.email}</p>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-ink2">Subtotal</dt><dd className="font-mono">{money(cart.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink2">Applicable discount</dt><dd className="font-mono text-teal">-{money(cart.discount)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-medium"><dt>Final amount</dt><dd className="font-mono">{money(cart.total)}</dd></div>
          </dl>
          <button onClick={pay} disabled={busy} className="btn btn-primary mt-6 w-full !py-3.5"><CreditCard size={17} strokeWidth={1.5} />{busy ? "Creating Stripe session…" : `Pay ${money(cart.total)} with Stripe`}</button>
          <button onClick={() => router.push("/cart")} className="btn btn-outline mt-3 w-full">Back to cart</button>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted"><LockKeyhole size={13} /> Card details stay with Stripe, never on PixelMart.</p>
        </aside>
      </div>
    </div>
  );
}
