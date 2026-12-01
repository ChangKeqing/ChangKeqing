// 二十四节气立体书 · scene.js: one village, four seasons. ?term=lichun|xiazhi|qiufen|dongzhi picks the page (default:
// the page nearest today). Every piece here is designed for this book; harness.js and lib/ are the papercraft kit.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { TERMS, ORDER, nearestTerm } from './terms.js';

const Q = new URLSearchParams(location.search);
const TERM = TERMS[Q.get('term')] ? Q.get('term') : nearestTerm();
const D = P2.draw2;

// ---- 1. palettes: one per page, derived from its season (never the example's) -----------------------------------
// roles: ground light/dark washes, path, lead family (leaves / blossom / grain / snow), two accents, ink, wall, roof
const PAL = {
  lichun: { ground: '#d5d6b2', washes: ['#c9cfa0', '#dcd9b8', '#cfd3a8', '#e2dcc0'], path: '#e9e0c6', ink: '#3b2a26',
    wall: '#efe7d6', roof: '#59606c', wood: '#7a4a32', water: '#86b4b0', waterDeep: '#5f9894', ice: '#eef0ea',
    leaf: ['#9bb562', '#b8c874', '#7f9e4c'], blossom: ['#eea3b1', '#d9788e', '#f6c9cf'], accent: '#c8402e', gold: '#e0b04a',
    bush: ['#8fa85a', '#a8b86c'], stone: '#a9a495', field: '#b99a6c', shoot: '#86a64e' },
  xiazhi: { ground: '#c8cd98', washes: ['#b9c487', '#cdd29c', '#bfc98e', '#d8d6a8'], path: '#e6dcbf', ink: '#2f2a22',
    wall: '#f0e8d6', roof: '#4f5866', wood: '#6e4630', water: '#78aea4', waterDeep: '#4f8f88', ice: null,
    leaf: ['#5f8f48', '#7aa556', '#4a7a3e'], blossom: ['#f1a6b6', '#de7d95', '#fbe3e4'], accent: '#d4452e', gold: '#e8c04a',
    bush: ['#5f9050', '#7fa25a'], stone: '#a09c8a', field: '#7aa856', shoot: '#5c8f3e' },
  qiufen: { ground: '#d9c89a', washes: ['#d4bf86', '#e0d2a4', '#cdb57c', '#e6d8ae'], path: '#efe3c4', ink: '#3a2414',
    wall: '#f1e6d0', roof: '#5a5c66', wood: '#7e4a2c', water: '#7fa8a0', waterDeep: '#5a8a82', ice: null,
    leaf: ['#dd8a34', '#e9b444', '#c7582e'], blossom: ['#e9603a', '#f08a3c', '#fbd36a'], accent: '#2f7a70', gold: '#e2b23e',
    bush: ['#b8902e', '#c46a34'], stone: '#a8977c', field: '#e2b648', shoot: '#c79a32' },
  dongzhi: { ground: '#e4e7ec', washes: ['#d8dde8', '#eceef2', '#dfe2ec', '#f2f2f2'], path: '#d3d4dc', ink: '#2c2a36',
    wall: '#efe9dc', roof: '#4c5260', wood: '#6a4230', water: '#b8cbe0', waterDeep: '#93abc8', ice: '#e8eef6',
    leaf: ['#4d6e5c', '#5f826c', '#3c5a4c'], blossom: ['#c8344a', '#e05a6a', '#f4c8cc'], accent: '#c8302c', gold: '#f2c04e',
    bush: ['#5c7a68', '#6f8a74'], stone: '#9c9aa4', field: '#d4d8e2', shoot: '#9aa0ae', snow: '#f6f7fb' },
}[TERM];

// ---- 2. light and lens: each page its own (lights.json starting values, tuned per season) ----------------------
const MY_MOODS = {
  ...MOODS,
  snowdusk: { key: '#ffc39a', ki: 3.0, dir: [-0.86, 0.42, 0.5], fill: '#8e9ad6', fi: 1.25, sky: '#c4cbeb', skyG: '#6c6a92', si: 1.0, leak: '#4a54a0', glow: 1.25, lamp: 5.5,
    post: { exposure: 1.0, tint: [1.0, 0.98, 1.02], saturation: 1.02, haze: '#aab2d6', hazeStart: 26, hazeEnd: 84, hazeAmount: 0.35, vignette: 0.12, vignetteColor: '#1a1e3c', shadowTint: '#2e3878' } },
  harvest: { key: '#ffc68a', ki: 3.3, dir: [-0.85, 0.55, 0.5], fill: '#bcbcd6', fi: 0.85, sky: '#ffe4c0', skyG: '#8a7660', si: 0.42, leak: '#8c4a2a',
    post: { exposure: 0.9, tint: [1.02, 0.99, 0.97], saturation: 1.0, haze: '#e8c48a' } },
};
const LIGHT = {
  lichun: { key: '#fff0dc', keyIntensity: 3.0, fill: '#e8ecda', fillIntensity: 0.85, sky: '#f6f4e2', leak: '#6c7a3a' },
  xiazhi: { key: '#fff3d6', keyIntensity: 3.2, keyDir: [-0.75, 1.05, 0.55], fill: '#eaf0d8', fillIntensity: 0.85, sky: '#fbf6e0', leak: '#4e6e34' },
  qiufen: { leak: '#8c4a2a' },
  dongzhi: { leak: '#4a54a0' },
}[TERM];
const MOOD = { lichun: null, xiazhi: null, qiufen: 'harvest', dongzhi: 'snowdusk' }[TERM];

// the leading line: a stone-slab path from the bottom right to the top left, bending twice in frame
const pathX = (z) => 5 + z * 0.65 + Math.sin(z * 0.13 + 1) * 2.4 + Math.sin(z * 0.21 + 0.4) * 2.6;
const H = createHarness({ ground: PAL.ground, stock: TERM === 'dongzhi' ? '#eef1f6' : '#f7f0e2', view: { pitch: 47, dist: 64, target: [1, 1.5, -7] },
  light: LIGHT, moods: MY_MOODS, mood: MOOD, autoOpen: false, subject: [0, -6], flapVoicing: null });
const { flags } = H;

// the page's water (or field) on the right of the path
const WATER = {
  lichun: { kind: 'stream' },
  xiazhi: { kind: 'pond', x: pathX(-7) + 12.5, z: -7, rx: 9, rz: 5 },
  qiufen: null,
  dongzhi: { kind: 'pond', x: pathX(-8) + 12, z: -8.5, rx: 7.5, rz: 4.2, frozen: true },
}[TERM];
const streamX = (z) => 30 + z * 0.9 + Math.sin(z * 0.17 + 0.6) * 2.6;   // 立春: a thawing stream on the right
const pondPts = (W, k, n = 44) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, w = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2); return [W.x + Math.cos(a) * W.rx * k * w, W.z + Math.sin(a) * W.rz * k * w]; });
const inPond = (x, z, k = 1) => WATER?.kind === 'pond' && ((x - WATER.x) / (WATER.rx * k)) ** 2 + ((z - WATER.z) / (WATER.rz * k)) ** 2 < 1;
// paddies / fields on the right, far and near (夏至 green water paddies, 秋分 golden rice, 立春 ploughed rows)
const FIELDS = {
  lichun: [[20, -24, 13, 8, 0.25], [24, 2, 10, 7, -0.2]],
  xiazhi: [[24, -25, 12, 8, 0.2], [30, 4, 11, 7, -0.25], [-24, 5, 10, 6, 0.3]],
  qiufen: [[14, -21, 14, 9, 0.2], [20, -6, 13, 8, -0.15], [26, 7, 12, 7, 0.1], [-25, 6, 10, 6, 0.3]],
  dongzhi: [[22, -26, 12, 8, 0.2]],
}[TERM];

