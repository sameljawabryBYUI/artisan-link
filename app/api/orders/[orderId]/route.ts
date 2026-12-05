import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { findAppUser, ORDER_POPULATE, serializeOrder, type PopulatedOrder } from '@/lib/orders';
import type { OrderStatus } from '@/lib/types';
import { OrderModel } from '@/models/Order';
import { ProductModel } from '@/models/Product';

const allowedStatuses: readonly OrderStatus[] = ['pending', 'shipped', 'completed'];

function isValidStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && allowedStatuses.includes(value as OrderStatus);
}

function isValidTransition(currentStatus: string, nextStatus: OrderStatus) {
  return (
    currentStatus === nextStatus ||
    (currentStatus === 'pending' && nextStatus === 'shipped') ||
    (currentStatus === 'shipped' && nextStatus === 'completed')
  );
}

/**
 * Loads the order and works out how the signed-in user relates to it.
 * Returns null when the order doesn't exist or belongs to someone else, so callers
 * answer 404 either way and don't reveal which orders exist.
 */
async function loadOrderFor(orderId: string, userId: mongoose.Types.ObjectId) {
  if (!mongoose.isObjectIdOrHexString(orderId)) return null;

  const order = await OrderModel.findById(orderId);
  if (!order) return null;

  const isBuyer = order.buyerId.equals(userId);
  const product = await ProductModel.findById(order.productId).select('artisanId').lean();
  const isArtisan = Boolean(product?.artisanId.equals(userId));

  if (!isBuyer && !isArtisan) return null;
  return { order, isBuyer, isArtisan };
}

async function requireAppUser() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return {
      user: null,
      response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }
  const user = await findAppUser(sessionUser);
  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { error: 'An application account is required.' },
        { status: 403 }
      ),
    };
  }
  return { user, response: null };
}

const notFound = () =>
  NextResponse.json({ error: 'Order not found or access denied.' }, { status: 404 });

/** GET: the order's buyer or the artisan who made the product. */
export async function GET(_request: Request, ctx: RouteContext<'/api/orders/[orderId]'>) {
  try {
    const { user, response } = await requireAppUser();
    if (!user) return response;

    const { orderId } = await ctx.params;
    const access = await loadOrderFor(orderId, user._id);
    if (!access) return notFound();

    const populated = await access.order.populate(ORDER_POPULATE);
    return NextResponse.json(serializeOrder(populated.toObject() as unknown as PopulatedOrder));
  } catch (error) {
    console.error('Failed to retrieve order.', error);
    return NextResponse.json({ error: 'Unable to retrieve the order.' }, { status: 500 });
  }
}

/** PATCH { status }: only the artisan who made the product updates the status. */
export async function PATCH(request: Request, ctx: RouteContext<'/api/orders/[orderId]'>) {
  let body: { status?: unknown };
  try {
    body = (await request.json()) as { status?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }
  if (!isValidStatus(body.status)) {
    return NextResponse.json(
      { error: 'Status must be pending, shipped, or completed.' },
      { status: 400 }
    );
  }

  try {
    const { user, response } = await requireAppUser();
    if (!user) return response;

    const { orderId } = await ctx.params;
    const access = await loadOrderFor(orderId, user._id);
    if (!access || !access.isArtisan) return notFound();

    if (!isValidTransition(access.order.status, body.status)) {
      return NextResponse.json(
        { error: 'The order status can only move from pending to shipped to completed.' },
        { status: 409 }
      );
    }

    if (access.order.status !== body.status) {
      const updated = await OrderModel.findOneAndUpdate(
        { _id: access.order._id, status: access.order.status },
        { $set: { status: body.status } },
        { new: true }
      );
      if (!updated) {
        return NextResponse.json(
          { error: 'The order status changed before this update could be saved.' },
          { status: 409 }
        );
      }
    }

    return NextResponse.json({ id: access.order._id.toString(), status: body.status });
  } catch (error) {
    console.error('Failed to update order.', error);
    return NextResponse.json({ error: 'Unable to update the order.' }, { status: 500 });
  }
}

/** DELETE: the buyer cancels their own order while it is still pending. */
export async function DELETE(_request: Request, ctx: RouteContext<'/api/orders/[orderId]'>) {
  try {
    const { user, response } = await requireAppUser();
    if (!user) return response;

    const { orderId } = await ctx.params;
    const access = await loadOrderFor(orderId, user._id);
    if (!access || !access.isBuyer) return notFound();

    const cancelled = await OrderModel.findOneAndDelete({
      _id: access.order._id,
      buyerId: user._id,
      status: 'pending',
    });
    if (!cancelled) {
      return NextResponse.json(
        { error: 'Only orders that are still pending can be cancelled.' },
        { status: 409 }
      );
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Failed to cancel order.', error);
    return NextResponse.json({ error: 'Unable to cancel the order.' }, { status: 500 });
  }
}
