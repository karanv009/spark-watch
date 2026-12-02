'use client';

import { useState } from 'react';
import { signOut } from '@/services/session';

export default function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSignOut() {
    setMessage('');
    setPending(true);
    try {
      await signOut();
      window.location.replace('/login');
    } catch {
      setMessage('Sign-out failed. Try again.');
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={pending}
        className="rounded-lg border border-white/20 px-4 py-2 text-sm text-white hover:border-emerald-300 focus-visible:outline focus-visible:outline-emerald-300 disabled:opacity-50"
      >
        {pending ? 'Signing out…' : 'Sign out'}
      </button>
      {message && <p role="alert" className="mt-2 text-sm text-red-200">{message}</p>}
    </div>
  );
}
