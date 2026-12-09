'use client';
import dynamic from 'next/dynamic';

/** Client-only loader for the persistent canvas (three never runs on the server). */
const Stage = dynamic(() => import('@/webgl/Stage'), { ssr: false });

export function StageMount() {
  return <Stage />;
}
