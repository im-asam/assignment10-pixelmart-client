"use client";
import Link from "next/link";
import { useApi, ApiState } from "@/components/dashboard";
import { StatCard } from "@/components/ui";
import { LineChart, BarChart, HBars, monthLabel } from "@/components/charts";
import { money } from "@/lib/types";

interface Overview {
  stats: { totalUsers: number; totalSellers: number; totalBuyers: number; totalProducts: number; pendingApprovals: number; totalOrders: number; verifiedRevenue: number };
  monthly: { month: string; revenue: number; orders: number }[];
  registrations: { month: string; users: number }[];
  categoryDistribution: { category: string; count: number }[];
}
export default function AdminOverview() {
  const { data, error, loading, reload } = useApi<Overview>("/api/admin/overview");
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && <>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total users" value={data.stats.totalUsers} note={`${data.stats.totalBuyers} buyers · ${data.stats.totalSellers} sellers`} />
          <StatCard label="Total products" value={data.stats.totalProducts} note="All statuses" />
          <StatCard label="Pending approvals" value={data.stats.pendingApprovals} note="Products + seller applications" />
          <StatCard label="Verified revenue" value={money(data.stats.verifiedRevenue)} note={`${data.stats.totalOrders} orders total`} />
        </div>
        {data.stats.pendingApprovals > 0 && (
          <p className="mt-6 rounded-xl border border-amber/40 bg-amber/5 px-5 py-4 text-sm">
            <span className="font-medium">{data.stats.pendingApprovals} item{data.stats.pendingApprovals === 1 ? "" : "s"} waiting for review.</span>{" "}
            <Link href="/dashboard/admin/products?status=pending" className="font-medium text-teal hover:underline">Review products</Link> ·{" "}
            <Link href="/dashboard/admin/sellers" className="font-medium text-teal hover:underline">Review seller applications</Link>
          </p>
        )}
        <section className="card mt-8 p-6">
          <h2 className="mb-4 font-display text-xl font-medium">Monthly revenue</h2>
          <LineChart label="Monthly verified revenue" format={(n) => money(n)} data={(data.monthly ?? []).map((m) => ({ label: monthLabel(m.month), value: m.revenue }))} />
          <p className="mt-2 font-mono text-xs text-muted">Verified Stripe payments only — pending and failed orders never count.</p>
        </section>
        <div className="mt-8 grid gap-8 xl:grid-cols-2">
          <section className="card p-6">
            <h2 className="mb-4 font-display text-xl font-medium">User registrations</h2>
            <BarChart label="Monthly user registrations" data={(data.registrations ?? []).map((r) => ({ label: monthLabel(r.month), value: r.users }))} />
          </section>
          <section className="card p-6">
            <h2 className="mb-5 font-display text-xl font-medium">Products by category</h2>
            <HBars data={(data.categoryDistribution ?? []).map((c) => ({ label: c.category, value: c.count }))} />
          </section>
        </div>
      </>}
    </ApiState>
  );
}
