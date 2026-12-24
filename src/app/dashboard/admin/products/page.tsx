"use client";
import Link from "next/link";
import Image from "next/image";
import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Search, Eye, BadgeCheck, CircleX, Archive, Trash2 } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { StatusBadge, EmptyState, Pagination, Modal, Spinner } from "@/components/ui";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { money, fmtDate } from "@/lib/types";

function AdminProductsInner() {
  const params = useSearchParams();
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [search, setSearch] = useState(""); const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState<Product | null>(null);
  const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false);
  const q = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) q.set("status", status); if (search) q.set("search", search);
  const { data, error, loading, reload } = useApi<{ products: Product[]; total: number; totalPages: number }>(`/api/admin/products?${q}`);
  const setProductStatus = async (p: Product, newStatus: string, rejectionReason?: string) => {
    setBusy(true);
    try {
      await api(`/api/admin/products/${p._id}/status`, { method: "PATCH", auth: true, body: { status: newStatus, rejectionReason } });
      toast.success(`"${p.name}" is now ${newStatus}`); setRejecting(null); setReason(""); reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Update failed"); }
    finally { setBusy(false); }
  };
  const remove = async (p: Product) => {
    if (!confirm(`Permanently delete "${p.name}"? This cannot be undone.`)) return;
    try { await api(`/api/admin/products/${p._id}`, { method: "DELETE", auth: true }); toast.success("Product deleted"); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Delete failed"); }
  };
  const submitReject = (e: FormEvent) => { e.preventDefault(); if (rejecting) setProductStatus(rejecting, "rejected", reason.trim()); };
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="flex flex-wrap gap-2">
          {["", "pending", "approved", "rejected", "archived"].map((s) => (
            <button key={s || "all"} onClick={() => { setStatus(s); setPage(1); }} className={`rounded-lg border px-3.5 py-2 text-sm capitalize ${status === s ? "border-teal bg-teal text-white" : "border-line2 hover:border-ink"}`}>{s || "All"}</button>
          ))}
        </div>
        <span className="relative ml-auto">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search products" className="field !w-60 !pl-9" aria-label="Search products" />
        </span>
      </div>
      <ApiState loading={loading} error={error} reload={reload}>
        {data && (data.products.length === 0
          ? <EmptyState title="No products match" sub="Seller submissions waiting for review appear under Pending." />
          : <>
              <div className="card overflow-x-auto"><table className="tbl min-w-[900px]">
                <thead><tr><th>Product</th><th>Seller</th><th>Price</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead>
                <tbody>{data.products.map((p) => (
                  <tr key={p._id}>
                    <td><span className="flex items-center gap-3"><span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-md bg-raised">{p.thumbnail && <Image src={p.thumbnail} alt="" fill sizes="64px" className="object-cover" />}</span>
                      <span><span className="block max-w-[260px] truncate font-medium">{p.name}</span><span className="block font-mono text-xs text-muted">{p.category} · {p.fileType ?? ""} {p.fileSize ?? ""}</span>
                      {p.status === "rejected" && p.rejectionReason && <span className="block max-w-[260px] text-xs text-red">Reason: {p.rejectionReason}</span>}</span></span></td>
                    <td className="text-ink2">{p.sellerName ?? "—"}</td>
                    <td className="font-mono">{money(p.discountPrice ?? p.price)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td className="whitespace-nowrap text-ink2">{fmtDate(p.createdAt)}</td>
                    <td><span className="flex items-center gap-3">
                      {p.status === "approved" && <Link href={`/products/${p._id}`} title="View public page" className="text-ink2 hover:text-teal"><Eye size={17} strokeWidth={1.5} /></Link>}
                      {p.status !== "approved" && <button disabled={busy} onClick={() => setProductStatus(p, "approved")} title="Approve" className="flex items-center gap-1 text-sm font-medium text-teal"><BadgeCheck size={16} /> Approve</button>}
                      {p.status !== "rejected" && <button disabled={busy} onClick={() => setRejecting(p)} title="Reject with reason" className="flex items-center gap-1 text-sm font-medium text-red"><CircleX size={16} /> Reject</button>}
                      {p.status !== "archived" && <button disabled={busy} onClick={() => setProductStatus(p, "archived")} title="Archive" className="text-ink2 hover:text-ink"><Archive size={16} strokeWidth={1.5} /></button>}
                      <button onClick={() => remove(p)} title="Delete permanently" className="text-ink2 hover:text-red"><Trash2 size={16} strokeWidth={1.5} /></button>
                    </span></td>
                  </tr>
                ))}</tbody></table></div>
              <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
            </>)}
      </ApiState>
      <Modal open={!!rejecting} title="Reject product" onClose={() => setRejecting(null)}>
        <form onSubmit={submitReject} className="space-y-4">
          <p className="text-sm text-ink2">The seller sees this reason on their product list. A reason is required.</p>
          <div><label className="lbl" htmlFor="reason">Rejection reason</label><textarea id="reason" required minLength={5} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="field" placeholder="e.g. Preview images do not match the file contents." /></div>
          <button disabled={busy} className="btn w-full bg-red text-white hover:bg-red/90">{busy ? "Rejecting…" : "Reject product"}</button>
        </form>
      </Modal>
    </>
  );
}
export default function AdminProducts() { return <Suspense fallback={<Spinner />}><AdminProductsInner /></Suspense>; }
