import { StaticPage } from "@/components/static-page";
export const metadata = { title: "Privacy Policy" };
export default function PrivacyPage() {
  return (
    <StaticPage index="Legal" title="Privacy Policy" intro="What PixelMart collects, why, and what we never do with it. Last updated December 2026.">
      <section><h2>What we collect</h2><ul className="mt-3 space-y-2"><li>Account details: name, email, profile photo, and optional phone and bio.</li><li>Order records: products purchased, amounts, and Stripe payment references. Card numbers never touch our servers.</li><li>Seller application details and product listings you submit.</li><li>Reviews, wishlist items and download history tied to your account.</li></ul></section>
      <section><h2>How we use it</h2><p className="mt-3">To run your account, deliver purchased files, calculate seller earnings, moderate listings and reviews, and prevent abuse — including blocking accounts that violate the terms.</p></section>
      <section><h2>What we never do</h2><p className="mt-3">We do not sell personal data, we do not expose seller product files publicly, and we do not show your email to other buyers. Seller store names and published products are public by design.</p></section>
      <section><h2>Your choices</h2><p className="mt-3">You can update your profile at any time from your dashboard. To request account deletion or a copy of your data, contact support@pixelmart.example.</p></section>
    </StaticPage>
  );
}
