"use client";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ShoppingCart, Zap, Heart, ShieldCheck, Download, FileArchive, CalendarClock, Pencil, Trash2, Star } from "lucide-react";
import { api, apiSafe } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/components/cart";
import type { Product, Review } from "@/lib/types";
import { money, fmtDate, effectivePrice } from "@/lib/types";
import { Stars, ProductCard, EmptyState, Spinner, Avatar, SectionHead } from "@/components/ui";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter(); const cart = useCart();
  const { data: session } = useSession();
  const user = session?.user as { id?: string; role?: string } | undefined;
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [img, setImg] = useState(0);
  const [rating, setRating] = useState(5); const [comment, setComment] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const loadReviews = useCallback(async () => {
    const d = await apiSafe<{ reviews: Review[] }>(`/api/products/${id}/reviews`, { reviews: [] });
    setReviews(d.reviews ?? []);
  }, [id]);

  useEffect(() => {
    (async () => {
      const d = await apiSafe<{ product: Product } | null>(`/api/products/${id}`, null);
      setProduct(d?.product ?? null); setLoading(false);
      if (d?.product) {
        const rel = await apiSafe<{ products: Product[] }>(`/api/products?category=${encodeURIComponent(d.product.category)}&limit=9`, { products: [] });
        setRelated((rel.products ?? []).filter((p) => p._id !== id).slice(0, 4));
      }
      loadReviews();
    })();
  }, [id, loadReviews]);

  if (loading) return <Spinner label="Loading product" />;
  if (!product) return <div className="wrap py-16"><EmptyState title="Product not found" sub="It may have been removed, or it is still waiting for review." action={<Link href="/explore" className="btn btn-primary">Back to catalogue</Link>} /></div>;

  const gallery = [product.thumbnail, ...(product.previewImages ?? [])].filter(Boolean);
  const sale = product.discountPrice && product.discountPrice < product.price;
  const myReview = reviews.find((r) => user?.id && r.buyerId === user.id);
  const requireBuyer = () => {
    if (!user) { router.push(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`); return false; }
    if (user.role !== "buyer") { toast.error("Only buyer accounts can purchase products."); return false; }
    return true;
  };
  const buyNow = () => { if (!requireBuyer()) return; cart.add(product); router.push("/checkout"); };
  const addToCart = () => { if (!requireBuyer()) return; if (cart.has(product._id)) { toast("Already in your cart"); router.push("/cart"); return; } cart.add(product); toast.success("Added to cart"); };
  const toggleWishlist = async () => {
    if (!requireBuyer()) return;
    try {
      if (wishlisted) { await api(`/api/me/wishlist/${id}`, { method: "DELETE", auth: true }); setWishlisted(false); toast.success("Removed from wishlist"); }
      else { await api(`/api/me/wishlist/${id}`, { method: "POST", auth: true }); setWishlisted(true); toast.success("Saved to wishlist"); }
    } catch (e) { toast.error(e instanceof Error ? e.message : "Wishlist update failed"); }
  };
  const submitReview = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (editing) { await api(`/api/reviews/${editing}`, { method: "PATCH", auth: true, body: { rating, comment } }); toast.success("Review updated"); }
      else { await api("/api/reviews", { method: "POST", auth: true, body: { productId: id, rating, comment } }); toast.success("Review published"); }
      setComment(""); setEditing(null); loadReviews();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save review"); }
    finally { setBusy(false); }
  };
  const deleteReview = async (rid: string) => {
    if (!confirm("Delete your review?")) return;
    try { await api(`/api/reviews/${rid}`, { method: "DELETE", auth: true }); toast.success("Review deleted"); loadReviews(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Delete failed"); }
  };

  return (
    <div className="wrap py-12">
      <nav className="font-mono text-xs text-muted"><Link href="/explore" className="hover:text-teal-dark">Catalogue</Link> / <Link href={`/explore?category=${encodeURIComponent(product.category)}`} className="hover:text-teal-dark">{product.category}</Link> / <span className="text-ink2">{product.name}</span></nav>
      <div className="mt-6 grid gap-12 lg:grid-cols-2">
        <div>
          <div className="card relative aspect-[4/3] overflow-hidden !rounded-2xl bg-raised">
            {gallery[img] && <Image src={gallery[img]} alt={product.name} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" priority />}
            {sale && <span className="absolute left-4 top-4 rounded bg-ink px-2.5 py-1 font-mono text-xs text-paper">Save {money(product.price - (product.discountPrice as number))}</span>}
          </div>
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-3">
              {gallery.map((g, i) => (
                <button key={i} onClick={() => setImg(i)} className={`relative h-20 w-24 overflow-hidden rounded-lg border-2 ${i === img ? "border-teal" : "border-line"}`} aria-label={`Preview ${i + 1}`}>
                  <Image src={g} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="card mt-6 grid grid-cols-3 divide-x divide-line text-center">
            {[[`${product.totalSales ?? 0}`, "sales"], [`${(product.rating ?? 0).toFixed(1)} / 5`, `${product.reviewCount ?? 0} reviews`], [product.fileSize ?? "—", product.fileType ?? "file"]].map(([v, l]) => (
              <div key={l} className="px-3 py-4"><p className="font-mono text-base font-medium">{v}</p><p className="mt-0.5 text-xs text-muted">{l}</p></div>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-wide text-teal">{product.category}{product.fileType ? ` · ${product.fileType}` : ""}</p>
          <h1 className="mt-2 font-display text-4xl font-medium leading-tight tracking-tight">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <Stars value={product.rating} size={16} />
            <span className="font-mono text-xs text-ink2">{(product.rating ?? 0).toFixed(1)} · {product.reviewCount ?? 0} verified reviews</span>
            <span className="text-muted">·</span>
            <span className="text-ink2">by <Link href={`/sellers/${product.sellerId}`} className="font-medium text-teal hover:text-teal-dark">{product.sellerName ?? "PixelMart creator"}</Link></span>
          </div>
          {product.shortDescription && <p className="mt-5 text-[15px] leading-relaxed text-ink2">{product.shortDescription}</p>}
          <div className="mt-6 flex items-baseline gap-3 border-y border-line py-5">
            <span className="font-mono text-4xl font-medium">{money(effectivePrice(product))}</span>
            {sale && <span className="font-mono text-lg text-muted line-through">{money(product.price)}</span>}
            <span className="tag">one-time payment</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={buyNow} className="btn btn-primary flex-1 !py-3.5 sm:flex-none sm:!px-8"><Zap size={17} strokeWidth={1.5} /> Buy now</button>
            <button onClick={addToCart} className="btn btn-outline flex-1 !py-3.5 sm:flex-none sm:!px-6"><ShoppingCart size={17} strokeWidth={1.5} /> {cart.has(product._id) ? "In cart — view" : "Add to cart"}</button>
            <button onClick={toggleWishlist} aria-label="Wishlist" className={`btn btn-outline !px-4 !py-3.5 ${wishlisted ? "!border-red text-red" : ""}`}><Heart size={17} strokeWidth={1.5} className={wishlisted ? "fill-red" : ""} /></button>
          </div>
          {!user && <p className="mt-3 text-sm text-ink2">Guests can browse freely — purchasing asks you to <Link href={`/login?redirect=${encodeURIComponent(`/products/${id}`)}`} className="font-medium text-teal">log in</Link> first, then brings you straight back here.</p>}
          <ul className="mt-7 space-y-2.5 text-sm text-ink2">
            <li className="flex gap-2.5"><Download size={16} strokeWidth={1.5} className="mt-0.5 text-teal" /> Instant download after verified Stripe payment</li>
            <li className="flex gap-2.5"><ShieldCheck size={16} strokeWidth={1.5} className="mt-0.5 text-teal" /> File stored privately — only buyers can access it</li>
            <li className="flex gap-2.5"><FileArchive size={16} strokeWidth={1.5} className="mt-0.5 text-teal" /> {product.fileType ?? "Digital file"}{product.fileSize ? ` · ${product.fileSize}` : ""}</li>
            <li className="flex gap-2.5"><CalendarClock size={16} strokeWidth={1.5} className="mt-0.5 text-teal" /> Last updated {fmtDate(product.updatedAt ?? product.createdAt)}</li>
          </ul>
          {!!product.tags?.length && <div className="mt-6 flex flex-wrap gap-2">{product.tags.map((t) => <Link key={t} href={`/explore?keyword=${encodeURIComponent(t)}`} className="tag hover:border-teal hover:text-teal-dark">{t}</Link>)}</div>}
        </div>
      </div>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 className="border-b border-line pb-4 font-display text-2xl font-medium">About this product</h2>
          <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-ink2">
            {(product.description ?? product.shortDescription ?? "").split(/\n+/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
          </div>
          <h2 className="mt-14 border-b border-line pb-4 font-display text-2xl font-medium">Verified reviews ({reviews.length})</h2>
          {reviews.length === 0 && <p className="mt-5 text-sm text-ink2">No reviews yet. Buyers who complete a purchase can leave the first one.</p>}
          <ul className="divide-y divide-line">
            {reviews.map((r) => (
              <li key={r._id} className="py-5">
                <div className="flex items-center gap-3">
                  <Avatar name={r.buyerName} image={r.buyerImage} size={38} />
                  <div><p className="text-sm font-medium">{r.buyerName ?? "Verified buyer"}</p><p className="font-mono text-xs text-muted">{fmtDate(r.createdAt)} · verified purchase</p></div>
                  <span className="ml-auto"><Stars value={r.rating} /></span>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-ink2">{r.comment}</p>
                {user?.id === r.buyerId && (
                  <div className="mt-3 flex gap-4 text-sm">
                    <button onClick={() => { setEditing(r._id); setRating(r.rating); setComment(r.comment); }} className="flex items-center gap-1.5 font-medium text-teal"><Pencil size={14} /> Edit</button>
                    <button onClick={() => deleteReview(r._id)} className="flex items-center gap-1.5 font-medium text-red"><Trash2 size={14} /> Delete</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
        <aside>
          <div className="card sticky top-24 p-6">
            <h3 className="font-display text-xl font-medium">{editing ? "Edit your review" : "Review this product"}</h3>
            <p className="mt-1.5 text-sm text-ink2">One review per purchased product. Sellers cannot review their own work.</p>
            {!user ? <Link href={`/login?redirect=${encodeURIComponent(`/products/${id}`)}`} className="btn btn-primary mt-5 w-full">Log in to review</Link>
            : myReview && !editing ? <p className="mt-5 rounded-lg bg-teal-soft px-4 py-3 text-sm text-teal-dark">You have reviewed this product. Use Edit on your review to change it.</p>
            : (
              <form onSubmit={submitReview} className="mt-5 space-y-4">
                <div>
                  <span className="lbl">Your rating</span>
                  <div className="flex gap-1">{[1,2,3,4,5].map((n) => <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}><Star size={24} strokeWidth={1.5} className={n <= rating ? "fill-amber-500 text-amber-500" : "text-line2"} /></button>)}</div>
                </div>
                <div><label className="lbl" htmlFor="comment">Comment</label><textarea id="comment" required minLength={3} rows={4} value={comment} onChange={(e) => setComment(e.target.value)} className="field" placeholder="How was the quality, documentation, support?" /></div>
                <button disabled={busy} className="btn btn-primary w-full">{busy ? "Saving…" : editing ? "Save changes" : "Publish review"}</button>
                {editing && <button type="button" onClick={() => { setEditing(null); setComment(""); }} className="btn btn-outline w-full">Cancel edit</button>}
              </form>
            )}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <SectionHead index="Related" title="More from this shelf" href={`/explore?category=${encodeURIComponent(product.category)}`} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.map((p) => <ProductCard key={p._id} p={p} />)}</div>
        </section>
      )}
    </div>
  );
}
