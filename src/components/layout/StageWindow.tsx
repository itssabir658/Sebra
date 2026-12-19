'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { countStageWindow } from '@/store/sebra';

/**
 * A transparent section: the fixed WebGL stage shows through it (§2.4). Every other
 * section is a panel that slides over the stage and hides it. The window reports when
 * it is near the viewport so the canvas only renders while something can see it.
 */
export function StageWindow({ children, className = '', as: Tag = 'section', ...rest }: {
  children: ReactNode;
  className?: string;
  as?: 'section' | 'div';
  id?: string;
  'aria-labelledby'?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let open = false;
    const set = (next: boolean) => {
      if (next === open) return;
      open = next;
      countStageWindow(next ? 1 : -1);
    };
    const io = new IntersectionObserver(([entry]) => set(entry.isIntersecting), { rootMargin: '20% 0px 20% 0px' });
    io.observe(el);
    // Hidden routes (React <Activity>) run this cleanup, so they stop counting.
    return () => {
      io.disconnect();
      set(false);
    };
  }, []);

  return (
    // Tag is a plain element name, so the ref cast is safe.
    <Tag ref={ref as never} data-stage-window className={`relative ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
