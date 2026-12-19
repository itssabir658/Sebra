'use client';
import type { KeyboardEvent } from 'react';
import type { PillarCard } from '@/content/pillars';
import { sebraStore, useSebra } from '@/store/sebra';

/**
 * Editorial card (§4.3 state 2). In blueprint mode a click, or Enter / Space with the
 * card focused, snaps it up for inspection; outside blueprint it is plain reading
 * matter and takes no focus.
 */
export function Card({ card, tone }: { card: PillarCard; tone: string }) {
  const blueprint = useSebra((s) => s.viewMode === 'blueprint');
  const inspect = () => {
    const s = sebraStore.getState();
    if (s.viewMode === 'blueprint' && !s.focusedCardId) s.focusCard(card.id);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    inspect();
  };
  const control = blueprint
    ? ({ role: 'button', tabIndex: 0, 'aria-label': `Inspect ${card.title}`, 'data-cursor': 'inspect', onKeyDown } as const)
    : {};
  return (
    <article
      data-card={card.id}
      data-pillar-card={card.id.slice(0, 2)}
      onClick={inspect}
      {...control}
      className={`pointer-events-auto border border-hairline-strong p-6 transition-colors duration-[180ms] hover:border-hairline-bright ${tone}`}
    >
      <p className="mono text-mono-xs text-slate">{card.id.replace('-', '.')}</p>
      <h3 className="heading-4 mt-5 text-ink">{card.title}</h3>
      <p className="mt-3 text-mist">{card.body}</p>
      <ul className="mono mt-6 flex flex-wrap gap-x-4 gap-y-1 text-mono-xs text-slate">
        {card.spec.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </article>
  );
}