// ---- 3. the printed ground -----------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes(PAL.washes);
  const curve = (x, z, l, up, col, w) => { g.strokeStyle = col; g.lineWidth = w * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - up, X(x) + l / 2, Z(z)); g.stroke(); };
  // fields: torn sheets with rows printed across them
  for (const [fx, fz, fw, fd, fa] of FIELDS) {
    const ca = Math.cos(fa), sa = Math.sin(fa), corner = ([u, v]) => [fx + u * ca - v * sa, fz + u * sa + v * ca];
    const rect = [[-fw / 2, -fd / 2], [fw / 2, -fd / 2], [fw / 2, fd / 2], [-fw / 2, fd / 2]].map(corner);
    const wet = TERM === 'xiazhi' && fx > 0;
    torn(rect, wet ? P2.rgba(PAL.water, 0.85) : P2.rgba(PAL.field, 0.85));
    g.save(); g.translate(X(fx), Z(fz)); g.rotate(fa);
    for (let v = -fd / 2 + 0.6; v < fd / 2 - 0.3; v += 0.85) for (let u = -fw / 2 + 0.5; u < fw / 2 - 0.4; u += TERM === 'dongzhi' ? 99 : 0.7) {
      const px = u * ppu, py = v * ppu;
      if (TERM === 'lichun') { g.fillStyle = P2.rgba(PAL.shoot, 0.85); P2.fillLeaf(g, px, py, 0.4 * ppu, -1.4 - rnd() * 0.3, 0.35); P2.fillLeaf(g, px, py, 0.32 * ppu, -1.9 + rnd() * 0.3, 0.35); }
      else if (wet) { g.fillStyle = rnd() < 0.5 ? '#5f9446' : '#78a850'; for (let q = 0; q < 3; q++) P2.fillLeaf(g, px, py, (0.45 + rnd() * 0.15) * ppu, -Math.PI / 2 + (q - 1) * 0.45, 0.25); }
      else { g.fillStyle = rnd() < 0.5 ? P2.shade(PAL.field, -0.25) : P2.shade(PAL.field, 0.15); for (let q = 0; q < 3; q++) P2.fillLeaf(g, px, py, (0.4 + rnd() * 0.15) * ppu, -Math.PI / 2 + (q - 1) * 0.5, 0.3); }
    }
    if (TERM === 'dongzhi') { g.strokeStyle = P2.rgba('#aab4c8', 0.5); g.lineWidth = 0.12 * ppu; for (let v = -fd / 2 + 0.7; v < fd / 2; v += 1.1) { g.beginPath(); g.moveTo(-fw / 2 * ppu + 8, v * ppu); g.lineTo(fw / 2 * ppu - 8, (v + 0.2) * ppu); g.stroke(); } }
    g.restore();
    // a raised earth bund round the field: a pale torn rim strip
    if (wet) { g.strokeStyle = P2.rgba('#a89a6a', 0.6); g.lineWidth = 0.35 * ppu; g.beginPath(); rect.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.stroke(); }
  }
  // water
  if (WATER?.kind === 'stream') {
    torn(band(streamX, (z) => 3.0 + Math.sin(z * 0.4) * 0.2), '#efe8d2');
    torn(band(streamX, (z) => 2.4 + Math.sin(z * 0.3 + 1) * 0.2), PAL.water, 'rgba(250,246,230,0.4)');
    ribbon(streamX, 2.1, P2.rgba(PAL.waterDeep, 0.5), undefined, undefined, 0.4);
    // thawing ice floes (鱼陟负冰): pale torn plates along the banks
    for (let k = 0; k < 46; k++) {
      const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0), x = streamX(z) + (rnd() - 0.5) * 3.4, s = 0.4 + rnd() * 0.7;
      torn(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283 + rnd() * 0.4; return [x + Math.cos(a) * s * 1.4, z + Math.sin(a) * s * 0.8]; }), P2.rgba(PAL.ice, 0.92), 'rgba(255,255,255,0.8)');
    }
    for (let k = 0; k < 120; k++) { const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0); curve(streamX(z) + (rnd() - 0.5) * 3.4, z, (0.5 + rnd()) * ppu, 0.1 * ppu, P2.rgba('#f4f0e0', 0.8), 0.1); }
  }
  if (WATER?.kind === 'pond') {
    torn(pondPts(WATER, 1.12), WATER.frozen ? '#f4f6fa' : '#ece4c8');
    torn(pondPts(WATER, 1.0), WATER.frozen ? PAL.ice : PAL.water, 'rgba(255,250,236,0.45)');
    torn(pondPts(WATER, 0.62), P2.rgba(PAL.waterDeep, WATER.frozen ? 0.35 : 0.5), 'rgba(0,0,0,0)');
    if (WATER.frozen) {   // ice: white crack lines, skate curls
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 0.09 * ppu;
      for (let k = 0; k < 16; k++) { let x = WATER.x + (rnd() - 0.5) * WATER.rx * 1.2, z = WATER.z + (rnd() - 0.5) * WATER.rz * 1.2; g.beginPath(); g.moveTo(X(x), Z(z)); for (let s = 0; s < 4; s++) { x += (rnd() - 0.5) * 2.2; z += (rnd() - 0.5) * 1.2; g.lineTo(X(x), Z(z)); } if (inPond(x, z, 0.95)) g.stroke(); }
      g.strokeStyle = P2.rgba('#8ea4c4', 0.5); g.lineWidth = 0.07 * ppu;
      for (let k = 0; k < 5; k++) { const x = WATER.x + (rnd() - 0.5) * WATER.rx, z = WATER.z + (rnd() - 0.5) * WATER.rz; g.beginPath(); g.ellipse(X(x), Z(z), (1 + rnd()) * ppu, (0.5 + rnd() * 0.4) * ppu, rnd(), 0, 5); g.stroke(); }
    } else {
      for (let k = 0; k < 60; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.9; curve(WATER.x + Math.cos(a) * WATER.rx * r, WATER.z + Math.sin(a) * WATER.rz * r, (0.4 + rnd() * 0.7) * ppu, 0.1 * ppu, P2.rgba('#f4f0e0', 0.8), 0.1); }
      // lotus pads printed flat on the water (the standing leaves rise above them)
      for (let k = 0; k < 26; k++) {
        const a = rnd() * 6.283, r = 0.25 + rnd() * 0.65, x = WATER.x + Math.cos(a) * WATER.rx * r, z = WATER.z + Math.sin(a) * WATER.rz * r, rr = (0.45 + rnd() * 0.35) * ppu;
        g.fillStyle = rnd() < 0.5 ? '#4f8a48' : '#6aa258'; g.beginPath(); g.moveTo(X(x), Z(z)); g.arc(X(x), Z(z), rr, a, a + 5.8); g.closePath(); g.fill();
        g.strokeStyle = P2.rgba('#2f5e34', 0.5); g.lineWidth = 1.2; for (let s = 0; s < 5; s++) { const b = a + s * 1.2; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x) + Math.cos(b) * rr * 0.85, Z(z) + Math.sin(b) * rr * 0.85); g.stroke(); }
      }
    }
  }
  // the stone-slab path: a torn pale strip, then printed slabs laid across it
  torn(band(pathX, (z) => 1.5 + Math.sin(z * 0.5) * 0.12), PAL.path);
  for (const sd of [-1, 1]) ribbon((z) => pathX(z) + sd * (1.7 + Math.sin(z * 0.5) * 0.12), 0.36, P2.rgba(P2.shade(PAL.ground, -0.2), 0.3), undefined, undefined, 0.15);
  if (TERM === 'dongzhi') for (let z = H.bounds.z0, k = 0; z < H.bounds.z1; z += 0.55, k++) {
    const x = pathX(z) + (k % 2 ? 0.35 : -0.35) + Math.sin(z * 0.7) * 0.4;
    g.fillStyle = P2.rgba('#8f98b8', 0.45); g.beginPath(); g.ellipse(X(x), Z(z), 0.16 * ppu, 0.26 * ppu, 0, 0, 7); g.fill();
  }
  for (let z = H.bounds.z0; TERM !== 'dongzhi' && z < H.bounds.z1; z += 1.05 + rnd() * 0.2) {
    const x = pathX(z), dx = pathX(z + 0.5) - pathX(z - 0.5), a = Math.atan2(1, dx) + Math.PI / 2, w = (1.1 + rnd() * 0.25) * ppu, d = (0.42 + rnd() * 0.1) * ppu;
    g.save(); g.translate(X(x + (rnd() - 0.5) * 0.3), Z(z)); g.rotate(-a + Math.PI / 2 + (rnd() - 0.5) * 0.15);
    g.fillStyle = P2.shade(PAL.stone, (rnd() - 0.3) * 0.18); g.beginPath(); g.roundRect(-w, -d, 2 * w, 2 * d, 0.12 * ppu); g.fill();
    g.strokeStyle = P2.rgba(P2.shade(PAL.stone, -0.4), 0.45); g.lineWidth = 1.4; g.stroke();
    if (TERM === 'dongzhi') { g.fillStyle = P2.rgba(PAL.snow, 0.8); g.beginPath(); g.ellipse((rnd() < 0.5 ? -1 : 1) * w * 0.75, (rnd() - 0.5) * d, w * 0.55, d * 1.1, 0, 0, 7); g.fill(); }
    g.restore();
  }
  // what lies in the grass: drifts of this season's marks
  drifts((x, y) => {
    const q = rnd();
    if (TERM === 'dongzhi') { g.fillStyle = q < 0.6 ? 'rgba(255,255,255,0.9)' : P2.rgba('#a8b2cc', 0.5); g.beginPath(); g.ellipse(x, y, 2.5 + rnd() * 3, 1.4 + rnd(), 0, 0, 7); g.fill(); return; }
    if (q < 0.7) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? P2.shade(PAL.bush[0], -0.15) : PAL.bush[1], 0.75); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
    else if (TERM === 'qiufen') { g.fillStyle = PAL.leaf[Math.floor(rnd() * 3)]; P2.fillLeaf(g, x, y, 5 + rnd() * 3, rnd() * 6.28, 0.4); }
    else { g.fillStyle = rnd() < 0.5 ? '#f4ead2' : PAL.blossom[TERM === 'lichun' ? 1 : 0]; for (let s = 0; s < 5; s++) { const t = s / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2.2, y + Math.sin(t) * 2.2, 1.6, 0, 7); g.fill(); } }
  });
});

// ---- 4. the pieces: outlines + layered prints, designed for this village -----------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const SNOW = TERM === 'dongzhi';
const snowCap = (P, g, pts) => { if (!SNOW) return; P.layer((gg) => { gg.beginPath(); pts.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); gg.fill(); }, PAL.snow, { lip: 1, shadow: 0.8, shadowColor: 'rgba(60,70,130,0.35)' }); };
const scallopTop = (x0, x1, yTop, depth, n) => {   // a snow cap / blossom band: flat top edge, scalloped lower edge
  const pts = [[x0, yTop]];
  for (let i = 0; i <= n * 6; i++) { const t = i / (n * 6), x = x1 - t * (x1 - x0); pts.push([x, yTop - depth * (0.55 + 0.45 * Math.abs(Math.sin(t * n * Math.PI)))]); }
  pts.push([x1, yTop]); return pts.reverse();
};

// a round-crowned tree (persimmon, ginkgo, camphor, peach): a lobed crown on a tapered trunk; leaves cut and laid in
// two tones, fruit or blossom as the accent layer. A slotted cross (both planes printed).
function roundTree({ h = between(7, 9), w = null, leaf = PAL.leaf, trunk = PAL.wood, accent = null, accentN = 0, blossom = false, bare = false } = {}) {
  w = w ?? h * between(0.74, 0.84);
  const th = h * 0.3, ry = (h - th) / 2, rx = w / 2, cy = th + ry, ph = rnd() * 6.28;
  const lobes = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283 + ph; return [Math.cos(a) * rx * 0.44, cy + Math.sin(a) * ry * 0.4, rx * 0.54, ry * 0.58]; });
  const crown = (g) => { D.ell(g, 0, cy, rx * 0.8, ry * 0.82); for (const [x, y, a, b] of lobes) D.ell(g, x, y, a, b); };
  const trunkPoly = [[-w * 0.075, 0], [w * 0.075, 0], [w * 0.04, th + ry * 0.5], [-w * 0.04, th + ry * 0.5]];
  const pts = P2.roughen(P2.fromDrawing((g) => { D.poly(g, trunkPoly); crown(g); }, { w: w * 1.08, h: h * 1.04, name: 'tree' }), rnd);
  const seed = Math.floor(rnd() * 1e6);
  const paint = (P) => {
    const r = P2.rng(seed);
    P.gradient(P2.shade(leaf[0], 0.08), P2.shade(leaf[0], -0.2), 0.4); P.felt(0.5);
    P.layer((g) => { D.poly(g, trunkPoly.map(([x, y]) => [x, y - (y === 0 ? 1 : 0)])); P2.fillLimb(g, 0, th * 0.9, -w * 0.08, th + ry * 0.4, -w * 0.2, th + ry * 0.7, w * 0.04, w * 0.02); P2.fillLimb(g, 0, th, w * 0.1, th + ry * 0.5, w * 0.22, th + ry * 0.8, w * 0.04, w * 0.02); }, trunk, { lip: 0.8 });
    P.layer((g) => crown(g), leaf[0], { rim: 0.5 });
    const inCrown = () => { const a = r() * 6.283, d = Math.sqrt(r()) * 0.82; return [Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]; };
    P.layer((g) => { for (let i = 0; i < 20; i++) { const [x, y] = inCrown(); P2.fillLeaf(g, x, y, w / 6.5, Math.PI / 2 + (r() - 0.5) * 2.4, 0.32); } }, leaf[1], { depth: 0.8 });
    P.layer((g) => { for (let i = 0; i < 11; i++) { const [x, y] = inCrown(); P2.fillLeaf(g, x, y, w / 7.5, Math.PI / 2 + (r() - 0.5) * 2.6, 0.32); } }, leaf[2], { depth: 0.8 });
    if (blossom) P.layer((g) => { for (let i = 0; i < 22; i++) { const [x, y] = inCrown(); P2.motif.flower(g, x, y, w * 0.06, i % 3 ? PAL.blossom[0] : PAL.blossom[2], PAL.gold); } }, PAL.blossom[0], { depth: 0.7 });
    if (accent) P.layer((g) => { for (let i = 0; i < accentN; i++) { const [x, y] = inCrown(); g.beginPath(); g.arc(x, y, w * 0.05, 0, 7); g.fill(); } }, accent, { depth: 0.8 });
    if (SNOW) snowCap(P, null, scallopTop(-rx * 0.75, rx * 0.75, h * 1.01, ry * 0.4, 5));
    P.innerShade(P2.shade(leaf[0], -0.6), { alpha: 0.3, blurPx: 8 });
  };
  return [pts, paint];
}

