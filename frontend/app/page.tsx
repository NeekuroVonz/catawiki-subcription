import { Suspense } from 'react';
import { fetchProducts, ApiConnectionError } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { SearchBar } from '@/components/SearchBar';
import Link from 'next/link';

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string; activeOnly?: string }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? '1', 10));
  const search = params.search ?? undefined;
  const activeOnly = params.activeOnly === 'true' || params.activeOnly === '1';

  let data;
  try {
    data = await fetchProducts(page, 24, search, activeOnly);
  } catch (err) {
    if (err instanceof ApiConnectionError) {
      return (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-900">
          <h2 className="text-lg font-semibold">API unavailable</h2>
          <p className="mt-2 text-sm">{err.message}</p>
          <p className="mt-2 text-sm opacity-90">
            Backend URL: <code className="rounded bg-amber-100 px-1">{err.url.split('?')[0]}</code>
          </p>
        </div>
      );
    }
    throw err;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-neutral-900">
          {search ? `Results for "${search}"` : 'All listings'}
        </h1>
        <Suspense fallback={null}>
          <SearchBar />
        </Suspense>
      </div>

      <div className="flex gap-2 text-sm">
        <Link
          href={buildFilterUrl(search, true, 1)}
          className={activeOnly ? 'font-semibold text-accent' : 'text-neutral-600 hover:text-accent'}
        >
          Active only
        </Link>
        <span className="text-neutral-300">|</span>
        <Link
          href={buildFilterUrl(search, false, 1)}
          className={!activeOnly ? 'font-semibold text-accent' : 'text-neutral-600 hover:text-accent'}
        >
          All
        </Link>
      </div>

      <p className="text-neutral-600 text-sm">
        {data.total} item{data.total !== 1 ? 's' : ''} found
      </p>

      {data.items.length === 0 ? (
        <div className="bg-white rounded-lg border border-neutral-200 p-12 text-center text-neutral-500">
          No products match your criteria. Try a different search or show all listings.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {data.totalPages > 1 && (
            <nav className="flex justify-center gap-2 pt-6">
              {page > 1 && (
                <Link
                  href={buildPageUrl(params, page - 1)}
                  className="px-4 py-2 rounded border border-neutral-300 text-sm hover:bg-neutral-50"
                >
                  Previous
                </Link>
              )}
              <span className="px-4 py-2 text-sm text-neutral-600">
                Page {page} of {data.totalPages}
              </span>
              {page < data.totalPages && (
                <Link
                  href={buildPageUrl(params, page + 1)}
                  className="px-4 py-2 rounded border border-neutral-300 text-sm hover:bg-neutral-50"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}

function buildPageUrl(
  params: { page?: string; search?: string; activeOnly?: string },
  page: number
): string {
  return buildFilterUrl(params.search, params.activeOnly === 'true', page);
}

function buildFilterUrl(search: string | undefined, activeOnly: boolean, page: number): string {
  const p = new URLSearchParams();
  if (search) p.set('search', search);
  if (activeOnly) p.set('activeOnly', 'true');
  p.set('page', String(page));
  return `/?${p}`;
}
