import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { GoogleAnalytics } from '@/components/GoogleAnalytics';
import { HideOnAdmin } from '@/components/HideOnAdmin';
import { RevealObserver } from '@/components/RevealObserver';

export const metadata: Metadata = {
  metadataBase: new URL('https://naaztechsolutions.in'),
  title: 'NaazTech Solutions — Custom AI & RAG Software Development Agency',
  description:
    'NaazTech Solutions builds enterprise RAG AI pipelines, custom web and mobile apps, LMS portals, and cloud solutions based out of Budaun, UP, India.',
  keywords: [
    'RAG Pipeline Development',
    'AI Chatbot Development',
    'Custom Web Development',
    'LMS Development',
    'Software Engineering Agency Budaun UP India',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'NaazTech Solutions — Custom AI & RAG Software Development Services',
    description:
      'Enterprise RAG AI Pipelines, Custom Web & Mobile Apps, LMS Platforms, Cloud & DevOps Engineering.',
    type: 'website',
    url: 'https://naaztechsolutions.in/',
    siteName: 'NaazTech Solutions',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NaazTech Solutions — Custom AI & RAG Software Development Agency',
    description:
      'Enterprise RAG AI Pipelines, Custom Web & Mobile Apps, LMS Platforms, Cloud & DevOps Engineering.',
  },
  verification: {
    google: 'google40117981de1d6bfe',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/css/style.css" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="alternate icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.png" />
      </head>
      <body>
        <GoogleAnalytics />
        <AuthProvider>
          <HideOnAdmin>
            <Navbar />
          </HideOnAdmin>
          <RevealObserver />
          <main>{children}</main>
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>
        </AuthProvider>
      </body>
    </html>
  );
}
