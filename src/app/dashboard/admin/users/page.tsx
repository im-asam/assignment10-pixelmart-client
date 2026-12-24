"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Search, Eye, Ban, CircleCheck } from "lucide-react";
import { useApi, ApiState } from "@/components/dashboard";
import { StatusBadge, EmptyState, Pagination, Avatar, Modal } from "@/components/ui";
import { api } from "@/lib/api";
import type { ApiUser } from "@/lib/types";
import { fmtDate, cap } from "@/lib/types";

export default function AdminUsers() {
  const [search, setSearch] = useState(""); const [role, setRole] = useState(""); const [status, setStatus] = useState(""); const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<ApiUser | null>(null);
  const q = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) q.set("search", search); if (role) q.set("role", role); if (status) q.set("status", status);
  const { data, error, loading, reload } = useApi<{ users: ApiUser[]; total: number; totalPages: number }>(`/api/admin/users?${q}`);
  const uid = (u: ApiUser) => (u._id ?? u.id) as string;
  const changeRole = async (u: ApiUser, newRole: string) => {
    if (newRole === u.role) return;
    if (!confirm(`Change ${u.name}'s role from ${cap(u.role)} to ${cap(newRole)}?`)) { reload(); return; }
    try { await api(`/api/admin/users/${uid(u)}/role`, { method: "PATCH", auth: true, body: { role: newRole } }); toast.success(`${u.name} is now a ${newRole}`); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Role change failed"); reload(); }
  };
  const toggleBlock = async (u: ApiUser) => {
    const blocked = u.status !== "blocked";
    if (!confirm(blocked ? `Block ${u.name}? They lose access to purchasing, selling, uploads and dashboards.` : `Unblock ${u.name}?`)) return;
    try { await api(`/api/admin/users/${uid(u)}/block`, { method: "PATCH", auth: true, body: { blocked } }); toast.success(blocked ? `${u.name} blocked` : `${u.name} unblocked`); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Update failed"); }
  };
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <span className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name or email" className="field !w-64 !pl-9" aria-label="Search users" />
        </span>
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="field !w-auto" aria-label="Filter by role">
          <option value="">All roles</option><option value="buyer">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option>
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="field !w-auto" aria-label="Filter by status">
          <option value="">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option>
        </select>
        {data && <span className="ml-auto self-center font-mono text-sm text-ink2">{data.total} users</span>}
      </div>
      <ApiState loading={loading} error={error} reload={reload}>
        {data && (data.users.length === 0
          ? <EmptyState title="No users match" sub="Try a different search or filter." />
          : <>
              <div className="card overflow-x-auto"><table className="tbl min-w-[840px]">
                <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Account status</th><th>Registered</th><th>Actions</th></tr></thead>
                <tbody>{data.users.map((u) => (
                  <tr key={uid(u)}>
                    <td><span className="flex items-center gap-3"><Avatar name={u.name} image={u.image} size={34} /><span className="font-medium">{u.name}</span></span></td>
                    <td className="text-ink2">{u.email}</td>
                    <td><select value={u.role} onChange={(e) => changeRole(u, e.target.value)} className="field !w-auto !px-2.5 !py-1.5 !text-[13px]" aria-label={`Role for ${u.name}`}>
                      <option value="buyer">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option></select></td>
                    <td><StatusBadge status={u.status} /></td>
                    <td className="whitespace-nowrap text-ink2">{fmtDate(u.createdAt)}</td>
                    <td><span className="flex items-center gap-3">
                      <button onClick={() => setViewing(u)} title="View details" className="text-ink2 hover:text-teal"><Eye size={17} strokeWidth={1.5} /></button>
                      {u.status === "blocked"
                        ? <button onClick={() => toggleBlock(u)} className="flex items-center gap-1.5 text-sm font-medium text-teal"><CircleCheck size={15} /> Unblock</button>
                        : <button onClick={() => toggleBlock(u)} className="flex items-center gap-1.5 text-sm font-medium text-red"><Ban size={15} /> Block</button>}
                    </span></td>
                  </tr>
                ))}</tbody></table></div>
              <Pagination page={page} totalPages={data.totalPages} onPage={setPage} />
            </>)}
      </ApiState>
      <Modal open={!!viewing} title="User details" onClose={() => setViewing(null)}>
        {viewing && <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3"><Avatar name={viewing.name} image={viewing.image} size={48} /><div><p className="font-display text-lg font-medium">{viewing.name}</p><p className="text-ink2">{viewing.email}</p></div></div>
          <dl className="space-y-2.5 border-t border-line pt-4">
            <div className="flex justify-between"><dt className="text-ink2">Role</dt><dd className="capitalize">{viewing.role}</dd></div>
            <div className="flex justify-between"><dt className="text-ink2">Status</dt><dd><StatusBadge status={viewing.status} /></dd></div>
            <div className="flex justify-between"><dt className="text-ink2">Phone</dt><dd>{viewing.phone || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-ink2">Registered</dt><dd>{fmtDate(viewing.createdAt)}</dd></div>
            {viewing.sellerApplication?.storeName && <div className="flex justify-between"><dt className="text-ink2">Store</dt><dd>{viewing.sellerApplication.storeName} ({viewing.sellerApplication.status})</dd></div>}
          </dl>
          {viewing.bio && <p className="border-t border-line pt-4 leading-relaxed text-ink2">{viewing.bio}</p>}
        </div>}
      </Modal>
    </>
  );
}
