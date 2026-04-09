import Link from 'next/link';

const categories = [
  { label: 'Daily deals', href: '/?activeOnly=true&page=1' },
  { label: 'Auctions', href: '/?activeOnly=true&page=1' },
  { label: 'Collectibles', href: '/?search=collectible&page=1' },
  { label: 'Art', href: '/?search=art&page=1' },
  { label: 'Jewelry', href: '/?search=jewelry&page=1' },
  { label: 'Fashion', href: '/?search=fashion&page=1' },
];

export function CategoryStrip() {
  return (
    <div className="bg-white border-b border-ebay-border text-sm">
      <div className="max-w-[1400px] mx-auto px-4 flex items-center gap-1 sm:gap-4 overflow-x-auto py-2.5 no-scrollbar">
        <span className="shrink-0 font-semibold text-neutral-800 pr-2">Shop by category</span>
        {categories.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="shrink-0 text-ebay-blue hover:underline px-1.5 py-0.5 rounded-sm hover:bg-blue-50"
          >
            {c.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
