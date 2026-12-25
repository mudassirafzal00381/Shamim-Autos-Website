import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AUTH_LINK, AuthCard } from '@/components/account/AuthCard';
import { SignInForm } from '@/components/account/AuthForms';
import { safeNext } from '@/lib/safe-next';
import { getAccount } from '@/server/session';

export const metadata: Metadata = pageMetadata({
  title: 'Sign in',
  description: 'Sign in to your Shamim Autos account.',
  path: '/sign-in',
  index: false,
});

type Props = { searchParams: Promise<{ next?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  if (await getAccount()) redirect(next);
  return (
    <AuthCard
      title="Sign in"
      text="Your orders, addresses and cars."
      footer={
        <>
          New here?{' '}
          <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className={AUTH_LINK}>
            Create an account
          </Link>
          . You can also order without one.
        </>
      }
    >
      <SignInForm next={next} />
    </AuthCard>
  );
}
