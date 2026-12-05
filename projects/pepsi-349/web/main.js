import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { TOTAL, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const QS = new URLSearchParams(location.search);
const SC = Number(QS.get('scale')) || 1;
const FAST = QS.get('fast') === '1';
const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
const canvas = document.getElementById('c');
canvas.width = W; canvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1200);
const rx = (a) => a * Math.PI / 180;

// ---------- canvas textures for signs, CRT TV, computer screen & floors ----------
const mkSign = (bg, border, title, sub = '', textCol = '#241726', w = 512, h = 256) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = textCol; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${sub ? 44 : 52}px sans-serif`;
  g.fillText(title, w / 2, sub ? h * 0.38 : h * 0.5, w - 48);
  if (sub) {
    g.font = 'bold 30px sans-serif';
    g.fillStyle = border;
    g.fillText(sub, w / 2, h * 0.72, w - 48);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

const mkChecker = (c1, c2, rep = 7) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 256, 256);
  g.fillStyle = c2; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
};

const mkCapTex = () => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f2c14e'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#fff9df'; g.beginPath(); g.arc(128, 128, 102, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#d93829'; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#d92b2b'; g.font = '900 84px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('349', 128, 132);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ---------- materials ----------
const grad = (() => {
  const d = new Uint8Array([105, 105, 105, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });

const M = {
  wood: texM(P.planks(1), 3, 3, '#d7a86e'),
  woodDark: texM(P.beam(2), 1, 2, '#8b5e3c'),
  wallCream: texM(P.plaster(8), 2, 2, '#fae8c8'),
  wallBlue: texM(P.plaster(11), 2, 2, '#d6e8fa'),
  wallPurple: texM(P.plaster(15), 2, 2, '#4a3570'),
  wallCourt: texM(P.marble(10), 2, 2, '#efe7d8'),
  tileBrgy: toon({ map: mkChecker('#f2e4c9', '#dfc9a4', 8) }),
  tilePlant: toon({ map: mkChecker('#e8f2fc', '#c7dcf2', 8) }),
  tileStage: toon({ map: mkChecker('#3c2a5e', '#5a3f8a', 7) }),
  tileCourt: toon({ map: mkChecker('#f2eee4', '#d6cbb8', 8) }),
  trim: toon({ color: '#fbf7ee' }),
  gold: toon({ color: '#f2c14e' }),
  red: toon({ color: '#d93829' }),
  blue: toon({ color: '#2466cc' }),
  green: toon({ color: '#39a365' }),
  yellow: toon({ color: '#ffd447' }),
  coral: toon({ color: '#e66a4c' }),
  teal: toon({ color: '#2b9eb3' }),
  dark: toon({ color: '#242630' }),
  metal: toon({ color: '#9aa4b2' }),
  paper: toon({ color: '#fffdf7' }),
  cash: toon({ color: '#64b868' }),
  leaf: toon({ color: '#459449' }),
  pot: toon({ color: '#c4653f' }),
  cap349: new THREE.MeshBasicMaterial({ map: mkCapTex() }),
  glowGold: new THREE.MeshBasicMaterial({ color: '#ffe57f' }),
  glowRed: new THREE.MeshBasicMaterial({ color: '#ff4747' }),
  glowCyan: new THREE.MeshBasicMaterial({ color: '#6ee2ff' }),
  glowGreen: new THREE.MeshBasicMaterial({ color: '#5df28f' }),
};

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true;
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.ndSkip) m.userData.ndSkip = true;
  parent.add(m); return m;
};
const box = (w, h, d, mat, x, y, z, parent = scene, opts = {}) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent, opts);
const cyl = (rt, rb, h, seg, mat, x, y, z, parent = scene, opts = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, opts);
const sph = (r, mat, x, y, z, parent = scene, opts = {}) => add(new THREE.SphereGeometry(r, 14, 12), mat, x, y, z, parent, opts);

const addRoom = (ox, floorMat, wallMat, trimCol = M.trim, w = 16, h = 7.5, d = 13) => {
  const g = new THREE.Group(); g.position.set(ox, 0, 0); scene.add(g);
  box(w, 0.2, d, floorMat, 0, -0.1, 0, g, { cast: false });
  box(w, h, 0.3, wallMat, 0, h / 2, -d / 2, g, { cast: false });
  box(0.3, h, d, wallMat, -w / 2, h / 2, 0, g, { cast: false });
  box(0.3, h, d, wallMat, w / 2, h / 2, 0, g, { cast: false });
  box(w, 0.3, d, trimCol, 0, h, 0, g, { cast: false });
  box(w - 0.3, 0.35, 0.12, trimCol, 0, 0.18, -d / 2 + 0.18, g);
  return g;
};

const addPlant = (x, y, z, parent) => {
  const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p);
  cyl(0.32, 0.24, 0.55, 10, M.pot, 0, 0.28, 0, p);
  cyl(0.06, 0.08, 0.7, 8, M.woodDark, 0, 0.85, 0, p);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    sph(0.28, M.leaf, Math.cos(a) * 0.25, 1.25 + (i % 2) * 0.18, Math.sin(a) * 0.25, p);
  }
  return p;
};

// ---------- lights & sky ----------
const hemi = new THREE.HemisphereLight('#e0eeff', '#b09a7e', 1.35); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff6e8', 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#dce8f7', 50, 420);

const skyU = { top: { value: new THREE.Color('#4c90e2') }, hor: { value: new THREE.Color('#d2e6fa') } };
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(500, 24, 12),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: `varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top, hor; varying vec3 v; void main(){ float t=clamp(v.y*.9+.15,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(t,.7)),1.); }`
  })
);
sky.userData.sky = true; scene.add(sky);

// =====================================================================
// 4 COLORFUL INKED 3D PHILIPPINE SETS (x = 0, 40, 80, 120)
// =====================================================================

// ---------- SET 0 (x = 0): 1992 BARANGAY & SARI-SARI STORE ----------
const set0 = addRoom(0, M.tileBrgy, M.wallCream, M.trim, 16, 7.5, 13);
// colorful accent walls left & right for strong orbit contrast
box(4.2, 4.0, 0.14, M.blue, -5.6, 2.8, -6.28, set0);
box(4.2, 4.0, 0.14, M.red, 5.6, 2.8, -6.28, set0);
// Sari-sari store booth + striped awning!
box(4.4, 1.15, 1.3, M.woodDark, -2.0, 0.58, -3.4, set0);
box(4.6, 0.14, 1.45, M.wood, -2.0, 1.2, -3.4, set0);
for (let i = 0; i < 6; i++) {
  box(0.76, 0.28, 1.4, i % 2 ? M.red : M.yellow, -3.9 + i * 0.76, 3.35, -3.1, set0, { rx: 0.25 });
}
box(4.6, 1.3, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#fff3c4', '#d93829', 'ALING NENA STORE', 'PEPSI NUMBER FEVER — ₱1M!') }), -2.0, 4.5, -6.2, set0);
box(4.0, 1.3, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#d6e8fa', '#2466cc', 'MAY 25, 1992', 'MANILA, PHILIPPINES') }), 3.2, 4.6, -6.2, set0);
// retro CRT TV glowing "TV PATROL: 349!"
box(1.6, 1.25, 1.0, M.dark, 2.4, 1.55, -2.6, set0);
box(1.8, 0.9, 1.1, M.woodDark, 2.4, 0.45, -2.6, set0);
const tvScreen = box(1.38, 1.0, 0.05, new THREE.MeshBasicMaterial({ map: mkSign('#10203a', '#ffd447', 'WINNING #', '3 4 9 !', '#ffe57f') }), 2.4, 1.55, -2.08, set0, { cast: false });
// wooden street bench + colorful crates of blue soda bottles
box(2.4, 0.16, 0.65, M.wood, 0.0, 0.52, -1.6, set0);
box(0.85, 0.6, 0.85, M.blue, -3.8, 0.3, -1.2, set0);
box(0.85, 0.6, 0.85, M.red, -3.8, 0.92, -1.2, set0);
// festive colorful barangay banderitas overhead!
const bandCols = [M.red, M.yellow, M.blue, M.green, M.coral];
const banderitas = [];
for (let i = 0; i < 11; i++) {
  const b = box(0.45, 0.55, 0.04, bandCols[i % bandCols.length], -5.0 + i * 1.0, 5.4 - Math.abs(i - 5) * 0.14, -2.0, set0, { rz: 0.78 });
  banderitas.push(b);
}
addPlant(5.6, 0, -4.4, set0);

// ---------- SET 1 (x = 40): PEPSI BOTTLING PLANT & GLITCH COMPUTER ----------
const set1 = addRoom(40, M.tilePlant, M.wallBlue, M.trim, 16, 7.5, 13);
box(5.8, 1.5, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#fff0f0', '#d93829', 'PEPSI BOTTLING PLANT', 'COMPUTER GLITCH: 800,000 x 349') }), 0, 4.9, -6.25, set1);
// giant 1992 mainframe computer
box(3.4, 2.8, 1.2, M.dark, 0, 1.4, -3.6, set1);
const compScr = box(2.8, 1.6, 0.06, new THREE.MeshBasicMaterial({ map: mkSign('#2a0b0b', '#ff4747', 'ERROR: 349', 'PRINTED: 800,000 CAPS!', '#ff6b6b') }), 0, 1.85, -2.96, set1, { cast: false });
// conveyor belt with animated 3D blue soda bottles!
box(11.0, 0.85, 1.2, M.metal, 0, 0.42, -1.6, set1);
box(11.0, 0.08, 1.0, M.dark, 0, 0.88, -1.6, set1);
const convBottles = [];
for (let i = 0; i < 9; i++) {
  const bt = new THREE.Group(); bt.position.set(-4.8 + i * 1.2, 0.92, -1.6); set1.add(bt);
  cyl(0.14, 0.16, 0.65, 10, M.blue, 0, 0.32, 0, bt);
  cyl(0.06, 0.12, 0.25, 10, M.red, 0, 0.75, 0, bt);
  cyl(0.09, 0.09, 0.06, 10, M.gold, 0, 0.90, 0, bt);
  convBottles.push(bt);
}
// spinning ceiling fan
const fan1 = new THREE.Group(); fan1.position.set(0, 6.5, -0.8); set1.add(fan1);
cyl(0.12, 0.12, 0.7, 8, M.dark, 0, 0.35, 0, fan1);
for (let i = 0; i < 4; i++) {
  const bl = box(2.2, 0.06, 0.35, M.woodDark, Math.cos(i * Math.PI / 2) * 1.15, 0, Math.sin(i * Math.PI / 2) * 1.15, fan1);
  bl.rotation.y = -i * Math.PI / 2;
}
box(1.8, 3.6, 0.14, M.yellow, -6.0, 2.6, -6.26, set1);
box(1.8, 3.6, 0.14, M.red, 6.0, 2.6, -6.26, set1);

// ---------- SET 2 (x = 80): LIVE-TV RAFFLE BOWL ANALOGY SET (Rule 49) ----------
const set2 = addRoom(80, M.tileStage, M.wallPurple, M.gold, 16, 7.5, 13);
box(5.8, 1.5, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#1f1238', '#f2c14e', 'LIVE TV RAFFLE!', '800,000 TICKETS — ALL #349', '#ffe57f') }), 0, 4.9, -6.25, set2);
// giant glowing golden raffle drum/bowl on pedestal
cyl(1.1, 1.3, 1.0, 14, M.red, 0, 0.5, -1.8, set2);
const raffleBowl = new THREE.Group(); raffleBowl.position.set(0, 1.85, -1.8); set2.add(raffleBowl);
cyl(1.45, 1.05, 1.45, 16, M.gold, 0, 0, 0, raffleBowl);
// overflowing yellow ticket pile inside bowl
for (let i = 0; i < 10; i++) {
  const a = i * Math.PI * 2 / 10;
  box(0.55, 0.32, 0.06, M.yellow, Math.cos(a) * 0.65, 0.72 + (i % 3) * 0.12, Math.sin(a) * 0.65, raffleBowl, { ry: a, rz: 0.3 });
}
// studio spotlight arches left & right
for (const sx of [-5.2, 5.2]) {
  box(0.4, 5.5, 0.4, M.gold, sx, 2.75, -4.2, set2);
  sph(0.38, M.glowGold, sx, 5.6, -4.0, set2, { cast: false });
}
box(2.2, 3.4, 0.14, M.teal, -6.2, 2.4, -6.24, set2);
box(2.2, 3.4, 0.14, M.coral, 6.2, 2.4, -6.24, set2);

// ---------- SET 3 (x = 120): PEPSI HQ / SUPREME COURT FINALE ----------
const set3 = addRoom(120, M.tileCourt, M.wallCourt, M.gold, 16, 7.6, 13);
box(5.8, 1.45, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#1c2c4c', '#f2c14e', '$32 BILLION CLAIM', 'PEPSI OFFER: ₱500 ONLY!', '#fff3c4') }), 0, 5.2, -6.25, set3);
box(4.6, 1.15, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#fff3c4', '#c92a2a', '22,000 LAWSUITS', '14 YEARS — "NA-349!"') }), 0, 3.6, -6.25, set3);
// judge bench
box(5.4, 1.25, 1.3, M.woodDark, 0, 0.62, -2.2, set3);
box(5.7, 0.16, 1.45, M.gold, 0, 1.28, -2.2, set3);
// GIANT 3D "349" BOTTLE CAP + GIANT SLAMMING JUDGE GAVEL (Finale Spectacle!)
const giantCap = cyl(1.35, 1.35, 0.22, 20, M.cap349, 0, 1.55, -2.1, set3);
giantCap.rotation.x = 0.25;
const giantGavel = new THREE.Group(); giantGavel.position.set(1.4, 3.4, -2.0); set3.add(giantGavel);
box(1.8, 0.22, 0.22, M.woodDark, -0.9, 0, 0, giantGavel);
cyl(0.42, 0.42, 1.2, 12, M.wood, -1.7, 0, 0, giantGavel, { rx: Math.PI / 2 });
giantGavel.visible = false;
box(2.2, 4.0, 0.14, M.blue, -6.2, 2.6, -6.25, set3);
box(2.2, 4.0, 0.14, M.red, 6.2, 2.6, -6.25, set3);

// ---------- SHARED 3D FX POOL (REAL 3D GEOMETRY, RULE D22b) ----------
const fxCaps = [], fxPapers = [], fxCash = [];
for (let i = 0; i < 20; i++) {
  const c = cyl(0.28, 0.28, 0.08, 12, i % 2 ? M.cap349 : M.gold, 0, -20, 0, scene);
  c.visible = false; fxCaps.push(c);
}
for (let i = 0; i < 16; i++) {
  const p = box(0.55, 0.03, 0.72, i % 3 === 0 ? M.yellow : M.paper, 0, -20, 0, scene);
  p.visible = false; fxPapers.push(p);
}
for (let i = 0; i < 16; i++) {
  const m = box(0.48, 0.12, 0.24, M.cash, 0, -20, 0, scene);
  m.visible = false; fxCash.push(m);
}

// ---------- 2D character cards (PURE WHITE UNLIT, RULE D20) ----------
const CW = 960, CH = 1600, CARD_H = 2.25;
const cardGeo = new THREE.PlaneGeometry(CARD_H * 600 / 1000, CARD_H); cardGeo.translate(0, CARD_H * 975 / 1000 - CARD_H / 2, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.55));
class Card {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = CW; this.c.height = CH;
    this.g = this.c.getContext('2d');
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post (ink + DOF) ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: FAST ? 0 : 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };

const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.3 },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.14 }, flash: { value: 0 }
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.018,.012,.02), e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*1.8;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }`
}));

