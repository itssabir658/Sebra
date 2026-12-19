import { StageWindow } from '@/components/layout/StageWindow';
import { Lines } from '@/components/ui/Lines';
import { ButtonLink } from '@/components/ui/Button';

interface Props {
  title: string;
  aside?: string;
  body: string;
  actions: readonly { label: string; href: string }[];
}

/**
 * Closing band on every page. It is a stage window, so the monolith returns behind
 * the last call to action.
 */
export function ClosingCta({ title, aside, body, actions }: Props) {
  return (
    <StageWindow className="flex min-h-[84svh] flex-col justify-center border-t border-hairline-strong">
      <div className="shell py-section">
        <h2 data-reveal="lines" className="heading-2 max-w-[14ch]">
          <Lines lines={[title]} aside={aside} />
        </h2>
        <p className="lead mt-7 max-w-[36ch] text-mist lg:mt-9">{body}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          {actions.map((a, i) => (
            <ButtonLink key={a.href} href={a.href} variant={i === 0 ? 'solid' : 'line'}>
              {a.label}
            </ButtonLink>
          ))}
        </div>
      </div>
    </StageWindow>
  );
}
