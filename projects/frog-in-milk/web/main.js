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

// ---------- canvas sign & floor textures ----------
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

const mkChecker = (c1, c2, rep = 8) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 256, 256);
  g.fillStyle = c2; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
};

// ---------- materials ----------
const grad = (() => {
  const d = new Uint8Array([105, 105, 105, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });

const M = {
  wood: texM(P.planks(1), 3, 3, '#d4a36a'),
  woodDark: texM(P.beam(2), 1, 2, '#7d5232'),
  log: texM(P.beam(3), 2, 1, '#b8824e'),
  grass: toon({ map: mkChecker('#78b85a', '#68a64c', 10) }),
  dirt: toon({ map: mkChecker('#d9bd91', '#cbb082', 8) }),
  tileLab: toon({ map: mkChecker('#e8f4fc', '#cce2f5', 9) }),
  tileMilk: toon({ map: mkChecker('#fffdf7', '#ebf5ff', 8) }),
  wallCream: texM(P.plaster(8), 2, 2, '#fae9ce'),
  wallLab: texM(P.plaster(11), 2, 2, '#dceeff'),
  trim: toon({ color: '#fbf7ee' }),
  metal: toon({ color: '#b4c0ce' }),
  metalDark: toon({ color: '#5c6673' }),
  milkFresh: toon({ color: '#ffffff' }),
  milkSour: toon({ color: '#c4cf69' }),
  frogBody: toon({ color: '#7d5c3b' }),
  frogBelly: toon({ color: '#d8c39e' }),
  frogSpot: toon({ color: '#4d3622' }),
  red: toon({ color: '#d93829' }),
  blue: toon({ color: '#2b6ed4' }),
  green: toon({ color: '#39b86c' }),
  yellow: toon({ color: '#f5c747' }),
  gold: toon({ color: '#ffd54f' }),
  purple: toon({ color: '#8f47c7' }),
  teal: toon({ color: '#289fb0' }),
  dark: toon({ color: '#242228' }),
  glass: new THREE.MeshToonMaterial({ gradientMap: grad, color: '#d4f3ff', transparent: true, opacity: 0.45 }),
  glowCyan: new THREE.MeshBasicMaterial({ color: '#7ae8ff' }),
  glowGreen: new THREE.MeshBasicMaterial({ color: '#4ff293' }),
  glowGold: new THREE.MeshBasicMaterial({ color: '#ffe573' }),
  glowRed: new THREE.MeshBasicMaterial({ color: '#ff5252' }),
  glowWhite: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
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

const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true;
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.ndSkip) m.userData.ndSkip = true;
  parent.add(m); return m;
};
const box = (w, h, d, mat, x, y, z, p, o) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p, o);
const cyl = (rt, rb, h, mat, x, y, z, p, o, seg = 14) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, p, o);
const sph = (r, mat, x, y, z, p, o) => add(new THREE.SphereGeometry(r, 14, 12), mat, x, y, z, p, o);

// ---------- reusable 3D hero props (all real 3D geometry, Rule 22b) ----------
function makeFrog3D(scale = 1, crown = false) {
  const g = new THREE.Group();
  const body = sph(0.24, M.frogBody, 0, 0.18, 0, g); body.scale.set(1.15, 0.82, 1.25);
  const belly = sph(0.18, M.frogBelly, 0, 0.12, 0.08, g); belly.scale.set(1.0, 0.65, 1.0);
  // protruding eyes
  for (const s of [-1, 1]) {
    sph(0.085, M.frogBody, s * 0.13, 0.34, 0.16, g);
    sph(0.055, M.glowWhite, s * 0.13, 0.35, 0.21, g);
    sph(0.028, M.dark, s * 0.13, 0.35, 0.25, g);
    // folded hind legs
    const leg = sph(0.11, M.frogSpot, s * 0.22, 0.11, -0.06, g); leg.scale.set(0.75, 0.7, 1.35);
    box(0.09, 0.04, 0.14, M.frogBody, s * 0.24, 0.03, 0.08, g);
  }
  if (crown) {
    cyl(0.10, 0.08, 0.11, M.gold, 0, 0.44, 0.02, g, {}, 8);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      add(new THREE.ConeGeometry(0.032, 0.09, 5), M.gold, Math.cos(a) * 0.08, 0.52, 0.02 + Math.sin(a) * 0.08, g);
    }
  }
  g.scale.setScalar(scale);
  return g;
}

