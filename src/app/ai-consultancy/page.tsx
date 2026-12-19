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
import { Questions } from '@/components/sections/Questions';
import { OpportunityMap } from '@/components/figures/OpportunityMap';
import { consultancy } from '@/content/consultancy';
import { sheetFor } from '@/content/site';
import { pageMeta } from '@/lib/seo';

const PATH = '/ai-consultancy';

export const metadata: Metadata = pageMeta({
  title: 'AI Consultancy',
  description:
    'AI strategy, opportunity assessment, readiness, governance and architecture. Sebra works out where AI earns its place in your business and what to build first.',
  path: PATH,
});

const { hero, shift, map, advise, engagement, governance, closing } = consultancy;
const chapters = [shift, map, advise, engagement, governance].map(({ id, label }) => ({ id, label }));

export default function ConsultancyPage() {
  return (
    <Page>
      <PageHero sheet={sheetFor(PATH)} eyebrow={hero.eyebrow} lines={hero.lines} lead={hero.lead} actions={hero.actions} chapters={chapters} />
      <ChapterBar chapters={chapters} />
      <Chapter id={shift.id} no={chapterNo(0)} label={shift.label} title={shift.title} aside={shift.aside} intro={shift.intro}>
        <Comparison from={shift.from} to={shift.to} />
      </Chapter>
      <Chapter id={map.id} no={chapterNo(1)} label={map.label} title={map.title} aside={map.aside} intro={map.intro} titleClass="max-w-[18ch]">
        <OpportunityMap points={map.points} caption={map.caption} axisX={map.axisX} axisY={map.axisY} low={map.low} high={map.high} quadrants={map.quadrants} />
      </Chapter>
      <Chapter id={advise.id} no={chapterNo(2)} label={advise.label} title={advise.title} aside={advise.aside} titleClass="max-w-[18ch]">
        <Ledger groups={advise.groups} problemLabel={advise.problemLabel} workLabel={advise.workLabel} leaveLabel={advise.leaveLabel} />
      </Chapter>
      <Chapter id={engagement.id} no={chapterNo(3)} label={engagement.label} title={engagement.title} aside={engagement.aside}>
        <Steps steps={engagement.steps} />
      </Chapter>
      <Chapter id={governance.id} no={chapterNo(4)} label={governance.label} title={governance.title} aside={governance.aside} intro={governance.intro}>
        <Questions items={governance.questions} />
      </Chapter>
      <ClosingCta title={closing.title} aside={closing.aside} body={closing.body} actions={closing.actions} />
      <Pager from={PATH} />
    </Page>
  );
}
