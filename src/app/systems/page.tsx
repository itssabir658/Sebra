import type { Metadata } from 'next';
import { Runway } from '@/components/runway/Runway';
import { pageMeta } from '@/lib/seo';

export const metadata: Metadata = pageMeta({
  title: 'Systems',
  description:
    'The five kinds of system Sebra builds: applied AI and automation, custom software and web, commerce and operations, spatial and proptech, audits and verification.',
  path: '/systems',
});

export default function SystemsPage() {
  return <Runway />;
}
