import type { ReactNode } from 'react';

/*
 * Solid icons shown when an artisan hasn't uploaded a photo yet.
 * Indigo shapes with saffron details, drawn on a 64 × 64 grid.
 * Keys match the lowercase product categories (see app/page.tsx → CATEGORIES).
 */
const SAFFRON = 'fill-saffron';

const DRAWINGS: Record<string, ReactNode> = {
  // Vase
  ceramics: (
    <>
      <rect x="22" y="8" width="20" height="5" rx="2" />
      <path d="M26 13h12v3c0 3 11 7 11 21 0 11-7 19-17 19S15 48 15 37c0-14 11-18 11-21z" />
      <rect x="18" y="30" width="28" height="5" className={SAFFRON} />
      <rect x="16.5" y="39" width="31" height="2.5" className={SAFFRON} />
    </>
  ),
  // Woven runner with fringe
  textiles: (
    <>
      <rect x="10" y="8" width="44" height="40" rx="3" />
      <rect x="10" y="15" width="44" height="4" className={SAFFRON} />
      <rect x="10" y="37" width="44" height="4" className={SAFFRON} />
      <path
        d="M14 28l3-3 3 3-3 3zM24 28l3-3 3 3-3 3zM34 28l3-3 3 3-3 3zM44 28l3-3 3 3-3 3z"
        className={SAFFRON}
      />
      <path d="M13 48h2.5v7H13zM19 48h2.5v7H19zM25 48h2.5v7H25zM31 48h2.5v7H31zM37 48h2.5v7H37zM43 48h2.5v7H43zM49 48h2.5v7H49z" />
    </>
  ),
  // Carved bowl
  woodwork: (
    <>
      <path d="M6 24h52c0 15-11.6 26-26 26S6 39 6 24z" />
      <path d="M23 49h18l2 7H21z" />
      <rect x="5" y="21" width="54" height="5" rx="2.5" className={SAFFRON} />
      <path d="M14 33c11 4 25 4 36 0v3c-11 4-25 4-36 0z" className={SAFFRON} />
    </>
  ),
  // Beaded necklace with a pendant
  jewelry: (
    <>
      <path
        d="M12 8c0 20 9 32 20 32s20-12 20-32"
        className="fill-none stroke-indigo"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx="13.6" cy="21.4" r="3.2" />
      <circle cx="17.9" cy="31.5" r="3.2" />
      <circle cx="46.1" cy="31.5" r="3.2" />
      <circle cx="50.4" cy="21.4" r="3.2" />
      <rect x="30.5" y="39" width="3" height="5" rx="1" />
      <path d="M32 43l8 8-8 9-8-9z" className={SAFFRON} />
    </>
  ),
};

// Any other category: a woven basket.
const BASKET = (
  <>
    <path
      d="M19 26c0-11 6-17 13-17s13 6 13 17"
      className="fill-none stroke-indigo"
      strokeWidth={4}
      strokeLinecap="round"
    />
    <path d="M7 26h50l-6 28H13z" />
    <rect x="5" y="23" width="54" height="5" rx="2" />
    <rect x="10" y="34" width="44" height="3.5" className={SAFFRON} />
    <rect x="12" y="43" width="40" height="3.5" className={SAFFRON} />
  </>
);

type ProductPlaceholderProps = {
  /** Product category; picks the icon. */
  category?: string;
  /** Used for the screen-reader label. */
  title?: string;
  /** Show the "Photo coming soon" caption. Turn off for small thumbnails. */
  showLabel?: boolean;
};

/** Fills its parent (give the parent a size), like a `fill` Image. */
export function ProductPlaceholder({ category, title, showLabel = true }: ProductPlaceholderProps) {
  const drawing = (category && DRAWINGS[category.trim().toLowerCase()]) || BASKET;

  return (
    <div
      role="img"
      aria-label={title ? `${title}: no photo yet` : 'No photo yet'}
      className="flex h-full w-full flex-col items-center justify-center gap-3 bg-cotton bg-[radial-gradient(circle_at_center,var(--color-indigo-tint)_0%,transparent_70%)]"
    >
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-1/3 max-w-36 min-w-10 fill-indigo">
        {drawing}
      </svg>
      {showLabel && (
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">
          Photo coming soon
        </p>
      )}
    </div>
  );
}
