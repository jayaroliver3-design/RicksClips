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

// ---------- canvas textures for signs, monitors, maps & floors ----------
const mkSign = (bg, border, title, sub = '', textCol = '#241726', w = 512, h = 256) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = textCol; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${sub ? 44 : 50}px sans-serif`;
  g.fillText(title, w / 2, sub ? h * 0.38 : h * 0.5, w - 48);
  if (sub) {
    g.font = 'bold 30px sans-serif';
    g.fillStyle = border;
    g.fillText(sub, w / 2, h * 0.72, w - 48);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

const mkChecker = (c1, c2, rep = 6) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 256, 256);
  g.fillStyle = c2; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
};

const mkMapTex = () => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d7eaf7'; g.fillRect(0, 0, 1024, 512);
  // stylized continents
  g.fillStyle = '#8ec07c'; g.strokeStyle = '#241726'; g.lineWidth = 5;
  const blobs = [
    [[140, 110], [420, 90], [470, 240], [340, 310], [160, 270]],
    [[470, 120], [880, 110], [920, 330], [720, 390], [500, 310]],
    [[340, 330], [490, 340], [460, 440], [360, 430]],
  ];
  for (const pts of blobs) {
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath(); g.fill(); g.stroke();
  }
  const nodes = [
    [290, 165, 'LATVIA'], [425, 360, 'CYPRUS'], [260, 240, 'SLOVAKIA'],
    [325, 195, 'LITHUANIA'], [345, 275, 'HUNGARY'], [815, 295, 'HONG KONG'],
  ];
  g.strokeStyle = '#d93829'; g.lineWidth = 7; g.setLineDash([14, 10]);
  g.beginPath(); nodes.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.setLineDash([]);
  for (const [x, y, name] of nodes) {
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#241726'; g.font = '900 22px sans-serif'; g.textAlign = 'center';
    g.fillText(name, x, y - 24);
  }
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
  wallCream: texM(P.plaster(8), 2, 2, '#f5ebd6'),
  wallMint: texM(P.plaster(11), 2, 2, '#cde8d8'),
  wallTech: texM(P.plaster(14), 2, 2, '#e8f0fa'),
  wallBurg: texM(P.plaster(17), 2, 2, '#9e3847'),
  wallBank: texM(P.marble(10), 2, 2, '#ece5d6'),
  tileLatvia: toon({ map: mkChecker('#f2ebd9', '#9ec7b8', 7) }),
  tileRest: toon({ map: mkChecker('#f4efe4', '#c9b496', 7) }),
  tileBank: toon({ map: mkChecker('#f0ece2', '#d2c9b8', 8) }),
  tileTech: toon({ map: mkChecker('#edf3fa', '#d7e4f5', 8) }),
  trim: toon({ color: '#fbf7ee' }),
  gold: toon({ color: '#e8bc48' }),
  red: toon({ color: '#d93829' }),
  blue: toon({ color: '#2e6de0' }),
  green: toon({ color: '#39a365' }),
  yellow: toon({ color: '#f2c14e' }),
  purple: toon({ color: '#7a52a8' }),
  coral: toon({ color: '#e66a4c' }),
  dark: toon({ color: '#2b2d38' }),
  metal: toon({ color: '#9aa4b2' }),
  paper: toon({ color: '#fffdf7' }),
  cash: toon({ color: '#64b868' }),
  cloth: toon({ color: '#fffbf2' }),
  leaf: toon({ color: '#459449' }),
  pot: toon({ color: '#c4653f' }),
  glass: new THREE.MeshBasicMaterial({ color: '#bce3ff', transparent: true, opacity: 0.35 }),
  glowCyan: new THREE.MeshBasicMaterial({ color: '#6ee2ff' }),
  glowGold: new THREE.MeshBasicMaterial({ color: '#ffe57f' }),
  glowRed: new THREE.MeshBasicMaterial({ color: '#ff4747' }),
  glowBlue: new THREE.MeshBasicMaterial({ color: '#3b82ff' }),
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
const box = (w, h, d, mat, x, y, z, parent = scene, opts = {}) =>
  add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent, opts);
const cyl = (rt, rb, h, seg, mat, x, y, z, parent = scene, opts = {}) =>
  add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, opts);
const sph = (r, mat, x, y, z, parent = scene, opts = {}) =>
  add(new THREE.SphereGeometry(r, 14, 12), mat, x, y, z, parent, opts);

const addRoom = (ox, floorMat, wallMat, trimCol = M.trim, w = 16, h = 7.5, d = 14) => {
  const g = new THREE.Group(); g.position.set(ox, 0, 0); scene.add(g);
  box(w, 0.2, d, floorMat, 0, -0.1, 0, g, { cast: false });
  // back wall + left/right walls + ceiling
  box(w, h, 0.3, wallMat, 0, h / 2, -d / 2, g, { cast: false });
  box(0.3, h, d, wallMat, -w / 2, h / 2, 0, g, { cast: false });
  box(0.3, h, d, wallMat, w / 2, h / 2, 0, g, { cast: false });
  box(w, 0.3, d, trimCol, 0, h, 0, g, { cast: false });
  // baseboards + crown molding
  box(w - 0.3, 0.35, 0.12, trimCol, 0, 0.18, -d / 2 + 0.18, g);
  box(w - 0.3, 0.3, 0.16, trimCol, 0, h - 0.25, -d / 2 + 0.2, g);
  box(0.12, 0.35, d - 0.3, trimCol, -w / 2 + 0.18, 0.18, 0, g);
  box(0.12, 0.35, d - 0.3, trimCol, w / 2 - 0.18, 0.18, 0, g);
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

const addDesk = (x, z, parent, topMat = M.woodDark, w = 2.6, d = 1.2) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(w, 0.12, d, topMat, 0, 0.86, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    box(0.12, 0.84, 0.12, M.dark, sx * (w / 2 - 0.14), 0.42, sz * (d / 2 - 0.14), g);
  return g;
};

const addWindow = (x, y, z, parent, w = 2.8, h = 2.4) => {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  box(w, h, 0.08, new THREE.MeshBasicMaterial({ color: '#7cc6ff' }), 0, 0, 0, g, { cast: false });
  // frame + mullions
  box(w + 0.2, 0.14, 0.22, M.trim, 0, h / 2, 0.06, g);
  box(w + 0.2, 0.18, 0.28, M.trim, 0, -h / 2, 0.08, g);
  box(0.14, h, 0.22, M.trim, -w / 2, 0, 0.06, g);
  box(0.14, h, 0.22, M.trim, w / 2, 0, 0.06, g);
  box(0.08, h, 0.14, M.trim, 0, 0, 0.06, g);
  box(w, 0.08, 0.14, M.trim, 0, 0, 0.06, g);
  return g;
};

// ---------- lights & sky ----------
const hemi = new THREE.HemisphereLight('#d8e8ff', '#a89680', 1.25); scene.add(hemi);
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
// WORLD: 5 DENSE INKED 3D SETS (x = 0, 40, 80, 120, 160)
// =====================================================================

// ---------- SET 0 (x = 0): LITHUANIA APARTMENT ----------
const set0 = addRoom(0, M.wood, M.wallCream, M.trim, 14, 7.0, 12);
addWindow(-3.4, 3.3, -5.82, set0, 3.2, 2.6);
// animated clouds visible in window
const winClouds = [];
for (let i = 0; i < 3; i++) {
  const cl = sph(0.42 + i * 0.06, M.paper, -4.4 + i * 1.1, 3.6 + (i % 2) * 0.35, -5.80, set0, { cast: false });
  cl.scale.set(1.5, 0.7, 0.12); winClouds.push(cl);
}
// wall signs & colorful accent panels (4+ hue families + strong left/right orbit contrast)
box(3.4, 1.35, 0.12, new THREE.MeshBasicMaterial({ map: mkSign('#fff3c4', '#c9382b', 'ZERO CODING SKILLS', 'PRINTER + RUBBER STAMP ONLY') }), 2.2, 3.9, -5.8, set0);
box(2.2, 0.9, 0.1, new THREE.MeshBasicMaterial({ map: mkSign('#d9f2e6', '#2c5f6e', 'VILNIUS, 2013', 'HQ (MY BEDROOM)') }), -3.4, 5.2, -5.8, set0);
box(3.8, 3.6, 0.14, M.blue, 4.9, 2.6, -5.82, set0);
box(3.4, 2.8, 0.14, M.coral, -5.8, 4.6, -1.8, set0, { ry: Math.PI / 2 });
box(3.6, 3.2, 0.14, M.green, 6.8, 2.4, -1.2, set0, { ry: Math.PI / 2 });

// desk + glowing laptop + chunky 3D printer
addDesk(0, -1.2, set0, M.woodDark, 3.2, 1.3);
// laptop
box(0.85, 0.05, 0.6, M.metal, -0.5, 0.95, -1.1, set0);
box(0.85, 0.58, 0.05, M.dark, -0.5, 1.24, -1.38, set0, { rx: -0.18 });
const laptopScr = box(0.76, 0.48, 0.02, M.glowCyan, -0.5, 1.24, -1.35, set0, { rx: -0.18, cast: false });
// chunky 3D printer
box(1.05, 0.55, 0.78, M.paper, 0.85, 1.2, -1.2, set0);
box(0.9, 0.12, 0.4, M.dark, 0.85, 1.5, -1.2, set0);
box(0.75, 0.04, 0.5, M.paper, 0.85, 1.05, -0.7, set0); // output tray
// bookshelf left
box(1.8, 3.6, 0.6, M.woodDark, -5.8, 1.8, -3.8, set0, { ry: Math.PI / 2 });
const bookCols = [M.red, M.blue, M.yellow, M.green, M.purple, M.coral];
for (let r = 0; r < 3; r++) for (let b = 0; b < 5; b++) {
  box(0.16, 0.52, 0.42, bookCols[(r * 5 + b) % bookCols.length], -5.55, 0.7 + r * 1.05, -4.4 + b * 0.28, set0);
}
addPlant(4.8, 0, -4.4, set0);
// animated 3D hero rubber stamp on desk
const heroStamp = new THREE.Group(); heroStamp.position.set(0.15, 1.0, -0.8); set0.add(heroStamp);
box(0.5, 0.16, 0.34, M.red, 0, 0.08, 0, heroStamp);
cyl(0.09, 0.12, 0.35, 10, M.wood, 0, 0.32, 0, heroStamp);
sph(0.14, M.wood, 0, 0.52, 0, heroStamp);
// foreground parallax clutter (mug + stack of books near camera)
box(0.7, 0.45, 0.5, M.coral, -2.1, 0.23, 2.2, set0, { ry: 0.25 });
box(0.65, 0.35, 0.48, M.blue, -2.05, 0.62, 2.18, set0, { ry: -0.15 });
cyl(0.16, 0.14, 0.32, 10, M.yellow, 2.3, 0.16, 2.1, set0);

// ---------- SET 1 (x = 40): LATVIA SHELL-COMPANY OFFICE ----------
const set1 = addRoom(40, M.tileLatvia, M.wallMint, M.trim, 14, 7.2, 12);
box(5.6, 1.6, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#fff9e6', '#1e4d6b', 'QUANTA COMPUTER', 'LATVIA BRANCH (DEFINITELY REAL)') }), 0, 4.4, -5.8, set1);
addWindow(4.6, 3.2, -5.82, set1, 2.4, 2.4);
addDesk(0, -1.6, set1, M.wood, 3.6, 1.2);
// brass banker lamp
cyl(0.18, 0.22, 0.08, 10, M.gold, -1.2, 0.96, -1.6, set1);
cyl(0.04, 0.04, 0.45, 8, M.gold, -1.2, 1.2, -1.6, set1);
box(0.45, 0.18, 0.25, M.green, -1.2, 1.46, -1.6, set1);
// tall filing cabinets
for (let i = 0; i < 3; i++) {
  box(1.1, 2.8, 0.9, M.metal, -5.2 + i * 1.25, 1.4, -5.0, set1);
  for (let d = 0; d < 3; d++) box(0.88, 0.72, 0.08, M.paper, -5.2 + i * 1.25, 0.6 + d * 0.88, -4.52, set1);
}
addPlant(5.2, 0, -4.5, set1);
addPlant(-5.5, 0, 1.5, set1);
// spinning 3D ceiling fan
const fan1 = new THREE.Group(); fan1.position.set(0, 6.4, -0.5); set1.add(fan1);
cyl(0.12, 0.12, 0.7, 8, M.dark, 0, 0.35, 0, fan1);
for (let i = 0; i < 4; i++) {
  const bl = box(2.1, 0.06, 0.34, M.woodDark, Math.cos(i * Math.PI / 2) * 1.15, 0, Math.sin(i * Math.PI / 2) * 1.15, fan1);
  bl.rotation.y = -i * Math.PI / 2;
}
// foreground pillars for parallax
box(0.45, 7.0, 0.45, M.trim, -3.4, 3.5, 2.8, set1);
box(0.45, 7.0, 0.45, M.trim, 3.4, 3.5, 2.8, set1);

// ---------- SET 2 (x = 80): SILICON VALLEY TECH HQ ----------
const set2 = addRoom(80, M.tileTech, M.wallTech, M.trim, 16, 7.5, 13);
box(5.8, 1.5, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#ffffff', '#2e6de0', 'SILICON VALLEY FINANCE', 'AUTO-PAYING PDFs SINCE 2013') }), 0, 4.8, -6.3, set2);
// colorful accent panels (Google + Facebook palette: red, yellow, green, blue!)
box(1.6, 3.2, 0.12, M.red, -6.2, 2.2, -6.28, set2);
box(1.6, 3.2, 0.12, M.yellow, -4.4, 2.2, -6.28, set2);
box(1.6, 3.2, 0.12, M.green, 4.4, 2.2, -6.28, set2);
box(1.6, 3.2, 0.12, M.blue, 6.2, 2.2, -6.28, set2);
// dual finance desks with giant glowing wire monitors
addDesk(-2.4, -1.6, set2, M.paper, 2.8, 1.2);
addDesk(2.4, -1.6, set2, M.paper, 2.8, 1.2);
box(1.6, 1.0, 0.1, M.dark, -2.4, 1.55, -1.9, set2);
const monG = box(1.48, 0.88, 0.04, new THREE.MeshBasicMaterial({ map: mkSign('#102820', '#5df28f', 'WIRE SENT!', '$23,000,000 -> QUANTA', '#5df28f') }), -2.4, 1.55, -1.83, set2, { cast: false });
box(1.6, 1.0, 0.1, M.dark, 2.4, 1.55, -1.9, set2);
const monF = box(1.48, 0.88, 0.04, new THREE.MeshBasicMaterial({ map: mkSign('#101d38', '#6ee2ff', 'WIRE SENT!', '$99,000,000 -> QUANTA', '#6ee2ff') }), 2.4, 1.55, -1.83, set2, { cast: false });
// server racks with blinking LEDs
const leds = [];
for (const sx of [-6.8, 6.8]) {
  box(1.1, 4.2, 1.1, M.dark, sx, 2.1, -2.4, set2);
  for (let k = 0; k < 5; k++) {
    leds.push(box(0.16, 0.12, 0.08, k % 2 ? M.glowGreen : M.glowCyan, sx, 0.8 + k * 0.7, -1.82, set2, { cast: false }));
  }
}
addPlant(0, 0, -4.8, set2);
// foreground glass partition frame for edge parallax
box(0.18, 6.5, 0.18, M.metal, -5.4, 3.25, 2.8, set2);
box(0.18, 6.5, 0.18, M.metal, 5.4, 3.25, 2.8, set2);

// ---------- SET 3 (x = 120): FANCY LOBSTER RESTAURANT (Analogy Set, Rule 49) ----------
const set3 = addRoom(120, M.tileRest, M.wallBurg, M.gold, 15, 7.5, 13);
box(5.4, 1.45, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#2a151c', '#e8bc48', 'LE BILLIONAIRE', 'LOBSTER DINNER — $50,000', '#ffe9a8') }), 0, 4.8, -6.3, set3);
// swaying brass chandelier
const chand = new THREE.Group(); chand.position.set(0, 6.2, -1.0); set3.add(chand);
cyl(0.05, 0.05, 1.3, 8, M.gold, 0, 0.65, 0, chand);
cyl(1.1, 1.1, 0.12, 16, M.gold, 0, 0, 0, chand);
for (let i = 0; i < 6; i++) {
  const a = i * Math.PI / 3;
  sph(0.16, M.glowGold, Math.cos(a) * 1.05, 0.18, Math.sin(a) * 1.05, chand, { cast: false });
}
// dining tables with white tablecloths + 3D red lobsters on silver platters
const mkTable = (tx, tz) => {
  const tg = new THREE.Group(); tg.position.set(tx, 0, tz); set3.add(tg);
  cyl(0.14, 0.35, 0.9, 10, M.woodDark, 0, 0.45, 0, tg);
  cyl(1.15, 1.25, 0.6, 16, M.cloth, 0, 0.95, 0, tg);
  // silver platter + 3D red lobster
  cyl(0.42, 0.36, 0.06, 12, M.metal, 0, 1.28, 0, tg);
  sph(0.22, M.red, 0, 1.42, 0, tg);
  sph(0.14, M.red, 0.22, 1.42, 0.08, tg);
  sph(0.14, M.red, -0.22, 1.42, 0.08, tg);
  // wine bottle
  cyl(0.06, 0.09, 0.42, 8, M.green, 0.6, 1.46, -0.3, tg);
  return tg;
};
mkTable(0, -1.2);
mkTable(-4.2, -3.5);
mkTable(4.2, -3.5);
// foreground velvet rope + brass stanchions for parallax
for (const sx of [-2.8, 2.8]) {
  cyl(0.06, 0.06, 1.2, 8, M.gold, sx, 0.6, 2.6, set3);
  sph(0.12, M.gold, sx, 1.25, 2.6, set3);
}
box(5.6, 0.09, 0.09, M.red, 0, 1.02, 2.6, set3);

// ---------- SET 4 (x = 160): EUROPEAN BANK + 6-COUNTRY MAP + FBI RAID FINALE ----------
const set4 = addRoom(160, M.tileBank, M.wallBank, M.gold, 16, 7.6, 13);
// giant 6-country money map on back wall
box(7.8, 3.8, 0.16, new THREE.MeshBasicMaterial({ map: mkMapTex() }), 0, 3.8, -6.28, set4);
box(4.8, 1.0, 0.14, new THREE.MeshBasicMaterial({ map: mkSign('#1e2d4d', '#f2c14e', '6-COUNTRY WIRE EXPRESS', 'LATVIA · CYPRUS · HONG KONG', '#fff3c4') }), 0, 6.25, -6.26, set4);
// marble bank counter
box(5.6, 1.15, 1.1, M.woodDark, 0, 0.58, -2.0, set4);
box(5.8, 0.14, 1.25, M.trim, 0, 1.18, -2.0, set4);
for (let i = -2; i <= 2; i++) cyl(0.05, 0.05, 1.1, 8, M.gold, i * 1.1, 1.75, -1.65, set4);
// heavy oak door on the right that KICKS OPEN during FBI raid
const raidDoor = new THREE.Group(); raidDoor.position.set(4.8, 0, -2.8); set4.add(raidDoor);
box(1.9, 3.6, 0.22, M.woodDark, -0.95, 1.8, 0, raidDoor);
sph(0.1, M.gold, -1.65, 1.7, 0.16, raidDoor);
// FBI red/blue flashing beacons
const fbiRed = sph(0.28, M.glowRed, 5.2, 5.2, -2.5, set4, { cast: false });
const fbiBlue = sph(0.28, M.glowBlue, -5.2, 5.2, -2.5, set4, { cast: false });
// GIANT FINALE 3D RUBBER STAMP + "5 YEARS / GUILTY" COURT DOCUMENT
const giantDoc = box(3.6, 0.08, 2.5, new THREE.MeshBasicMaterial({ map: mkSign('#fffdf5', '#c92a2a', '5 YEARS PRISON', '$122M FAKE INVOICE CASE', '#c92a2a') }), 0, 1.28, -2.0, set4);
giantDoc.rotation.x = -Math.PI / 2; giantDoc.visible = false;
const giantStamp = new THREE.Group(); giantStamp.position.set(0, 3.2, -2.0); set4.add(giantStamp);
box(1.8, 0.45, 1.1, M.red, 0, 0.22, 0, giantStamp);
cyl(0.26, 0.36, 1.1, 12, M.wood, 0, 0.95, 0, giantStamp);
sph(0.45, M.wood, 0, 1.62, 0, giantStamp);
giantStamp.visible = false;

// ---------- SHARED 3D FX POOL (REAL 3D GEOMETRY, RULE D22b) ----------
const fxPapers = [], fxCash = [], fxDust = [];
for (let i = 0; i < 18; i++) {
  const p = box(0.55, 0.03, 0.72, M.paper, 0, -20, 0, scene);
  p.visible = false; fxPapers.push(p);
}
for (let i = 0; i < 24; i++) {
  const c = box(0.48, 0.12, 0.24, i % 3 === 0 ? M.gold : M.cash, 0, -20, 0, scene);
  c.visible = false; fxCash.push(c);
}
for (let i = 0; i < 16; i++) {
  const d = add(new THREE.IcosahedronGeometry(0.25, 0), M.paper, 0, -20, 0, scene);
  d.visible = false; fxDust.push(d);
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
    // fog: false guarantees scene lights/fog NEVER tint white character faces (Rule D20)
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
  sat: { value: 1.06 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.16 }, flash: { value: 0 }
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

const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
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
  inkU.sat.value = L.sat ?? 1.06;
  inkU.vig.value = L.vig ?? 0.16;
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
  // Living environment (Layer F) — always alive!
  winClouds.forEach((cl, i) => { cl.position.x = -4.6 + ((t * 0.45 + i * 1.1) % 3.4); });
  fan1.rotation.y = t * 5.2;
  chand.rotation.z = Math.sin(t * 1.8) * 0.08;
  leds.forEach((ld, i) => { ld.visible = ((f + i * 5) % 14) < 9; });
  laptopScr.material.color.setHSL(0.54 + Math.sin(t * 4) * 0.04, 0.85, 0.68);

  // Hero stamp slam animation on desk
  const slam = W_.stampSlam || 0;
  heroStamp.position.y = 1.0 + Math.abs(Math.sin(slam * Math.PI)) * 0.75;
  heroStamp.rotation.z = Math.sin(slam * Math.PI) * 0.25;

  // Raid door breach + FBI beacons
  raidDoor.rotation.y = -(W_.doorOpen || 0) * 1.75;
  const fbiOn = !!W_.fbiFlash;
  fbiRed.visible = fbiOn && (f % 8 < 4);
  fbiBlue.visible = fbiOn && (f % 8 >= 4);

  // Finale giant stamp + court doc
  giantDoc.visible = !!W_.finale;
  giantStamp.visible = !!W_.finale;
  if (W_.finale) {
    const k = Math.min(1, Math.max(0, W_.finaleSlam ?? 1));
    giantStamp.position.y = 4.5 - k * 3.12;
    giantStamp.rotation.z = (1 - k) * 0.35;
  }

  // 3D FX: flying papers, cash rain, dust bursts
  const ox = W_.fxOriginX ?? 0;
  fxPapers.forEach((p, i) => {
    const on = (W_.papers || 0) > i;
    p.visible = on;
    if (!on) return;
    const ph = (t * 1.6 + i * 0.37) % 2.4;
    p.position.set(
      ox + Math.sin(t * 2.1 + i * 1.7) * 3.8,
      0.8 + ((ph * 2.4) % 4.5),
      -2.2 + Math.cos(t * 1.9 + i * 1.3) * 2.8
    );
    p.rotation.set(t * 3.1 + i, t * 2.4 + i * 0.7, Math.sin(t * 4 + i) * 0.8);
  });
  fxCash.forEach((c, i) => {
    const on = (W_.cash || 0) > i;
    c.visible = on;
    if (!on) return;
    const ph = (t * 1.9 + i * 0.29) % 2.5;
    c.position.set(
      ox + Math.sin(i * 2.3 + t * 1.7) * 4.2,
      5.6 - ph * 2.2,
      -2.4 + Math.cos(i * 1.9 + t * 1.4) * 3.0
    );
    c.rotation.set(t * 3.5 + i, t * 2.8 + i, t * 2.1);
  });
  fxDust.forEach((d, i) => {
    const on = (W_.dust || 0) > i;
    d.visible = on;
    if (!on) return;
    const a = i * (Math.PI * 2 / 16) + t * 2.4;
    const r = 0.6 + ((t * 2.8 + i * 0.17) % 2.8);
    d.position.set(ox + Math.cos(a) * r, 0.4 + ((t * 1.8 + i * 0.23) % 2.4), -1.8 + Math.sin(a) * r * 0.6);
    const sc = 0.5 + Math.sin(t * 5 + i) * 0.35;
    d.scale.setScalar(Math.max(0.15, sc));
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
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  // pass C: ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.3; inkU.flash.value = C.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // pass D: lens DOF
  dofU.focus.value = D.focus; dofU.cinf.value = FAST ? 0 : D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
