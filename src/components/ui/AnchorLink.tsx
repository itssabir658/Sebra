'use client';
import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { scrollToTarget } from '@/lib/scroll';

/**
 * In-page link (`#chapter`, or `#top`). Scrolls with Lenis so the motion matches the
 * rest of the site, clears the fixed header, keeps the URL shareable and moves focus
 * to the target. It is a real anchor, so it still works without JS.
 */
export function AnchorLink({ href, onClick, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const id = decodeURIComponent(href.replace(/^#/, ''));
    const target = id === 'top' ? null : document.getElementById(id);
    if (id !== 'top' && !target) return;
    e.preventDefault();
    scrollToTarget(target ?? 0);
    window.history.replaceState(null, '', target ? `#${id}` : window.location.pathname + window.location.search);
    target?.focus({ preventScroll: true });
  };
  return (
    <a href={href} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
