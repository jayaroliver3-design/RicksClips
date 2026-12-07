// Word-by-word action timeline for "Frog in Milk" (Tagalog/Taglish)
// Timed to work/voice_tight.wav (84.79s, 30 fps, TOTAL = 2553 frames = 85.1s).
// 4 inked 3D sets: Set 0 (x=0 1800s Russian Village), Set 1 (x=40 2012 Moscow Lab),
// Set 2 (x=80 Microscopic Milk & Mini-Botika), Set 3 (x=120 Village Finale Frog King).

import * as T from './toon.js';

export const FPS = 30, TOTAL = 2553;

export const SHOTS = [
  { id: 'hook',       a: 0,    b: 204,  set: 0, light: 'sunny'  }, // 0.0-6.8s: Ivan drops live frog into milk pail
  { id: 'context',    a: 205,  b: 546,  set: 0, light: 'hot'    }, // 6.8-18.2s: 1800s Russia, no ref, 12 hrs sour milk
  { id: 'mockery',    a: 547,  b: 892,  set: 0, light: 'sunny'  }, // 18.2-29.7s: Neighbors mock Ivan ("milk tea na may palaka!")
  { id: 'escalation', a: 893,  b: 1382, set: 0, light: 'warm'   }, // 29.8-46.1s: Day 1 -> Day 2 flies -> Day 3 Ivan's milk still fresh!
  { id: 'mystery',    a: 1383, b: 1561, set: 1, light: 'lab'    }, // 46.1-52.0s: "Teka, paano?" Centuries of folklore
  { id: 'lab',        a: 1562, b: 1767, set: 1, light: 'lab'    }, // 52.1-58.9s: 2012 Moscow chemists test Rana temporaria skin
  { id: 'analogy',    a: 1768, b: 2277, set: 2, light: 'milk'   }, // 58.9-75.9s: 76 peptides + Mini-Botika zapping bacteria
  { id: 'finale',     a: 2278, b: 2552, set: 3, light: 'gold'   }, // 75.9-85.1s: Crowned Frog King + whole village queues up!
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const LIGHTS = {
  sunny: { az: 125, el: 50, sky: '#e2f0ff', ground: '#b59d78', hemi: 1.40, sun: '#fff8ea', sunI: 2.25, fog: '#e3effc', fogNear: 45, fogFar: 320, skyTop: '#3e8ee6', skyHor: '#d6ebfc', sat: 1.10, vig: 0.13 },
  hot:   { az: 108, el: 58, sky: '#fff0d6', ground: '#b89468', hemi: 1.38, sun: '#ffe8bd', sunI: 2.38, fog: '#f5e7d0', fogNear: 45, fogFar: 320, skyTop: '#4e8ed9', skyHor: '#f7dfc0', sat: 1.12, vig: 0.14 },
  warm:  { az: 112, el: 44, sky: '#ffebd4', ground: '#a68262', hemi: 1.34, sun: '#ffe3bc', sunI: 2.30, fog: '#f5e4d0', fogNear: 45, fogFar: 320, skyTop: '#5b8cd4', skyHor: '#f7d9b5', sat: 1.12, vig: 0.15 },
  lab:   { az: 140, el: 54, sky: '#e2f4ff', ground: '#8ea8c2', hemi: 1.44, sun: '#ffffff', sunI: 2.20, fog: '#e0f0fc', fogNear: 45, fogFar: 320, skyTop: '#2c7ac4', skyHor: '#d8effc', sat: 1.10, vig: 0.13 },
  milk:  { az: 132, el: 50, sky: '#eff9ff', ground: '#b5d6eb', hemi: 1.46, sun: '#ffffff', sunI: 2.25, fog: '#ebf7ff', fogNear: 45, fogFar: 320, skyTop: '#47a8e0', skyHor: '#e8f7ff', sat: 1.14, vig: 0.12 },
  gold:  { az: 104, el: 40, sky: '#ffe9c4', ground: '#9c7858', hemi: 1.38, sun: '#ffdfa8', sunI: 2.35, fog: '#f5e0c2', fogNear: 45, fogFar: 320, skyTop: '#5878c4', skyHor: '#f7d3a0', sat: 1.14, vig: 0.14 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// Brand-new cast (matching frog-in-milk_cast.js)
const C = {
  ivan:      { outfit: 'kosovorotka', top: '#f4ecdc', trim: '#c9332b', hat: 'ushanka', hatCol: '#785338', fur: '#d9ccb4', moustache: '#5a3d28' },
  boris:     { outfit: 'vest', top: '#2f6b47', shirt: '#e8c06e', hat: 'flatcap', hatCol: '#52463a' },
  olga:      { outfit: 'sarafan', top: '#c93b52', hat: 'kerchief', hatCol: '#e85d5d' },
  petr:      { outfit: 'suit', top: '#385678', shirt: '#e6dec8', tie: '#a84432', hat: 'hair', hair: '#4a3525' },
  drlebedev: { outfit: 'labcoat', inner: '#23808a', hat: 'hair', hair: '#b8b4ac', glasses: true, moustache: '#a8a49c' },
  anya:      { outfit: 'labcoat', inner: '#d99b26', hat: 'hair', hair: '#3b261d' },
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

// Continuous camera flight: new composition every <= 1.5s, fast 0.35s eased moves + drift + roll, always inside walls!
const BEATS = [
  // SET 0 (x=0): HOOK (0-204) — alternating scale & dramatic angles for rich composition changes
  { f: 0,    pos: [-0.3, 1.55, 4.2], look: [ 0.0, 1.35, -1.0], fov: 46, roll: -2.8 },
  { f: 38,   pos: [-4.6, 1.15, 4.8], look: [ 0.6, 1.85, -1.4], fov: 56, roll:  3.2 },
  { f: 80,   pos: [ 4.5, 2.75, 5.2], look: [-0.6, 1.15, -0.8], fov: 48, roll: -3.0 },
  { f: 122,  pos: [-1.2, 1.10, 3.8], look: [ 0.2, 1.75, -1.2], fov: 42, roll:  3.4 },
  { f: 164,  pos: [ 4.2, 2.55, 5.6], look: [-0.4, 1.35, -1.0], fov: 56, roll: -2.8 },

  // SET 0 (x=0): CONTEXT 1800s RUSSIA (205-546)
  { f: 206,  pos: [-4.4, 1.25, 5.4], look: [ 0.4, 1.95, -1.5], fov: 54, roll:  3.0 },
  { f: 250,  pos: [ 4.1, 2.65, 4.9], look: [-0.4, 1.25, -0.9], fov: 46, roll: -3.2 },
  { f: 296,  pos: [-3.8, 1.18, 4.6], look: [ 0.2, 1.80, -1.2], fov: 54, roll:  2.8 },
  { f: 344,  pos: [ 4.4, 2.45, 5.5], look: [ 0.2, 1.30, -1.0], fov: 50, roll: -3.0 },
  { f: 392,  pos: [-3.2, 1.22, 4.4], look: [-0.4, 1.72, -1.1], fov: 44, roll:  3.2 },
  { f: 442,  pos: [ 4.2, 2.55, 5.6], look: [ 0.0, 1.35, -1.0], fov: 54, roll: -2.8 },
  { f: 494,  pos: [-3.8, 1.45, 4.9], look: [ 0.2, 1.65, -1.0], fov: 48, roll:  2.8 },

  // SET 0 (x=0): MOCKERY (547-892)
  { f: 552,  pos: [ 0.2, 1.92, 6.0], look: [ 0.0, 1.35, -1.0], fov: 54, roll: -2.2 },
  { f: 604,  pos: [ 2.6, 1.72, 5.0], look: [ 0.6, 1.32, -0.8], fov: 48, roll:  2.8 },
  { f: 656,  pos: [-2.6, 1.72, 5.0], look: [-0.6, 1.32, -0.8], fov: 48, roll: -2.8 },
  { f: 710,  pos: [ 2.5, 1.98, 5.8], look: [ 0.2, 1.35, -1.0], fov: 52, roll:  2.6 },
  { f: 762,  pos: [-2.4, 1.70, 4.9], look: [-0.4, 1.32, -0.9], fov: 48, roll: -2.6 },
  { f: 816,  pos: [ 2.4, 1.72, 5.0], look: [ 0.5, 1.32, -0.9], fov: 48, roll:  2.8 },
  { f: 864,  pos: [-0.6, 1.95, 5.9], look: [ 0.0, 1.35, -1.0], fov: 54, roll: -2.2 },

  // SET 0 (x=0): DAY 1 -> DAY 2 -> DAY 3 ESCALATION (893-1382)
  { f: 898,  pos: [ 2.8, 2.00, 5.8], look: [ 0.6, 1.40, -1.2], fov: 52, roll:  2.4 },
  { f: 952,  pos: [-2.6, 1.78, 5.1], look: [-0.6, 1.30, -1.0], fov: 48, roll: -2.6 },
  { f: 1006, pos: [ 2.6, 2.08, 6.0], look: [ 0.3, 1.35, -1.1], fov: 54, roll:  2.4 },
  { f: 1060, pos: [-2.4, 1.75, 5.2], look: [-0.5, 1.28, -1.0], fov: 48, roll: -2.8 },
  { f: 1114, pos: [ 2.6, 1.80, 5.3], look: [ 0.6, 1.32, -1.0], fov: 50, roll:  2.6 },
  { f: 1168, pos: [-1.4, 1.92, 5.8], look: [ 0.2, 1.38, -1.1], fov: 52, roll: -2.4 },
  { f: 1222, pos: [ 1.2, 1.75, 5.0], look: [ 0.2, 1.40, -1.1], fov: 48, roll:  2.6 },
  { f: 1276, pos: [-2.5, 1.85, 5.5], look: [ 0.0, 1.36, -1.0], fov: 50, roll: -2.6 },
  { f: 1330, pos: [ 2.4, 2.05, 5.9], look: [ 0.0, 1.38, -1.0], fov: 54, roll:  2.4 },

  // SET 1 (x=40): MYSTERY & 2012 MOSCOW LAB (1383-1767)
  { f: 1386, pos: [37.4, 1.95, 5.9], look: [40.0, 1.42, -1.2], fov: 54, roll: -2.4 },
  { f: 1438, pos: [42.6, 1.78, 5.2], look: [40.0, 1.38, -1.2], fov: 50, roll:  2.6 },
  { f: 1492, pos: [38.2, 1.72, 5.0], look: [40.0, 1.38, -1.2], fov: 48, roll: -2.8 },
  { f: 1546, pos: [42.8, 2.08, 6.0], look: [40.0, 1.45, -1.4], fov: 54, roll:  2.4 },
  { f: 1600, pos: [37.6, 1.82, 5.4], look: [40.0, 1.40, -1.2], fov: 50, roll: -2.6 },
  { f: 1654, pos: [42.4, 1.78, 5.3], look: [40.0, 1.40, -1.2], fov: 50, roll:  2.8 },
  { f: 1708, pos: [38.4, 2.00, 5.8], look: [40.0, 1.42, -1.3], fov: 52, roll: -2.4 },

  // SET 2 (x=80): MICROSCOPIC MILK & 76 PEPTIDES MINI-BOTIKA (1768-2277)
  { f: 1772, pos: [77.2, 1.95, 6.0], look: [80.0, 1.42, -1.2], fov: 54, roll: -2.4 },
  { f: 1826, pos: [82.8, 1.78, 5.2], look: [80.0, 1.38, -1.2], fov: 50, roll:  2.6 },
  { f: 1880, pos: [78.0, 1.72, 5.0], look: [80.0, 1.38, -1.2], fov: 48, roll: -2.8 },
  { f: 1934, pos: [82.8, 2.08, 6.0], look: [80.0, 1.45, -1.4], fov: 54, roll:  2.4 },
  { f: 1988, pos: [77.6, 1.78, 5.2], look: [80.0, 1.38, -1.2], fov: 50, roll: -2.6 },
  { f: 2042, pos: [82.6, 1.84, 5.4], look: [80.0, 1.40, -1.3], fov: 50, roll:  2.6 },
  { f: 2096, pos: [78.0, 1.98, 5.8], look: [80.0, 1.45, -1.5], fov: 52, roll: -2.4 },
  { f: 2150, pos: [82.4, 1.76, 5.2], look: [80.0, 1.38, -1.2], fov: 48, roll:  2.8 },
  { f: 2204, pos: [77.8, 2.02, 5.9], look: [80.0, 1.42, -1.3], fov: 54, roll: -2.2 },

  // SET 3 (x=120): FINALE — CROWNED FROG KING & QUEUE (2278-2552)
  { f: 2282, pos: [117.4, 1.98, 6.1], look: [120.0, 1.42, -0.9], fov: 54, roll: -2.6 },
  { f: 2334, pos: [122.6, 1.80, 5.3], look: [120.0, 1.38, -0.8], fov: 50, roll:  2.8 },
  { f: 2386, pos: [118.4, 1.72, 5.1], look: [120.0, 1.36, -0.8], fov: 48, roll: -2.6 },
  { f: 2438, pos: [122.4, 1.94, 5.8], look: [120.0, 1.40, -0.9], fov: 52, roll:  2.6 },
  { f: 2490, pos: [118.8, 1.88, 5.6], look: [120.0, 1.40, -0.8], fov: 52, roll: -2.0 },
  { f: 2552, pos: [120.4, 2.10, 6.2], look: [120.0, 1.42, -0.9], fov: 54, roll:  1.6 },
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
  // subtle handheld drift + real impact shake on frog splash (f 15-35) & Day 3 reveal (f 1210-1240)
  const impact = (f >= 15 && f <= 35) || (f >= 1210 && f <= 1240) ? 0.08 : 0;
  pos = [
    pos[0] + Math.sin(t * 2.1) * 0.07 + Math.sin(t * 28) * impact,
    pos[1] + Math.cos(t * 1.7) * 0.045 + Math.cos(t * 31) * impact,
    pos[2] + Math.sin(t * 1.3) * 0.05,
  ];
  return { pos, look, fov, roll, flash: 0 };
};

export const dofAt = (f) => {
  const c = camAt(f);
  const dx = c.pos[0] - c.look[0], dy = c.pos[1] - c.look[1], dz = c.pos[2] - c.look[2];
  return { focus: Math.hypot(dx, dy, dz), cinf: 4.0, near: 0.75 };
};

export const worldAt = (f) => {
  const t = f / 30;
  const S = shotAt(f);
  let frogY = 1.38;
  if (f < 26) frogY = lerp(2.35, 1.32, smooth(f / 26)); // Hook Frame 0: frog dropping right into milk!
  else if (S.id === 'escalation' && f >= 1213) frogY = 1.44 + Math.abs(Math.sin(t * 4.2)) * 0.14;
  else frogY = 1.34 + Math.sin(t * 3.0) * 0.05;

  let daySign = 0;
  if (f >= 893 && f < 1044) daySign = 1;
  else if (f >= 1044 && f < 1165) daySign = 2;
  else if (f >= 1165) daySign = 3;

  const lidOn = f >= 893 && f < 1260;
  const lidOpenU = clamp((f - 1205) / 28);
  return {
    frogY,
    splash: f >= 14 && f <= 95,
    sour: (f >= 390 && f < 547) || f >= 893,
    flies: f >= 1044 && f <= 1382 ? 12 : (f >= 893 && f < 1044 ? 6 : 0),
    daySign,
    lidOn,
    lidY: 1.44 + lidOpenU * 0.85,
    lidOffX: lidOpenU * 0.65,
    lidTilt: lidOpenU * 0.7,
    freshGlow: (f >= 100 && f <= 204) || (f >= 1215 && f <= 1382),
    peptides: f >= 1820 && f <= 2277 ? 14 : 0,
    germs: f >= 1880 && f <= 2277 ? 10 : 0,
    zap: f >= 2090 && f <= 2277,
    finale: f >= 2278,
  };
};

// Always 3+ characters reacting on screen (Rule 21) + story action on exact words (Rule 24)
export const actorsAt = (f) => {
  const S = shotAt(f);
  const t = f / 30;
  const sway = Math.sin(t * 2.8) * 5;
  const hop = Math.abs(Math.sin(t * 4.5)) * 0.06;

  if (S.set === 0) {
    const mocking = S.id === 'mockery';
    const borisTalk = f >= 720 && f <= 775;
    const petrTalk = f >= 795 && f <= 855;
    const day3Reveal = f >= 1213;
    const ivanExpr = day3Reveal ? 'beam' : (mocking ? 'smirk' : (S.id === 'hook' ? 'grin' : 'neutral'));
    const crowdExpr = day3Reveal ? 'shock' : (mocking ? 'laugh' : (S.id === 'context' && f > 390 ? 'wince' : 'shock'));

    return [
      mkActor('ivan', C.ivan, -1.42, 0, -0.35, 0.96, {
        expr: ivanExpr,
        L: S.id === 'hook' && f < 30 ? 'up' : 'hold', propL: 'milkjug',
        R: day3Reveal ? 'holdUp' : (S.id === 'hook' ? 'point' : 'hip'), propR: S.id === 'hook' && f < 18 ? 'frog' : undefined,
        headTilt: sway, blink: blinkAt(f, 0), squash: S.id === 'hook' && f >= 15 && f <= 30 ? 0.08 : 0,
      }),
      mkActor('boris', C.boris, 1.48, hop * (mocking ? 1.5 : 0.4), -0.30, 0.96, {
        expr: crowdExpr,
        L: 'hip', R: mocking ? 'point' : 'up',
        talk: talkAt(f, borisTalk), headTilt: -sway * 1.1, blink: blinkAt(f, 22),
      }, { flip: true }),
      mkActor('olga', C.olga, -2.55, hop * 0.6, -1.25, 0.94, {
        expr: day3Reveal ? 'shock' : (mocking ? 'laugh' : 'wince'),
        L: 'holdUp', propL: 'milkjug', R: day3Reveal ? 'up' : 'point',
        headTilt: sway * 0.8, blink: blinkAt(f, 41),
      }),
      mkActor('petr', C.petr, 2.55, hop * 0.5, -1.25, 0.94, {
        expr: day3Reveal ? 'shock' : (mocking ? 'laugh' : 'smirk'),
        L: mocking ? 'point' : 'hip', R: 'hold', propR: 'milkjug',
        talk: talkAt(f, petrTalk), headTilt: -sway * 0.9, blink: blinkAt(f, 55),
      }, { flip: true }),
    ];
  }

  if (S.set === 1) {
    const discovered = f >= 1650;
    return [
      mkActor('drlebedev', C.drlebedev, 38.7, hop * 0.4, -0.35, 0.96, {
        expr: discovered ? 'beam' : 'grin',
        R: 'holdUp', propR: 'testtube', L: 'point',
        talk: talkAt(f, f >= 1562 && f <= 1740), headTilt: sway, blink: blinkAt(f, 8),
      }),
      mkActor('anya', C.anya, 41.35, hop * 0.6, -0.35, 0.95, {
        expr: discovered ? 'beam' : 'shock',
        L: 'holdUp', propL: 'clipboard', R: 'point',
        headTilt: -sway, blink: blinkAt(f, 34),
      }, { flip: true }),
      mkActor('ivan_lab', C.ivan, 37.3, 0, -1.65, 0.92, {
        expr: 'shock',
        L: 'hold', propL: 'milkjug', R: 'up',
        headTilt: sway * 0.7, blink: blinkAt(f, 51),
      }),
    ];
  }

  if (S.set === 2) {
    const botikaBeat = f >= 2080;
    return [
      mkActor('drlebedev2', C.drlebedev, 78.5, hop * 0.5, -0.45, 0.95, {
        expr: 'beam',
        R: 'holdUp', propR: 'testtube', L: 'point',
        headTilt: sway, blink: blinkAt(f, 12),
      }),
      mkActor('anya2', C.anya, 81.55, hop * 0.6, -0.45, 0.95, {
        expr: botikaBeat ? 'beam' : 'grin',
        L: 'holdUp', propL: 'clipboard', R: 'up',
        headTilt: -sway, blink: blinkAt(f, 29),
      }, { flip: true }),
      mkActor('ivan2', C.ivan, 80.0, hop * 0.8, 0.25, 0.92, {
        expr: 'beam',
        L: 'holdUp', propL: 'frog', R: 'holdUp', propR: 'milkjug',
        headTilt: sway * 1.1, blink: blinkAt(f, 47),
      }),
    ];
  }

  // SET 3 (x=120): FINALE — Ivan proud, whole village lining up for frogs!
  return [
    mkActor('ivan3', C.ivan, 118.65, hop * 0.6, -0.35, 0.96, {
      expr: 'beam',
      R: 'point', L: 'holdUp', propL: 'milkjug',
      headTilt: sway, blink: blinkAt(f, 5),
    }),
    mkActor('boris3', C.boris, 121.35, hop * 1.1, -0.30, 0.95, {
      expr: 'shock',
      L: 'holdUp', propL: 'milkjug', R: 'up',
      headTilt: -sway, blink: blinkAt(f, 19),
    }, { flip: true }),
    mkActor('olga3', C.olga, 122.45, hop * 1.0, -1.25, 0.92, {
      expr: 'beam',
      L: 'holdUp', propL: 'milkjug', R: 'point',
      headTilt: sway, blink: blinkAt(f, 38),
    }, { flip: true }),
    mkActor('petr3', C.petr, 117.45, hop * 0.9, -1.25, 0.92, {
      expr: 'shock',
      R: 'holdUp', propR: 'milkjug', L: 'up',
      headTilt: -sway * 0.8, blink: blinkAt(f, 61),
    }),
  ];
};

export const fxAt = () => [];
