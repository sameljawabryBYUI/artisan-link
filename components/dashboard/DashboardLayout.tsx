import type { ReactNode } from 'react';
import DashboardNav from '@/components/dashboard/DashboardNav';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex-1 bg-cotton">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8 lg:py-12">
        <aside aria-label="Dashboard navigation" className="shrink-0 lg:w-56">
          <p className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">
            Artisan dashboard
          </p>
          <DashboardNav />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
