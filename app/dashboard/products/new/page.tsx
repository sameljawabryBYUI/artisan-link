import type { Metadata } from 'next';
import ProductForm from '@/components/dashboard/product-form/ProductForm';

export const metadata: Metadata = {
  title: 'Create a product',
  description: 'Create a new handmade product listing on ArtisanLink.',
};

export default function NewProductPage() {
  return <ProductForm mode="create" />;
}
