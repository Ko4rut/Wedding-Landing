import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { wedding } from './wedding';
import './globals.css';

export const metadata: Metadata = {
  title: `${wedding.groom} & ${wedding.bride} | Thiệp mời hôn lễ`,
  description: 'Trân trọng kính mời bạn đến chung vui trong ngày cưới của chúng tôi.',
  icons: { icon: '/wedding/icon.svg' },
};
export default function RootLayout({ children }: {children: ReactNode}) {
  return <html lang="vi"><body>{children}</body></html>;
}
