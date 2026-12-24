"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ImageUp, LockKeyhole } from "lucide-react";
import { api, apiSafe, uploadToImgbb } from "@/lib/api";
import type { Category, Product } from "@/lib/types";
import { Spinner } from "./ui";

const fileTypes = ["ZIP", "Figma", "PSD", "AI", "PDF", "PNG", "SVG", "PPTX", "DOCX", "MP4", "Other"];
export function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(!!productId);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: "", category: "", shortDescription: "", description: "", thumbnail: "", previewImages: "", storageKey: "", fileType: "ZIP", fileSize: "", price: "", discountPrice: "", tags: "" });
  const set = (k: keyof typeof f, v: string) => setF((prev) => ({ ...prev, [k]: v }));

  useEffect(() => { apiSafe<{ categories: Category[] }>("/api/categories", { categories: [] }).then((d) => setCategories(d.categories ?? [])); }, []);
  useEffect(() => {
    if (!productId) return;
    api<{ product: Product & { storageKey?: string } }>(`/api/seller/products/${productId}`, { auth: true })
      .then(({ product: p }) => setF({
        name: p.name ?? "", category: p.category ?? "", shortDescription: p.shortDescription ?? "", description: p.description ?? "",
        thumbnail: p.thumbnail ?? "", previewImages: (p.previewImages ?? []).join("\n"), storageKey: p.storageKey ?? "",
        fileType: p.fileType ?? "ZIP", fileSize: p.fileSize ?? "", price: String(p.price ?? ""),
        discountPrice: p.discountPrice ? String(p.discountPrice) : "", tags: (p.tags ?? []).join(", "),
      }))
      .catch((e) => toast.error(e instanceof Error ? e.message : "Could not load product"))
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) return <Spinner label="Loading product" />;
  const upload = async (file: File | undefined, target: "thumbnail" | "preview") => {
    if (!file) return;
    try { const url = await uploadToImgbb(file); if (target === "thumbnail") set("thumbnail", url); else setF((p) => ({ ...p, previewImages: [p.previewImages, url].filter(Boolean).join("\n") })); toast.success("Image uploaded"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const price = Number(f.price); const discount = f.discountPrice ? Number(f.discountPrice) : null;
    if (!f.category) return toast.error("Choose a category.");
    if (!(price > 0)) return toast.error("Regular price must be greater than 0.");
    if (discount !== null && (discount <= 0 || discount >= price)) return toast.error("Discount price must be below the regular price.");
    if (!f.storageKey.trim()) return toast.error("Add the private file identifier (storage key) for the downloadable file.");
    setBusy(true);
    const body = {
      name: f.name.trim(), category: f.category, shortDescription: f.shortDescription.trim(), description: f.description.trim(),
      thumbnail: f.thumbnail.trim(), previewImages: f.previewImages.split(/[\n,]/).map((s) => s.trim()).filter(Boolean),
      storageKey: f.storageKey.trim(), fileType: f.fileType, fileSize: f.fileSize.trim(), price, discountPrice: discount,
      tags: f.tags.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (productId) { await api(`/api/seller/products/${productId}`, { method: "PATCH", auth: true, body }); toast.success("Product updated. Important changes return it to pending review."); }
      else { await api("/api/seller/products", { method: "POST", auth: true, body }); toast.success("Product submitted for admin review (pending)."); }
      router.push("/dashboard/seller/products");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Save failed"); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card max-w-3xl space-y-5 p-7">
      <div><label className="lbl" htmlFor="name">Product name</label><input id="name" required minLength={3} value={f.name} onChange={(e) => set("name", e.target.value)} className="field" placeholder="e.g. Northlight SaaS Dashboard UI Kit" /></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="lbl" htmlFor="category">Category</label>
          <select id="category" required value={f.category} onChange={(e) => set("category", e.target.value)} className="field">
            <option value="">Select a category</option>
            {categories.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
            {f.category && !categories.some((c) => c.name === f.category) && <option value={f.category}>{f.category}</option>}
          </select>
          {categories.length === 0 && <p className="mt-1.5 text-xs text-muted">Categories load from the server — if this stays empty, the API may be offline.</p>}
        </div>
        <div><label className="lbl" htmlFor="fileType">File type</label>
          <select id="fileType" value={f.fileType} onChange={(e) => set("fileType", e.target.value)} className="field">{fileTypes.map((t) => <option key={t}>{t}</option>)}</select></div>
      </div>
      <div><label className="lbl" htmlFor="short">Short description</label><input id="short" required minLength={10} maxLength={180} value={f.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className="field" placeholder="One sentence buyers see first" /></div>
      <div><label className="lbl" htmlFor="desc">Full description</label><textarea id="desc" required minLength={30} rows={6} value={f.description} onChange={(e) => set("description", e.target.value)} className="field" placeholder="What is inside, what tools it needs, licence notes, version…" /></div>
      <div>
        <label className="lbl" htmlFor="thumb">Thumbnail image</label>
        <div className="flex gap-2">
          <input id="thumb" required type="url" value={f.thumbnail} onChange={(e) => set("thumbnail", e.target.value)} className="field" placeholder="https://images.unsplash.com/… or upload" />
          <label className="btn btn-outline shrink-0 cursor-pointer !px-3.5"><ImageUp size={16} strokeWidth={1.5} /> Upload<input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0], "thumbnail")} /></label>
        </div>
      </div>
      <div>
        <label className="lbl" htmlFor="previews">Preview images (one URL per line)</label>
        <div className="flex items-start gap-2">
          <textarea id="previews" rows={3} value={f.previewImages} onChange={(e) => set("previewImages", e.target.value)} className="field" placeholder={"https://…/preview-1.jpg\nhttps://…/preview-2.jpg"} />
          <label className="btn btn-outline shrink-0 cursor-pointer !px-3.5"><ImageUp size={16} strokeWidth={1.5} /> Add<input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0], "preview")} /></label>
        </div>
      </div>
      <div className="rounded-xl border border-line bg-paper p-5">
        <label className="lbl" htmlFor="storageKey">Digital product file — private identifier</label>
        <input id="storageKey" required value={f.storageKey} onChange={(e) => set("storageKey", e.target.value)} className="field font-mono" placeholder="e.g. products/northlight-kit-v2.zip" />
        <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-muted"><LockKeyhole size={13} className="mt-0.5 shrink-0" />This storage key points to the private file in your storage. It is never shown in the public API — only verified buyers can download through the server.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div><label className="lbl" htmlFor="fileSize">File size</label><input id="fileSize" required value={f.fileSize} onChange={(e) => set("fileSize", e.target.value)} className="field" placeholder="e.g. 48 MB" /></div>
        <div><label className="lbl" htmlFor="price">Regular price (USD)</label><input id="price" required type="number" min="0.01" step="0.01" value={f.price} onChange={(e) => set("price", e.target.value)} className="field" placeholder="49" /></div>
        <div><label className="lbl" htmlFor="discount">Discount price (optional)</label><input id="discount" type="number" min="0.01" step="0.01" value={f.discountPrice} onChange={(e) => set("discountPrice", e.target.value)} className="field" placeholder="29" /></div>
      </div>
      <div><label className="lbl" htmlFor="tags">Tags (comma separated)</label><input id="tags" value={f.tags} onChange={(e) => set("tags", e.target.value)} className="field" placeholder="dashboard, figma, dark mode" /></div>
      <div className="flex flex-wrap gap-3 border-t border-line pt-5">
        <button disabled={busy} className="btn btn-primary !px-7">{busy ? "Saving…" : productId ? "Save changes" : "Submit for review"}</button>
        <button type="button" onClick={() => router.push("/dashboard/seller/products")} className="btn btn-outline">Cancel</button>
        <p className="w-full text-xs text-muted">{productId ? "Editing important fields sends the product back to pending for re-approval." : "New products start as pending. An admin approves them before they appear publicly."}</p>
      </div>
    </form>
  );
}
