'use client';

import Image from 'next/image';
import { useState, useCallback, useEffect } from 'react';
import { clsx } from 'clsx';

interface ProductGalleryProps {
  images: string[];
  title: string;
  ended?: boolean;
}

export function ProductGallery({ images, title, ended }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const hasImages = images.length > 0;
  const mainSrc = hasImages ? images[selectedIndex] : '';
  const showThumbnails = images.length > 1;

  const goPrev = useCallback(() => {
    setSelectedIndex((i) => (i <= 0 ? images.length - 1 : i - 1));
  }, [images.length]);

  const goNext = useCallback(() => {
    setSelectedIndex((i) => (i >= images.length - 1 ? 0 : i + 1));
  }, [images.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxOpen, goPrev, goNext]);

  if (!hasImages) {
    return (
      <div className="space-y-4">
        <div className="relative aspect-square bg-neutral-100 rounded-lg overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center text-neutral-400">
            No image
          </div>
          {ended && (
            <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded text-sm font-medium">
              Auction ended
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="relative aspect-square bg-neutral-100 rounded-lg overflow-hidden cursor-zoom-in"
        onClick={() => setLightboxOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setLightboxOpen(true);
          }
        }}
        aria-label="View full size image"
      >
        <Image
          src={mainSrc}
          alt={title}
          fill
          className="object-contain p-4"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
          unoptimized={mainSrc.includes('catawiki')}
        />
        {ended && (
          <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded text-sm font-medium">
            Auction ended
          </div>
        )}
      </div>

      {showThumbnails && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {images.slice(0, 20).map((url, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedIndex(i)}
              className={clsx(
                'relative w-16 h-16 flex-shrink-0 rounded border-2 overflow-hidden bg-neutral-50 transition-colors',
                selectedIndex === i
                  ? 'border-accent ring-2 ring-accent ring-offset-2'
                  : 'border-neutral-200 hover:border-neutral-300'
              )}
              aria-label={`View image ${i + 1}`}
              aria-pressed={selectedIndex === i}
            >
              <Image
                src={url}
                alt=""
                fill
                className="object-cover"
                sizes="64px"
                unoptimized
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 z-10 text-white hover:text-neutral-300 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          {showThumbnails && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white hover:text-neutral-300 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                aria-label="Previous image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white hover:text-neutral-300 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                aria-label="Next image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </>
          )}
          <div
            className="relative max-w-4xl max-h-[90vh] w-full aspect-square"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={mainSrc}
              alt={title}
              fill
              className="object-contain"
              sizes="100vw"
              unoptimized={mainSrc.includes('catawiki')}
            />
          </div>
          {showThumbnails && (
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-sm">
              {selectedIndex + 1} / {images.length}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
