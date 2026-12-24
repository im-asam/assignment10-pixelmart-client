"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApi, ApiState } from "@/components/dashboard";
import { Stars, EmptyState, Avatar } from "@/components/ui";
import type { Product, Review } from "@/lib/types";
import { fmtDate } from "@/lib/types";

export default function SellerReviews() {
  const [productId, setProductId] = useState(""); const [rating, setRating] = useState("");
  const [mine, setMine] = useState<Product[]>([]);
  const products = useApi<{ products: Product[] }>("/api/seller/products?limit=50");
  useEffect(() => { if (products.data) setMine(products.data.products); }, [products.data]);
  const q = new URLSearchParams(); if (productId) q.set("productId", productId); if (rating) q.set("rating", rating);
  const { data, error, loading, reload } = useApi<{ reviews: Review[] }>(`/api/seller/reviews${q.toString() ? `?${q}` : ""}`);
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <select value={productId} onChange={(e) => setProductId(e.target.value)} className="field !w-auto min-w-[220px]" aria-label="Filter by product">
          <option value="">All my products</option>
          {mine.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <select value={rating} onChange={(e) => setRating(e.target.value)} className="field !w-auto" aria-label="Filter by rating">
          <option value="">Any rating</option>{[5,4,3,2,1].map((r) => <option key={r} value={r}>{r} stars</option>)}
        </select>
        <p className="ml-auto self-center text-sm text-muted">Sellers can read reviews but cannot edit or delete them.</p>
      </div>
      <ApiState loading={loading} error={error} reload={reload}>
        {data && (data.reviews.length === 0
          ? <EmptyState title="No reviews match" sub="Reviews from verified buyers of your products will appear here." />
          : <div className="grid gap-6 md:grid-cols-2">{data.reviews.map((r) => (
              <article key={r._id} className="card p-6">
                <div className="flex items-center gap-3">
                  <Avatar name={r.buyerName} image={r.buyerImage} size={38} />
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{r.buyerName ?? "Verified buyer"}</p><p className="font-mono text-xs text-muted">{fmtDate(r.createdAt)}</p></div>
                  <span className="ml-auto"><Stars value={r.rating} /></span>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-ink2">“{r.comment}”</p>
                <Link href={`/products/${r.productId}`} className="mt-4 block truncate border-t border-line pt-3 text-sm font-medium text-teal hover:underline">{r.productName ?? "View product"}</Link>
              </article>
            ))}</div>)}
      </ApiState>
    </>
  );
}
