import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions, isGoogleOAuthEnabled } from '@/lib/auth';
import { AuthForm } from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Sign In — NaazTech Solutions',
  description: 'Sign in to your NaazTech Solutions customer account.',
};

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) {
    redirect('/profile');
  }
  return <AuthForm mode="login" googleEnabled={isGoogleOAuthEnabled} />;
}
