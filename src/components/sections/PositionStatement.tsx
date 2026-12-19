import { chapterNo } from '@/components/layout/Chapter';

interface Row {
  term: string;
  line: string;
  body: string;
}

/**
 * The positioning statement, set as large as a headline and read as one sentence down
 * the left edge: AI strategy. Intelligent engineering. Real business impact. Each term
 * is paired with the message behind it.
 */
export function PositionStatement({ id, index, label, rows }: { id: string; index: number; label: string; rows: readonly Row[] }) {
  return (
    <section id={id} data-chapter={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="panel outline-none">
      <div className="shell">
        <div aria-hidden data-reveal="rule" className="h-px bg-hairline-strong" />
        <div className="pt-section pb-[calc(var(--spacing-section)*0.75)]">
          <p className="mono flex gap-3 text-mono-xs text-slate">
            <span className="text-ink">{chapterNo(index)}</span>
            <span>{label}</span>
          </p>
          <h2 id={`${id}-title`} className="sr-only">
            {rows.map((r) => r.term).join(' ')}
          </h2>
          <div className="mt-8 lg:mt-12">
            {rows.map((row, i) => (
              <div key={row.term} className={`grid-page gap-y-5 py-8 lg:py-12 ${i > 0 ? 'border-t border-hairline' : ''}`}>
                <h3 data-reveal="lines" className="heading-2 col-span-4 lg:col-span-7">
                  <span className="line">
                    <span>{row.term}</span>
                  </span>
                </h3>
                <div className="col-span-4 lg:col-span-5 lg:pt-3">
                  <p className="aside lead">{row.line}</p>
                  <p className="mt-4 max-w-[44ch] text-mist">{row.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
