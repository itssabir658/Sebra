'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { SebraWordmark } from '@/components/ui/SebraWordmark';
import { ButtonLink } from '@/components/ui/Button';
import { Bracket } from '@/components/ui/Bracket';
import { Pip } from '@/components/ui/HairlineButton';
import { SoundToggle } from '@/components/hud/SoundToggle';
import { cta, primaryNav, site } from '@/content/site';
import { sebraStore, useSebra } from '@/store/sebra';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

export const MENU_ID = 'site-menu';

const isActive = (route: string, href: string) => (href === '/' ? route === '/' : route === href || route.startsWith(`${href}/`));

/**
 * Fixed site header (§4.1). Transparent over a hero, solid once the page has scrolled
 * so copy never runs underneath the navigation. Desktop shows the sheet links, the
 * sound toggle and the primary action; below lg the links move into the menu.
 */
export function SiteHeader() {
  const route = useSebra((s) => s.currentRoute);
  const menuOpen = useSebra((s) => s.menuOpen);
  const setMenuOpen = useSebra((s) => s.setMenuOpen);
  const bar = useRef<HTMLElement>(null);
  const mark = useRef<HTMLSpanElement>(null);

  // Solid state is a direct attribute write from the scroll event: no re-render.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const update = () => {
      const s = sebraStore.getState();
      // The constellation is one continuous space, so the bar stays clear over it. The
      // tilted runway recedes under the bar, so there it is always solid.
      const systems = s.currentRoute.startsWith('/systems');
      const solid = systems ? s.viewMode === 'blueprint' || (s.viewMode === 'editorial' && window.scrollY > 24) : window.scrollY > 24;
      el.toggleAttribute('data-solid', solid);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    const unsubRoute = sebraStore.subscribe((s) => s.currentRoute, update);
    const unsubMode = sebraStore.subscribe((s) => s.viewMode, update);
    return () => {
      window.removeEventListener('scroll', update);
      unsubRoute();
      unsubMode();
    };
  }, []);

  // Masked wordmark reveal at boot completion (§4.2), first load in a tab only.
  useEffect(() => {
    const el = mark.current;
    if (!el || sebraStore.getState().bootComplete || document.documentElement.classList.contains('booted')) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    gsap.set(el, { clipPath: 'inset(0% 100% 0% 0%)' });
    const unsub = sebraStore.subscribe(
      (s) => s.bootComplete,
      (done) => {
        if (done) gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: DUR.camera, ease: EASE.expo, delay: 0.2, clearProps: 'clipPath' });
      },
    );
    return () => {
      unsub();
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'clipPath' });
    };
  }, []);

  return (
    <header ref={bar} data-site-header className="pointer-events-auto relative z-[16] h-header">
      <div className="shell grid-page h-full items-center">
        <Link href="/" data-magnetic aria-label={`${site.name} home`} className="col-span-2 flex h-11 items-center justify-self-start text-ink lg:col-span-3">
          <span ref={mark} data-wordmark className="block">
            <SebraWordmark className="h-[13px] w-auto" />
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-4 lg:col-span-5 lg:flex xl:gap-7">
          {primaryNav.map((item) => {
            const active = isActive(route, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                data-magnetic
                aria-current={active ? 'page' : undefined}
                className={`mono inline-flex items-center gap-2 py-2 text-mono-xs transition-colors duration-[180ms] ${active ? 'text-ink' : 'text-mist hover:text-ink'}`}
              >
                <Pip active={active} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="col-span-2 flex items-center gap-2 justify-self-end lg:col-span-4 xl:gap-3">
          <div className="hidden lg:block">
            <SoundToggle />
          </div>
          <ButtonLink href={cta.consult.href} size="sm" className="max-sm:hidden">
            {cta.consult.label}
          </ButtonLink>
          <button
            type="button"
            data-menu-button
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            onClick={() => setMenuOpen(!menuOpen)}
            className="mono -mr-2 flex h-11 items-center px-2 text-mono-sm text-ink lg:hidden"
          >
            <Bracket>{menuOpen ? site.menu.close : site.menu.open}</Bracket>
          </button>
        </div>
      </div>
    </header>
  );
}
