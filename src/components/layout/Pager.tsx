import Link from 'next/link';
import { nextSheet, sheets } from '@/content/site';

/** Bottom-of-page link to the next sheet in the set, so every page leads somewhere. */
export function Pager({ from }: { from: string }) {
  const next = nextSheet(from);
  return (
    <nav aria-label="Next page" className="panel">
      <div className="shell">
        <div aria-hidden data-reveal="rule" className="h-px bg-hairline-strong" />
        <Link href={next.href} data-cursor="open" className="group pointer-events-auto grid-page gap-y-6 py-16 lg:py-24">
          <p className="mono col-span-4 flex gap-3 text-mono-xs text-slate lg:col-span-3">
            <span className="text-ink">NEXT SHEET</span>
            <span>{`${next.no} / ${String(sheets.length).padStart(2, '0')}`}</span>
          </p>
          <p className="col-span-4 lg:col-span-9">
            <span className="heading-2 block transition-transform duration-[450ms] ease-[var(--ease-expo)] group-hover:translate-x-3 group-focus-visible:translate-x-3">
              {next.title}
            </span>
            <span className="aside lead mt-3 block">{next.line}</span>
          </p>
        </Link>
      </div>
    </nav>
  );
}
