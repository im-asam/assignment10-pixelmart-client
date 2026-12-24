# PixelMart — Digital Product Marketplace (Client)

PixelMart is a multi-vendor digital marketplace where independent creators publish and sell website templates, UI kits, source-code packages, graphics, illustrations, e-books and presentation templates, and buyers discover, purchase and securely download them.

**Live URL:** https://assignment10-pixelmart-client.vercel.app

## Key features

- **Public marketplace** — hero search that redirects to Explore with the keyword in the URL, catalogue index by category, 6 featured products, trending (by sales), featured creators, why-choose, dynamic verified reviews, recently added, how-it-works and become-a-seller sections, with subtle Framer Motion entrance/hover animation.
- **AI product recommendations** — describe what you are building; the Express backend reads the live catalogue and returns matching approved products with an explanation, loading and error states included.
- **Explore** — server-side search, category / price-range / rating / file-type filters, four sort orders and pagination, all driven by URL query parameters with a proper empty state.
- **Product details** — image gallery, full product information, Buy Now / Add to Cart / Wishlist, guest-to-login redirect that returns to the product, verified-purchase reviews with edit/delete for your own review, and related products.
- **Auth & RBAC** — Better Auth with the MongoDB adapter (users collection), email/password plus Google when configured, JWT plugin for API calls, buyer role by default, role-aware dashboards, blocked-account handling, and no login flash on reload of private routes.
- **Cart & checkout** — localStorage cart with quantities and an order summary (subtotal, discount, final amount); checkout is created and verified by the Express backend through Stripe, with success / failed / cancelled pages.
- **Buyer dashboard** — overview stats, purchases with order + transaction details, secure downloads, review management, wishlist and profile editing.
- **Seller dashboard** — overview with monthly earnings chart and best sellers, product management (status, rejection reasons, archive), add/edit product with category dropdown and private storage key, sales with 10% commission split, earnings history, review filtering and profile.
- **Admin dashboard** — platform stats with revenue / registration / category charts, user management (search, role change, block/unblock), seller application approval, product approval with required rejection reasons, order and payment auditing, and review moderation.
- **Become a Seller** — private application form with pending / approved / rejected status; approval automatically promotes the account to Seller.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Better Auth + MongoDB adapter + JWT plugin
- Framer Motion, Lucide icons, React Hot Toast
- Stripe Checkout (initiated and verified by the Express server)
- imgbb for optional profile/product image uploads

## npm packages

`next`, `react`, `react-dom`, `better-auth`, `@better-auth/mongo-adapter`, `mongodb`, `framer-motion`, `lucide-react`, `react-hot-toast`, `tailwindcss`, `@tailwindcss/turbopack`, `typescript`, `eslint`, `eslint-config-next`

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (Better Auth users/sessions) |
| `BETTER_AUTH_SECRET` | Better Auth secret |
| `BETTER_AUTH_URL` | Client origin, e.g. `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | Express API origin, e.g. `http://localhost:5050` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google sign-in |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional image uploads |

## Run locally

```bash
npm install
npm run dev   # http://localhost:3000
```

Start the PixelMart server first (or run the seed after both are up — demo accounts are created through this client's sign-up endpoint). Every page degrades gracefully with empty/error states if the API is unreachable.

## Demo accounts

Created by the server seed script: `admin@pixelmart.com`, `seller@pixelmart.com`, `buyer@pixelmart.com` (passwords documented in the server seed output).
