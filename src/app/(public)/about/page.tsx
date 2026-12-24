import Link from "next/link";
import { StaticPage } from "@/components/static-page";
export const metadata = { title: "About" };
export default function AboutPage() {
  return (
    <StaticPage index="About PixelMart" title="A shelf for digital work" intro="PixelMart is a multi-vendor marketplace where independent creators publish templates, UI kits, graphics, e-books and source code — and buyers download them the moment payment is verified.">
      <section><h2>Why we built it</h2><p className="mt-3">Good digital assets are scattered across personal sites and social posts, with no consistent pricing, reviews or delivery. PixelMart puts them on one shelf: every product shows its file type, size, rating and sales count up front, and every listing is reviewed by an admin before it appears.</p></section>
      <section><h2>How selling works</h2><p className="mt-3">Any registered buyer can apply to become a seller. Once approved, sellers publish products for review, track sales and earnings in their dashboard, and keep 90% of every sale — the platform takes a flat 10% commission, shown on every sales row.</p></section>
      <section><h2>How buying works</h2><p className="mt-3">Checkout is handled by Stripe and verified on our server before anything unlocks. Purchased files live in your library, ready to download again whenever you need them, and only verified buyers can review a product.</p></section>
      <div className="flex flex-wrap gap-3 pt-2"><Link href="/explore" className="btn btn-primary">Explore products</Link><Link href="/become-a-seller" className="btn btn-outline">Become a seller</Link></div>
    </StaticPage>
  );
}
