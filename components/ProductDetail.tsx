'use client';

// Image provides Next.js image optimization and responsive image rendering.
import Image from 'next/image';
import Link from 'next/link';
// useEffect runs the product request after mounting; useState stores component data.
import { useEffect, useState } from 'react';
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
    <main className="mx-auto max-w-6xl px-6 py-12 sm:px-10 sm:py-16">
      <Link className="text-sm font-semibold text-[#315e50] hover:underline" href="/products">
        Back to products
      </Link>
      {error ? (
        <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">{error}</p>
      ) : !product ? (
        <p className="mt-8 text-stone-500">Loading product details...</p>
      ) : (
        <div className="mt-8 grid gap-10 md:grid-cols-2 md:items-center">
          <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-[#e8e4d8]">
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
              <div className="flex h-full items-center justify-center font-serif text-8xl text-[#8c9078]">
                A
              </div>
            )}
          </div>
          <section>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#77765d]">
              Crafted by {product.artisanName}
            </p>
            <h1 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
              {product.title}
            </h1>
            <p className="mt-5 whitespace-pre-line leading-7 text-stone-600">
              {product.description}
            </p>
            <p className="mt-8 font-serif text-3xl text-[#173d34]">{formatPrice(product.price)}</p>
            <p className="mt-3 text-sm text-stone-500">
              {product.category} · {product.country}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {product.contact?.whatsapp && (
                <a
                  className="inline-flex rounded-full border border-[#173d34] px-6 py-3.5 text-sm font-semibold text-[#173d34] transition hover:bg-[#173d34] hover:text-white"
                  href={`https://wa.me/${product.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello, I'm interested in ${product.title}.`)}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  WhatsApp the artisan
                </a>
              )}
              {product.contact?.email && (
                <a
                  className="inline-flex rounded-full border border-[#173d34] px-6 py-3.5 text-sm font-semibold text-[#173d34] transition hover:bg-[#173d34] hover:text-white"
                  href={`mailto:${product.contact.email}?subject=${encodeURIComponent(`Question about ${product.title}`)}`}
                >
                  Email the artisan
                </a>
              )}
            </div>
            <Link
              className="mt-4 inline-flex rounded-full bg-[#173d34] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#24594c]"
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
