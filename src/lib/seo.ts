import type { Metadata } from 'next';
import { site } from '@/content/site';

/**
 * The site's public origin, without a trailing slash. NEXT_PUBLIC_SITE_URL pins it.
 * Unset, a Vercel build uses the project's production domain (the custom domain once one
 * is attached, the vercel.app address until then), so canonical and sharing URLs always
 * point somewhere that resolves. Server-side only.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://sebra.in')
).replace(/\/$/, '');

/**
 * Metadata for one page: title, description, canonical URL and matching Open Graph /
 * Twitter fields. `title` omitted means the site default (home).
 *
 * The sharing image is named here for every page. A page's own `openGraph` object
 * replaces the layout's, so an image set once at the root would reach the home page only.
 */
export function pageMeta({ title, description, path }: { title?: string; description: string; path: string }): Metadata {
  const full = title ? `${title} | ${site.name}` : site.title;
  const images = [site.shareImage];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: site.name, locale: 'en', title: full, description, url: path, images },
    twitter: { card: 'summary_large_image', title: full, description, images },
  };
}
