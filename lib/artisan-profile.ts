import 'server-only';

import { cache } from 'react';
import connectToDatabase from '@/lib/mongoose';
import { ProductModel } from '@/models/Product';
import { UserModel } from '@/models/User';

export type ArtisanProfileProduct = {
  id: string;
  title: string;
  description: string;
  category: string;
  country: string;
  price: number;
};

export type ArtisanProfile = {
  name: string;
  products: ArtisanProfileProduct[];
};

type ArtisanProductRecord = {
  _id: { toString(): string };
  title: string;
  description: string;
  category: string;
  country: string;
  price: number;
};

const MONGO_ID_PATTERN = /^[a-f\d]{24}$/i;

export const getArtisanProfile = cache(async (id: string): Promise<ArtisanProfile | null> => {
  if (!MONGO_ID_PATTERN.test(id)) return null;

  await connectToDatabase();

  const artisan = await UserModel.findOne({ _id: id, role: 'artisan' })
    .select('_id name')
    .lean()
    .exec();
  if (!artisan) return null;

  const products = await ProductModel.find({ artisanId: artisan._id })
    .select('_id title description category country price')
    .sort({ createdAt: -1 })
    .lean()
    .exec();

  return {
    name: artisan.name,
    products: products.map((product: ArtisanProductRecord) => ({
      id: product._id.toString(),
      title: product.title,
      description: product.description,
      category: product.category,
      country: product.country,
      price: product.price,
    })),
  };
});
