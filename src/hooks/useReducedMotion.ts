'use client';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY);
