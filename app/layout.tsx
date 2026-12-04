import type { Metadata } from 'next';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import { Header } from '@/app/ui/header';
import { Footer } from '@/app/ui/footer';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, getSiteUrl } from '@/lib/site';
import './globals.css';

// Display face: headings, logo, hero (design-language.html → Typography).
const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin', 'latin-ext'],
  axes: ['opsz'],
});

// Body face: text, forms, buttons. latin-ext covers accented artisan and country names.
const figtree = Figtree({
  variable: '--font-figtree',
  subsets: ['latin', 'latin-ext'],
});

/*
 * Site-wide metadata (issue #31). Pages only export their own `title` and `description`:
 *   export const metadata: Metadata = { title: 'Products', description: '…' };
 * and the template turns the title into "Products | ArtisanLink".
 * The Open Graph image comes from app/opengraph-image.tsx and applies to every page.
 */
export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: `${SITE_TAGLINE} | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    title: `${SITE_TAGLINE} | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_TAGLINE} | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only rounded-lg bg-ink px-4 py-2 font-semibold text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to content
        </a>
        <Header />
        <div id="main" className="flex flex-1 flex-col">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