const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 4.5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<36;i++){ float fi = float(i); float r = sqrt((fi+.5)/36.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }`
}));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor);
  inkU.sat.value = L.sat ?? 1.08;
  inkU.vig.value = L.vig ?? 0.14;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  sun.position.copy(focus).addScaledVector(tmpV, 40); sun.target.position.copy(focus);
  const ext = L.shadowExt || 14, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 100; sc.updateProjectionMatrix();
}

function worldState(W_, f) {
  const t = f / 30;
  // Living environment (Layer F)
  banderitas.forEach((b, i) => { b.rotation.x = Math.sin(t * 4.2 + i * 0.6) * 0.25; });
  fan1.rotation.y = t * 5.6;
  convBottles.forEach((bt, i) => {
    bt.position.x = -5.2 + ((t * 2.2 + i * 1.2) % 10.4);
  });
  raffleBowl.rotation.y = t * 1.8;
  giantCap.rotation.y = t * 1.5;

  giantGavel.visible = !!W_.finale;
  if (W_.finale) {
    const k = Math.min(1, Math.max(0, W_.gavelSlam ?? 1));
    giantGavel.rotation.z = -0.85 + k * 1.15;
  }

  // 3D FX: flying 349 bottle caps, tickets/lawsuits, cash
  const ox = W_.fxOriginX ?? 0;
  fxCaps.forEach((c, i) => {
    const on = (W_.caps || 0) > i;
    c.visible = on;
    if (!on) return;
    const ph = (t * 1.8 + i * 0.31) % 2.5;
    c.position.set(ox + Math.sin(t * 2.0 + i * 1.7) * 4.2, 5.4 - ph * 2.1, -2.0 + Math.cos(t * 1.8 + i * 1.3) * 2.8);
    c.rotation.set(t * 3.8 + i, t * 2.9 + i, t * 2.4);
  });
  fxPapers.forEach((p, i) => {
    const on = (W_.papers || 0) > i;
    p.visible = on;
    if (!on) return;
    const ph = (t * 1.7 + i * 0.37) % 2.4;
    p.position.set(ox + Math.cos(t * 2.2 + i * 1.9) * 4.0, 5.2 - ph * 2.0, -2.2 + Math.sin(t * 1.6 + i * 1.4) * 2.6);
    p.rotation.set(t * 3.2 + i, t * 2.5 + i, Math.sin(t * 4 + i));
  });
  fxCash.forEach((m, i) => {
    const on = (W_.cash || 0) > i;
    m.visible = on;
    if (!on) return;
    const ph = (t * 2.0 + i * 0.29) % 2.4;
    m.position.set(ox + Math.sin(i * 2.4 + t * 1.9) * 3.8, 5.4 - ph * 2.1, -1.8 + Math.cos(i * 1.7 + t * 1.5) * 2.6);
    m.rotation.set(t * 3.4 + i, t * 2.6 + i, t * 2.0);
  });
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set('#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) {
      c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.02, a.z);
      c.blob.scale.set(0.95 * s, 0.6 * s, 1);
    }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.3; inkU.flash.value = C.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = FAST ? 0 : D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
