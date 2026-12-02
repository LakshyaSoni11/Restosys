import type { Metadata, Viewport } from 'next';
import { Manrope, Outfit } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Shell } from '@/components/layout/Shell';

const display = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
});

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'The Pass · Table service, without the wait',
  description: 'Scan, order, play and collect rewards from your table.',
};

export const viewport: Viewport = {
  themeColor: '#12100F',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
        <div className="ambient-grain" aria-hidden />
      </body>
    </html>
  );
}
