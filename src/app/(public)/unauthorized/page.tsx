import Link from "next/link";
import { LockKeyhole } from "lucide-react";
export const metadata = { title: "Unauthorized" };
export default function UnauthorizedPage() {
  return (
    <div className="wrap flex flex-col items-center py-24 text-center">
      <LockKeyhole size={40} strokeWidth={1.5} className="text-teal" />
      <p className="mt-5 font-mono text-xs text-muted">403 — Unauthorized</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">This shelf is not yours to open</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink2">Your account role does not include this area. If you believe this is a mistake, contact support or apply to become a seller.</p>
      <div className="mt-7 flex gap-3"><Link href="/" className="btn btn-primary">Back home</Link><Link href="/become-a-seller" className="btn btn-outline">Become a seller</Link></div>
    </div>
  );
}
