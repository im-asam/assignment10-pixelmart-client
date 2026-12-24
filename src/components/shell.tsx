"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { ShoppingCart, Menu, X, LayoutGrid, LogOut, Mail, MapPin, Phone, Github, Linkedin, Youtube } from "lucide-react";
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
            {[{ Icon: Github, label: "GitHub", href: "https://github.com" }, { Icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" }, { Icon: Youtube, label: "YouTube", href: "https://youtube.com" }].map(({ Icon, label, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`PixelMart on ${label}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-paper/20 hover:border-teal hover:text-teal"><Icon size={16} strokeWidth={1.5} /></a>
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
