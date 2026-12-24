"use client";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { BadgeCheck, CircleX, ExternalLink } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { StatusBadge, EmptyState, Avatar, Modal } from "@/components/ui";
import { api } from "@/lib/api";
import { fmtDate } from "@/lib/types";

interface Application { userId: string; name: string; email: string; image?: string; storeName: string; storeDescription?: string; contactEmail?: string; contactPhone?: string; portfolioUrl?: string; status: string; appliedAt?: string; rejectionReason?: string; }
export default function AdminSellers() {
  const [status, setStatus] = useState("pending");
  const [rejecting, setRejecting] = useState<Application | null>(null);
  const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false);
  const { data, error, loading, reload } = useApi<{ applications: Application[] }>(`/api/admin/seller-applications${status ? `?status=${status}` : ""}`);
  const act = async (app: Application, action: "approve" | "reject", rejectionReason?: string) => {
    setBusy(true);
    try {
      await api(`/api/admin/seller-applications/${app.userId}`, { method: "PATCH", auth: true, body: { action, reason: rejectionReason } });
      toast.success(action === "approve" ? `${app.storeName} approved — role is now Seller` : `${app.storeName} rejected`);
      setRejecting(null); setReason(""); reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Action failed"); }
    finally { setBusy(false); }
  };
  const submitReject = (e: FormEvent) => { e.preventDefault(); if (rejecting) act(rejecting, "reject", reason.trim()); };
  return (
    <>
      <div className="mb-6 flex gap-2">
        {["pending", "approved", "rejected", ""].map((s) => (
          <button key={s || "all"} onClick={() => setStatus(s)} className={`rounded-lg border px-3.5 py-2 text-sm capitalize ${status === s ? "border-teal bg-teal text-white" : "border-line2 hover:border-ink"}`}>{s || "All"}</button>
        ))}
      </div>
      <ApiState loading={loading} error={error} reload={reload}>
        {data && (data.applications.length === 0
          ? <EmptyState title="No applications here" sub={status === "pending" ? "New seller applications will wait here for your decision." : "Nothing matches this filter."} />
          : <div className="grid gap-6 lg:grid-cols-2">{data.applications.map((a) => (
              <article key={a.userId} className="card flex flex-col p-6">
                <div className="flex items-start gap-3">
                  <Avatar name={a.name} image={a.image} size={44} />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-xl font-medium">{a.storeName}</h3>
                    <p className="truncate text-sm text-ink2">{a.name} · {a.email}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                {a.storeDescription && <p className="mt-4 flex-1 text-sm leading-relaxed text-ink2">{a.storeDescription}</p>}
                <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm text-ink2">
                  <div className="flex justify-between gap-3"><dt>Contact</dt><dd className="text-right">{a.contactEmail || "—"}{a.contactPhone ? ` · ${a.contactPhone}` : ""}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Applied</dt><dd>{fmtDate(a.appliedAt)}</dd></div>
                  {a.portfolioUrl && <div className="flex justify-between gap-3"><dt>Portfolio</dt><dd><a href={a.portfolioUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium text-teal hover:underline">Open <ExternalLink size={13} /></a></dd></div>}
                  {a.status === "rejected" && a.rejectionReason && <div className="flex justify-between gap-3"><dt>Reason</dt><dd className="text-right text-red">{a.rejectionReason}</dd></div>}
                </dl>
                {a.status === "pending" && (
                  <div className="mt-5 flex gap-3">
                    <button disabled={busy} onClick={() => act(a, "approve")} className="btn btn-primary flex-1"><BadgeCheck size={16} /> Approve seller</button>
                    <button disabled={busy} onClick={() => setRejecting(a)} className="btn btn-outline flex-1 text-red"><CircleX size={16} /> Reject</button>
                  </div>
                )}
              </article>
            ))}</div>)}
      </ApiState>
      <Modal open={!!rejecting} title="Reject seller application" onClose={() => setRejecting(null)}>
        <form onSubmit={submitReject} className="space-y-4">
          <p className="text-sm text-ink2">The applicant sees this reason and may apply again.</p>
          <div><label className="lbl" htmlFor="reason">Rejection reason</label><textarea id="reason" required minLength={5} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="field" placeholder="e.g. Portfolio link does not show original work." /></div>
          <button disabled={busy} className="btn w-full bg-red text-white hover:bg-red/90">{busy ? "Rejecting…" : "Reject application"}</button>
        </form>
      </Modal>
    </>
  );
}
