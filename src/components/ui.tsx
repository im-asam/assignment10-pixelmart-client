"use client";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, PackageSearch, X } from "lucide-react";
import type { ReactNode } from "react";
import type { Product } from "@/lib/types";
import { money, effectivePrice } from "@/lib/types";

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}
export function Stars({ value, size = 14 }: { value?: number; size?: number }) {
  const v = Math.round(value ?? 0);
  return <span className="inline-flex items-center gap-0.5" aria-label={`${value ?? 0} out of 5 stars`}>{[1,2,3,4,5].map((i) => <Star key={i} size={size} strokeWidth={1.5} className={i <= v ? "fill-amber-500 text-amber-500" : "text-line2"} />)}</span>;
}
export function SectionHead({ index, title, sub, href, linkLabel }: { index: string; title: string; sub?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div>
        <p className="font-mono text-xs text-teal">{index}</p>
        <h2 className="mt-1 font-display text-3xl font-medium tracking-tight md:text-4xl">{title}</h2>
        {sub && <p className="mt-2 max-w-xl text-sm text-ink2">{sub}</p>}
      </div>
      {href && <Link href={href} className="text-sm font-medium text-teal hover:text-teal-dark">{linkLabel ?? "View all"} →</Link>}
    </div>
  );
}
export function ProductCard({ p }: { p: Product }) {
  const sale = p.discountPrice && p.discountPrice < p.price;
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-line2">
      <Link href={`/products/${p._id}`} className="relative block aspect-[4/3] overflow-hidden bg-raised">
        {p.thumbnail ? <Image src={p.thumbnail} alt={p.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /> : <span className="flex h-full items-center justify-center text-muted"><PackageSearch size={32} strokeWidth={1.5} /></span>}
        {sale && <span className="absolute left-3 top-3 rounded bg-ink px-2 py-1 font-mono text-[11px] text-paper">-{Math.round((1 - (p.discountPrice as number) / p.price) * 100)}%</span>}
        <span className="absolute bottom-3 right-3 rounded bg-paper px-2 py-1 font-mono text-xs font-medium text-ink shadow-sm">{money(effectivePrice(p))}</span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-[11px] uppercase tracking-wide text-muted">{p.category}{p.fileType ? ` · ${p.fileType}` : ""}</p>
        <Link href={`/products/${p._id}`}><h3 className="mt-1.5 line-clamp-2 font-display text-lg font-medium leading-snug group-hover:text-teal-dark">{p.name}</h3></Link>
        <p className="mt-1 text-sm text-ink2">by {p.sellerName ?? "PixelMart creator"}</p>
        <div className="mt-3 flex items-center gap-2 text-sm"><Stars value={p.rating} /><span className="font-mono text-xs text-ink2">{(p.rating ?? 0).toFixed(1)} ({p.reviewCount ?? 0})</span><span className="ml-auto font-mono text-xs text-muted">{p.totalSales ?? 0} sold</span></div>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4 [margin-top:auto]">
          <span className="font-mono text-base font-medium">{money(effectivePrice(p))}{sale && <span className="ml-2 text-sm text-muted line-through">{money(p.price)}</span>}</span>
          <Link href={`/products/${p._id}`} className="btn btn-outline !px-3.5 !py-2 text-sm">View details</Link>
        </div>
      </div>
    </article>
  );
}
export function EmptyState({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return <div className="card flex flex-col items-center px-6 py-16 text-center"><PackageSearch size={36} strokeWidth={1.5} className="text-muted" /><h3 className="mt-4 font-display text-xl font-medium">{title}</h3>{sub && <p className="mt-1 max-w-sm text-sm text-ink2">{sub}</p>}{action && <div className="mt-5">{action}</div>}</div>;
}
export function Spinner({ label = "Loading" }: { label?: string }) {
  return <div className="flex items-center justify-center gap-3 py-20 text-sm text-ink2"><span className="h-5 w-5 animate-spin rounded-full border-2 border-line2 border-t-teal" />{label}…</div>;
}
export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="btn btn-outline !px-3 !py-2 disabled:opacity-40"><ChevronLeft size={16} /></button>
      {pages.map((p, i) => <span key={p} className="flex items-center gap-1.5">{i > 0 && pages[i - 1] < p - 1 && <span className="px-1 text-muted">…</span>}<button onClick={() => onPage(p)} className={`min-w-9 rounded-lg border px-3 py-2 font-mono text-sm ${p === page ? "border-teal bg-teal text-white" : "border-line2 hover:border-ink"}`}>{p}</button></span>)}
      <button disabled={page >= totalPages} onClick={() => onPage(page + 1)} className="btn btn-outline !px-3 !py-2 disabled:opacity-40"><ChevronRight size={16} /></button>
    </nav>
  );
}
export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={onClose}>
      <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="mb-4 flex items-center justify-between"><h3 className="font-display text-xl font-medium">{title}</h3><button onClick={onClose} aria-label="Close" className="text-muted hover:text-ink"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  );
}
export function StatCard({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return <div className="card p-5"><p className="text-[13px] text-ink2">{label}</p><p className="mt-1 font-display text-3xl font-medium tabular-nums">{value}</p>{note && <p className="mt-1 text-xs text-muted">{note}</p>}</div>;
}
export function StatusBadge({ status }: { status?: string }) {
  const s = (status ?? "").toLowerCase();
  const cls = ["approved","paid","completed","active","visible"].includes(s) ? "badge-ok" : ["pending"].includes(s) ? "badge-warn" : ["rejected","blocked","failed","cancelled","removed"].includes(s) ? "badge-bad" : "";
  return <span className={`badge ${cls}`}>{s || "—"}</span>;
}
export function Avatar({ name, image, size = 40 }: { name?: string; image?: string; size?: number }) {
  if (image) return <Image src={image} alt={name ?? "User"} width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  return <span className="flex items-center justify-center rounded-full bg-teal-soft font-display font-medium text-teal-dark" style={{ width: size, height: size }}>{(name ?? "?").charAt(0).toUpperCase()}</span>;
}
