'use client';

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
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#77765d]">
            The collection
          </p>
          <h2 className="font-serif text-3xl tracking-tight sm:text-4xl" id="catalog-heading">
            Find something meaningful
          </h2>
        </div>
        {!loading && !error && (
          <p className="text-sm text-stone-500">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </p>
        )}
      </div>

      <form action="/products" className="mb-8 flex flex-wrap items-end gap-4" method="get">
        <label className="grid gap-2 text-sm font-medium text-stone-700">
          Category
          <select
            className="min-w-48 rounded-lg border border-stone-300 bg-white px-3 py-2.5"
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
        <label className="grid gap-2 text-sm font-medium text-stone-700">
          Country
          <select
            className="min-w-48 rounded-lg border border-stone-300 bg-white px-3 py-2.5"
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
          className="rounded-full bg-[#173d34] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24594c]"
          type="submit"
        >
          Apply filters
        </button>
      </form>

      {filterError && (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {filterError}
        </p>
      )}
      {loading ? (
        <p className="rounded-2xl border border-stone-200 bg-white p-8 text-stone-500">
          Finding handmade pieces...
        </p>
      ) : error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">{error}</p>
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
            <p className="rounded-2xl border border-stone-200 bg-white p-8 text-stone-600">
              No products match these filters. Try another category or country.
            </p>
          }
        />
      )}
    </section>
  );
}
