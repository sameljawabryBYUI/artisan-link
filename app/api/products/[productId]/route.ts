import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db';
import Product from '@/lib/models/Product';

function serializeProduct(product: {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  price: number;
  imageUrl?: string;
  artisanId?: { name?: string };
}) {
  return {
    id: product._id.toString(),
    title: product.title,
    description: product.description,
    price: product.price,
    imageUrl: product.imageUrl ?? null,
    artisanName: product.artisanId?.name ?? 'Artisan',
  };
}

async function findOwnedProduct(productId: string, userId: string) {
  await connectToDatabase();
  if (!mongoose.isObjectIdOrHexString(productId)) return null;

  const product = await Product.findOne({
    _id: productId,
    artisanId: userId,
  });
  return product;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  const { productId } = await params;
  if (!mongoose.isObjectIdOrHexString(productId)) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }

  try {
    await connectToDatabase();
    const product = await Product.findById(productId).populate({
      path: 'artisanId',
      select: 'name',
    });
    if (!product) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json(serializeProduct(product));
  } catch (error) {
    console.error('Failed to retrieve product.', error);
    return NextResponse.json({ error: 'Unable to retrieve product.' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (session.user.role !== 'artisan') {
    return NextResponse.json({ error: 'Artisan access required.' }, { status: 403 });
  }

  let body: { title?: unknown; description?: unknown; price?: unknown; imageUrl?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  if (Object.keys(body).length === 0) {
    return NextResponse.json(
      { error: 'Product validation failed.', fields: { body: 'Provide at least one field.' } },
      { status: 400 }
    );
  }

  const update: Record<string, unknown> = {};
  for (const field of ['title', 'description'] as const) {
    if (Object.hasOwn(body, field)) {
      if (typeof body[field] !== 'string' || !body[field].trim()) {
        return NextResponse.json(
          { error: 'Product validation failed.', fields: { [field]: `${field} cannot be empty.` } },
          { status: 400 }
        );
      }
      update[field] = body[field].trim();
    }
  }
  if (Object.hasOwn(body, 'price')) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
      return NextResponse.json(
        {
          error: 'Product validation failed.',
          fields: { price: 'Price must be zero or greater.' },
        },
        { status: 400 }
      );
    }
    update.price = body.price;
  }
  if (Object.hasOwn(body, 'imageUrl')) {
    if (typeof body.imageUrl !== 'string') {
      return NextResponse.json(
        { error: 'Product validation failed.', fields: { imageUrl: 'imageUrl must be a string.' } },
        { status: 400 }
      );
    }
    update.imageUrl = body.imageUrl.trim();
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !['title', 'description', 'price', 'imageUrl'].includes(field)
  );
  if (unknownFields.length > 0) {
    return NextResponse.json(
      {
        error: 'Product validation failed.',
        fields: Object.fromEntries(
          unknownFields.map((field) => [field, 'This field cannot be provided.'])
        ),
      },
      { status: 400 }
    );
  }

  const { productId } = await params;
  const product = await findOwnedProduct(productId, session.user.id);
  if (!product) {
    return NextResponse.json({ error: 'Product not found or access denied.' }, { status: 404 });
  }

  try {
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: product._id, artisanId: session.user.id },
      { $set: update },
      { new: true, runValidators: true }
    ).populate({ path: 'artisanId', select: 'name' });
    if (!updatedProduct) {
      return NextResponse.json({ error: 'Product not found or access denied.' }, { status: 404 });
    }
    return NextResponse.json(serializeProduct(updatedProduct));
  } catch (error) {
    console.error('Failed to update product.', error);
    return NextResponse.json({ error: 'Unable to update product.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (session.user.role !== 'artisan') {
    return NextResponse.json({ error: 'Artisan access required.' }, { status: 403 });
  }

  const { productId } = await params;
  const product = await findOwnedProduct(productId, session.user.id);
  if (!product) {
    return NextResponse.json({ error: 'Product not found or access denied.' }, { status: 404 });
  }

  try {
    await product.deleteOne();
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Failed to delete product.', error);
    return NextResponse.json({ error: 'Unable to delete product.' }, { status: 500 });
  }
}
