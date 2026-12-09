'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { SebraWordmark } from '@/components/ui/SebraWordmark';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { SoundToggle } from '@/components/hud/SoundToggle';
import { Cursor } from '@/components/hud/Cursor';
import { DebugReadout } from '@/components/hud/DebugReadout';
import { Preloader } from '@/components/hud/Preloader';
import { IndexRail } from '@/components/hud/IndexRail';
import { ModeToggle } from '@/components/hud/ModeToggle';
import { navigation } from '@/content/navigation';
import { useSebra } from '@/store/sebra';
import { bump } from '@/lib/debug';

/**
 * Fixed DOM overlay above the canvas (§2.1). pointer-events:none; controls opt in.
 * Mounted once in the root layout.
 */
export function Hud() {
  const route = useSebra((s) => s.currentRoute);

  useEffect(() => {
    bump('hudCommits');
  });

  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      <header className="flex items-start justify-between p-5 md:p-8">
        <Link href="/" data-magnetic aria-label="SEBRA home" className="pointer-events-auto block py-1 text-ink">
          <SebraWordmark className="h-[14px] w-auto" />
        </Link>
        <nav className="flex items-center gap-6">
          {navigation.map((item) => {
            const active = item.href === '/' ? route === '/' : route.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                data-magnetic
                aria-current={active ? 'page' : undefined}
                className={`mono pointer-events-auto hidden items-center gap-2 py-2 text-mono-xs md:inline-flex ${active ? 'text-ink' : 'text-slate hover:text-ink'}`}
              >
                <span aria-hidden className={`size-[5px] ${active ? 'bg-signal' : 'border border-slate'}`} />
                {`${item.index} // ${item.label}`}
              </Link>
            );
          })}
          <SoundToggle />
        </nav>
      </header>
      {route.startsWith('/systems') ? (
        <>
          <IndexRail />
          <ModeToggle />
        </>
      ) : (
        <div className="absolute bottom-5 left-5 md:bottom-8 md:left-8">
          <MonoLabel>SEBRA // OPERATIONAL COMPRESSION</MonoLabel>
        </div>
      )}
      <Preloader />
      <Cursor />
      <DebugReadout />
    </div>
  );
}
