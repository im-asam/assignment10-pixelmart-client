"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import toast from "react-hot-toast";
import { Download } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { EmptyState } from "@/components/ui";
import { API_URL, getToken } from "@/lib/api";
import { fmtDate } from "@/lib/types";

interface Dl { productId: string; name: string; thumbnail?: string; fileType?: string; fileSize?: string; purchasedAt?: string; orderId?: string; }
export default function BuyerDownloads() {
  const { data, error, loading, reload } = useApi<{ downloads: Dl[] }>("/api/buyer/downloads");
  const [busy, setBusy] = useState("");
  const download = async (d: Dl) => {
    setBusy(d.productId);
    try {
      const token = await getToken();
      const res = await fetch(`${API_URL}/api/buyer/downloads/${d.productId}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j.error ?? `Download failed (${res.status})`); }
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${d.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-license.txt`;
      a.click(); URL.revokeObjectURL(a.href);
      toast.success("Download started");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Download failed"); }
    finally { setBusy(""); }
  };
  return (
    <ApiState loading={loading} error={error} reload={reload}>
      {data && (data.downloads.length === 0
        ? <EmptyState title="Your library is empty" sub="Products from verified purchases appear here, ready to download any time." action={<Link href="/explore" className="btn btn-primary">Explore products</Link>} />
        : <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {data.downloads.map((d) => (
              <article key={`${d.orderId}-${d.productId}`} className="card flex flex-col overflow-hidden">
                <Link href={`/products/${d.productId}`} className="relative block aspect-[16/9] bg-raised">{d.thumbnail && <Image src={d.thumbnail} alt={d.name} fill sizes="33vw" className="object-cover" />}</Link>
                <div className="flex flex-1 flex-col p-5">
                  <Link href={`/products/${d.productId}`} className="font-display text-lg font-medium leading-snug hover:text-teal-dark">{d.name}</Link>
                  <p className="mt-1.5 font-mono text-xs text-muted">{d.fileType ?? "File"}{d.fileSize ? ` · ${d.fileSize}` : ""} · bought {fmtDate(d.purchasedAt)}</p>
                  <button onClick={() => download(d)} disabled={busy === d.productId} className="btn btn-primary mt-5 w-full"><Download size={16} strokeWidth={1.5} />{busy === d.productId ? "Preparing…" : "Download"}</button>
                </div>
              </article>
            ))}
          </div>)}
    </ApiState>
  );
}
