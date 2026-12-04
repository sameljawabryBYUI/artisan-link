'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { OrderView } from '@/lib/types';
import OrderCard from '@/components/orders/OrderCard';

export default function OrderList() {
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsSignIn, setNeedsSignIn] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/orders')
      .then(async (response) => {
        const result = (await response.json()) as OrderView[] | { error?: string };
        if (response.status === 401) {
          if (active) setNeedsSignIn(true);
          return [];
        }
        if (!response.ok) {
          throw new Error(
            !Array.isArray(result) && result.error
              ? result.error
              : 'Your orders are temporarily unavailable.'
          );
        }
        return result as OrderView[];
      })
      .then((items) => {
        if (active) setOrders(items);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : 'Your orders are temporarily unavailable.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <p className="text-muted" role="status">
        Loading your orders…
      </p>
    );
  }
  if (needsSignIn) {
    return (
      <div className="rounded-xl border border-line bg-surface p-8">
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Sign in to see your purchases
        </h2>
        <p className="mt-2 text-muted">
          Sign in with your buyer account, then refresh this page to load your order history.
        </p>
        <Link
          className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-indigo px-6 font-semibold text-white transition-colors hover:bg-indigo-dark"
          href="/login?callbackUrl=%2Forders"
        >
          Sign in
        </Link>
      </div>
    );
  }
  if (error) {
    return (
      <p
        className="rounded-lg border border-madder/30 bg-madder/5 p-4 text-sm font-medium text-madder"
        role="alert"
      >
        {error}
      </p>
    );
  }
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong bg-surface p-8">
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Your story starts with a maker
        </h2>
        <p className="mt-2 text-muted">
          You haven&apos;t placed an order yet. Explore the collection to find something you love.
        </p>
        <Link
          className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-indigo px-6 font-semibold text-white transition-colors hover:bg-indigo-dark"
          href="/products"
        >
          Discover the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}
