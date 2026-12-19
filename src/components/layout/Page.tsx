import type { ReactNode } from 'react';
import { RevealScope } from '@/components/layout/RevealScope';
import { SiteFooter } from '@/components/layout/SiteFooter';

/** Wrapper for every editorial page: scroll reveals scoped to this page, then the footer. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <RevealScope>
      {children}
      <SiteFooter />
    </RevealScope>
  );
}
