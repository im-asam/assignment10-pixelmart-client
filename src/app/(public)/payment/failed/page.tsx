import Link from "next/link";
import { XCircle } from "lucide-react";
export const metadata = { title: "Payment failed" };
export default function PaymentFailedPage() {
  return (
    <div className="wrap flex flex-col items-center py-24 text-center">
      <XCircle size={48} strokeWidth={1.5} className="text-red" />
      <p className="mt-5 font-mono text-xs text-red">Payment failed</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">That payment did not go through</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink2">No download was unlocked and your cart is untouched. Check your card details or try another payment method.</p>
      <div className="mt-8 flex gap-3"><Link href="/checkout" className="btn btn-primary !px-6">Try checkout again</Link><Link href="/cart" className="btn btn-outline">Back to cart</Link></div>
    </div>
  );
}
