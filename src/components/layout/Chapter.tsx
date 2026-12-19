import type { ReactNode } from 'react';
import { Lines } from '@/components/ui/Lines';

export interface ChapterRef {
  id: string;
  label: string;
}

/** Two-digit position of a chapter in its page. */
export const chapterNo = (i: number) => String(i + 1).padStart(2, '0');

interface Props {
  id: string;
  no: string;
  label: string;
  title: string;
  aside?: string;
  intro?: string;
  children?: ReactNode;
  /** Narrower measure for the heading on chapters whose title is long. */
  titleClass?: string;
}

/**
 * One chapter of a page: a panel that slides over the stage and hides it. The margin
 * column carries the chapter mark (number and name), which stays in view while its
 * chapter is being read, so the numbering is wayfinding rather than decoration.
 */
export function Chapter({ id, no, label, title, aside, intro, children, titleClass = 'max-w-[16ch]' }: Props) {
  return (
    <section id={id} data-chapter={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="panel outline-none">
      <div className="shell">
        <div aria-hidden data-reveal="rule" className="h-px bg-hairline-strong" />
        <div className="grid-page gap-y-8 py-section">
          <div className="col-span-4 lg:col-span-3">
            <p className="mono flex gap-3 text-mono-xs text-slate lg:sticky lg:top-[calc(var(--spacing-header)+28px)]">
              <span className="text-ink">{no}</span>
              <span>{label}</span>
            </p>
          </div>
          <div className="col-span-4 min-w-0 lg:col-span-9">
            <h2 id={`${id}-title`} data-reveal="lines" className={`heading-2 ${titleClass}`}>
              <Lines lines={[title]} aside={aside} />
            </h2>
            {intro ? <p className="lead mt-7 max-w-[38ch] text-mist lg:mt-9">{intro}</p> : null}
            {children ? <div className="mt-12 lg:mt-20">{children}</div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
