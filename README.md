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
| Product API answers `403 Artisan access required`             | Your user's `role` is `buyer`. Set it to `artisan` in MongoDB (`artisanLink` → `users`)                                                                                |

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
