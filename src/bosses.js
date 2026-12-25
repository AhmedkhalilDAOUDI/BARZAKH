// Moves shared by the six legends. Each one strings its own few together in maps.js.
// Every threat is announced in B.blows as { x, y, due, kind }: kind 0 can be parried, kind 1 cannot.
import { G, ARENA } from './level.js';
import { FPB, PW, PH, clampv, emit, overlap, posture, strikePlayer } from './sim.js';

export const bossY = (B) => G - (B.y || 0);
const inArena = (x, pad = 50) => clampv(x, ARENA.x0 + pad, ARENA.x1 - pad);
const walk = (B, to, v) => { const x = B.x; B.x = inArena(x + clampv(to - x, -v, v)); B.walk += Math.abs(B.x - x); };
const idle = (B) => { B.st = 'idle'; B.t = 0; B.blows = []; B.cols = []; B.run = false; B.y = 0; B.hide = 0; };

// Returns true when the player answered it.
function land(s, B, box, parry, from = B.x) {
  const p = s.p; if (B.struck || !overlap(box, [p.x - PW, p.x + PW, p.y - PH, p.y])) return false;
  B.struck = true; const r = strikePlayer(s, { x: from, parry });
  if (r === 'hit' && B.o.drain) p.en = Math.max(0, p.en - B.o.drain);
  if (r === 'parry') posture(s, 1);
  return r === 'parry';
}
function begin(s, B) {
  const L = B.o.moves[B.phase], [k, n = 1] = L[B.i++ % L.length], lead = { combo: 1.5, charge: 2.1, leap: 1.9, rake: 1.6, burst: 2.1, shower: 1.6, spit: 1.4 }[k];
  Object.assign(B, { st: k, n, t: 0, hits: 0, live: false, struck: false, run: false, from: s.beat, due: Math.ceil(s.beat + lead), dir: s.p.x > B.x ? 1 : -1, tx: s.p.x });
  if (k === 'shower') { B.cols = []; for (let w = 0; w < n; w++) for (let x = ARENA.x0 + 24 + (w % 2) * 44; x < ARENA.x1; x += 88) B.cols.push({ x, due: B.due + w, hit: false }); }
  emit(s, 'bosstell', { k, x: B.x });
}
const MOVE = {
  // blows on consecutive beats, each one a step forward
  combo(s, B) {
    const due = B.due + B.hits, r = B.o.reach || 84, p = s.p;
    if (s.beat < due) {
      if (s.beat < due - 0.3) { B.face = p.x < B.x ? -1 : 1; if (Math.abs(p.x - B.x) > r * 0.55) walk(B, p.x, 2.1); }
      B.blows = [{ x: B.x + B.face * r * 0.55, y: G - 44, due, kind: 0 }]; B.live = false; return;
    }
    if (!B.live) { B.live = true; B.age = 0; B.struck = false; B.blows = []; emit(s, 'knock', { x: B.x + B.face * r * 0.6, y: G - 40, n: B.hits }); }
    if (++B.age < 5) walk(B, B.x + B.face * 40, 3);
    if (B.age >= 2 && B.age <= 6) land(s, B, [Math.min(B.x, B.x + B.face * r), Math.max(B.x, B.x + B.face * r), G - 78, G], true);
    if (B.st !== 'combo') return;
    if (B.age > 16 && B.hits + 1 < B.n) { B.hits++; B.live = false; } else if (B.age > 40) idle(B);
  },
  // runs the length of the arena, timed so that it reaches the player on the beat
  charge(s, B) {
    const p = s.p, V = 7, due = B.due, d = Math.abs(p.x - B.x);
    if (!B.run) {
      B.dir = B.face = p.x < B.x ? -1 : 1;
      if (d < 170 && s.beat < due - 0.9) walk(B, B.x - B.dir * 60, 2.4);
      B.blows = [{ x: B.x + B.dir * 40, y: G - 52, due, kind: 0 }];
      if (s.beat >= due - Math.max(0, d - 34) / V / FPB) { B.run = true; B.struck = false; emit(s, 'scythe', { x: B.x, y: G }); }
      return;
    }
    const ahead = (p.x - B.x) * B.dir; B.x += B.dir * V; B.walk += V;
    B.blows = !B.struck && ahead > 34 ? [{ x: B.x + B.dir * 40, y: G - 52, due: s.beat + (ahead - 34) / V / FPB, kind: 0 }] : [];
    if (land(s, B, [B.x - 34, B.x + 34, G - 62, G], true)) { if (B.st === 'charge') idle(B); return; }
    if (B.x <= ARENA.x0 + 44 || B.x >= ARENA.x1 - 44) { B.x = inArena(B.x, 46); B.run = false; if (++B.hits >= B.n) idle(B); else B.due = Math.ceil(s.beat + 1.3); }
  },
  // up, over, and down on the player's head; the ground may carry the shock outwards
  leap(s, B) {
    const due = B.due + B.hits * 2, p = s.p, u = s.beat - due + 1;
    if (u < 0.5) { B.tx = inArena(p.x, 30); B.face = p.x < B.x ? -1 : 1; }
    if (u < 1) {
      B.live = false; B.blows = [{ x: B.tx, y: G - 24, due, kind: 0 }];
      if (u > 0) { B.y = Math.sin(u * Math.PI) * 120; const left = Math.max(1, (due - s.beat) * FPB); B.x += (B.tx - B.x) / left; }
      return;
    }
    if (!B.live) { B.live = true; B.age = 0; B.y = 0; B.struck = B.back = false; B.blows = []; emit(s, 'slam', { x: B.x, y: G }); }
    B.age++;
    if (B.age >= 2 && B.age <= 6 && land(s, B, [B.x - 42, B.x + 42, G - 60, G], true)) B.back = true;
    if (B.st !== 'leap') return;
    if (B.age === 8 && B.o.shock && !B.back) B.waves.push({ x: B.x - 46, dir: -1 }, { x: B.x + 46, dir: 1 });
    if (B.age > 34) { if (++B.hits >= B.n) idle(B); else B.live = false; }
  },
  // a low wave along the ground: jump it
  rake(s, B) {
    const due = B.due + B.hits;
    if (s.beat < due) { if (s.beat < due - 0.5) B.dir = B.face = s.p.x < B.x ? -1 : 1; B.blows = [{ x: B.x + B.dir * 46, y: G - 15, due, kind: 1 }]; B.live = false; return; }
    if (!B.live) { B.live = true; B.age = 0; B.blows = []; B.waves.push({ x: B.x + B.dir * 40, dir: B.dir }); emit(s, 'scythe', { x: B.x + B.dir * 40, y: G }); }
    if (++B.age > 20 && B.hits + 1 < B.n) { B.hits++; B.live = false; } else if (B.age > 46) idle(B);
  },
  // gone, then up through the ground under the player, with a blow to follow
  burst(s, B) {
    const p = s.p;
    if (s.beat < B.due) {
      B.hide = Math.min(1, B.hide + 0.05); if (s.beat < B.due - 0.6) B.tx = inArena(p.x, 34); if (B.hide >= 1) B.x = B.tx;
      B.blows = [{ x: B.tx, y: G - 22, due: B.due, kind: 1 }]; return;
    }
    if (!B.live) { B.live = true; B.age = 0; B.struck = false; B.x = B.tx; B.blows = []; B.face = p.x < B.x ? -1 : 1; emit(s, 'slam', { x: B.x, y: G }); }
    B.age++; B.hide = Math.max(0, B.hide - 0.2);
    if (B.age <= 5) land(s, B, [B.x - 34, B.x + 34, G - 90, G], false);
    if (B.age > 8) { B.st = 'combo'; B.due = Math.ceil(s.beat + 1.1); B.hits = 0; B.live = false; }
  },
  // lanes fall in turn: stand where the last ones landed
  shower(s, B) {
    const p = s.p;
    for (const c of B.cols) if (!c.hit && s.beat >= c.due) { c.hit = true; emit(s, 'tile', { x: c.x, y: G }); B.struck = false; land(s, B, [c.x - 19, c.x + 19, G - 60, G], false, c.x); }
    if (s.beat > B.due + B.n - 0.4) idle(B); else B.face = p.x < B.x ? -1 : 1;
  },
  // throws on the beat; each throw can be sent back
  spit(s, B) {
    const due = B.due + B.hits, p = s.p; B.face = p.x < B.x ? -1 : 1;
    if (s.beat < due) { if (Math.abs(p.x - B.x) < 130) walk(B, B.x - B.face * 60, 1.4); B.live = false; B.blows = [{ x: B.x + B.face * 34, y: G - 74, due, kind: 0 }]; return; }
    if (!B.live) { B.live = true; B.age = 0; const x = B.x + B.face * 34, y = G - 74, a = Math.atan2(p.y - 28 - y, p.x - x); s.shots.push({ x, y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, own: 'foe', from: B, life: 170 }); emit(s, 'spit', { x, y }); }
    if (++B.age > 20 && B.hits + 1 < B.n) B.hits++; else if (B.age > 50) idle(B);
  },
};
export function act(s, B) {
  const p = s.p, o = B.o;
  B.waves = B.waves.filter((w) => {
    w.x += w.dir * 5.6;
    if (!w.struck && overlap([w.x - 18, w.x + 18, G - 24, G], [p.x - PW, p.x + PW, p.y - PH, p.y]) && strikePlayer(s, { x: w.x - w.dir * 30 }) !== 'dodge') w.struck = true;
    return w.x > ARENA.x0 - 20 && w.x < ARENA.x1 + 10;
  });
  if (B.k === 'antaeus' && !B.y && s.tick - (B.hurtAt || 0) > 150) B.hp = Math.min(B.phase === 1 ? B.max : B.max / 2, B.hp + 0.04); // the earth feeds him
  if (B.st !== 'idle') return MOVE[B.st](s, B);
  B.face = p.x < B.x ? -1 : 1; walk(B, p.x - B.face * (o.gap || 96), o.sp || 0.9);
  if (B.t > (B.phase === 2 ? 30 : 50)) begin(s, B);
}
