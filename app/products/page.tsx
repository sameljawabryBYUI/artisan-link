import AccountHeader from '@/components/AccountHeader';
import ProductCatalog from '@/components/ProductCatalog';
import { Suspense } from 'react';

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    country?: string | string[];
  }>;
};

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#faf8f3] text-stone-900">
          <AccountHeader />
          <main className="mx-auto max-w-6xl px-6 py-12 text-stone-500 sm:px-10 sm:py-16">
            Loading products...
          </main>
        </div>
      }
    >
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductsContent({ searchParams }: ProductsPageProps) {
  const filters = await searchParams;
  const category = typeof filters.category === 'string' ? filters.category : '';
  const country = typeof filters.country === 'string' ? filters.country : '';

  return (
    <div className="min-h-screen bg-[#faf8f3] text-stone-900">
      <AccountHeader />
      <main className="mx-auto max-w-6xl px-6 py-12 sm:px-10 sm:py-16">
        <header className="mb-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#77765d]">
            Made with care
          </p>
          <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">Browse all products</h1>
          <p className="mt-3 max-w-2xl leading-7 text-stone-600">
            Explore handmade pieces from local artisans and find work by craft or country.
          </p>
        </header>
        <ProductCatalog initialCategory={category} initialCountry={country} />
      </main>
    </div>
  );
}
