import { StageWindow } from '@/components/layout/StageWindow';
import { chapterNo } from '@/components/layout/Chapter';
import { Lines } from '@/components/ui/Lines';
import { EnterSystems } from '@/components/sections/EnterSystems';
import { pillars } from '@/content/pillars';

interface Props {
  id: string;
  index: number;
  label: string;
  title: string;
  aside: string;
  body: string;
}

/**
 * The way into /systems. A stage window: the monolith returns here, and
 * `[ ENTER SYSTEMS ]` flies the camera into it (§4.2).
 */
export function SystemsTeaser({ id, index, label, title, aside, body }: Props) {
  return (
    <StageWindow id={id} aria-labelledby={`${id}-title`} className="flex min-h-svh flex-col justify-center border-t border-hairline-strong">
      <div data-chapter={id} className="shell grid-page gap-y-8 py-section">
        <div className="col-span-4 lg:col-span-3">
          <p className="mono flex gap-3 text-mono-xs text-slate">
            <span className="text-ink">{chapterNo(index)}</span>
            <span>{label}</span>
          </p>
        </div>
        <div className="col-span-4 lg:col-span-6">
          <h2 id={`${id}-title`} data-reveal="lines" className="heading-2">
            <Lines lines={[title]} aside={aside} />
          </h2>
          <p className="lead mt-7 max-w-[34ch] text-mist">{body}</p>
          <ol className="mt-10 max-w-[30rem] border-b border-hairline-strong">
            {pillars.map((p) => (
              <li key={p.id} className="flex items-baseline gap-4 border-t border-hairline-strong py-3">
                <span className="mono text-mono-xs text-slate">{p.id}</span>
                <span>{p.title}</span>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <EnterSystems />
          </div>
        </div>
      </div>
    </StageWindow>
  );
}
