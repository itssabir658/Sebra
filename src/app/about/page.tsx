import type { Metadata } from 'next';
import { Page } from '@/components/layout/Page';
import { PageHero } from '@/components/layout/PageHero';
import { Chapter, chapterNo } from '@/components/layout/Chapter';
import { ChapterBar } from '@/components/layout/ChapterBar';
import { ClosingCta } from '@/components/layout/ClosingCta';
import { Pager } from '@/components/layout/Pager';
import { Comparison } from '@/components/sections/Comparison';
import { Questions } from '@/components/sections/Questions';
import { Triad } from '@/components/sections/Triad';
import { Prose } from '@/components/sections/Prose';
import { about } from '@/content/about';
import { sheetFor } from '@/content/site';
import { pageMeta } from '@/lib/seo';

const PATH = '/about';

export const metadata: Metadata = pageMeta({
  title: 'About',
  description:
    'Sebra is an AI consultancy and engineering practice built around operational compression: removing wasted time, capital and manual energy.',
  path: PATH,
});

const { hero, thesis, opinions, position, closing } = about;
const chapters = [thesis, opinions, position].map(({ id, label }) => ({ id, label }));

export default function AboutPage() {
  return (
    <Page>
      <PageHero sheet={sheetFor(PATH)} eyebrow={hero.eyebrow} lines={hero.lines} lead={hero.lead} actions={hero.actions} chapters={chapters} />
      <ChapterBar chapters={chapters} />
      <Chapter id={thesis.id} no={chapterNo(0)} label={thesis.label} title={thesis.title} aside={thesis.aside}>
        <Prose paragraphs={thesis.body} />
        <div className="mt-12 lg:mt-16">
          <Triad items={thesis.inputs} />
        </div>
      </Chapter>
      <Chapter id={opinions.id} no={chapterNo(1)} label={opinions.label} title={opinions.title} aside={opinions.aside}>
        <Questions items={opinions.items} />
      </Chapter>
      <Chapter id={position.id} no={chapterNo(2)} label={position.label} title={position.title} aside={position.aside}>
        <Comparison from={position.from} to={position.to} />
        <p className="mt-8 max-w-[48ch] text-mist">{position.note}</p>
      </Chapter>
      <ClosingCta title={closing.title} aside={closing.aside} body={closing.body} actions={closing.actions} />
      <Pager from={PATH} />
    </Page>
  );
}
