"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Search, ShieldCheck, Download, Store, ReceiptText, Sparkles, ArrowRight, LayoutTemplate, Palette, Code2, BookOpen, Presentation, Image as ImageIcon, Shapes, FileCode2, BadgeCheck } from "lucide-react";
import { api, apiSafe } from "@/lib/api";
import type { Product, Creator, Review, Category } from "@/lib/types";
import { ProductCard, SectionHead, Reveal, Stars, Avatar, EmptyState } from "@/components/ui";

const catIcons: Record<string, typeof LayoutTemplate> = { layout: LayoutTemplate, palette: Palette, code: Code2, book: BookOpen, presentation: Presentation, image: ImageIcon, shapes: Shapes, filecode: FileCode2 };
const iconFor = (name?: string) => catIcons[(name ?? "").toLowerCase().replace(/[^a-z]/g, "")] ?? Shapes;

export default function HomePage() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [featured, setFeatured] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [recent, setRecent] = useState<Product[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState<{ recommendations: Product[]; explanation?: string; source?: string } | null>(null);

  useEffect(() => {
    (async () => {
      const [f, t, r, c, rv, cat] = await Promise.all([
        apiSafe<{ products: Product[] }>("/api/products/featured", { products: [] }),
        apiSafe<{ products: Product[] }>("/api/products/trending?limit=8", { products: [] }),
        apiSafe<{ products: Product[] }>("/api/products/recent?limit=4", { products: [] }),
        apiSafe<{ creators: Creator[] }>("/api/creators/featured?limit=4", { creators: [] }),
        apiSafe<{ reviews: Review[] }>("/api/reviews/featured?limit=6", { reviews: [] }),
        apiSafe<{ categories: Category[] }>("/api/categories", { categories: [] }),
      ]);
      setFeatured(f.products ?? []); setTrending(t.products ?? []); setRecent(r.products ?? []);
      setCreators(c.creators ?? []); setReviews(rv.reviews ?? []); setCategories(cat.categories ?? []);
      setLoaded(true);
    })();
  }, []);

  const search = (e: FormEvent) => { e.preventDefault(); router.push(keyword.trim() ? `/explore?keyword=${encodeURIComponent(keyword.trim())}` : "/explore"); };
  const askAi = async (e: FormEvent) => {
    e.preventDefault(); if (!aiQuery.trim()) return;
    setAiBusy(true); setAiError(""); setAiResult(null);
    try { setAiResult(await api("/api/ai/recommend", { method: "POST", body: { query: aiQuery.trim() } })); }
    catch (err) { setAiError(err instanceof Error ? err.message : "Recommendation failed. Try again."); }
    finally { setAiBusy(false); }
  };
  const grid = (list: Product[], empty: string) => list.length
    ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((p, i) => <Reveal key={p._id} delay={Math.min(i, 3) * 0.06} className="h-full"><ProductCard p={p} /></Reveal>)}</div>
    : <EmptyState title={loaded ? empty : "Loading products"} sub={loaded ? "New assets are reviewed and published every day. Check back soon, or browse the full catalogue." : undefined} action={loaded ? <Link href="/explore" className="btn btn-primary">Explore products</Link> : undefined} />;

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line">
        <div className="wrap grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <Reveal>
            <p className="font-mono text-xs text-teal">01 — The digital shelf</p>
            <h1 className="mt-3 font-display text-5xl font-medium leading-[1.05] tracking-tight md:text-6xl">Good digital work,<br />priced like a tag<br />on a shelf.</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink2">Templates, UI kits, graphics, e-books and source code from independent creators. Every product is reviewed before it is listed, and every purchase downloads instantly.</p>
            <form onSubmit={search} className="mt-8 flex max-w-lg overflow-hidden rounded-xl border border-line2 bg-card focus-within:border-teal">
              <span className="flex items-center pl-4 text-muted"><Search size={18} strokeWidth={1.5} /></span>
              <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search templates, UI kits, e-books…" className="w-full bg-transparent px-3 py-3.5 text-sm !shadow-none" style={{ border: "none" }} aria-label="Search products" />
              <button className="btn btn-primary m-1.5 !px-5">Search</button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2">
              {["UI kit", "Next.js", "Illustration", "E-book", "Dashboard"].map((t) => <Link key={t} href={`/explore?keyword=${encodeURIComponent(t)}`} className="tag hover:border-teal hover:text-teal-dark">{t}</Link>)}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5"><span className="font-mono text-xs text-ink2">Catalogue index</span><span className="font-mono text-xs text-teal">{categories.reduce((s, c) => s + (c.productCount ?? 0), 0)} assets listed</span></div>
              <ul>
                {(categories.length ? categories.slice(0, 6) : [
                  { name: "Website Templates", slug: "website-templates", icon: "layout" }, { name: "UI Kits", slug: "ui-kits", icon: "palette" },
                  { name: "Source Code", slug: "source-code", icon: "code" }, { name: "Graphics & Illustrations", slug: "graphics", icon: "image" },
                  { name: "E-books", slug: "e-books", icon: "book" }, { name: "Presentation Templates", slug: "presentations", icon: "presentation" },
                ] as Category[]).map((c, i) => { const Icon = iconFor(c.icon); return (
                  <li key={c.slug} className="border-b border-line last:border-none">
                    <Link href={`/explore?category=${encodeURIComponent(c.name)}`} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-raised">
                      <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                      <Icon size={20} strokeWidth={1.5} className="text-teal" />
                      <span className="font-display text-lg font-medium">{c.name}</span>
                      <span className="ml-auto font-mono text-xs text-muted">{c.productCount !== undefined ? `${c.productCount} items` : ""}</span>
                      <ArrowRight size={16} strokeWidth={1.5} className="text-muted" />
                    </Link>
                  </li> ); })}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="wrap py-16">
        <SectionHead index="02" title="Featured products" sub="Hand-picked from the catalogue — strong ratings, real sales, reviewed files." href="/explore" />
        {grid(featured.slice(0, 6), "No featured products yet")}
      </section>

      {/* AI recommendation */}
      <section className="border-y border-line bg-card">
        <div className="wrap py-16">
          <SectionHead index="03" title="Ask PixelMart" sub="Describe what you are building. The recommendation engine reads the live catalogue and picks matching assets." />
          <form onSubmit={askAi} className="flex max-w-2xl flex-col gap-3 sm:flex-row">
            <input value={aiQuery} onChange={(e) => setAiQuery(e.target.value)} placeholder="I need a dark dashboard UI kit for a SaaS app under $50" className="field flex-1 !py-3.5" aria-label="Describe what you need" />
            <button disabled={aiBusy} className="btn btn-ink !px-6"><Sparkles size={16} strokeWidth={1.5} />{aiBusy ? "Thinking…" : "Recommend"}</button>
          </form>
          {aiBusy && <div className="mt-8 flex items-center gap-3 text-sm text-ink2"><span className="h-5 w-5 animate-spin rounded-full border-2 border-line2 border-t-teal" />Reading the catalogue and matching your brief…</div>}
          {aiError && <p className="mt-6 max-w-2xl rounded-lg border border-red/30 bg-red/5 px-4 py-3 text-sm text-red">{aiError}</p>}
          {aiResult && (
            <div className="mt-8">
              {aiResult.explanation && <p className="mb-6 max-w-3xl border-l-2 border-teal pl-4 text-[15px] leading-relaxed text-ink2">{aiResult.explanation}</p>}
              {aiResult.recommendations?.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{aiResult.recommendations.map((p) => <ProductCard key={p._id} p={p} />)}</div>
                : <EmptyState title="No close match in the catalogue" sub="Try describing the asset type or the tool you use, for example Figma, Next.js or Notion." />}
            </div>
          )}
        </div>
      </section>

      <section className="wrap py-16">
        <SectionHead index="04" title="Trending this week" sub="Ranked by completed purchases, not clicks." href="/explore?sort=best-selling" linkLabel="Best selling" />
        {grid(trending.slice(0, 4), "Nothing trending yet")}
      </section>

      <section className="wrap pb-16">
        <SectionHead index="05" title="Featured creators" sub="Sellers whose work buyers keep coming back for." href="/become-a-seller" linkLabel="Sell on PixelMart" />
        {creators.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {creators.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.06} className="h-full">
                <Link href={`/sellers/${c.id}`} className="card block h-full p-6 transition-[transform,border-color] hover:-translate-y-0.5 hover:border-line2">
                  <Avatar name={c.name} image={c.image} size={56} />
                  <h3 className="mt-4 flex items-center gap-1.5 font-display text-xl font-medium">{c.storeName || c.name}<BadgeCheck size={16} strokeWidth={1.5} className="text-teal" /></h3>
                  <p className="text-sm text-ink2">{c.name}</p>
                  {c.bio && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink2">{c.bio}</p>}
                  <p className="mt-4 border-t border-line pt-3 font-mono text-xs text-muted">{c.publishedCount ?? 0} products · {c.totalSales ?? 0} sales</p>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : <EmptyState title={loaded ? "Creators are setting up their shelves" : "Loading creators"} sub={loaded ? "Approved sellers will appear here once their first products are published." : undefined} />}
      </section>

      <section className="border-y border-line bg-card">
        <div className="wrap py-16">
          <SectionHead index="06" title="Why choose PixelMart" />
          <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {[
              { Icon: ShieldCheck, t: "Reviewed before listing", d: "Every product passes admin review, and files stay private until a verified payment unlocks the download." },
              { Icon: Download, t: "Instant downloads", d: "Pay once through Stripe and the file is in your library immediately — no waiting on the seller." },
              { Icon: Store, t: "Creator-friendly selling", d: "Sellers keep 90% of every sale, with clear sales and earnings reports in their dashboard." },
              { Icon: ReceiptText, t: "Transparent information", d: "File type, size, rating and sales count are printed on every card before you decide." },
            ].map(({ Icon, t, d }) => (
              <div key={t} className="bg-card p-7"><Icon size={22} strokeWidth={1.5} className="text-teal" /><h3 className="mt-4 font-display text-xl font-medium">{t}</h3><p className="mt-2 text-sm leading-relaxed text-ink2">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-16">
        <SectionHead index="07" title="What buyers say" sub="Reviews from verified purchases only." />
        {reviews.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((r, i) => (
              <Reveal key={r._id} delay={Math.min(i, 2) * 0.06} className="h-full">
                <figure className="card flex h-full flex-col p-6">
                  <Stars value={r.rating} />
                  <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed">“{r.comment}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                    <Avatar name={r.buyerName} image={r.buyerImage} size={36} />
                    <span><span className="block text-sm font-medium">{r.buyerName ?? "Verified buyer"}</span>
                    <Link href={`/products/${r.productId}`} className="block max-w-[220px] truncate text-xs text-teal hover:text-teal-dark">{r.productName ?? "View product"}</Link></span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        ) : <EmptyState title={loaded ? "Reviews will appear after the first sales" : "Loading reviews"} />}
      </section>

      <section className="wrap pb-16">
        <SectionHead index="08" title="Recently added" href="/explore?sort=recent" />
        {grid(recent.slice(0, 4), "No new products yet")}
      </section>

      <section className="border-t border-line bg-card">
        <div className="wrap grid gap-12 py-16 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs text-teal">09 — How it works</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight md:text-4xl">From shelf to download in three steps</h2>
            <ol className="mt-8 space-y-0">
              {[["Find the asset", "Search or filter by category, price, rating and file type — or ask the recommendation engine."],
                ["Pay securely", "Checkout runs through Stripe. The server verifies every payment before anything unlocks."],
                ["Download and build", "Your library keeps every purchase ready to download, with receipts for each order."]].map(([t, d], i) => (
                <li key={t} className="flex gap-5 border-b border-line py-5 last:border-none">
                  <span className="font-mono text-sm text-teal">{String(i + 1).padStart(2, "0")}</span>
                  <span><span className="block font-display text-lg font-medium">{t}</span><span className="mt-1 block text-sm leading-relaxed text-ink2">{d}</span></span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col justify-center rounded-2xl bg-ink p-8 text-paper md:p-12">
            <p className="font-mono text-xs text-teal">For creators</p>
            <h2 className="mt-3 font-display text-3xl font-medium leading-tight md:text-4xl">Your files could be on this shelf.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-paper/70">Apply as a seller, publish your templates, kits and code, and keep 90% of every sale. Products are reviewed once, then sell while you sleep.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/become-a-seller" className="btn btn-primary !px-6">Become a seller <ArrowRight size={16} strokeWidth={1.5} /></Link>
              <Link href="/explore" className="btn border border-paper/30 text-paper hover:border-paper">Browse the catalogue</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
