'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { sebraStore } from '@/store/sebra';
import { resetScroll } from '@/lib/scroll';

/** Writes `currentRoute` from the pathname (§2.1). Render inside <Suspense>. */
export function RouteSync() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    sebraStore.getState().setRoute(pathname);
    if (first.current) {
      first.current = false;
      return;
    }
    resetScroll();
    // A dive (threshold → systems) completes once the destination route is mounted.
    if (sebraStore.getState().diving) sebraStore.getState().setDiving(false);
  }, [pathname]);
  return null;
}
