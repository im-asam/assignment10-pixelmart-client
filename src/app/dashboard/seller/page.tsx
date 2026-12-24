"use client";
import Link from "next/link";
import { useApi, ApiState } from "@/components/dashboard";
import { StatCard, EmptyState, StatusBadge } from "@/components/ui";
import { BarChart, monthLabel } from "@/components/charts";
import type { Product } from "@/lib/types";
import { money } from "@/lib/types";

interface Overview {
  stats: { totalProducts: number; approved: number; pending: number; rejected: number; archived?: number; totalSales: number; estimatedEarnings: number; averageRating: number };
  monthly: { month: string; sales: number; earnings: number }[];
  bestSelling: Product[];
}
export default function SellerOverview() {
  const { data, error, loading, reload } = useApi<Overview>("/api/seller/overview");
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && <>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total products" value={data.stats.totalProducts} note={`${data.stats.approved} approved · ${data.stats.pending} pending · ${data.stats.rejected} rejected`} />
          <StatCard label="Total sales" value={data.stats.totalSales} note="Verified paid orders" />
          <StatCard label="Estimated earnings" value={money(data.stats.estimatedEarnings)} note="After 10% platform commission" />
          <StatCard label="Average rating" value={`${(data.stats.averageRating ?? 0).toFixed(1)} / 5`} note="Across your products" />
        </div>
        <div className="mt-8 grid gap-8 xl:grid-cols-[1.6fr_1fr]">
          <section className="card p-6">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-medium">Monthly earnings</h2><Link href="/dashboard/seller/earnings" className="text-sm font-medium text-teal">Earnings detail</Link></div>
            <BarChart label="Monthly earnings" format={(n) => money(n)} data={(data.monthly ?? []).map((m) => ({ label: monthLabel(m.month), value: m.earnings }))} />
            <p className="mt-2 font-mono text-xs text-muted">Net earnings per month, from verified paid orders.</p>
          </section>
          <section className="card h-fit overflow-hidden">
            <div className="border-b border-line px-6 py-4"><h2 className="font-display text-xl font-medium">Best sellers</h2></div>
            {data.bestSelling?.length ? (
              <ul className="divide-y divide-line">{data.bestSelling.map((p) => (
                <li key={p._id} className="flex items-center gap-3 px-6 py-3.5">
                  <span className="min-w-0 flex-1"><Link href={`/products/${p._id}`} className="block truncate text-sm font-medium hover:text-teal-dark">{p.name}</Link><span className="font-mono text-xs text-muted">{p.totalSales ?? 0} sales · {(p.rating ?? 0).toFixed(1)} rating</span></span>
                  <StatusBadge status={p.status} />
                </li>
              ))}</ul>
            ) : <div className="p-6"><EmptyState title="No sales yet" sub="Publish a product and it will start appearing here." action={<Link href="/dashboard/seller/products/add" className="btn btn-primary">Add product</Link>} /></div>}
          </section>
        </div>
      </>}
    </ApiState>
  );
}
