import 'server-only';
import { type Model, model, models, Schema, Types } from 'mongoose';

export type OrderStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Order {
  buyerId: Types.ObjectId;
  productId: Types.ObjectId;
  status: OrderStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

const OrderSchema = new Schema<Order>(
  {
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export const OrderModel =
  (models.Order as Model<Order> | undefined) ??
  model<Order>('Order', OrderSchema);