function makeMilkPail(x, y, z, parent, sour = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  cyl(0.46, 0.36, 0.72, M.metal, 0, 0.36, 0, g, {}, 16);
  // metal hoops
  cyl(0.45, 0.45, 0.05, M.metalDark, 0, 0.62, 0, g, {}, 16);
  cyl(0.40, 0.40, 0.05, M.metalDark, 0, 0.22, 0, g, {}, 16);
  // milk surface
  const milk = cyl(0.42, 0.42, 0.05, sour ? M.milkSour : M.milkFresh, 0, 0.68, 0, g, {}, 16);
  // wire handle arch
  const handle = add(new THREE.TorusGeometry(0.46, 0.022, 6, 16, Math.PI), M.metalDark, 0, 0.68, 0, g);
  handle.rotation.x = 0.35;
  return { g, milk };
}

function makeSignBoard(x, y, z, w, h, tex, parent, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  box(w + 0.14, h + 0.14, 0.12, M.woodDark, 0, 0, -0.04, g);
  box(w, h, 0.06, new THREE.MeshBasicMaterial({ map: tex }), 0, 0, 0.03, g, { cast: false });
  return g;
}

function makeBirchTree(x, z, parent, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  cyl(0.14, 0.20, 3.8, M.trim, 0, 1.9, 0, g, {}, 10);
  for (const ky of [0.8, 1.5, 2.2, 2.9]) box(0.28, 0.07, 0.28, M.dark, 0, ky, 0, g);
  sph(1.15, M.green, 0, 4.1, 0, g);
  sph(0.85, M.green, -0.75, 3.5, 0.25, g);
  sph(0.85, M.green, 0.72, 3.6, -0.2, g);
  return g;
}

