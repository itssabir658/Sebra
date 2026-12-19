import type { Metadata } from 'next';
import { Page } from '@/components/layout/Page';
import { PageHero } from '@/components/layout/PageHero';
import { Chapter, chapterNo } from '@/components/layout/Chapter';
import { ChapterBar } from '@/components/layout/ChapterBar';
import { ClosingCta } from '@/components/layout/ClosingCta';
import { Pager } from '@/components/layout/Pager';
import { Comparison } from '@/components/sections/Comparison';
import { Ledger } from '@/components/sections/Ledger';
import { Steps } from '@/components/sections/Steps';
import { ArchitectureFigure } from '@/components/figures/ArchitectureFigure';
import { TraceFigure } from '@/components/figures/TraceFigure';
import { engineering } from '@/content/engineering';
import { sheetFor } from '@/content/site';
import { pageMeta } from '@/lib/seo';

const PATH = '/ai-engineering';

export const metadata: Metadata = pageMeta({
  title: 'AI Engineering',
  description:
    'LLM applications, AI agents, retrieval-augmented generation, data pipelines and the evaluation that keeps them honest. Sebra engineers AI systems for production.',
  path: PATH,
});

const { hero, shift, architecture, build, trace, delivery, closing } = engineering;
const chapters = [shift, architecture, build, trace, delivery].map(({ id, label }) => ({ id, label }));

export default function EngineeringPage() {
  return (
    <Page>
      <PageHero sheet={sheetFor(PATH)} eyebrow={hero.eyebrow} lines={hero.lines} lead={hero.lead} actions={hero.actions} chapters={chapters} />
      <ChapterBar chapters={chapters} />
      <Chapter id={shift.id} no={chapterNo(0)} label={shift.label} title={shift.title} aside={shift.aside} intro={shift.intro}>
        <Comparison from={shift.from} to={shift.to} />
      </Chapter>
      <Chapter id={architecture.id} no={chapterNo(1)} label={architecture.label} title={architecture.title} aside={architecture.aside} intro={architecture.intro}>
        <ArchitectureFigure
          lanes={architecture.lanes}
          nodes={architecture.nodes}
          links={architecture.links}
          caption={architecture.caption}
          doesLabel={architecture.doesLabel}
          withoutLabel={architecture.withoutLabel}
        />
      </Chapter>
      <Chapter id={build.id} no={chapterNo(2)} label={build.label} title={build.title} aside={build.aside}>
        <Ledger groups={build.groups} problemLabel={build.problemLabel} workLabel={build.workLabel} />
      </Chapter>
      <Chapter id={trace.id} no={chapterNo(3)} label={trace.label} title={trace.title} aside={trace.aside} intro={trace.intro}>
        <TraceFigure steps={trace.steps} caption={trace.caption} logLabel={trace.logLabel} prev={trace.prev} next={trace.next} replay={trace.replay} />
      </Chapter>
      <Chapter id={delivery.id} no={chapterNo(4)} label={delivery.label} title={delivery.title} aside={delivery.aside}>
        <Steps steps={delivery.steps} />
      </Chapter>
      <ClosingCta title={closing.title} aside={closing.aside} body={closing.body} actions={closing.actions} />
      <Pager from={PATH} />
    </Page>
  );
}
