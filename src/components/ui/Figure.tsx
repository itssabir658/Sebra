import type { ReactNode } from 'react';

/**
 * Frame for an interactive figure: a hairline sheet with its caption underneath. The
 * caption is where a figure says what it is and, when it is conceptual, that it is.
 * The frame is a size container: a figure lays itself out by the room it is given
 * (`@…` variants), not by the width of the window.
 */
export function Figure({ caption, children, className = '' }: { caption: string; children: ReactNode; className?: string }) {
  return (
    <figure data-reveal="fade" className={className}>
      <div className="@container border border-hairline-strong bg-plate">{children}</div>
      <figcaption className="mono mt-4 max-w-[70ch] text-mono-xs text-slate">{caption}</figcaption>
    </figure>
  );
}
