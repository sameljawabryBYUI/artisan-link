import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cache, Suspense } from 'react';
import { Types } from 'mongoose';
import ProductDetail from '@/components/ProductDetail';
import connectToDatabase from '@/lib/mongoose';
import { ProductModel } from '@/models/Product';

type ProductPageProps = {
  params: Promise<{ productId: string }>;
};

const getProductMeta = cache(async (productId: string) => {
  if (!Types.ObjectId.isValid(productId)) {
    return null;
  }

  await connection();
  await connectToDatabase();

  return ProductModel.findById(productId).select('title description imageUrl').lean();
});

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { productId } = await params;
  const product = await getProductMeta(productId);

  if (!product) {
    return { title: 'Product not found' };
  }

  return {
    title: product.title,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      ...(product.imageUrl ? { images: [{ url: product.imageUrl, alt: product.title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: product.title,
      description: product.description,
      ...(product.imageUrl ? { images: [product.imageUrl] } : {}),
    },
  };
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={<main className="container-page py-12 text-muted md:py-16">Loading product…</main>}
    >
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: ProductPageProps) {
  const { productId } = await params;
  const product = await getProductMeta(productId);

  if (!product) {
    notFound();
  }

  return <ProductDetail productId={productId} />;
}
