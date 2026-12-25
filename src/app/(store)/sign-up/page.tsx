import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AUTH_LINK, AuthCard } from '@/components/account/AuthCard';
import { SignUpForm } from '@/components/account/AuthForms';
import { safeNext } from '@/lib/safe-next';
import { getAccount } from '@/server/session';

export const metadata: Metadata = pageMetadata({
  title: 'Create an account',
  description: 'Create a Shamim Autos account to save your cars, addresses and orders.',
  path: '/sign-up',
  index: false,
});

type Props = { searchParams: Promise<{ next?: string }> };

export default async function SignUpPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  if (await getAccount()) redirect(next);
  return (
    <AuthCard
      title="Create an account"
      text="Check out faster. Keep your cars and orders in one place."
      footer={
        <>
          Have an account?{' '}
          <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className={AUTH_LINK}>
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm next={next} />
    </AuthCard>
  );
}