// a weeping willow (立春): a crown with hanging strands, each strand cut long and laid with small leaves
function willow({ h = between(8, 9.5) } = {}) {
  const w = h * 0.8, th = h * 0.36, cy = h * 0.78, n = 8;
  const strands = Array.from({ length: n }, (_, i) => { const x = -w * 0.42 + i * w * 0.84 / (n - 1), len = h * (0.36 + 0.16 * Math.sin(i * 1.7 + 1)); return [x, cy - len, w * 0.075]; });
  const crown = (g) => { D.ell(g, 0, cy, w * 0.48, h * 0.2); D.ell(g, -w * 0.18, cy + h * 0.06, w * 0.28, h * 0.15); D.ell(g, w * 0.2, cy + h * 0.05, w * 0.27, h * 0.14); };
  const hang = (g) => { for (const [x, y0, sw] of strands) D.rect(g, x - sw / 2, y0, sw, cy - y0, sw / 2); };
  const trunkPoly = [[-w * 0.07, 0], [w * 0.07, 0], [w * 0.035, cy], [-w * 0.035, cy]];
  const pts = P2.roughen(P2.fromDrawing((g) => { D.poly(g, trunkPoly); crown(g); hang(g); }, { w: w * 1.08, h: h * 1.03, name: 'willow' }), rnd, { amp: 0.04 });
  const seed = Math.floor(rnd() * 1e6);
  return [pts, (P) => {
    const r = P2.rng(seed);
    P.gradient(PAL.leaf[1], P2.shade(PAL.leaf[0], -0.1), 0.2); P.felt(0.5);
    P.layer((g) => D.poly(g, trunkPoly.map(([x, y]) => [x, y === 0 ? -1 : y])), PAL.wood, { lip: 0.8 });
    P.layer((g) => crown(g), PAL.leaf[0], { rim: 0.5 });
    P.layer((g) => hang(g), PAL.leaf[1], { depth: 0.7 });
    P.layer((g) => { for (const [x, y0] of strands) for (let y = y0 + 0.3; y < cy + h * 0.1; y += 0.42) { P2.fillLeaf(g, x, y, 0.42, -Math.PI / 2 - 0.6 + r() * 0.2, 0.32); P2.fillLeaf(g, x, y + 0.2, 0.42, -Math.PI / 2 + 0.6 - r() * 0.2, 0.32); } }, '#c9d47e', { depth: 0.6 });
    P.innerShade(P2.shade(PAL.leaf[0], -0.6), { alpha: 0.28, blurPx: 8 });
  }];
}

// a pine (冬至, and the hills behind the village): 4 tiers, each its own cut layer, snow caps in winter
function pine({ h = between(7.5, 10) } = {}) {
  const w = h * 0.56, tiers = 4, tierPoly = (k) => { const y0 = h * (0.16 + k * 0.19), y1 = y0 + h * 0.36, hw = w / 2 * (1 - k * 0.2); return [[-hw, y0], [hw, y0], [0, y1]]; };
  const trunk = [[-w * 0.07, 0], [w * 0.07, 0], [w * 0.07, h * 0.3], [-w * 0.07, h * 0.3]];
  const pts = P2.roughen(P2.fromDrawing((g) => { D.poly(g, trunk); for (let k = 0; k < tiers; k++) D.poly(g, tierPoly(k)); }, { w: w * 1.08, h: h * 1.12, name: "pine" }), rnd, { amp: 0.03 });
  return [pts, (P) => {
    P.gradient(PAL.leaf[0], P2.shade(PAL.leaf[2], -0.1), 0.2); P.felt(0.5);
    P.layer((g) => D.poly(g, trunk.map(([x, y]) => [x, y === 0 ? -1 : y])), PAL.wood, { lip: 0.8 });
    for (let k = 0; k < tiers; k++) {
      P.layer((g) => D.poly(g, tierPoly(k)), k % 2 ? PAL.leaf[1] : PAL.leaf[0], { rim: 0.6 });
      const [[x0, y0], [x1]] = tierPoly(k);
      P.marks('scallop', { color: P2.shade(PAL.leaf[2], -0.2), alpha: 0.4, size: 0.05, region: { x0, x1, y0, y1: y0 + h * 0.12 } });
      if (SNOW) { const yt = y0 + h * 0.36, hw = (x1 - x0) / 2; snowCap(P, null, [[0, yt], [hw * 0.55, yt - h * 0.17], ...scallopTop(-hw * 0.55, hw * 0.55, yt - h * 0.17, h * 0.05, 3).slice(1, -1).reverse(), [-hw * 0.55, yt - h * 0.17]]); }
    }
    P.innerShade(P2.shade(PAL.leaf[2], -0.6), { alpha: 0.3, blurPx: 8 });
  }];
}

// a plum / peach blossom tree: dark crooked limbs with clusters of five-petal flowers (立春 pink, 冬至 red plum in snow)
function blossomTree({ h = between(6, 7.5), cols = PAL.blossom } = {}) {
  const w = h * 0.9, seed = Math.floor(rnd() * 1e6), r0 = P2.rng(seed);
  const limbs = [[0, h * 0.35, -w * 0.15, h * 0.62, -w * 0.38, h * 0.78], [0, h * 0.4, w * 0.12, h * 0.68, w * 0.36, h * 0.86], [0, h * 0.42, -w * 0.02, h * 0.75, -w * 0.08, h * 0.97], [-w * 0.1, h * 0.55, -w * 0.3, h * 0.6, -w * 0.44, h * 0.55], [w * 0.06, h * 0.55, w * 0.3, h * 0.55, w * 0.42, h * 0.62]];
  const clusters = []; for (const [, , , , x, y] of limbs) for (let k = 0; k < 3; k++) clusters.push([x * (0.6 + k * 0.2) + (r0() - 0.5) * w * 0.1, y * (0.82 + k * 0.08) + (r0() - 0.5) * h * 0.06, w * (0.1 + r0() * 0.04)]);
  const wood = (g) => { P2.fillLimb(g, 0, 0, -w * 0.04, h * 0.2, 0, h * 0.42, w * 0.14, w * 0.08); for (const L of limbs) P2.fillLimb(g, ...L, w * 0.07, w * 0.035); };
  const pts = P2.roughen(P2.fromDrawing((g) => { g.fillStyle = '#000'; wood(g); for (const [x, y, rr] of clusters) D.ell(g, x, y, rr, rr * 0.9); }, { w: w * 1.35, h: h * 1.15, name: 'blossom tree' }), rnd, { amp: 0.03 });
  return [pts, (P) => {
    const r = P2.rng(seed + 1);
    P.fill(P2.shade(PAL.wood, -0.1)); P.felt(0.4);
    P.layer((g) => { for (const [x, y, rr] of clusters) D.ell(g, x, y, rr, rr * 0.9); }, cols[2], { rim: 0.5 });
    P.layer((g) => wood(g), P2.shade(PAL.wood, -0.25), { lip: 0.8, depth: 0.8 });
    if (SNOW) P.layer((g) => { for (const [x0, y0, , , x1, y1] of limbs) { g.beginPath(); g.moveTo(x0, y0 + w * 0.03); g.lineTo(x1, y1 + w * 0.02); g.lineWidth = w * 0.03; g.strokeStyle = PAL.snow; g.stroke(); } }, PAL.snow, { lip: 1 });
    P.layer((g) => { for (const [x, y, rr] of clusters) for (let k = 0; k < 4; k++) P2.motif.flower(g, x + (r() - 0.5) * rr * 1.3, y + (r() - 0.5) * rr * 1.1, rr * 0.42, k % 2 ? cols[0] : cols[1], PAL.gold); }, cols[0], { depth: 0.7 });
    P.innerShade('#2a1608', { alpha: 0.25, blurPx: 6 });
  }];
}

// a bamboo clump (立春, 夏至): canes slotted as a cross, leaf sprays as layers
function bamboo({ h = between(8, 10) } = {}) {
  const w = h * 0.45, canes = [-0.3, -0.1, 0.12, 0.3].map((u) => [u * w, h * (0.8 + Math.abs(u) * -0.4 + 0.15)]);
  const sprays = canes.flatMap(([x, ch]) => [[x, ch * 0.95, 1], [x, ch * 0.72, -1], [x, ch * 0.5, 1]]);
  const draw = (g) => { for (const [x, ch] of canes) D.rect(g, x - w * 0.04, 0, w * 0.08, ch); for (const [x, y, s] of sprays) D.ell(g, x + s * w * 0.12, y, w * 0.2, h * 0.07, s * 0.4); };
  const pts = P2.fromDrawing(draw, { w: w * 1.3, h: h * 1.05, name: 'bamboo' });
  return [pts, (P) => {
    const r = P2.rng(7);
    P.fill(PAL.leaf[0]); P.felt(0.4);
    P.layer((g) => { for (const [x, ch] of canes) D.rect(g, x - w * 0.04, -1, w * 0.08, ch + 1); }, '#9aae5a', { lip: 0.8 });
    P.draw((g) => { g.fillStyle = P2.shade('#9aae5a', -0.35); for (const [x, ch] of canes) for (let y = h * 0.12; y < ch; y += h * 0.13) g.fillRect(x - w * 0.045, y, w * 0.09, h * 0.012); });
    P.layer((g) => { for (const [x, y, s] of sprays) for (let k = 0; k < 5; k++) P2.fillLeaf(g, x, y, w * 0.26, (s > 0 ? 0.3 : Math.PI - 0.3) + (k - 2) * 0.28 + (r() - 0.5) * 0.1, 0.22); }, PAL.leaf[1], { depth: 0.6 });
    P.innerShade('#1e2a10', { alpha: 0.25, blurPx: 6 });
  }];
}

