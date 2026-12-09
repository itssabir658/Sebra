import { dbToGain, clamp } from '@/lib/math';

/**
 * SEBRA Web Audio engine (CLAUDE.md §3.3). Zero audio files: every sound is synthesized.
 *
 * Before the first user gesture every call is a no-op. `unlock()` creates or resumes the
 * AudioContext and must be called from a pointerdown/keydown handler.
 */
const MASTER_DB = -12;
const DRONE_MIN_DB = -42;
const DRONE_MAX_DB = -30;
const TICK_MIN_INTERVAL = 0.04;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private drone: { gain: GainNode; filter: BiquadFilterNode; oscs: OscillatorNode[] } | null = null;
  private enabled = true;
  private droneAllowed = true;
  private lastTick = 0;

  get unlocked() {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  get state(): AudioContextState | 'locked' {
    return this.ctx?.state ?? 'locked';
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor({ latencyHint: 'interactive' });
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 4;
      const master = ctx.createGain();
      master.gain.value = this.enabled ? dbToGain(MASTER_DB) : 0;
      master.connect(comp).connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
      this.noise = this.makeNoise(ctx);
      this.startDrone();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    // 120 ms ramp so toggling never clicks.
    this.master.gain.linearRampToValueAtTime(on ? dbToGain(MASTER_DB) : 0, t + 0.12);
  }

  /** Reduced motion keeps UI sounds but turns the drone off. */
  setDroneAllowed(allowed: boolean) {
    this.droneAllowed = allowed;
    if (!this.drone || !this.ctx) return;
    this.drone.gain.gain.setTargetAtTime(allowed ? dbToGain(DRONE_MIN_DB) : 0, this.ctx.currentTime, 0.5);
  }

  /** Hover detent: ~8 ms highpassed noise. */
  tick() {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    if (t - this.lastTick < TICK_MIN_INTERVAL) return;
    this.lastTick = t;
    this.noiseBurst(t, { type: 'highpass', freq: 5000, q: 0.7 }, 0.0005, 0.008, 0.35);
  }

  /** Actuation: 90 Hz sine body + 2.5 kHz bandpassed noise transient, same start time. */
  click() {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.thump(t, 90, 0.018, 0.55);
    this.noiseBurst(t, { type: 'bandpass', freq: 2500, q: 1.2 }, 0.0005, 0.004, 0.5);
  }

  /** Latch: two transients 28 ms apart + a short 60 Hz thunk. */
  lock() {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.noiseBurst(t, { type: 'bandpass', freq: 3200, q: 1.5 }, 0.0005, 0.005, 0.45);
    this.noiseBurst(t + 0.028, { type: 'bandpass', freq: 2200, q: 1.5 }, 0.0005, 0.006, 0.5);
    this.thump(t + 0.028, 60, 0.06, 0.6);
  }

  /** Map scroll velocity onto the drone filter and level. Call every frame. */
  updateDrone(velocity: number) {
    if (!this.ctx || !this.drone || !this.droneAllowed) return;
    const v = clamp(Math.abs(velocity) / 40);
    const t = this.ctx.currentTime;
    this.drone.filter.frequency.setTargetAtTime(180 + v * 340, t, 0.25);
    const db = DRONE_MIN_DB + v * (DRONE_MAX_DB - DRONE_MIN_DB);
    this.drone.gain.gain.setTargetAtTime(dbToGain(db), t, 0.35);
  }

  private ready() {
    if (!this.ctx || !this.master || !this.enabled || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  private makeNoise(ctx: AudioContext) {
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  private noiseBurst(
    t: number,
    f: { type: BiquadFilterType; freq: number; q: number },
    attack: number,
    decay: number,
    peak: number,
  ) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = f.type;
    filter.frequency.value = f.freq;
    filter.Q.value = f.q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    src.connect(filter).connect(g).connect(this.master!);
    src.start(t, Math.random() * 0.2);
    src.stop(t + attack + decay + 0.02);
  }

  private thump(t: number, freq: number, dur: number, peak: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.4, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + dur * 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master!);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private startDrone() {
    const ctx = this.ctx!;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const a = ctx.createOscillator();
    a.type = 'sawtooth';
    a.frequency.value = 55;
    const b = ctx.createOscillator();
    b.type = 'triangle';
    b.frequency.value = 55.4;
    a.connect(filter);
    b.connect(filter);
    filter.connect(gain).connect(this.master!);
    a.start();
    b.start();
    this.drone = { gain, filter, oscs: [a, b] };
    // Fade in over ~2 s (time constant 0.6 s ≈ 95% at 2 s).
    if (this.droneAllowed) gain.gain.setTargetAtTime(dbToGain(DRONE_MIN_DB), ctx.currentTime, 0.6);
  }
}

export const audio = new AudioEngine();
