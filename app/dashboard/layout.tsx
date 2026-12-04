import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { Suspense } from 'react';
import DashboardShell from '@/components/dashboard/DashboardLayout';
import StartSelling from '@/components/dashboard/StartSelling';
import { getArtisanAccess } from '@/lib/product-auth';

export const metadata: Metadata = {
  title: {
    default: 'Artisan dashboard',
    template: '%s | ArtisanLink',
  },
  description: 'Manage your ArtisanLink product listings.',
  robots: {
    index: false,
    follow: false,
  },
};

async function AuthorizedDashboard({ children }: { children: ReactNode }) {
  const access = await getArtisanAccess();

  if (access.status === 'signed-out') {
    redirect('/login?callbackUrl=%2Fdashboard%2Fproducts');
  }
  // Signed in but still a buyer: offer "Start selling" here. Redirecting to /login
  // would bounce straight back, because the login page sends signed-in users onward.
  if (access.status === 'not-artisan') {
    return <StartSelling name={access.user.name} />;
  }

  return <DashboardShell>{children}</DashboardShell>;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p
          className="mx-auto w-full max-w-6xl px-4 py-12 text-sm text-[#586274] sm:px-6 lg:px-8"
          role="status"
        >
          Checking artisan access…
        </p>
      }
    >
      <AuthorizedDashboard>{children}</AuthorizedDashboard>
    </Suspense>
  );
}
