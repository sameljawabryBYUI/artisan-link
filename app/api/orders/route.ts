import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { findAppUser, ORDER_POPULATE, serializeOrder, type PopulatedOrder } from '@/lib/orders';
import { OrderModel } from '@/models/Order';
import { ProductModel } from '@/models/Product';

/**
 * GET /api/orders            → the signed-in user's purchases ("My orders").
 * GET /api/orders?view=sales → orders for the signed-in artisan's products ("Orders received").
 */
export async function GET(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const user = await findAppUser(sessionUser);
    if (!user) {
      return NextResponse.json({ error: 'An application account is required.' }, { status: 403 });
    }

    const view = new URL(request.url).searchParams.get('view');
    let filter: Record<string, unknown>;
    if (view === 'sales') {
      if (user.role !== 'artisan') {
        return NextResponse.json({ error: 'Artisan access required.' }, { status: 403 });
      }
      const productIds = await ProductModel.find({ artisanId: user._id }).distinct('_id');
      filter = { productId: { $in: productIds } };
    } else {
      filter = { buyerId: user._id };
    }

    const orders = await OrderModel.find(filter)
      .sort({ createdAt: -1 })
      .populate(ORDER_POPULATE)
      .lean<PopulatedOrder[]>();

    return NextResponse.json(orders.map(serializeOrder));
  } catch (error) {
    console.error('Failed to list orders.', error);
    return NextResponse.json({ error: 'Unable to list orders.' }, { status: 500 });
  }
}

/** POST /api/orders { productId } → any signed-in user orders a product that isn't their own. */
export async function POST(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let body: { productId?: unknown };
  try {
    body = (await request.json()) as { productId?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (typeof body.productId !== 'string' || !mongoose.isObjectIdOrHexString(body.productId)) {
    return NextResponse.json({ error: 'A valid productId is required.' }, { status: 400 });
  }

  try {
    const user = await findAppUser(sessionUser);
    if (!user) {
      return NextResponse.json({ error: 'An application account is required.' }, { status: 403 });
    }

    const product = await ProductModel.findById(body.productId).select('_id artisanId').lean();
    if (!product) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }
    if (product.artisanId.equals(user._id)) {
      return NextResponse.json({ error: "You can't order your own product." }, { status: 400 });
    }

    const order = await OrderModel.create({
      buyerId: user._id,
      productId: product._id,
      status: 'pending',
    });

    return NextResponse.json({ id: order._id.toString() }, { status: 201 });
  } catch (error) {
    console.error('Failed to create order.', error);
    return NextResponse.json({ error: 'Unable to place the order.' }, { status: 500 });
  }
}
