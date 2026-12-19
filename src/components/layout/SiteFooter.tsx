import Link from 'next/link';
import { SebraWordmark } from '@/components/ui/SebraWordmark';
import { AnchorLink } from '@/components/ui/AnchorLink';
import { cta, sheets, site } from '@/content/site';

const disciplines = sheets.filter((s) => ['/ai-consultancy', '/ai-engineering', '/systems'].includes(s.href));
const company = sheets.filter((s) => ['/', '/about', '/contact'].includes(s.href));

const linkClass = 'pointer-events-auto inline-flex min-h-11 items-center text-mist transition-colors duration-[180ms] hover:text-ink lg:min-h-9';

function Column({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="mono mb-3 text-mono-xs text-slate">{label}</p>
      <ul>{children}</ul>
    </div>
  );
}

/**
 * Footer: the positioning statement, the sheet set as plain links, the calls to
 * action and the wordmark at full width. Only facts the site can stand behind: no
 * address, no phone number, no social links until Sebra supplies them.
 */
export function SiteFooter() {
  return (
    <footer className="panel border-t border-hairline-strong">
      <div className="shell pt-16 pb-8 lg:pt-24">
        <div className="grid-page gap-y-12">
          <p className="heading-3 col-span-4 lg:col-span-5">
            {site.statement.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <nav aria-label="Footer" className="col-span-4 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-[1fr_0.8fr_1.5fr] lg:col-span-6 lg:col-start-7">
            <Column label="Disciplines">
              {disciplines.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} data-magnetic className={linkClass}>
                    {s.title}
                  </Link>
                </li>
              ))}
            </Column>
            <Column label="Company">
              {company.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} data-magnetic className={linkClass}>
                    {s.label}
                  </Link>
                </li>
              ))}
            </Column>
            <Column label="Start" className="max-sm:col-span-2">
              {[cta.consult, cta.strategy, cta.build].map((a) => (
                <li key={a.href}>
                  <Link href={a.href} data-magnetic className={linkClass}>
                    {a.label}
                  </Link>
                </li>
              ))}
              {site.contactEmail ? (
                <li>
                  <a href={`mailto:${site.contactEmail}`} data-magnetic className={`${linkClass} link-rule`}>
                    {site.contactEmail}
                  </a>
                </li>
              ) : null}
            </Column>
          </nav>
        </div>

        <div data-reveal="wipe" className="mt-16 text-ink lg:mt-24">
          <SebraWordmark className="h-auto w-full" />
        </div>

        <div className="mono mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-mono-xs text-slate">
          <p>{`© ${site.name}. ${site.footer.line}`}</p>
          <p>{site.footer.privacy}</p>
          <AnchorLink href="#top" data-magnetic className="pointer-events-auto inline-flex min-h-11 items-center text-mist transition-colors duration-[180ms] hover:text-ink lg:min-h-9">
            {site.footer.top}
          </AnchorLink>
        </div>
      </div>
    </footer>
  );
}