// ---------- sky & lighting ----------
const skyU = { top: { value: new THREE.Color('#3e8ee6') }, hor: { value: new THREE.Color('#d6ebfc') } };
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(500, 16, 12),
  new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top, hor; varying vec3 vP; void main(){ float h=clamp(normalize(vP).y*.85+.15,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,.65)),1.); }`,
  }),
);
sky.userData.sky = true; scene.add(sky);

const hemi = new THREE.HemisphereLight('#e4f1ff', '#b89e78', 1.38); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff8ea', 2.25); sun.castShadow = true;
sun.shadow.mapSize.set(FAST ? 1024 : 2048, FAST ? 1024 : 2048); sun.shadow.bias = -0.0005;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#e3effc', 45, 320);

// =========================================================================
// SET 0 (x = 0): 1800s RUSSIAN DAIRY VILLAGE COURTYARD
// =========================================================================
const set0 = new THREE.Group(); scene.add(set0);
box(28, 0.2, 24, M.grass, 0, -0.1, -2, set0, { cast: false });
box(11.5, 0.22, 9.5, M.dirt, 0, -0.08, -0.6, set0, { cast: false });

// Russian wooden izba farmhouse backdrop
const izba = new THREE.Group(); izba.position.set(0, 0, -5.8); set0.add(izba);
box(11.5, 4.4, 4.2, M.log, 0, 2.2, 0, izba);
// pitched roof
const roof0 = add(new THREE.ConeGeometry(8.6, 2.8, 4), M.red, 0, 5.7, 0, izba); roof0.rotation.y = Math.PI / 4;
// carved Russian blue/white window frames + mullions
for (const wx of [-3.4, 3.4]) {
  box(1.9, 1.7, 0.22, M.blue, wx, 2.4, 2.15, izba);
  box(1.5, 1.3, 0.26, M.glowCyan, wx, 2.4, 2.18, izba);
  box(1.5, 0.12, 0.30, M.trim, wx, 2.4, 2.2, izba);
  box(0.12, 1.3, 0.30, M.trim, wx, 2.4, 2.2, izba);
  // decorative pediment
  add(new THREE.ConeGeometry(1.15, 0.55, 3), M.yellow, wx, 3.45, 2.18, izba, { ry: Math.PI / 6 });
}
// wooden porch & door
box(2.4, 3.1, 0.24, M.woodDark, 0, 1.65, 2.12, izba);
box(3.2, 0.25, 1.6, M.wood, 0, 0.14, 2.8, izba);
for (const px of [-1.45, 1.45]) cyl(0.1, 0.1, 3.3, M.trim, px, 1.7, 3.4, izba);
box(3.4, 0.22, 1.8, M.red, 0, 3.45, 2.8, izba);

// Wooden dairy bench in center + Ivan's hero milk pail + 3D frog + lid
box(2.1, 0.14, 0.85, M.wood, 0, 0.62, -1.05, set0);
for (const lx of [-0.85, 0.85]) box(0.16, 0.62, 0.78, M.woodDark, lx, 0.31, -1.05, set0);
const heroPail = makeMilkPail(0, 0.69, -1.05, set0, false);
const heroLid = cyl(0.48, 0.48, 0.06, M.metalDark, 0, 1.44, -1.05, set0, {}, 16);
const heroFrog = makeFrog3D(1.05, false); heroFrog.position.set(0, 2.1, -1.05); set0.add(heroFrog);
const heroFreshGlow = sph(0.58, M.glowCyan, 0, 1.35, -1.05, set0, { cast: false, ndSkip: true });
heroFreshGlow.material = new THREE.MeshBasicMaterial({ color: '#9cf2ff', transparent: true, opacity: 0.30 });

// Neighbors' milk pails (turn sour on Day 1-3!)
const sourPails = [
  makeMilkPail(-2.4, 0.0, -1.2, set0, false),
  makeMilkPail(2.4, 0.0, -1.2, set0, false),
  makeMilkPail(3.2, 0.0, -0.2, set0, false),
];

// In-world signs in Set 0
const signNoRef = makeSignBoard(-3.6, 2.4, -3.1, 2.6, 1.15, mkSign('#fff8e6', '#d93829', '1800s RUSSIA', 'WALANG REF!'), set0, 0.22);
const signDay1 = makeSignBoard(3.5, 2.45, -3.1, 2.3, 1.1, mkSign('#fff4d6', '#e67e22', 'DAY 1', 'Bumaho na!'), set0, -0.22);
const signDay2 = makeSignBoard(3.5, 2.45, -3.1, 2.3, 1.1, mkSign('#eef7c8', '#7a9e24', 'DAY 2', 'Namumuo + Langaw!'), set0, -0.22);
const signDay3 = makeSignBoard(3.5, 2.45, -3.1, 2.3, 1.1, mkSign('#e0f7ff', '#1b85c9', 'DAY 3', 'SARIWA PA RIN!'), set0, -0.22);

// Background windmill (Layer F: living environment)
const windmill = new THREE.Group(); windmill.position.set(6.8, 0, -9.5); set0.add(windmill);
cyl(0.8, 1.4, 5.8, M.wood, 0, 2.9, 0, windmill, {}, 8);
add(new THREE.ConeGeometry(1.15, 1.3, 8), M.red, 0, 6.4, 0, windmill);
const blades = new THREE.Group(); blades.position.set(0, 5.2, 0.95); windmill.add(blades);
for (let i = 0; i < 4; i++) {
  const b = new THREE.Group(); b.rotation.z = i * Math.PI / 2;
  box(0.16, 2.6, 0.08, M.woodDark, 0, 1.3, 0, b);
  box(0.55, 2.0, 0.05, M.trim, 0.25, 1.45, 0.03, b);
  blades.add(b);
}

// Birch trees (swaying in breeze), drifting 3D clouds & bunting (Layer F)
const trees0 = [
  makeBirchTree(-6.2, -5.2, set0, 1.15),
  makeBirchTree(6.2, -4.6, set0, 1.10),
  makeBirchTree(-3.2, -8.5, set0, 1.25),
];
const clouds0 = Array.from({ length: 5 }, (_, i) => {
  const g = new THREE.Group();
  sph(0.85, M.glowWhite, 0, 0, 0, g, { cast: false });
  sph(0.65, M.glowWhite, -0.7, -0.1, 0, g, { cast: false });
  sph(0.65, M.glowWhite, 0.7, -0.1, 0, g, { cast: false });
  g.position.set(-10 + i * 5.2, 6.2 + (i % 2) * 1.1, -12.5);
  set0.add(g); return g;
});
const bunting0 = [];
for (let i = 0; i < 9; i++) {
  const col = [M.red, M.yellow, M.blue, M.green][i % 4];
  const fl = add(new THREE.ConeGeometry(0.28, 0.46, 3), col, -4.4 + i * 1.1, 3.85 - Math.abs(i - 4) * 0.08, -2.8, set0, { rx: Math.PI });
  bunting0.push(fl);
}

// Foreground parallax wooden fence & jugs (Layer G)
for (const fx of [-4.2, -2.8, 2.8, 4.2]) {
  box(0.18, 1.05, 0.18, M.woodDark, fx, 0.52, 2.55, set0);
}
box(1.9, 0.12, 0.08, M.wood, -3.5, 0.75, 2.55, set0);
box(1.9, 0.12, 0.08, M.wood, 3.5, 0.75, 2.55, set0);

// 3D milk splash droplets & 3D flies & stink rings (Rule 22b: all real 3D)
const fxSplash = Array.from({ length: 14 }, () => sph(0.08, M.milkFresh, 0, -10, 0, set0));
const fxFlies = Array.from({ length: 12 }, () => {
  const g = new THREE.Group();
  sph(0.055, M.dark, 0, 0, 0, g);
  box(0.16, 0.02, 0.06, M.glowWhite, 0, 0.04, 0, g);
  g.position.set(0, -10, 0); set0.add(g); return g;
});

// =========================================================================
// SET 1 (x = 40): 2012 MOSCOW CHEMISTRY LAB
// =========================================================================
const set1 = new THREE.Group(); set1.position.x = 40; scene.add(set1);
box(22, 0.2, 20, M.tileLab, 0, -0.1, -1, set1, { cast: false });
box(20, 7.2, 0.3, M.wallLab, 0, 3.5, -5.8, set1, { cast: false });
box(0.3, 7.2, 16, M.wallLab, -8.5, 3.5, 0, set1, { cast: false });
box(0.3, 7.2, 16, M.wallLab, 8.5, 3.5, 0, set1, { cast: false });
// teal accent stripe + lab shelving
box(20, 0.45, 0.34, M.teal, 0, 1.35, -5.62, set1);
box(12, 0.16, 0.7, M.metal, 0, 3.4, -5.3, set1);
for (let i = 0; i < 6; i++) {
  const col = [M.glowGreen, M.glowCyan, M.yellow, M.purple, M.red, M.blue][i];
  cyl(0.14, 0.22, 0.55, col, -4.4 + i * 1.75, 3.78, -5.25, set1, {}, 10);
}
// Giant lab sign + 2012 monitor
makeSignBoard(0, 4.8, -5.45, 4.8, 1.35, mkSign('#102a42', '#4ff293', '2012 MOSCOW LAB', 'RANA TEMPORARIA SKIN TEST', '#ffffff'), set1);
// Center lab bench + 3D frog specimen + 3D microscope
box(4.6, 0.16, 1.4, M.metal, 0, 0.92, -1.0, set1);
box(4.4, 0.88, 1.25, M.trim, 0, 0.44, -1.0, set1);
const labFrog = makeFrog3D(1.3, false); labFrog.position.set(0, 1.0, -1.0); set1.add(labFrog);
// 3D Microscope on bench right
const scope = new THREE.Group(); scope.position.set(1.5, 1.0, -1.0); set1.add(scope);
box(0.5, 0.1, 0.5, M.metalDark, 0, 0.05, 0, scope);
box(0.14, 0.85, 0.16, M.trim, 0.16, 0.45, 0, scope);
cyl(0.1, 0.12, 0.65, M.metalDark, -0.02, 0.72, 0, scope, { rz: 0.38 }, 10);
cyl(0.06, 0.06, 0.25, M.glowCyan, -0.05, 0.36, 0, scope, {}, 10);
// Glowing peptide scan ring around lab frog (Layer F)
const labRing = add(new THREE.TorusGeometry(0.65, 0.04, 8, 24), M.glowGreen, 0, 1.35, -1.0, set1, { rx: Math.PI / 2 });
const labBubbles = Array.from({ length: 10 }, () => sph(0.09, M.glowGreen, 0, -10, 0, set1));
// Foreground lab flasks (Layer G)
cyl(0.18, 0.34, 0.85, M.glowCyan, -3.1, 0.42, 2.35, set1, {}, 12);
cyl(0.16, 0.30, 0.75, M.glowGreen, 3.1, 0.38, 2.35, set1, {}, 12);

// =========================================================================
// SET 2 (x = 80): MICROSCOPIC MILK & "MINI-BOTIKA" ANALOGY SET
// =========================================================================
const set2 = new THREE.Group(); set2.position.x = 80; scene.add(set2);
box(24, 0.2, 22, M.tileMilk, 0, -0.1, -1, set2, { cast: false });
// giant creamy milk pitcher rim framing background
cyl(7.5, 8.2, 6.5, M.glass, 0, 3.2, -2.0, set2, { cast: false, recv: false, ndSkip: true }, 24);
// Cute 3D Mini-Botika (Pharmacy Kiosk) in center-back!
const botika = new THREE.Group(); botika.position.set(0, 0, -3.4); set2.add(botika);
box(4.6, 3.4, 2.4, M.trim, 0, 1.7, 0, botika);
box(5.0, 0.35, 2.8, M.green, 0, 3.55, 0, botika);
// red/white pharmacy awning stripes
for (let i = 0; i < 5; i++) box(0.92, 0.32, 0.85, i % 2 === 0 ? M.green : M.trim, -1.85 + i * 0.92, 2.85, 1.45, botika, { rx: 0.35 });
// glowing 3D medical cross on roof
box(0.85, 0.26, 0.16, M.glowGreen, 0, 4.35, 1.0, botika);
box(0.26, 0.85, 0.16, M.glowGreen, 0, 4.35, 1.0, botika);
makeSignBoard(0, 2.25, 1.25, 3.4, 0.9, mkSign('#ffffff', '#22a861', 'MINI BOTIKA', '76 ANTIBIOTIC PEPTIDES', '#124a2c'), botika);
// counter window
box(3.2, 0.95, 0.12, M.glowCyan, 0, 1.25, 1.22, botika);

// 3D Peptide Shields (glowing green discs) & 3D Spiky Bacteria (purple/red germs)
const fxPeptides = Array.from({ length: 14 }, () => {
  const g = new THREE.Group();
  cyl(0.22, 0.22, 0.08, M.glowGreen, 0, 0, 0, g, { rx: Math.PI / 2 }, 12);
  box(0.22, 0.07, 0.11, M.glowWhite, 0, 0, 0, g);
  box(0.07, 0.22, 0.11, M.glowWhite, 0, 0, 0, g);
  g.position.set(0, -10, 0); set2.add(g); return g;
});
const fxGerms = Array.from({ length: 10 }, (_, i) => {
  const g = new THREE.Group();
  const col = i % 2 === 0 ? M.purple : M.red;
  sph(0.24, col, 0, 0, 0, g);
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3;
    add(new THREE.ConeGeometry(0.07, 0.22, 5), M.yellow, Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0, g, { rz: a - Math.PI / 2 });
  }
  g.position.set(0, -10, 0); set2.add(g); return g;
});
// Floating 3D milk droplets in foreground parallax on edges (Layer G)
const milkDrops2 = Array.from({ length: 8 }, (_, i) => sph(0.13 + (i % 2) * 0.04, M.milkFresh, (i < 4 ? -3.4 - (i % 2) * 0.6 : 3.4 + (i % 2) * 0.6), 0.7 + (i % 4) * 0.75, 1.4, set2));

// =========================================================================
// SET 3 (x = 120): VILLAGE FINALE — FROG KING & QUEUE
// =========================================================================
const set3 = new THREE.Group(); set3.position.x = 120; scene.add(set3);
box(28, 0.2, 24, M.grass, 0, -0.1, -2, set3, { cast: false });
box(12.5, 0.22, 10.5, M.dirt, 0, -0.08, -0.6, set3, { cast: false });
// Village market stalls + festive banner
box(11.5, 4.2, 3.6, M.wallCream, 0, 2.1, -5.6, set3);
const roof3 = add(new THREE.ConeGeometry(8.6, 2.6, 4), M.blue, 0, 5.4, -5.6, set3); roof3.rotation.y = Math.PI / 4;
makeSignBoard(0, 3.45, -3.65, 4.8, 1.3, mkSign('#fff6d6', '#d93829', 'PAHIRAM NG PALAKA!', 'FRESH MILK KING', '#241726'), set3);
// Royal Milk Pail Throne in center with CROWNED 3D Frog King!
box(2.0, 0.45, 1.5, M.red, 0, 0.22, -0.6, set3);
box(2.2, 0.08, 1.7, M.gold, 0, 0.46, -0.6, set3);
makeMilkPail(0, 0.50, -0.6, set3, false);
const kingFrog = makeFrog3D(1.55, true); kingFrog.position.set(0, 1.24, -0.6); set3.add(kingFrog);
// Festive bunting & sparkles (Layer F)
const bunting3 = [];
for (let i = 0; i < 9; i++) {
  const col = [M.gold, M.red, M.teal, M.green][i % 4];
  bunting3.push(add(new THREE.ConeGeometry(0.24, 0.40, 3), col, -4.4 + i * 1.1, 3.9 - Math.abs(i - 4) * 0.08, -2.5, set3, { rx: Math.PI }));
}
const fxSparkles = Array.from({ length: 16 }, (_, i) =>
  add(new THREE.OctahedronGeometry(0.14), i % 2 === 0 ? M.glowGold : M.glowCyan, 0, -10, 0, set3)
);
makeBirchTree(-6.2, -4.8, set3, 1.05);
makeBirchTree(6.2, -4.6, set3, 1.05);
// Foreground parallax empty milk jugs waiting in line (Layer G)
makeMilkPail(-3.2, 0, 2.35, set3, true);
makeMilkPail(3.2, 0, 2.35, set3, false);

// ---------- 2D character cards (unlit pure white, Rule 20) ----------
const CW = 600, CH = 1000;
const cardGeo = new THREE.PlaneGeometry(2.25 * (CW / CH), 2.25); cardGeo.translate(0, 2.25 * (975 / 1000) / 2 + 0.03, 0);
const blobTex = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 4, 32, 32, 30); gr.addColorStop(0, 'rgba(30,20,16,.36)'); gr.addColorStop(1, 'rgba(30,20,16,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();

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
  // Layer F: always-alive world motion
  blades.rotation.z = -t * 2.1;
  trees0.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 2.2 + i * 1.3) * 0.045; });
  clouds0.forEach((cl, i) => { cl.position.x = -12 + ((t * 1.4 + i * 4.8) % 24); });
  bunting0.forEach((b, i) => { b.rotation.x = Math.PI + Math.sin(t * 4.5 + i * 0.7) * 0.32; });
  bunting3.forEach((b, i) => { b.rotation.x = Math.PI + Math.sin(t * 4.5 + i * 0.6) * 0.28; });

  // Set 0: Hero frog drop/swim + lid + milk splash + sour pails + day signs
  heroFrog.position.set(0, W_.frogY ?? 1.38, -1.05);
  heroFrog.rotation.y = Math.sin(t * 2.2) * 0.45;
  heroLid.visible = !!W_.lidOn;
  heroLid.position.set(W_.lidOffX ?? 0, W_.lidY ?? 1.45, -1.05);
  heroLid.rotation.z = W_.lidTilt ?? 0;
  heroFreshGlow.visible = !!W_.freshGlow;
  if (W_.freshGlow) heroFreshGlow.scale.setScalar(1 + Math.sin(t * 6) * 0.12);

  sourPails.forEach((p) => { p.milk.material = W_.sour ? M.milkSour : M.milkFresh; });
  signNoRef.visible = W_.daySign === 0;
  signDay1.visible = W_.daySign === 1;
  signDay2.visible = W_.daySign === 2;
  signDay3.visible = W_.daySign === 3;

  // 3D milk splash droplets (Set 0 hook)
  fxSplash.forEach((d, i) => {
    const on = !!W_.splash;
    d.visible = on;
    if (!on) return;
    const ph = ((t * 2.2 + i * 0.18) % 1.0);
    const ang = i * 0.9;
    const rad = 0.2 + ph * 0.95;
    d.position.set(Math.cos(ang) * rad, 1.38 + Math.sin(ph * Math.PI) * 1.15, -1.05 + Math.sin(ang) * rad);
  });

  // 3D buzzing flies (Set 0 sour escalation)
  fxFlies.forEach((fl, i) => {
    const on = (W_.flies || 0) > i;
    fl.visible = on;
    if (!on) return;
    const base = i % 2 === 0 ? -2.4 : 2.4;
    fl.position.set(base + Math.sin(t * 5.2 + i * 1.4) * 0.65, 1.05 + Math.cos(t * 4.4 + i) * 0.38, -1.1 + Math.cos(t * 4.8 + i * 1.7) * 0.55);
    fl.rotation.y = t * 6 + i;
  });

  // Set 1: Lab frog + scan ring + bubbling flasks
  labFrog.rotation.y = Math.sin(t * 1.8) * 0.5;
  labFrog.position.y = 1.0 + Math.abs(Math.sin(t * 3.2)) * 0.12;
  labRing.rotation.z = t * 2.5;
  labRing.position.y = 1.25 + Math.sin(t * 3.0) * 0.25;
  labBubbles.forEach((b, i) => {
    const ph = (t * 1.4 + i * 0.27) % 1.8;
    b.position.set(-4.4 + (i % 6) * 1.75 + Math.sin(t * 3 + i) * 0.12, 3.9 + ph * 0.95, -5.25);
  });

  // Set 2: Microscopic milk + 76 peptides zapping bacteria
  fxPeptides.forEach((p, i) => {
    const on = (W_.peptides || 0) > i;
    p.visible = on;
    if (!on) return;
    const ang = t * 2.2 + i * (Math.PI * 2 / 14);
    const rad = 1.3 + (i % 3) * 0.95;
    p.position.set(Math.cos(ang) * rad, 1.2 + Math.sin(t * 2.6 + i) * 0.9, -0.6 + Math.sin(ang) * 1.4);
    p.rotation.y = t * 3.5 + i;
  });
  fxGerms.forEach((g, i) => {
    const on = (W_.germs || 0) > i;
    g.visible = on;
    if (!on) return;
    const shrink = W_.zap ? Math.max(0.15, 1 - ((t * 1.5 + i * 0.2) % 1) * 0.85) : 1;
    g.scale.setScalar(shrink);
    g.position.set(Math.sin(t * 1.8 + i * 1.3) * 3.1, 1.4 + Math.cos(t * 2.1 + i) * 0.85, -1.0 + Math.cos(t * 1.5 + i) * 1.6);
    g.rotation.set(t * 2.4 + i, t * 2.0, i);
  });
  milkDrops2.forEach((d, i) => { d.position.y = 0.8 + (i % 4) * 0.65 + Math.sin(t * 2.4 + i) * 0.22; });

  // Set 3: Crowned Frog King + celebratory sparkles
  kingFrog.position.y = 1.24 + Math.abs(Math.sin(t * 3.6)) * 0.16;
  kingFrog.rotation.y = Math.sin(t * 1.9) * 0.4;
  fxSparkles.forEach((sp, i) => {
    const on = !!W_.finale;
    sp.visible = on;
    if (!on) return;
    const ph = (t * 1.6 + i * 0.24) % 2.2;
    sp.position.set(Math.sin(t * 1.8 + i * 1.6) * 3.6, 4.4 - ph * 1.6, -1.2 + Math.cos(t * 1.5 + i * 1.2) * 2.2);
    sp.rotation.set(t * 4 + i, t * 3 + i, t * 2);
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
