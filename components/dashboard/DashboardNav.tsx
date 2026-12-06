'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/dashboard/products', label: 'My products' },
  { href: '/dashboard/orders', label: 'Orders received' },
];

/** Dashboard side menu; highlights the section you're in. */
export default function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2 lg:flex-col">
      {LINKS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={
              active
                ? 'rounded-lg bg-indigo-tint px-4 py-2.5 text-sm font-semibold text-indigo'
                : 'rounded-lg px-4 py-2.5 text-sm font-medium text-muted hover:bg-surface hover:text-ink'
            }
          >
            {label}
          </Link>
        );
      })}
      <Link
        href="/products"
        className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted hover:bg-surface hover:text-ink"
      >
        Browse marketplace
      </Link>
    </nav>
  );
}
