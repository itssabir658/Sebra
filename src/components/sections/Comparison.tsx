interface Side {
  label: string;
  title: string;
  items: readonly string[];
}

/**
 * Current state against target state, paired line by line: each row reads across as
 * "this, replaced by that". The current side sits back in slate and is struck through
 * when its row is pointed at.
 */
export function Comparison({ from, to }: { from: Side; to: Side }) {
  return (
    <div>
      <div className="grid gap-x-10 gap-y-2 md:grid-cols-2">
        <div>
          <p className="mono text-mono-xs text-slate">{from.label}</p>
          <p className="heading-3 mt-3 text-slate">{from.title}</p>
        </div>
        <div className="max-md:mt-8">
          <p className="mono text-mono-xs text-mist">{to.label}</p>
          <p className="heading-3 mt-3">{to.title}</p>
        </div>
      </div>
      <ul className="mt-8 border-b border-hairline-strong lg:mt-10">
        {from.items.map((item, i) => (
          <li key={item} className="group grid gap-x-10 gap-y-2 border-t border-hairline-strong py-4 md:grid-cols-2 md:py-5">
            <p className="flex gap-3 text-slate">
              <span aria-hidden className="mt-[0.62em] size-[7px] shrink-0 border border-slate" />
              <span className="decoration-slate decoration-1 group-hover:line-through">
                <span className="sr-only">{`${from.label}: `}</span>
                {item}
              </span>
            </p>
            <p className="flex gap-3 text-ink">
              <span aria-hidden className="mt-[0.62em] size-[7px] shrink-0 bg-ink" />
              <span>
                <span className="sr-only">{`${to.label}: `}</span>
                {to.items[i]}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
