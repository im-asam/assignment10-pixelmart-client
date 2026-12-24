"use client";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ImageUp, LockKeyhole } from "lucide-react";
import { api, uploadToImgbb } from "@/lib/api";
import type { ApiUser } from "@/lib/types";
import { fmtDate, cap } from "@/lib/types";
import { Avatar, Spinner, StatusBadge } from "./ui";

export function ProfileForm({ sellerNote = false }: { sellerNote?: boolean }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [form, setForm] = useState({ name: "", image: "", phone: "", bio: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api<{ user: ApiUser }>("/api/me", { auth: true })
      .then((d) => { setUser(d.user); setForm({ name: d.user.name ?? "", image: d.user.image ?? "", phone: d.user.phone ?? "", bio: d.user.bio ?? "" }); })
      .catch((e) => toast.error(e instanceof Error ? e.message : "Could not load profile"));
  }, []);
  if (!user) return <Spinner label="Loading profile" />;
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      const d = await api<{ user: ApiUser }>("/api/me/profile", { method: "PATCH", auth: true, body: form });
      setUser(d.user); toast.success("Profile updated. Refresh to see it in the header.");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Update failed"); }
    finally { setBusy(false); }
  };
  const onFile = async (file?: File) => {
    if (!file) return;
    try { setForm((f) => ({ ...f, image: "" })); const url = await uploadToImgbb(file); setForm((f) => ({ ...f, image: url })); toast.success("Photo uploaded — save to apply"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
  };
  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
      <div className="card h-fit p-6 text-center">
        <div className="flex justify-center"><Avatar name={form.name || user.name} image={form.image || user.image} size={88} /></div>
        <h2 className="mt-4 font-display text-2xl font-medium">{user.name}</h2>
        <p className="mt-1 break-all text-sm text-ink2">{user.email}</p>
        <div className="mt-4 flex justify-center gap-2"><span className="tag">{cap(user.role)}</span><StatusBadge status={user.status} /></div>
        <p className="mt-4 border-t border-line pt-4 font-mono text-xs text-muted">Member since {fmtDate(user.createdAt)}</p>
        {sellerNote && user.sellerApplication?.storeName && <p className="mt-2 text-sm text-ink2">Store: <span className="font-medium text-ink">{user.sellerApplication.storeName}</span></p>}
      </div>
      <form onSubmit={submit} className="card space-y-5 p-7">
        <div><label className="lbl" htmlFor="name">Full name</label><input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" /></div>
        <div>
          <label className="lbl" htmlFor="image">Profile photo link</label>
          <div className="flex gap-2">
            <input id="image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="field" placeholder="https://… (or upload)" />
            <label className="btn btn-outline shrink-0 cursor-pointer !px-3.5"><ImageUp size={16} strokeWidth={1.5} /> Upload<input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} /></label>
          </div>
        </div>
        <div><label className="lbl" htmlFor="phone">Phone</label><input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field" placeholder="+880…" /></div>
        <div><label className="lbl" htmlFor="bio">Bio</label><textarea id="bio" rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="field" placeholder="A line or two about you and your work." /></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="lbl">Email</label><input value={user.email} disabled className="field opacity-60" /></div>
          <div><label className="lbl">Role &amp; status</label><input value={`${cap(user.role)} · ${cap(user.status)}`} disabled className="field opacity-60" /></div>
        </div>
        <p className="flex items-center gap-2 text-xs text-muted"><LockKeyhole size={13} /> Email, role and account status cannot be changed from here.</p>
        <button disabled={busy} className="btn btn-primary !px-7">{busy ? "Saving…" : "Save profile"}</button>
      </form>
    </div>
  );
}
