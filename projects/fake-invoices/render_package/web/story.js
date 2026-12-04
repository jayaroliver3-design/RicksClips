// Word-by-word action timeline for "The $10 Stamp That Stole $122M From Google"
// Timed to voice_tight.wav (86.91 s, 30 fps, TOTAL = 2616 frames including 0.3 s tail).
// 5 inked 3D sets along X: Set 0 (x=0 Lithuania), Set 1 (x=40 Latvia), Set 2 (x=80 Tech HQ),
// Set 3 (x=120 Fancy Restaurant), Set 4 (x=160 Bank & FBI Finale).

import * as T from './toon.js';

export const FPS = 30, TOTAL = 2616;

export const SHOTS = [
  { id: 'hook',       a: 0,    b: 225,  set: 0, light: 'bright' },   // 0.0-7.5s: Fake bills -> $122M
  { id: 'context',    a: 226,  b: 588,  set: 0, light: 'bright' },   // 7.5-19.6s: 2013 Lithuania, printer + stamp
  { id: 'mockery',    a: 589,  b: 860,  set: 0, light: 'warm'   },   // 19.6-28.7s: Friends laugh & mock
  { id: 'latvia',     a: 861,  b: 1095, set: 1, light: 'mint'   },   // 28.7-36.5s: Shell company Quanta Computer
  { id: 'google',     a: 1096, b: 1290, set: 2, light: 'tech'   },   // 36.5-43.0s: Week 1 -> $23M Google
  { id: 'facebook',   a: 1291, b: 1428, set: 2, light: 'tech'   },   // 43.0-47.6s: Month 6 -> $99M Facebook
  { id: 'wait',       a: 1429, b: 1612, set: 2, light: 'cool'   },   // 47.6-53.7s: Wait... how did they fall for a PDF?
  { id: 'restaurant', a: 1613, b: 2030, set: 3, light: 'gold'   },   // 53.7-67.7s: Fancy lobster restaurant analogy
  { id: 'bank',       a: 2031, b: 2240, set: 4, light: 'bright' },   // 67.7-74.7s: Bank asks questions -> 6 countries
  { id: 'raid',       a: 2241, b: 2448, set: 4, light: 'raid'   },   // 74.7-81.6s: FBI kicks down door -> NY -> 5 years
  { id: 'finale',     a: 2449, b: 2615, set: 4, light: 'gold'   },   // 81.6-87.2s: Giant $10 stamp callback spectacle
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------- lighting presets (bright ~0.64, neutral white character faces, Rule G34) ----------
export const LIGHTS = {
  bright: { az: 130, el: 48, sky: '#dcebff', ground: '#b09a7e', hemi: 1.35, sun: '#fff8ec', sunI: 2.2, fog: '#e3effc', fogNear: 45, fogFar: 320, skyTop: '#4e93e6', skyHor: '#d6e9fc', sat: 1.08, vig: 0.14 },
  warm:   { az: 115, el: 42, sky: '#ffebd4', ground: '#9c7c60', hemi: 1.30, sun: '#ffe3bc', sunI: 2.3, fog: '#f5e4d0', fogNear: 45, fogFar: 320, skyTop: '#5b8cd4', skyHor: '#f7d9b5', sat: 1.10, vig: 0.16 },
  mint:   { az: 145, el: 50, sky: '#dff7f0', ground: '#8ea89e', hemi: 1.35, sun: '#fffaf0', sunI: 2.15, fog: '#dcf2eb', fogNear: 45, fogFar: 320, skyTop: '#4da3a8', skyHor: '#d4f2ea', sat: 1.07, vig: 0.14 },
  tech:   { az: 125, el: 52, sky: '#e2f0ff', ground: '#8e9eb8', hemi: 1.40, sun: '#ffffff', sunI: 2.25, fog: '#e3eefc', fogNear: 45, fogFar: 320, skyTop: '#3e82e0', skyHor: '#d8e8fc', sat: 1.12, vig: 0.12 },
  cool:   { az: 155, el: 45, sky: '#cfe0ff', ground: '#7884a6', hemi: 1.28, sun: '#e8f0ff', sunI: 2.0, fog: '#d3e0f7', fogNear: 45, fogFar: 320, skyTop: '#3b5fa8', skyHor: '#bfd3f5', sat: 1.05, vig: 0.18 },
  gold:   { az: 105, el: 40, sky: '#ffe7c2', ground: '#8c6452', hemi: 1.30, sun: '#ffdfa8', sunI: 2.35, fog: '#f2dcc0', fogNear: 45, fogFar: 320, skyTop: '#6b68b8', skyHor: '#f5cfa0', sat: 1.12, vig: 0.18 },
  raid:   { az: 140, el: 44, sky: '#d4e2ff', ground: '#7c7890', hemi: 1.28, sun: '#f2f6ff', sunI: 2.2, fog: '#d4def2', fogNear: 45, fogFar: 320, skyTop: '#2e4a8a', skyHor: '#b8c8e8', sat: 1.12, vig: 0.20 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cast definitions (matching fake-invoices_cast.js) ----------
const C = {
  evaldas:     { outfit: 'ziphoodie', top: '#2c5f6e', hat: 'hair', hair: '#3a2820', goatee: '#3a2820' },
  waiter:      { outfit: 'waiter', hat: 'hair', hair: '#3a2820', moustache: '#3a2820' },
  tomas:       { outfit: 'ziphoodie', top: '#c45a3b', hat: 'beanie', hatCol: '#e09f3e' },
  lukas:       { outfit: 'tee', top: '#5a7d4c', hat: 'cap', hatCol: '#345995' },
  maya:        { outfit: 'lanyard', top: '#3ca374', badge: '#e04f3e', hairStyle: 'bun', hair: '#2b211c' },
  derek:       { outfit: 'lanyard', top: '#3b6fd4', badge: '#1b3f8b', hat: 'spiky', hair: '#5c3e2a' },
  billionaire: { outfit: 'tux', top: '#1f222d', bow: '#e5be48', hat: 'bowler', hatCol: '#2b242c', moustache: '#d8d4cc' },
  billionaire2:{ outfit: 'tux', top: '#2b2236', bow: '#d94c4c', hat: 'fedora', hatCol: '#3c3242', moustache: '#b8b2a8' },
  helena:      { outfit: 'suit', top: '#7c2d43', shirt: '#f7f3eb', tie: '#d9a441', hairStyle: 'bun', hat: 'hair', hair: '#6b3828' },
  fbi:         { outfit: 'fbi', hat: 'fbicap' },
  fbi2:        { outfit: 'fbi', hat: 'fbicap', moustache: '#3a2a20' },
};

// Helper to draw a RicksClips character centered on the 600x1000 card canvas (soles at y=975)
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

// Helper for blinking & talking cycles
const blinkAt = (f, off = 0) => ((f + off) % 78) > 74 ? 1 : 0;
const talkAt = (f, on) => on ? (Math.sin(f * 0.85) > 0 ? 0.8 : 0.3) : 0;

// ---------- camera choreography (new composition every <= 1.9 s, always inside set walls, Rule 51) ----------
// Each shot has 3-8 distinct beats: fast 10f eased glide into each beat, then continuous drift + roll.
const BEATS = [
  // SET 0 (x=0): HOOK (0-225) — starts mid-action!
  { f: 0,    pos: [ 0.6, 1.55,  3.2], look: [ 0.0, 1.25, -0.5], fov: 46, roll: -2.4 }, // Evaldas slamming stamp + printer + flying invoices
  { f: 38,   pos: [-3.2, 2.05,  4.6], look: [ 0.0, 1.30, -0.8], fov: 50, roll:  2.6 }, // pull-back reveal w/ flying invoices & sign
  { f: 78,   pos: [ 3.0, 1.70,  3.6], look: [-0.2, 1.28, -0.6], fov: 42, roll: -2.6 }, // orbit right on "Google and Facebook"
  { f: 118,  pos: [-0.8, 1.50,  3.0], look: [ 0.0, 1.28, -0.5], fov: 40, roll:  2.8 }, // "$122 million" cash burst + Evaldas beaming
  { f: 158,  pos: [ 3.4, 2.25,  4.9], look: [ 0.0, 1.35, -1.0], fov: 52, roll: -2.2 }, // wide cash celebration
  { f: 198,  pos: [-2.8, 1.60,  3.4], look: [ 0.2, 1.28, -0.6], fov: 42, roll:  2.4 }, // swing left before "You see"

  // SET 0 (x=0): CONTEXT (226-588) — "You see, in 2013..."
  { f: 238,  pos: [ 2.6, 1.90,  4.4], look: [ 0.0, 1.35, -1.0], fov: 48, roll: -2.2 }, // reveal "ZERO CODING SKILLS" sign + Evaldas
  { f: 280,  pos: [-2.4, 1.55,  3.3], look: [ 0.1, 1.25, -0.5], fov: 40, roll:  2.6 }, // medium Evaldas shrugging
  { f: 326,  pos: [ 2.8, 2.25,  4.9], look: [ 0.2, 1.35, -0.8], fov: 52, roll: -2.2 }, // high diagonal wide across room
  { f: 374,  pos: [-1.8, 1.50,  3.2], look: [ 0.0, 1.25, -0.5], fov: 40, roll:  2.6 }, // "no virus, no firewall hack"
  { f: 424,  pos: [ 2.4, 1.75,  4.0], look: [ 0.3, 1.25, -0.6], fov: 46, roll: -2.4 }, // swing to printer + stamp
  { f: 476,  pos: [-2.2, 1.60,  3.4], look: [ 0.1, 1.22, -0.5], fov: 42, roll:  2.4 }, // printer spitting PDF
  { f: 528,  pos: [ 1.0, 1.48,  3.0], look: [ 0.1, 1.22, -0.5], fov: 40, roll: -2.2 }, // tight on stamp + Evaldas smirk

  // SET 0 (x=0): MOCKERY (589-860) — 3 characters! Tomas & Lukas laughing
  { f: 590,  pos: [-0.2, 1.85,  5.0], look: [ 0.0, 1.25, -0.4], fov: 52, roll:  2.2 }, // wide 3-shot: friends walk in laughing
  { f: 638,  pos: [-2.8, 1.55,  3.3], look: [-1.4, 1.25, -0.2], fov: 40, roll: -2.6 }, // Tomas mocking "Bro, Google builds..."
  { f: 688,  pos: [ 2.8, 1.58,  3.4], look: [ 1.4, 1.25, -0.2], fov: 40, roll:  2.6 }, // whip to Lukas laughing
  { f: 740,  pos: [-0.4, 1.52,  3.2], look: [ 0.0, 1.25, -0.5], fov: 40, roll: -2.4 }, // Evaldas unfazed, smirking
  { f: 796,  pos: [ 2.8, 2.05,  5.1], look: [ 0.0, 1.28, -0.4], fov: 52, roll:  2.2 }, // pull-back 3-shot before Latvia transition

  // SET 1 (x=40): LATVIA SHELL COMPANY (861-1095)
  { f: 862,  pos: [37.0, 1.85,  4.9], look: [40.0, 1.40, -1.0], fov: 52, roll: -2.4 }, // enter Latvia office + Quanta sign
  { f: 912,  pos: [43.0, 1.65,  3.7], look: [40.0, 1.28, -0.6], fov: 42, roll:  2.6 }, // orbit right as Evaldas stamps docs
  { f: 964,  pos: [39.0, 1.55,  3.3], look: [40.0, 1.32, -0.6], fov: 40, roll: -2.4 }, // push-in on Evaldas + stamp
  { f: 1018, pos: [43.2, 2.15,  5.1], look: [40.0, 1.50, -1.2], fov: 52, roll:  2.4 }, // wide reveal of "QUANTA COMPUTER" sign + spinning fan

  // SET 2 (x=80): GOOGLE $23M & FACEBOOK $99M (1096-1428)
  { f: 1096, pos: [76.0, 1.70,  4.2], look: [77.8, 1.25, -0.8], fov: 46, roll: -2.2 }, // Google Finance desk (Maya)
  { f: 1144, pos: [79.4, 1.52,  3.2], look: [77.8, 1.25, -0.8], fov: 40, roll:  2.6 }, // Maya + $23M wire monitor
  { f: 1194, pos: [76.0, 2.05,  5.2], look: [79.4, 1.35, -0.8], fov: 52, roll: -2.6 }, // DING! $23M cash explosion!
  { f: 1248, pos: [83.6, 1.70,  4.2], look: [82.0, 1.25, -0.8], fov: 46, roll:  2.4 }, // sweep right to Facebook desk (Derek)
  { f: 1300, pos: [80.4, 1.52,  3.2], look: [82.2, 1.25, -0.8], fov: 40, roll: -2.6 }, // Derek clicking "$99,000,000"
  { f: 1354, pos: [84.0, 2.10,  5.2], look: [80.4, 1.35, -0.6], fov: 52, roll:  2.6 }, // DING! $99M cash storm + Evaldas celebrating

  // SET 2 (x=80): "WAIT..." BEAT (1429-1612)
  { f: 1430, pos: [79.4, 1.52,  3.2], look: [78.0, 1.25, -0.5], fov: 40, roll: -2.8 }, // Maya shocked
  { f: 1480, pos: [80.6, 1.52,  3.2], look: [82.0, 1.25, -0.5], fov: 40, roll:  2.8 }, // whip to Derek shocked
  { f: 1536, pos: [76.8, 2.20,  5.4], look: [80.0, 1.35, -0.8], fov: 52, roll: -2.2 }, // wide pull-back: 4 characters + flying PDFs

  // SET 3 (x=120): FANCY LOBSTER RESTAURANT ANALOGY (1613-2030)
  { f: 1614, pos: [116.8, 1.95, 5.2], look: [120.0, 1.35, -1.0], fov: 52, roll:  2.2 }, // wide reveal: "LE BILLIONAIRE" + lobster tables
  { f: 1666, pos: [122.8, 1.68, 4.0], look: [119.8, 1.30, -1.0], fov: 44, roll: -2.6 }, // orbit right: billionaires feasting
  { f: 1720, pos: [117.8, 1.58, 3.6], look: [120.0, 1.25, -0.6], fov: 42, roll:  2.4 }, // Evaldas sneaks in wearing fake waiter apron
  { f: 1776, pos: [123.0, 1.88, 4.8], look: [120.0, 1.30, -0.8], fov: 50, roll: -2.4 }, // drops giant $$$ bill on lobster table
  { f: 1832, pos: [117.4, 1.62, 4.0], look: [120.4, 1.28, -0.6], fov: 44, roll:  2.6 }, // grabs cash stacks & grins slyly
  { f: 1890, pos: [123.4, 2.05, 5.1], look: [120.6, 1.32, -0.8], fov: 52, roll: -2.2 }, // walks out the back while billionaires smile
  { f: 1952, pos: [118.2, 1.78, 4.4], look: [120.0, 1.35, -1.0], fov: 46, roll:  2.4 }, // "Nobody checks the waiter when the logo matches"

  // SET 4 (x=160): EUROPEAN BANK & 6 COUNTRIES (2031-2240)
  { f: 2032, pos: [157.0, 1.85, 4.8], look: [160.0, 1.35, -1.2], fov: 50, roll: -2.2 }, // Helena (Bank Compliance) pointing sternly
  { f: 2082, pos: [162.8, 1.62, 3.8], look: [159.8, 1.30, -1.0], fov: 42, roll:  2.6 }, // Evaldas stamps fake contract calmly
  { f: 2134, pos: [157.6, 2.18, 5.2], look: [160.0, 1.70, -2.0], fov: 52, roll: -2.4 }, // 6-country wire map + characters + bouncing cash
  { f: 2186, pos: [163.0, 1.85, 4.5], look: [160.0, 1.35, -1.2], fov: 46, roll:  2.2 }, // cash flying across bank counter

  // SET 4 (x=160): FBI RAID (2241-2448)
  { f: 2242, pos: [157.4, 1.80, 4.8], look: [161.4, 1.35, -1.2], fov: 50, roll: -2.8 }, // heavy oak door KICKS OPEN!
  { f: 2290, pos: [162.8, 1.62, 4.0], look: [160.2, 1.28, -0.9], fov: 44, roll:  2.8 }, // FBI agents charge in, beacons flashing!
  { f: 2340, pos: [158.0, 1.58, 3.8], look: [159.6, 1.28, -0.8], fov: 44, roll: -2.6 }, // Evaldas shocked, hands up + FBI!
  { f: 2392, pos: [163.2, 1.98, 5.1], look: [160.0, 1.32, -1.0], fov: 52, roll:  2.4 }, // "hands him five years in prison"

  // SET 4 (x=160): FINALE SPECTACLE (2449-2615)
  { f: 2450, pos: [156.8, 2.05, 5.4], look: [160.0, 1.45, -1.0], fov: 52, roll: -2.6 }, // wide spectacle: whole cast + giant stamp hovering
  { f: 2504, pos: [162.8, 1.82, 4.4], look: [160.0, 1.38, -1.0], fov: 46, roll:  2.8 }, // giant 3D red rubber stamp SLAMS DOWN!
  { f: 2558, pos: [158.8, 1.72, 4.3], look: [160.0, 1.32, -0.8], fov: 46, roll: -2.0 }, // reaction faces + "5 YEARS PRISON" + cash storm
  { f: 2615, pos: [160.6, 2.00, 5.2], look: [160.0, 1.38, -1.0], fov: 52, roll:  1.8 }, // pull-back hold to final frame
];

export const camAt = (f) => {
  const S = shotAt(f);
  // Find active beat segment within current shot's set (avoiding flying through walls between sets!)
  let i = 0;
  while (i < BEATS.length - 1 && BEATS[i + 1].f <= f) i++;
  const a = BEATS[i], b = BEATS[Math.min(i + 1, BEATS.length - 1)];
  const sameSet = Math.abs(a.pos[0] - b.pos[0]) < 15;
  let pos, look, fov, roll;
  if (!sameSet || a === b) {
    // Continuous drift inside current beat
    const dt = (f - a.f) / 30;
    pos = [a.pos[0] + Math.sin(dt * 1.4) * 0.35, a.pos[1] + Math.cos(dt * 1.1) * 0.14, a.pos[2] - dt * 0.12];
    look = [a.look[0] + Math.sin(dt * 1.2) * 0.12, a.look[1], a.look[2]];
    fov = a.fov;
    roll = a.roll + Math.sin(dt * 1.8) * 1.2;
  } else {
    const span = Math.max(1, b.f - a.f);
    const u = clamp((f - a.f) / span);
    // Fast eased move in the first 22% of the beat (~0.35s), then continuous drift (Rule F28)
    const fast = smooth(clamp(u / 0.22)) * 0.78 + u * 0.22;
    pos = lerp3(a.pos, b.pos, fast);
    look = lerp3(a.look, b.look, fast);
    fov = lerp(a.fov, b.fov, fast);
    roll = lerp(a.roll, b.roll, fast);
  }
  // Subtle handheld life + impact shake on FBI door kick (f=2245..2265) & finale stamp slam (f=2525..2545)
  const t = f / 30;
  let shake = 0;
  if ((f >= 2245 && f <= 2266) || (f >= 2525 && f <= 2545) || (f >= 1192 && f <= 1205) || (f >= 1352 && f <= 1365)) {
    shake = 0.16;
  }
  pos[0] += Math.sin(t * 2.7) * 0.06 + Math.sin(f * 2.9) * shake;
  pos[1] += Math.cos(t * 2.1) * 0.05 + Math.cos(f * 3.4) * shake;
  roll += Math.sin(t * 1.9) * 0.8;
  return { pos, look, fov, roll, flash: (f === 2246 || f === 2528) ? 0.22 : 0 };
};

export const dofAt = (f) => ({ focus: 4.0, cinf: 1.4, near: 0.35 });

export const worldAt = (f) => {
  const S = shotAt(f);
  const ox = S.set * 40;
  const t = f / 30;
  let papers = 0, cash = 0, dust = 0, stampSlam = 0, doorOpen = 0, fbiFlash = false, finale = false, finaleSlam = 0;

  if (S.id === 'hook') {
    stampSlam = (t * 2.2) % 1;
    papers = 14;
    cash = f > 110 ? 22 : 6;
  } else if (S.id === 'context') {
    stampSlam = f > 515 ? ((t * 2.8) % 1) : 0;
    papers = 8;
  } else if (S.id === 'mockery') {
    papers = 6;
    stampSlam = (t * 1.5) % 1;
  } else if (S.id === 'latvia') {
    papers = 12;
    cash = 8;
  } else if (S.id === 'google') {
    papers = 14;
    cash = f > 1190 ? 22 : 6;
  } else if (S.id === 'facebook') {
    papers = 16;
    cash = f > 1350 ? 24 : 12;
  } else if (S.id === 'wait') {
    papers = 16;
    cash = 10;
  } else if (S.id === 'restaurant') {
    cash = f > 1840 ? 18 : 6;
    dust = 10; // warm steam puffs rising from lobster platters
  } else if (S.id === 'bank') {
    papers = 12;
    cash = 20;
  } else if (S.id === 'raid') {
    doorOpen = smooth(clamp((f - 2244) / 14));
    fbiFlash = true;
    dust = f < 2340 ? 16 : 6;
    papers = 16;
  } else if (S.id === 'finale') {
    finale = true;
    fbiFlash = true;
    finaleSlam = smooth(clamp((f - 2505) / 22));
    papers = 18;
    cash = 24;
    dust = f > 2522 ? 14 : 4;
  }
  return { fxOriginX: ox, papers, cash, dust, stampSlam, doorOpen, fbiFlash, finale, finaleSlam };
};

export const fxAt = () => [];

// ---------- actors per frame (Story Action A + Face B + Body C + Reactors D) ----------
export const actorsAt = (f) => {
  const S = shotAt(f);
  const t = f / 30;
  const list = [];

  if (S.id === 'hook') {
    // Evaldas slamming stamp & celebrating $122M, plus Tomas & Lukas peeking in amazed
    const slamming = Math.sin(t * 7) > 0;
    list.push(mkActor('evaldas', C.evaldas,
      Math.sin(t * 2.2) * 0.25, 0, -0.35, 1.0,
      {
        expr: f > 110 ? 'beam' : (f % 36 < 18 ? 'smirk' : 'grin'),
        R: slamming ? 'holdUp' : 'hold', propR: 'stamp',
        L: f > 110 ? 'up' : 'hold', propL: f > 110 ? 'cash' : 'invoice',
        look: Math.sin(t * 2.5) * 0.6,
        headTilt: Math.sin(t * 4) * 8,
        blink: blinkAt(f, 0),
        squash: slamming ? 0.06 : -0.03,
      }
    ));
    // background friends reacting in awe on $122M
    list.push(mkActor('tomas', C.tomas, -2.1 + Math.sin(t * 1.8) * 0.2, 0, -2.5, 0.95, {
      expr: f > 110 ? 'shock' : 'think', L: f > 110 ? 'up' : 'chin', R: 'point',
      look: 0.7, blink: blinkAt(f, 25),
    }));
    list.push(mkActor('lukas', C.lukas, 2.2 + Math.cos(t * 1.7) * 0.2, 0, -2.4, 0.95, {
      expr: f > 110 ? 'shock' : 'smile', L: 'wave', R: f > 110 ? 'up' : 'hip',
      look: -0.7, blink: blinkAt(f, 50),
    }));
  }

  else if (S.id === 'context') {
    const walkPh = (t * 0.9) % 1;
    const ex = Math.sin(t * 1.4) * 0.7;
    list.push(mkActor('evaldas', C.evaldas, ex, 0, -0.3, 1.0, {
      expr: f < 430 ? 'smile' : (f < 515 ? 'sly' : 'grin'),
      L: f > 515 ? 'holdUp' : 'hip', propL: f > 515 ? 'invoice' : null,
      R: f > 515 ? 'holdUp' : 'wave', propR: f > 515 ? 'stamp' : null,
      walk: walkPh, look: Math.sin(t * 2.2) * 0.7, headTilt: Math.sin(t * 3) * 7,
      blink: blinkAt(f, 10),
    }));
    // Maya & Derek visible as small background tech workers checking screens
    list.push(mkActor('tomas', C.tomas, -2.4, 0, -2.4, 0.92, {
      expr: 'bored', L: 'cross', R: 'chin', look: 0.6, blink: blinkAt(f, 35),
    }));
  }

  else if (S.id === 'mockery') {
    // 3 characters active: Tomas & Lukas mocking loudly with mouth flaps!
    const tomasTalk = f >= 639 && f <= 745;
    const lukasTalk = f >= 774 && f <= 852;
    list.push(mkActor('evaldas', C.evaldas, 0.0, 0, -0.5, 1.0, {
      expr: f > 760 ? 'smugsmile' : 'sly',
      L: 'cross', R: 'holdUp', propR: 'stamp',
      look: tomasTalk ? -0.8 : 0.8, headTilt: Math.sin(t * 3.2) * 6,
      blink: blinkAt(f, 12),
    }));
    list.push(mkActor('tomas', C.tomas, -1.55 + Math.sin(t * 2.6) * 0.18, 0, -0.1, 1.0, {
      expr: tomasTalk ? 'laugh' : 'grin',
      R: 'point', L: 'hip',
      talk: talkAt(f, tomasTalk),
      headTilt: Math.sin(t * 6) * 10,
      squash: tomasTalk ? Math.sin(t * 14) * 0.05 : 0,
      look: 0.7, blink: blinkAt(f, 30),
    }));
    list.push(mkActor('lukas', C.lukas, 1.6 + Math.cos(t * 2.4) * 0.18, 0, -0.1, 1.0, {
      expr: lukasTalk ? 'laugh' : 'smirk',
      L: 'point', R: 'wave',
      talk: talkAt(f, lukasTalk),
      headTilt: Math.cos(t * 5.5) * 9,
      squash: lukasTalk ? Math.sin(t * 14) * 0.05 : 0,
      look: -0.7, blink: blinkAt(f, 52),
    }));
  }

  else if (S.id === 'latvia') {
    const ox = 40;
    const walkX = lerp(-2.2, 0.2, smooth(clamp((f - 861) / 80)));
    list.push(mkActor('evaldas', C.evaldas, ox + walkX, 0, -0.4, 1.0, {
      expr: f > 1020 ? 'beam' : 'smugsmile',
      R: 'holdUp', propR: 'stamp', L: 'holdUp', propL: 'invoice',
      walk: f < 945 ? (t * 1.6) % 1 : 0,
      look: Math.sin(t * 2.5) * 0.6, headTilt: Math.sin(t * 3.4) * 7,
      blink: blinkAt(f, 8),
    }));
    list.push(mkActor('tomas', C.tomas, ox - 2.3, 0, -2.2, 0.94, {
      expr: 'shock', L: 'up', R: 'point', look: 0.8, blink: blinkAt(f, 31),
    }));
    list.push(mkActor('lukas', C.lukas, ox + 2.3, 0, -2.2, 0.94, {
      expr: 'nervous', L: 'chin', R: 'hold', propR: 'invoice', look: -0.8, blink: blinkAt(f, 61),
    }));
  }

  else if (S.id === 'google' || S.id === 'facebook' || S.id === 'wait') {
    const ox = 80;
    const isWait = S.id === 'wait';
    const isDingG = f >= 1190;
    const isDingF = f >= 1350;
    // Maya (Google Finance)
    list.push(mkActor('maya', C.maya, ox - 2.3 + Math.sin(t * 1.7) * 0.15, 0, -0.4, 1.0, {
      expr: isWait ? 'shock' : (isDingG ? 'smile' : 'think'),
      L: isWait ? 'up' : 'chin', R: 'holdUp', propR: isDingG ? 'cash' : 'invoice',
      look: isWait ? 0.5 : -0.3, headTilt: Math.sin(t * 3.5) * 7,
      blink: blinkAt(f, 15),
    }));
    // Derek (Facebook Finance)
    list.push(mkActor('derek', C.derek, ox + 2.3 + Math.cos(t * 1.8) * 0.15, 0, -0.4, 1.0, {
      expr: isWait ? 'shock' : (isDingF ? 'grin' : 'neutral'),
      R: isWait ? 'up' : 'holdUp', propR: isDingF ? 'cash' : 'invoice',
      L: isWait ? 'up' : 'thumb',
      look: isWait ? -0.5 : 0.3, headTilt: Math.cos(t * 3.8) * 8,
      blink: blinkAt(f, 40),
    }));
    // Evaldas sneaking / celebrating in center!
    list.push(mkActor('evaldas', C.evaldas, ox + Math.sin(t * 2.0) * 0.85, 0, 0.5, 0.96, {
      expr: isWait ? 'sly' : 'beam',
      L: 'holdUp', propL: 'cash', R: 'holdUp', propR: 'stamp',
      walk: (t * 1.3) % 1,
      headTilt: Math.sin(t * 4.5) * 9,
      blink: blinkAt(f, 5),
    }));
    // Extra coworker reacting in back
    list.push(mkActor('lukas', C.lukas, ox + 0.1, 0, -3.2, 0.9, {
      expr: isWait ? 'shock' : 'bored', L: 'wave', R: 'hip', look: Math.sin(t * 2) * 0.6, blink: blinkAt(f, 65),
    }));
  }

  else if (S.id === 'restaurant') {
    const ox = 120;
    // Analogy: 2 billionaires at lobster table + Evaldas in Fake Waiter disguise!
    const sneak = clamp((f - 1720) / 140);
    const wx = ox + lerp(-3.2, 2.8, smooth(sneak));
    const wz = -0.1 + Math.sin(sneak * Math.PI) * 0.7;
    list.push(mkActor('waiter', C.waiter, wx, 0, wz, 1.02, {
      expr: f > 1840 ? 'beam' : 'sly',
      R: 'holdUp', propR: f > 1840 ? 'cash' : 'bill',
      L: f > 1840 ? 'holdUp' : 'hip', propL: f > 1840 ? 'cash' : null,
      walk: (t * 1.5) % 1,
      look: f > 1840 ? 0.7 : -0.4,
      headTilt: Math.sin(t * 4) * 8,
      blink: blinkAt(f, 9),
    }));
    list.push(mkActor('billionaire', C.billionaire, ox - 1.45, 0, -1.2, 1.0, {
      expr: f > 1920 ? 'smugsmile' : 'grin',
      L: 'holdUp', propL: 'cash', R: 'wave',
      look: 0.4, headTilt: Math.sin(t * 2.6) * 6,
      blink: blinkAt(f, 28),
    }));
    list.push(mkActor('billionaire2', C.billionaire2, ox + 1.45, 0, -1.2, 1.0, {
      expr: 'beam',
      R: 'holdUp', propR: 'cash', L: 'thumb',
      look: -0.4, headTilt: Math.cos(t * 2.4) * 6,
      blink: blinkAt(f, 55),
    }));
  }

  else if (S.id === 'bank') {
    const ox = 160;
    list.push(mkActor('helena', C.helena, ox - 1.5 + Math.sin(t * 2.2) * 0.18, 0, -0.8, 1.02, {
      expr: f % 40 < 20 ? 'stern' : 'angry',
      R: 'point', L: 'holdUp', propL: 'invoice',
      look: 0.7, headTilt: Math.sin(t * 4.5) * 7,
      blink: blinkAt(f, 12),
    }));
    list.push(mkActor('evaldas', C.evaldas, ox + 1.3 + Math.cos(t * 2.0) * 0.25, 0, -0.6, 1.0, {
      expr: 'smugsmile',
      R: 'holdUp', propR: 'stamp', L: 'holdUp', propL: 'cash',
      look: -0.7, headTilt: Math.cos(t * 4.0) * 8,
      blink: blinkAt(f, 40),
    }));
    list.push(mkActor('maya', C.maya, ox - 3.3, 0, -2.5, 0.9, {
      expr: 'think', L: 'chin', R: 'hip', look: 0.6, blink: blinkAt(f, 60),
    }));
  }

  else if (S.id === 'raid') {
    const ox = 160;
    const charge = smooth(clamp((f - 2248) / 45));
    // Two FBI agents burst through the kicked-open door!
    list.push(mkActor('fbi', C.fbi, ox + lerp(4.6, 1.1, charge), 0, -1.2 + Math.sin(t * 5) * 0.15, 1.04, {
      expr: 'angry', R: 'point', L: 'hip',
      walk: charge < 0.98 ? (t * 2.8) % 1 : 0,
      look: -0.8, headTilt: Math.sin(t * 6) * 6,
      blink: blinkAt(f, 10),
    }));
    list.push(mkActor('fbi2', C.fbi2, ox + lerp(5.4, 2.4, charge), 0, -0.3, 1.0, {
      expr: 'stern', L: 'point', R: 'up',
      walk: charge < 0.98 ? ((t * 2.8 + 0.5) % 1) : 0,
      look: -0.8, blink: blinkAt(f, 35),
    }));
    // Evaldas caught shocked, hands up!
    list.push(mkActor('evaldas', C.evaldas, ox - 1.1 + Math.sin(t * 8) * 0.08, 0, -0.6, 1.0, {
      expr: 'shock', L: 'up', R: 'up',
      look: 0.8, headTilt: Math.sin(t * 7) * 9,
      squash: Math.sin(t * 10) * 0.04,
      blink: blinkAt(f, 55),
    }));
    list.push(mkActor('helena', C.helena, ox - 3.0, 0, -1.6, 0.95, {
      expr: 'smugsmile', R: 'point', L: 'hip', look: 0.8, blink: blinkAt(f, 20),
    }));
  }

  else if (S.id === 'finale') {
    const ox = 160;
    const slammed = f > 2524;
    // Biggest spectacle: entire cast reacting around the giant $10 rubber stamp!
    list.push(mkActor('evaldas', C.evaldas, ox - 0.1, 0, 0.4, 1.02, {
      expr: slammed ? 'smirk' : 'shock',
      R: 'holdUp', propR: 'stamp', L: 'holdUp', propL: 'invoice',
      look: Math.sin(t * 3) * 0.5, headTilt: Math.sin(t * 4) * 8,
      squash: slammed ? 0.05 : 0,
      blink: blinkAt(f, 5),
    }));
    list.push(mkActor('maya', C.maya, ox - 2.3, 0, -0.4, 0.96, {
      expr: 'shock', L: 'up', R: 'up', look: 0.6, blink: blinkAt(f, 22),
    }));
    list.push(mkActor('derek', C.derek, ox + 2.3, 0, -0.4, 0.96, {
      expr: 'shock', L: 'up', R: 'up', look: -0.6, blink: blinkAt(f, 44),
    }));
    list.push(mkActor('fbi', C.fbi, ox + 3.4, 0, -1.8, 0.94, {
      expr: 'stern', L: 'point', R: 'hip', look: -0.7, blink: blinkAt(f, 66),
    }));
    list.push(mkActor('helena', C.helena, ox - 3.4, 0, -1.8, 0.94, {
      expr: 'angry', R: 'point', L: 'hip', look: 0.7, blink: blinkAt(f, 15),
    }));
  }

  return list;
};
