import type { Metadata } from 'next';
import { Open_Sans } from 'next/font/google';
import './globals.css';
import { HeaderNav } from '@/components/HeaderNav';
import { CategoryStrip } from '@/components/CategoryStrip';
import { SearchBar } from '@/components/SearchBar';
import { Suspense } from 'react';
import Link from 'next/link';

const openSans = Open_Sans({
  subsets: ['latin'],
  variable: '--font-marketplace',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Marketplace – Browse auctions & deals',
  description: 'Browse auction listings, bids, and seller details.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={openSans.variable}>
      <body className={`${openSans.className} min-h-screen antialiased bg-[#f7f7f7] text-[#111820]`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow"
        >
          Skip to main content
        </a>

        <header className="bg-white border-b border-ebay-border sticky top-0 z-50 shadow-sm">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:gap-4">
              <div className="flex items-center justify-between gap-4 md:justify-start">
                <Link
                  href="/"
                  className="shrink-0 text-[1.65rem] leading-none font-bold tracking-tight text-ebay-blue"
                  style={{ letterSpacing: '-0.02em' }}
                >
                  Marketplace
                </Link>
                <div className="flex md:hidden">
                  <HeaderNav />
                </div>
              </div>

              <div className="flex-1 min-w-0 max-w-3xl mx-auto w-full">
                <Suspense fallback={<div className="h-11 rounded-full bg-neutral-100 animate-pulse" />}>
                  <SearchBar />
                </Suspense>
              </div>

              <div className="hidden md:flex shrink-0">
                <HeaderNav />
              </div>
            </div>
          </div>
          <CategoryStrip />
        </header>

        <main id="main-content" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
          {children}
        </main>

        <footer className="mt-auto border-t border-ebay-border bg-neutral-100 text-sm">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-neutral-600">
            <div>
              <h3 className="font-semibold text-neutral-900 mb-3">Buy</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/" className="hover:text-ebay-blue hover:underline">
                    All listings
                  </Link>
                </li>
                <li>
                  <Link href="/?activeOnly=true" className="hover:text-ebay-blue hover:underline">
                    Active auctions
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 mb-3">Sell</h3>
              <p className="text-neutral-500">List your items and reach buyers worldwide.</p>
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 mb-3">About</h3>
              <p className="text-neutral-500">A demo marketplace inspired by classic auction sites.</p>
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 mb-3">Help</h3>
              <p className="text-neutral-500">Questions? Check seller ratings and item descriptions.</p>
            </div>
          </div>
          <div className="border-t border-ebay-border bg-white py-4 text-center text-xs text-neutral-500">
            © {new Date().getFullYear()} Marketplace · Demo UI · product data for display only
          </div>
        </footer>
      </body>
    </html>
  );
}
