import 'server-only';
import type { Types } from 'mongoose';
import type { SessionUser } from '@/lib/auth';
import connectToDatabase from '@/lib/mongoose';
import type { OrderView } from '@/lib/types';
import { UserModel } from '@/models/User';

/** The MongoDB User for the signed-in GitHub account, or null if it was never saved. */
export async function findAppUser(sessionUser: SessionUser) {
  await connectToDatabase();
  return UserModel.findOne({ githubId: sessionUser.id }).select('_id role name').lean();
}

/** An order with its product (and the product's artisan) and buyer populated. */
export type PopulatedOrder = {
  _id: Types.ObjectId;
  status: string;
  createdAt?: Date;
  buyerId?: { name?: string } | Types.ObjectId | null;
  productId?: {
    _id: Types.ObjectId;
    title: string;
    description: string;
    price: number;
    imageUrl?: string;
    category?: string;
    artisanName?: string;
  } | null;
};

/** Populate paths that serializeOrder() expects. */
export const ORDER_POPULATE = [
  { path: 'productId', select: 'title description price imageUrl category artisanName' },
  { path: 'buyerId', select: 'name' },
];

export function serializeOrder(order: PopulatedOrder): OrderView {
  const product = order.productId;
  const buyer = order.buyerId;

  return {
    id: order._id.toString(),
    status: order.status,
    createdAt: (order.createdAt ?? new Date(0)).toISOString(),
    buyerName: buyer && 'name' in buyer && buyer.name ? buyer.name : undefined,
    product: product
      ? {
          id: product._id.toString(),
          title: product.title,
          description: product.description,
          price: product.price,
          imageUrl: product.imageUrl ?? null,
          category: product.category,
          artisanName: product.artisanName ?? 'Artisan',
        }
      : null,
  };
}
