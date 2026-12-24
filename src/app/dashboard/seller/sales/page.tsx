"use client";
import { useState } from "react";
import { useApi, ApiState } from "@/components/dashboard";
import { EmptyState, Pagination } from "@/components/ui";
import { money, fmtDate } from "@/lib/types";

interface Sale { orderId: string; productName: string; purchaseDate: string; quantity: number; gross: number; commission: number; net: number; }
export default function SellerSales() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ sales: Sale[]; total: number; totalPages: number }>(`/api/seller/sales?page=${page}&limit=10`);
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && (data.sales.length === 0
        ? <EmptyState title="No sales yet" sub="Verified paid orders for your products will be listed here, with commission and net earnings per row." />
        : <>
            <div className="card overflow-x-auto"><table className="tbl min-w-[760px]">
              <thead><tr><th>Order ID</th><th>Product</th><th>Purchase date</th><th>Qty</th><th>Gross sale</th><th>Commission (10%)</th><th>Net earnings</th></tr></thead>
              <tbody>{data.sales.map((s, i) => (
                <tr key={`${s.orderId}-${i}`}><td className="font-mono text-xs">{s.orderId}</td><td className="max-w-[260px] truncate font-medium">{s.productName}</td>
                <td className="whitespace-nowrap text-ink2">{fmtDate(s.purchaseDate)}</td><td className="font-mono">{s.quantity}</td>
                <td className="font-mono">{money(s.gross)}</td><td className="font-mono text-ink2">-{money(s.commission)}</td><td className="font-mono font-medium text-teal-dark">{money(s.net)}</td></tr>
              ))}</tbody></table></div>
            <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
          </>)}
    </ApiState>
  );
}
