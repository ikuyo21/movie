import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import { Suspense, type ReactNode } from 'react';
import { PageWait } from '@/components/page-wait';
import { catalogue } from '@/lib/catalogue';
import { site, wordsFor } from '@/lib/site';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

const { tagline, description } = wordsFor[catalogue.id];

export const metadata: Metadata = {
  title: { default: `${site.name}: ${tagline}`, template: `%s | ${site.name}` },
  description,
};

export const viewport: Viewport = {
  themeColor: '#100f0e',
  colorScheme: 'dark',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} data-catalogue={catalogue.id}>
      <body>
        {children}
        <Suspense>
          <PageWait />
        </Suspense>
      </body>
    </html>
  );
}
