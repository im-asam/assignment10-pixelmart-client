"use client";
import { useState } from "react";
import { Search, Eye } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { StatusBadge, EmptyState, Pagination, Modal } from "@/components/ui";
import { api } from "@/lib/api";
import type { Order, Payment } from "@/lib/types";
import { money, fmtDate } from "@/lib/types";
import toast from "react-hot-toast";

export default function AdminOrders() {
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<{ order: Order; payment: Payment | null } | null>(null);
  const q = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) q.set("search", search); if (status) q.set("status", status);
  const { data, error, loading, reload } = useApi<{ orders: Order[]; total: number; totalPages: number }>(`/api/admin/orders?${q}`);
  const view = async (o: Order) => {
    try { setDetail(await api(`/api/admin/orders/${o._id}`, { auth: true })); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not load order"); }
  };
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <span className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search order ID or buyer email" className="field !w-72 !pl-9" aria-label="Search orders" />
        </span>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="field !w-auto" aria-label="Filter by status">
          <option value="">All statuses</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="completed">Completed</option><option value="failed">Failed</option><option value="cancelled">Cancelled</option>
        </select>
        <p className="ml-auto self-center text-sm text-muted">Orders become paid only through verified Stripe payment — never by hand.</p>
      </div>
      <ApiState loading={loading} error={error} reload={reload}>
        {data && (data.orders.length === 0
          ? <EmptyState title="No orders match" sub="Completed checkouts will appear here." />
          : <>
              <div className="card overflow-x-auto"><table className="tbl min-w-[860px]">
                <thead><tr><th>Order ID</th><th>Buyer</th><th>Products</th><th>Total</th><th>Payment</th><th>Order</th><th>Date</th><th></th></tr></thead>
                <tbody>{data.orders.map((o) => (
                  <tr key={o._id}>
                    <td className="font-mono text-xs">{o._id.slice(-10)}</td>
                    <td><span className="block font-medium">{o.buyerName ?? "—"}</span><span className="block text-xs text-muted">{o.buyerEmail}</span></td>
                    <td className="max-w-[240px]"><span className="line-clamp-2">{o.items.map((i) => i.name).join(", ")}</span></td>
                    <td className="font-mono">{money(o.total)}</td><td><StatusBadge status={o.paymentStatus} /></td><td><StatusBadge status={o.orderStatus} /></td>
                    <td className="whitespace-nowrap text-ink2">{fmtDate(o.createdAt)}</td>
                    <td><button onClick={() => view(o)} title="View order details" className="text-ink2 hover:text-teal"><Eye size={17} strokeWidth={1.5} /></button></td>
                  </tr>
                ))}</tbody></table></div>
              <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
            </>)}
      </ApiState>
      <Modal open={!!detail} title="Order details" onClose={() => setDetail(null)}>
        {detail && <div className="space-y-4 text-sm">
          <p className="font-mono text-xs text-muted">{detail.order._id}</p>
          <ul className="divide-y divide-line">
            {detail.order.items.map((i) => <li key={i.productId} className="flex justify-between gap-3 py-2.5"><span>{i.name} <span className="font-mono text-xs text-muted">×{i.quantity}</span></span><span className="font-mono">{money(i.price * i.quantity)}</span></li>)}
          </ul>
          <dl className="space-y-2 border-t border-line pt-4">
            <div className="flex justify-between"><dt className="text-ink2">Buyer</dt><dd>{detail.order.buyerName} · {detail.order.buyerEmail}</dd></div>
            <div className="flex justify-between"><dt className="text-ink2">Subtotal / discount</dt><dd className="font-mono">{money(detail.order.subtotal)} / -{money(detail.order.discount)}</dd></div>
            <div className="flex justify-between font-medium"><dt>Total</dt><dd className="font-mono">{money(detail.order.total)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink2">Payment</dt><dd><StatusBadge status={detail.order.paymentStatus} /></dd></div>
            {detail.payment && <div className="flex justify-between gap-3"><dt className="text-ink2">Transaction</dt><dd className="break-all text-right font-mono text-xs">{detail.payment.transactionId ?? "—"}</dd></div>}
          </dl>
        </div>}
      </Modal>
    </>
  );
}
