'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { MouseEvent } from 'react';
import { sebraStore } from '@/store/sebra';
import { DUR } from '@/lib/gsap';
import { Bracket } from '@/components/ui/Bracket';
import { Pip, hairlineClass } from '@/components/ui/HairlineButton';
import { threshold } from '@/content/threshold';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

/**
 * `[ ENTER SYSTEMS ]` (§4.2). Sets `diving`; SceneDirector flies the camera into the
 * monolith and PageFrame fades the DOM, then the route changes mid-dive. It stays a
 * real link, so it works without JS and with modifier keys.
 */
export function EnterSystems() {
  const router = useRouter();
  const { label, href } = threshold.cta;

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const s = sebraStore.getState();
    if (s.diving) return;
    s.setViewMode('constellation'); // the dive resolves into the constellation
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      router.push(href);
      return;
    }
    s.setDiving(true);
    window.setTimeout(() => router.push(href), DUR.camera * 700);
  };

  return (
    <Link href={href} onClick={onClick} data-magnetic className={hairlineClass(true)}>
      <Pip active />
      <Bracket>{label}</Bracket>
    </Link>
  );
}
