"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Store, BadgeCheck, Clock3, CircleX } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import type { SellerApplication } from "@/lib/types";
import { Spinner, StatusBadge } from "@/components/ui";

export default function BecomeSellerPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string; email?: string } | undefined;
  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) { setLoaded(true); return; }
    api<{ application: SellerApplication | null }>("/api/seller/application", { auth: true })
      .then((d) => setApplication(d.application))
      .catch(() => setApplication(null))
      .finally(() => setLoaded(true));
  }, [user?.email]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isPending || !loaded) return <Spinner label="Loading seller application" />;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      const d = await api<{ application: SellerApplication }>("/api/seller/apply", { method: "POST", auth: true, body: {
        storeName: String(fd.get("storeName")).trim(), storeDescription: String(fd.get("storeDescription")).trim(),
        contactEmail: String(fd.get("contactEmail")).trim(), contactPhone: String(fd.get("contactPhone")).trim(),
        portfolioUrl: String(fd.get("portfolioUrl")).trim(),
      } });
      setApplication(d.application); toast.success("Application submitted. An admin will review it.");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Application failed"); }
    finally { setBusy(false); }
  };
  return (
    <div className="wrap py-14">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <p className="font-mono text-xs text-teal">Become a seller</p>
          <h1 className="mt-2 font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl">Put your work on the shelf</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-ink2">Apply once, get approved by an admin, then publish templates, kits, graphics and code. You keep 90% of every verified sale.</p>
          <ul className="mt-8 space-y-0">
            {[["Apply with your store details", "Tell us what you make and where buyers can see your portfolio."],
              ["Admin review", "Applications are checked by hand. Pending or rejected applicants cannot access seller tools."],
              ["Publish and earn", "Approved sellers submit products for review, then track sales and earnings in a dedicated dashboard."]].map(([t, d], i) => (
              <li key={t} className="flex gap-5 border-b border-line py-5 last:border-none">
                <span className="font-mono text-sm text-teal">{String(i + 1).padStart(2, "0")}</span>
                <span><span className="block font-display text-lg font-medium">{t}</span><span className="mt-1 block text-sm leading-relaxed text-ink2">{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          {!user ? (
            <div className="card p-8 text-center">
              <Store size={36} strokeWidth={1.5} className="mx-auto text-teal" />
              <h2 className="mt-4 font-display text-2xl font-medium">Log in to apply</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink2">Seller applications are tied to a buyer account, so we know who is behind every store.</p>
              <div className="mt-6 flex justify-center gap-3">
                <Link href="/login?redirect=/become-a-seller" className="btn btn-primary">Login</Link>
                <Link href="/register?redirect=/become-a-seller" className="btn btn-outline">Register first</Link>
              </div>
            </div>
          ) : user.role === "seller" || application?.status === "approved" ? (
            <div className="card p-8 text-center">
              <BadgeCheck size={36} strokeWidth={1.5} className="mx-auto text-teal" />
              <h2 className="mt-4 font-display text-2xl font-medium">You are an approved seller</h2>
              <p className="mt-2 text-sm text-ink2">{application?.storeName ? `Store: ${application.storeName}` : "Your seller dashboard is ready."}</p>
              <Link href="/dashboard/seller" className="btn btn-primary mt-6">Open seller dashboard</Link>
            </div>
          ) : application?.status === "pending" ? (
            <div className="card p-8 text-center">
              <Clock3 size={36} strokeWidth={1.5} className="mx-auto text-amber" />
              <h2 className="mt-4 font-display text-2xl font-medium">Application under review</h2>
              <p className="mt-2 text-sm text-ink2">Store <span className="font-medium text-ink">{application.storeName}</span> is waiting for an admin decision. Status: <StatusBadge status={application.status} /></p>
              <p className="mt-3 text-sm text-ink2">Seller tools unlock automatically once you are approved — just log in again after approval.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="card space-y-5 p-8">
              {application?.status === "rejected" && (
                <p className="flex gap-2.5 rounded-lg border border-red/30 bg-red/5 px-4 py-3 text-sm text-red"><CircleX size={17} className="mt-0.5 shrink-0" />Your previous application was rejected{application.rejectionReason ? `: ${application.rejectionReason}` : ""}. You may apply again below.</p>
              )}
              <h2 className="font-display text-2xl font-medium">Seller application</h2>
              <div><label className="lbl" htmlFor="storeName">Store name</label><input id="storeName" name="storeName" required minLength={2} className="field" placeholder="e.g. Northlight Studio" /></div>
              <div><label className="lbl" htmlFor="storeDescription">Store description</label><textarea id="storeDescription" name="storeDescription" required minLength={20} rows={4} className="field" placeholder="What do you make, for whom, and in which tools?" /></div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label className="lbl" htmlFor="contactEmail">Contact email</label><input id="contactEmail" name="contactEmail" type="email" required defaultValue={user.email ?? ""} className="field" /></div>
                <div><label className="lbl" htmlFor="contactPhone">Contact phone</label><input id="contactPhone" name="contactPhone" required className="field" placeholder="+880…" /></div>
              </div>
              <div><label className="lbl" htmlFor="portfolioUrl">Portfolio URL</label><input id="portfolioUrl" name="portfolioUrl" type="url" className="field" placeholder="https://…" /></div>
              <button disabled={busy} className="btn btn-primary w-full !py-3">{busy ? "Submitting…" : "Submit application"}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
