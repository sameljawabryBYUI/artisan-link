'use client';

import Link from 'next/link';
import { useState } from 'react';
import OrderCard from '@/components/orders/OrderCard';
import { readOrderError, useOrders } from '@/components/orders/useOrders';
import type { OrderView } from '@/lib/types';

const primaryButton =
  'mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-indigo px-6 font-semibold text-white transition-colors hover:bg-indigo-dark';

/** "My orders": everything the signed-in user has bought. Pending orders can be cancelled. */
export default function OrderList() {
  const { orders, loading, error, needsSignIn, removeOrder } = useOrders('purchases');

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
        <p className="mt-2 text-muted">Sign in with GitHub to load your order history.</p>
        <Link className={primaryButton} href="/login?callbackUrl=%2Forders">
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
        <Link className={primaryButton} href="/products">
          Discover the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          actions={
            order.status === 'pending' ? (
              <CancelOrderButton order={order} onCancelled={() => removeOrder(order.id)} />
            ) : undefined
          }
        />
      ))}
    </div>
  );
}

function CancelOrderButton({ order, onCancelled }: { order: OrderView; onCancelled: () => void }) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  async function cancel() {
    const title = order.product?.title ?? 'this item';
    if (!window.confirm(`Cancel your order for ${title}? The artisan won't receive it.`)) return;

    setCancelling(true);
    setError('');
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(await readOrderError(response, 'The order could not be cancelled.'));
      }
      onCancelled();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The order could not be cancelled.');
      setCancelling(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={cancel}
        disabled={cancelling}
        className="inline-flex h-10 items-center justify-center rounded-lg border border-madder/40 bg-surface px-4 text-sm font-semibold text-madder transition-colors hover:bg-madder/5 disabled:opacity-70"
      >
        {cancelling ? 'Cancelling…' : 'Cancel order'}
      </button>
      {error && (
        <p className="text-sm font-medium text-madder" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
