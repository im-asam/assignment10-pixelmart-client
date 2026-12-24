"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { Stars, EmptyState, Pagination, Avatar, Modal, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";
import { fmtDate } from "@/lib/types";

export default function AdminReviews() {
  const [page, setPage] = useState(1);
  const [removing, setRemoving] = useState<Review | null>(null);
  const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false);
  const { data, error, loading, reload } = useApi<{ reviews: Review[]; total: number; totalPages: number }>(`/api/admin/reviews?page=${page}&limit=10`);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (!removing) return; setBusy(true);
    try {
      await api(`/api/admin/reviews/${removing._id}`, { method: "DELETE", auth: true, body: { reason: reason.trim() } });
      toast.success("Review removed"); setRemoving(null); setReason(""); reload();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Remove failed"); }
    finally { setBusy(false); }
  };
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && (data.reviews.length === 0
        ? <EmptyState title="No reviews yet" sub="Verified buyer reviews will appear here for moderation." />
        : <>
            <div className="card overflow-x-auto"><table className="tbl min-w-[860px]">
              <thead><tr><th>Reviewer</th><th>Product</th><th>Rating</th><th>Comment</th><th>Date</th><th>Status</th><th></th></tr></thead>
              <tbody>{data.reviews.map((r) => (
                <tr key={r._id}>
                  <td><span className="flex items-center gap-2.5"><Avatar name={r.buyerName} image={r.buyerImage} size={30} /><span className="font-medium">{r.buyerName ?? "Buyer"}</span></span></td>
                  <td className="max-w-[200px]"><Link href={`/products/${r.productId}`} className="line-clamp-2 font-medium text-teal hover:underline">{r.productName ?? "Product"}</Link></td>
                  <td><Stars value={r.rating} /></td>
                  <td className="max-w-[320px]"><span className="line-clamp-2 text-ink2">{r.comment}</span></td>
                  <td className="whitespace-nowrap text-ink2">{fmtDate(r.createdAt)}</td>
                  <td><StatusBadge status={r.status ?? "visible"} /></td>
                  <td>{r.status !== "removed" && <button onClick={() => setRemoving(r)} className="flex items-center gap-1.5 text-sm font-medium text-red"><Trash2 size={15} /> Remove</button>}</td>
                </tr>
              ))}</tbody></table></div>
            <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
          </>)}
      <Modal open={!!removing} title="Remove review" onClose={() => setRemoving(null)}>
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-ink2">A moderation reason is required and recorded with the removal.</p>
          <div><label className="lbl" htmlFor="reason">Moderation reason</label><textarea id="reason" required minLength={5} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="field" placeholder="e.g. Abusive language toward the seller." /></div>
          <button disabled={busy} className="btn w-full bg-red text-white hover:bg-red/90">{busy ? "Removing…" : "Remove review"}</button>
        </form>
      </Modal>
    </ApiState>
  );
}
