'use client';
import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { sebraStore } from '@/store/sebra';
import { resetScroll, scrollToTarget } from '@/lib/scroll';

/** Writes `currentRoute` and `routeQuery` from the URL (§2.1). Render inside <Suspense>. */
export function RouteSync() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const first = useRef(true);
  useEffect(() => {
    sebraStore.getState().setRouteQuery(query);
  }, [query]);
  useEffect(() => {
    sebraStore.getState().setRoute(pathname);
    if (first.current) {
      first.current = false;
      return;
    }
    // A link to a chapter on another page lands on that chapter; everything else starts at the top.
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target) scrollToTarget(target, true);
    else resetScroll();
    // A dive (threshold → systems) completes once the destination route is mounted.
    if (sebraStore.getState().diving) sebraStore.getState().setDiving(false);
  }, [pathname]);
  return null;
}
