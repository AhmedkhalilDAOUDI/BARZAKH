import { spawn } from 'node:child_process';
import { once } from 'node:events';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../src/audio.js';
import { SPB } from '../src/sim.js';
import { TRACKS, mix } from '../src/music.js';
import { readFileSync } from 'node:fs';

class P { constructor() { this.value = 0; } setTargetAtTime(v) { this.value = v; } }
const node = () => new Proxy({ gain: new P(), threshold: new P(), ratio: new P(), delayTime: new P(), frequency: new P(), pan: new P(), playbackRate: new P(), connect() {}, start(t) { starts.push(t); }, stop() {} }, {});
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
  assert.equal(bufs.length, 19);
  bufs.forEach((d, i) => { let m = 0; for (const v of d) { assert.ok(Number.isFinite(v)); m = Math.max(m, Math.abs(v)); } assert.ok(m > 0.02 && m < 2.2, `sound ${i} peak ${m}`); });
});
test('beat keeps running muted and without audio, freezes on hold', async () => {
  const cfg = { master: 1, music: 1, sfx: 1, mute: true }, a = createAudio(cfg); a.hold(false);
  for (let i = 0; i < 60; i++) a.tick(1 / 60, 0); assert.ok(Math.abs(a.beat - 1 / SPB) < 0.01);
  a.unlock(); await 0; const c = FakeCtx.it, b = a.beat; for (let i = 0; i < 60; i++) { c.currentTime += 1 / 60; a.tick(1 / 60, 1); }
  assert.ok(Math.abs(a.beat - b - 1 / SPB) < 0.05); a.hold(true); const h = a.beat; a.tick(1, 1); assert.equal(a.beat, h);
});
test('every music loop is a whole number of beats, and combat adds iron and skin under the guembri', () => {
  for (const [k, { file, beats }] of Object.entries(TRACKS)) if (beats) { const b = readFileSync(new URL('../audio/' + file, import.meta.url)), sec = file.endsWith('.ogg') ? Number(b.readBigInt64LE(b.lastIndexOf('OggS') + 6)) / b.readUInt32LE(b.indexOf('vorbis') + 11) : (b.length - 44) / 2 / b.readUInt32LE(24); assert.ok(Math.abs(sec - beats * SPB) < 1e-4, `${k} ${sec}`); }
  // the streets have one tune by day and one by night, never two at once, and the guembri steps in if a file is missing
  for (const day of [true, false]) { const on = Object.keys(TRACKS).filter((k) => mix(k, 0, day)); assert.deepEqual(on, [day ? 'sunlit' : 'woven']); assert.deepEqual(Object.keys(TRACKS).filter((k) => mix(k, 0, day, () => false)), ['walk']); for (const L of [-1, 1, 2]) assert.ok(!mix('sunlit', L, day) && !mix('woven', L, day) && !mix('walk', L, day)); }
  assert.ok(!mix('iron', 0) && !mix('cafe', 0));
  for (const L of [1, 2]) assert.ok(mix('fight', L) > mix('iron', L) && mix('iron', L) && mix('skin', L) && !mix('cafe', L));
});

test('the local server really hands over every piece of music', async () => {
  const p = spawn(process.execPath, ['tools/serve.mjs', '4191'], { cwd: new URL('..', import.meta.url) });
  try {
    await once(p.stdout, 'data');
    for (const { file } of Object.values(TRACKS)) { const r = await fetch('http://127.0.0.1:4191/audio/' + file); assert.equal(r.status, 200, file); assert.match(r.headers.get('content-type'), /^audio/); }
  } finally { p.kill(); }
});
