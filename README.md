# ArtisanLink - Global Local Crafts Showcase

ArtisanLink is a full-stack web application that allows local artisans from any country to showcase their handmade crafts to a global audience.

## 👥 Team Members (W03 Team)

- Samar El Jawabry
- Shania Esguerra
- Martha Itohan Otasowie
- Daniel Paulino

## 🛠️ Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** MongoDB
- **Authentication:** GitHub OAuth

## 🚀 Local Development Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/sameljawabryBYUI/artisan-link.git
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Environment Variables:**
   Copy `.env.example` to `.env.local` and fill in every value. See [Authentication](#-authentication) for the GitHub keys and `SESSION_SECRET`.

   ```bash
   cp .env.example .env.local
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 with your browser to see the result.

## Deployment Instructions

**Production URL:** [https://artisan-link-green.vercel.app/](https://artisan-link-green.vercel.app/) (hosted on Vercel).

### Prepare external services

- In MongoDB Atlas, create or select a cluster, create a database user, and obtain a connection string that ends in `/artisanLink`.
- Configure Atlas Network Access to allow only the application's required sources. Do not leave `0.0.0.0/0` enabled in production.
- Create a production GitHub OAuth App with:
  - Homepage URL: `https://artisan-link-green.vercel.app`
  - Authorization callback URL: `https://artisan-link-green.vercel.app/api/auth/github/callback`

### Configure Vercel

Import `sameljawabryBYUI/artisan-link` into Vercel and use these project settings:

- Framework preset: **Next.js**
- Root directory: repository root
- Install command: `npm install`
- Build command: `npm run build`
- Production branch: `main`

Set these environment variables for the **Production** environment:

- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `SESSION_SECRET` (at least 32 random characters)
- `MONGODB_URI` (the MongoDB connection string ending in `/artisanLink`)
- `APP_URL=https://artisan-link-green.vercel.app`

Generate a session secret locally with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Configure Preview or Development environment variables only when those environments have suitable database access and matching GitHub OAuth callback URLs. GitHub OAuth Apps support one callback URL each, so preview deployments may need their own OAuth Apps. Do not use `AUTH_SECRET`; the app does not use it unless authentication code is changed to support it.

### Deploy and verify

Push changes to the configured production branch and deploy through Vercel. If the production domain changes, update `APP_URL` and the GitHub OAuth URLs, then redeploy after changing environment variables.

Verify the deployed app by testing:

- Homepage, product listing, and product details
- GitHub sign-in and sign-out
- Buyer-to-artisan role change
- Artisan product creation, editing, and deletion
- Orders and checkout
- MongoDB persistence across requests
- Direct navigation to protected dashboard routes

Keep environment variable values and OAuth secrets out of the repository. The production OAuth callback URL must match the URL configured in the GitHub OAuth App.

## 🔐 Authentication

Artisans sign in with GitHub. Visitors can browse without an account.

### Set up sign-in locally

1. Create a GitHub OAuth App: **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/github/callback`
2. Copy the **Client ID**, click **Generate a new client secret**, and copy the secret (GitHub shows it only once).
3. Fill in `.env.local`:

   | Variable               | Value                                                                                             |
   | ---------------------- | ------------------------------------------------------------------------------------------------- |
   | `GITHUB_CLIENT_ID`     | The Client ID from step 2                                                                         |
   | `GITHUB_CLIENT_SECRET` | The client secret from step 2                                                                     |
   | `SESSION_SECRET`       | 32+ random characters: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `MONGODB_URI`          | The team's MongoDB connection string, ending in `/artisanLink`                                    |
   | `APP_URL`              | Leave empty locally; set it to the public URL in production                                       |

4. Restart `npm run dev` (Next.js reads `.env.local` only at startup).

A deployed app needs its **own** OAuth App, because each one allows a single callback URL: use `https://<your-domain>/api/auth/github/callback`.

### How it behaves

- **Sign in:** `/login` → GitHub → back to the page you came from (`/login?callbackUrl=/dashboard/products` returns you to the dashboard).
- **Account:** the first sign-in creates a `User` in MongoDB with role `buyer`. Later sign-ins update the name and avatar and keep the role.
- **Session:** an encrypted, HTTP-only cookie that lasts **7 days**. The GitHub token is never stored.
- **Sign out:** the header menu → **Sign out** clears the cookie and returns you to Home.

### Which helper to use

All helpers are in `lib/auth.ts`.

| Where                                                      | Helper                                        | Returns                                                      |
| ---------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------ |
| Pages and components (render inside `<Suspense>`)          | `getCurrentUser()`                            | The signed-in user, or `null`                                |
| Pages that require sign-in, e.g. `/dashboard/products`     | `requireUser('/dashboard/products')`          | The user; visitors are sent to `/login` and brought back     |
| API routes and Server Actions                              | `getSessionUser()`                            | The signed-in user, or `null` (answer `401` when `null`)     |
| API routes that require an artisan                         | `requireArtisan()` in `lib/product-auth.ts`   | The artisan's MongoDB id and name, or a `401`/`403` response |
| Pages that require an artisan (render inside `<Suspense>`) | `getArtisanAccess()` in `lib/product-auth.ts` | `signed-out`, `not-artisan` or `artisan`, plus the user      |

New accounts start as `buyer`. A buyer who opens `/dashboard` sees a **Start selling** button; it runs the `becomeArtisan` Server Action (`lib/actions/artisan.ts`), which sets the role to `artisan` (FR-002). Don't call `requireArtisan()` in a page or layout: its direct session read fails while rendering with Cache Components.

The user object has `id` (GitHub id, the same value as `githubId` in MongoDB), `login`, `name` and `avatarUrl`.

### Troubleshooting

| What you see                                                  | Fix                                                                                                                                                                    |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "GitHub sign-in is not set up on this server yet"             | `GITHUB_CLIENT_ID` or `GITHUB_CLIENT_SECRET` is missing; restart `npm run dev` after adding them                                                                       |
| "We signed you in with GitHub but couldn't save your account" | Check `MONGODB_URI`. If the terminal says `querySrv ECONNREFUSED` (common on Windows), use Atlas's standard `mongodb://` connection string instead of `mongodb+srv://` |
| Product API answers `403 Artisan access required`             | Your account is still a buyer. Open `/dashboard/products` and click **Start selling** to become an artisan                                                             |

## API Notes

The API is implemented with Next.js Route Handlers and uses MongoDB for product and order data. Product and catalog reads are public; write operations require the appropriate signed-in role.

| Route                       | Methods           | Access                             | Purpose                                                                          |
| --------------------------- | ----------------- | ---------------------------------- | -------------------------------------------------------------------------------- |
| `/api/categories`           | `GET`             | Public                             | List product categories.                                                         |
| `/api/countries`            | `GET`             | Public                             | List countries represented by products.                                          |
| `/api/products`             | `GET`             | Public                             | List products; optionally filter with `category` and `country` query parameters. |
| `/api/products`             | `POST`            | Artisan                            | Create a product listing.                                                        |
| `/api/products/[productId]` | `GET`             | Public                             | Retrieve a product.                                                              |
| `/api/products/[productId]` | `PATCH`, `DELETE` | Owning artisan                     | Update or delete a product listing.                                              |
| `/api/products/mine`        | `GET`             | Artisan                            | List the signed-in artisan's products.                                           |
| `/api/orders`               | `GET`             | Signed-in user                     | List the signed-in user's purchases ("My orders").                               |
| `/api/orders?view=sales`    | `GET`             | Artisan                            | List orders placed for the signed-in artisan's products ("Orders received").     |
| `/api/orders`               | `POST`            | Signed-in user                     | Order a product. Artisans can buy too, but not their own products (`400`).       |
| `/api/orders/[orderId]`     | `GET`             | Order's buyer or product's artisan | Retrieve an order.                                                               |
| `/api/orders/[orderId]`     | `PATCH`           | Product's artisan                  | Update an order's status: `pending`, `shipped` or `completed`.                   |
| `/api/orders/[orderId]`     | `DELETE`          | Order's buyer                      | Cancel an order while it is still `pending` (`409` otherwise).                   |

Protected routes use the app's session cookie. Artisan-only product actions verify both the artisan role and product ownership. Order access is limited to the buyer or the artisan who owns the ordered product; anyone else gets `404`, so order IDs aren't revealed.

The role only controls selling: every signed-in user can browse and buy, and `artisan` additionally unlocks the dashboard (`/dashboard/products` and `/dashboard/orders`).

## Known Issues and Opportunities

- **Product images aren't uploaded yet:** the product form previews a photo but doesn't store it, so products show a category illustration ("Photo coming soon"). The API already accepts an `imageUrl`; the planned fix uploads files to Vercel Blob and saves the returned URL.
- **Categories are free text:** artisans type the category, so similar values ("textile", "textiles") can appear as separate filters. A fixed list shared by the form and the API would keep the catalog filters clean (FR-006).
- **No online payment:** placing an order reserves the piece; the artisan and buyer arrange payment and delivery directly (WhatsApp or email). This is intentional for the current scope.
- **Resolved:** duplicate database helpers and models were consolidated into `lib/mongoose.ts` and `models/` ([#35](https://github.com/sameljawabryBYUI/artisan-link/issues/35)), and the private checkout and orders pages now have titles and are marked `noindex` ([#34](https://github.com/sameljawabryBYUI/artisan-link/issues/34)). The unused NextAuth setup was removed.

## Lighthouse and CSS Overview Evidence

Mobile Lighthouse scores vary by route; data-fetching pages score lower than the other tested pages.

### Lighthouse (Mobile)

| Category       | Observed score                                               |
| -------------- | ------------------------------------------------------------ |
| Performance    | 76 on data-fetching product pages; 96+ on other tested pages |
| Accessibility  | 98–100 on most tested pages                                  |
| Best Practices | 100                                                          |
| SEO            | 63–100, depending on the page                                |

**Strongest and weakest categories:** Best Practices is strongest at 100, while SEO is weakest, ranging from 63 to 100 across tested pages. The lower SEO scores come from private pages (the dashboard, checkout and orders), which are intentionally marked `noindex`; the public pages we tested score 100.

A follow-up mobile run on the live site in incognito mode (2026-12-05) scored:

| Page        | Performance | Accessibility                                 | Best Practices | SEO |
| ----------- | ----------- | --------------------------------------------- | -------------- | --- |
| `/`         | 97          | 100                                           | 100            | 100 |
| `/products` | 91          | 98 (heading order; fixed in the next release) | 100            | 100 |
| `/login`    | 97          | 100                                           | 100            | 100 |

### CSS Overview (Color Contrast)

**Audit date:** 2026-12-04

| Check    | Result                                              | Status                      |
| -------- | --------------------------------------------------- | --------------------------- |
| WCAG AA  | 0 errors; all three flagged text elements pass AA.  | Pass                        |
| WCAG AAA | 3 text elements flagged at a 6.15:1 contrast ratio. | Optional (AA is the target) |

![CSS Overview report showing three text contrast flags](docs/screenshots/css-overview-contrast.png)

**Finding:** The shared muted text color `#586274` affects multiple elements across pages and is responsible for the AAA contrast flags.

**Decision:** Keep `#586274`. At 6.15:1 it passes WCAG AA (4.5:1) for all text, which is the project's target, and it is the shared `muted` design token, so changing it would shift the palette on every page. AAA (7:1) is optional.

## 🏷️ Page Metadata

The root layout (`app/layout.tsx`) sets the site-wide metadata: the title pattern `%s | ArtisanLink`, the default description, `metadataBase` and the Open Graph and Twitter defaults. `app/opengraph-image.tsx` generates the link preview image for every page.

Each page only sets its own title and description:

```tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Products', // shown as "Products | ArtisanLink"
  description: 'Browse handmade crafts by category and country.',
};
```

- **Pages built from data** (`/products/[id]`, `/artisans/[id]`) export `generateMetadata()` and return the product or artisan name as `title`.
- **Private pages** (dashboard, checkout, orders) add `robots: { index: false }`.
- **A custom preview image** for one page: add `openGraph: { images: ['/path-or-url'] }` to that page's metadata.
