import Link from 'next/link';
import { becomeArtisan } from '@/lib/actions/artisan';
import { StartSellingButton } from './StartSellingButton';

/** Shown on the dashboard to signed-in buyers who haven't become artisans yet (FR-002). */
export default function StartSelling({ name }: { name: string }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 md:py-16">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-line bg-surface p-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">
            Artisan dashboard
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Start selling on ArtisanLink
          </h1>
          <p className="text-muted">
            Hi {name}. Your account can browse and order crafts. Turn on selling to list your own
            handmade products and let buyers contact you by WhatsApp or email.
          </p>
        </div>

        <form action={becomeArtisan} className="space-y-3">
          <StartSellingButton />
          <Link
            href="/products"
            className="block text-center text-sm font-semibold text-indigo hover:underline"
          >
            Not now, keep browsing
          </Link>
        </form>
      </div>
    </main>
  );
}
