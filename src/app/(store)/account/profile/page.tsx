import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PasswordForm, ProfileForm } from '@/components/account/ProfileForms';
import { requireAccount } from '@/server/session';

export const metadata: Metadata = pageMetadata({
  title: 'Your profile',
  description: 'Your name, contact details and password.',
  path: '/account/profile',
  index: false,
});

export default async function ProfilePage() {
  const { name, phone, email } = await requireAccount('/account/profile');
  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="type-h1">Your profile</h1>
      <ProfileForm profile={{ name, phone: phone ?? '', email: email ?? '' }} />
      <PasswordForm />
    </div>
  );
}
