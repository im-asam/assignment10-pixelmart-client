"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { ShoppingCart, Menu, X, LayoutGrid, LogOut, Mail, MapPin, Phone } from "lucide-react";
import { useSession, signOut, roleHome } from "@/lib/auth-client";
import { useCart } from "./cart";
import { Avatar } from "./ui";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 grid-cols-2 gap-[3px] rounded-lg bg-ink p-[7px]" aria-hidden>
        <span className="rounded-[2px] bg-paper" /><span className="rounded-[2px] bg-teal" /><span className="rounded-[2px] bg-teal" /><span className="rounded-[2px] bg-paper" />
      </span>
      <span className={`font-display text-[22px] font-semibold tracking-tight ${dark ? "text-paper" : "text-ink"}`}>Pixel<span className="text-teal">Mart</span></span>
    </Link>
  );
}
const links = [ { href: "/", label: "Home" }, { href: "/explore", label: "Explore Products" }, { href: "/become-a-seller", label: "Become a Seller" }, { href: "/about", label: "About" } ];
export function Navbar() {
  const { data: session, isPending } = useSession();
  const cart = useCart(); const pathname = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false);
  const user = session?.user as { name?: string; image?: string; role?: string } | undefined;
  const logout = async () => { await signOut(); toast.success("Logged out"); setOpen(false); router.push("/"); router.refresh(); };
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="wrap flex h-[68px] items-center gap-6">
        <Logo />
        <nav className="ml-4 hidden items-center gap-6 lg:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className={`text-sm font-medium hover:text-teal-dark ${pathname === l.href ? "text-teal-dark" : "text-ink2"}`}>{l.label}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link href="/cart" aria-label="Cart" className="relative rounded-lg p-2 text-ink2 hover:bg-raised hover:text-ink">
            <ShoppingCart size={20} strokeWidth={1.5} />
            {cart.count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal px-1 font-mono text-[11px] text-white">{cart.count}</span>}
          </Link>
          {!isPending && !user && <>
            <Link href="/login" className="hidden text-sm font-medium text-ink2 hover:text-ink sm:block">Login</Link>
            <Link href="/register" className="btn btn-primary hidden !py-2.5 sm:inline-flex">Register</Link>
          </>}
          {!isPending && user && <>
            <Link href={roleHome(user.role)} className="btn btn-outline hidden !py-2.5 md:inline-flex"><LayoutGrid size={16} strokeWidth={1.5} /> Dashboard</Link>
            <span className="hidden items-center gap-2 sm:flex"><Avatar name={user.name} image={user.image} size={34} /><span className="hidden xl:block"><span className="block max-w-[130px] truncate text-sm font-medium leading-tight">{user.name}</span><span className="block font-mono text-[11px] capitalize text-muted">{user.role ?? "buyer"}</span></span></span>
            <button onClick={logout} className="hidden items-center gap-1.5 text-sm font-medium text-ink2 hover:text-ink md:flex"><LogOut size={16} strokeWidth={1.5} /> Logout</button>
          </>}
          <button className="rounded-lg p-2 hover:bg-raised lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-paper px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-raised">{l.label}</Link>)}
            {!user && <><Link href="/login" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-raised">Login</Link><Link href="/register" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-raised">Register</Link></>}
            {user && <><Link href={roleHome(user.role)} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-raised">Dashboard</Link><button onClick={logout} className="rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-raised">Logout</button></>}
          </div>
        </nav>
      )}
    </header>
  );
}
export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="wrap grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/65">A marketplace for digital work — templates, UI kits, graphics, e-books and source code from independent creators, delivered the moment you pay.</p>
          <div className="mt-6 flex gap-2">
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="PixelMart on X" className="flex h-9 w-9 items-center justify-center rounded-lg border border-paper/20 hover:border-teal hover:text-teal"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></a>
            {[
              { label: "GitHub", href: "https://github.com", path: "M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 1.28 1.06.41 2.24 0 1.6-.01 1.13.01 2.46 0 .24.16.53.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" },
              { label: "LinkedIn", href: "https://linkedin.com", path: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z" },
              { label: "YouTube", href: "https://youtube.com", path: "M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" },
            ].map(({ label, href, path }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`PixelMart on ${label}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-paper/20 hover:border-teal hover:text-teal"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={path} /></svg></a>
            ))}
          </div>
        </div>
        <div><h4 className="font-display text-lg font-medium">Quick links</h4><ul className="mt-4 space-y-2.5 text-sm text-paper/65">
          {[["Home","/"],["Explore Products","/explore"],["Become a Seller","/become-a-seller"],["About","/about"],["Contact","/contact"],["Cart","/cart"]].map(([l,h]) => <li key={h}><Link href={h} className="hover:text-paper">{l}</Link></li>)}
        </ul></div>
        <div><h4 className="font-display text-lg font-medium">Legal</h4><ul className="mt-4 space-y-2.5 text-sm text-paper/65">
          <li><Link href="/privacy" className="hover:text-paper">Privacy Policy</Link></li>
          <li><Link href="/terms" className="hover:text-paper">Terms &amp; Conditions</Link></li>
          <li><Link href="/login" className="hover:text-paper">Login</Link></li>
          <li><Link href="/register" className="hover:text-paper">Register</Link></li>
        </ul></div>
        <div><h4 className="font-display text-lg font-medium">Contact</h4><ul className="mt-4 space-y-3 text-sm text-paper/65">
          <li className="flex gap-2.5"><Mail size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" /> support@pixelmart.example</li>
          <li className="flex gap-2.5"><Phone size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" /> +880 1700-000000</li>
          <li className="flex gap-2.5"><MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" /> Cox&apos;s Bazar, Bangladesh</li>
        </ul></div>
      </div>
      <div className="border-t border-paper/15"><div className="wrap flex flex-wrap items-center justify-between gap-3 py-5 font-mono text-xs text-paper/50"><span>© {new Date().getFullYear()} PixelMart. All rights reserved.</span><span>Built for creators, priced like a tag on a shelf.</span></div></div>
    </footer>
  );
}
