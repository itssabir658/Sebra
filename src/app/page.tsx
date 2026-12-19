import type { Metadata } from 'next';
import { Page } from '@/components/layout/Page';
import { PageHero } from '@/components/layout/PageHero';
import { Chapter, chapterNo } from '@/components/layout/Chapter';
import { ChapterBar } from '@/components/layout/ChapterBar';
import { ClosingCta } from '@/components/layout/ClosingCta';
import { Pager } from '@/components/layout/Pager';
import { PositionStatement } from '@/components/sections/PositionStatement';
import { Disciplines } from '@/components/sections/Disciplines';
import { CompressionSchematic } from '@/components/sections/CompressionSchematic';
import { SystemsTeaser } from '@/components/sections/SystemsTeaser';
import { PipelineFigure } from '@/components/figures/PipelineFigure';
import { home } from '@/content/home';
import { sheetFor, site } from '@/content/site';
import { pageMeta } from '@/lib/seo';

export const metadata: Metadata = pageMeta({ description: site.description, path: '/' });

const { hero, position, disciplines, pipeline, schematic, systems, closing } = home;
const chapters = [position, disciplines, pipeline, schematic, systems].map(({ id, label }) => ({ id, label }));

export default function HomePage() {
  return (
    <Page>
      <PageHero sheet={sheetFor('/')} eyebrow={hero.eyebrow} lines={hero.lines} lead={hero.lead} actions={hero.actions} chapters={chapters} />
      <ChapterBar chapters={chapters} />
      <PositionStatement id={position.id} index={0} label={position.label} rows={position.rows} />
      <Chapter id={disciplines.id} no={chapterNo(1)} label={disciplines.label} title={disciplines.title} aside={disciplines.aside} intro={disciplines.intro}>
        <Disciplines items={disciplines.items} />
      </Chapter>
      <Chapter id={pipeline.id} no={chapterNo(2)} label={pipeline.label} title={pipeline.title} aside={pipeline.aside} intro={pipeline.intro}>
        <PipelineFigure stages={pipeline.stages} caption={pipeline.caption} outputLabel={pipeline.outputLabel} />
      </Chapter>
      <Chapter id={schematic.id} no={chapterNo(3)} label={schematic.label} title={schematic.title} aside={schematic.aside} intro={schematic.lead}>
        <CompressionSchematic />
      </Chapter>
      <SystemsTeaser id={systems.id} index={4} label={systems.label} title={systems.title} aside={systems.aside} body={systems.body} />
      <ClosingCta title={closing.title} aside={closing.aside} body={closing.body} actions={closing.actions} />
      <Pager from="/" />
    </Page>
  );
}
