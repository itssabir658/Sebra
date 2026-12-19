import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Newsreader } from 'next/font/google';
import { StageMount } from '@/webgl/StageMount';
import { Hud } from '@/components/hud/Hud';
import { RouteSync } from '@/components/RouteSync';
import { Instruments } from '@/components/Instruments';
import { PageFrame } from '@/components/PageFrame';
import { site } from '@/content/site';
import { siteUrl } from '@/lib/seo';
import './globals.css';

/*
 * Typography (§1.4): two voices and no third. Newsreader argues, IBM Plex Mono
 * measures. The roman is preloaded with its optical-size axis so display sizes get the
 * display cut; the italic is the occasional aside, so it loads on demand.
 */
const newsreader = Newsreader({ variable: '--font-newsreader', subsets: ['latin'], axes: ['opsz'], style: 'normal', display: 'swap' });
const newsreaderItalic = Newsreader({
  variable: '--font-newsreader-italic',
  subsets: ['latin'],
  axes: ['opsz'],
  style: 'italic',
  display: 'swap',
  preload: false,
});
const plexMono = IBM_Plex_Mono({ variable: '--font-plex-mono', subsets: ['latin'], weight: ['400', '500'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  // Per-page canonical, Open Graph and Twitter fields come from pageMeta() (src/lib/seo.ts).
  openGraph: { type: 'website', siteName: site.name, locale: 'en' },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: '#060608', colorScheme: 'dark' };

/*
 * Runs before first paint (see the Next.js guide "Preventing flash before hydration").
 * - `.js` arms the scroll-reveal hidden states; without JS everything is simply visible.
 * - `.booted` (from sessionStorage) keeps the preloader out of the way after the first
 *   load in a tab, so the boot sequence plays once.
 * - If the app has not started 2s into the navigation (a slow connection, or a script
 *   that failed to load), release every reveal and drop the preloader: the page is
 *   server-rendered and readable, and the opening sequence must never keep a visitor
 *   from it. The preloader then stays away for the rest of the tab (Preloader.tsx).
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('sebra:booted')==='1')d.classList.add('booted')}catch(e){}setTimeout(function(){if(!window.__SEBRA_ALIVE__)d.classList.add('reveal-all','boot-failsafe')},Math.max(0,2000-performance.now()))})()`;

/** Only what can be verified: the name, the address of this site and what Sebra does. */
const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  url: siteUrl,
  description: site.description,
  logo: `${siteUrl}/icon.svg`,
  knowsAbout: ['AI strategy', 'AI consulting', 'AI engineering', 'Large language model applications', 'AI agents', 'Retrieval-augmented generation', 'Machine learning engineering'],
};

/**
 * Root layout (§2.1). <StageMount/> (the single canvas) and <Hud/> mount once here and
 * persist across every route change.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${newsreaderItalic.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="bg-obsidian text-ink">
        <a
          href="#main"
          className="mono fixed top-2 left-2 z-50 -translate-y-20 border border-ink bg-sheet px-4 py-3 text-mono-sm text-ink focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <StageMount />
        <Suspense fallback={null}>
          <RouteSync />
        </Suspense>
        <Instruments />
        {/* The header comes before the page in the document, so the keyboard reaches it
            first and "Skip to content" has something to skip. Stacking is by z-index (§2.1). */}
        <Hud />
        <PageFrame>{children}</PageFrame>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  );
}
