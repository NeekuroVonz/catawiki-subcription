import Link from 'next/link';

export default function SubscribeSuccessPage() {
  return (
    <div className="mx-auto max-w-md space-y-6 py-12 text-center">
      <h1 className="text-2xl font-bold text-neutral-900">You&apos;re subscribed</h1>
      <p className="text-neutral-600">
        Your subscription is active. You can now view all product listings.
      </p>
      <Link href="/" className="inline-block btn-primary">
        View listings
      </Link>
    </div>
  );
}