// low things: a bush (two tones of leaves, berries or flowers), a rock, a snow drift
const mound = (w, h, lobes = 7, depth = 0.18) => P2.roughen(P2.shape.mound(rnd, { w, h, lobes, depth }), rnd);
function bush({ w = between(3.8, 5.2), col = pick(PAL.bush), flowers = null } = {}) {
  const h = w * 0.55, seed = Math.floor(rnd() * 1e6);
  return [mound(w, h, 8, 0.16), (P) => {
    const r = P2.rng(seed), { box } = P;
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.2), 0.4); P.felt(0.5);
    const at = () => [box.x0 + box.w * (0.12 + r() * 0.76), box.h * (0.1 + r() * 0.65)];
    P.layer((g) => { for (let i = 0; i < 16; i++) { const [x, y] = at(); P2.fillLeaf(g, x, y, w / 6, Math.PI / 2 + (r() - 0.5) * 2.2, 0.34); } }, P2.shade(col, 0.18), { depth: 0.7 });
    P.layer((g) => { for (let i = 0; i < 9; i++) { const [x, y] = at(); P2.fillLeaf(g, x, y, w / 7, Math.PI / 2 + (r() - 0.5) * 2.2, 0.34); } }, P2.shade(col, -0.18), { depth: 0.7 });
    if (flowers) P.layer((g) => { for (let i = 0; i < 7; i++) { const [x, y] = at(); P2.motif.flower(g, x, y, w * 0.06, flowers, '#f6e6a8'); } }, flowers, { depth: 0.6 });
    if (SNOW) snowCap(P, null, scallopTop(box.x0 + box.w * 0.12, box.x1 - box.w * 0.12, box.y1 + 0.2, h * 0.3, 4));
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 });
  }];
}
function rock({ w = between(2.8, 4.2) } = {}) {
  return [mound(w, w * 0.55, 4, 0.12), (P) => {
    const { box } = P, c = PAL.stone;
    P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.15), 0.5); P.felt(0.6);
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0 - 1); g.lineTo(box.x1 + 1, box.y0 - 1); g.lineTo(box.x0 + box.w * 0.7, box.y1); g.closePath(); g.fill(); }, P2.shade(c, -0.18), { lip: 0.6 });
    P.marks('tick', { color: P2.shade(c, -0.45), alpha: 0.35, size: 0.06, angle: 0.8 });
    if (SNOW) snowCap(P, null, scallopTop(box.x0 + box.w * 0.15, box.x1 - box.w * 0.15, box.y1 + 0.2, box.h * 0.35, 3));
    else P.marks('dab', { color: TERM === 'qiufen' ? '#9a8a40' : '#7e9a50', alpha: 0.45, size: 0.07, density: 0.35 });
    P.innerShade(P2.shade(c, -0.6), { alpha: 0.35, blurPx: 8 });
  }];
}
function drift({ w = between(4, 6.5) } = {}) {
  return [mound(w, w * 0.32, 5, 0.25), (P) => {
    const { box } = P;
    P.gradient('#ffffff', '#dfe4f0', 0.2); P.felt(0.4);
    P.layer((g) => { D.ell(g, box.x0 + box.w * 0.6, box.h * 0.2, box.w * 0.35, box.h * 0.35); }, '#e6eaf4', { lip: 1, shadowColor: 'rgba(70,80,150,0.3)' });
    P.innerShade('#6a76b0', { alpha: 0.3, blurPx: 10 });
  }];
}
// tufts and flowers for the gaps
function tuft({ w = between(2.4, 3.4), col = pick(PAL.bush) } = {}) {
  return [P2.shape.mound(rnd, { w, h: w * 0.7, lobes: 7, depth: 0.42 }), (P) => {
    P.gradient(P2.shade(col, 0.15), P2.shade(col, -0.15), 0); P.felt(0.4);
    P.marks('hatch', { color: P2.shade(col, -0.35), alpha: 0.4, size: 0.05, angle: 1.4 });
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 6 });
  }];
}

// drawn pieces: every fill its own cut layer (P.parts); ink(c, 'print') = a flat printed detail
const piece = (draw, o) => P2.drawnPiece(draw, o);
const glowAlso = ([pts, paint], glow) => [pts, (P) => { paint(P); P.glow(glow); }];

// the spring ox (立春, 鞭春牛): an ochre paper ox in profile with a red silk flower on its head and a red saddle cloth
const ox = (h = 3.4) => piece((g, ink) => {
  const s = h / 1.5;
  g.fillStyle = ink('#b8752e'); D.rect(g, -0.7 * s, 0, 0.18 * s, 0.6 * s, 0.05 * s); D.rect(g, 0.45 * s, 0, 0.18 * s, 0.6 * s, 0.05 * s);   // far legs
  g.fillStyle = ink('#d18d3c'); D.ell(g, 0, 0.78 * s, 0.85 * s, 0.38 * s); D.rect(g, -0.55 * s, 0, 0.2 * s, 0.7 * s, 0.05 * s); D.rect(g, 0.6 * s, 0, 0.2 * s, 0.7 * s, 0.05 * s);
  D.poly(g, [[-0.82 * s, 0.9 * s], [-1.0 * s, 0.6 * s], [-0.95 * s, 0.55 * s], [-0.78 * s, 0.82 * s]]);   // tail
  g.fillStyle = ink('#d99a48'); D.ell(g, 0.92 * s, 0.9 * s, 0.3 * s, 0.26 * s); D.ell(g, 1.12 * s, 0.8 * s, 0.17 * s, 0.14 * s);   // head, muzzle
  g.fillStyle = ink('#f2e2c0'); D.poly(g, [[0.8 * s, 1.08 * s], [0.62 * s, 1.32 * s], [0.7 * s, 1.36 * s], [0.9 * s, 1.14 * s]]); D.poly(g, [[0.98 * s, 1.12 * s], [1.05 * s, 1.4 * s], [1.12 * s, 1.36 * s], [1.08 * s, 1.1 * s]]);   // horns
  g.fillStyle = ink(PAL.accent); D.rect(g, -0.45 * s, 0.55 * s, 0.9 * s, 0.55 * s, 0.08 * s);   // saddle cloth
  g.fillStyle = ink(PAL.gold, 'print'); D.rect(g, -0.45 * s, 0.58 * s, 0.9 * s, 0.06 * s); for (let k = 0; k < 4; k++) D.ell(g, -0.32 * s + k * 0.22 * s, 0.85 * s, 0.06 * s, 0.06 * s);
  g.fillStyle = ink(PAL.accent); D.ell(g, 0.88 * s, 1.18 * s, 0.14 * s, 0.12 * s); g.fillStyle = ink('#f08a7a', 'print'); D.ell(g, 0.88 * s, 1.18 * s, 0.07 * s, 0.06 * s);   // the silk flower
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.98 * s, 0.96 * s, 0.035 * s, 0.035 * s); D.ell(g, 1.2 * s, 0.78 * s, 0.025 * s, 0.025 * s);
  g.fillStyle = ink('#6a3a1a'); D.rect(g, -0.7 * s, 0, 0.2 * s, 0.08 * s, 0.03 * s); D.rect(g, 0.45 * s, 0, 0.2 * s, 0.08 * s, 0.03 * s); D.rect(g, -0.55 * s, 0, 0.22 * s, 0.08 * s, 0.03 * s); D.rect(g, 0.6 * s, 0, 0.22 * s, 0.08 * s, 0.03 * s);
}, { w: 2.5 * h / 1.5 * 1.0, h: h * 1.0, name: 'spring ox' });

// villagers: small frontal figures (extras) in this season's clothes, each with one thing in hand
const villager = (o = {}) => piece((g, ink) => {
  const { coat = '#3f6a8a', trousers = '#2f3a4a', hat = null, scarf = null, hold = null } = o;
  g.fillStyle = ink(trousers); D.rect(g, -0.22, 0, 0.18, 0.9, 0.05); D.rect(g, 0.04, 0, 0.18, 0.9, 0.05);
  g.fillStyle = ink('#3a2418'); D.rect(g, -0.25, 0, 0.23, 0.12, 0.04); D.rect(g, 0.02, 0, 0.23, 0.12, 0.04);
  if (hold === 'hoe') { g.fillStyle = ink('#8a5a34'); D.rect(g, 0.42, 0.2, 0.07, 2.1); g.fillStyle = ink('#7a828a'); D.rect(g, 0.3, 2.2, 0.32, 0.14, 0.03); }
  if (hold === 'branch') { g.fillStyle = ink('#7f9e4c'); D.poly(g, [[0.4, 1.3], [0.48, 1.3], [0.75, 2.4], [0.66, 2.42]]); }
  g.fillStyle = ink(coat); D.rect(g, -0.36, 0.8, 0.72, 0.95, 0.16); D.rect(g, -0.52, 0.95, 0.18, 0.7, 0.08); D.rect(g, 0.34, 0.95, 0.18, 0.7, 0.08);
  g.fillStyle = ink(P2.shade(coat, -0.3), 'print'); D.rect(g, -0.02, 0.85, 0.04, 0.85); D.ell(g, 0.1, 1.45, 0.03, 0.03); D.ell(g, 0.1, 1.2, 0.03, 0.03);
  if (scarf) { g.fillStyle = ink(scarf); D.rect(g, -0.3, 1.58, 0.6, 0.16, 0.06); D.rect(g, 0.08, 1.2, 0.14, 0.4, 0.04); }
  g.fillStyle = ink('#f0d6b4'); D.ell(g, 0, 2.02, 0.27, 0.29); D.ell(g, -0.44, 0.95, 0.09, 0.08); D.ell(g, 0.44, 0.95, 0.09, 0.08);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.1, 2.02, 0.03, 0.04); D.ell(g, 0.1, 2.02, 0.03, 0.04);
  g.fillStyle = ink('#d98a70', 'print'); D.ell(g, -0.15, 1.92, 0.05, 0.03); D.ell(g, 0.15, 1.92, 0.05, 0.03);
  if (hat === 'straw') { g.fillStyle = ink('#e2c070'); D.poly(g, [[-0.62, 2.2], [0.62, 2.2], [0, 2.62]]); g.fillStyle = ink('#b8903e', 'print'); D.rect(g, -0.5, 2.24, 1.0, 0.04); }
  else if (hat === 'knit') { g.fillStyle = ink(PAL.accent); D.rect(g, -0.28, 2.12, 0.56, 0.24, 0.1); g.fillStyle = ink('#f6f2ea'); D.ell(g, 0, 2.4, 0.09, 0.08); D.rect(g, -0.29, 2.12, 0.58, 0.07, 0.03); }
  else { g.fillStyle = ink('#2a2028'); D.ell(g, 0, 2.17, 0.27, 0.16); D.rect(g, -0.08, 2.24, 0.16, 0.14, 0.06); }
  if (hold === 'basket') { g.fillStyle = ink('#b88a4a'); D.rect(g, 0.3, 0.6, 0.5, 0.36, 0.08); g.fillStyle = ink(PAL.blossom[0]); for (let k = 0; k < 3; k++) D.ell(g, 0.4 + k * 0.15, 0.98, 0.08, 0.07); }
}, { w: 1.7, h: 2.75, name: 'villager' });

