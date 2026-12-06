'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import OrderSummary from '@/components/orders/OrderSummary';
import type { ProductView } from '@/lib/types';

export default function Checkout({ productId }: { productId: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<ProductView | null>(null);
  const [loading, setLoading] = useState(true);
  const [productError, setProductError] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
          setProductError(cause instanceof Error ? cause.message : 'Unable to load checkout.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  async function placeOrder() {
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Sign in with GitHub before placing an order.');
        }
        throw new Error(result.error || 'Your order could not be placed.');
      }
      router.push('/orders?placed=1');
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Your order could not be placed. Please try again.'
      );
      setSubmitting(false);
    }
  }

  return (
    <main className="container-page py-12 md:py-16">
      <Link
        className="text-sm font-semibold text-indigo hover:underline"
        href={product ? `/products/${product._id}` : '/products'}
      >
        ← Back to product
      </Link>
      <div className="mt-7 max-w-2xl space-y-2">
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">Checkout</p>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Make it yours
        </h1>
        <p className="text-lg leading-relaxed text-muted">
          Review your selection before sending your order to the artisan.
        </p>
      </div>

      {productError ? (
        <p
          className="mt-8 rounded-lg border border-madder/30 bg-madder/5 p-4 text-sm font-medium text-madder"
          role="alert"
        >
          {productError}
        </p>
      ) : !product || loading ? (
        <p className="mt-8 text-muted" role="status">
          Preparing your order…
        </p>
      ) : (
        <div className="mt-9 grid items-start gap-8 lg:grid-cols-[1fr_0.85fr]">
          <section className="rounded-xl border border-line bg-indigo-tint p-7 sm:p-9">
            <p className="text-sm font-semibold text-indigo">A note about ordering</p>
            <h2 className="mt-3 font-display text-3xl leading-tight font-bold tracking-tight">
              Direct from the hands that made it.
            </h2>
            <p className="mt-4 leading-relaxed text-muted">
              Place your order and the artisan will get in touch to confirm availability, delivery,
              and payment details.
            </p>
            <p className="mt-6 text-sm text-muted">
              You need to be signed in to place an order. You can&apos;t order your own products.
            </p>
          </section>
          <div>
            {error && (
              <p
                aria-live="polite"
                className="mb-4 rounded-lg border border-madder/30 bg-madder/5 p-4 text-sm font-medium text-madder"
              >
                {error}
              </p>
            )}
            <OrderSummary onConfirm={placeOrder} product={product} submitting={submitting} />
          </div>
        </div>
      )}
    </main>
  );
}
