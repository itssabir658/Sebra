'use client';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Bracket } from '@/components/ui/Bracket';

/** Shared look for hardware-style mono controls (buttons and links). */
export function hairlineClass(active: boolean) {
  return `mono pointer-events-auto inline-flex items-center gap-2 border border-hairline px-3 py-2 text-mono-xs transition-colors duration-[180ms] ease-[var(--ease-out-4)] hover:border-hairline-strong ${active ? 'text-ink' : 'text-slate hover:text-ink'}`;
}

export function Pip({ active }: { active: boolean }) {
  return <span aria-hidden className={`size-[5px] ${active ? 'bg-signal' : 'border border-slate'}`} />;
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  active?: boolean;
}

/** Hardware-style mono control. `active` lights the signal pip (the only signal use). */
export function HairlineButton({ children, active = false, className = '', ...rest }: Props) {
  return (
    <button type="button" data-magnetic aria-pressed={active} className={`${hairlineClass(active)} ${className}`} {...rest}>
      <Pip active={active} />
      <Bracket>{children}</Bracket>
    </button>
  );
}