// 夏至: lotus leaf on a stalk, a lotus flower, cattails, a little boat
const lotusLeaf = (h = between(2.2, 3)) => piece((g, ink) => {
  g.fillStyle = ink('#5c8a3e'); D.rect(g, -0.05 * h, 0, 0.1 * h, 0.8 * h);
  g.fillStyle = ink('#4c8a48'); D.ell(g, 0, 0.86 * h, 0.5 * h, 0.17 * h); g.fillStyle = ink('#6aa45a'); D.ell(g, 0.04 * h, 0.9 * h, 0.4 * h, 0.1 * h);
  g.fillStyle = ink('#3a6e3a', 'print'); for (let k = -2; k <= 2; k++) D.poly(g, [[0, 0.86 * h], [k * 0.12 * h - 0.01 * h, 0.95 * h], [k * 0.12 * h + 0.01 * h, 0.95 * h]]);
}, { w: 1.1 * h, h: 1.1 * h, name: 'lotus leaf' });
const lotusFlower = (h = between(2.4, 3.2)) => piece((g, ink) => {
  g.fillStyle = ink('#5c8a3e'); D.rect(g, -0.04 * h, 0, 0.08 * h, 0.7 * h);
  g.fillStyle = ink('#de7d95'); D.ell(g, -0.13 * h, 0.82 * h, 0.1 * h, 0.17 * h, 0.5); D.ell(g, 0.13 * h, 0.82 * h, 0.1 * h, 0.17 * h, -0.5);
  g.fillStyle = ink('#f1a6b6'); D.ell(g, 0, 0.86 * h, 0.11 * h, 0.2 * h); g.fillStyle = ink('#fbe3e4', 'print'); D.ell(g, 0, 0.9 * h, 0.05 * h, 0.12 * h);
  g.fillStyle = ink(PAL.gold, 'print'); D.ell(g, 0, 0.72 * h, 0.06 * h, 0.03 * h);
}, { w: 0.6 * h, h: 1.1 * h, name: 'lotus flower' });
const cattails = (h = between(2.6, 3.4)) => piece((g, ink) => {
  g.fillStyle = ink('#7f9a48'); for (const [x, a] of [[-0.25, -0.2], [0, 0.05], [0.22, 0.25], [-0.1, 0.4]]) D.poly(g, [[x * h - 0.03 * h, 0], [x * h + 0.03 * h, 0], [x * h + a * h * 0.6 + 0.015 * h, 0.95 * h], [x * h + a * h * 0.6 - 0.015 * h, 0.95 * h]]);
  g.fillStyle = ink('#6a8a3e'); D.ell(g, -0.02 * h, 0.06 * h, 0.34 * h, 0.12 * h);
  g.fillStyle = ink('#7a4a2a'); for (const [x, a] of [[-0.25, -0.2], [0, 0.05], [0.22, 0.25]]) D.rect(g, x * h + a * h * 0.5 - 0.045 * h, 0.7 * h, 0.09 * h, 0.2 * h, 0.04 * h);
}, { w: 0.9 * h, h: 1.05 * h, name: 'cattails' });
const boat = (h = 2.2) => piece((g, ink) => {
  g.fillStyle = ink('#3a3e4a'); D.ell(g, 0, 0.62 * h, 0.55 * h, 0.3 * h);   // the woven awning (乌篷)
  g.fillStyle = ink('#8a5a34'); D.poly(g, [[-1.0 * h, 0.42 * h], [1.0 * h, 0.42 * h], [0.75 * h, 0], [-0.75 * h, 0]]);
  g.fillStyle = ink('#6a4024', 'print'); D.rect(g, -0.9 * h, 0.3 * h, 1.8 * h, 0.04 * h);
  g.fillStyle = ink('#555a66', 'print'); for (let k = -3; k <= 3; k++) D.rect(g, k * 0.14 * h - 0.01 * h, 0.45 * h, 0.02 * h, 0.4 * h);
  g.fillStyle = ink('#e2c070'); D.poly(g, [[0.55 * h, 0.95 * h], [0.95 * h, 0.95 * h], [0.75 * h, 1.12 * h]]); g.fillStyle = ink('#3f6a8a'); D.rect(g, 0.65 * h, 0.42 * h, 0.2 * h, 0.5 * h, 0.06 * h);
  g.fillStyle = ink('#8a6a40'); D.poly(g, [[0.82 * h, 0.7 * h], [0.86 * h, 0.72 * h], [1.15 * h, 0.05 * h], [1.1 * h, 0.03 * h]]);
}, { w: 2.4 * h, h: 1.2 * h, name: 'boat' });

// 秋分: a rice sheaf, a straw stack, a scarecrow, pumpkins, a basket of persimmons, a hen
const sheaf = (h = between(1.8, 2.3)) => piece((g, ink) => {
  g.fillStyle = ink('#c8962e'); D.poly(g, [[-0.32 * h, 0], [0.32 * h, 0], [0.12 * h, 0.55 * h], [-0.12 * h, 0.55 * h]]);
  g.fillStyle = ink('#e6b84a'); for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) D.poly(g, [[-0.06 * h, 0.5 * h], [0.06 * h, 0.5 * h], [a * h * 0.8 + 0.08 * h, h], [a * h * 0.8 - 0.08 * h, h]]);
  g.fillStyle = ink('#8a5a24'); D.rect(g, -0.15 * h, 0.42 * h, 0.3 * h, 0.07 * h);
  g.fillStyle = ink('#b07a24', 'print'); for (const x of [-0.18, -0.06, 0.06, 0.18]) D.rect(g, x * h, 0.04 * h, 0.015 * h, 0.36 * h);
}, { w: 1.1 * h, h: 1.05 * h, name: 'rice sheaf' });
const strawStack = (h = between(3, 3.8)) => piece((g, ink) => {
  g.fillStyle = ink('#c99a3a'); D.poly(g, [[-0.5 * h, 0], [0.5 * h, 0], [0.42 * h, 0.55 * h], [-0.42 * h, 0.55 * h]]);
  g.fillStyle = ink('#ddb24e'); D.poly(g, [[-0.48 * h, 0.5 * h], [0.48 * h, 0.5 * h], [0, h]]);
  g.fillStyle = ink('#8a5a24'); D.rect(g, -0.06 * h, 0.9 * h, 0.12 * h, 0.12 * h, 0.03 * h);
  g.fillStyle = ink('#a8782a', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.46 * h, 0.1 * h + k * 0.12 * h, 0.92 * h, 0.02 * h);
}, { w: 1.1 * h, h: 1.05 * h, name: 'straw stack' });
const scarecrow = (h = 3.4) => piece((g, ink) => {
  g.fillStyle = ink('#7a5232'); D.rect(g, -0.03 * h, 0, 0.06 * h, 0.85 * h); D.rect(g, -0.4 * h, 0.58 * h, 0.8 * h, 0.05 * h);
  g.fillStyle = ink('#3f7a8a'); D.poly(g, [[-0.36 * h, 0.62 * h], [0.36 * h, 0.62 * h], [0.18 * h, 0.3 * h], [-0.18 * h, 0.3 * h]]);
  g.fillStyle = ink(PAL.accent === '#2f7a70' ? '#c8452d' : PAL.accent, 'print'); D.rect(g, -0.1 * h, 0.4 * h, 0.12 * h, 0.1 * h);
  g.fillStyle = ink('#e6c98a'); D.ell(g, 0, 0.76 * h, 0.12 * h, 0.12 * h);
  g.fillStyle = ink('#d9a640'); D.poly(g, [[-0.26 * h, 0.84 * h], [0.26 * h, 0.84 * h], [0, 1.0 * h]]);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.04 * h, 0.77 * h, 0.015 * h, 0.015 * h); D.ell(g, 0.04 * h, 0.77 * h, 0.015 * h, 0.015 * h); D.rect(g, -0.04 * h, 0.71 * h, 0.08 * h, 0.012 * h);
  g.fillStyle = ink('#e6b84a'); for (const s of [-1, 1]) D.poly(g, [[s * 0.38 * h, 0.58 * h], [s * 0.46 * h, 0.5 * h], [s * 0.44 * h, 0.66 * h]]);
}, { w: 1.0 * h, h: 1.05 * h, name: 'scarecrow' });
const pumpkins = (h = 1.4) => piece((g, ink) => {
  for (const [x, s, c] of [[-0.45, 0.8, '#d9722e'], [0.4, 0.65, '#e89a3a'], [0, 1, '#e0812e']]) {
    g.fillStyle = ink(c); D.ell(g, x * h, 0.4 * h * s, 0.42 * h * s, 0.4 * h * s);
    g.fillStyle = ink(P2.shade(c, -0.25), 'print'); for (const u of [-0.2, 0, 0.2]) D.rect(g, (x + u * s) * h - 0.01 * h, 0.08 * h * s, 0.02 * h, 0.65 * h * s);
    g.fillStyle = ink('#5a6a2a'); D.rect(g, x * h - 0.04 * h, 0.75 * h * s, 0.08 * h, 0.16 * h * s, 0.02 * h);
  }
}, { w: 1.9 * h, h: 1.0 * h, name: 'pumpkins' });
const fruitBasket = (h = 1.2, fruit = '#e8592a') => piece((g, ink) => {
  g.fillStyle = ink(fruit); for (let k = 0; k < 5; k++) D.ell(g, (-0.4 + k * 0.2) * h, 0.72 * h + (k % 2) * 0.08 * h, 0.15 * h, 0.14 * h);
  g.fillStyle = ink('#b88a4a'); D.poly(g, [[-0.6 * h, 0.75 * h], [0.6 * h, 0.75 * h], [0.45 * h, 0], [-0.45 * h, 0]]);
  g.fillStyle = ink('#8a6230', 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.55 * h, 0.15 * h + k * 0.2 * h, 1.1 * h, 0.04 * h);
  g.fillStyle = ink('#4a5a2a', 'print'); for (let k = 0; k < 5; k++) D.rect(g, (-0.42 + k * 0.2) * h, 0.84 * h + (k % 2) * 0.08 * h, 0.04 * h, 0.04 * h);
}, { w: 1.4 * h, h: 1.05 * h, name: 'basket' });
const hen = (h = 1.4) => piece((g, ink) => {
  g.fillStyle = ink('#d8a060'); D.rect(g, -0.05 * h, 0, 0.04 * h, 0.25 * h); D.rect(g, 0.08 * h, 0, 0.04 * h, 0.25 * h);
  g.fillStyle = ink('#f2e8d6'); D.ell(g, 0, 0.45 * h, 0.38 * h, 0.25 * h); D.poly(g, [[-0.3 * h, 0.5 * h], [-0.5 * h, 0.82 * h], [-0.2 * h, 0.6 * h]]); D.ell(g, 0.3 * h, 0.72 * h, 0.14 * h, 0.15 * h);
  g.fillStyle = ink('#c8402e'); D.ell(g, 0.3 * h, 0.88 * h, 0.08 * h, 0.05 * h); D.ell(g, 0.4 * h, 0.62 * h, 0.04 * h, 0.05 * h);
  g.fillStyle = ink('#e0a040'); D.poly(g, [[0.42 * h, 0.74 * h], [0.52 * h, 0.7 * h], [0.42 * h, 0.67 * h]]);
  g.fillStyle = ink('#d8c6a8', 'print'); D.ell(g, -0.05 * h, 0.45 * h, 0.18 * h, 0.1 * h); g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.33 * h, 0.75 * h, 0.02 * h, 0.02 * h);
}, { w: 1.1 * h, h: 1.0 * h, name: 'hen' });

