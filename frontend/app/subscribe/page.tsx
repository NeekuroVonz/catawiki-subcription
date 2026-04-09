'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createCheckoutSession } from '@/lib/auth';

export default function SubscribePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async () => {
    setError('');
    setLoading(true);
    try {
      const base = typeof window !== 'undefined' ? window.location.origin : '';
      const { url } = await createCheckoutSession(
        base + '/subscribe/success',
        base + '/subscribe'
      );
      if (url) window.location.href = url;
      else setError('Could not start checkout');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6 py-12 text-center">
      <h1 className="text-2xl font-bold text-neutral-900">Subscribe to view listings</h1>
      <p className="text-neutral-600">
        Access all product listings with a monthly subscription.
      </p>
      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <p className="text-3xl font-bold text-accent">$20<span className="text-lg font-normal text-neutral-500">/month</span></p>
        <p className="mt-2 text-sm text-neutral-500">Cancel anytime</p>
        {error && (
          <p className="mt-4 text-sm text-red-600">{error}</p>
        )}
        <button
          onClick={handleSubscribe}
          disabled={loading}
          className="mt-6 w-full btn-primary disabled:opacity-50"
        >
          {loading ? 'Redirecting to checkout...' : 'Subscribe now'}
        </button>
      </div>
      <p className="text-sm text-neutral-500">
        <Link href="/" className="text-accent hover:underline">Back to home</Link>
      </p>
    </div>
  );
}
