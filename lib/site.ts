/** Site-wide values shared by metadata, the Open Graph image and the UI. */
export const SITE_NAME = 'ArtisanLink';

export const SITE_TAGLINE = 'Handmade crafts from around the world';

export const SITE_DESCRIPTION =
  'Discover handmade crafts from local artisans in every country and contact the makers directly.';

/**
 * Absolute base URL for links in metadata (Open Graph images, canonical URLs).
 * Order: APP_URL (set it in production) → Vercel's production domain → localhost.
 */
export function getSiteUrl(): URL {
  if (process.env.APP_URL) return new URL(process.env.APP_URL);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return new URL('http://localhost:3000');
}
