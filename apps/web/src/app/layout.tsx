import type { Metadata, Viewport } from 'next';
import { BRAND } from '@pdf-wallah/shared';
import { BrandIcons } from '@/components/BrandIcons';
import { FloatWa } from '@/components/FloatWa';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HelpChat } from '@/components/HelpChat';
import { Providers } from '@/components/Providers';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light dark',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'PDF Wallah | Prayagraj — PDF Notes, Test Series aur Physical Books',
    template: '%s | PDF Wallah Prayagraj',
  },
  description:
    'PDF Wallah | Prayagraj — exam-wise, subject-wise PDF notes, test series aur physical books. Hindi Version PDF, English Version PDF, Physical Book Hindi aur English.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/icon.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: BRAND.name,
    description: 'Exam-wise Notes, Test Series aur Physical Books',
    locale: 'hi_IN',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <body>
        <Providers>
          <BrandIcons />
          <Header />
          {children}
          <Footer />
          <FloatWa />
          <HelpChat />
        </Providers>
      </body>
    </html>
  );
}
