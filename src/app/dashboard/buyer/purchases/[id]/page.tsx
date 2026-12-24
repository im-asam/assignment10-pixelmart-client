"use client";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Download } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { StatusBadge } from "@/components/ui";
import type { Order, Payment } from "@/lib/types";
import { money, fmtDate } from "@/lib/types";

export default function PurchaseDetails() {
  const { id } = useParams<{ id: string }>();
  const { data, error, loading, reload } = useApi<{ order: Order; payment: Payment | null }>(`/api/buyer/purchases/${id}`);
  const o = data?.order; const p = data?.payment;
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {o && (
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <section className="card overflow-hidden">
            <div className="border-b border-line px-6 py-4"><h2 className="font-display text-xl font-medium">Order <span className="font-mono text-base">{o._id}</span></h2><p className="mt-1 text-sm text-ink2">{fmtDate(o.createdAt)} · {o.buyerEmail}</p></div>
            <ul className="divide-y divide-line">
              {o.items.map((i) => (
                <li key={i.productId} className="flex items-center gap-4 px-6 py-4">
                  <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-raised">{i.thumbnail && <Image src={i.thumbnail} alt={i.name} fill sizes="80px" className="object-cover" />}</span>
                  <span className="flex-1"><Link href={`/products/${i.productId}`} className="font-medium hover:text-teal-dark">{i.name}</Link><span className="block font-mono text-xs text-muted">Qty {i.quantity}{i.sellerName ? ` · ${i.sellerName}` : ""}</span></span>
                  <span className="font-mono">{money(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2.5 border-t border-line px-6 py-5 text-sm">
              <div className="flex justify-between"><dt className="text-ink2">Subtotal</dt><dd className="font-mono">{money(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink2">Discount</dt><dd className="font-mono text-teal">-{money(o.discount)}</dd></div>
              <div className="flex justify-between text-base font-medium"><dt>Total paid</dt><dd className="font-mono">{money(o.total)}</dd></div>
            </dl>
          </section>
          <aside className="space-y-6">
            <section className="card p-6">
              <h3 className="font-display text-lg font-medium">Status</h3>
              <div className="mt-4 flex gap-2"><StatusBadge status={o.paymentStatus} /><StatusBadge status={o.orderStatus} /></div>
              {o.paymentStatus === "paid" && <Link href="/dashboard/buyer/downloads" className="btn btn-primary mt-5 w-full"><Download size={16} /> Open downloads</Link>}
            </section>
            <section className="card p-6">
              <h3 className="font-display text-lg font-medium">Transaction</h3>
              {p ? <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-ink2">Gateway</dt><dd className="capitalize">{p.gateway ?? "Stripe"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-ink2">Transaction ID</dt><dd className="break-all text-right font-mono text-xs">{p.transactionId ?? "—"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-ink2">Amount</dt><dd className="font-mono">{money(p.amount)} {p.currency?.toUpperCase()}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-ink2">Validated</dt><dd>{fmtDate(p.validatedAt ?? p.createdAt)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-ink2">Status</dt><dd><StatusBadge status={p.status} /></dd></div>
              </dl> : <p className="mt-3 text-sm text-ink2">No verified payment record for this order yet.</p>}
            </section>
          </aside>
        </div>
      )}
    </ApiState>
  );
}
