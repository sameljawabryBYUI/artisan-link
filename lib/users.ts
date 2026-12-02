import 'server-only';
import connectToDatabase from '@/lib/mongoose';
import { UserModel } from '@/models/User';

export type GitHubProfile = {
  /** GitHub's numeric user id, as a string. Stable even if the username changes. */
  githubId: string;
  name: string;
  avatarUrl: string;
};

/**
 * Creates or updates the User for a GitHub account on every sign-in (issue #29).
 *
 * - First sign-in: inserts a User with role 'buyer'.
 * - Later sign-ins: refreshes name and avatar; the role is never changed here,
 *   so an artisan stays an artisan.
 *
 * `githubId` is unique in the schema, so this never creates duplicates.
 */
export async function saveGitHubUser({ githubId, name, avatarUrl }: GitHubProfile): Promise<void> {
  await connectToDatabase();
  await UserModel.updateOne(
    { githubId },
    {
      $set: { name, avatarUrl },
      $setOnInsert: { role: 'buyer' },
    },
    { upsert: true, runValidators: true }
  );
}
