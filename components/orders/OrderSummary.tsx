import Image from 'next/image';
import { ProductPlaceholder } from '@/app/ui/product-placeholder';
import type { ProductView } from '@/lib/types';

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

export default function OrderSummary({
  product,
  onConfirm,
  submitting,
}: {
  product: ProductView;
  onConfirm: () => void;
  submitting: boolean;
}) {
  return (
    <section className="rounded-xl border border-line bg-surface p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold tracking-tight">Your order</h2>
      <div className="mt-6 flex gap-4 border-b border-line pb-6">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-cotton">
          {product.imageUrl ? (
            <Image
              alt={product.title}
              className="object-cover"
              fill
              sizes="96px"
              src={product.imageUrl}
              unoptimized
            />
          ) : (
            <ProductPlaceholder
              category={product.category}
              title={product.title}
              showLabel={false}
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <h3 className="font-display text-lg leading-snug font-semibold">{product.title}</h3>
          <p className="mt-1 text-sm text-muted">by {product.artisanName}</p>
        </div>
        <p className="shrink-0 pt-1 text-sm font-semibold tabular-nums">
          {formatPrice(product.price)}
        </p>
      </div>
      <div className="space-y-3 py-5 text-sm">
        <div className="flex justify-between text-muted">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatPrice(product.price)}</span>
        </div>
        <div className="flex justify-between text-muted">
          <span>Shipping</span>
          <span>Arranged with the artisan</span>
        </div>
        <div className="flex justify-between border-t border-line pt-4 text-base font-semibold text-ink">
          <span>Order total</span>
          <span className="tabular-nums">{formatPrice(product.price)}</span>
        </div>
      </div>
      <p className="mb-5 text-xs leading-5 text-muted">
        This request reserves your purchase. The artisan will follow up to arrange delivery and
        payment.
      </p>
      <button
        className="flex h-11 w-full items-center justify-center rounded-lg bg-indigo px-6 font-semibold text-white transition-colors hover:bg-indigo-dark disabled:cursor-not-allowed disabled:opacity-70"
        disabled={submitting}
        onClick={onConfirm}
        type="button"
      >
        {submitting ? 'Placing your order…' : 'Place order'}
      </button>
    </section>
  );
}
