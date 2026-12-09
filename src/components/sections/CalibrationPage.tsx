import type { ReactNode } from 'react';
import { MonoLabel } from '@/components/ui/MonoLabel';

interface Props {
  kicker: string;
  title: string;
  lead: string;
  stations: readonly string[];
  children?: ReactNode;
}

/** Shared Phase 1 calibration layout: a headline block and tall scroll stations. */
export function CalibrationPage({ kicker, title, lead, stations, children }: Props) {
  return (
    <div className="px-5 md:px-8">
      <section className="flex min-h-svh max-w-[60vw] flex-col justify-end pb-[18vh] max-md:max-w-none">
        <MonoLabel className="mb-6">{kicker}</MonoLabel>
        <h1 className="display text-h2 font-medium text-ink">{title}</h1>
        <p className="mt-6 max-w-[38ch] text-lead text-slate">{lead}</p>
        {children ? <div className="mt-10">{children}</div> : null}
      </section>
      {stations.map((s, i) => (
        <section key={s} className="flex min-h-[60vh] items-start border-t border-hairline pt-4">
          <MonoLabel>
            {`${String(i).padStart(2, '0')} // STATION ${s}`}
          </MonoLabel>
        </section>
      ))}
    </div>
  );
}
