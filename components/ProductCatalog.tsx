'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ProductGrid } from '@/app/ui/product-grid';
import type { ProductView } from '@/lib/types';

type ProductCatalogProps = {
  initialCategory?: string;
  initialCountry?: string;
};

async function readOptions(url: string): Promise<string[]> {
  const response = await fetch(url);
  const result = (await response.json()) as unknown;
  if (!response.ok) {
    const message =
      typeof result === 'object' && result !== null && 'error' in result
        ? result.error
        : 'Product filters are temporarily unavailable.';
    throw new Error(
      typeof message === 'string' ? message : 'Product filters are temporarily unavailable.'
    );
  }
  if (!Array.isArray(result) || !result.every((item) => typeof item === 'string')) {
    throw new Error('The product filter response was invalid.');
  }
  return result;
}

export default function ProductCatalog({
  initialCategory = '',
  initialCountry = '',
}: ProductCatalogProps) {
  const [products, setProducts] = useState<ProductView[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([readOptions('/api/categories'), readOptions('/api/countries')])
      .then(([availableCategories, availableCountries]) => {
        if (active) {
          setCategories(availableCategories);
          setCountries(availableCountries);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setFilterError(
            cause instanceof Error ? cause.message : 'Product filters are temporarily unavailable.'
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams();
    if (initialCategory) query.set('category', initialCategory);
    if (initialCountry) query.set('country', initialCountry);

    fetch(`/api/products${query.size ? `?${query.toString()}` : ''}`)
      .then(async (response) => {
        const result = (await response.json()) as ProductView[] | { error?: string };
        if (!response.ok) {
          throw new Error(
            !Array.isArray(result) && result.error
              ? result.error
              : 'Products are temporarily unavailable.'
          );
        }
        if (!Array.isArray(result)) {
          throw new Error('The product response was invalid.');
        }
        return result;
      })
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : 'Products are temporarily unavailable.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialCategory, initialCountry]);

  return (
    <section aria-labelledby="catalog-heading">
      {/* Keeps headings in order (h1 page title → h2 → h3 product cards) for screen readers. */}
      <h2 id="catalog-heading" className="sr-only">
        Product catalog
      </h2>
      <form
        action="/products"
        className="mb-8 flex flex-wrap items-end gap-4 rounded-xl border border-line bg-surface p-5"
        method="get"
      >
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Category
          <select
            className="h-11 min-w-48 rounded-lg border border-line-strong bg-surface px-3 font-normal text-ink capitalize"
            defaultValue={initialCategory}
            name="category"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Country
          <select
            className="h-11 min-w-48 rounded-lg border border-line-strong bg-surface px-3 font-normal text-ink"
            defaultValue={initialCountry}
            name="country"
          >
            <option value="">All countries</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </label>
        <button
          className="inline-flex h-11 items-center justify-center rounded-lg bg-indigo px-6 font-semibold text-white transition-colors hover:bg-indigo-dark"
          type="submit"
        >
          Apply filters
        </button>
        {(initialCategory || initialCountry) && (
          <Link
            className="inline-flex h-11 items-center font-semibold text-indigo hover:underline"
            href="/products"
          >
            Clear filters
          </Link>
        )}
        {!loading && !error && (
          <p className="ml-auto self-center text-sm text-muted">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </p>
        )}
      </form>

      {filterError && (
        <p
          className="mb-5 rounded-lg border border-saffron/40 bg-saffron-tint p-4 text-sm text-ink"
          role="status"
        >
          {filterError}
        </p>
      )}
      {loading ? (
        <p className="rounded-xl border border-line bg-surface p-8 text-muted" role="status">
          Finding handmade pieces…
        </p>
      ) : error ? (
        <p
          className="rounded-lg border border-madder/30 bg-madder/5 p-4 text-sm font-medium text-madder"
          role="alert"
        >
          {error}
        </p>
      ) : (
        <ProductGrid
          products={products.map((product) => ({
            _id: product._id,
            title: product.title,
            price: product.price,
            imageUrl: product.imageUrl,
            category: product.category,
            country: product.country,
            artisanName: product.artisanName,
          }))}
          emptyState={
            <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-line-strong bg-surface p-6">
              <p className="font-semibold">No products match these filters</p>
              <p className="text-muted">Try another category or country.</p>
            </div>
          }
        />
      )}
    </section>
  );
}
