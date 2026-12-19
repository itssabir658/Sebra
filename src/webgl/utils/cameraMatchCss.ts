import { PERSPECTIVE } from '@/lib/runway';

/**
 * CSS ⇄ WebGL camera match (§4.3). World units per CSS px: the runway is built in px
 * and scaled by K, the camera sits PERSPECTIVE px from the z=0 plane, and the
 * vertical FOV reproduces CSS `perspective` for the current viewport height.
 */
export const K = 0.01;
export const CSS_CAM_Z = PERSPECTIVE * K;
export const cssFov = (vh: number) => (2 * Math.atan(vh / 2 / PERSPECTIVE) * 180) / Math.PI;
