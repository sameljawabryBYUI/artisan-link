import type { Metadata } from 'next';
import SalesOrderList from '@/components/orders/SalesOrderList';

export const metadata: Metadata = {
  title: 'Orders received',
  description: 'Confirm and update the orders buyers placed for your products.',
};

export default function DashboardOrdersPage() {
  return (
    <>
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold text-indigo">Your workshop</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Orders received
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Orders buyers placed for your products. Update the status as you confirm and ship each
          piece, so buyers can follow along in their orders.
        </p>
      </div>
      <SalesOrderList />
    </>
  );
}
