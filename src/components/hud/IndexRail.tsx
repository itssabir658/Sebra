'use client';
import { useSebra, sebraStore } from '@/store/sebra';
import { pillars } from '@/content/pillars';
import { Pip } from '@/components/ui/HairlineButton';
import { scrollToPillar } from '@/components/runway/Runway';
import type { PillarId } from '@/types/sebra';

/**
 * Persistent left index rail (§4.3): the five pillars, active in ink with a signal pip.
 * Constellation: click zooms into the cluster. Editorial / blueprint: jumps to it.
 */
export function IndexRail() {
  const route = useSebra((s) => s.currentRoute);
  const active = useSebra((s) => s.activePillar);
  if (!route.startsWith('/systems')) return null;

  const go = (id: PillarId) => {
    const s = sebraStore.getState();
    if (s.focusedCardId || s.zoomPillar) return;
    if (s.viewMode === 'constellation') s.zoomToPillar(id);
    else {
      s.setActivePillar(id);
      scrollToPillar(id);
    }
  };

  return (
    <nav aria-label="Pillars" className="fixed top-1/2 left-5 hidden -translate-y-1/2 md:left-8 lg:block">
      <ul className="space-y-3">
        {pillars.map((p) => {
          const on = active === p.id;
          return (
            <li key={p.id}>
              <button
                type="button"
                data-magnetic
                data-rail-item={p.id}
                aria-current={on ? 'true' : undefined}
                onClick={() => go(p.id)}
                className={`mono pointer-events-auto inline-flex items-center gap-2 py-1 text-mono-xs ${on ? 'text-ink' : 'text-slate hover:text-ink'}`}
              >
                <Pip active={on} />
                {`${p.id} // ${p.short}`}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
