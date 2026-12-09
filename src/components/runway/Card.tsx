'use client';
import type { PillarCard } from '@/content/pillars';
import { sebraStore } from '@/store/sebra';

/** Editorial card (§4.3 state 2). In blueprint mode a click snaps it up for inspection. */
export function Card({ card, tone }: { card: PillarCard; tone: string }) {
  const onClick = () => {
    const s = sebraStore.getState();
    if (s.viewMode === 'blueprint' && !s.focusedCardId) s.focusCard(card.id);
  };
  return (
    <article
      data-card={card.id}
      data-pillar-card={card.id.slice(0, 2)}
      onClick={onClick}
      className={`pointer-events-auto border border-hairline p-6 transition-colors duration-[180ms] hover:border-hairline-strong ${tone}`}
    >
      <p className="mono text-mono-xs text-slate">{card.id.replace('-', '.')}</p>
      <h3 className="mt-5 text-lead font-medium tracking-[-0.02em] text-ink">{card.title}</h3>
      <p className="mt-3 text-slate">{card.body}</p>
      <ul className="mono mt-6 flex flex-wrap gap-x-4 gap-y-1 text-mono-xs text-slate">
        {card.spec.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </article>
  );
}
