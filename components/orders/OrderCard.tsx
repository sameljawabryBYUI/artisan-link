import Image from 'next/image';
import { ProductPlaceholder } from '@/app/ui/product-placeholder';
import type { OrderView } from '@/lib/types';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

export default function OrderCard({ order }: { order: OrderView }) {
  const createdAt = new Date(order.createdAt);

  return (
    <article className="grid gap-5 rounded-xl border border-line bg-surface p-5 sm:grid-cols-[9rem_1fr] sm:p-6">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cotton sm:aspect-square">
        {order.product?.imageUrl ? (
          <Image
            alt={order.product.title}
            className="object-cover"
            fill
            sizes="(max-width: 640px) 100vw, 144px"
            src={order.product.imageUrl}
            unoptimized
          />
        ) : (
          <ProductPlaceholder title={order.product?.title} showLabel={false} />
        )}
      </div>
      <div className="flex flex-col justify-center">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">
            Ordered{' '}
            {Number.isNaN(createdAt.getTime())
              ? 'date unavailable'
              : createdAt.toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
          </p>
          <OrderStatusBadge status={order.status} />
        </div>
        <h2 className="mt-3 font-display text-xl leading-snug font-semibold">
          {order.product?.title || 'Product no longer available'}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {order.product?.artisanName
            ? `by ${order.product.artisanName}`
            : 'Artisan information unavailable'}
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <p className="text-sm text-muted">Order #{order.id.slice(-8)}</p>
          {order.product && (
            <p className="font-semibold tabular-nums">{formatPrice(order.product.price)}</p>
          )}
        </div>
      </div>
    </article>
  );
}
