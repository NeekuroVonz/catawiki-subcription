import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { fetchProduct, formatPrice, formatDate, timeLeft, ApiConnectionError } from '@/lib/api';
import type { BiddingHistoryEntry } from '@/lib/api';
import { fetchMe } from '@/lib/auth';
import { isAuthBypassed } from '@/lib/bypass';
import { ProductGallery } from '@/components/ProductGallery';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: PageProps) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  const bypass = isAuthBypassed();
  if (!bypass) {
    const session = await fetchMe(token);
    if (!session) redirect('/login');
    if (session.user.subscriptionStatus !== 'active') redirect('/subscribe');
  }

  const { id } = await params;
  let product;
  try {
    product = await fetchProduct(id, token);
  } catch (err) {
    if (err instanceof ApiConnectionError) {
      return (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-900">
          <h2 className="text-lg font-semibold">API unavailable</h2>
          <p className="mt-2 text-sm">{err.message}</p>
          <Link href="/" className="mt-4 inline-block text-sm font-medium text-amber-800 underline">
            ← Back to listings
          </Link>
        </div>
      );
    }
    notFound();
  }

  const thumb = (product.thumb_image ?? '').trim();
  const orig = (product.original_image ?? '').trim();
  const fallbackMain =
    (thumb && thumb !== 'No image' ? product.thumb_image : null) ||
    (orig && orig !== 'No image' ? product.original_image : null) ||
    product.product_images?.[0] ||
    '';
  const galleryImages =
    product.product_images && product.product_images.length > 0
      ? product.product_images.filter((u): u is string => typeof u === 'string' && u.startsWith('http'))
      : fallbackMain
        ? [fallbackMain]
        : [];
  const ended = !product.is_active || product.is_sold;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <nav className="text-sm text-ebay-blue">
        <Link href="/" className="hover:underline">
          ← Back to all listings
        </Link>
      </nav>

      <div className="bg-white rounded-md border border-neutral-200 overflow-hidden shadow-sm">
        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Gallery */}
          <ProductGallery
            images={galleryImages}
            title={product.product_title}
            ended={ended}
          />

          {/* Info */}
          <div>
            <h1 className="text-xl sm:text-2xl font-normal text-neutral-900 leading-tight">
              {product.product_title}
            </h1>
            {product.product_subtitle && (
              <p className="text-neutral-600 mt-1">{product.product_subtitle}</p>
            )}

            <div className="mt-6 p-4 bg-neutral-50 rounded-md border border-neutral-100 space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-neutral-600">Current bid</span>
                <span className="text-2xl font-bold text-neutral-900">
                  {formatPrice(product.current_bid_amount ?? product.min_bid_amount)}
                </span>
              </div>
              {!ended && product.bidding_end_time && (
                <p className="text-sm text-neutral-500">
                  Ends {formatDate(product.bidding_end_time)} · {timeLeft(product.bidding_end_time)}
                </p>
              )}
              {product.expert_estimate_min != null && product.expert_estimate_max != null && (
                <p className="text-sm text-neutral-600">
                  Expert estimate: {formatPrice(product.expert_estimate_min)} –{' '}
                  {formatPrice(product.expert_estimate_max)}
                </p>
              )}
              <p className="text-sm text-neutral-500">
                {product.bid_count} bid{product.bid_count !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="mt-6 pt-6 border-t border-neutral-200">
              <h3 className="font-semibold text-neutral-900">Seller</h3>
              <p className="text-neutral-700">{product.seller_name}</p>
              <div className="flex gap-4 mt-1 text-sm text-neutral-500">
                {product.seller_rating != null && (
                  <span>{Number(product.seller_rating).toFixed(1)}% positive</span>
                )}
                {product.seller_review_count > 0 && (
                  <span>{product.seller_review_count} reviews</span>
                )}
                {product.seller_country && <span>{product.seller_country}</span>}
              </div>
            </div>

            {product.product_url && (
              <a
                href={product.product_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block btn-primary no-underline"
              >
                View original listing →
              </a>
            )}
          </div>
        </div>

        {/* Description */}
        {(product.product_description || product.product_detail) && (
          <div className="border-t border-neutral-200 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 mb-3">Description</h2>
            {product.product_detail && (
              <p className="text-neutral-700 whitespace-pre-wrap mb-4">{product.product_detail}</p>
            )}
            {product.product_description && (
              <div className="text-neutral-600 text-sm whitespace-pre-wrap">
                {product.product_description}
              </div>
            )}
          </div>
        )}

        {/* Bidding history */}
        {product.bidding_history && product.bidding_history.length > 0 && (
          <div className="border-t border-neutral-200 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 mb-3">Bid history</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-neutral-500 border-b border-neutral-200">
                    <th className="pb-2 pr-4">Bidder</th>
                    <th className="pb-2 pr-4">Amount</th>
                    <th className="pb-2 pr-4">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {product.bidding_history.slice(0, 20).map((bid: BiddingHistoryEntry) => (
                    <tr key={bid.id} className="border-b border-neutral-100">
                      <td className="py-2 pr-4">{bid.bidderName}</td>
                      <td className="py-2 pr-4 font-medium">
                        {formatPrice(bid.localizedBidAmount)}
                      </td>
                      <td className="py-2 text-neutral-500">
                        {formatDate(bid.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {product.bidding_history.length > 20 && (
                <p className="text-neutral-500 text-sm mt-2">
                  Showing latest 20 of {product.bidding_history.length} bids
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

