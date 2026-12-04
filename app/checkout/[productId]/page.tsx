import Checkout from '@/components/Checkout';
import { Suspense } from 'react';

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
