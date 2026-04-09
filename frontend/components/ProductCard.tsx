'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { ProductListItem } from '@/lib/api';
import { formatPrice, timeLeft } from '@/lib/api';
import { clsx } from 'clsx';

export function ProductCard({ product }: { product: ProductListItem }) {
  // Backend sends thumb_image resolved from product_images when blank; treat "No image" as empty
  const thumb = (product.thumb_image ?? '').trim();
  const orig = (product.original_image ?? '').trim();
  const imgSrc =
    (thumb && thumb !== 'No image' ? thumb : null) ||
    (orig && orig !== 'No image' ? orig : null) ||
    '/placeholder.svg';
  const ended = !product.is_active || product.is_sold;

  const cardClassName = clsx(
    'block bg-white rounded-md border border-neutral-200 overflow-hidden',
    !ended && 'card-hover',
    ended && 'cursor-default opacity-90'
  );

  const content = (
    <>
      <div className="relative aspect-square bg-neutral-100">
        {imgSrc.startsWith('http') ? (
          <Image
            src={imgSrc}
            alt={product.product_title}
            fill
            className="object-contain p-2"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            unoptimized={imgSrc.includes('catawiki')}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-neutral-400 text-sm">
            No image
          </div>
        )}
        {ended && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-600 text-white px-3 py-1 rounded text-sm font-medium">
              Ended
            </span>
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-normal text-accent line-clamp-2 text-sm min-h-[2.5rem] leading-snug hover:underline">
          {product.product_title}
        </h3>
        {product.product_subtitle && (
          <p className="text-xs text-neutral-500 mt-0.5 line-clamp-1">
            {product.product_subtitle}
          </p>
        )}
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <span className="text-neutral-900 font-bold text-lg">
            {formatPrice(product.current_bid_amount ?? product.min_bid_amount)}
          </span>
          {!ended && (
            <span className="text-xs text-neutral-500 whitespace-nowrap">
              {timeLeft(product.bidding_end_time)}
            </span>
          )}
        </div>
        <p className="text-xs text-neutral-500 mt-1">
          {product.bid_count} bid{product.bid_count !== 1 ? 's' : ''}
          {product.seller_country && ` · ${product.seller_country}`}
        </p>
      </div>
    </>
  );

  if (ended) {
    return <div className={cardClassName}>{content}</div>;
  }

  return (
    <Link href={`/products/${product.id}`} className={cardClassName}>
      {content}
    </Link>
  );
}
