import Link from "next/link";
import { CircleSlash } from "lucide-react";
export const metadata = { title: "Payment cancelled" };
export default function PaymentCancelledPage() {
  return (
    <div className="wrap flex flex-col items-center py-24 text-center">
      <CircleSlash size={48} strokeWidth={1.5} className="text-amber" />
      <p className="mt-5 font-mono text-xs text-amber">Payment cancelled</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Checkout cancelled — nothing charged</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink2">Your cart is exactly as you left it. Come back whenever you are ready.</p>
      <div className="mt-8 flex gap-3"><Link href="/cart" className="btn btn-primary !px-6">Return to cart</Link><Link href="/explore" className="btn btn-outline">Keep browsing</Link></div>
    </div>
  );
}
