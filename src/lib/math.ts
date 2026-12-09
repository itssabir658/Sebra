export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const map = (v: number, inMin: number, inMax: number, outMin: number, outMax: number) =>
  outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);
/** Frame-rate independent exponential smoothing. `lambda` ≈ responsiveness per second. */
export const damp = (a: number, b: number, lambda: number, dt: number) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const dbToGain = (db: number) => Math.pow(10, db / 20);
export const pad4 = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, '0');
