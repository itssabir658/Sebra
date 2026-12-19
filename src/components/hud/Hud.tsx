'use client';
import { useEffect } from 'react';
import { SiteHeader } from '@/components/hud/SiteHeader';
import { SiteMenu } from '@/components/hud/SiteMenu';
import { Cursor } from '@/components/hud/Cursor';
import { DebugReadout } from '@/components/hud/DebugReadout';
import { Preloader } from '@/components/hud/Preloader';
import { IndexRail } from '@/components/hud/IndexRail';
import { ModeToggle } from '@/components/hud/ModeToggle';
import { useSebra } from '@/store/sebra';
import { bump } from '@/lib/debug';

/**
 * Fixed DOM overlay above the canvas (§2.1). pointer-events:none; controls opt in.
 * Mounted once in the root layout.
 */
export function Hud() {
  const systems = useSebra((s) => s.currentRoute.startsWith('/systems'));

  useEffect(() => {
    bump('hudCommits');
  });

  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      <SiteHeader />
      <SiteMenu />
      {systems ? (
        <>
          <IndexRail />
          <ModeToggle />
        </>
      ) : null}
      <Preloader />
      <Cursor />
      <DebugReadout />
    </div>
  );
}
