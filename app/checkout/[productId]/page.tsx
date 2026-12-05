import type { Metadata } from 'next';
import { Suspense } from 'react';
import Checkout from '@/components/Checkout';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Review your handmade piece and send your order to the artisan.',
  // Private, per-user page: keep it out of search results.
  robots: { index: false, follow: false },
};

export default function CheckoutPage({ params }: { params: Promise<{ productId: string }> }) {
  return (
    <Suspense
      fallback={
        <main className="container-page py-12 text-muted md:py-16">Preparing checkout…</main>
      }
    >
      <CheckoutContent params={params} />
    </Suspense>
  );
}

async function CheckoutContent({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <Checkout productId={productId} />;
}
