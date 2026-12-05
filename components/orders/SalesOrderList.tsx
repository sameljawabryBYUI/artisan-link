'use client';

import Link from 'next/link';
import { useState } from 'react';
import OrderCard from '@/components/orders/OrderCard';
import { readOrderError, useOrders } from '@/components/orders/useOrders';
import type { OrderStatus, OrderView } from '@/lib/types';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Awaiting confirmation' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'completed', label: 'Completed' },
];

function getAvailableStatuses(currentStatus: OrderStatus): OrderStatus[] {
  if (currentStatus === 'pending') return ['pending', 'shipped'];
  if (currentStatus === 'shipped') return ['shipped', 'completed'];
  return ['completed'];
}

/** "Orders received": orders for the signed-in artisan's products, with status updates. */
export default function SalesOrderList() {
  const { orders, loading, error, updateOrder } = useOrders('sales');

  if (loading) {
    return (
      <p className="text-muted" role="status">
        Loading orders…
      </p>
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
        <h2 className="font-display text-2xl font-bold tracking-tight">No orders yet</h2>
        <p className="mt-2 text-muted">
          When a buyer orders one of your products, it will appear here so you can confirm it and
          update its status.
        </p>
        <Link
          className="mt-5 inline-flex font-semibold text-indigo hover:underline"
          href="/dashboard/products"
        >
          Manage your products →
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
          perspective="artisan"
          actions={
            <StatusForm order={order} onUpdated={(status) => updateOrder(order.id, { status })} />
          }
        />
      ))}
    </div>
  );
}

function StatusForm({
  order,
  onUpdated,
}: {
  order: OrderView;
  onUpdated: (status: OrderStatus) => void;
}) {
  const [status, setStatus] = useState(order.status as OrderStatus);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const selectId = `order-status-${order.id}`;
  const availableStatuses = getAvailableStatuses(order.status as OrderStatus);

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        throw new Error(await readOrderError(response, 'The status could not be updated.'));
      }
      onUpdated(status);
      setMessage({ kind: 'success', text: 'Status updated.' });
    } catch (cause) {
      setMessage({
        kind: 'error',
        text: cause instanceof Error ? cause.message : 'The status could not be updated.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label htmlFor={selectId} className="grid gap-1.5 text-sm font-semibold text-ink">
        Order status
        <select
          id={selectId}
          value={status}
          onChange={(event) => setStatus(event.currentTarget.value as OrderStatus)}
          className="h-10 min-w-52 rounded-lg border border-line-strong bg-surface px-3 font-normal text-ink"
        >
          {STATUS_OPTIONS.filter((option) => availableStatuses.includes(option.value)).map(
            (option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            )
          )}
        </select>
      </label>
      <button
        type="button"
        onClick={save}
        disabled={saving || status === order.status}
        className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-dark disabled:opacity-60"
      >
        {saving ? 'Saving…' : 'Update status'}
      </button>
      {message && (
        <p
          role={message.kind === 'error' ? 'alert' : 'status'}
          className={`text-sm font-medium ${message.kind === 'error' ? 'text-madder' : 'text-moss'}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
