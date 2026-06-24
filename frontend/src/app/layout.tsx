import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';
import { AuthProvider } from '@/contexts/AuthContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    template: '%s | FreightIQ',
    default: 'FreightIQ — AI-Powered Logistics Management',
  },
  description:
    'Smart logistics management platform for small and medium Indian transport companies. Real-time tracking, AI route optimisation, and digital document management.',
  keywords: ['logistics', 'freight', 'transport', 'India', 'fleet management', 'AI logistics'],
  authors: [{ name: 'FreightIQ' }],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'FreightIQ',
    title: 'FreightIQ — AI-Powered Logistics Management',
    description: 'Smart logistics platform for Indian transport companies.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background text-text-primary antialiased min-h-screen">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
