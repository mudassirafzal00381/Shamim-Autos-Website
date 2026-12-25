import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { AUTH_LINK, AuthCard } from '@/components/account/AuthCard';
import { ForgotPasswordForm } from '@/components/account/AuthForms';
import { whatsappLink } from '@/config/site';

export const metadata: Metadata = pageMetadata({
  title: 'Forgot your password',
  description: 'Get a link to set a new password.',
  path: '/forgot-password',
  index: false,
});

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      text="We email you a link to set a new one."
      footer={
        <>
          No email on your account?{' '}
          <a
            href={whatsappLink('Hi Shamim Autos, I cannot sign in to my account and it has no email.')}
            target="_blank"
            rel="noopener noreferrer"
            className={AUTH_LINK}
          >
            Message us
          </a>{' '}
          or go back to{' '}
          <Link href="/sign-in" className={AUTH_LINK}>
            sign in
          </Link>
          .
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
