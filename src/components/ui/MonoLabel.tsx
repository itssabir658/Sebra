import type { ReactNode } from 'react';

export function MonoLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`mono text-mono-xs text-slate ${className}`}>{children}</span>;
}