// 冬至: a snowman, a red lantern on a post, a woodpile, a stone lantern
const snowman = (h = 2.8) => piece((g, ink) => {
  g.fillStyle = ink('#f6f7fb'); D.ell(g, 0, 0.3 * h, 0.32 * h, 0.3 * h); g.fillStyle = ink('#fbfbfd'); D.ell(g, 0, 0.72 * h, 0.21 * h, 0.2 * h);
  g.fillStyle = ink('#8a5a34'); D.poly(g, [[-0.15 * h, 0.66 * h], [-0.5 * h, 0.82 * h], [-0.48 * h, 0.85 * h], [-0.13 * h, 0.71 * h]]); D.poly(g, [[0.15 * h, 0.66 * h], [0.48 * h, 0.8 * h], [0.46 * h, 0.84 * h], [0.13 * h, 0.71 * h]]);
  g.fillStyle = ink(PAL.accent); D.rect(g, -0.2 * h, 0.52 * h, 0.4 * h, 0.08 * h, 0.03 * h); D.rect(g, 0.06 * h, 0.3 * h, 0.08 * h, 0.24 * h, 0.03 * h);
  g.fillStyle = ink('#2c2a36'); D.rect(g, -0.16 * h, 0.88 * h, 0.32 * h, 0.04 * h); D.rect(g, -0.11 * h, 0.9 * h, 0.22 * h, 0.16 * h, 0.02 * h);
  g.fillStyle = ink('#2c2a36', 'print'); D.ell(g, -0.07 * h, 0.76 * h, 0.022 * h, 0.022 * h); D.ell(g, 0.07 * h, 0.76 * h, 0.022 * h, 0.022 * h); for (let k = 0; k < 3; k++) D.ell(g, 0, 0.2 * h + k * 0.1 * h, 0.02 * h, 0.02 * h);
  g.fillStyle = ink('#e8782a', 'print'); D.poly(g, [[0, 0.73 * h], [0.14 * h, 0.7 * h], [0, 0.68 * h]]);
}, { w: 1.05 * h, h: 1.08 * h, name: 'snowman' });
const lanternPost = (h = 3.6) => glowAlso(piece((g, ink) => {
  g.fillStyle = ink('#5a3a28'); D.rect(g, -0.04 * h, 0, 0.08 * h, 0.95 * h); D.rect(g, -0.04 * h, 0.9 * h, 0.36 * h, 0.05 * h);
  g.fillStyle = ink('#3a2418'); D.rect(g, 0.245 * h, 0.8 * h, 0.03 * h, 0.12 * h);
  g.fillStyle = ink(PAL.accent); D.ell(g, 0.26 * h, 0.72 * h, 0.12 * h, 0.13 * h);
  g.fillStyle = ink('#e8b040'); D.rect(g, 0.2 * h, 0.83 * h, 0.12 * h, 0.04 * h); D.rect(g, 0.2 * h, 0.57 * h, 0.12 * h, 0.04 * h);
  g.fillStyle = ink('#e8b040', 'print'); D.rect(g, 0.25 * h, 0.47 * h, 0.02 * h, 0.1 * h);
  g.fillStyle = ink('#a8241e', 'print'); for (const u of [-0.06, 0, 0.06]) D.rect(g, 0.26 * h + u * h - 0.005 * h, 0.61 * h, 0.01 * h, 0.22 * h);
}, { w: 0.85 * h, h: 1.0 * h, name: 'lantern post' }), (gc) => D.ell(gc, 0.26 * h, 0.72 * h, 0.09 * h, 0.1 * h));
const woodpile = (h = 1.5) => piece((g, ink) => {
  g.fillStyle = ink('#7a4a2c'); D.rect(g, -0.8 * h, 0, 1.6 * h, 0.75 * h, 0.06 * h);
  g.fillStyle = ink('#d8a870'); for (let row = 0; row < 3; row++) for (let k = 0; k < 6 - row; k++) D.ell(g, (-0.6 + k * 0.24 + row * 0.12) * h, (0.12 + row * 0.22) * h, 0.1 * h, 0.1 * h);
  g.fillStyle = ink('#a8783e', 'print'); for (let row = 0; row < 3; row++) for (let k = 0; k < 6 - row; k++) D.ell(g, (-0.6 + k * 0.24 + row * 0.12) * h, (0.12 + row * 0.22) * h, 0.035 * h, 0.035 * h);
  if (SNOW) { g.fillStyle = ink('#f6f7fb'); D.ell(g, -0.1 * h, 0.75 * h, 0.75 * h, 0.12 * h); }
}, { w: 1.8 * h, h: 0.95 * h, name: 'woodpile' });
const stoneLantern = (h = 2.4) => glowAlso(piece((g, ink) => {
  g.fillStyle = ink('#9a9aa4'); D.rect(g, -0.22 * h, 0, 0.44 * h, 0.1 * h, 0.02 * h); D.rect(g, -0.08 * h, 0.1 * h, 0.16 * h, 0.42 * h); D.rect(g, -0.2 * h, 0.5 * h, 0.4 * h, 0.08 * h);
  g.fillStyle = ink('#b2b2bc'); D.rect(g, -0.15 * h, 0.58 * h, 0.3 * h, 0.22 * h, 0.02 * h);
  g.fillStyle = ink('#ffc860', 'print'); D.rect(g, -0.08 * h, 0.62 * h, 0.16 * h, 0.14 * h);
  g.fillStyle = ink('#8a8a96'); D.poly(g, [[-0.32 * h, 0.8 * h], [0.32 * h, 0.8 * h], [0, 0.98 * h]]);
  if (SNOW) { g.fillStyle = ink('#f6f7fb'); D.poly(g, [[-0.26 * h, 0.86 * h], [0.26 * h, 0.86 * h], [0, 1.0 * h]]); }
}, { w: 0.75 * h, h: 1.05 * h, name: 'stone lantern' }), (gc) => gc.fillRect(-0.08 * h, 0.62 * h, 0.16 * h, 0.14 * h));
// a red couplet gate / 福 board for the door yards (立春 and 冬至)
const chickenCoop = (h = 1.8) => piece((g, ink) => {
  g.fillStyle = ink('#8a5a34'); D.rect(g, -0.55 * h, 0, 1.1 * h, 0.6 * h, 0.04 * h);
  g.fillStyle = ink('#5c6470'); D.poly(g, [[-0.65 * h, 0.58 * h], [0.65 * h, 0.58 * h], [0, 0.95 * h]]);
  g.fillStyle = ink('#3a2418'); D.rect(g, -0.15 * h, 0, 0.3 * h, 0.35 * h, 0.08 * h);
  g.fillStyle = ink('#6a4024', 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.55 * h, 0.12 * h + k * 0.16 * h, 1.1 * h, 0.02 * h);
}, { w: 1.4 * h, h: 1.0 * h, name: 'coop' });

// ---- 5. the houses: whitewashed box folds with dark tile roofs (粉墙黛瓦), each season's dress on the facade ----
function paintFront(w, wallH, o = {}) {
  return (P) => {
    const { box } = P, cx = 0;
    P.gradient(P2.shade(PAL.wall, 0.05), P2.shade(PAL.wall, -0.08), 0.4); P.felt(0.8);
    P.marks('dab', { color: P2.shade(PAL.wall, -0.18), alpha: 0.25, size: 0.06, density: 0.25 });   // weathered lime
    // the grey stone plinth
    P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, wallH * 0.14 + 1), P2.shade(PAL.stone, -0.05), { lip: 0.8, depth: 0.8 });
    P.marks('brick', { color: P2.shade(PAL.stone, -0.45), alpha: 0.4, size: 0.06, region: { x0: box.x0, x1: box.x1, y0: box.y0, y1: wallH * 0.14 } });
    // the door: a dark timber frame, two leaves
    const dw = w * 0.24, dh = wallH * 0.56;
    P.layer((g) => { g.fillRect(cx - dw / 2 - dw * 0.12, -1, dw * 1.24, dh + dw * 0.12 + 1); }, P2.shade(PAL.wood, -0.2), { rim: 0.6, lip: 0.6 });
    P.layer((g) => { g.fillRect(cx - dw / 2, -1, dw / 2 - dw * 0.02, dh + 1); g.fillRect(cx + dw * 0.02, -1, dw / 2 - dw * 0.02, dh + 1); }, PAL.wood, { lip: 0.7, depth: 0.7 });
    P.draw((g) => { g.fillStyle = PAL.gold; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * dw * 0.1, dh * 0.5, dw * 0.04, 0, 7); g.fill(); } });
    // lattice windows either side
    const ww = w * 0.17, wh = wallH * 0.26, wy = wallH * 0.42;
    for (const s of [-1, 1]) {
      const x = cx + s * w * 0.3;
      P.layer((g) => g.fillRect(x - ww / 2 - ww * 0.12, wy - ww * 0.12, ww * 1.24, wh + ww * 0.24), P2.shade(PAL.wood, -0.15), { lip: 0.7, depth: 0.7 });
      P.draw((g) => {
        g.fillStyle = SNOW ? '#ffcf6a' : '#e9dcb8'; g.fillRect(x - ww / 2, wy, ww, wh);
        g.fillStyle = P2.shade(PAL.wood, -0.1); for (let k = 1; k < 4; k++) { g.fillRect(x - ww / 2 + ww * k / 4 - ww * 0.02, wy, ww * 0.04, wh); g.fillRect(x - ww / 2, wy + wh * k / 4 - ww * 0.02, ww, ww * 0.04); }
      });
      if (SNOW) P.glow((gc) => gc.fillRect(x - ww / 2, wy, ww, wh));
    }
    // the season on the facade
    if (o.couplets) {   // red couplets beside the door and a 福 diamond above
      P.layer((g) => { for (const s of [-1, 1]) g.fillRect(cx + s * (dw * 0.62 + dw * 0.1) - dw * 0.1, dh * 0.08, dw * 0.2, dh * 0.82); g.save(); g.translate(cx, dh + dw * 0.45); g.rotate(Math.PI / 4); g.fillRect(-dw * 0.17, -dw * 0.17, dw * 0.34, dw * 0.34); g.restore(); }, PAL.accent, { lip: 0.7, depth: 0.6 });
      P.draw((g) => { g.fillStyle = P2.rgba(PAL.gold, 0.9); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.fillRect(cx + s * (dw * 0.62 + dw * 0.1) - dw * 0.05, dh * (0.18 + k * 0.18), dw * 0.1, dh * 0.08); g.fillRect(cx - dw * 0.07, dh + dw * 0.38, dw * 0.14, dw * 0.14); });
    }
    if (o.lanterns) {   // two red lanterns under the eave, lit
      const ly = wallH * 0.86;
      P.layer((g) => { for (const s of [-1, 1]) D.ell(g, cx + s * dw * 0.95, ly, w * 0.055, w * 0.065); }, PAL.accent, { lip: 0.8, depth: 0.7 });
      P.draw((g) => { g.fillStyle = PAL.gold; for (const s of [-1, 1]) { g.fillRect(cx + s * dw * 0.95 - w * 0.03, ly + w * 0.055, w * 0.06, w * 0.015); g.fillRect(cx + s * dw * 0.95 - w * 0.03, ly - w * 0.07, w * 0.06, w * 0.015); } });
      P.glow((gc) => { for (const s of [-1, 1]) D.ell(gc, cx + s * dw * 0.95, ly, w * 0.04, w * 0.05); });
    }
    if (o.corn) {   // strings of drying corn and red chillies on the wall (秋分)
      P.layer((g) => { for (const [x, c] of [[-0.42, 0], [0.42, 1]]) for (let k = 0; k < 6; k++) { g.fillStyle = c ? '#c8402e' : '#e8b03a'; D.ell(g, x * w, wallH * (0.78 - k * 0.075), w * (c ? 0.022 : 0.035), wallH * 0.04); } }, '#e8b03a', { lip: 0.8, depth: 0.6 });
    }
    if (o.vine) P.layer((g) => { for (let k = 0; k < 14; k++) P2.fillLeaf(g, box.x1 - w * 0.06 - (k % 3) * w * 0.03, k * wallH * 0.06, w * 0.06, Math.PI / 2 + (k % 2 ? 0.7 : -0.7), 0.4); }, '#6f9a4a', { depth: 0.6 });
    P.innerShade(P2.shade(PAL.wall, -0.6), { alpha: 0.28, blurPx: 10 });
  };
}
const paintGable = (P) => {
  const { box } = P;
  P.gradient(P2.shade(PAL.wall, 0.03), P2.shade(PAL.wall, -0.12), 0.5); P.felt(0.8);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1), P2.shade(PAL.stone, -0.05), { lip: 0.8, depth: 0.8 });
  const cx = (box.x0 + box.x1) / 2, cy = box.h * 0.55, rr = box.w * 0.1;
  P.layer((g) => D.ell(g, cx, cy, rr * 1.2, rr * 1.2), P2.shade(PAL.wood, -0.15), { lip: 0.6, depth: 0.6 });
  P.draw((g) => { g.fillStyle = SNOW ? '#ffcf6a' : '#e9dcb8'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); g.fillStyle = P2.shade(PAL.wood, -0.1); g.fillRect(cx - rr, cy - rr * 0.08, rr * 2, rr * 0.16); g.fillRect(cx - rr * 0.08, cy - rr, rr * 0.16, rr * 2); });
  if (SNOW) P.glow((gc) => { gc.beginPath(); gc.arc(cx, cy, rr, 0, 7); gc.fill(); });
  P.innerShade(P2.shade(PAL.wall, -0.6), { alpha: 0.3, blurPx: 10 });
};
const paintRoof = (P) => {
  const { box } = P, c = PAL.roof;
  P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.12), 0); P.felt(0.6);
  P2.scallopTiles(P, box, { color: c, rows: 6 });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y1 - box.h * 0.09, box.w + 2, box.h * 0.09 + 1), P2.shade(c, -0.35), { rim: 0.8 });
  if (SNOW) snowCap(P, null, scallopTop(box.x0 - 1, box.x1 + 1, box.y1 + 1, box.h * 0.55, 7));
  if (TERM === 'qiufen') P.layer((g) => { for (let k = 0; k < 7; k++) P2.fillLeaf(g, box.x0 + box.w * (0.1 + k * 0.12), box.h * (0.2 + (k % 3) * 0.2), box.w * 0.04, k * 1.3, 0.4); }, PAL.leaf[k7()], { depth: 0.5 });
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.25, blurPx: 8 });
};
let _k7 = 0; function k7() { return (_k7++) % 3; }
function house(x, z, yaw, { w = 5.4, d = 4.0, wallH = 3.6, roofH = 2.4, dress = {} } = {}) {
  const seed = Math.floor(rnd() * 1e5);
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.35, paper: H.paper, seed, print: H.cardOpts(x, z), paints: { front: paintFront(w, wallH, dress), gable: paintGable, roof: paintRoof } });
  // a chimney on the ridge frame: it rides the roof and folds flat with it
  const cw = w * 0.12, chH = roofH * 0.6;
  const ch = makeCard(P2.shape.rect(cw, chH), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 11, folds: ['bottom'], pxPerUnit: 40, paint: (P) => {
    P.gradient('#8e8a8e', '#6e6a72', 0.5); P.marks('brick', { color: '#3a3440', alpha: 0.5, size: 0.12 });
    P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y1 - P.box.h * 0.16, P.box.w + 2, P.box.h * 0.16 + 1), SNOW ? PAL.snow : '#4c4852', { lip: 0.8 });
  } });
  ch.position.set(-w * 0.26, -roofH * 0.2, 0); node.userData.ridge.add(ch);
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: Math.max(w, d) * 0.55 });
  if (SNOW) { H.glowing(h.group); H.lamp(x + Math.sin(yaw) * 3, 2.0, z + Math.cos(yaw) * 3, 1, 10); }
  return { h, chimney: { object: ch, offset: [0, chH * 1.02, 0] } };
}

