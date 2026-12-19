import type { Metadata } from 'next';
import { StageWindow } from '@/components/layout/StageWindow';
import { HeroReveal } from '@/components/layout/HeroReveal';
import { Lines } from '@/components/ui/Lines';
import { ButtonLink } from '@/components/ui/Button';
import { notFound } from '@/content/site';

export const metadata: Metadata = { title: 'Not found' };

export default function NotFound() {
  return (
    <StageWindow className="flex min-h-svh flex-col justify-end pt-[calc(var(--spacing-header)+32px)]">
      <HeroReveal className="shell pb-16 lg:pb-24">
        <p data-hero-fade className="mono mb-5 text-mono-xs text-mist lg:mb-7">
          {`404 ${notFound.eyebrow}`}
        </p>
        <h1 className="heading-2 max-w-[14ch]">
          <Lines lines={notFound.lines} aside={notFound.aside} />
        </h1>
        <p data-hero-fade className="lead mt-8 max-w-[36ch] text-mist">
          {notFound.body}
        </p>
        <div data-hero-fade className="mt-10">
          <ButtonLink href={notFound.action.href}>{notFound.action.label}</ButtonLink>
        </div>
      </HeroReveal>
    </StageWindow>
  );
}
