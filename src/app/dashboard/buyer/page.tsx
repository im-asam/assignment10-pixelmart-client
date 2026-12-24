"use client";
import Link from "next/link";
import { useApi, ApiState } from "@/components/dashboard";
import { StatCard, StatusBadge, EmptyState } from "@/components/ui";
import type { Order } from "@/lib/types";
import { money, fmtDate } from "@/lib/types";

interface Overview { stats: { totalPurchases: number; totalSpent: number; downloadableCount: number; totalReviews: number }; recentPurchases: Order[]; recentDownloads: { productId: string; productName?: string; name?: string; at?: string }[]; }
export default function BuyerOverview() {
  const { data, error, loading, reload } = useApi<Overview>("/api/buyer/overview");
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && <>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total purchases" value={data.stats.totalPurchases} note="Completed orders" />
          <StatCard label="Total spent" value={money(data.stats.totalSpent)} note="Verified payments only" />
          <StatCard label="Downloadable products" value={data.stats.downloadableCount} note="Ready in your library" />
          <StatCard label="Reviews written" value={data.stats.totalReviews} note="Verified purchases" />
        </div>
        <div className="mt-8 grid gap-8 xl:grid-cols-[1.5fr_1fr]">
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-6 py-4"><h2 className="font-display text-xl font-medium">Recent purchases</h2><Link href="/dashboard/buyer/purchases" className="text-sm font-medium text-teal">View all</Link></div>
            {data.recentPurchases?.length ? (
              <div className="overflow-x-auto"><table className="tbl"><thead><tr><th>Order</th><th>Products</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>{data.recentPurchases.map((o) => (
                <tr key={o._id}><td><Link href={`/dashboard/buyer/purchases/${o._id}`} className="font-mono text-xs text-teal hover:underline">{o._id.slice(-8)}</Link></td>
                <td className="max-w-[240px] truncate">{o.items.map((i) => i.name).join(", ")}</td><td className="whitespace-nowrap text-ink2">{fmtDate(o.createdAt)}</td>
                <td className="font-mono">{money(o.total)}</td><td><StatusBadge status={o.paymentStatus} /></td></tr>
              ))}</tbody></table></div>
            ) : <div className="p-6"><EmptyState title="No purchases yet" sub="Your first download is one checkout away." action={<Link href="/explore" className="btn btn-primary">Explore products</Link>} /></div>}
          </section>
          <section className="card h-fit overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-6 py-4"><h2 className="font-display text-xl font-medium">Recent downloads</h2><Link href="/dashboard/buyer/downloads" className="text-sm font-medium text-teal">Library</Link></div>
            {data.recentDownloads?.length ? (
              <ul className="divide-y divide-line">{data.recentDownloads.map((d, i) => (
                <li key={i} className="px-6 py-3.5"><Link href={`/products/${d.productId}`} className="text-sm font-medium hover:text-teal-dark">{d.productName ?? d.name ?? "Product"}</Link><p className="font-mono text-xs text-muted">{fmtDate(d.at)}</p></li>
              ))}</ul>
            ) : <p className="px-6 py-8 text-sm text-ink2">Downloads you open will be listed here.</p>}
          </section>
        </div>
      </>}
    </ApiState>
  );
}
