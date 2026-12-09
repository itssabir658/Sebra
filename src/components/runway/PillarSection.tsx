import type { Pillar } from '@/content/pillars';
import { Card } from '@/components/runway/Card';

export const TONE_CLASSES = ['bg-carbon', 'bg-carbon-2', 'bg-carbon-3', 'bg-carbon-4', 'bg-carbon-5'];

/**
 * One pillar on the runway: opener (space for the WebGL mini constellation, index,
 * title, summary) followed by its cards. The section itself is transparent; the
 * tonal shift is drawn on the WebGL floor so the grid stays visible through it.
 */
export function PillarSection({ pillar, index }: { pillar: Pillar; index: number }) {
  const tone = TONE_CLASSES[index % TONE_CLASSES.length];
  return (
    <section data-opener={pillar.id} className="relative px-6 pt-10 pb-[24vh]">
      <div className="h-[140px]" aria-hidden />
      <p className="mono text-mono-xs text-slate">{`${pillar.id} // ${pillar.capabilities.length} CAPABILITIES`}</p>
      <h2 data-opener-title={pillar.id} className="display mt-4 text-h2 font-medium text-ink">
        {pillar.title}
      </h2>
      <p className="mt-6 max-w-[48ch] text-lead text-slate">{pillar.summary}</p>
      <ul className="mono mt-8 flex flex-wrap gap-x-5 gap-y-1 text-mono-xs text-slate">
        {pillar.capabilities.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {pillar.cards.map((card) => (
          <Card key={card.id} card={card} tone={tone} />
        ))}
      </div>
    </section>
  );
}
