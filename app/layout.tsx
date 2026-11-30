import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { siteDescription, siteTitle } from '@/lib/layout.shared';
import './global.css';

export const metadata: Metadata = {
  title: { default: siteTitle, template: `%s | ${siteTitle}` },
  description: siteDescription,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>
        <RootProvider search={{ options: { type: 'static', api: '/api/search.json' } }}>
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
