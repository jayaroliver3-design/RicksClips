// Word-by-word action timeline for "Pepsi 349 (1992, Philippines)"
// Timed to mix.wav (63.49 s, 30 fps, TOTAL = 1905 frames).
// 4 inked 3D Philippine sets: Set 0 (x=0 Barangay Sari-Sari), Set 1 (x=40 Pepsi Plant),
// Set 2 (x=80 Live-TV Raffle Stage), Set 3 (x=120 Pepsi HQ / Supreme Court Finale).

import * as T from './toon.js';

export const FPS = 30, TOTAL = 1905;

export const SHOTS = [
  { id: 'hook',    a: 0,    b: 265,  set: 0, light: 'sunny'  }, // 0.0-8.8s: 800k Filipinos + 349 caps + glitch
  { id: 'promo',   a: 266,  b: 538,  set: 0, light: 'sunny'  }, // 8.9-17.9s: Number Fever ₱1M promo
  { id: 'mockery', a: 539,  b: 742,  set: 0, light: 'warm'   }, // 18.0-24.7s: Kumpare Boy laughs at Mang Jun
  { id: 'reveal',  a: 743,  b: 960,  set: 0, light: 'gold'   }, // 24.8-32.0s: May 25, 1992 — TV Patrol announces 349!
  { id: 'plant',   a: 961,  b: 1154, set: 1, light: 'plant'  }, // 32.0-38.5s: 800,000 caps glitch at Pepsi plant
  { id: 'raffle',  a: 1155, b: 1440, set: 2, light: 'stage'  }, // 38.5-48.0s: "Teka..." Live-TV Raffle analogy
  { id: 'panic',   a: 1441, b: 1648, set: 3, light: 'bright' }, // 48.0-54.9s: $32B claim -> Pepsi boss panics -> ₱500
  { id: 'finale',  a: 1649, b: 1904, set: 3, light: 'gold'   }, // 55.0-63.5s: 22,000 lawsuits -> giant gavel -> "Na-349!"
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const LIGHTS = {
  sunny:  { az: 125, el: 50, sky: '#e2f0ff', ground: '#b89e78', hemi: 1.38, sun: '#fff8ea', sunI: 2.25, fog: '#e3effc', fogNear: 45, fogFar: 320, skyTop: '#3e8ee6', skyHor: '#d6ebfc', sat: 1.10, vig: 0.13 },
  warm:   { az: 110, el: 44, sky: '#ffebd4', ground: '#a68262', hemi: 1.32, sun: '#ffe3bc', sunI: 2.30, fog: '#f5e4d0', fogNear: 45, fogFar: 320, skyTop: '#5b8cd4', skyHor: '#f7d9b5', sat: 1.12, vig: 0.15 },
  plant:  { az: 140, el: 52, sky: '#e2f2ff', ground: '#8ea4bd', hemi: 1.40, sun: '#ffffff', sunI: 2.20, fog: '#e0eefc', fogNear: 45, fogFar: 320, skyTop: '#3a7cd4', skyHor: '#d6e9fc', sat: 1.10, vig: 0.14 },
  stage:  { az: 130, el: 46, sky: '#e6d8ff', ground: '#785a9e', hemi: 1.35, sun: '#fff0c8', sunI: 2.35, fog: '#dcd0f2', fogNear: 45, fogFar: 320, skyTop: '#4a2c8a', skyHor: '#c9b3f0', sat: 1.14, vig: 0.16 },
  bright: { az: 135, el: 48, sky: '#e0eeff', ground: '#a89680', hemi: 1.35, sun: '#fff8ec', sunI: 2.20, fog: '#e3effc', fogNear: 45, fogFar: 320, skyTop: '#4e93e6', skyHor: '#d6e9fc', sat: 1.08, vig: 0.14 },
  gold:   { az: 105, el: 42, sky: '#ffe7c2', ground: '#946e54', hemi: 1.34, sun: '#ffdfa8', sunI: 2.35, fog: '#f2dcc0', fogNear: 45, fogFar: 320, skyTop: '#6b68b8', skyHor: '#f5cfa0', sat: 1.14, vig: 0.16 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// Brand-new Filipino cast (matching pepsi-349_cast.js)
const C = {
  mangjun:   { outfit: 'sando', top: '#f5f3eb', stripe: '#2e6de0', hat: 'hair', hair: '#2b211c', moustache: '#2b211c' },
  kumpare:   { outfit: 'polo', top: '#e67e3c', hat: 'cap', hatCol: '#2d8a4e' },
  alingnena: { outfit: 'sarisari', top: '#d95b7a', hairStyle: 'bun', hat: 'hair', hair: '#3b2820' },
  anchor:    { outfit: 'suit', top: '#2c354d', shirt: '#ffffff', tie: '#f2c14e', hat: 'hair', hair: '#1f1c1c' },
  boss:      { outfit: 'pepsiboss', hat: 'bald', hair: '#c8c4bc' },
  judge:     { outfit: 'judge', hat: 'bald', hair: '#e2ded8', moustache: '#d8d4cc' },
};

const mkActor = (id, def, x, y, z, s, opts, extra = {}) => ({
  key: JSON.stringify([id, opts.expr, opts.pose, opts.L, opts.R, opts.propL, opts.propR, Math.round((opts.look || 0) * 4), opts.blink ? 1 : 0, Math.round((opts.talk || 0) * 3), Math.round((opts.walk || 0) * 12), Math.round((opts.headTilt || 0) / 3), Math.round((opts.squash || 0) * 20)]),
  x, y, z, s,
  flip: extra.flip || false,
  roll: extra.roll || 0,
  draw: (p) => {
    p.g.save();
    p.g.translate(300, 965);
    T.rick(p.g, def, opts);
    p.g.restore();
  },
});

const blinkAt = (f, off = 0) => ((f + off) % 74) > 70 ? 1 : 0;
const talkAt = (f, on) => on ? (Math.sin(f * 0.85) > 0 ? 0.8 : 0.3) : 0;

// Snappy camera beats (~1.3-1.6s each, fast 0.35s eased glides + roll + always inside walls!)
const BEATS = [
  // SET 0 (x=0): HOOK (0-265)
  { f: 0,    pos: [ 0.4, 1.55, 3.2], look: [ 0.0, 1.25, -0.5], fov: 46, roll: -2.4 },
  { f: 40,   pos: [-3.2, 2.00, 4.8], look: [ 0.0, 1.32, -1.0], fov: 50, roll:  2.6 },
  { f: 84,   pos: [ 3.2, 1.70, 3.8], look: [-0.2, 1.28, -0.6], fov: 44, roll: -2.6 },
  { f: 130,  pos: [-1.0, 1.50, 3.1], look: [ 0.0, 1.25, -0.5], fov: 40, roll:  2.8 },
  { f: 176,  pos: [ 3.4, 2.15, 5.0], look: [ 0.2, 1.35, -1.0], fov: 52, roll: -2.4 },
  { f: 222,  pos: [-2.8, 1.60, 3.5], look: [ 0.0, 1.28, -0.6], fov: 42, roll:  2.4 },

  // SET 0 (x=0): PROMO (266-538)
  { f: 268,  pos: [ 2.8, 1.90, 4.6], look: [-0.4, 1.35, -1.2], fov: 50, roll: -2.4 },
  { f: 314,  pos: [-2.6, 1.55, 3.4], look: [-0.2, 1.25, -0.6], fov: 42, roll:  2.6 },
  { f: 360,  pos: [ 3.0, 2.10, 4.9], look: [ 0.4, 1.35, -1.0], fov: 52, roll: -2.2 },
  { f: 406,  pos: [-1.6, 1.52, 3.2], look: [ 0.0, 1.25, -0.5], fov: 40, roll:  2.6 },
  { f: 452,  pos: [ 2.8, 1.75, 4.2], look: [ 0.8, 1.30, -1.2], fov: 46, roll: -2.4 },
  { f: 496,  pos: [-2.4, 1.65, 3.8], look: [ 0.0, 1.28, -0.6], fov: 44, roll:  2.4 },

  // SET 0 (x=0): MOCKERY (539-742)
  { f: 540,  pos: [ 0.2, 1.85, 5.0], look: [ 0.0, 1.28, -0.5], fov: 52, roll: -2.2 },
  { f: 586,  pos: [ 2.8, 1.55, 3.4], look: [ 1.4, 1.25, -0.3], fov: 40, roll:  2.8 },
  { f: 636,  pos: [-2.8, 1.55, 3.4], look: [-1.2, 1.25, -0.4], fov: 40, roll: -2.8 },
  { f: 688,  pos: [ 2.6, 2.00, 5.0], look: [ 0.0, 1.30, -0.6], fov: 52, roll:  2.4 },

  // SET 0 (x=0): REVEAL "349!" ON TV (743-960)
  { f: 744,  pos: [-0.6, 1.70, 3.6], look: [ 1.4, 1.32, -1.4], fov: 44, roll: -2.4 },
  { f: 794,  pos: [ 3.4, 1.80, 4.2], look: [ 0.2, 1.30, -1.0], fov: 48, roll:  2.6 },
  { f: 846,  pos: [-2.6, 1.60, 3.8], look: [ 0.6, 1.30, -1.0], fov: 44, roll: -2.8 },
  { f: 898,  pos: [ 2.8, 2.15, 5.1], look: [ 0.0, 1.35, -0.8], fov: 52, roll:  2.6 },

  // SET 1 (x=40): PEPSI BOTTLING PLANT GLITCH (961-1154)
  { f: 962,  pos: [36.8, 1.90, 4.9], look: [40.0, 1.38, -1.2], fov: 52, roll: -2.4 },
  { f: 1010, pos: [43.0, 1.65, 3.8], look: [40.0, 1.32, -1.2], fov: 44, roll:  2.6 },
  { f: 1058, pos: [38.6, 1.58, 3.5], look: [40.0, 1.35, -1.4], fov: 42, roll: -2.6 },
  { f: 1106, pos: [43.2, 2.15, 5.1], look: [40.0, 1.42, -1.4], fov: 52, roll:  2.4 },

  // SET 2 (x=80): LIVE-TV RAFFLE ANALOGY (1155-1440)
  { f: 1156, pos: [76.8, 1.95, 5.1], look: [80.0, 1.38, -1.2], fov: 52, roll: -2.4 },
  { f: 1204, pos: [83.0, 1.65, 3.9], look: [80.0, 1.32, -1.0], fov: 44, roll:  2.6 },
  { f: 1252, pos: [78.4, 1.55, 3.4], look: [80.0, 1.32, -1.0], fov: 42, roll: -2.8 },
  { f: 1300, pos: [83.2, 2.05, 4.9], look: [80.0, 1.38, -1.2], fov: 50, roll:  2.4 },
  { f: 1348, pos: [77.6, 1.62, 3.8], look: [80.2, 1.30, -1.0], fov: 44, roll: -2.6 },
  { f: 1396, pos: [82.6, 2.10, 5.0], look: [80.0, 1.40, -1.2], fov: 52, roll:  2.2 },

  // SET 3 (x=120): $32B CLAIM & ₱500 PANIC (1441-1648)
  { f: 1442, pos: [116.8, 1.95, 5.1], look: [120.0, 1.38, -1.2], fov: 52, roll: -2.4 },
  { f: 1492, pos: [123.0, 1.62, 3.8], look: [120.0, 1.30, -0.9], fov: 44, roll:  2.6 },
  { f: 1544, pos: [118.0, 1.55, 3.5], look: [120.0, 1.30, -0.9], fov: 42, roll: -2.8 },
  { f: 1596, pos: [123.2, 2.05, 5.0], look: [120.0, 1.38, -1.0], fov: 52, roll:  2.4 },

  // SET 3 (x=120): 22,000 LAWSUITS & "NA-349!" FINALE (1649-1904)
  { f: 1650, pos: [117.0, 2.00, 5.2], look: [120.0, 1.40, -1.2], fov: 52, roll: -2.6 },
  { f: 1700, pos: [123.0, 1.70, 4.0], look: [120.0, 1.35, -1.0], fov: 44, roll:  2.8 },
  { f: 1750, pos: [118.2, 1.60, 3.8], look: [120.0, 1.35, -1.2], fov: 44, roll: -2.6 },
  { f: 1802, pos: [122.8, 1.88, 4.6], look: [120.0, 1.38, -1.2], fov: 48, roll:  2.8 },
  { f: 1854, pos: [119.2, 1.78, 4.5], look: [120.0, 1.35, -1.0], fov: 48, roll: -2.0 },
  { f: 1904, pos: [120.6, 2.05, 5.2], look: [120.0, 1.40, -1.2], fov: 52, roll:  1.6 },
];

export const camAt = (f) => {
  let i = 0;
  while (i < BEATS.length - 1 && BEATS[i + 1].f <= f) i++;
  const a = BEATS[i], b = BEATS[Math.min(i + 1, BEATS.length - 1)];
  const sameSet = Math.abs(a.pos[0] - b.pos[0]) < 15;
  let pos, look, fov, roll;
  if (!sameSet || a === b) {
    const dt = (f - a.f) / 30;
    pos = [a.pos[0] + Math.sin(dt * 1.5) * 0.35, a.pos[1] + Math.cos(dt * 1.2) * 0.14, a.pos[2] - dt * 0.12];
    look = [a.look[0] + Math.sin(dt * 1.2) * 0.12, a.look[1], a.look[2]];
    fov = a.fov;
    roll = a.roll + Math.sin(dt * 1.8) * 1.2;
  } else {
    const span = Math.max(1, b.f - a.f);
    const u = clamp((f - a.f) / span);
    const fast = smooth(clamp(u / 0.22)) * 0.78 + u * 0.22;
    pos = lerp3(a.pos, b.pos, fast);
    look = lerp3(a.look, b.look, fast);
    fov = lerp(a.fov, b.fov, fast);
    roll = lerp(a.roll, b.roll, fast);
  }
  const t = f / 30;
  let shake = 0;
  if ((f >= 880 && f <= 902) || (f >= 1825 && f <= 1848)) shake = 0.16;
  pos[0] += Math.sin(t * 2.7) * 0.06 + Math.sin(f * 3.1) * shake;
  pos[1] += Math.cos(t * 2.2) * 0.05 + Math.cos(f * 3.5) * shake;
  roll += Math.sin(t * 1.9) * 0.8;
  return { pos, look, fov, roll, flash: (f === 884 || f === 1830) ? 0.20 : 0 };
};

export const dofAt = () => ({ focus: 4.0, cinf: 1.2, near: 0.35 });

export const worldAt = (f) => {
  const S = shotAt(f);
  const ox = S.set * 40;
  let caps = 0, papers = 0, cash = 0, finale = false, gavelSlam = 0;
  if (S.id === 'hook') { caps = 16; cash = 12; }
  else if (S.id === 'promo') { caps = 12; cash = 8; }
  else if (S.id === 'mockery') { caps = 8; }
  else if (S.id === 'reveal') { caps = 20; cash = 16; }
  else if (S.id === 'plant') { caps = 20; papers = 10; }
  else if (S.id === 'raffle') { papers = 16; caps = 10; }
  else if (S.id === 'panic') { cash = 16; caps = 14; papers = 10; }
  else if (S.id === 'finale') {
    finale = true;
    gavelSlam = smooth(clamp((f - 1810) / 20));
    caps = 20; papers = 16; cash = 14;
  }
  return { fxOriginX: ox, caps, papers, cash, finale, gavelSlam };
};

export const fxAt = () => [];

export const actorsAt = (f) => {
  const S = shotAt(f);
  const t = f / 30;
  const list = [];

  if (S.id === 'hook' || S.id === 'promo') {
    list.push(mkActor('mangjun', C.mangjun, Math.sin(t * 2.0) * 0.35, 0, -0.35, 1.0, {
      expr: f > 215 && f < 266 ? 'shock' : (f % 40 < 20 ? 'beam' : 'grin'),
      R: 'holdUp', propR: 'cap349', L: 'hold', propL: 'soda',
      look: Math.sin(t * 2.4) * 0.6, headTilt: Math.sin(t * 4) * 8,
      squash: Math.sin(t * 6) * 0.04, blink: blinkAt(f, 0),
    }));
    list.push(mkActor('alingnena', C.alingnena, -2.0 + Math.sin(t * 1.6) * 0.15, 0, -1.9, 0.96, {
      expr: 'beam', R: 'holdUp', propR: 'cap349', L: 'wave',
      look: 0.6, blink: blinkAt(f, 22),
    }));
    list.push(mkActor('kumpare', C.kumpare, 2.0 + Math.cos(t * 1.7) * 0.15, 0, -1.4, 0.96, {
      expr: 'grin', L: 'point', R: 'hold', propR: 'soda',
      look: -0.6, blink: blinkAt(f, 44),
    }));
  }

  else if (S.id === 'mockery') {
    const mocking = f >= 580 && f <= 738;
    list.push(mkActor('mangjun', C.mangjun, -0.8, 0, -0.4, 1.0, {
      expr: 'smugsmile', R: 'holdUp', propR: 'cap349', L: 'hip',
      look: 0.7, headTilt: Math.sin(t * 3) * 6, blink: blinkAt(f, 10),
    }));
    list.push(mkActor('kumpare', C.kumpare, 1.2 + Math.sin(t * 2.8) * 0.18, 0, -0.2, 1.02, {
      expr: 'laugh', L: 'point', R: 'hip',
      talk: talkAt(f, mocking), headTilt: Math.sin(t * 6) * 10,
      squash: mocking ? Math.sin(t * 14) * 0.05 : 0,
      look: -0.7, blink: blinkAt(f, 35),
    }));
    list.push(mkActor('alingnena', C.alingnena, -2.4, 0, -1.9, 0.94, {
      expr: 'smile', R: 'wave', L: 'hold', propL: 'soda',
      look: 0.5, blink: blinkAt(f, 55),
    }));
  }

  else if (S.id === 'reveal') {
    const hit349 = f >= 880;
    list.push(mkActor('mangjun', C.mangjun, -0.6 + Math.sin(t * 3.5) * 0.25, 0, -0.3, 1.02, {
      expr: hit349 ? 'beam' : 'shock',
      R: 'holdUp', propR: 'cap349', L: hit349 ? 'up' : 'hold', propL: hit349 ? 'cash' : 'soda',
      squash: hit349 ? Math.sin(t * 12) * 0.06 : 0,
      look: 0.5, headTilt: Math.sin(t * 5) * 9, blink: blinkAt(f, 8),
    }));
    list.push(mkActor('kumpare', C.kumpare, 1.5, 0, -0.4, 1.0, {
      expr: 'shock', L: 'up', R: 'holdUp', propR: 'cap349',
      look: -0.5, headTilt: Math.cos(t * 5) * 8, blink: blinkAt(f, 30),
    }));
    list.push(mkActor('alingnena', C.alingnena, -2.3, 0, -1.4, 0.96, {
      expr: hit349 ? 'beam' : 'shock', R: 'holdUp', propR: 'cap349', L: 'up',
      look: 0.6, blink: blinkAt(f, 50),
    }));
  }

  else if (S.id === 'plant') {
    const ox = 40;
    list.push(mkActor('boss', C.boss, ox + Math.sin(t * 2.5) * 0.5, 0, -0.3, 1.02, {
      expr: 'shock', L: 'up', R: 'holdUp', propR: 'cap349',
      walk: (t * 1.4) % 1, headTilt: Math.sin(t * 6) * 9, blink: blinkAt(f, 12),
    }));
    list.push(mkActor('mangjun', C.mangjun, ox - 2.2, 0, -0.5, 0.95, {
      expr: 'beam', R: 'holdUp', propR: 'cap349', L: 'up', look: 0.6, blink: blinkAt(f, 33),
    }));
    list.push(mkActor('alingnena', C.alingnena, ox + 2.2, 0, -0.5, 0.95, {
      expr: 'beam', L: 'holdUp', propL: 'cap349', R: 'wave', look: -0.6, blink: blinkAt(f, 58),
    }));
  }

  else if (S.id === 'raffle') {
    const ox = 80;
    list.push(mkActor('anchor', C.anchor, ox + Math.sin(t * 2.0) * 0.35, 0, -0.3, 1.02, {
      expr: f > 1340 ? 'shock' : 'grin',
      R: 'holdUp', propR: 'ticket', L: 'point',
      headTilt: Math.sin(t * 4.5) * 8, blink: blinkAt(f, 5),
    }));
    list.push(mkActor('mangjun', C.mangjun, ox - 2.3, 0, -0.8, 0.96, {
      expr: 'beam', R: 'holdUp', propR: 'ticket', L: 'up', look: 0.6, blink: blinkAt(f, 28),
    }));
    list.push(mkActor('kumpare', C.kumpare, ox + 2.3, 0, -0.8, 0.96, {
      expr: 'laugh', L: 'holdUp', propL: 'ticket', R: 'wave', look: -0.6, blink: blinkAt(f, 52),
    }));
  }

  else if (S.id === 'panic' || S.id === 'finale') {
    const ox = 120;
    const isFin = S.id === 'finale';
    list.push(mkActor('boss', C.boss, ox + (isFin ? 1.8 : 0.0) + Math.sin(t * 3.0) * 0.2, 0, -0.3, 1.0, {
      expr: 'shock', L: 'up', R: 'holdUp', propR: 'cash',
      squash: Math.sin(t * 10) * 0.04, headTilt: Math.sin(t * 6) * 9, blink: blinkAt(f, 10),
    }));
    if (isFin) {
      list.push(mkActor('judge', C.judge, ox - 0.1, 0, -0.8, 1.04, {
        expr: 'stern', R: 'holdUp', propR: 'gavel', L: 'point',
        headTilt: Math.sin(t * 4) * 6, blink: blinkAt(f, 30),
      }));
    }
    list.push(mkActor('mangjun', C.mangjun, ox - 2.1, 0, -0.2, 1.0, {
      expr: isFin ? 'angry' : 'shock', R: 'holdUp', propR: 'cap349', L: 'point',
      look: 0.7, blink: blinkAt(f, 45),
    }));
    list.push(mkActor('alingnena', C.alingnena, ox + (isFin ? -3.4 : 2.2), 0, -0.8, 0.96, {
      expr: 'angry', R: 'holdUp', propR: 'cap349', L: 'up',
      look: isFin ? 0.6 : -0.7, blink: blinkAt(f, 65),
    }));
    list.push(mkActor('kumpare', C.kumpare, ox + 3.2, 0, -1.2, 0.94, {
      expr: 'angry', L: 'point', R: 'holdUp', propR: 'cap349',
      look: -0.7, blink: blinkAt(f, 20),
    }));
  }

  return list;
};
