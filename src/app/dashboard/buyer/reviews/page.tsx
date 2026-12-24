"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Pencil, Trash2, Star } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { Stars, EmptyState, Modal } from "@/components/ui";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";
import { fmtDate } from "@/lib/types";

export default function BuyerReviews() {
  const { data, error, loading, reload } = useApi<{ reviews: Review[] }>("/api/buyer/reviews");
  const [editing, setEditing] = useState<Review | null>(null);
  const [rating, setRating] = useState(5); const [comment, setComment] = useState(""); const [busy, setBusy] = useState(false);
  const save = async (e: FormEvent) => {
    e.preventDefault(); if (!editing) return; setBusy(true);
    try { await api(`/api/reviews/${editing._id}`, { method: "PATCH", auth: true, body: { rating, comment } }); toast.success("Review updated"); setEditing(null); reload(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Update failed"); }
    finally { setBusy(false); }
  };
  const remove = async (r: Review) => {
    if (!confirm(`Delete your review of "${r.productName ?? "this product"}"?`)) return;
    try { await api(`/api/reviews/${r._id}`, { method: "DELETE", auth: true }); toast.success("Review deleted"); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Delete failed"); }
  };
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && (data.reviews.length === 0
        ? <EmptyState title="No reviews yet" sub="Review a product from its page after a verified purchase — one review per product." action={<Link href="/dashboard/buyer/purchases" className="btn btn-primary">See my purchases</Link>} />
        : <div className="grid gap-6 md:grid-cols-2">
            {data.reviews.map((r) => (
              <article key={r._id} className="card flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/products/${r.productId}`} className="font-display text-lg font-medium leading-snug hover:text-teal-dark">{r.productName ?? "Product"}</Link>
                  <Stars value={r.rating} />
                </div>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink2">“{r.comment}”</p>
                <div className="mt-5 flex items-center gap-4 border-t border-line pt-4 text-sm">
                  <span className="font-mono text-xs text-muted">{fmtDate(r.createdAt)}</span>
                  <span className="ml-auto flex gap-4">
                    <button onClick={() => { setEditing(r); setRating(r.rating); setComment(r.comment); }} className="flex items-center gap-1.5 font-medium text-teal"><Pencil size={14} /> Edit</button>
                    <button onClick={() => remove(r)} className="flex items-center gap-1.5 font-medium text-red"><Trash2 size={14} /> Delete</button>
                  </span>
                </div>
              </article>
            ))}
          </div>)}
      <Modal open={!!editing} title="Edit review" onClose={() => setEditing(null)}>
        <form onSubmit={save} className="space-y-4">
          <div><span className="lbl">Rating</span><div className="flex gap-1">{[1,2,3,4,5].map((n) => <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}><Star size={24} strokeWidth={1.5} className={n <= rating ? "fill-amber-500 text-amber-500" : "text-line2"} /></button>)}</div></div>
          <div><label className="lbl" htmlFor="comment">Comment</label><textarea id="comment" required minLength={3} rows={4} value={comment} onChange={(e) => setComment(e.target.value)} className="field" /></div>
          <button disabled={busy} className="btn btn-primary w-full">{busy ? "Saving…" : "Save changes"}</button>
        </form>
      </Modal>
    </ApiState>
  );
}
