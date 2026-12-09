import type { ReactNode } from 'react';

/** Bracket notation for controls: `[ BLUEPRINT MODE ]` (§1.4). */
export function Bracket({ children }: { children: ReactNode }) {
  return (
    <span className="whitespace-nowrap">
      <span aria-hidden>[&nbsp;</span>
      {children}
      <span aria-hidden>&nbsp;]</span>
    </span>
  );
}
