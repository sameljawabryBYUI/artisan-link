import type { Metadata } from 'next';
import OrderList from '@/components/orders/OrderList';

export const metadata: Metadata = {
  title: 'My orders',
  description: 'Keep track of the handmade pieces you have ordered on ArtisanLink.',
  // Private, per-user page: keep it out of search results.
  robots: { index: false, follow: false },
};

export default function OrdersPage() {
  return (
    <main className="container-page py-12 md:py-16">
      <div className="max-w-4xl">
        <header className="mb-9 space-y-2">
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">Your account</p>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Your purchases
          </h1>
          <p className="text-lg leading-relaxed text-muted">
            Keep track of the pieces you&apos;ve chosen and their progress.
          </p>
        </header>
        <OrderList />
      </div>
    </main>
  );
}
