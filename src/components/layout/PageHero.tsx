import type { ReactNode } from 'react';
import { StageWindow } from '@/components/layout/StageWindow';
import { HeroReveal } from '@/components/layout/HeroReveal';
import { Lines } from '@/components/ui/Lines';
import { ButtonLink, buttonClass } from '@/components/ui/Button';
import { AnchorLink } from '@/components/ui/AnchorLink';
import { Bracket } from '@/components/ui/Bracket';
import { Telemetry } from '@/components/ui/Telemetry';
import { chapterNo, type ChapterRef } from '@/components/layout/Chapter';
import { sheets, type Sheet } from '@/content/site';

interface Action {
  label: string;
  href: string;
}

interface Props {
  sheet: Sheet;
  eyebrow: string;
  lines: readonly string[];
  lead: string;
  actions?: readonly Action[];
  chapters?: readonly ChapterRef[];
  /** Shorter hero, for pages whose main content should be in reach at once (contact). */
  compact?: boolean;
  children?: ReactNode;
}

/** First action is the page's primary; an in-page target becomes a smooth anchor. */
function HeroAction({ action, primary }: { action: Action; primary: boolean }) {
  if (action.href.startsWith('#')) {
    return (
      <AnchorLink href={action.href} data-magnetic className={buttonClass('line')}>
        <Bracket>{action.label}</Bracket>
      </AnchorLink>
    );
  }
  return (
    <ButtonLink href={action.href} variant={primary ? 'solid' : 'line'}>
      {action.label}
    </ButtonLink>
  );
}

/**
 * Page hero: a stage window (the WebGL stage shows through) with the eyebrow, the
 * headline in authored lines, the lead and up to two actions. It closes with the
 * title block: which sheet of the set this is, the chapters on it and live telemetry.
 */
export function PageHero({ sheet, eyebrow, lines, lead, actions = [], chapters = [], compact = false, children }: Props) {
  return (
    <StageWindow className={`flex flex-col justify-end pt-[calc(var(--spacing-header)+32px)] short:pt-[calc(var(--spacing-header)+20px)] ${compact ? 'min-h-[74svh]' : 'min-h-svh'}`}>
      <HeroReveal className="shell pb-7 lg:pb-9">
        <p data-hero-fade className="mono mb-5 text-mono-xs text-mist lg:mb-7 short:mb-5">
          {eyebrow}
        </p>
        <h1 className="display">
          <Lines lines={lines} />
        </h1>
        <p data-hero-fade className="lead mt-8 max-w-[36ch] text-balance lg:mt-12 short:mt-8 short:max-w-[50ch]">
          {lead}
        </p>
        {actions.length ? (
          <div data-hero-fade className="mt-8 flex flex-wrap gap-3 lg:mt-10 short:mt-7">
            {actions.map((a, i) => (
              <HeroAction key={a.href} action={a} primary={i === 0} />
            ))}
          </div>
        ) : null}
        {children}

        {/* Title block */}
        <div data-hero-fade className="grid-page mt-10 gap-y-3 border-t border-hairline-strong pt-4 lg:mt-14 short:mt-9">
          <p className="mono col-span-4 flex gap-3 text-mono-xs text-slate lg:col-span-3 lg:block">
            <span className="text-ink">{`SHEET ${sheet.no} / ${String(sheets.length).padStart(2, '0')}`}</span>
            <span className="lg:block">{sheet.title}</span>
          </p>
          {chapters.length ? (
            <nav aria-label="On this page" className="hidden lg:col-span-5 lg:block xl:col-span-6">
              <ol className="flex flex-wrap gap-x-6 gap-y-1">
                {chapters.map((c, i) => (
                  <li key={c.id}>
                    <AnchorLink href={`#${c.id}`} data-magnetic className="mono pointer-events-auto inline-flex gap-2 py-0.5 text-mono-xs text-slate transition-colors duration-[180ms] hover:text-ink">
                      <span className="text-mist">{chapterNo(i)}</span>
                      {c.label}
                    </AnchorLink>
                  </li>
                ))}
              </ol>
            </nav>
          ) : (
            <span className="hidden lg:col-span-5 lg:block xl:col-span-6" />
          )}
          <p className="col-span-4 lg:text-right xl:col-span-3">
            <Telemetry className="whitespace-nowrap" />
          </p>
        </div>
      </HeroReveal>
    </StageWindow>
  );
}
