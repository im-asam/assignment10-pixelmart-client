"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi, ApiState } from "@/components/dashboard";
import { StatusBadge, EmptyState, Pagination } from "@/components/ui";
import type { Order } from "@/lib/types";
import { money, fmtDate } from "@/lib/types";

export default function BuyerPurchases() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ orders: Order[]; total: number; totalPages: number }>(`/api/buyer/purchases?page=${page}&limit=10`);
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && (data.orders.length === 0
        ? <EmptyState title="No purchases yet" sub="Orders you complete will appear here with receipts and download access." action={<Link href="/explore" className="btn btn-primary">Explore products</Link>} />
        : <>
            <div className="card overflow-x-auto"><table className="tbl min-w-[760px]">
              <thead><tr><th>Order ID</th><th>Purchase date</th><th>Purchased products</th><th>Total</th><th>Payment</th><th>Order</th><th></th></tr></thead>
              <tbody>{data.orders.map((o) => (
                <tr key={o._id}>
                  <td className="font-mono text-xs">{o._id}</td><td className="whitespace-nowrap text-ink2">{fmtDate(o.createdAt)}</td>
                  <td className="max-w-[260px]"><span className="line-clamp-2">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</span></td>
                  <td className="font-mono">{money(o.total)}</td><td><StatusBadge status={o.paymentStatus} /></td><td><StatusBadge status={o.orderStatus} /></td>
                  <td><Link href={`/dashboard/buyer/purchases/${o._id}`} className="text-sm font-medium text-teal hover:underline">Details</Link></td>
                </tr>
              ))}</tbody></table></div>
            <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
          </>)}
    </ApiState>
  );
}
