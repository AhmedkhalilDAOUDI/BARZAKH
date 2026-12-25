// All sound is synthesised here at load time. No samples, no recordings.
import { BPM, SPB } from './sim.js';
import { hash } from './pix.js';
import { score, GUEMBRI } from './music.js';

const TAU = Math.PI * 2;
let seed = 1; const rnd = () => hash(seed++, 7, 3) * 2 - 1;
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
// Each recipe: [seconds, (t) => sample]. Filters keep their own state in the closure.
const lp = (k) => { let y = 0; return (x) => (y += (x - y) * k); };
const hp = (k) => { const l = lp(k); return (x) => x - l(x); };
const sweep = (f0, f1, d) => { let ph = 0; return (t, sr) => { ph += (TAU * (f1 + (f0 - f1) * Math.exp(-t / d))) / sr; return Math.sin(ph); }; };
const bell = (f, parts, d) => (t) => parts.reduce((a, [m, g], i) => a + Math.sin(TAU * f * m * t) * g * Math.exp(-t / (d / (1 + i * 0.6))), 0);
const pluck = (f, dur, damp = 0.5, bright = 0.6) => (sr) => {
  const n = Math.round(sr / f), b = new Float32Array(n), o = new Float32Array(Math.floor(sr * dur)), l = lp(bright);
  for (let i = 0; i < n; i++) b[i] = l(rnd());
  for (let i = 0; i < o.length; i++) { const j = i % n, nx = b[(j + 1) % n]; o[i] = b[j]; b[j] = (b[j] * damp + nx * (1 - damp)) * 0.9965; }
  return o;
};
// Guembri: gut string over a skin-covered body. Round and woody, a thump under the attack, a faint metal rattle on top.
const guembri = (f) => (sr) => {
  const o = pluck(f, 1.5, 0.5, 0.2)(sr), th = sweep(f * 2.1, f, 0.02), l = lp(0.5), tap = lp(0.25); let pk = 0;
  for (let i = 0; i < o.length; i++) { const t = i / sr; let v = o[i] * 2.4 + th(t, sr) * env(t, 0.003, 0.3) * 0.42 + tap(rnd()) * env(t, 0.001, 0.01) * 0.6; v += Math.max(0, Math.abs(v) - 0.42) * Math.sin(TAU * f * 19 * t) * 0.35 * Math.exp(-t / 0.35); o[i] = l(Math.tanh(v * 1.5)) * Math.exp(-t / 0.42) * Math.min(1, (o.length - i) / 800); pk = Math.max(pk, Math.abs(o[i])); }
  return o.map((v) => (v / pk) * 0.85);
};
const R = {
  // frame drum: a deep skin with a gut snare that rattles against it
  bendir: () => { const s = sweep(132, 58, 0.045), l = lp(0.1), h = hp(0.3); return [0.9, (t, sr) => { const w = s(t, sr); return w * env(t, 0.002, 0.24) * 0.95 + l(rnd()) * env(t, 0.001, 0.02) * 0.9 + h(rnd()) * Math.max(0, w) ** 3 * env(t, 0.004, 0.17) * 0.42; }]; },
  rim: () => { const h = hp(0.22), s = sweep(390, 250, 0.02); return [0.22, (t, sr) => h(rnd()) * env(t, 0.001, 0.03) * 0.5 + s(t, sr) * env(t, 0.001, 0.04) * 0.5]; },
  slap: () => { const l = lp(0.3), s = sweep(230, 120, 0.02); return [0.2, (t, sr) => l(rnd()) * env(t, 0.001, 0.018) * 1.4 + s(t, sr) * env(t, 0.001, 0.05) * 0.5]; },
  tek: () => { const h = hp(0.25), s = sweep(520, 330, 0.02); return [0.16, (t, sr) => h(rnd()) * env(t, 0.001, 0.022) * 0.6 + s(t, sr) * env(t, 0.001, 0.03) * 0.4]; },
  qraq: () => { const h = hp(0.55); const ring = [[1870, 0.2], [2710, 0.24], [3630, 0.2], [5170, 0.14], [6890, 0.08]]; return [0.2, (t) => (h(rnd()) * 0.4 + ring.reduce((a, [f, g]) => a + Math.sin(TAU * f * t) * g, 0)) * (env(t, 0.001, 0.016) + (t > 0.017 ? env(t - 0.017, 0.001, 0.03) * 0.75 : 0))]; },
  swing: () => { const l = lp(0.3), h = hp(0.08); return [0.2, (t) => h(l(rnd())) * Math.sin(Math.min(1, t / 0.16) * Math.PI) ** 2 * 0.9]; },
  hit: () => { const h = hp(0.4), s = sweep(240, 80, 0.03), b = bell(1430, [[1, 0.4], [1.52, 0.3], [2.31, 0.25]], 0.07); return [0.35, (t, sr) => h(rnd()) * env(t, 0.001, 0.025) * 0.6 + s(t, sr) * env(t, 0.001, 0.06) * 0.8 + b(t) * 0.35]; },
  stone: () => { const l = lp(0.25), s = sweep(170, 55, 0.05); return [0.4, (t, sr) => l(rnd()) * env(t, 0.001, 0.06) * 1.3 + s(t, sr) * env(t, 0.001, 0.1) * 0.8]; },
  parry: () => { const b = bell(784, [[1, 0.5], [2.01, 0.32], [2.76, 0.3], [4.07, 0.2], [5.43, 0.12]], 0.5), h = hp(0.5); return [1.4, (t) => b(t) * 0.75 * env(t, 0.001, 1) + h(rnd()) * env(t, 0.001, 0.015) * 0.7]; },
  hurt: () => { const s = sweep(210, 50, 0.09), l = lp(0.16); return [0.5, (t, sr) => Math.tanh((s(t, sr) * 1.4 + l(rnd()) * 1.2) * env(t, 0.002, 0.13) * 1.6) * 0.8]; },
  whoosh: () => { const l = lp(0.12); return [0.32, (t) => l(rnd()) * Math.sin(Math.min(1, t / 0.3) * Math.PI) * 2.2]; },
  tap: () => { const l = lp(0.35); return [0.09, (t) => l(rnd()) * env(t, 0.001, 0.014) * 0.9]; },
  rise: () => { let ph = 0; return [0.7, (t, sr) => { ph += (TAU * (180 + t * 620)) / sr; return (Math.sin(ph) * 0.4 + Math.sin(ph * 1.5) * 0.2) * Math.min(1, t * 2) * (t > 0.62 ? (0.7 - t) / 0.08 : 1); }]; },
  ring: () => { const b = bell(1175, [[1, 0.5], [2.4, 0.25], [3.8, 0.15]], 0.6); return [1.2, (t) => b(t) * env(t, 0.004, 1) * 0.6]; },
  boom: () => { const s = sweep(130, 34, 0.12), l = lp(0.07), b = bell(392, [[1, 0.3], [2.01, 0.2], [2.7, 0.2]], 0.7); return [1.6, (t, sr) => Math.tanh(s(t, sr) * env(t, 0.003, 0.4) * 1.5 + l(rnd()) * env(t, 0.002, 0.25) * 3) * 0.8 + b(t) * 0.45]; },
  shatter: () => { const h = hp(0.5), g = [...Array(14)].map((_, i) => [i * 0.035 * (0.6 + hash(i, 2)), 1500 + hash(i, 3) * 3600]); return [1, (t) => h(rnd()) * env(t, 0.001, 0.05) * 0.5 + g.reduce((a, [o, f]) => a + (t > o ? Math.sin(TAU * f * (t - o)) * Math.exp(-(t - o) / 0.05) * 0.16 : 0), 0)]; },
  scrape: () => { const l = lp(0.45), h = hp(0.2); return [0.5, (t) => h(l(rnd())) * (t / 0.5) ** 2 * (0.6 + 0.4 * Math.sin(TAU * 42 * t)) * 0.7]; },
  flame: () => { const l = lp(0.18); return [0.5, (t) => l(rnd()) * env(t, 0.05, 0.14) * 2 * (0.7 + 0.3 * Math.sin(TAU * 27 * t))]; },
  // the boss's voice: knuckles the size of a cart on an old cedar door
  knock: () => { const s = sweep(190, 74, 0.02), l = lp(0.2), b = bell(148, [[1, 0.6], [1.71, 0.4], [2.63, 0.25]], 0.12); return [0.7, (t, sr) => Math.tanh((s(t, sr) * env(t, 0.001, 0.08) + b(t) + l(rnd()) * env(t, 0.001, 0.02) * 2) * 1.5) * 0.9]; },
  creak: () => { let ph = 0; const l = lp(0.3); return [1.5, (t, sr) => { ph += (TAU * (62 + 26 * Math.sin(t * 5) + 14 * Math.sin(t * 13))) / sr; return l(((ph / TAU) % 1) * 2 - 1) * Math.sin(Math.min(1, t / 1.5) * Math.PI) * 0.5 * (0.5 + 0.5 * Math.sin(t * 61)); }]; },
  growl: () => { let ph = 0; const l = lp(0.16), n = lp(0.3); return [0.8, (t, sr) => { ph += (TAU * (88 - t * 34 + 9 * Math.sin(t * 90))) / sr; return Math.tanh(l((((ph / TAU) % 1) * 2 - 1) * 1.3 + n(rnd()) * 0.9) * (0.65 + 0.35 * Math.sin(ph / 3)) * 2.4) * Math.sin(Math.min(1, t / 0.8) ** 0.6 * Math.PI) * 0.8; }]; },
  tick: () => [0.06, (t) => Math.sin(TAU * 880 * t) * env(t, 0.001, 0.012) * 0.4],
  wind: () => { const a = lp(0.02), b = lp(0.05); return [6, (t) => b(a(rnd())) * 7 * (0.6 + 0.4 * Math.sin((TAU * t) / 6)) * (0.8 + 0.2 * Math.sin((TAU * t) / 3 + 1))]; },
};
// event -> [recipe, gain, rate, extra recipe...]
const MAP = {
  swing: ['swing', 0.4, 1.1], hit: ['hit', 0.6, 1], parry: ['parry', 0.6, 1], guard: ['ring', 0.5, 0.6], barrier: ['rise', 0.18, 1.3], raise: ['tap', 0.4, 0.8], hurt: ['hurt', 0.8, 1], down: ['boom', 0.5, 0.7], dodge: ['whoosh', 0.35, 1.2], slip: ['ring', 0.16, 1.6],
  jump: ['whoosh', 0.16, 1.6], land: ['tap', 0.45, 0.6], step: ['tap', 0.2, 1], chargeup: ['rise', 0.3, 0.9], charged: ['ring', 0.45, 1], shock: ['boom', 0.9, 1], veil: ['shatter', 0.8, 0.8], banish: ['growl', 0.5, 1.35], dry: ['tap', 0.5, 0.5],
  wind: ['growl', 0.45, 1], slash: ['swing', 0.55, 0.7], kindle: ['flame', 0.4, 1.2], spit: ['flame', 0.5, 1.6], snuff: ['flame', 0.2, 2], rouse: ['growl', 0.5, 0.75],
  knock: ['knock', 1, 1], slam: ['stone', 1, 0.6], scythe: ['scrape', 0.7, 0.7], tile: ['stone', 0.35, 1.3], daze: ['creak', 0.8, 1], bosswake: ['growl', 1, 0.42], turn: ['growl', 1, 0.5], bossfall: ['creak', 0.9, 0.6], crumble: ['stone', 0.4, 0.9], bossdead: ['boom', 1, 0.7], tick: ['tick', 0.4, 1], choose: ['tek', 0.4, 0.8],
};
export function createAudio(cfg) {
  let ctx = null, buf = {}, bus = {}, t0 = 0, next = 0, beat = 0, level = 0, held = true, ducked = false;
  const A = {
    get beat() { return beat; }, get running() { return !!ctx && ctx.state === 'running'; },
    unlock() {
      if (ctx) { if (!held && ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch { ctx = null; return; }
      const sr = ctx.sampleRate, put = (k, d) => { const b = ctx.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); buf[k] = b; };
      for (const k in R) { const [sec, f] = R[k](), d = new Float32Array(Math.floor(sec * sr)); for (let i = 0; i < d.length; i++) d[i] = f(i / sr, sr) * Math.min(1, (d.length - i) / 200); put(k, d); }
      GUEMBRI.forEach((f, i) => put('g' + i, guembri(f)(sr)));
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(ctx.destination);
      bus.master = ctx.createGain(); bus.master.connect(comp);
      for (const k of ['music', 'sfx', 'amb']) { bus[k] = ctx.createGain(); bus[k].connect(bus.master); }
      // a short stone-courtyard echo
      const d = ctx.createDelay(0.5), fb = ctx.createGain(), f = ctx.createBiquadFilter(); d.delayTime.value = SPB / 3; fb.gain.value = 0.2; f.type = 'lowpass'; f.frequency.value = 1700; bus.music.connect(d); d.connect(f); f.connect(fb); fb.connect(d); fb.connect(bus.master);
      const w = ctx.createBufferSource(); w.buffer = buf.wind; w.loop = true; w.connect(bus.amb); w.start();
      A.apply(); sync(); if (held) ctx.suspend(); else ctx.resume().catch(() => {});
    },
    apply() { if (!ctx) return; const g = (n, v) => n.gain.setTargetAtTime(v, ctx.currentTime, 0.03); g(bus.master, cfg.mute ? 0 : cfg.master); g(bus.music, cfg.music * (ducked ? 0.4 : 1)); g(bus.sfx, cfg.sfx); g(bus.amb, cfg.sfx * 0.5); },
    // The clock never depends on sound being audible: muting only closes the master gain.
    hold(on) { held = on; if (!ctx) return; if (on) ctx.suspend(); else ctx.resume().then(sync).catch(() => {}); },
    duck(on) { if (ducked !== on) { ducked = on; A.apply(); } },
    tick(dt, intensity) {
      if (held) return beat;
      level = intensity; beat += dt / SPB;
      if (A.running) {
        const real = (ctx.currentTime - (ctx.outputLatency || 0) - t0) / SPB, e = real - beat;
        if (Math.abs(e) > 0.35) { sync(); } else beat += e * 0.08;
        while (t0 + (next * SPB) / 3 < ctx.currentTime + 0.18) { schedule(next, t0 + (next * SPB) / 3); next++; }
      }
      return beat;
    },
    play(k, o = {}) { const m = MAP[k]; if (!m || !A.running) return; shot(m[0], m[1] * (o.g || 1), m[2] * (o.r || 1) * (0.96 + Math.random() * 0.08), ctx.currentTime, bus.sfx, o.pan); },
    // A staff blow that lands on the beat is answered high on the guembri's neck.
    answer(big) { if (A.running) { const n = [7, 8, 9][Math.floor(Math.random() * 3)]; shot('g' + n, big ? 0.6 : 0.4, 2, ctx.currentTime, bus.music); if (big) shot('g' + (n - 3), 0.45, 2, ctx.currentTime + 0.05, bus.music); } },
  };
  function sync() { if (!ctx) return; t0 = ctx.currentTime - (ctx.outputLatency || 0) - beat * SPB; next = Math.ceil(((ctx.currentTime - t0) / SPB) * 3); }
  function shot(k, g, rate, at, to, pan) {
    const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; v.gain.value = g; s.connect(v);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; v.connect(p); p.connect(to); } else v.connect(to);
    s.start(Math.max(at, ctx.currentTime));
  }
  function schedule(i, at) { for (const [n, g, r] of score(i, level)) shot(n, g * (0.92 + hash(i, 5) * 0.16), r, at, bus.music); }
  return A;
}
export { BPM };
