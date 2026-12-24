"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeCheck, CalendarDays } from "lucide-react";
import { apiSafe } from "@/lib/api";
import type { Product } from "@/lib/types";
import { fmtDate } from "@/lib/types";
import { ProductCard, EmptyState, Spinner, Avatar, SectionHead } from "@/components/ui";

interface Seller { id: string; name: string; image?: string; bio?: string; storeName?: string; storeDescription?: string; joinedAt?: string; }
export default function SellerPage() {
  const { id } = useParams<{ id: string }>();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiSafe<{ seller: Seller; products: Product[] } | null>(`/api/sellers/${id}`, null)
      .then((d) => { setSeller(d?.seller ?? null); setProducts(d?.products ?? []); })
      .finally(() => setLoading(false));
  }, [id]);
  if (loading) return <Spinner label="Loading creator" />;
  if (!seller) return <div className="wrap py-16"><EmptyState title="Creator not found" action={<Link href="/explore" className="btn btn-primary">Browse products</Link>} /></div>;
  return (
    <div className="wrap py-12">
      <div className="card flex flex-col gap-6 p-8 md:flex-row md:items-center">
        <Avatar name={seller.name} image={seller.image} size={88} />
        <div className="flex-1">
          <h1 className="flex items-center gap-2 font-display text-4xl font-medium tracking-tight">{seller.storeName || seller.name}<BadgeCheck size={22} strokeWidth={1.5} className="text-teal" /></h1>
          <p className="mt-1 text-sm text-ink2">{seller.name} · approved PixelMart seller</p>
          {(seller.storeDescription || seller.bio) && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink2">{seller.storeDescription || seller.bio}</p>}
          <p className="mt-4 flex items-center gap-2 font-mono text-xs text-muted"><CalendarDays size={14} /> Selling since {fmtDate(seller.joinedAt)} · {products.length} published products</p>
        </div>
      </div>
      <section className="mt-14">
        <SectionHead index="Shelf" title={`Products by ${seller.storeName || seller.name}`} />
        {products.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
          : <EmptyState title="No published products yet" sub="Approved products from this creator will appear here." />}
      </section>
    </div>
  );
}
