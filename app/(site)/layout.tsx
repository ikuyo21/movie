import type { ReactNode } from 'react';
import { PreviewLayer } from '@/components/preview-layer';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { catalogue } from '@/lib/catalogue';
import styles from './layout.module.css';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.house}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <SiteHeader source={catalogue.id} />
      <main id="content" className={styles.main} tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
      <PreviewLayer />
    </div>
  );
}
