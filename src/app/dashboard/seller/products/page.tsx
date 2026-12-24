"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import toast from "react-hot-toast";
import { Eye, Pencil, Archive, PlusCircle } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { StatusBadge, EmptyState, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { money, fmtDate } from "@/lib/types";

const filters = ["", "approved", "pending", "rejected", "archived"];
export default function SellerProducts() {
  const [status, setStatus] = useState(""); const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ products: Product[]; total: number; totalPages: number }>(`/api/seller/products?page=${page}&limit=10${status ? `&status=${status}` : ""}`);
  const archive = async (p: Product) => {
    if (!confirm(`Archive "${p.name}"? It will leave the public catalogue.`)) return;
    try { await api(`/api/seller/products/${p._id}`, { method: "DELETE", auth: true }); toast.success("Product archived"); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Archive failed"); }
  };
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => <button key={f || "all"} onClick={() => { setStatus(f); setPage(1); }} className={`rounded-lg border px-3.5 py-2 text-sm capitalize ${status === f ? "border-teal bg-teal text-white" : "border-line2 hover:border-ink"}`}>{f || "All"}</button>)}
        </div>
        <Link href="/dashboard/seller/products/add" className="btn btn-primary ml-auto"><PlusCircle size={16} strokeWidth={1.5} /> Add product</Link>
      </div>
      <ApiState loading={loading} error={error} reload={reload}>
        {data && (data.products.length === 0
          ? <EmptyState title="No products here" sub={status ? `You have no ${status} products.` : "Submit your first product for admin review."} action={<Link href="/dashboard/seller/products/add" className="btn btn-primary">Add product</Link>} />
          : <>
              <div className="card overflow-x-auto"><table className="tbl min-w-[820px]">
                <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Sales</th><th>Rating</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
                <tbody>{data.products.map((p) => (
                  <tr key={p._id}>
                    <td><span className="flex items-center gap-3"><span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-md bg-raised">{p.thumbnail && <Image src={p.thumbnail} alt="" fill sizes="64px" className="object-cover" />}</span>
                      <span><span className="block max-w-[240px] truncate font-medium">{p.name}</span>
                      {p.status === "rejected" && p.rejectionReason && <span className="block max-w-[240px] text-xs text-red">Rejected: {p.rejectionReason}</span>}</span></span></td>
                    <td className="text-ink2">{p.category}</td>
                    <td className="font-mono">{money(p.discountPrice ?? p.price)}{p.discountPrice && <span className="ml-1.5 text-xs text-muted line-through">{money(p.price)}</span>}</td>
                    <td className="font-mono">{p.totalSales ?? 0}</td><td className="font-mono">{(p.rating ?? 0).toFixed(1)}</td>
                    <td><StatusBadge status={p.status} /></td><td className="whitespace-nowrap text-ink2">{fmtDate(p.createdAt)}</td>
                    <td><span className="flex gap-3">
                      {p.status === "approved" && <Link href={`/products/${p._id}`} title="View public page" className="text-ink2 hover:text-teal"><Eye size={17} strokeWidth={1.5} /></Link>}
                      <Link href={`/dashboard/seller/products/${p._id}/edit`} title="Edit" className="text-ink2 hover:text-teal"><Pencil size={16} strokeWidth={1.5} /></Link>
                      {p.status !== "archived" && <button onClick={() => archive(p)} title="Archive" className="text-ink2 hover:text-red"><Archive size={16} strokeWidth={1.5} /></button>}
                    </span></td>
                  </tr>
                ))}</tbody></table></div>
              <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
            </>)}
      </ApiState>
    </>
  );
}
