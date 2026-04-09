'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get('search') ?? '');

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const params = new URLSearchParams(searchParams);
      if (q.trim()) params.set('search', q.trim());
      else params.delete('search');
      params.delete('page');
      router.push(`/?${params}`);
    },
    [q, router, searchParams]
  );

  return (
    <form onSubmit={submit} className="flex w-full gap-0 rounded-full border-2 border-neutral-900 overflow-hidden bg-white shadow-inner focus-within:ring-2 focus-within:ring-ebay-blue/30 focus-within:border-ebay-blue">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for anything"
        className="flex-1 min-w-0 border-0 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:ring-0"
      />
      <button type="submit" className="btn-primary shrink-0 rounded-none rounded-r-full px-6 sm:px-8">
        Search
      </button>
    </form>
  );
}
