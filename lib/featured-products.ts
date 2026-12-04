import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import type { ProductCardData } from '@/app/ui/product-card';
import connectToDatabase from '@/lib/mongoose';
import { ProductModel } from '@/models/Product';

/** Cache tag for product lists. The product API expires it after a create, edit or delete. */
export const PRODUCTS_TAG = 'products';

/**
 * The newest products for the home page.
 *
 * Cached so the home page stays fast; tagged so new listings appear as soon as
 * the product API calls revalidateTag(PRODUCTS_TAG).
 */
export async function getFeaturedProducts(limit = 4): Promise<ProductCardData[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(PRODUCTS_TAG);

  await connectToDatabase();
  const docs = await ProductModel.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('title price imageUrl category country artisanName')
    .lean();

  // Plain values only: cached results can't hold ObjectIds or Dates.
  return docs.map((doc) => ({
    _id: String(doc._id),
    title: doc.title,
    price: doc.price,
    imageUrl: doc.imageUrl,
    category: doc.category,
    country: doc.country,
    artisanName: doc.artisanName,
  }));
}