// ---- 6. placement helpers ---------------------------------------------------------------------------------
const pathDist = (x, z) => { let d = 1e9; for (let s = -6; s <= 6; s += 0.25) d = Math.min(d, Math.hypot(x - pathX(z + s), s)); return d; };
const streamDist = (x, z) => { if (WATER?.kind !== 'stream') return 1e9; let d = 1e9; for (let s = -7; s <= 7; s += 0.25) d = Math.min(d, Math.hypot(x - streamX(z + s), s)); return d; };
const inField = (x, z, m = 0) => FIELDS.some(([fx, fz, fw, fd, fa]) => { const dx = x - fx, dz = z - fz, u = dx * Math.cos(fa) + dz * Math.sin(fa), v = -dx * Math.sin(fa) + dz * Math.cos(fa); return Math.abs(u) < fw / 2 + m && Math.abs(v) < fd / 2 + m; });
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => pathDist(x, z) > 2.2 + m && streamDist(x, z) > 3.4 + m && !inPond(x, z, 1.15 + m * 0.1) && !inField(x, z, 0.3 + m * 0.5) && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const LIFE = { chimneys: [], flowers: [], creatures: [], floaters: [] };
const place = ([pts, paint], o) => H.popup(pts, paint, o);

// the kinds this page dresses its groups with (back to front: the biggest first)
const KINDS = {
  lichun: { bush: () => bush({ flowers: rnd() < 0.4 ? PAL.blossom[0] : null }), rock, tuft, basket: () => fruitBasket(1.1, PAL.leaf[1]), hen, villager: () => villager({ coat: pick(['#4a7a9a', '#8a4a5a', '#5a7a4a']), hold: pick(['hoe', 'branch', 'basket']) }) },
  xiazhi: { bush: () => bush({ flowers: rnd() < 0.3 ? '#f0e6a0' : null }), rock, tuft, cattails, hen, villager: () => villager({ coat: pick(['#f0ead8', '#7aa0b8', '#d8b0a0']), hat: 'straw', hold: pick(['hoe', 'basket', null]) }) },
  qiufen: { bush: () => bush(), rock, tuft, sheaf, pumpkins, basket: () => fruitBasket(1.2), hen, villager: () => villager({ coat: pick(['#3f6a8a', '#8a5a3a', '#5a6a4a']), hat: 'straw', hold: pick(['hoe', 'basket']) }) },
  dongzhi: { bush: () => bush(), drift, rock, woodpile, villager: () => villager({ coat: pick(['#3a4a6a', '#7a3a3a', '#4a5a4a']), hat: 'knit', scarf: '#e8d8b8' }) },
}[TERM];
const ORDERK = ['bush', 'drift', 'rock', 'cattails', 'woodpile', 'tuft', 'sheaf', 'pumpkins', 'basket', 'villager', 'hen'];
const CAP = { villager: 3, hen: 4, basket: 3 }, used = {};
function group(x, z, kinds, size = 1, ok = free) {
  kinds = kinds.filter((k) => KINDS[k]).sort((a, b) => ORDERK.indexOf(a) - ORDERK.indexOf(b));
  clusterLayout(x, z, { n: kinds.length, size: size * 5.5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!ok(c.x, c.z, 0.2)) return;
    const k = kinds[i], h = place(KINDS[k](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size * (k === 'villager' ? 1.15 : 1), sway: ['bush', 'tuft', 'cattails'].includes(k) ? 0.6 : 0 });
    if (k === 'hen') LIFE.creatures.push([h, 'peck']);
    if (k === 'bush' || k === 'tuft') LIFE.flowers.push([c.x, c.z]);
  });
}
const kindsFor = (n) => { const all = Object.keys(KINDS), out = []; let guard = 0; while (out.length < Math.min(n, all.length) && guard++ < 60) { const k = pick(all); if (!out.includes(k) && (used[k] || 0) < (CAP[k] ?? 1e9)) { out.push(k); used[k] = (used[k] || 0) + 1; } } return out; };
const tree = () => {
  if (TERM === 'lichun') return rnd() < 0.35 ? willow() : rnd() < 0.5 ? blossomTree({ h: between(6.5, 8) }) : roundTree({ blossom: true, leaf: ['#a9c06a', '#c4d27e', '#8faa52'] });
  if (TERM === 'xiazhi') return rnd() < 0.25 ? bamboo() : roundTree({ h: between(7.5, 9.5) });
  if (TERM === 'qiufen') return rnd() < 0.45 ? roundTree({ accent: '#e8592a', accentN: 14, leaf: ['#d98a34', '#e8b444', '#b8582a'] }) : roundTree({ leaf: ['#e6b43c', '#f0cc56', '#d0942a'] });
  return rnd() < 0.75 ? pine() : roundTree({ leaf: ['#7a6a5a', '#8a7a68', '#6a5a4c'], h: between(6.5, 8) });
};

