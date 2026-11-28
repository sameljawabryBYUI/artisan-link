import 'server-only';
import { type Model, model, models, Schema, Types } from 'mongoose';

export interface ProductContact {
  whatsapp?: string;
  email?: string;
}

export interface Product {
  artisanId: Types.ObjectId;
  artisanName: string;
  title: string;
  description: string;
  category: string;
  country: string;
  price: number;
  imageUrl?: string;
  contact: ProductContact;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProductSchema = new Schema<Product>(
  {
    artisanId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    artisanName: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    contact: {
      type: {
        whatsapp: { type: String, trim: true },
        email: { type: String, trim: true, lowercase: true },
      },
      required: true,
      validate: {
        validator: (value: ProductContact | undefined) =>
          Boolean(value?.whatsapp?.trim() || value?.email?.trim()),
        message: 'At least one contact method (WhatsApp or email) is required.',
      },
    },
  },
  { timestamps: true }
);

export const ProductModel =
  (models.Product as Model<Product> | undefined) ??
  model<Product>('Product', ProductSchema);