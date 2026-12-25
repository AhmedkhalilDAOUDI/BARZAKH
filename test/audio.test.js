import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../src/audio.js';
import { SPB } from '../src/sim.js';
import { score } from '../src/music.js';

class P { constructor() { this.value = 0; } setTargetAtTime(v) { this.value = v; } }
const node = () => new Proxy({ gain: new P(), threshold: new P(), ratio: new P(), delayTime: new P(), frequency: new P(), pan: new P(), playbackRate: new P(), connect() {}, start(t) { starts.push(t); } }, {});
let starts = [], bufs = [], gains = [];
class FakeCtx {
  constructor() { this.sampleRate = 22050; this.currentTime = 0; this.state = 'running'; FakeCtx.it = this; }
  createBuffer(c, n) { const b = { copyToChannel(d) { bufs.push(d); }, n }; return b; }
  createGain() { const g = node(); gains.push(g); return g; }
  createDynamicsCompressor() { return node(); } createDelay() { return node(); } createBiquadFilter() { return node(); } createStereoPanner() { return node(); } createBufferSource() { return node(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); } resume() { this.state = 'running'; return Promise.resolve(); }
}
test('every synthesised sound is audible, finite and unclipped', () => {
  globalThis.AudioContext = FakeCtx; createAudio({ master: 1, music: 1, sfx: 1 }).unlock();
  assert.ok(bufs.length > 30);
  bufs.forEach((d, i) => { let m = 0; for (const v of d) { assert.ok(Number.isFinite(v)); m = Math.max(m, Math.abs(v)); } assert.ok(m > 0.02 && m < 2.2, `sound ${i} peak ${m}`); });
});
test('beat keeps running muted and without audio, freezes on hold', async () => {
  const cfg = { master: 1, music: 1, sfx: 1, mute: true }, a = createAudio(cfg); a.hold(false);
  for (let i = 0; i < 60; i++) a.tick(1 / 60, 0); assert.ok(Math.abs(a.beat - 1 / SPB) < 0.01);
  a.unlock(); await 0; const c = FakeCtx.it, b = a.beat; for (let i = 0; i < 60; i++) { c.currentTime += 1 / 60; a.tick(1 / 60, 1); }
  assert.ok(Math.abs(a.beat - b - 1 / SPB) < 0.05); a.hold(true); const h = a.beat; a.tick(1, 1); assert.equal(a.beat, h);
});
test('guembri leads at every intensity, with bendir on the beats enemies strike', () => {
  for (const L of [0, 1, 2]) for (let bar = 0; bar < 32; bar++) { const b = [...Array(12)].map((_, k) => score(bar * 12 + k, L)); assert.ok(b.flat().some(([n]) => /^g\d$/.test(n)), `level ${L} bar ${bar}`); if (L) { assert.ok(b[0].some(([n]) => n === 'bendir') && b[6].some(([n]) => n === 'bendir')); assert.ok(b.every((q) => q.some(([n]) => n === 'qraq'))); } }
  for (let i = -24; i < 384; i++) for (const L of [0, 1, 2]) for (const [n, g, r] of score(i, L)) assert.ok(n && g > 0 && r > 0, `step ${i}`);
});
