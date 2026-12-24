"use client";
import { useState } from "react";
import { Search, Eye } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { StatusBadge, EmptyState, Pagination, Modal } from "@/components/ui";
import type { Payment } from "@/lib/types";
import { money, fmtDate } from "@/lib/types";

export default function AdminPayments() {
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Payment | null>(null);
  const q = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) q.set("search", search); if (status) q.set("status", status);
  const { data, error, loading, reload } = useApi<{ payments: Payment[]; total: number; totalPages: number }>(`/api/admin/payments?${q}`);
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <span className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search transaction ID" className="field !w-72 !pl-9" aria-label="Search payments" />
        </span>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="field !w-auto" aria-label="Filter by status">
          <option value="">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="cancelled">Cancelled</option>
        </select>
      </div>
      <ApiState loading={loading} error={error} reload={reload}>
        {data && (data.payments.length === 0
          ? <EmptyState title="No payments match" sub="Verified Stripe payments will be recorded here for auditing." />
          : <>
              <div className="card overflow-x-auto"><table className="tbl min-w-[900px]">
                <thead><tr><th>Transaction ID</th><th>Order ID</th><th>Buyer</th><th>Gateway</th><th>Amount</th><th>Status</th><th>Validation date</th><th></th></tr></thead>
                <tbody>{data.payments.map((p) => (
                  <tr key={p._id}>
                    <td className="max-w-[200px] truncate font-mono text-xs">{p.transactionId ?? "—"}</td>
                    <td className="font-mono text-xs">{p.orderId?.slice(-10)}</td>
                    <td className="text-ink2">{p.buyerEmail ?? "—"}</td>
                    <td className="capitalize">{p.gateway ?? "Stripe"}</td>
                    <td className="font-mono">{money(p.amount)} {p.currency?.toUpperCase()}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td className="whitespace-nowrap text-ink2">{fmtDate(p.validatedAt ?? p.createdAt)}</td>
                    <td><button onClick={() => setDetail(p)} title="Validation details" className="text-ink2 hover:text-teal"><Eye size={17} strokeWidth={1.5} /></button></td>
                  </tr>
                ))}</tbody></table></div>
              <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
            </>)}
      </ApiState>
      <Modal open={!!detail} title="Payment validation" onClose={() => setDetail(null)}>
        {detail && <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-ink2">Verified by server</dt><dd>{detail.validation?.verified ? "Yes" : "No"}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink2">Method</dt><dd>{detail.validation?.method ?? "—"}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink2">Stripe session</dt><dd className="break-all text-right font-mono text-xs">{detail.validation?.sessionId ?? "—"}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink2">Payment intent</dt><dd className="break-all text-right font-mono text-xs">{detail.validation?.paymentIntentId ?? "—"}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink2">Amount</dt><dd className="font-mono">{money(detail.amount)} {detail.currency?.toUpperCase()}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-ink2">Status</dt><dd><StatusBadge status={detail.status} /></dd></div>
          <p className="border-t border-line pt-3 text-xs leading-relaxed text-muted">Card details are held by Stripe only and are never stored or shown on PixelMart.</p>
        </dl>}
      </Modal>
    </>
  );
}
