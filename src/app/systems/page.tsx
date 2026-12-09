import type { Metadata } from 'next';
import { Runway } from '@/components/runway/Runway';

export const metadata: Metadata = { title: 'Systems' };

export default function SystemsPage() {
  return <Runway />;
}
