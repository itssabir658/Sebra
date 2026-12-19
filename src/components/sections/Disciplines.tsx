import Link from 'next/link';
import { sheetFor } from '@/content/site';

interface Discipline {
  href: string;
  name: string;
  line: string;
  body: string;
  list: readonly string[];
  more: string;
}

/**
 * The two disciplines side by side, divided by one hairline. Each column is a way in:
 * the name and the closing link both go to the discipline's own sheet.
 */
export function Disciplines({ items }: { items: readonly Discipline[] }) {
  return (
    <div className="grid border-y border-hairline-strong md:grid-cols-2">
      {items.map((d, i) => (
        <article key={d.href} className={`flex flex-col py-8 lg:py-12 ${i > 0 ? 'border-hairline-strong max-md:border-t md:border-l md:pl-10' : 'md:pr-10'}`}>
          <p className="mono text-mono-xs text-slate">{`SHEET ${sheetFor(d.href).no}`}</p>
          <h3 className="heading-3 mt-4">
            <Link href={d.href} data-magnetic className="title-rule pointer-events-auto">
              {d.name}
            </Link>
          </h3>
          <p className="aside lead mt-2">{d.line}</p>
          <p className="mt-5 max-w-[44ch] text-mist">{d.body}</p>
          <ul className="mt-8 border-b border-hairline">
            {d.list.map((item) => (
              <li key={item} className="border-t border-hairline py-3">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href={d.href} data-magnetic className="link-rule pointer-events-auto inline-flex min-h-11 items-center text-mist">
              {d.more}
            </Link>
          </p>
        </article>
      ))}
    </div>
  );
}
