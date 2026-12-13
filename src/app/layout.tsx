import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Be_Vietnam_Pro, Noto_Serif } from 'next/font/google';
import { wedding } from './wedding';
import './globals.css';

const sans = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-wedding-sans',
});

const serif = Noto_Serif({
  subsets: ['latin', 'vietnamese'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-wedding-serif',
});

export const metadata: Metadata = {
  title: `${wedding.groom} & ${wedding.bride} | Thiệp mời hôn lễ`,
  description: 'Trân trọng kính mời bạn đến chung vui trong ngày cưới của chúng tôi.',
  icons: { icon: '/wedding/icon.svg' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
