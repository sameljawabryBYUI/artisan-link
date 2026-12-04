import { connection, NextResponse } from 'next/server';
import { getCurrentUser, getSessionUser, type SessionUser } from '@/lib/auth';
import connectToDatabase from '@/lib/mongoose';
import { UserModel } from '@/models/User';

async function findArtisan(githubId: string) {
  await connectToDatabase();
  return UserModel.findOne({ githubId, role: 'artisan' }).select('_id name').lean();
}

/**
 * For Route Handlers and Server Actions that require an artisan.
 * Returns the artisan's MongoDB id and name, or a 401/403 response to send back.
 */
export async function requireArtisan() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return {
      authorized: false,
      response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }

  const artisan = await findArtisan(sessionUser.id);
  if (!artisan) {
    return {
      authorized: false,
      response: NextResponse.json({ error: 'Artisan access required.' }, { status: 403 }),
    };
  }

  return {
    authorized: true,
    artisanId: artisan._id,
    artisanName: artisan.name,
  } as const;
}

export type ArtisanAccess =
  | { status: 'signed-out' }
  | { status: 'not-artisan'; user: SessionUser }
  | { status: 'artisan'; user: SessionUser };

/**
 * For Server Components (pages and layouts), such as the dashboard.
 * Render the component that calls this inside <Suspense>.
 *
 * It reads the session through getCurrentUser() because Cache Components
 * doesn't allow requireArtisan()'s direct session read while rendering.
 * The role is still checked against MongoDB on every request.
 */
export async function getArtisanAccess(): Promise<ArtisanAccess> {
  const user = await getCurrentUser();
  if (!user) return { status: 'signed-out' };

  // The MongoDB driver reads the clock (new Date()), which isn't allowed while
  // Next prerenders or prefetches the page. Wait for the real request first.
  await connection();
  const artisan = await findArtisan(user.id);
  return artisan ? { status: 'artisan', user } : { status: 'not-artisan', user };
}
