import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Geist, IBM_Plex_Mono } from 'next/font/google';
import { StageMount } from '@/webgl/StageMount';
import { Hud } from '@/components/hud/Hud';
import { RouteSync } from '@/components/RouteSync';
import { Instruments } from '@/components/Instruments';
import { PageFrame } from '@/components/PageFrame';
import './globals.css';

const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const plexMono = IBM_Plex_Mono({ variable: '--font-plex-mono', subsets: ['latin'], weight: ['400', '500'] });

export const metadata: Metadata = {
  title: { default: 'SEBRA — Operational Compression', template: '%s — SEBRA' },
  description:
    'SEBRA engineers the removal of friction: applied AI, custom software, commerce, spatial systems and verification.',
};

export const viewport: Viewport = { themeColor: '#060608', colorScheme: 'dark' };

/**
 * Root layout (§2.1). <StageMount/> (the single canvas) and <Hud/> mount once here and
 * persist across every route change.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${plexMono.variable}`}>
      <body className="bg-obsidian text-ink">
        <StageMount />
        <Suspense fallback={null}>
          <RouteSync />
        </Suspense>
        <Instruments />
        <PageFrame>{children}</PageFrame>
        <Hud />
      </body>
    </html>
  );
}
