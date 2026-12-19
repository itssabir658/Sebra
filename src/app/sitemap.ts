import type { MetadataRoute } from 'next';
import { sheets } from '@/content/site';
import { siteUrl } from '@/lib/seo';

/** Every sheet in the set. No `lastModified`: the build has no trustworthy date to claim. */
export default function sitemap(): MetadataRoute.Sitemap {
  return sheets.map((s) => ({
    url: `${siteUrl}${s.href === '/' ? '' : s.href}`,
    changeFrequency: 'monthly',
    priority: s.href === '/' ? 1 : s.href.startsWith('/ai-') ? 0.9 : 0.7,
  }));
}
