'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

interface Props {
  href: string;
  className?: string;
  children: ReactNode;
}

/** Clears the filters, and disappears with them. The focus goes to the heading instead of nowhere. */
export function ClearLink({ href, className, children }: Props) {
  return (
    <Link
      href={href}
      scroll={false}
      className={className}
      onClick={() => document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })}
    >
      {children}
    </Link>
  );
}
