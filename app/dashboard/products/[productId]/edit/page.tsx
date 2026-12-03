import type { Metadata } from 'next';
import ProductForm from '@/components/dashboard/product-form/ProductForm';

export const metadata: Metadata = {
  title: 'Edit product',
  description: 'Update your handmade product listing on ArtisanLink.',
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <ProductForm mode="edit" productId={productId} />;
}
