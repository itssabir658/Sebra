import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Bracket } from '@/components/ui/Bracket';

type Variant = 'solid' | 'line';
type Size = 'md' | 'sm';

const base =
  'mono pointer-events-auto inline-flex shrink-0 items-center justify-center gap-2 border text-mono-sm whitespace-nowrap transition-colors duration-[180ms] ease-[var(--ease-out-4)] select-none';
const sizes: Record<Size, string> = { md: 'min-h-12 px-5', sm: 'min-h-11 px-4 lg:min-h-10' };
const variants: Record<Variant, string> = {
  // The one filled control on a screen. Inverts on hover instead of dimming.
  solid: 'border-ink bg-ink font-medium text-obsidian hover:bg-transparent hover:text-ink',
  line: 'border-hairline-strong text-ink hover:border-ink',
};

/** Shared control look: `solid` for the primary action, `line` (bracketed) for the rest. */
export function buttonClass(variant: Variant = 'solid', size: Size = 'md', className = '') {
  return `${base} ${sizes[size]} ${variants[variant]} ${className}`;
}

function Label({ variant, children }: { variant: Variant; children: ReactNode }) {
  return variant === 'line' ? <Bracket>{children}</Bracket> : <span>{children}</span>;
}

interface LinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  'aria-label'?: string;
}

export function ButtonLink({ href, children, variant = 'solid', size = 'md', className = '', ...rest }: LinkProps) {
  return (
    <Link href={href} data-magnetic className={buttonClass(variant, size, className)} {...rest}>
      <Label variant={variant}>{children}</Label>
    </Link>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ children, variant = 'solid', size = 'md', className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} data-magnetic className={`${buttonClass(variant, size, className)} disabled:pointer-events-none disabled:opacity-40`} {...rest}>
      <Label variant={variant}>{children}</Label>
    </button>
  );
}
