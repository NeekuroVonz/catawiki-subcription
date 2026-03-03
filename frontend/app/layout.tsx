import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-geist-sans' });

export const metadata: Metadata = {
  title: 'Catawiki Auctions – Browse Bidding Products',
  description: 'View Catawiki auction products and bidding data.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen antialiased font-sans">
        <header className="bg-white border-b border-neutral-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
            <a href="/" className="text-xl font-bold text-accent">
              Catawiki Auctions
            </a>
            <nav className="flex gap-6 text-sm text-neutral-600">
              <a href="/" className="hover:text-accent transition-colors">
                All listings
              </a>
            </nav>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">{children}</main>
        <footer className="border-t border-neutral-200 mt-12 py-6 text-center text-sm text-neutral-500">
          View-only product browser. Data from Catawiki.
        </footer>
      </body>
    </html>
  );
}
