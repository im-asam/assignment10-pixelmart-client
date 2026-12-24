import { StaticPage } from "@/components/static-page";
export const metadata = { title: "Terms & Conditions" };
export default function TermsPage() {
  return (
    <StaticPage index="Legal" title="Terms & Conditions" intro="The rules of the shelf — for buyers, sellers and admins. Last updated December 2026.">
      <section><h2>Accounts</h2><p className="mt-3">New accounts start as buyers. Seller access is granted only after an admin approves a seller application. Nobody may grant themselves seller or admin access; accounts that try may be blocked.</p></section>
      <section><h2>Buying</h2><p className="mt-3">Prices are in USD. Payment is processed by Stripe and verified on our server; downloads unlock only after verified payment. Digital products are licensed for your own projects — redistribution or resale of the raw files is not permitted.</p></section>
      <section><h2>Selling</h2><ul className="mt-3 space-y-2"><li>Products require admin approval before listing; editing important fields returns a product to pending review.</li><li>PixelMart takes a 10% commission on each verified sale; sellers keep 90%.</li><li>Only upload work you own or are licensed to sell. Infringing products will be rejected or removed.</li></ul></section>
      <section><h2>Reviews and moderation</h2><p className="mt-3">Only verified buyers may review, one review per product, and sellers may not review their own products. Admins may remove reviews or block accounts that break these rules, with a recorded reason.</p></section>
      <section><h2>Refunds</h2><p className="mt-3">Because files download instantly, refunds are considered case by case — for example if a file is corrupt or materially different from its description. Contact support with your order ID.</p></section>
    </StaticPage>
  );
}
