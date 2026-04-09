import { cookies } from 'next/headers';
import Link from 'next/link';
import { fetchMe } from '@/lib/auth';

export async function HeaderNav() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  const session = await fetchMe(token);

  return (
    <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-sm text-neutral-700">
      <span className="hidden lg:inline text-neutral-500">Hi!</span>
      <Link href="/login" className="hover:text-ebay-blue hover:underline">
        Sign in
      </Link>
      <span className="text-neutral-300">|</span>
      <Link href="/signup" className="hover:text-ebay-blue hover:underline">
        Register
      </Link>
      <Link
        href="/"
        className="hidden sm:inline hover:text-ebay-blue hover:underline"
      >
        Daily Deals
      </Link>
      <Link href="/subscribe" className="hover:text-ebay-blue hover:underline">
        Sell
      </Link>
      <Link href="/subscribe" className="hidden md:inline hover:text-ebay-blue hover:underline">
        Subscribe
      </Link>
      {session ? (
        <>
          <span className="hidden xl:inline text-neutral-400 max-w-[140px] truncate">
            {session.user.email}
          </span>
          <Link href="/logout" className="hover:text-ebay-blue hover:underline">
            Sign out
          </Link>
        </>
      ) : null}
    </nav>
  );
}
