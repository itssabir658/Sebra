'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { getLenis } from '@/lib/scroll';
import { sebraStore, useSebra } from '@/store/sebra';
import { ButtonLink } from '@/components/ui/Button';
import { SoundToggle } from '@/components/hud/SoundToggle';
import { MENU_ID } from '@/components/hud/SiteHeader';
import { cta, sheets, site } from '@/content/site';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

const FOCUSABLE = 'a[href], button:not([disabled])';
const HIDDEN = 'inset(0% 0% 100% 0%)';
const SHOWN = 'inset(0% 0% 0% 0%)';

/**
 * Full-screen navigation for viewports below lg. A clip-path wipe from the top (the
 * same move as the preloader, reversed), with the sheet list rising behind it.
 * While open: Lenis is stopped, the page behind is inert (PageFrame), Tab cycles through
 * the header and the menu, Escape closes, and a route change closes it. The store's `menuOpen` transition fires the latch sound (§3.3).
 */
export function SiteMenu() {
  const open = useSebra((s) => s.menuOpen);
  const route = useSebra((s) => s.currentRoute);
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Close on navigation and when the viewport grows past the breakpoint.
  useEffect(() => {
    sebraStore.getState().setMenuOpen(false);
  }, [route]);
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 64rem)');
    const onChange = () => mql.matches && sebraStore.getState().setMenuOpen(false);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const rows = el.querySelectorAll<HTMLElement>('[data-menu-row] > span');
    gsap.killTweensOf([el, ...rows]);

    if (first.current) {
      first.current = false;
      if (!open) return;
    }

    if (open) {
      getLenis()?.stop();
      el.style.visibility = 'visible';
      if (reduced) {
        gsap.set(el, { clipPath: SHOWN });
      } else {
        gsap.fromTo(el, { clipPath: HIDDEN }, { clipPath: SHOWN, duration: DUR.section, ease: EASE.expo });
        gsap.fromTo(rows, { yPercent: 108 }, { yPercent: 0, duration: DUR.section, ease: EASE.expo, stagger: 0.05, delay: 0.12 });
      }
      el.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          sebraStore.getState().setMenuOpen(false);
          return;
        }
        if (e.key !== 'Tab') return;
        // The open menu owns the Tab cycle: the header's visible controls (wordmark,
        // close), then its own, and round again. Nothing behind it can take focus.
        const header = document.querySelector<HTMLElement>('[data-site-header]');
        const stops = [...(header?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []), ...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
          (n) => n.getClientRects().length > 0,
        );
        if (!stops.length) return;
        const at = stops.indexOf(document.activeElement as HTMLElement);
        const next = e.shiftKey ? (at <= 0 ? stops.length - 1 : at - 1) : at === stops.length - 1 ? 0 : at + 1;
        e.preventDefault();
        stops[next].focus();
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }

    getLenis()?.start();
    const hide = () => {
      el.style.visibility = 'hidden';
    };
    if (reduced) {
      gsap.set(el, { clipPath: HIDDEN });
      hide();
    } else {
      gsap.to(el, { clipPath: HIDDEN, duration: DUR.ui, ease: EASE.expo, onComplete: hide });
    }
    // Return focus to the control that opened the menu.
    if (el.contains(document.activeElement)) document.querySelector<HTMLElement>('[data-menu-button]')?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div
      ref={root}
      id={MENU_ID}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      data-lenis-prevent
      className="pointer-events-auto fixed inset-0 z-[15] flex flex-col overflow-y-auto bg-sheet pt-header lg:hidden"
      style={{ clipPath: HIDDEN, visibility: 'hidden' }}
    >
      <nav aria-label="All pages" className="shell flex-1 pt-4">
        <ul>
          {sheets.map((s) => {
            const active = s.href === '/' ? route === '/' : route.startsWith(s.href);
            return (
              <li key={s.href} className="border-b border-hairline">
                <Link href={s.href} aria-current={active ? 'page' : undefined} className="flex items-baseline gap-4 py-[clamp(10px,1.9svh,18px)]">
                  <span className={`mono w-6 shrink-0 text-mono-xs ${active ? 'text-signal' : 'text-slate'}`}>{s.no}</span>
                  <span data-menu-row className="line">
                    <span className={`block text-[clamp(30px,5.4svh,46px)] leading-[1.08] font-light tracking-[-0.03em] ${active ? 'text-ink' : 'text-mist'}`}>
                      {s.href === '/' ? s.label : s.title}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="shell flex flex-col gap-5 pt-8 pb-7">
        <ButtonLink href={cta.consult.href} className="w-full">
          {cta.consult.label}
        </ButtonLink>
        <div className="flex items-center justify-between gap-4">
          <SoundToggle />
          <p className="mono text-right text-mono-xs text-slate">{site.statement.join(' ')}</p>
        </div>
      </div>
    </div>
  );
}
