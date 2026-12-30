import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions, isGoogleOAuthEnabled } from '@/lib/auth';
import { AuthForm } from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Create Account — NaazTech Solutions',
  description: 'Register for a NaazTech Solutions customer account.',
};

export default async function RegisterPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) {
    redirect('/profile');
  }
  return <AuthForm mode="register" googleEnabled={isGoogleOAuthEnabled} />;
}
