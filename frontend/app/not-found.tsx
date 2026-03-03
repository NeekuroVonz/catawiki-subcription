import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[40vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-2xl font-bold text-neutral-900">Product not found</h1>
      <p className="text-neutral-600 mt-2">This listing may have been removed or the ID is invalid.</p>
      <Link href="/" className="mt-6 btn-primary">
        Back to listings
      </Link>
    </div>
  );
}
