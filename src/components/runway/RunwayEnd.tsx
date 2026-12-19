import Link from 'next/link';
import { systemsCopy } from '@/content/pillars';
import { cta, nextSheet, sheets } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';

/**
 * The end of the runway (§4.3): the page's one ask and the way on to the next sheet,
 * so the systems sheet leads somewhere like every other. It is part of the column,
 * so it lies on the plane in blueprint mode, and it stays transparent like the
 * pillar sections so the WebGL floor shows through.
 */
export function RunwayEnd() {
  const c = systemsCopy.closing;
  const next = nextSheet('/systems');
  return (
    <section data-runway-end aria-labelledby="runway-end-title" className="relative px-6 pb-[30vh]">
      <div aria-hidden className="h-px bg-hairline-strong" />
      <p className="mono mt-10 text-mono-xs text-slate">{c.kicker}</p>
      <h2 id="runway-end-title" className="heading-2 mt-4 text-ink">
        {c.title}
        <span className="aside block">{c.aside}</span>
      </h2>
      <p className="lead mt-6 max-w-[36ch] text-mist">{c.body}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href={cta.build.href}>{cta.build.label}</ButtonLink>
        <ButtonLink href={cta.strategy.href} variant="line">
          {cta.strategy.label}
        </ButtonLink>
      </div>
      <Link
        href={next.href}
        data-cursor="open"
        className="group pointer-events-auto mt-20 block border-t border-hairline-strong pt-8"
      >
        <span className="mono flex gap-3 text-mono-xs text-slate">
          <span className="text-ink">NEXT SHEET</span>
          <span>{`${next.no} / ${String(sheets.length).padStart(2, '0')}`}</span>
        </span>
        <span className="heading-3 mt-4 block text-ink">{next.title}</span>
        <span className="aside mt-2 block">{next.line}</span>
      </Link>
    </section>
  );
}
