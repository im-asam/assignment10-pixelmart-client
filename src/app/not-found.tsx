import Link from "next/link";
import { Navbar, Footer } from "@/components/shell";
export default function NotFound() {
  return (
    <><Navbar /><main className="wrap flex flex-col items-center py-28 text-center">
      <p className="font-mono text-6xl font-medium text-teal">404</p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight">Nothing on this shelf</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink2">The page you asked for does not exist, or the product was removed from the catalogue.</p>
      <div className="mt-7 flex gap-3"><Link href="/" className="btn btn-primary">Back home</Link><Link href="/explore" className="btn btn-outline">Explore products</Link></div>
    </main><Footer /></>
  );
}
