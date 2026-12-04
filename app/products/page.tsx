import type { Metadata } from 'next';
import { Suspense } from 'react';
import ProductCatalog from '@/components/ProductCatalog';

export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse handmade crafts from local artisans and filter by category or country.',
};

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    country?: string | string[];
  }>;
};

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <main className="container-page py-12 md:py-16">
      <header className="mb-10 space-y-2">
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">Made with care</p>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Browse all products
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">
          Explore handmade pieces from local artisans and find work by craft or country.
        </p>
      </header>
      <Suspense fallback={<p className="text-muted">Loading products…</p>}>
        <FilteredCatalog searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function FilteredCatalog({ searchParams }: ProductsPageProps) {
  const filters = await searchParams;
  const category = typeof filters.category === 'string' ? filters.category : '';
  const country = typeof filters.country === 'string' ? filters.country : '';

  return <ProductCatalog initialCategory={category} initialCountry={country} />;
}
