'use client';
import { useMediaQuery } from '@/hooks/useMediaQuery';

/** Touch / mobile fallback (§2.3): coarse pointer or width < 768. */
export const TOUCH_QUERY = '(pointer: coarse), (max-width: 767px)';
export const useIsTouch = () => useMediaQuery(TOUCH_QUERY);
