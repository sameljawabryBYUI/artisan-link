import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArtisanProfile } from '@/lib/artisan-profile';

type ArtisanPageProps = {
  params: Promise<{ id: string }>;
};

const priceFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export async function generateMetadata({ params }: ArtisanPageProps): Promise<Metadata> {
  const { id } = await params;
  const artisan = await getArtisanProfile(id);

  if (!artisan) return { title: 'Artisan not found' };

  return {
    title: artisan.name,
    description: `Discover handmade work by ${artisan.name} on ArtisanLink.`,
  };
}

export default async function ArtisanProfilePage({ params }: ArtisanPageProps) {
  const { id } = await params;
  const artisan = await getArtisanProfile(id);

  if (!artisan) notFound();

  return (
    <main className="min-h-full flex-1 bg-[#f6f6f3] px-4 py-10 text-[#1b2433] sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm font-semibold text-[#24427a] underline underline-offset-2"
        >
          Browse marketplace
        </Link>

        <header className="mt-6 border-b border-[#d9dde4] pb-8">
          <p className="mb-2 text-sm font-semibold text-[#24427a]">Artisan profile</p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {artisan.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#586274]">
            Discover handmade work by {artisan.name}.
          </p>
        </header>

        <section className="mt-8" aria-labelledby="artisan-products-title">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2
              id="artisan-products-title"
              className="font-display text-xl font-semibold sm:text-2xl"
            >
              Products by {artisan.name}
            </h2>
            <span className="text-sm text-[#586274]">
              {artisan.products.length} {artisan.products.length === 1 ? 'product' : 'products'}
            </span>
          </div>

          {artisan.products.length === 0 ? (
            <p className="rounded-xl border border-[#d9dde4] bg-white px-5 py-8 text-sm text-[#586274]">
              This artisan has not listed any products yet.
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {artisan.products.map((product) => (
                <li key={product.id} className="rounded-xl border border-[#d9dde4] bg-white p-5">
                  <Link
                    href={`/products/${encodeURIComponent(product.id)}`}
                    className="group rounded-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#e3a62f]"
                  >
                    <h3 className="font-display text-lg font-semibold text-[#1b2433] group-hover:text-[#24427a]">
                      {product.title}
                    </h3>
                  </Link>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-[#1b2433]">
                    {priceFormat.format(product.price)}
                  </p>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#586274]">
                    {product.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#e8edf6] px-2.5 py-1 text-xs font-semibold text-[#24427a]">
                      {product.category}
                    </span>
                    <span className="rounded-full bg-[#fbefd3] px-2.5 py-1 text-xs font-semibold text-[#1b2433]">
                      {product.country}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
