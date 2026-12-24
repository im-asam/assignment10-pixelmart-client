"use client";
import { useApi, ApiState } from "@/components/dashboard";
import { StatCard, EmptyState } from "@/components/ui";
import { money, fmtDate } from "@/lib/types";

interface Earnings { summary: { gross: number; commission: number; net: number; totalSales: number }; history: { orderId: string; date: string; productName: string; gross: number; commission: number; net: number }[]; }
export default function SellerEarnings() {
  const { data, error, loading, reload } = useApi<Earnings>("/api/seller/earnings");
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && <>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Gross sales" value={money(data.summary.gross)} note={`${data.summary.totalSales} verified sales`} />
          <StatCard label="Platform commission" value={money(data.summary.commission)} note="Flat 10% of each sale" />
          <StatCard label="Estimated net earnings" value={money(data.summary.net)} note="Your 90% share" />
          <StatCard label="Payouts" value="Manual" note="Calculated here; bank payout arranged by admin" />
        </div>
        <section className="card mt-8 overflow-hidden">
          <div className="border-b border-line px-6 py-4"><h2 className="font-display text-xl font-medium">Earnings history</h2></div>
          {data.history.length === 0
            ? <div className="p-6"><EmptyState title="No earnings yet" sub="Each verified sale adds a row here with its commission split." /></div>
            : <div className="overflow-x-auto"><table className="tbl min-w-[720px]">
                <thead><tr><th>Date</th><th>Product</th><th>Order</th><th>Gross</th><th>Commission</th><th>Net</th></tr></thead>
                <tbody>{data.history.map((h, i) => (
                  <tr key={`${h.orderId}-${i}`}><td className="whitespace-nowrap text-ink2">{fmtDate(h.date)}</td><td className="max-w-[280px] truncate font-medium">{h.productName}</td>
                  <td className="font-mono text-xs">{h.orderId.slice(-8)}</td><td className="font-mono">{money(h.gross)}</td>
                  <td className="font-mono text-ink2">-{money(h.commission)}</td><td className="font-mono font-medium text-teal-dark">{money(h.net)}</td></tr>
                ))}</tbody></table></div>}
        </section>
      </>}
    </ApiState>
  );
}
