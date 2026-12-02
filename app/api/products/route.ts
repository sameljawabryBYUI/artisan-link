import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db';
import Product from '@/lib/models/Product';
import User from '@/lib/models/User';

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

export async function GET() {
  try {
    await connectToDatabase();
    const products = await Product.find()
      .sort({ _id: -1 })
      .populate({ path: 'artisanId', select: 'name' })
      .lean();

    return NextResponse.json(products.map((product) => serializeProduct(product)));
  } catch (error) {
    console.error('Failed to list products.', error);
    return NextResponse.json({ error: 'Unable to list products.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (session.user.role !== 'artisan') {
    return NextResponse.json({ error: 'Artisan access required.' }, { status: 403 });
  }

  let body: {
    title?: unknown;
    description?: unknown;
    price?: unknown;
    imageUrl?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const fields: Record<string, string> = {};
  for (const field of ['title', 'description'] as const) {
    if (typeof body[field] !== 'string' || !body[field].trim()) {
      return NextResponse.json(
        { error: 'Product validation failed.', fields: { [field]: `${field} is required.` } },
        { status: 400 }
      );
    }
    fields[field] = body[field].trim();
  }

  if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
    return NextResponse.json(
      { error: 'Product validation failed.', fields: { price: 'Price must be zero or greater.' } },
      { status: 400 }
    );
  }
  if (body.imageUrl !== undefined && typeof body.imageUrl !== 'string') {
    return NextResponse.json(
      { error: 'Product validation failed.', fields: { imageUrl: 'imageUrl must be a string.' } },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    const artisan = await User.findById(session.user.id).select('_id role name');
    if (!artisan || artisan.role !== 'artisan') {
      return NextResponse.json({ error: 'Artisan access required.' }, { status: 403 });
    }

    const product = await Product.create({
      artisanId: artisan._id,
      title: fields.title,
      description: fields.description,
      price: body.price,
      ...(typeof body.imageUrl === 'string' && body.imageUrl.trim()
        ? { imageUrl: body.imageUrl.trim() }
        : {}),
    });
    await product.populate({ path: 'artisanId', select: 'name' });

    return NextResponse.json(serializeProduct(product), { status: 201 });
  } catch (error) {
    console.error('Failed to create product.', error);
    return NextResponse.json({ error: 'Unable to create product.' }, { status: 500 });
  }
}
