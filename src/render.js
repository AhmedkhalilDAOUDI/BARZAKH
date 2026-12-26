import { glowSprite } from './world.js';
import { bakeHero, HOX, HOY } from './hero.js';
import { UNSEEN, nameOf } from './cast.js';
import { stroll, walkers } from './crowd.js';
import { bakeProps, bolt } from './props.js';
import { paintRoom, dayOf, sitter, crewman, pics } from './quarter.js';
import { bodyOf, guardian, lookOf, poseOf, chain } from './enemies.js';
import { herd, graze } from './animals.js';
import { G, MAP, LEDGES, LAND, WORLD_W, WORLD_H, ARENA, LAMPS, VEILS, PICKUPS, NPC, FOLK } from './level.js';
import { movesOf, MAX_HP, maxHp, SHOCK_COST, climbX } from './sim.js';
import { isDay } from './clock.js';
import { clamp, hash } from './pix.js';

const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };

// what a caster throws, region by region
const BOLT = { rabat: ['#fffce0', '#ffe070', '#c48c20'], tangier: ['#f6ffe8', '#a4f0d0', '#2a8c84'], chaouen: ['#ffffff', '#a8f0ff', '#3478d4'], fes: ['#fffce0', '#f4e060', '#8c9c24'], atlas: ['#ffffff', '#a8d8ff', '#4a78d0'], desert: ['#fffbe0', '#ffd878', '#b8682a'] };
const KEEPSAKES = ['feather', 'clay', 'khamsa', 'bowl', 'fibula', 'bone']; // in the order of the picture
// What can be stood on and climbed, said in one language everywhere and read off the colliders themselves, so a mark can never be wrong:
// a worn brass lip with a stop at each end for a surface, brass at the sides of a ladder or rope, a bright nosing on a stair. No mark: only a picture.
// Rectangles in the room's own units, made once for each room and again when a new climb opens.
const CHALK = '#fff0c0', BRASS = '#ffc85a';
const marksOf = (flags, strong) => {
  const out = [], add = (x, y, w, h, c) => out.push([Math.round(x), Math.round(y), w, h, c]);
  for (const l of LEDGES) {
    const n = strong ? 40 : 11; for (let x = l.x; x < l.x + l.w; x += n) { const w = Math.min(n, l.x + l.w - x), worn = !strong && hash(x, l.y) < 0.22; if (!worn) add(x, l.y, w, strong ? 2 : 1, CHALK); add(x, l.y + (strong ? 2 : 1), w, 1, strong ? BRASS : '#c07f2c'); add(x, l.y + (strong ? 3 : 2), w, 1, '#3a1f14'); }
    for (const x of [l.x, l.x + l.w - 2]) add(x, l.y, 2, strong ? 7 : 5, BRASS);
  }
  for (const c of MAP.climbs) if (!c.need || flags.includes(c.need)) {
    const flat = c.k === 'stairs', half = c.k === 'rope' ? 3 : 8;
    for (let y = c.y + (flat ? 7 : 9); y < (c.base ?? c.y1) - 3; y += flat ? 9 : 12) { const x = climbX(c, y); if (flat) { add(x - 9, y, 18, strong ? 2 : 1, CHALK); add(x - 9, y + (strong ? 2 : 1), 18, 1, '#3a1f14'); add(x - 9, y + 1, 3, 2, BRASS); add(x + 6, y + 1, 3, 2, BRASS); } else for (const d of [-half - 1, half - 1]) { add(x + d, y, strong ? 3 : 2, strong ? 7 : 5, BRASS); add(x + d, y, strong ? 3 : 2, 1, CHALK); } }
  }
  return out;
};
export function createRenderer(canvas, cfg) {
  const out = canvas.getContext('2d', { alpha: false });
  let W = 480, H = 270, lc, lg, bot = 0.76;
  const heroes = {}, hero = (k) => (heroes[k] ||= bakeHero(k));
  const art = { props: bakeProps() };
  // Only the place being walked is held in memory.
  const fallen = []; // demons that have just gone down
  const load = () => {
    if (art.id !== LAND.id) Object.assign(art, { level: null, folk: null, rooms: {}, titan: guardian(LAND.boss.k), bolt: bolt(BOLT[LAND.id] || ['#fff6d8', '#ffb347', '#a8402a']), id: LAND.id });
    // a room is painted the first time it is entered and kept until the region changes
    const made = (art.rooms[MAP.id] ||= { level: paintRoom(), folk: Object.fromEntries(FOLK.map((q) => [q.id, sitter(q.id)])), herd: herd([...MAP.animals, ...MAP.cats.map(([x, y, c]) => ({ k: c ? 'cat' : 'calico', x, y, w: 0 }))]), crowd: walkers(MAP) });
    art.level = made.level; art.folk = made.folk; art.herd = made.herd; art.crowd = made.crowd; fallen.length = 0;
  };
  load();
  const warm = glowSprite(128, [206, 128, 42]), cold = glowSprite(128, [92, 128, 150]), jade = glowSprite(128, [50, 150, 140]), rose = glowSprite(128, [180, 50, 62]);
  const cam = { x: 0, y: 130, sh: 0, set: false }, parts = [], bursts = [], waves = [], ghosts = []; let splashes = [];
  let sun = 0, runD = 0, flash = 0, flashC = '#fff', T = 0;

  const part = (o) => { if (parts.length < 340) parts.push({ vx: 0, vy: 0, g: 0, life: 30, z: 1, c: '#fff', ...o, max: o.life || 30 }); };
  const spray = (n, x, y, c, o = {}) => { for (let i = 0; i < n; i++) { const a = (o.a ?? 0) + (Math.random() - 0.5) * (o.w ?? 6.28), v = (o.v || 2) * (0.35 + Math.random() * 0.8); part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0.1, life: (o.l || 26) * (0.6 + Math.random() * 0.7), c: c[Math.floor(Math.random() * c.length)], z: Math.random() < 0.35 ? (o.z || 2) : 1, glow: o.glow }); } };
  const dust = (x, y, n, dir = 0) => { for (let i = 0; i < n; i++) part({ x: x + (Math.random() - 0.5) * 14, y: y - 1, vx: (Math.random() - 0.5) * 1.6 + dir, vy: -Math.random() * 0.7, g: -0.004, life: 20 + Math.random() * 20, c: ['#b9a08a', '#8a7476', '#d8c2a0'][i % 3], z: 1 + (i % 3), drag: 0.92 }); };
  const shake = (n) => { if (!cfg.calm) cam.sh = Math.max(cam.sh, n); };
  const AMB = ['#fff6d8', '#ffd27a', '#e59a35'], TEAL = ['#58c4ae', '#238a87', '#f4e6c2', '#4766c4', '#cf8436'], GORE = ['#84917c', '#56635f', '#8a2f35', '#dcc294'], SPIRIT = ['#d8fff2', '#63d6c0', '#205a68'];

  function onEvent(e, s) {
    const p = s.p;
    switch (e.t) {
      case 'hit': bursts.push({ x: e.x, y: e.y, t: 0, r: e.heavy ? 20 : 13, dir: e.dir }); spray(e.heavy ? 14 : 8, e.x, e.y, e.stone ? ['#96483f', '#dcc294', '#ff7a3c'] : GORE, { a: e.dir > 0 ? -0.4 : 3.5, w: 1.9, v: 3.4, g: 0.16 }); shake(e.heavy ? 4 : 2); break;
      case 'onbeat': bursts.push({ x: e.x, y: e.y, t: 0, r: 16, star: 1 }); spray(6, e.x, e.y, AMB, { v: 2.4, g: -0.02, glow: 1, l: 30 }); break;
      case 'parry': bursts.push({ x: e.x, y: e.y, t: 0, r: e.perfect ? 34 : 24, star: 1 }); waves.push({ x: e.x, y: e.y, r: 4, v: 5, max: e.perfect ? 62 : 40 }); spray(e.perfect ? 26 : 14, e.x, e.y, AMB, { v: 4.4, glow: 1, g: 0.05 }); shake(4); if (!cfg.calm) { flash = e.perfect ? 4 : 2; flashC = '#ffdf9a'; } break;
      case 'guard': spray(12, e.x, e.y, AMB, { v: 3, glow: 1 }); shake(2); break;
      case 'hurt': spray(14, e.x, e.y, ['#ff8d7d', '#a8323f', '#ffd9c0'], { v: 3, glow: 1 }); shake(6); if (!cfg.calm) { flash = 4; flashC = '#a02838'; } break;
      case 'down': spray(40, e.x, e.y - 24, AMB, { v: 1.6, g: -0.05, glow: 1, l: 80 }); break;
      case 'dodge': dust(e.x, e.y, 8, -p.face * 0.8); break;
      case 'slip': spray(8, e.x, e.y, ['#aab9ff', '#6f86d6'], { v: 2, g: 0, glow: 1 }); break;
      case 'jump': dust(e.x, e.y, 5); break;
      case 'land': dust(e.x, e.y, clamp(Math.floor(e.v * 1.6), 3, 12)); break;
      case 'step': dust(e.x - p.face * 5, e.y, 2, -p.face * 0.3); break;
      case 'charged': bursts.push({ x: e.x, y: e.y - 20, t: 0, r: 20, star: 1 }); break;
      case 'shock': waves.push({ x: e.x, y: e.y, r: 8, v: 9, max: 140, big: 1 }, { x: e.x, y: e.y, r: 2, v: 6, max: 100 }); spray(34, e.x, e.y + 8, AMB, { v: 5.5, glow: 1, g: 0.03, l: 40 }); dust(e.x, p.y, 14); shake(8); if (!cfg.calm) { flash = 5; flashC = '#ffe2a0'; } break;
      case 'veil': for (let i = 0; i < 40; i++) part({ x: e.x + (Math.random() - 0.5) * 16, y: e.y + (Math.random() - 0.5) * 66, vx: (Math.random() - 0.3) * 4, vy: (Math.random() - 0.6) * 3, g: 0.06, life: 50, c: SPIRIT[i % 3], z: 1 + (i % 2), glow: 1 }); shake(7); break;
      case 'banish': fallen.push({ A: bodyOf(e.f.look || 'stalker'), x: e.f.x, y: e.f.y, face: e.f.face, t: 0 }); spray(26, e.x, e.y, e.k === 'caller' ? ['#394076', '#8a2f35', '#b39268', '#ff7a3c'] : GORE, { v: 3.6, g: 0.14, l: 44, z: 3 }); spray(16, e.x, e.y, SPIRIT, { v: 1.2, g: -0.06, glow: 1, l: 60 }); waves.push({ x: e.x, y: e.y, r: 3, v: 3, max: 34, cold: 1 }); shake(4); break;
      case 'fade': spray(20, e.x, e.y, SPIRIT, { v: 1.4, g: -0.05, glow: 1, l: 50 }); break;
      case 'rouse': dust(e.x, e.y, 10); break;
      case 'burst': splashes.push({ k: e.k, x: e.x, y: e.y, t: 0 }); break;
      case 'spit': case 'snuff': spray(7, e.x, e.y, ['#ffb347', '#e2762f', '#fff1c2'], { v: 1.8, glow: 1, g: 0 }); break;
      case 'slam': dust(e.x, e.y, 22); spray(12, e.x, e.y - 4, ['#c6a98f', '#6d5661'], { a: -1.57, w: 2.4, v: 4, g: 0.2 }); shake(9); break;
      case 'knock': waves.push({ x: e.x, y: e.y, r: 4, v: 4, max: 46, cold: 1 }); shake(6); break;
      case 'scythe': shake(3); break;
      case 'tile': spray(7, e.x, e.y - 3, TEAL, { a: -1.57, w: 2.6, v: 3, g: 0.2 }); dust(e.x, e.y, 3); shake(3); break;
      case 'bosswake': case 'turn': shake(10); dust(e.x - 40, G, 14); dust(e.x + 40, G, 14); break;
      case 'daze': waves.push({ x: e.x, y: e.y, r: 6, v: 6, max: 110 }); spray(24, e.x, e.y, AMB, { v: 4, glow: 1 }); shake(7); break;
      case 'crumble': spray(9, e.x, e.y, ['#96483f', '#6a2d35', '#dcc294', '#58c4ae'], { v: 2.6, g: 0.18, z: 3, l: 40 }); shake(4); break;
      case 'bossdead': spray(80, e.x, e.y, AMB.concat(SPIRIT), { v: 4.6, g: -0.02, glow: 1, l: 90 }); waves.push({ x: e.x, y: e.y, r: 6, v: 7, max: 240, big: 1 }); shake(12); break;
      case 'lamp': case 'pickup': case 'rest': case 'mend': spray(24, e.x, e.y, AMB, { v: 1.8, g: -0.04, glow: 1, l: 60 }); waves.push({ x: e.x, y: e.y, r: 3, v: 2.5, max: 46 }); break;
    }
  }

  // what the air carries, place by place
  const fall = (n, f) => { if (T % n === 0) part({ glow: 1, ...f() }); }, R = Math.random;
  const WEATHER = {
    snow: (x, y) => { fall(2, () => ({ x: x + R() * (W + 80) - 20, y: y - 4, vx: -0.35 - R() * 0.5, vy: 0.7 + R() * 0.7, life: 260, c: R() > 0.4 ? '#8f8bb4' : '#d6cfe6', z: R() > 0.75 ? 2 : 1 })); },
    sand: (x, y) => { fall(1, () => ({ x: x + W + 6, y: y + R() * H, vx: -3.2 - R() * 3, vy: (R() - 0.4) * 0.5, life: 160, c: R() > 0.5 ? '#7a3f22' : '#a8632e' })); },
    spray: (x, y) => { fall(1, () => ({ x: x + R() * (W + 160), y: y - 4, vx: -2.2, vy: 6 + R() * 2, life: 60, c: R() > 0.5 ? '#3d5f66' : '#557f84' })); },
    motes: (x, y) => { fall(5, () => ({ x: x + R() * W, y: y + H * (0.3 + R() * 0.6), vx: (R() - 0.5) * 0.3, vy: -0.25 - R() * 0.3, life: 170, c: ['#8a5a1c', '#a8762c', '#6e3a1a'][Math.floor(R() * 3)] })); },
    drops: (x, y) => { fall(7, () => ({ x: x + R() * W, y: y + H * (0.2 + R() * 0.6), vx: 0.1, vy: 0.12, life: 170, c: R() > 0.5 ? '#46709a' : '#7fa6c4' })); },
    flies: (x, y) => { fall(8, () => ({ x: x + R() * W, y: y + H * (0.45 + R() * 0.45), vx: (R() - 0.5) * 0.7, vy: (R() - 0.5) * 0.4, life: 120, c: R() > 0.4 ? '#a8b84a' : '#e0dc7a', z: 2 })); },
  };
  // The Doorkeeper. He swings his key, or lets it fall at the end of its chain on whoever stands too far away.
  function keeper(B, s, both, put, glows, hz, cx, cy) {
    if (B.st === 'sleep') return; const A = art.titan, g = out, p = s.p, busy = ['slam', 'sweep', 'knock', 'rain'].includes(B.st), h = B.hands[0], moving = Math.abs(B.x - (B.px ?? B.x)) > 0.2; B.px = B.x;
    if (!busy && B.st !== 'daze' && B.st !== 'dying') B.look = p.x < B.x ? -1 : 1; else if (busy) B.look = B.st === 'knock' ? (h.x < B.x ? -1 : 1) : B.dir;
    const due = B.due + (B.st === 'knock' ? B.hits : 0), u = s.beat - due, swing = u < 0 ? A.wind[0] : u < 0.14 ? A.hit[0] : u < 0.55 ? A.hit[1] : A.back[0], thrown = B.st === 'slam';
    const f = B.st === 'dying' ? (B.t < 50 ? A.hurt[1] : B.t < 105 ? A.daze[1] : A.fall[0]) : B.st === 'daze' ? A.daze[B.t < 20 ? 0 : 1] : thrown || B.st === 'rain' || B.st === 'turn' || (B.st === 'intro' && B.t > 110) ? A.hurt[0] : busy ? swing : moving ? A.walk[(B.walk / 13 | 0) % 4] : A.idle[(T >> 4) % 4];
    const reach = B.st === 'knock' ? clamp(h.x - B.look * 62 - B.x, -44, 44) : 0; B.lean = (B.lean || 0) + (reach - (B.lean || 0)) * 0.25;
    const x = B.x + B.lean + (B.st === 'turn' || B.st === 'dying' ? Math.sin(T * 1.7) * 2 : 0), y = G - A.oy + (B.st === 'intro' ? clamp(1 - B.t / 110, 0, 1) * 170 : 0), flip = B.look < 0;
    g.save(); g.beginPath(); g.rect(0, 0, W, hz + 3); g.clip(); g.globalAlpha = B.st === 'dying' ? clamp((210 - B.t) / 50, 0, 1) : 1;
    both(f, x, y, flip, A.ox); if (B.flash) { g.globalCompositeOperation = 'lighter'; put(f.img, x, y, flip, A.ox); g.globalCompositeOperation = 'source-over'; }
    if (thrown) for (const q of B.hands.slice(0, B.phase === 2 ? 2 : 1)) {
      const { key, link } = chain(), x0 = B.x + B.look * 30, y0 = G - 104, x1 = q.x, y1 = q.y - 44, n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 13));
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; put(link, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * 3.14) * 16 - 9, i % 2 > 0, 5); }
      put(key, x1, y1, q.n === 0, 5); if (q.hot) glows.push([key, x1, y1, q.n === 0, 5]);
    }
    g.restore();
    if (B.wave.live) glows.push([A.wave[(T >> 2) % 3], B.wave.x, G - 37, B.dir < 0, 32]);
  }
  // One of the six legends. Its art comes as named poses; the fight picks between them.
  function titan(B, s, both, put, glows, hz) {
    const A = art.titan, o = B.o, sleep = B.st === 'sleep'; if (sleep) return;
    const intro = B.st === 'intro' ? clamp(1 - B.t / 100, 0, 1) : 0, gone = Math.max(intro, B.hide), moving = Math.abs(B.x - (B.px ?? B.x)) > 0.2; B.px = B.x;
    const cyc = (k, n) => A[k][Math.floor(n) % A[k].length], step = B.walk / (o.pace || 11), live = B.live && B.age < 14;
    const hit = () => A.hit[B.age < 6 ? 0 : 1], over = B.live && B.age < 26;
    const f = B.st === 'dying' ? (B.t < 50 ? A.hurt[1] : B.t < 105 ? A.daze[1] : A.fall[0]) : B.st === 'daze' ? A.daze[B.t < 20 ? 0 : 1] : B.st === 'turn' || (B.st === 'intro' && B.t > 110) ? A.hurt[0] : B.st === 'shower' ? A.wind[0]
      : B.st === 'charge' ? (B.run ? cyc('walk', B.walk / 16) : A.wind[0]) : B.st === 'leap' || B.st === 'rake' || B.st === 'spit' ? (live ? hit() : over ? A.back[0] : A.wind[0]) : B.st === 'combo' ? (live ? hit() : over ? A.back[0] : B.live ? cyc('idle', T / 16) : A.wind[0]) : moving ? cyc('walk', step) : cyc('idle', T / 16);
    const lifted = B.k === 'antaeus' && B.st === 'daze' ? 22 + Math.sin(T * 0.06) * 3 : 0, x = B.x + (B.st === 'turn' || B.st === 'dying' ? Math.sin(T * 1.7) * 2 : 0), y = G - A.oy - B.y - lifted + (o.enter === 'fade' ? 0 : gone * (A.oy + 12)), g = out;
    g.save(); g.beginPath(); g.rect(0, 0, W, hz + 3); g.clip(); g.globalAlpha = (o.enter === 'fade' ? 1 - gone : 1) * (B.st === 'dying' ? clamp((210 - B.t) / 50, 0, 1) : 1);
    put(f.img, x, y, B.face < 0, A.ox); if (B.flash) { g.globalCompositeOperation = 'lighter'; put(f.img, x, y, B.face < 0, A.ox); }
    g.restore(); if (gone < 0.6) glows.push([f.fx, x, y, B.face < 0, A.ox]);
    for (const w of B.waves) glows.push([A.wave[(T >> 2) % 3], w.x, G - 37, w.dir < 0, 32]);
    if (B.st === 'burst' && B.hide > 0.4 && T % 2) dust(B.tx, G, 2);
  }
  const heroFrame = (s) => {
    const p = s.p, A = hero(s.save.outfit), t = p.t, m = movesOf(s)[p.st];
    const pick = (k, i) => A[k][clamp(i, 0, A[k].length - 1)];
    if (m) { let i = 0; while (i + 1 < m.at.length && t >= m.at[i + 1]) i++; return pick(p.st, i); }
    switch (p.st) {
      case 'run': return A.run[Math.floor(runD / 9.5) % 6];
      case 'rise': return pick('rise', t > 6 ? 1 : 0);
      case 'fall': return A.fall[(t >> 3) & 1];
      case 'land': return pick('land', t >> 2);
      case 'parry': return pick('parry', p.parried ? (t < 14 ? 1 : 3) : t < 3 ? 0 : t < 20 ? 1 : 3);
      case 'climb': return p.way?.k === 'stairs' ? A.run[Math.floor(p.y / 9) % 6] : A.climb[Math.floor(p.y / 13) & 1];
      case 'guard': return A.guard[(s.tick >> 3) & 1];
      case 'dodge': return pick('dodge', Math.floor(t / 3.6));
      case 'hurt': return pick('hurt', t >> 3);
      case 'charge': return A.charge[(s.tick >> 2) % 3];
      case 'shock': return pick('shock', t < 5 ? 0 : t < 9 ? 1 : t < 14 ? 2 : t < 19 ? 3 : t < 25 ? 4 : 5);
      case 'down': return pick('down', t >> 4);
      case 'rest': return A.rest[(s.tick >> 5) & 1];
      default: return A.idle[Math.floor(s.tick / 11) % 6];
    }
  };

  function layout(view) { W = view.w; H = view.h; bot = view.floor; canvas.width = W; canvas.height = H; out.imageSmoothingEnabled = false; [lc, lg] = cvs(W, H); cam.set = false; }

  function draw(s, o) {
    const p = s.p, g = out, beatF = o.beat - Math.floor(o.beat), pulse = Math.max(0, 1 - beatF * 2.4), calm = cfg.calm;
    T++; const noon = isDay(s.save.clock) && !o.title ? 1 : 0; sun = cam.set ? clamp(sun + Math.sign(noon - sun) * (o.scene ? 0.005 : 0.012), 0, 1) : noon; if (p.st === 'run') runD += Math.abs(p.vx); else runD = 0;
    // camera: leads the player, settles in the arena, eases on height
    let tx = p.x - W / 2 + p.face * Math.min(46, W * 0.1), ty = Math.min(G - H * bot, p.y - H * (p.ground || p.y < G - 90 ? 0.66 : 0.6));
    if (p.y > G - 60) ty = G - H * bot;
    if (s.locked) { const mid = (ARENA.x0 + ARENA.x1) / 2 - W / 2; tx = W > 440 ? mid : clamp(((p.x + (s.boss ? s.boss.x : p.x)) / 2) - W / 2, ARENA.x0 - 30, ARENA.x1 + 16 - W); }
    if (o.look) { tx = o.look[0] - W / 2; ty = o.look[1] - H / 2; }
    tx = WORLD_W - W < 12 ? (WORLD_W - W) / 2 : clamp(tx, 0, WORLD_W - W - 12); ty = clamp(ty, -60, WORLD_H - H);
    if (art.level.up) ty = Math.max(ty, -art.level.up);
    if (!cam.set) { cam.x = tx; cam.y = ty; cam.set = true; }
    const held = o.look && (calm && !o.title ? 1 : o.quick ? 0.07 : 0.018), k = held || (s.locked ? 0.06 : 0.09); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * (held || 0.1); // with less motion asked for, a held view is a cut and not a pan
    cam.sh *= 0.86; if (cam.sh < 0.4) cam.sh = 0;
    const cx = Math.round(cam.x + (cam.sh ? Math.sin(T * 2.3) * cam.sh * 0.6 : 0)), cy = Math.round(cam.y + (cam.sh ? Math.cos(T * 2.9) * cam.sh * 0.6 : 0));

    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#070512'; g.fillRect(0, 0, W, H);
    const { level, props } = art, folk = o.folk || FOLK, lit = MAP.indoor ? 0 : sun;
    const hz = Math.round(G - cy);
    if (lit) { g.globalAlpha = lit; g.fillStyle = '#7fa9d2'; g.fillRect(-cx, -cy, WORLD_W, G); g.globalAlpha = 1; } // some paintings were cut with an open sky
    { const up = level.up || 0, y = cy + up; const lay = (im) => g.drawImage(im, cx, Math.max(0, y), W, H, 0, Math.max(0, -y), W, H);
      if (lit < 1) lay(level.img); if (lit) { g.globalAlpha = lit; lay(dayOf(level)); g.globalAlpha = 1; } } // up: rows a painted street has above the level's own top

    const put = (f, x, y, flip, ox, w) => { x = Math.round(x - cx); y = Math.round(y - cy); if (x < -200 || x > W + 200) return; if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(f, -ox, y); g.restore(); } else g.drawImage(f, x - ox, y); };
    const glows = [];
    const vfx = (k, i, x, y, flip) => { x = Math.round(x - cx); y = Math.round(y - cy); g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(pics.vfx, i * 56, k === 'sound' ? 56 : 0, 56, 56, -28, -28, 56, 56); g.restore(); };
    const sent = (q) => vfx(q.k, q.strong ? 1 : 0, q.x, q.y, q.vx < 0);
    const bare = (f, x, y, flip, ox) => put(f.img, x, y, flip, ox); // no glow: for whoever may be half gone
    const both = (f, x, y, flip, ox) => { put(f.img, x, y, flip, ox); glows.push([f.fx, x, y, flip, ox]); };

    // fixtures
    const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x - cx), Math.round(y - cy), w, h); };
    const key = MAP.id + s.save.flags.length + cfg.contrast; if (art.key !== key) { art.key = key; art.marks = marksOf(s.save.flags, cfg.contrast); }
    const seen = o.title || o.plain ? [] : art.marks.filter(([x, , w]) => x + w > cx && x < cx + W);
    if (cfg.contrast) for (const [x, y, w, h] of seen) box(x - 1, y - 1, w + 2, h + 2, '#140c1e');
    for (const q of seen) box(...q);
    if (!o.title && !o.plain) for (const d of MAP.doors) { // an exit: a brass lozenge over the door, or a barred one while it is shut
      const shut = d.lock && !s.save.flags.includes(d.lock), y = (d.y || G) - 78, c = shut ? '#c8604a' : BRASS; for (let i = -4; i <= 4; i++) box(d.x + i, y - 5 + Math.abs(i), 1, 11 - 2 * Math.abs(i), Math.abs(i) > 3 ? c : '#1a1030'); for (let i = -4; i <= 4; i++) { box(d.x + i, y - 5 + Math.abs(i), 1, 1, c); box(d.x + i, y + 5 - Math.abs(i), 1, 1, c); }
      if (shut) box(d.x - 2, y, 5, 1, c); else box(d.x, y - 1, 1, 3, CHALK);
    }
    for (const d of MAP.doors) if (d.mark) { const im = pics[d.y ? 'kit-door' : 'kit-gate']; put(im, d.x, (d.y || G) - im.height, false, im.width >> 1); }
    for (const q of MAP.gates) if (!s.save.flags.includes(q.id)) { box(q.x, G - 96, q.w, 96, '#6b4526'); for (const y of [80, 48, 16]) box(q.x - 5, G - y, q.w + 10, 7, '#a8783f'); }
    for (const q of MAP.finds) { const y = q.y || G, got = s.save.flags.includes(q.id); if (q.id.startsWith('crew')) { if (!got) g.drawImage(pics['kit-sacks'], q.x - 17 - cx, y - 27 - cy); } else if (q.id === 'ledger') { if (!got) { box(q.x - 7, y - 6, 14, 6, '#3f8f63'); box(q.x - 7, y - 3, 14, 1, '#f3e3bf'); } } else for (const [a, b] of [[-5, 0], [0, -5], [5, 0]]) { box(q.x + a - 2, y - 40 + b, 5, 5, got ? '#e2a53a' : '#d8cbb0'); box(q.x + a - 1, y - 39 + b, 3, 3, '#2a2140'); } }
    LAMPS.forEach((l) => both(props.lamp[s.save.lit.includes(l.id) ? 1 : 0], l.x, G - 83, false, 20));
    if (lit) stroll(art.crowd, lit, bare, put, (a) => { g.globalAlpha = a; });
    if (o.scene) g.globalAlpha = lit;
    folk.forEach((q) => { const A = art.folk[q.id]; if (A) both(A[Math.abs(q.x - p.x) < 44 ? 2 : (T >> 5) % 2], q.x, G - 88, q.x > p.x, 40); }); g.globalAlpha = 1;
    for (const q of o.men || []) if (!q.wild) both(crewman(q.row + (q.double ? 7 : 0))[q.walking ? 2 + (T >> 3) % 3 : Math.abs(q.x - p.x) < 44 ? 5 : ((T >> 5) + q.row) % 2], q.x, G - 88, q.x > p.x, 40);
    graze(art.herd, p, T, put);
    for (const q of PICKUPS) if (!s.save.picks.includes(q.id)) { const own = KEEPSAKES.indexOf(q.id); if (own >= 0) { g.drawImage(pics.keepsakes, own * 30, 0, 30, 30, Math.round(q.x - cx) - 15, Math.round(q.y - 42 + Math.sin(T * 0.05) * 3 - cy), 30, 30); continue; } const im = props[{ burgundy: 'chest', resonance: 'ring' }[q.id]]; put(im, q.x, q.y - (q.id === 'burgundy' ? 33 : 44 + Math.sin(T * 0.05) * 3), false, im.width >> 1); }

    // boss
    const B = s.boss;
    if (B) (B.k === 'keeper' ? keeper : titan)(B, s, both, put, glows, hz, cx, cy);
    // foes
    for (const q of fallen) { g.globalAlpha = clamp((90 - q.t) / 40, 0, 1); put((q.t < 9 ? q.A.daze[1] : q.A.fall[0]).img, q.x, q.y - q.A.oy + 1, q.face < 0, q.A.ox); g.globalAlpha = 1; q.t++; }
    while (fallen[0]?.t > 90) fallen.shift();
    for (const f of s.foes) {
      if (f.st === 'calm' && !f.wild) continue; // the men of the crew are drawn with the townspeople until somebody strikes them
      const A = bodyOf(f.look ||= lookOf(f, LAND.id)), fr = poseOf(f, A, s, T), x = f.x + (f.st === 'daze' ? Math.sin(T * 0.9) : 0), y = f.y - A.oy + 1, back = f.st === 'calm' ? p.x < f.x : f.face < 0;
      both(fr, x, y, back, A.ox); if (f.flash) glows.push([fr.img, x, y, back, A.ox]);
    }
    // hero
    const hf = o.sit ? hero(s.save.outfit).rest[(T >> 5) & 1] : heroFrame(s), flip = p.face < 0;
    if (p.st === 'dodge' && T % 2 === 0) ghosts.push({ im: hf.img, x: p.x, y: p.y, flip, l: 12 });
    for (const q of ghosts) { g.globalAlpha = (q.l / 12) * 0.38; put(q.im, q.x, q.y - HOY, q.flip, HOX); q.l--; } g.globalAlpha = 1;
    for (let i = ghosts.length; i--;) if (ghosts[i].l <= 0) ghosts.splice(i, 1);
    if (!o.hideHero) {
      const blink = p.inv > 0 && p.st !== 'parry' && p.st !== 'shock' && p.st !== 'hurt' && p.st !== 'down' && s.p.hp < maxHp(s) && !B?.dying && (T >> 2) % 2 && p.inv < 72;
      g.globalAlpha = p.st === 'down' ? clamp(1 - (p.t - 60) / 60, 0, 1) : blink ? 0.45 : 1; both(hf, p.x, p.y - HOY, flip, HOX); g.globalAlpha = 1;
    }
    for (const q of s.shots) if (q.own === 'hero') sent(q); else put(art.bolt, q.x, q.y - 7, false, 7);
    for (const q of splashes) { vfx(q.k, q.t < 6 ? 2 : 3, q.x, q.y); q.t++; } splashes = splashes.filter((q) => q.t < 12);

    // light: indigo night multiplied over the frame, then pools of lamp glow
    lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; { const c = B && B.phase === 2 ? MAP.rage : MAP.tint; lg.fillStyle = `rgb(${c.map((v, i) => Math.round(v + ([255, 252, 244][i] - v) * lit))})`; } lg.fillRect(0, 0, W, H); lg.globalCompositeOperation = 'lighter';
    const light = (im, x, y, r, a) => { x -= cx; y -= cy; if (x < -r || x > W + r || y < -r || y > H + r) return; lg.globalAlpha = clamp(a * (1 - lit * 0.7), 0, 1); lg.drawImage(im, Math.round(x - r), Math.round(y - r), r * 2, r * 2); };
    for (const l of level.lights) light(l.cold ? cold : warm, l.x, l.y, l.r, l.k * (l.beat ? 0.86 + (calm ? 0.07 : pulse * 0.14) + hash((T / 5) | 0, l.x | 0) * 0.05 : 1));
    // the marks keep their brightness in the dark, and the hero still passes in front of them
    lg.globalAlpha = 1; lg.fillStyle = '#8c7a5a'; for (const [x, y, w, h] of seen) lg.fillRect(x - cx, y - cy, w, h); if (!o.title && !o.plain) for (const d of MAP.doors) lg.fillRect(d.x - 4 - cx, (d.y || G) - 83 - cy, 9, 11);
    LAMPS.forEach((l) => s.save.lit.includes(l.id) && light(warm, l.x, G - 64, 118, 0.9 + (calm ? 0 : pulse * 0.1)));
    if (NPC) light(warm, NPC + 18, G - 8, 50, 0.6); for (const q of [...(o.scene ? [] : folk), ...(o.men || [])]) light(warm, q.x, G - 34, 46, 0.4);
    if (!o.hideHero) { const tipx = p.x + hf.tip[0] * p.face, tipy = p.y + hf.tip[1]; light(warm, tipx, tipy, p.st === 'charge' ? 70 + p.t : 62, 0.55 + (calm ? 0 : pulse * 0.12) + p.en / 400); light(cold, p.x, p.y - 28, 58, 0.34); }
    for (const q of s.shots) light(q.own === 'hero' ? cold : warm, q.x, q.y, 40, 0.9);
    for (const q of MAP.finds) if (!s.save.flags.includes(q.id)) light(warm, q.x, (q.y || G) - 30, 46, 0.7);
    for (const v of VEILS) if (!s.save.broken.includes(v.id)) light(jade, v.x + 5, v.y + 34, 80, 0.8);
    for (const q of PICKUPS) if (!s.save.picks.includes(q.id)) light(warm, q.x, q.y - 30, 56, 0.9);
    for (const f of s.foes) if (f.st !== 'heap' && f.st !== 'calm') light(f.k === 'caller' ? warm : cold, f.x, f.y - (f.k === 'caller' && f.st === 'wind' ? 84 : 36), f.st === 'wind' ? 58 : 44, 0.7), f.k === 'caller' && light(warm, f.x, f.y - 34, 56, 0.6);
    if (B && B.k !== 'keeper' && B.st !== 'sleep') { const k = 1 - B.hide; light(art.titan.cold ? jade : warm, B.x, G - 70 - B.y, 120, 0.8 * k * (B.st === 'intro' ? clamp(B.t / 190, 0, 1) : 1)); for (const w of B.waves) light(art.titan.cold ? jade : rose, w.x, G - 14, 60, 1); }
    else if (B && B.st !== 'sleep') { if (B.wave.live) light(rose, B.wave.x, G - 14, 70, 1); light(B.phase === 2 ? rose : warm, B.x, G - 92, 128, B.st === 'intro' ? clamp(B.t / 190, 0, 1) : 0.85); for (const h of B.hands) if (h.hot) light(h.hot === 2 ? rose : warm, h.x, h.y, 60, 0.8); }
    for (const w of waves) light(w.cold ? jade : warm, w.x, w.y, Math.min(w.r * 1.7 + 12, 190), 0.8 * (1 - w.r / w.max));
    g.globalCompositeOperation = 'multiply'; g.drawImage(lc, 0, 0); g.globalCompositeOperation = 'lighter';

    // self-lit layer
    g.drawImage(level.fx, cx, Math.max(0, cy), W, H, 0, Math.max(0, -cy), W, H);
    for (const [f, x, y, fl, ox] of glows) if (f) put(f, x, y, fl, ox);
    for (const v of VEILS) if (!s.save.broken.includes(v.id)) put(props.veil[(T >> 3) % 6], v.x + 5, v.y - 6, false, 20);
    if (p.st === 'guard') put(props.barrier[(T >> 2) % 3], p.x, p.y - 66, false, 40);
    for (const q of s.shots) if (q.own === 'hero') sent(q); else { put(art.bolt, q.x, q.y - 7, false, 7); if (T % 2) part({ x: q.x, y: q.y, vx: -q.vx * 0.2, vy: -q.vy * 0.2, life: 14, c: q.own === 'p' ? '#ffd27a' : '#e2762f', glow: 1, z: 2 }); }
    // drifting embers and dust keep the air alive
    if (WEATHER[MAP.weather]) WEATHER[MAP.weather](cx, cy);
    else if (T % 9 === 0) part({ x: cx + Math.random() * W, y: cy + H * (0.3 + Math.random() * 0.6), vx: 0.12 + Math.random() * 0.2, vy: -0.08 - Math.random() * 0.15, life: 150, c: Math.random() > 0.5 ? '#6a5a4a' : '#4a5078', glow: 1 });
    if (p.st === 'charge' && T % 2) { const a = Math.random() * 6.28, r = 30 + Math.random() * 24; part({ x: p.x + p.face * 11 + Math.cos(a) * r, y: p.y - 68 + Math.sin(a) * r, vx: -Math.cos(a) * r / 16, vy: -Math.sin(a) * r / 16, life: 16, c: p.t >= 36 ? '#fff2c8' : '#e59a35', glow: 1, z: p.t >= 36 ? 2 : 1 }); }
    if (T % 7 === 0) for (const w of level.fires) part({ x: w.x + (Math.random() - 0.5) * 2, y: w.y, vy: 0.5, g: 0.06, life: 18, c: '#7cc6cc', glow: 1 });
    if (B?.st === 'dying' && T % 2) spray(2, B.x + (Math.random() - 0.5) * 80, G - Math.random() * 120, SPIRIT, { v: 1, g: -0.05, glow: 1, l: 50 });
    for (const pass of [1, 0]) { g.globalCompositeOperation = pass ? 'lighter' : 'source-over'; for (const q of parts) if (!!q.glow === !!pass) { g.fillStyle = q.c; g.globalAlpha = q.glow ? 1 : clamp((q.life / q.max) * 2, 0, 0.85); const z = q.life < q.max * 0.3 ? 1 : q.z; g.fillRect(Math.round(q.x - cx), Math.round(q.y - cy), z, z); } }
    g.globalAlpha = 1;
    for (const q of parts) { q.x += q.vx; q.y += q.vy; q.vy += q.g; if (q.drag) q.vx *= q.drag; if (q.y > G && q.vy > 0 && q.y < G + 12) { q.y = G; q.vy *= -0.4; q.vx *= 0.7; } q.life--; }
    for (let i = parts.length; i--;) if (parts[i].life <= 0) parts.splice(i, 1);
    g.globalCompositeOperation = 'lighter';
    // impact stars: hard pixel rays
    for (const q of bursts) { const n = 8, u = q.t / 8, a0 = q.star ? 0 : 0.35; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283, l = q.r * (i % 2 ? 0.6 : 1), r0 = l * u, r1 = l * Math.min(1, 0.35 + u * 1.2); g.fillStyle = u < 0.35 ? '#fff6d8' : u < 0.7 ? '#e59a35' : '#6e3b12'; for (let r = r0; r < r1; r++) g.fillRect(Math.round(q.x - cx + Math.cos(a) * r), Math.round(q.y - cy + Math.sin(a) * r), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1); } q.t++; }
    for (let i = bursts.length; i--;) if (bursts[i].t > 8) bursts.splice(i, 1);
    for (const w of waves) { const u = w.r / w.max, n = Math.ceil(w.r * 5), col = w.cold ? ['#aef5e2', '#2f9c8c', '#164c57'] : ['#fff2c8', '#e59a35', '#6e3b12']; g.fillStyle = col[u < 0.4 ? 0 : u < 0.75 ? 1 : 2]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, e = w.big ? 1 + 0.09 * Math.abs(((a * 8) / 6.283) % 1 - 0.5) : 1; if (u > 0.6 && i % 3 === 0) continue; const X = Math.round(w.x - cx + Math.cos(a) * w.r * e), Y = Math.round(w.y - cy + Math.sin(a) * w.r * e * (w.big ? 0.62 : 1)); g.fillRect(X, Y, w.big && u < 0.6 ? 3 : 1, w.big && u < 0.6 ? 2 : 1); } w.r += w.v * (1.15 - u); }
    for (let i = waves.length; i--;) if (waves[i].r >= waves[i].max * 0.98) waves.splice(i, 1);

    g.globalCompositeOperation = 'source-over';
    // people whose picture has not arrived: a name to walk up to, never a stand-in body
    if (!o.title && !o.scene) for (const q of [...folk, ...(NPC ? [{ id: 'zhor', x: NPC }] : [])]) if (UNSEEN.includes(q.id)) {
      const t = nameOf(q.id), x = Math.round(q.x - cx), y = Math.round(G - 80 - cy); g.font = '10px "Medina Pixel"'; g.textAlign = 'center'; const w = Math.ceil(g.measureText(t).width / 2) + 5;
      g.fillStyle = '#0b0920cc'; g.fillRect(x - w, y - 10, w * 2, 14); g.fillStyle = '#e2a53a'; g.fillRect(x - w, y + 4, w * 2, 1); g.fillRect(x - 2, y + 5, 4, 2); g.fillRect(x - 1, y + 7, 2, 1); g.fillStyle = '#f3e3bf'; g.fillText(t, x, y);
    }
    g.globalCompositeOperation = 'lighter';

    // which way a climb goes, only while it is in reach
    if (o.hud && !s.locked && p.ground) for (const c of MAP.climbs) if (!c.need || s.save.flags.includes(c.need)) for (const [x, y, dir] of [[climbX(c, c.y1), c.y1, -1], [c.x, c.y, 1]]) if (Math.abs(p.x - x) < 46 && Math.abs(p.y - y) < 4) {
      const X = Math.round(x - cx), Y = Math.round((dir < 0 ? y - 66 : y + 10) - cy + (calm ? 0 : Math.sin(T * 0.1) * 2)); g.globalCompositeOperation = 'source-over'; for (const [col, r] of [['#140c1e', 6], [CHALK, 4]]) { g.fillStyle = col; for (let i = -r; i <= r; i++) g.fillRect(X + i, Y - dir * Math.abs(i) + (r === 6 ? -1 : 0), 1, r === 6 ? 5 : 3); } g.globalCompositeOperation = 'lighter';
    }
    // telegraphs: a ring closes on the beat the blow lands. Round = parry it. Diamond = get out of the way.
    const tele = (x, y, due, kind) => { const u = due - s.beat; if (!(u >= -0.12 && u <= 1.6)) return; const r = clamp(Math.round(4 + u * 22), 3, 34), im = props.rings[kind][r - 3]; g.drawImage(im, Math.round(x - cx - im.width / 2), Math.round(y - cy - im.height / 2)); if (u < 0.35) { const c = props.rings[kind][1]; g.drawImage(c, Math.round(x - cx - c.width / 2), Math.round(y - cy - c.height / 2)); } };
    for (const f of s.foes) if (f.st === 'wind') tele(f.x + f.face * 14, f.y - 36, f.due, 0);
    if (B) {
      for (const b of B.blows) tele(b.x, b.y, b.due, b.kind);
      if (B.st === 'slam') B.hands.forEach((h) => h.due && h.hot === 1 && tele(h.lx ?? h.x, G - 26, h.due, 0));
      if (B.st === 'knock') tele(B.hands[0].x, B.hands[0].y, B.hands[0].due, 0);
      if (B.st === 'sweep' && !B.wave.live) { tele(B.x + B.dir * 40, G - 15, B.due, 1); const n = Math.floor((s.beat - B.from) * 9); g.fillStyle = '#7a2434'; for (let i = 0; i < 30; i++) if ((i - n) % 5 === 0) for (let q = 0; q < 5; q++) { const X = B.x + B.dir * (62 + i * 13 + (q > 2 ? 4 - q : q) * 2); g.fillRect(Math.round(X - cx), hz - 12 + q * 2, 2, 2); } }
      for (const c of B.cols) if (!c.hit) { const u = c.due - s.beat; if (u > 1.5) continue; const x = Math.round(c.x - cx); g.fillStyle = u < 0.5 ? '#ff5a5f' : '#7a2434'; g.fillRect(x - 17, hz - 2, 34, 2); g.fillRect(x - 17, hz - 6, 2, 4); g.fillRect(x + 15, hz - 6, 2, 4); for (let q = 0; q < 5; q++) g.fillRect(x - q, hz - 14 + q, q * 2 + 1, 1); }
    }
    g.globalCompositeOperation = 'source-over';
    if (B) for (const c of B.cols) { const u = c.due - s.beat; if (!c.hit && u < 0.5) { const y = hz - 16 - u * 460; g.drawImage(art.titan.drop || props.slab, Math.round(c.x - cx - 17), Math.round(y - 22)); } }

    if (flash > 0) { g.globalAlpha = 0.04 * flash; g.fillStyle = flashC; g.fillRect(0, 0, W, H); g.globalAlpha = 1; flash--; }
    if (o.hud) hud(s, pulse);
    if (o.fade) { g.globalAlpha = o.fade; g.fillStyle = '#070512'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }

  function hud(s, pulse) {
    const g = out, p = s.p, P = art.props, q = Math.round((p.en / 100) * 10), full = p.en >= SHOCK_COST && s.save.picks.includes('resonance'), top = 8;
    g.drawImage(P.orbs[q], 8, top);
    // the star breathes on the beat so timing can be read without sound
    if (pulse > 0.25) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = cfg.calm ? 0.35 : pulse * 0.7; g.drawImage(P.mote, 8 + 14, top + 14); if (full) g.drawImage(P.orbs[q], 8, top); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    for (let i = 0; i < maxHp(s); i++) g.drawImage(P.flame[i < p.hp ? 1 : 0], 50 + i * 11, top + 4 + (i < p.hp && p.hp <= 2 ? Math.round(pulse * 1.5) : 0));
    g.fillStyle = '#0d0b1a'; g.fillRect(50, top + 22, 66, 5); g.fillStyle = '#3a2440'; g.fillRect(51, top + 23, 64, 3); g.fillStyle = full ? '#ffd27a' : '#d98632'; g.fillRect(51, top + 23, Math.round((p.en / 100) * 64), 3);
    if (s.save.picks.includes('resonance')) { g.fillStyle = '#fff6d8'; g.fillRect(51 + Math.round((SHOCK_COST / 100) * 64), top + 22, 1, 5); }
  }
  return { draw, load, layout, onEvent, hero, art, cam, get size() { return [W, H]; }, clear() { parts.length = bursts.length = waves.length = ghosts.length = 0; splashes = []; } };
}
