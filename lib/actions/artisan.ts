'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { makeArtisan } from '@/lib/users';

const DASHBOARD = '/dashboard/products';

/**
 * "Start selling": makes the signed-in user an artisan, then opens the dashboard (FR-002).
 * Reads the session itself, so a request can't change someone else's role.
 */
export async function becomeArtisan() {
  const user = await getSessionUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(DASHBOARD)}`);

  await makeArtisan({ githubId: user.id, name: user.name, avatarUrl: user.avatarUrl });

  // The browser already holds the "Start selling" version of this URL. Drop it so the
  // redirect renders the dashboard with the new role instead of the cached panel.
  revalidatePath('/dashboard', 'layout');
  redirect(DASHBOARD);
}
