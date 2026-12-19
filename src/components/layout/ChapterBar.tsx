'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { AnchorLink } from '@/components/ui/AnchorLink';
import { Bracket } from '@/components/ui/Bracket';
import { chapterNo, type ChapterRef } from '@/components/layout/Chapter';

/**
 * Mobile wayfinding (below lg): a slim bar that sticks under the header once the hero
 * has gone, naming the chapter being read, how far down the page you are, and opening
 * the page index. Desktop uses the sticky chapter marks in the margin instead.
 *
 * Chapter tracking and progress are direct DOM writes; React only re-renders when the
 * index opens or closes.
 */
export function ChapterBar({ chapters }: { chapters: readonly ChapterRef[] }) {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const listId = useId();

  useEffect(() => {
    const el = root.current;
    const scope = el?.parentElement;
    if (!el || !scope) return;
    const sections = chapters
      .map((c) => scope.querySelector<HTMLElement>(`[data-chapter="${c.id}"]`))
      .filter((s): s is HTMLElement => s !== null);

    const show = (id: string) => {
      const i = chapters.findIndex((c) => c.id === id);
      if (i < 0) return;
      if (label.current) label.current.textContent = chapters[i].label;
      if (count.current) count.current.textContent = chapterNo(i);
      el.querySelectorAll('[data-chapter-link]').forEach((a) => {
        if (a.getAttribute('data-chapter-link') === id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };

    // A thin band just under the bar decides which chapter is current.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) show((entry.target as HTMLElement).dataset.chapter ?? '');
      },
      { rootMargin: '-25% 0px -70% 0px' },
    );
    sections.forEach((s) => io.observe(s));

    let last = -1;
    const tick = () => {
      const p = sebraStore.getState().scrollProgress;
      if (Math.abs(p - last) < 0.001) return;
      last = p;
      if (progress.current) progress.current.style.transform = `scaleX(${p})`;
    };
    gsap.ticker.add(tick);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
      setOpen(false); // a route hidden by <Activity> must not come back with the index open
    };
  }, [chapters]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div ref={root} data-chapter-bar className="sticky top-[var(--spacing-header)] z-20 -mb-px border-b border-hairline bg-sheet lg:hidden">
      <div className="shell flex h-11 items-center justify-between gap-4">
        <p className="mono flex min-w-0 items-center gap-3 text-mono-xs text-slate">
          <span className="text-ink">
            <span ref={count}>01</span>
            {` / ${chapterNo(chapters.length - 1)}`}
          </span>
          <span ref={label} className="truncate">
            {chapters[0]?.label}
          </span>
        </p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
          className="mono pointer-events-auto -mr-2 flex h-11 items-center px-2 text-mono-xs text-ink"
        >
          <Bracket>{open ? 'CLOSE' : 'INDEX'}</Bracket>
        </button>
      </div>
      <div aria-hidden className="h-px bg-hairline">
        <div ref={progress} className="h-px origin-left bg-ink" style={{ transform: 'scaleX(0)' }} />
      </div>
      <nav id={listId} aria-label="On this page" hidden={!open} className="absolute inset-x-0 top-full border-b border-hairline-strong bg-sheet">
        <ol className="shell py-2">
          {chapters.map((c, i) => (
            <li key={c.id} className="border-t border-hairline first:border-t-0">
              <AnchorLink
                href={`#${c.id}`}
                data-chapter-link={c.id}
                onClick={() => setOpen(false)}
                className="mono pointer-events-auto flex min-h-11 items-center gap-4 text-mono-sm text-slate aria-[current]:text-ink"
              >
                <span className="text-mist">{chapterNo(i)}</span>
                {c.label}
              </AnchorLink>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
