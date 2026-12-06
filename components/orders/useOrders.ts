'use client';

import { useCallback, useEffect, useState } from 'react';
import type { OrderView } from '@/lib/types';

export type OrdersView = 'purchases' | 'sales';

type OrdersState = {
  orders: OrderView[];
  loading: boolean;
  error: string;
  needsSignIn: boolean;
};

/**
 * Loads the signed-in user's purchases, or (view "sales") the orders an artisan received.
 * `updateOrder` and `removeOrder` keep the list in sync after a successful API call.
 */
export function useOrders(view: OrdersView) {
  const [state, setState] = useState<OrdersState>({
    orders: [],
    loading: true,
    error: '',
    needsSignIn: false,
  });

  useEffect(() => {
    let active = true;
    fetch(view === 'sales' ? '/api/orders?view=sales' : '/api/orders')
      .then(async (response) => {
        if (response.status === 401) return { needsSignIn: true, orders: [] };
        const result = (await response.json()) as OrderView[] | { error?: string };
        if (!response.ok || !Array.isArray(result)) {
          throw new Error(
            !Array.isArray(result) && result.error
              ? result.error
              : 'Your orders are temporarily unavailable.'
          );
        }
        return { needsSignIn: false, orders: result };
      })
      .then(({ needsSignIn, orders }) => {
        if (active) setState({ orders, needsSignIn, loading: false, error: '' });
      })
      .catch((cause: unknown) => {
        if (active) {
          setState((current) => ({
            ...current,
            loading: false,
            error:
              cause instanceof Error ? cause.message : 'Your orders are temporarily unavailable.',
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [view]);

  const updateOrder = useCallback((id: string, changes: Partial<OrderView>) => {
    setState((current) => ({
      ...current,
      orders: current.orders.map((order) => (order.id === id ? { ...order, ...changes } : order)),
    }));
  }, []);

  const removeOrder = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      orders: current.orders.filter((order) => order.id !== id),
    }));
  }, []);

  return { ...state, updateOrder, removeOrder };
}

/** Reads `{ error }` from a failed API response, with a fallback message. */
export async function readOrderError(response: Response, fallback: string): Promise<string> {
  try {
    const result = (await response.json()) as { error?: string };
    return result.error || fallback;
  } catch {
    return fallback;
  }
}
