"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { apiSafe } from "@/lib/api";
import type { Product, Category } from "@/lib/types";
import { ProductCard, EmptyState, Pagination, Spinner } from "@/components/ui";

const fileTypes = ["ZIP", "Figma", "PSD", "AI", "PDF", "PNG", "SVG", "PPTX", "DOCX", "MP4"];
function ExploreInner() {
  const params = useSearchParams(); const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0); const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [keyword, setKeyword] = useState(params.get("keyword") ?? "");
  const page = Number(params.get("page") ?? 1);

  const setParam = useCallback((updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(updates).forEach(([k, v]) => v ? next.set(k, v) : next.delete(k));
    if (!("page" in updates)) next.delete("page");
    router.push(`/explore${next.toString() ? `?${next}` : ""}`, { scroll: false });
  }, [params, router]);

  useEffect(() => { setKeyword(params.get("keyword") ?? ""); }, [params]);
  useEffect(() => { apiSafe<{ categories: Category[] }>("/api/categories", { categories: [] }).then((d) => setCategories(d.categories ?? [])); }, []);
  useEffect(() => {
    setLoading(true); setError("");
    const q = new URLSearchParams();
    ["keyword", "category", "minPrice", "maxPrice", "minRating", "fileType", "sort"].forEach((k) => { const v = params.get(k); if (v) q.set(k, v); });
    q.set("page", String(page)); q.set("limit", "9");
    apiSafe<{ products: Product[]; total: number; totalPages: number } | null>(`/api/products?${q}`, null)
      .then((d) => { if (!d) { setError("The catalogue could not be loaded. The server may be starting up — try again in a moment."); setProducts([]); } else { setProducts(d.products ?? []); setTotal(d.total ?? 0); setTotalPages(d.totalPages ?? 1); } })
      .finally(() => setLoading(false));
  }, [params, page]);

  const active = ["keyword", "category", "minPrice", "maxPrice", "minRating", "fileType"].filter((k) => params.get(k));
  return (
    <div className="wrap py-12">
      <p className="font-mono text-xs text-teal">Catalogue</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight md:text-5xl">Explore products</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink2">Every approved asset on the shelf. Search, filter and sort — the URL keeps your view shareable.</p>

      <form onSubmit={(e) => { e.preventDefault(); setParam({ keyword: keyword.trim() || null }); }} className="mt-8 flex max-w-xl overflow-hidden rounded-xl border border-line2 bg-card focus-within:border-teal">
        <span className="flex items-center pl-4 text-muted"><Search size={18} strokeWidth={1.5} /></span>
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search by name, description or tag" className="w-full bg-transparent px-3 py-3 text-sm !shadow-none" style={{ border: "none" }} aria-label="Search products" />
        <button className="btn btn-primary m-1 !px-5 !py-2">Search</button>
      </form>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-7">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-medium"><SlidersHorizontal size={15} strokeWidth={1.5} /> Category</h3>
            <ul className="mt-3 space-y-1">
              <li><button onClick={() => setParam({ category: null })} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${!params.get("category") ? "bg-teal-soft font-medium text-teal-dark" : "text-ink2 hover:bg-raised"}`}>All categories</button></li>
              {categories.map((c) => (
                <li key={c.slug}><button onClick={() => setParam({ category: c.name })} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${params.get("category") === c.name ? "bg-teal-soft font-medium text-teal-dark" : "text-ink2 hover:bg-raised"}`}>{c.name}<span className="font-mono text-xs text-muted">{c.productCount ?? ""}</span></button></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium">Price range (USD)</h3>
            <div className="mt-3 flex items-center gap-2">
              <input type="number" min="0" placeholder="Min" defaultValue={params.get("minPrice") ?? ""} key={`min-${params.get("minPrice")}`} onBlur={(e) => setParam({ minPrice: e.target.value || null })} className="field !py-2" aria-label="Minimum price" />
              <span className="text-muted">–</span>
              <input type="number" min="0" placeholder="Max" defaultValue={params.get("maxPrice") ?? ""} key={`max-${params.get("maxPrice")}`} onBlur={(e) => setParam({ maxPrice: e.target.value || null })} className="field !py-2" aria-label="Maximum price" />
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium">Minimum rating</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {[0, 3, 4, 4.5].map((r) => (
                <button key={r} onClick={() => setParam({ minRating: r ? String(r) : null })} className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${Number(params.get("minRating") ?? 0) === r ? "border-teal bg-teal text-white" : "border-line2 hover:border-ink"}`}>{r === 0 ? "Any" : `${r}+`}</button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium">File type</h3>
            <select value={params.get("fileType") ?? ""} onChange={(e) => setParam({ fileType: e.target.value || null })} className="field mt-3 !py-2.5" aria-label="File type">
              <option value="">All file types</option>
              {fileTypes.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          {active.length > 0 && <button onClick={() => router.push("/explore")} className="flex items-center gap-1.5 text-sm font-medium text-red"><X size={15} /> Clear all filters</button>}
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <p className="font-mono text-sm text-ink2">{loading ? "Loading…" : `${total} product${total === 1 ? "" : "s"} found`}</p>
            <label className="flex items-center gap-2 text-sm text-ink2">Sort
              <select value={params.get("sort") ?? "recent"} onChange={(e) => setParam({ sort: e.target.value })} className="field !w-auto !py-2" aria-label="Sort products">
                <option value="recent">Recently added</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="best-selling">Best selling</option>
              </select>
            </label>
          </div>
          {loading ? <Spinner label="Loading products" />
            : error ? <EmptyState title="Catalogue unavailable" sub={error} action={<button onClick={() => router.refresh()} className="btn btn-primary">Try again</button>} />
            : products.length === 0 ? <EmptyState title="No products match" sub="Try a shorter keyword or clear a filter or two." action={<button onClick={() => router.push("/explore")} className="btn btn-outline">Clear filters</button>} />
            : <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
                <Pagination page={page} totalPages={totalPages} onPage={(p) => setParam({ page: String(p) })} />
              </>}
        </div>
      </div>
    </div>
  );
}
export default function ExplorePage() { return <Suspense fallback={<Spinner label="Loading catalogue" />}><ExploreInner /></Suspense>; }
