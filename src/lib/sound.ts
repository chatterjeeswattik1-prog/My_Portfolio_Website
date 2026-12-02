// Tiny WebAudio synth: no audio files to download.
let ctx: AudioContext | null = null;
let muted = false;
try { muted = localStorage.getItem('muted') === '1'; } catch { /* storage blocked */ }

export function audio(): AudioContext | null {
  if (muted) return null;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem('muted', m ? '1' : '0'); } catch { /* ignore */ }
  if (m) void ctx?.suspend(); else void ctx?.resume();
}

/** Deep "boom" plus a rising chord. Browsers only allow it after a user gesture, so it may stay silent. */
export function playIntroSound() {
  const a = audio();
  if (!a || a.state !== 'running') return;
  const t = a.currentTime;
  const master = a.createGain(); master.gain.value = 0.22; master.connect(a.destination);

  const boom = a.createOscillator(); const bg = a.createGain();
  boom.type = 'sine'; boom.frequency.setValueAtTime(110, t); boom.frequency.exponentialRampToValueAtTime(38, t + 0.7);
  bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(1, t + 0.02); bg.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
  boom.connect(bg).connect(master); boom.start(t); boom.stop(t + 1.2);

  [220, 277.2, 329.6, 440].forEach((f, i) => {
    const o = a.createOscillator(); const g = a.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    const s = t + 0.9 + i * 0.06;
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.25, s + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, s + 2.2);
    o.connect(g).connect(master); o.start(s); o.stop(s + 2.3);
  });
}

export function blip(freq = 660, dur = 0.08, vol = 0.12) {
  const a = audio(); if (!a) return;
  const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = 'square'; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}

export function thud(strength: number) {
  const a = audio(); if (!a) return;
  const t = a.currentTime, len = 0.12;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500 + strength * 900;
  const g = a.createGain(); g.gain.value = Math.min(0.5, 0.06 + strength * 0.12);
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}

/** Continuous motor tone whose pitch follows speed. `pitch` > 1 sounds like a small electric RC motor. */
export class Engine {
  constructor(private pitch = 1) {}
  private o?: OscillatorNode; private o2?: OscillatorNode; private g?: GainNode; private f?: BiquadFilterNode;
  start() {
    const a = audio(); if (!a || this.o) return;
    this.o = a.createOscillator(); this.o.type = 'sawtooth'; this.o.frequency.value = 40;
    this.o2 = a.createOscillator(); this.o2.type = 'square'; this.o2.frequency.value = 20;
    this.f = a.createBiquadFilter(); this.f.type = 'lowpass'; this.f.frequency.value = 300;
    this.g = a.createGain(); this.g.gain.value = 0;
    this.o.connect(this.f); this.o2.connect(this.f); this.f.connect(this.g).connect(a.destination);
    this.o.start(); this.o2.start();
  }
  update(speed: number, throttle: number) {
    if (!this.o || !this.o2 || !this.f || !this.g || !ctx || muted) { if (this.g) this.g.gain.value = 0; return; }
    const t = ctx.currentTime, s = Math.min(Math.abs(speed) / 14, 1);
    this.o.frequency.setTargetAtTime((42 + s * 90 + throttle * 12) * this.pitch, t, 0.08);
    this.o2.frequency.setTargetAtTime((21 + s * 45) * this.pitch, t, 0.08);
    this.f.frequency.setTargetAtTime((260 + s * 900) * this.pitch, t, 0.1);
    this.g.gain.setTargetAtTime(0.035 + s * 0.05 + throttle * 0.02, t, 0.1);
  }
  stop() { try { this.o?.stop(); this.o2?.stop(); } catch { /* already stopped */ } this.o = this.o2 = undefined; }
}
