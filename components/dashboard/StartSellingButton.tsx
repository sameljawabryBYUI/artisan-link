'use client';

import { useFormStatus } from 'react-dom';

/** Submit button for the "Start selling" form; disabled while the role is being saved. */
export function StartSellingButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-11 w-full items-center justify-center rounded-lg bg-indigo px-4 font-semibold text-white transition-colors hover:bg-indigo-dark disabled:opacity-70"
    >
      {pending ? 'Setting up your shop…' : 'Start selling'}
    </button>
  );
}
