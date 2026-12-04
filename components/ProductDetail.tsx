'use client';

// Image provides Next.js image optimization and responsive image rendering.
import Image from 'next/image';
import Link from 'next/link';
// useEffect runs the product request after mounting; useState stores component data.
import { useEffect, useState } from 'react';
import { ProductPlaceholder } from '@/app/ui/product-placeholder';
import type { ProductView } from '@/lib/types';

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

export default function ProductDetail({ productId }: { productId: string }) {
  const [product, setProduct] = useState<ProductView | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/products/${encodeURIComponent(productId)}`)
      .then(async (response) => {
        const result = (await response.json()) as ProductView | { error?: string };
        if (!response.ok) {
          throw new Error('error' in result ? result.error : 'This product is unavailable.');
        }
        return result as ProductView;
      })
      .then((item) => {
        if (active) setProduct(item);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'This product is unavailable.');
        }
      });

    return () => {
      active = false;
    };
  }, [productId]);

  return (
    <main className="container-page py-12 md:py-16">
      <Link className="text-sm font-semibold text-indigo hover:underline" href="/products">
        ← Back to products
      </Link>
      {error ? (
        <p
          className="mt-8 rounded-lg border border-madder/30 bg-madder/5 p-4 text-sm font-medium text-madder"
          role="alert"
        >
          {error}
        </p>
      ) : !product ? (
        <p className="mt-8 text-muted" role="status">
          Loading product details…
        </p>
      ) : (
        <div className="mt-8 grid gap-10 md:grid-cols-2 md:items-center">
          <div className="relative aspect-square overflow-hidden rounded-xl border border-line bg-cotton">
            {product.imageUrl ? (
              <Image
                alt={product.title}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                src={product.imageUrl}
                unoptimized
              />
            ) : (
              <ProductPlaceholder category={product.category} title={product.title} />
            )}
          </div>
          <section>
            <p className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">
              Crafted by {product.artisanName}
            </p>
            <h1 className="font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              {product.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-indigo-tint px-2.5 py-0.5 text-xs font-semibold text-indigo capitalize">
                {product.category}
              </span>
              <span className="rounded-full bg-saffron-tint px-2.5 py-0.5 text-xs font-semibold text-ink">
                {product.country}
              </span>
            </div>
            <p className="mt-5 leading-relaxed whitespace-pre-line text-muted">
              {product.description}
            </p>
            <p className="mt-8 font-display text-3xl font-bold tabular-nums">
              {formatPrice(product.price)}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {product.contact?.whatsapp && (
                <a
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-line-strong bg-surface px-6 font-semibold text-ink transition-colors hover:bg-indigo-tint"
                  href={`https://wa.me/${product.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello, I'm interested in ${product.title}.`)}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  WhatsApp the artisan
                </a>
              )}
              {product.contact?.email && (
                <a
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-line-strong bg-surface px-6 font-semibold text-ink transition-colors hover:bg-indigo-tint"
                  href={`mailto:${product.contact.email}?subject=${encodeURIComponent(`Question about ${product.title}`)}`}
                >
                  Email the artisan
                </a>
              )}
            </div>
            <Link
              className="mt-4 inline-flex h-11 items-center justify-center rounded-lg bg-indigo px-6 font-semibold text-white transition-colors hover:bg-indigo-dark"
              href={`/checkout/${product._id}`}
            >
              Continue to checkout
            </Link>
          </section>
        </div>
      )}
    </main>
  );
}
