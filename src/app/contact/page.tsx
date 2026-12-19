import type { Metadata } from 'next';
import { Page } from '@/components/layout/Page';
import { PageHero } from '@/components/layout/PageHero';
import { Chapter, chapterNo } from '@/components/layout/Chapter';
import { ChapterBar } from '@/components/layout/ChapterBar';
import { Questions } from '@/components/sections/Questions';
import { IntakeTerminal } from '@/components/intake/IntakeTerminal';
import { contact } from '@/content/contact';
import { sheetFor } from '@/content/site';
import { pageMeta } from '@/lib/seo';

const PATH = '/contact';

export const metadata: Metadata = pageMeta({
  title: 'Contact',
  description: 'Brief Sebra in three short steps: where the friction is, what kind of help you want and how to reach you.',
  path: PATH,
});

const { hero, chapter, notes } = contact;
const chapters = [chapter, notes].map(({ id, label }) => ({ id, label }));

export default function ContactPage() {
  return (
    <Page>
      <PageHero sheet={sheetFor(PATH)} eyebrow={hero.eyebrow} lines={hero.lines} lead={hero.lead} chapters={chapters} compact />
      <ChapterBar chapters={chapters} />
      <Chapter id={chapter.id} no={chapterNo(0)} label={chapter.label} title={chapter.title} aside={chapter.aside}>
        <IntakeTerminal />
      </Chapter>
      <Chapter id={notes.id} no={chapterNo(1)} label={notes.label} title={notes.title} aside={notes.aside}>
        <Questions items={notes.items} />
      </Chapter>
    </Page>
  );
}