// ---- 7. the world: landmarks by hand, then the fill ----------------------------------------------------------
function buildWorld() {
  const at = (z, off) => [pathX(z) - off, z];   // the village side: left of the path
  // the village: three houses facing the path
  const homes = [[at(-12, 7.5), { w: 5.6, d: 4.2, wallH: 3.7, roofH: 2.5 }, 0.35], [at(-5, 6.5), { w: 4.6, d: 3.8, wallH: 3.3, roofH: 2.3 }, 0.55], [at(-23, 9), { w: 5.0, d: 3.8, wallH: 3.5, roofH: 2.4 }, 0.2]];
  const dress = { lichun: { couplets: true }, xiazhi: { vine: true }, qiufen: { corn: true }, dongzhi: { couplets: true, lanterns: true } }[TERM];
  for (const [[x, z], dims, yaw] of homes) { const { chimney } = house(x, z, yaw, { ...dims, dress }); LIFE.chimneys.push(chimney); mark(x, z, 4.6); }
  // door yards: 2-3 different pieces at each house
  const yards = { lichun: [['basket', 'hen'], ['bush', 'villager'], ['tuft', 'hen']], xiazhi: [['basket', 'hen'], ['tuft', 'villager'], ['bush', 'hen']],
    qiufen: [['pumpkins', 'basket', 'hen'], ['sheaf', 'villager'], ['basket', 'hen']], dongzhi: [['woodpile', 'drift'], ['villager', 'rock'], ['woodpile', 'bush']] }[TERM];
  homes.forEach(([[x, z], dims, yaw], i) => { const gx = x + 3.6, gz = z + 3.2; group(gx, gz, yards[i], 0.55, (px, pz) => pathDist(px, pz) > 1.9 && keepOut.slice(0, 3).every(([hx, hz, r]) => Math.hypot(px - hx, pz - hz) > r - 0.8)); mark(gx, gz, 2); });

  // each page's landmark
  if (TERM === 'lichun') {
    const [x, z] = [pathX(-1) - 4.5, -1];
    place(ox(3.2), { x, z, yaw: 0.25, scale: 1.25 }); mark(x, z, 3.2);
    place(villager({ coat: '#8a3a3a', hat: null, hold: 'branch' }), { x: x + 3.2, z: z + 1.2, yaw: 0.1, scale: 1.2 });
    place(blossomTree({ h: 8 }), { x: x - 4, z: z - 3.5, cross: true, sway: 0.5 }); mark(x - 4, z - 3.5, 3);
    for (let z2 = -40; z2 < 14; z2 += 7.5) { const x2 = streamX(z2) - 4.2 - rnd(); if (free(x2, z2, 0.5)) { place(willow(), { x: x2, z: z2, cross: true, sway: 0.7 }); mark(x2, z2, 3.4); } }
  }
  if (TERM === 'xiazhi') {
    const W = WATER;
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283 + rnd() * 0.3, r = 0.3 + rnd() * 0.55; place(k % 3 === 0 ? lotusFlower() : lotusLeaf(), { x: W.x + Math.cos(a) * W.rx * r, z: W.z + Math.sin(a) * W.rz * r, yaw: (rnd() - 0.5) * 0.6, sway: 0.5 }); }
    LIFE.floaters.push([place(boat(1.6), { x: W.x - 2, z: W.z + 1.8, yaw: 0.3, sway: 0.3 }), 0.5]);
    for (const a of [2.2, 2.8, 3.6, 4.4, 5.4, 0.4]) place(cattails(), { x: W.x + Math.cos(a) * W.rx * 1.08, z: W.z + Math.sin(a) * W.rz * 1.08, yaw: (rnd() - 0.5) * 0.5, sway: 0.7 });
    mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
    place(bamboo({ h: 10 }), { x: W.x - W.rx - 3, z: W.z - 3.5, cross: true, sway: 0.6 }); mark(W.x - W.rx - 3, W.z - 3.5, 2.6);
  }
  if (TERM === 'qiufen') {
    const [x, z] = [pathX(-2) + 5, -2];
    place(roundTree({ h: 9.5, accent: '#e8592a', accentN: 22, leaf: ['#d98a34', '#e8b444', '#b8582a'] }), { x, z, cross: true, sway: 0.5 }); mark(x, z, 3.4);
    place(scarecrow(3.6), { x: FIELDS[1][0] - 1, z: FIELDS[1][1] + 1, yaw: -0.2 });
    for (const [fx, fz] of [FIELDS[0], FIELDS[1], FIELDS[2]]) for (let k = 0; k < 5; k++) place(rnd() < 0.3 ? strawStack() : sheaf(), { x: fx + (rnd() - 0.5) * 9, z: fz + (rnd() - 0.5) * 5, yaw: (rnd() - 0.5) * 0.5 });
    place(villager({ coat: '#3f6a8a', hat: 'straw', hold: 'hoe' }), { x: FIELDS[1][0] + 3, z: FIELDS[1][1] + 2, scale: 1.15 });
  }
  if (TERM === 'dongzhi') {
    const W = WATER;
    place(snowman(3.0), { x: pathX(-1) - 4.2, z: -0.5, yaw: 0.2, scale: 1.1 }); mark(pathX(-1) - 4.2, -0.5, 2);
    for (const [z, sd] of [[-3, 1], [-11, 1], [-19, -1], [4, -1]]) { const x = pathX(z) + sd * 2.6; place(lanternPost(), { x, z, yaw: sd > 0 ? -0.3 : 0.3, scale: 1.25 }); H.lamp(x + sd * -0.8, 3.0, z + 0.3, 0.8, 9); mark(x, z, 1); }
    place(stoneLantern(), { x: W.x - W.rx - 1.5, z: W.z + 2.5 }); mark(W.x - W.rx - 1.5, W.z + 2.5, 1.2);
    place(blossomTree({ h: 7.5 }), { x: W.x - W.rx + 1, z: W.z - W.rz - 2.5, cross: true, sway: 0.3 }); mark(W.x - W.rx + 1, W.z - W.rz - 2.5, 3);
    place(villager({ coat: '#7a3a3a', hat: 'knit', scarf: '#e8d8b8' }), { x: W.x - 1, z: W.z + 0.5, scale: 1.4 });   // a skater on the ice
    place(villager({ coat: '#3a4a6a', hat: 'knit', scarf: PAL.accent }), { x: W.x + 2.2, z: W.z - 0.8, scale: 1.2 });
    mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
  }
  // far hills behind the village: nested sails stepped in value
  const hillCol = { lichun: '#9cb07a', xiazhi: '#6f9a5c', qiufen: '#c4924a', dongzhi: '#cdd3e2' }[TERM];
  const peak = (w, h) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - 0.15)); p.push([x, h * (1 - Math.pow(k, 1.7))]); } p.push([-w / 2, 0]); return p; };
  for (const [hx, hz] of [[-28, -36], [4, -40], [30, -35]]) for (let k = 0; k < 3; k++) {
    const col = P2.shade(hillCol, -0.15 + k * 0.1);
    place([P2.roughen(peak(12 - k * 2, 8 - k * 1.8), rnd), (P) => { P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0.3); P.felt(0.5); P.marks(SNOW ? 'dab' : 'scallop', { color: SNOW ? '#ffffff' : P2.shade(col, -0.25), alpha: 0.45, size: 0.05 }); if (SNOW) snowCap(P, null, scallopTop(P.box.x0 + P.box.w * 0.3, P.box.x1 - P.box.w * 0.3, P.box.y1 + 0.2, P.box.h * 0.3, 3)); P.innerShade(P2.shade(col, -0.5), { alpha: 0.3, blurPx: 10 }); }], { x: hx + (k - 1) * 1.2, z: hz + k * 1.5 });
    mark(hx, hz + 1.5, 6);
  }

  // the fill: woods (high), groups (middle), clearings (low), only where the camera sees
  rnd = P2.rng(202);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) + 0.16 * Math.sin(x * 0.21 + z * 0.15 + ph[2]) + 0.1 * Math.sin(x * 0.05 - z * 0.31 + ph[3]);
  const trees = [], placed = [];
  for (let gz = -44; gz <= 16; gz += 3.1) for (let gx = -44; gx <= 44; gx += 3.1) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
    if (!H.inFrame(x, z, 0.12, 4) || l < 0.28 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
    placed.push([x, z]);
    if (l > 0.56 && free(x, z, 1.6) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.8)) { trees.push([x, z]); place(tree(), { x, z, cross: true, sway: 0.7 }); }
    else if (free(x, z, 1.0)) group(x, z, kindsFor(3 + Math.floor(rnd() * 3)), 1.1);
  }
  for (let gz = -30; gz <= 12; gz += 2.0) for (let gx = -40; gx <= 40; gx += 2.0) {   // small fillers between the groups
    rnd = P2.rng(cellSeed(gx, gz, 69));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6, l = lush(x, z);
    if (!H.inFrame(x, z, 0.05, 1) || l < 0.3 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.8)) continue;
    placed.push([x, z]);
    const mk = SNOW ? pick([drift, rock, tuft]) : pick([tuft, tuft, rock, () => bush({ w: 2.6, flowers: TERM === 'xiazhi' ? null : PAL.blossom[0] })]);
    place(mk(), { x, z, yaw: (rnd() - 0.5) * 0.7, scale: 0.6 + rnd() * 0.25, sway: 0.5 });
  }
  // big blurred pieces across the bottom edge sell the miniature scale
  rnd = P2.rng(303);
  for (const [sx, dz, s, kind] of [[-1.05, 5.2, 1.9, 'tree'], [-0.4, 6.7, 1.7, 'bush'], [1.05, 7.2, 2.0, 'tree'], [0.3, 8.2, 1.4, 'bush']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    if (kind === 'bush') place(SNOW ? drift({ w: 5 }) : bush({ w: 5 }), { x: p.x, z: p.z + dz, scale: s });
    else place(SNOW ? pine() : tree(), { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.5 });
  }
}
buildWorld();

// ---- 8. a living world: this season's own life ---------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34] });
if (TERM === 'lichun') {
  life.fallers({ count: 36, cut: 'petal', colors: PAL.blossom, size: [0.16, 0.24], land: 9 });
  life.flock({ size: 4, height: 3.4, colors: ['#2e3440', '#3a4050'] });   // swallows back from the south
  life.flyers({ count: 6, colors: ['#fff6e0', '#f6d64a'], anchors: LIFE.flowers.slice(0, 6), roam: 1.4 });
  life.cloudShadows({ count: 3 });
}
if (TERM === 'xiazhi') {
  life.flyers({ count: 10, colors: ['#4a8ab0', '#d4452e', '#3a7a5a'], anchors: [[WATER.x, WATER.z], [WATER.x - 4, WATER.z + 1], [WATER.x + 4, WATER.z - 1], ...LIFE.flowers.slice(0, 5)], roam: 2.2, size: 0.26 });   // dragonflies over the pond
  life.flock({ size: 3, height: 3.4, colors: ['#f6f1e6', '#e9e2d4'] });
  life.cloudShadows({ count: 5 });
}
if (TERM === 'qiufen') {
  life.fallers({ count: 54, cut: 'leaf', colors: [...PAL.leaf, '#e8592a'], size: [0.2, 0.3], land: 9 });
  life.flock({ size: 7, height: 3.8, colors: ['#8a7a66', '#a8987e'] });   // geese heading south
  life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.2, 0.45], colors: ['#f3e8d2', '#ece0c8'] });
}
if (TERM === 'dongzhi') {
  life.fallers({ count: 90, cut: 'flake', colors: ['#ffffff', '#f2f4fa'], size: [0.12, 0.2], fall: [0.4, 0.7], land: 12 });
  life.puffs({ at: LIFE.chimneys, perEmitter: 4, life: 5, rise: 0.4, size: [0.22, 0.5], colors: ['#eef0f6', '#e2e6f0'] });
  life.setNight(0.5);
}
for (const [h, roam] of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam });
for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, roam: 1.0 });
life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- 9. the book: open on arrival, fold flat and turn on navigation ---------------------------------------------
// A page that arrives from a page turn (or a capture) rises by itself; the first visit waits for a tap on the cover,
// so the browser lets the paper sound play.
const arrived = (() => { try { return sessionStorage.getItem('jieqi-turn') === '1'; } catch { return false; } })();
try { sessionStorage.removeItem('jieqi-turn'); } catch { /* private mode */ }
const AUTO = arrived || navigator.webdriver || flags.TEST || Q.has('open');
if (AUTO) H.cue(0.15, () => H.setOpen(true));
H.start();
window.__book = {
  term: TERM,
  open() { H.setOpen(true); },
  turn(to) {
    H.recordFlap({ size: 1, up: false, key: 9999, pan: 0, distance: 1 });
    H.setOpen(false);
    return new Promise((res) => setTimeout(() => { try { sessionStorage.setItem('jieqi-turn', '1'); } catch { /* ignore */ } res(); }, 900));
  },
};
document.dispatchEvent(new CustomEvent('book-ready', { detail: { term: TERM, auto: AUTO } }));
