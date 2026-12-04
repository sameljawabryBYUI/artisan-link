import { Suspense } from 'react';
import ProductDetail from '@/components/ProductDetail';

export default function ProductPage({ params }: { params: Promise<{ productId: string }> }) {
  return (
    <Suspense
      fallback={<main className="container-page py-12 text-muted md:py-16">Loading product…</main>}
    >
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <ProductDetail productId={productId} />;
}
