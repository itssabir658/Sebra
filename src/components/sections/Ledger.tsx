interface Item {
  name: string;
  problem: string;
  work: string;
  leave?: string;
  tag?: string;
}

interface Group {
  name: string;
  items: readonly Item[];
}

interface Props {
  groups: readonly Group[];
  problemLabel: string;
  workLabel: string;
  leaveLabel?: string;
}

/**
 * Capability ledger: every service as a row that opens to show the problem it answers
 * and what Sebra does about it. Rows are native <details>, so they work with a
 * keyboard, a screen reader, find-in-page and no JavaScript; the open/close motion is a
 * CSS enhancement (globals.css). Numbering runs continuously because the heading
 * above promises a count.
 */
export function Ledger({ groups, problemLabel, workLabel, leaveLabel }: Props) {
  // Row number = rows in earlier groups + position in this one.
  const offsets = groups.map((_, gi) => groups.slice(0, gi).reduce((sum, g) => sum + g.items.length, 0));
  // Each part is a label beside its text once the row has room for both (about 28rem).
  const part = '@md:grid @md:grid-cols-[8.5rem_minmax(0,1fr)] @md:items-baseline @md:gap-x-6';
  return (
    <div className="border-b border-hairline-strong">
      {groups.map((group, gi) => (
        <section key={group.name} aria-label={group.name} className="grid gap-x-6 border-t border-hairline-strong lg:grid-cols-9">
          <h3 className="mono pt-5 text-mono-xs text-mist lg:col-span-2 lg:pt-7">{group.name}</h3>
          <div className="@container lg:col-span-7">
            {group.items.map((item, i) => {
              const n = offsets[gi] + i + 1;
              const no = String(n).padStart(2, '0');
              return (
                <details key={item.name} open={n === 1} className={`ledger-row ${i > 0 ? 'border-t border-hairline' : 'max-lg:border-t max-lg:border-hairline max-lg:mt-4'}`}>
                  <summary data-magnetic className="group pointer-events-auto flex cursor-pointer items-baseline gap-4 py-4 lg:py-5">
                    <span className="mono w-6 shrink-0 text-mono-xs text-slate transition-colors duration-[180ms] group-hover:text-ink">{no}</span>
                    <span className="min-w-0 flex-1">
                      <span className="heading-4 block">{item.name}</span>
                      {item.tag ? <span className="aside mt-1 block text-small">{item.tag}</span> : null}
                    </span>
                    <span aria-hidden className="ledger-plus mt-1 shrink-0 self-start" />
                  </summary>
                  <div className="grid gap-y-5 pb-7 pl-10">
                    <div className={part}>
                      <p className="mono mb-2 text-mono-xs text-slate">{problemLabel}</p>
                      <p className="max-w-[64ch] text-mist">{item.problem}</p>
                    </div>
                    <div className={part}>
                      <p className="mono mb-2 text-mono-xs text-slate">{workLabel}</p>
                      <p className="max-w-[64ch]">{item.work}</p>
                    </div>
                    {leaveLabel && item.leave ? (
                      <div className={part}>
                        <p className="mono mb-2 text-mono-xs text-slate">{leaveLabel}</p>
                        <p className="max-w-[64ch]">{item.leave}</p>
                      </div>
                    ) : null}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
