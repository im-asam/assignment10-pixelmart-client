"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, ReceiptText } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/components/cart";
import type { Order } from "@/lib/types";
import { money } from "@/lib/types";
import { Spinner, EmptyState, StatusBadge } from "@/components/ui";

function SuccessInner() {
  const params = useSearchParams(); const cart = useCart();
  const sessionId = params.get("session_id");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    if (!sessionId) { setError("No Stripe session was provided, so there is nothing to verify."); return; }
    api<{ order: Order; paymentStatus: string }>("/api/checkout/verify", { method: "POST", auth: true, body: { sessionId } })
      .then((d) => { setOrder(d.order); cart.clear(); })
      .catch((e) => setError(e instanceof Error ? e.message : "Payment verification failed"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);
  if (error) return <div className="wrap py-16"><EmptyState title="Payment not verified yet" sub={`${error} If Stripe charged you, check My Purchases in a minute — verification is idempotent and safe to retry.`} action={<Link href="/dashboard/buyer/purchases" className="btn btn-primary">View my purchases</Link>} /></div>;
  if (!order) return <Spinner label="Verifying your payment with Stripe" />;
  return (
    <div className="wrap flex flex-col items-center py-20 text-center">
      <CheckCircle2 size={48} strokeWidth={1.5} className="text-teal" />
      <p className="mt-5 font-mono text-xs text-teal">Payment verified</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Your downloads are ready</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink2">Order <span className="font-mono">{order._id}</span> · {money(order.total)} · <StatusBadge status={order.paymentStatus} /></p>
      <ul className="card mt-8 w-full max-w-lg divide-y divide-line text-left">
        {order.items.map((i) => <li key={i.productId} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"><span className="font-medium">{i.name}</span><span className="font-mono">{money(i.price * i.quantity)}</span></li>)}
      </ul>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/buyer/downloads" className="btn btn-primary !px-6"><Download size={16} /> Go to downloads</Link>
        <Link href={`/dashboard/buyer/purchases/${order._id}`} className="btn btn-outline"><ReceiptText size={16} /> View receipt</Link>
      </div>
    </div>
  );
}
export default function PaymentSuccessPage() { return <Suspense fallback={<Spinner label="Verifying payment" />}><SuccessInner /></Suspense>; }
