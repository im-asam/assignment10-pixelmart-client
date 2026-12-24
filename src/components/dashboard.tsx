"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { LayoutDashboard, ShoppingBag, Star, Download, Heart, UserRound, Package, PlusCircle, ReceiptText, Wallet, ShieldCheck, Users, Store, ClipboardList, CreditCard, MessageSquareWarning, Menu, X, LogOut, ArrowLeft, Ban } from "lucide-react";
import { useSession, signOut, type Role } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { Logo } from "./shell";
import { Avatar, Spinner, EmptyState } from "./ui";

export const navByRole: Record<Role, { href: string; label: string; Icon: typeof LayoutDashboard }[]> = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", Icon: LayoutDashboard },
    { href: "/dashboard/buyer/purchases", label: "My purchases", Icon: ShoppingBag },
    { href: "/dashboard/buyer/downloads", label: "Downloads", Icon: Download },
    { href: "/dashboard/buyer/reviews", label: "My reviews", Icon: Star },
    { href: "/dashboard/buyer/wishlist", label: "Wishlist", Icon: Heart },
    { href: "/dashboard/buyer/profile", label: "Profile", Icon: UserRound },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", Icon: LayoutDashboard },
    { href: "/dashboard/seller/products", label: "My products", Icon: Package },
    { href: "/dashboard/seller/products/add", label: "Add product", Icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "Sales", Icon: ReceiptText },
    { href: "/dashboard/seller/earnings", label: "Earnings", Icon: Wallet },
    { href: "/dashboard/seller/reviews", label: "Reviews", Icon: Star },
    { href: "/dashboard/seller/profile", label: "Profile", Icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", Icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", Icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller applications", Icon: Store },
    { href: "/dashboard/admin/products", label: "Products", Icon: Package },
    { href: "/dashboard/admin/orders", label: "Orders", Icon: ClipboardList },
    { href: "/dashboard/admin/payments", label: "Payments", Icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", Icon: MessageSquareWarning },
  ],
};
const titles: Record<string, string> = {
  "/dashboard/buyer": "Buyer overview", "/dashboard/buyer/purchases": "My purchases", "/dashboard/buyer/downloads": "Downloads",
  "/dashboard/buyer/reviews": "My reviews", "/dashboard/buyer/wishlist": "Wishlist", "/dashboard/buyer/profile": "Profile",
  "/dashboard/seller": "Seller overview", "/dashboard/seller/products": "My products", "/dashboard/seller/products/add": "Add product",
  "/dashboard/seller/sales": "Sales", "/dashboard/seller/earnings": "Earnings", "/dashboard/seller/reviews": "Product reviews", "/dashboard/seller/profile": "Seller profile",
  "/dashboard/admin": "Admin overview", "/dashboard/admin/users": "User management", "/dashboard/admin/sellers": "Seller applications",
  "/dashboard/admin/products": "Product management", "/dashboard/admin/orders": "Order management", "/dashboard/admin/payments": "Payment management", "/dashboard/admin/reviews": "Review moderation",
};

/** Role-guarded dashboard shell. Waits for the session — never flashes login on reload. */
export function DashboardShell({ role, children }: { role: Role; children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const pathname = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false);
  const user = session?.user as { name?: string; email?: string; image?: string; role?: string; status?: string } | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    else if (user.role !== role) router.replace("/unauthorized");
  }, [isPending, user, role, pathname, router]);

  if (isPending || !user || user.role !== role) {
    return <div className="flex min-h-screen items-center justify-center bg-paper"><Spinner label="Loading your dashboard" /></div>;
  }
  const title = titles[pathname] ?? (pathname.includes("/edit") ? "Edit product" : pathname.includes("/purchases/") ? "Order details" : "Dashboard");
  const nav = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-5 py-5"><Logo /></div>
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <Avatar name={user.name} image={user.image} size={42} />
        <div className="min-w-0"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate font-mono text-[11px] capitalize text-muted">{role} · {user.email}</p></div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navByRole[role].map(({ href, label, Icon }) => {
          const active = href === `/dashboard/${role}` ? pathname === href : pathname.startsWith(href) && !(href.endsWith("/products") && pathname.endsWith("/products/add"));
          return <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${active ? "bg-teal-soft font-medium text-teal-dark" : "text-ink2 hover:bg-raised hover:text-ink"}`}><Icon size={17} strokeWidth={1.5} />{label}</Link>;
        })}
      </nav>
      <div className="space-y-1 border-t border-line px-3 py-4">
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink2 hover:bg-raised"><ArrowLeft size={17} strokeWidth={1.5} /> Back to store</Link>
        <button onClick={async () => { await signOut(); toast.success("Logged out"); router.push("/"); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-ink2 hover:bg-raised"><LogOut size={17} strokeWidth={1.5} /> Logout</button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-card lg:block">{nav}</aside>
      {open && <div className="fixed inset-0 z-50 bg-ink/50 lg:hidden" onClick={() => setOpen(false)}><aside className="h-full w-[280px] bg-card" onClick={(e) => e.stopPropagation()}>{nav}</aside></div>}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-paper/95 px-5 backdrop-blur md:px-8">
          <button className="rounded-lg p-2 hover:bg-raised lg:hidden" onClick={() => setOpen(true)} aria-label="Open dashboard menu"><Menu size={20} /></button>
          <h1 className="font-display text-xl font-medium md:text-2xl">{title}</h1>
          <span className="ml-auto hidden items-center gap-2.5 sm:flex"><Avatar name={user.name} image={user.image} size={32} /><span className="text-sm font-medium">{user.name}</span><span className="tag capitalize">{role}</span></span>
        </header>
        <main className="mx-auto max-w-[1200px] px-5 py-8 md:px-8">
          {user.status === "blocked" ? (
            <EmptyState title="Your account is blocked" sub="Blocked accounts cannot purchase, sell, upload or use dashboard features. Contact support@pixelmart.example if you believe this is a mistake." />
          ) : children}
        </main>
      </div>
    </div>
  );
}

/** Fetch an authenticated endpoint with loading + error states. */
export function useApi<T>(path: string, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true; setLoading(true); setError("");
    api<T>(path, { auth: true })
      .then((d) => { if (live) setData(d); })
      .catch((e) => { if (live) setError(e instanceof Error ? e.message : "Request failed"); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, tick, ...deps]);
  return { data, error, loading, reload: () => setTick((t) => t + 1) };
}
export function ApiState({ loading, error, reload, children }: { loading: boolean; error: string; reload: () => void; children: ReactNode }) {
  if (loading) return <Spinner label="Loading dashboard data" />;
  if (error) return <EmptyState title="Could not load this data" sub={error} action={<button onClick={reload} className="btn btn-primary">Try again</button>} />;
  return <>{children}</>;
}
export { Ban, ShieldCheck, X };
