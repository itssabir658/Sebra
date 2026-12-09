import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;
if (typeof window !== 'undefined' && !registered) {
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

/** Allowed eases only (§3.1). No back / elastic / bounce / springs. */
export const EASE = {
  out: 'power4.out',
  expo: 'expo.out',
  cameraOut: 'power4.inOut',
  camera: 'expo.inOut',
} as const;

/** Standard durations in seconds (§3.1). */
export const DUR = {
  micro: 0.18,
  ui: 0.45,
  section: 0.9,
  camera: 1.4,
} as const;

export { gsap, ScrollTrigger };
