// 二十四节气立体书 · scene.js: one village through the 24 solar terms. ?term=<key> picks the page (default: the page
// nearest today). Four base worlds (spring / summer / autumn / winter) share the layout; each term dresses its base
// with its own palette, light, weather, fields, water, trees and landmark (VAR below). ?film=<shot> turns the page
// into a shot of the video: it rises by itself and the camera makes one move. harness.js and lib/ are the kit.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { TERMS, nearestTerm } from './terms.js';

const Q = new URLSearchParams(location.search);
const TERM = TERMS[Q.get('term')] ? Q.get('term') : nearestTerm();
const FILM = Q.has('film') ? Number(Q.get('film')) || 0 : null;
const D = P2.draw2;

// ---- 1. each term's dress -------------------------------------------------------------------------------------
// base: the season's world; field: how the fields are printed; water: the stream / pond and its state; trees: the
// fill's trees; landmark: the term's own scene; life: its weather and creatures; mood: its light; snow 0..1; frost
const VAR = {
  lichun: { base: 'spring', field: 'shoots', water: 'streamIce', trees: 'spring', landmark: 'ox', life: ['petals', 'swallows', 'butterflies', 'clouds'], dress: { couplets: true } },
  yushui: { base: 'spring', field: 'shoots', water: 'stream', trees: 'bud', landmark: 'umbrellas', mood: 'rain', life: ['rain', 'mist', 'swallows'],
    pal: { ground: '#cfd3b8', washes: ['#c2cab0', '#d6d8c2', '#c8cfb4', '#dcdcc8'] }, dress: { couplets: true } },
  jingzhe: { base: 'spring', field: 'ploughed', water: 'stream', trees: 'peach', landmark: 'plough', life: ['petals', 'bees', 'butterflies', 'clouds'] },
  chunfen: { base: 'spring', field: 'rape', water: 'stream', trees: 'spring', landmark: 'kites', life: ['swallows', 'butterflies', 'clouds'] },
  qingming: { base: 'spring', field: 'rape', water: 'stream', trees: 'willow', landmark: 'qingming', mood: 'mist', life: ['drizzle', 'mist', 'swallows'],
    pal: { ground: '#cdd4b4', washes: ['#bfcaa4', '#d4d8bc', '#c6cfa8', '#dadcc4'] } },
  guyu: { base: 'spring', field: 'tea', water: 'stream', trees: 'green', landmark: 'tea', life: ['drizzle', 'butterflies', 'clouds'] },
  lixia: { base: 'summer', field: 'wheatGreen', water: 'pond', trees: 'summer', landmark: 'eggs', life: ['butterflies', 'clouds', 'birds'], dress: { vine: true } },
  xiaoman: { base: 'summer', field: 'wheatTurn', water: null, trees: 'mulberry', landmark: 'mulberry', life: ['butterflies', 'clouds', 'birds'], dress: { vine: true } },
  mangzhong: { base: 'summer', field: 'mangzhong', water: null, trees: 'summer', landmark: 'planting', life: ['dragonflies', 'clouds', 'birds'], dress: { vine: true } },
  xiazhi: { base: 'summer', field: 'paddy', water: 'lotus', trees: 'summer', landmark: 'lotus', life: ['dragonflies', 'clouds', 'birds'], dress: { vine: true } },
  xiaoshu: { base: 'summer', field: 'paddy', water: 'lotus', trees: 'summer', landmark: 'melons', life: ['dragonflies', 'clouds'], mood: 'heat', dress: { vine: true } },
  dashu: { base: 'summer', field: 'paddy', water: 'lotus', trees: 'summer', landmark: 'cool', mood: 'summerNight', life: ['fireflies'], glow: true, dress: { vine: true, lanterns: true } },
  liqiu: { base: 'autumn', field: 'riceGreen', water: null, trees: 'earlyAutumn', landmark: 'melons', life: ['fewLeaves', 'clouds', 'birds'],
    pal: { ground: '#d2cc9c', washes: ['#c8c48c', '#dad4a8', '#c4c088', '#e0d8b0'], bush: ['#8a9a4a', '#b8a43e'] } },
  chushu: { base: 'autumn', field: 'rice', water: 'lanterns', trees: 'earlyAutumn', landmark: 'riverLanterns', mood: 'lanternDusk', glow: true, life: ['fireflies', 'puffs'], dress: { lanterns: true } },
  bailu: { base: 'autumn', field: 'rice', water: 'reeds', trees: 'pale', landmark: 'egrets', mood: 'dawn', life: ['mist', 'geese'],
    pal: { ground: '#dcd6b6', washes: ['#d4d0b0', '#e4e0c8', '#ccc8a8', '#e8e4d0'] } },
  qiufen: { base: 'autumn', field: 'rice', water: null, trees: 'persimmon', landmark: 'harvest', mood: 'harvest', life: ['leaves', 'geese', 'puffs'], dress: { corn: true } },
  hanlu: { base: 'autumn', field: 'stubble', water: null, trees: 'maple', landmark: 'chrysanthemum', mood: 'harvest', life: ['redLeaves', 'geese', 'puffs'], dress: { corn: true },
    pal: { leaf: ['#c8402e', '#e0703a', '#a83226'], bush: ['#b8582e', '#c8902e'] } },
  shuangjiang: { base: 'autumn', field: 'frostStubble', water: null, trees: 'bare', landmark: 'persimmonRack', mood: 'frost', frost: true, life: ['redLeaves', 'puffs', 'geese'], dress: { corn: true },
    pal: { ground: '#d8d2c2', washes: ['#e4e0d6', '#d0c8b4', '#ece8e0', '#d6cebc'], bush: ['#a86a3a', '#8a7a4a'] } },
  lidong: { base: 'winter', field: 'frostStubble', water: 'pondFrozen', trees: 'bareWinter', landmark: 'cabbages', mood: 'frost', frost: true, snow: 0, life: ['fewLeaves', 'puffs'],
    pal: { ground: '#d4d0c4', washes: ['#ccc6b6', '#dcd8cc', '#c8c2b0', '#e2ded4'], bush: ['#6c7a5a', '#8a7a5a'], path: '#e0d8c4' } },
  xiaoxue: { base: 'winter', field: 'snow', water: 'pondFrozen', trees: 'winter', landmark: 'jars', mood: 'snowDay', snow: 0.5, life: ['snowLight', 'puffs'],
    pal: { ground: '#e2e3e2', washes: ['#d4d8cc', '#eceeee', '#cfd4c6', '#f2f2f0'] } },
  daxue: { base: 'winter', field: 'snow', water: 'pondFrozen', trees: 'winter', landmark: 'snowball', mood: 'snowDay', snow: 1, life: ['snowHeavy', 'puffs'] },
  dongzhi: { base: 'winter', field: 'snow', water: 'pondFrozen', trees: 'winter', landmark: 'dongzhi', mood: 'snowdusk', snow: 1, glow: true, life: ['snow', 'puffs'], dress: { couplets: true, lanterns: true } },
  xiaohan: { base: 'winter', field: 'snow', water: 'pondFrozen', trees: 'plum', landmark: 'plums', mood: 'snowDay', snow: 1, life: ['snowLight', 'birds'], dress: { couplets: true } },
  dahan: { base: 'winter', field: 'snow', water: 'pondFrozen', trees: 'winter', landmark: 'newYear', mood: 'snowNight', snow: 1, glow: true, life: ['confetti', 'snowLight', 'puffs'], dress: { couplets: true, lanterns: true } },
};
const V = VAR[TERM], BASE = V.base, SNOW = (V.snow ?? 0) > 0, GLOW = !!V.glow;

// ---- 2. palettes: one per season, nudged per term (never the example's) -------------------------------------------
const PALS = {
  spring: { ground: '#d5d6b2', washes: ['#c9cfa0', '#dcd9b8', '#cfd3a8', '#e2dcc0'], path: '#e9e0c6', ink: '#3b2a26',
    wall: '#efe7d6', roof: '#59606c', wood: '#7a4a32', water: '#86b4b0', waterDeep: '#5f9894', ice: '#eef0ea',
    leaf: ['#9bb562', '#b8c874', '#7f9e4c'], blossom: ['#eea3b1', '#d9788e', '#f6c9cf'], accent: '#c8402e', gold: '#e0b04a',
    bush: ['#8fa85a', '#a8b86c'], stone: '#a9a495', field: '#b99a6c', shoot: '#86a64e', hill: '#9cb07a' },
  summer: { ground: '#c8cd98', washes: ['#b9c487', '#cdd29c', '#bfc98e', '#d8d6a8'], path: '#e6dcbf', ink: '#2f2a22',
    wall: '#f0e8d6', roof: '#4f5866', wood: '#6e4630', water: '#78aea4', waterDeep: '#4f8f88', ice: null,
    leaf: ['#5f8f48', '#7aa556', '#4a7a3e'], blossom: ['#f1a6b6', '#de7d95', '#fbe3e4'], accent: '#d4452e', gold: '#e8c04a',
    bush: ['#5f9050', '#7fa25a'], stone: '#a09c8a', field: '#7aa856', shoot: '#5c8f3e', hill: '#6f9a5c' },
  autumn: { ground: '#d9c89a', washes: ['#d4bf86', '#e0d2a4', '#cdb57c', '#e6d8ae'], path: '#efe3c4', ink: '#3a2414',
    wall: '#f1e6d0', roof: '#5a5c66', wood: '#7e4a2c', water: '#7fa8a0', waterDeep: '#5a8a82', ice: null,
    leaf: ['#dd8a34', '#e9b444', '#c7582e'], blossom: ['#e9603a', '#f08a3c', '#fbd36a'], accent: '#2f7a70', gold: '#e2b23e',
    bush: ['#b8902e', '#c46a34'], stone: '#a8977c', field: '#e2b648', shoot: '#c79a32', hill: '#c4924a' },
  winter: { ground: '#e4e7ec', washes: ['#d8dde8', '#eceef2', '#dfe2ec', '#f2f2f2'], path: '#d3d4dc', ink: '#2c2a36',
    wall: '#efe9dc', roof: '#4c5260', wood: '#6a4230', water: '#b8cbe0', waterDeep: '#93abc8', ice: '#e8eef6',
    leaf: ['#4d6e5c', '#5f826c', '#3c5a4c'], blossom: ['#c8344a', '#e05a6a', '#f4c8cc'], accent: '#c8302c', gold: '#f2c04e',
    bush: ['#5c7a68', '#6f8a74'], stone: '#9c9aa4', field: '#d4d8e2', shoot: '#9aa0ae', snow: '#f6f7fb', hill: '#cdd3e2' },
};
const PAL = { ...PALS[BASE], snow: '#f6f7fb', red: '#c8302c', ...(V.pal || {}) };

// ---- 3. light: the base's, or the term's own mood ---------------------------------------------------------------
const M = (o) => ({ ki: 3.0, dir: [-0.85, 0.55, 0.5], fi: 0.9, si: 0.45, ...o });
const MY_MOODS = {
  ...MOODS,
  harvest: M({ key: '#ffc68a', ki: 3.3, fill: '#bcbcd6', fi: 0.85, sky: '#ffe4c0', skyG: '#8a7660', si: 0.42, leak: '#8c4a2a', post: { exposure: 0.9, tint: [1.02, 0.99, 0.97], saturation: 1.0, haze: '#e8c48a' } }),
  rain: M({ key: '#eef0ee', ki: 2.3, dir: [-0.7, 0.9, 0.5], fill: '#c8d4d6', fi: 1.15, sky: '#e2e8e4', skyG: '#7a8a84', si: 0.7, leak: '#4a6a66', wrap: 0.4,
    post: { exposure: 1.0, tint: [0.99, 1.0, 1.01], saturation: 0.88, haze: '#c6d0ca', hazeStart: 20, hazeEnd: 70, hazeAmount: 0.45 } }),
  mist: M({ key: '#f6f0e4', ki: 2.5, dir: [-0.75, 0.8, 0.5], fill: '#d2dad6', fi: 1.05, sky: '#eaece4', skyG: '#7e8a80', si: 0.65, leak: '#566e5a', wrap: 0.35,
    post: { exposure: 1.0, tint: [1.0, 1.0, 1.0], saturation: 0.92, haze: '#d4dcd2', hazeStart: 18, hazeEnd: 66, hazeAmount: 0.5 } }),
  heat: M({ key: '#fff0c8', ki: 3.5, dir: [-0.7, 1.15, 0.5], fill: '#f0eed0', fi: 0.85, sky: '#fff6dc', skyG: '#8a8a60', si: 0.45, leak: '#5a6a2a', post: { exposure: 0.98, tint: [1.02, 1.0, 0.96], saturation: 1.04, haze: '#e8e0b0' } }),
  summerNight: M({ key: '#b8c8f0', ki: 1.5, dir: [-0.8, 0.8, 0.5], fill: '#6a80c0', fi: 0.75, sky: '#3a4c98', skyG: '#202438', si: 0.9, leak: '#22366a', wrap: 0.4, glow: 1.4, lamp: 5,
    post: { exposure: 1.0, tint: [0.98, 1.0, 1.03], saturation: 1.1, haze: '#14244a', hazeStart: 16, hazeEnd: 58, hazeAmount: 0.8, vignette: 0.14, vignetteColor: '#0a1024', shadowTint: '#142048', shadowLift: 0.05 } }),
  lanternDusk: M({ key: '#ffaa7a', ki: 2.8, dir: [-0.87, 0.4, 0.5], fill: '#7a6cb0', fi: 1.25, sky: '#b0a0d4', skyG: '#5a4a78', si: 1.0, leak: '#5a3a7a', glow: 1.3, lamp: 6.5,
    post: { exposure: 1.0, tint: [1.02, 0.97, 1.0], saturation: 0.98, haze: '#c08aa0', hazeStart: 24, hazeEnd: 80, hazeAmount: 0.45, vignette: 0.14, vignetteColor: '#1a1430', shadowTint: '#241e50' } }),
  dawn: M({ key: '#ffe2c4', ki: 2.7, dir: [-0.88, 0.42, 0.5], fill: '#c4cce0', fi: 1.1, sky: '#eef0f4', skyG: '#7a7a8a', si: 0.6, leak: '#5a5a8a', wrap: 0.35,
    post: { exposure: 1.0, tint: [1.0, 1.0, 1.02], saturation: 0.9, haze: '#e2e4e6', hazeStart: 18, hazeEnd: 70, hazeAmount: 0.5 } }),
  frost: M({ key: '#fff2e2', ki: 2.9, dir: [-0.85, 0.5, 0.5], fill: '#c8d2ee', fi: 1.0, sky: '#eef2fa', skyG: '#7a7e92', si: 0.55, leak: '#4a5a8a',
    post: { exposure: 0.98, tint: [0.99, 1.0, 1.03], saturation: 0.92, haze: '#d8dcea' } }),
  snowDay: M({ key: '#fbf0e0', ki: 2.9, dir: [-0.85, 0.55, 0.5], fill: '#bcc8ec', fi: 1.0, sky: '#eef2fb', skyG: '#7a80a0', si: 0.6, leak: '#4a5aa0',
    post: { exposure: 0.97, tint: [0.99, 1.0, 1.03], saturation: 1.0, haze: '#d6dcee' } }),
  snowdusk: M({ key: '#ffc39a', dir: [-0.86, 0.42, 0.5], fill: '#8e9ad6', fi: 1.25, sky: '#c4cbeb', skyG: '#6c6a92', si: 1.0, leak: '#4a54a0', glow: 1.25, lamp: 5.5,
    post: { exposure: 1.0, tint: [1.0, 0.98, 1.02], saturation: 1.02, haze: '#aab2d6', hazeStart: 26, hazeEnd: 84, hazeAmount: 0.35, vignette: 0.12, vignetteColor: '#1a1e3c', shadowTint: '#2e3878' } }),
  snowNight: M({ key: '#c8d4ff', ki: 1.7, dir: [-0.8, 0.8, 0.5], fill: '#7a8ed0', fi: 0.85, sky: '#4a60b0', skyG: '#22263a', si: 0.9, leak: '#2a3a8a', wrap: 0.4, glow: 1.5, lamp: 6,
    post: { exposure: 1.0, tint: [0.99, 0.98, 1.03], saturation: 1.1, haze: '#1a2654', hazeStart: 16, hazeEnd: 60, hazeAmount: 0.75, vignette: 0.12, vignetteColor: '#0a0c24', shadowTint: '#18204c', shadowLift: 0.05 } }),
};
const LIGHT = {
  spring: { key: '#fff0dc', keyIntensity: 3.0, fill: '#e8ecda', fillIntensity: 0.85, sky: '#f6f4e2', leak: '#6c7a3a' },
  summer: { key: '#fff3d6', keyIntensity: 3.2, keyDir: [-0.75, 1.05, 0.55], fill: '#eaf0d8', fillIntensity: 0.85, sky: '#fbf6e0', leak: '#4e6e34' },
  autumn: { leak: '#8c4a2a' },
  winter: { key: '#fbf0e0', fill: '#c8d2ee', leak: '#4a5aa0' },
}[BASE];

// the leading line: a stone-slab path from the bottom right to the top left, bending twice in frame
const pathX = (z) => 5 + z * 0.65 + Math.sin(z * 0.13 + 1) * 2.4 + Math.sin(z * 0.21 + 0.4) * 2.6;
const H = createHarness({ ground: PAL.ground, stock: SNOW || V.frost ? '#eef1f6' : '#f7f0e2', view: { pitch: 47, dist: 64, target: [1, 1.5, -7] },
  light: LIGHT, moods: MY_MOODS, mood: V.mood || null, autoOpen: false, subject: [1, -5] });
const { flags } = H;

// ---- 4. water and fields ----------------------------------------------------------------------------------------
const POND = { x: pathX(-7) + 12.5, z: -7, rx: 9, rz: 5 };
const WATER = {
  stream: { kind: 'stream' }, streamIce: { kind: 'stream', ice: true },
  pond: { kind: 'pond', ...POND }, lotus: { kind: 'pond', lotus: true, ...POND }, lanterns: { kind: 'pond', ...POND }, reeds: { kind: 'pond', ...POND },
  pondFrozen: { kind: 'pond', x: pathX(-8) + 12, z: -8.5, rx: 7.5, rz: 4.2, frozen: true },
}[V.water] || null;
const streamX = (z) => 30 + z * 0.9 + Math.sin(z * 0.17 + 0.6) * 2.6;
const pondPts = (W, k, n = 44) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, w = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2); return [W.x + Math.cos(a) * W.rx * k * w, W.z + Math.sin(a) * W.rz * k * w]; });
const inPond = (x, z, k = 1) => WATER?.kind === 'pond' && ((x - WATER.x) / (WATER.rx * k)) ** 2 + ((z - WATER.z) / (WATER.rz * k)) ** 2 < 1;
const FIELDS = WATER?.kind === 'pond' && BASE !== 'winter' ? [[24, -25, 12, 8, 0.2], [30, 4, 11, 7, -0.25], [-24, 5, 10, 6, 0.3]]
  : { spring: [[20, -24, 13, 8, 0.25], [24, 2, 10, 7, -0.2]], summer: [[14, -21, 14, 9, 0.2], [20, -6, 13, 8, -0.15], [26, 7, 12, 7, 0.1], [-25, 6, 10, 6, 0.3]],
    autumn: [[14, -21, 14, 9, 0.2], [20, -6, 13, 8, -0.15], [26, 7, 12, 7, 0.1], [-25, 6, 10, 6, 0.3]], winter: [[22, -26, 12, 8, 0.2]] }[BASE];
// how each field prints: base colour, its row marks
const FIELD_KIND = (i) => (V.field === 'mangzhong' ? (i === 0 || i === 3 ? 'wheatGold' : 'paddyPlant') : V.field);
const FIELD_COL = { shoots: '#b99a6c', ploughed: '#a8845a', rape: '#e6c63e', tea: '#6a9450', wheatGreen: '#a8b866', wheatTurn: '#c8c060', wheatGold: '#e2bc52',
  paddy: PAL.water, paddyPlant: PAL.water, rice: '#e2b648', riceGreen: '#bcb854', stubble: '#c8a870', frostStubble: '#d8d2c4', snow: '#d4d8e2' };

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes(PAL.washes);
  const curve = (x, z, l, up, col, w) => { g.strokeStyle = col; g.lineWidth = w * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - up, X(x) + l / 2, Z(z)); g.stroke(); };
  const tufts = (px, py, col, n, L, spread, wf = 0.28) => { g.fillStyle = col; for (let q = 0; q < n; q++) P2.fillLeaf(g, px, py, L * (0.85 + rnd() * 0.3), -Math.PI / 2 + (q - (n - 1) / 2) * spread, wf); };
  FIELDS.forEach(([fx, fz, fw, fd, fa], i) => {
    const kind = FIELD_KIND(i), col = FIELD_COL[kind], wet = kind === 'paddy' || kind === 'paddyPlant';
    const ca = Math.cos(fa), sa = Math.sin(fa), corner = ([u, v]) => [fx + u * ca - v * sa, fz + u * sa + v * ca];
    const rect = [[-fw / 2, -fd / 2], [fw / 2, -fd / 2], [fw / 2, fd / 2], [-fw / 2, fd / 2]].map(corner);
    torn(rect, P2.rgba(col, 0.88));
    g.save(); g.translate(X(fx), Z(fz)); g.rotate(fa);
    const rowStep = kind === 'tea' ? 1.3 : 0.85, colStep = kind === 'paddyPlant' ? 0.9 : 0.7;
    for (let v = -fd / 2 + 0.6; v < fd / 2 - 0.3; v += rowStep) {
      if (kind === 'tea') { g.fillStyle = P2.shade(col, -0.22); g.beginPath(); g.roundRect((-fw / 2 + 0.4) * ppu, (v - 0.4) * ppu, (fw - 0.8) * ppu, 0.8 * ppu, 0.4 * ppu); g.fill();
        g.fillStyle = '#a8cc70'; for (let u = -fw / 2 + 0.6; u < fw / 2 - 0.5; u += 0.5) { g.beginPath(); g.arc(u * ppu, (v - 0.15 + rnd() * 0.2) * ppu, 0.12 * ppu, 0, 7); g.fill(); } continue; }
      if (kind === 'ploughed' || kind === 'frostStubble' || kind === 'stubble') { g.strokeStyle = P2.rgba(P2.shade(col, -0.3), 0.6); g.lineWidth = 0.16 * ppu; g.beginPath(); g.moveTo((-fw / 2 + 0.4) * ppu, v * ppu); g.lineTo((fw / 2 - 0.4) * ppu, (v + 0.15) * ppu); g.stroke(); }
      if (kind === 'snow') { g.strokeStyle = P2.rgba('#aab4c8', 0.5); g.lineWidth = 0.12 * ppu; g.beginPath(); g.moveTo((-fw / 2 + 0.4) * ppu, v * ppu); g.lineTo((fw / 2 - 0.4) * ppu, (v + 0.2) * ppu); g.stroke(); continue; }
      for (let u = -fw / 2 + 0.5; u < fw / 2 - 0.4; u += colStep) {
        const px = u * ppu, py = v * ppu;
        if (kind === 'shoots' || kind === 'ploughed') { if (kind === 'ploughed' && rnd() < 0.6) continue; tufts(px, py, P2.rgba(PAL.shoot, 0.85), 2, 0.38 * ppu, 0.5, 0.35); }
        else if (kind === 'rape') { tufts(px, py + 0.2 * ppu, '#7a9a3e', 3, 0.4 * ppu, 0.45); g.fillStyle = rnd() < 0.5 ? '#f6d84a' : '#f0c430'; for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(px + (rnd() - 0.5) * 0.4 * ppu, py - (0.2 + rnd() * 0.3) * ppu, 0.11 * ppu, 0, 7); g.fill(); } }
        else if (kind === 'paddy') tufts(px, py, rnd() < 0.5 ? '#5f9446' : '#78a850', 3, 0.48 * ppu, 0.45, 0.25);
        else if (kind === 'paddyPlant') { if ((u + fw) % 1.8 > 0.9 && v > 0) continue; tufts(px, py, '#86b45a', 3, 0.3 * ppu, 0.5, 0.25); }
        else if (kind === 'frostStubble') { tufts(px, py, rnd() < 0.5 ? '#b0a080' : '#c8b898', 2, 0.25 * ppu, 0.6, 0.3); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(px + 0.2 * ppu, py - 0.1 * ppu, 0.08 * ppu, 0, 7); g.fill(); }
        else if (kind === 'stubble') tufts(px, py, rnd() < 0.5 ? '#a8864a' : '#d4b870', 3, 0.28 * ppu, 0.5, 0.3);
        else tufts(px, py, rnd() < 0.5 ? P2.shade(col, -0.25) : P2.shade(col, 0.15), 3, 0.42 * ppu, 0.5, 0.3);
      }
    }
    g.restore();
    if (wet) { g.strokeStyle = P2.rgba('#a89a6a', 0.6); g.lineWidth = 0.35 * ppu; g.beginPath(); rect.forEach(([x, z], k) => (k ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.stroke(); }
  });
  if (WATER?.kind === 'stream') {
    torn(band(streamX, (z) => 3.0 + Math.sin(z * 0.4) * 0.2), '#efe8d2');
    torn(band(streamX, (z) => 2.4 + Math.sin(z * 0.3 + 1) * 0.2), PAL.water, 'rgba(250,246,230,0.4)');
    ribbon(streamX, 2.1, P2.rgba(PAL.waterDeep, 0.5), undefined, undefined, 0.4);
    if (WATER.ice) for (let k = 0; k < 46; k++) {   // thawing ice floes (鱼陟负冰)
      const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0), x = streamX(z) + (rnd() - 0.5) * 3.4, s = 0.4 + rnd() * 0.7;
      torn(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283 + rnd() * 0.4; return [x + Math.cos(a) * s * 1.4, z + Math.sin(a) * s * 0.8]; }), P2.rgba(PAL.ice, 0.92), 'rgba(255,255,255,0.8)');
    }
    for (let k = 0; k < 120; k++) { const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0); curve(streamX(z) + (rnd() - 0.5) * 3.4, z, (0.5 + rnd()) * ppu, 0.1 * ppu, P2.rgba('#f4f0e0', 0.8), 0.1); }
  }
  if (WATER?.kind === 'pond') {
    torn(pondPts(WATER, 1.12), WATER.frozen ? '#f4f6fa' : '#ece4c8');
    torn(pondPts(WATER, 1.0), WATER.frozen ? PAL.ice || '#e8eef6' : PAL.water, 'rgba(255,250,236,0.45)');
    torn(pondPts(WATER, 0.62), P2.rgba(PAL.waterDeep, WATER.frozen ? 0.35 : 0.5), 'rgba(0,0,0,0)');
    if (WATER.frozen) {
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 0.09 * ppu;
      for (let k = 0; k < 16; k++) { let x = WATER.x + (rnd() - 0.5) * WATER.rx * 1.2, z = WATER.z + (rnd() - 0.5) * WATER.rz * 1.2; g.beginPath(); g.moveTo(X(x), Z(z)); for (let s = 0; s < 4; s++) { x += (rnd() - 0.5) * 2.2; z += (rnd() - 0.5) * 1.2; g.lineTo(X(x), Z(z)); } if (inPond(x, z, 0.95)) g.stroke(); }
      g.strokeStyle = P2.rgba('#8ea4c4', 0.5); g.lineWidth = 0.07 * ppu;
      for (let k = 0; k < 5; k++) { const x = WATER.x + (rnd() - 0.5) * WATER.rx, z = WATER.z + (rnd() - 0.5) * WATER.rz; g.beginPath(); g.ellipse(X(x), Z(z), (1 + rnd()) * ppu, (0.5 + rnd() * 0.4) * ppu, rnd(), 0, 5); g.stroke(); }
    } else {
      for (let k = 0; k < 60; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.9; curve(WATER.x + Math.cos(a) * WATER.rx * r, WATER.z + Math.sin(a) * WATER.rz * r, (0.4 + rnd() * 0.7) * ppu, 0.1 * ppu, P2.rgba('#f4f0e0', 0.8), 0.1); }
      const pads = WATER.lotus ? 26 : 9;
      for (let k = 0; k < pads; k++) {
        const a = rnd() * 6.283, r = 0.25 + rnd() * 0.65, x = WATER.x + Math.cos(a) * WATER.rx * r, z = WATER.z + Math.sin(a) * WATER.rz * r, rr = (0.45 + rnd() * 0.35) * ppu;
        g.fillStyle = BASE === 'autumn' ? (rnd() < 0.5 ? '#8a8a3e' : '#a8903a') : rnd() < 0.5 ? '#4f8a48' : '#6aa258'; g.beginPath(); g.moveTo(X(x), Z(z)); g.arc(X(x), Z(z), rr, a, a + 5.8); g.closePath(); g.fill();
      }
    }
  }
  // the path: stone slabs on a torn pale strip; in snow a trodden track with footprints
  torn(band(pathX, (z) => 1.5 + Math.sin(z * 0.5) * 0.12), PAL.path);
  for (const sd of [-1, 1]) ribbon((z) => pathX(z) + sd * (1.7 + Math.sin(z * 0.5) * 0.12), 0.36, P2.rgba(P2.shade(PAL.ground, -0.2), 0.3), undefined, undefined, 0.15);
  if (V.snow >= 1) for (let z = H.bounds.z0, k = 0; z < H.bounds.z1; z += 0.55, k++) {
    const x = pathX(z) + (k % 2 ? 0.35 : -0.35) + Math.sin(z * 0.7) * 0.4;
    g.fillStyle = P2.rgba('#8f98b8', 0.45); g.beginPath(); g.ellipse(X(x), Z(z), 0.16 * ppu, 0.26 * ppu, 0, 0, 7); g.fill();
  } else for (let z = H.bounds.z0; z < H.bounds.z1; z += 1.05 + rnd() * 0.2) {
    const x = pathX(z), dx = pathX(z + 0.5) - pathX(z - 0.5), a = Math.atan2(1, dx) + Math.PI / 2, w = (1.1 + rnd() * 0.25) * ppu, d = (0.42 + rnd() * 0.1) * ppu;
    g.save(); g.translate(X(x + (rnd() - 0.5) * 0.3), Z(z)); g.rotate(-a + Math.PI / 2 + (rnd() - 0.5) * 0.15);
    g.fillStyle = P2.shade(PAL.stone, (rnd() - 0.3) * 0.18 + (V.mood === 'rain' || V.mood === 'mist' ? -0.12 : 0)); g.beginPath(); g.roundRect(-w, -d, 2 * w, 2 * d, 0.12 * ppu); g.fill();
    g.strokeStyle = P2.rgba(P2.shade(PAL.stone, -0.4), 0.45); g.lineWidth = 1.4; g.stroke();
    if (SNOW || V.frost) { g.fillStyle = P2.rgba('#ffffff', V.frost ? 0.45 : 0.8); g.beginPath(); g.ellipse((rnd() < 0.5 ? -1 : 1) * w * 0.75, (rnd() - 0.5) * d, w * 0.55, d * 1.1, 0, 0, 7); g.fill(); }
    g.restore();
  }
  // rain puddles on the path and ground
  if (V.mood === 'rain' || V.life.includes('drizzle')) for (let k = 0; k < 40; k++) { const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0), x = pathX(z) + (rnd() - 0.5) * 6; g.fillStyle = P2.rgba(PAL.water, 0.5); g.beginPath(); g.ellipse(X(x), Z(z), (0.4 + rnd() * 0.6) * ppu, (0.2 + rnd() * 0.2) * ppu, 0, 0, 7); g.fill(); }
  drifts((x, y) => {
    const q = rnd();
    if (V.snow >= 1) { g.fillStyle = q < 0.6 ? 'rgba(255,255,255,0.9)' : P2.rgba('#a8b2cc', 0.5); g.beginPath(); g.ellipse(x, y, 2.5 + rnd() * 3, 1.4 + rnd(), 0, 0, 7); g.fill(); return; }
    if (V.snow > 0 && q < 0.5) { g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.ellipse(x, y, 4 + rnd() * 5, 2 + rnd() * 2, 0, 0, 7); g.fill(); return; }
    if (V.frost && q < 0.4) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(x, y, 1.2 + rnd(), 0, 7); g.fill(); return; }
    if (q < 0.7) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? P2.shade(PAL.bush[0], -0.15) : PAL.bush[1], 0.75); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
    else if (BASE === 'autumn' || BASE === 'winter') { g.fillStyle = PAL.leaf[Math.floor(rnd() * 3)]; P2.fillLeaf(g, x, y, 5 + rnd() * 3, rnd() * 6.28, 0.4); }
    else { g.fillStyle = rnd() < 0.5 ? '#f4ead2' : BASE === 'spring' ? PAL.blossom[1] : PAL.blossom[0]; for (let s = 0; s < 5; s++) { const t = s / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2.2, y + Math.sin(t) * 2.2, 1.6, 0, 7); g.fill(); } }
  });
});

// ---- 5. the pieces: outlines + layered prints, designed for this village ------------------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const CAPS = SNOW || V.frost;   // snow (or frost) settles on tops
const capCol = () => (SNOW ? PAL.snow : 'rgba(246,248,252,0.85)');
const snowCap = (P, pts) => { if (!CAPS) return; P.layer((gg) => { gg.beginPath(); pts.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); gg.fill(); }, capCol(), { lip: 1, shadow: 0.8, shadowColor: 'rgba(60,70,130,0.35)' }); };
const scallopTop = (x0, x1, yTop, depth, n) => {
  const pts = [[x0, yTop]];
  for (let i = 0; i <= n * 6; i++) { const t = i / (n * 6), x = x1 - t * (x1 - x0); pts.push([x, yTop - depth * (0.55 + 0.45 * Math.abs(Math.sin(t * n * Math.PI)))]); }
  pts.push([x1, yTop]); return pts.reverse();
};
const capDepth = (d) => d * (SNOW ? Math.max(0.5, V.snow) : 0.35);

// a round-crowned tree: a lobed crown on a tapered trunk; leaves laid in two tones, fruit or blossom as the accent layer
function roundTree({ h = between(7, 9), w = null, leaf = PAL.leaf, trunk = PAL.wood, accent = null, accentN = 0, blossom = false } = {}) {
  w = w ?? h * between(0.74, 0.84);
  const th = h * 0.3, ry = (h - th) / 2, rx = w / 2, cy = th + ry, ph = rnd() * 6.28;
  const lobes = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283 + ph; return [Math.cos(a) * rx * 0.44, cy + Math.sin(a) * ry * 0.4, rx * 0.54, ry * 0.58]; });
  const crown = (g) => { D.ell(g, 0, cy, rx * 0.8, ry * 0.82); for (const [x, y, a, b] of lobes) D.ell(g, x, y, a, b); };
  const trunkPoly = [[-w * 0.075, 0], [w * 0.075, 0], [w * 0.04, th + ry * 0.5], [-w * 0.04, th + ry * 0.5]];
  const pts = P2.roughen(P2.fromDrawing((g) => { D.poly(g, trunkPoly); crown(g); }, { w: w * 1.08, h: h * 1.04, name: 'tree' }), rnd);
  const seed = Math.floor(rnd() * 1e6);
  return [pts, (P) => {
    const r = P2.rng(seed);
    P.gradient(P2.shade(leaf[0], 0.08), P2.shade(leaf[0], -0.2), 0.4); P.felt(0.5);
    P.layer((g) => { D.poly(g, trunkPoly.map(([x, y]) => [x, y - (y === 0 ? 1 : 0)])); P2.fillLimb(g, 0, th * 0.9, -w * 0.08, th + ry * 0.4, -w * 0.2, th + ry * 0.7, w * 0.04, w * 0.02); P2.fillLimb(g, 0, th, w * 0.1, th + ry * 0.5, w * 0.22, th + ry * 0.8, w * 0.04, w * 0.02); }, trunk, { lip: 0.8 });
    P.layer((g) => crown(g), leaf[0], { rim: 0.5 });
    const inCrown = () => { const a = r() * 6.283, d = Math.sqrt(r()) * 0.82; return [Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]; };
    P.layer((g) => { for (let i = 0; i < 20; i++) { const [x, y] = inCrown(); P2.fillLeaf(g, x, y, w / 6.5, Math.PI / 2 + (r() - 0.5) * 2.4, 0.32); } }, leaf[1], { depth: 0.8 });
    P.layer((g) => { for (let i = 0; i < 11; i++) { const [x, y] = inCrown(); P2.fillLeaf(g, x, y, w / 7.5, Math.PI / 2 + (r() - 0.5) * 2.6, 0.32); } }, leaf[2], { depth: 0.8 });
    if (blossom) P.layer((g) => { for (let i = 0; i < 22; i++) { const [x, y] = inCrown(); P2.motif.flower(g, x, y, w * 0.06, i % 3 ? PAL.blossom[0] : PAL.blossom[2], PAL.gold); } }, PAL.blossom[0], { depth: 0.7 });
    if (accent) P.layer((g) => { for (let i = 0; i < accentN; i++) { const [x, y] = inCrown(); g.beginPath(); g.arc(x, y, w * 0.05, 0, 7); g.fill(); } }, accent, { depth: 0.8 });
    if (CAPS) snowCap(P, scallopTop(-rx * 0.75, rx * 0.75, h * 1.01, capDepth(ry * 0.4), 5));
    P.innerShade(P2.shade(leaf[0], -0.6), { alpha: 0.3, blurPx: 8 });
  }];
}

// a weeping willow: a crown with hanging strands, each laid with small leaves
function willow({ h = between(8, 9.5) } = {}) {
  const w = h * 0.8, cy = h * 0.78, n = 8;
  const strands = Array.from({ length: n }, (_, i) => { const x = -w * 0.42 + i * w * 0.84 / (n - 1), len = h * (0.36 + 0.16 * Math.sin(i * 1.7 + 1)); return [x, cy - len, w * 0.075]; });
  const crown = (g) => { D.ell(g, 0, cy, w * 0.48, h * 0.2); D.ell(g, -w * 0.18, cy + h * 0.06, w * 0.28, h * 0.15); D.ell(g, w * 0.2, cy + h * 0.05, w * 0.27, h * 0.14); };
  const hang = (g) => { for (const [x, y0, sw] of strands) D.rect(g, x - sw / 2, y0, sw, cy - y0, sw / 2); };
  const trunkPoly = [[-w * 0.07, 0], [w * 0.07, 0], [w * 0.035, cy], [-w * 0.035, cy]];
  const pts = P2.roughen(P2.fromDrawing((g) => { D.poly(g, trunkPoly); crown(g); hang(g); }, { w: w * 1.08, h: h * 1.03, name: 'willow' }), rnd, { amp: 0.04 });
  const seed = Math.floor(rnd() * 1e6), lf = BASE === 'spring' ? ['#9bb562', '#b8c874'] : PAL.leaf;
  return [pts, (P) => {
    const r = P2.rng(seed);
    P.gradient(lf[1], P2.shade(lf[0], -0.1), 0.2); P.felt(0.5);
    P.layer((g) => D.poly(g, trunkPoly.map(([x, y]) => [x, y === 0 ? -1 : y])), PAL.wood, { lip: 0.8 });
    P.layer((g) => crown(g), lf[0], { rim: 0.5 });
    P.layer((g) => hang(g), lf[1], { depth: 0.7 });
    P.layer((g) => { for (const [x, y0] of strands) for (let y = y0 + 0.3; y < cy + h * 0.1; y += 0.42) { P2.fillLeaf(g, x, y, 0.42, -Math.PI / 2 - 0.6 + r() * 0.2, 0.32); P2.fillLeaf(g, x, y + 0.2, 0.42, -Math.PI / 2 + 0.6 - r() * 0.2, 0.32); } }, P2.shade(lf[1], 0.15), { depth: 0.6 });
    P.innerShade(P2.shade(lf[0], -0.6), { alpha: 0.28, blurPx: 8 });
  }];
}

// a pine: 4 tiers, each its own cut layer, caps of snow in winter
function pine({ h = between(7.5, 10) } = {}) {
  const w = h * 0.56, tiers = 4, tierPoly = (k) => { const y0 = h * (0.16 + k * 0.19), y1 = y0 + h * 0.36, hw = w / 2 * (1 - k * 0.2); return [[-hw, y0], [hw, y0], [0, y1]]; };
  const trunk = [[-w * 0.07, 0], [w * 0.07, 0], [w * 0.07, h * 0.3], [-w * 0.07, h * 0.3]];
  const lf = BASE === 'winter' ? PAL.leaf : ['#4d6e5c', '#5f826c', '#3c5a4c'];
  const pts = P2.roughen(P2.fromDrawing((g) => { D.poly(g, trunk); for (let k = 0; k < tiers; k++) D.poly(g, tierPoly(k)); }, { w: w * 1.08, h: h * 1.12, name: 'pine' }), rnd, { amp: 0.03 });
  return [pts, (P) => {
    P.gradient(lf[0], P2.shade(lf[2], -0.1), 0.2); P.felt(0.5);
    P.layer((g) => D.poly(g, trunk.map(([x, y]) => [x, y === 0 ? -1 : y])), PAL.wood, { lip: 0.8 });
    for (let k = 0; k < tiers; k++) {
      P.layer((g) => D.poly(g, tierPoly(k)), k % 2 ? lf[1] : lf[0], { rim: 0.6 });
      const [[x0, y0], [x1]] = tierPoly(k);
      P.marks('scallop', { color: P2.shade(lf[2], -0.2), alpha: 0.4, size: 0.05, region: { x0, x1, y0, y1: y0 + h * 0.12 } });
      if (CAPS) { const yt = y0 + h * 0.36, hw = (x1 - x0) / 2, k2 = SNOW ? Math.max(0.6, V.snow) : 0.35; snowCap(P, [[0, yt], [hw * 0.55 * k2, yt - h * 0.17 * k2], ...scallopTop(-hw * 0.55 * k2, hw * 0.55 * k2, yt - h * 0.17 * k2, h * 0.05 * k2, 3).slice(1, -1).reverse(), [-hw * 0.55 * k2, yt - h * 0.17 * k2]]); }
    }
    P.innerShade(P2.shade(lf[2], -0.6), { alpha: 0.3, blurPx: 8 });
  }];
}

// a branchy tree: dark crooked limbs with clusters at the tips: blossom (plum, peach), fruit (bare persimmon) or none
function branchTree({ h = between(6, 7.5), cols = PAL.blossom, kind = 'blossom' } = {}) {
  const w = h * 0.9, seed = Math.floor(rnd() * 1e6), r0 = P2.rng(seed);
  const limbs = [[0, h * 0.35, -w * 0.15, h * 0.62, -w * 0.38, h * 0.78], [0, h * 0.4, w * 0.12, h * 0.68, w * 0.36, h * 0.86], [0, h * 0.42, -w * 0.02, h * 0.75, -w * 0.08, h * 0.97], [-w * 0.1, h * 0.55, -w * 0.3, h * 0.6, -w * 0.44, h * 0.55], [w * 0.06, h * 0.55, w * 0.3, h * 0.55, w * 0.42, h * 0.62]];
  const clusters = []; for (const [, , , , x, y] of limbs) for (let k = 0; k < 3; k++) clusters.push([x * (0.6 + k * 0.2) + (r0() - 0.5) * w * 0.1, y * (0.82 + k * 0.08) + (r0() - 0.5) * h * 0.06, w * (0.1 + r0() * 0.04) * (kind === 'bare' ? 0.45 : 1)]);
  const wood = (g) => { P2.fillLimb(g, 0, 0, -w * 0.04, h * 0.2, 0, h * 0.42, w * 0.14, w * 0.08); for (const L of limbs) P2.fillLimb(g, ...L, w * 0.07, w * 0.035); };
  const pts = P2.roughen(P2.fromDrawing((g) => { g.fillStyle = '#000'; wood(g); if (kind !== 'bare') for (const [x, y, rr] of clusters) D.ell(g, x, y, rr, rr * 0.9); }, { w: w * 1.5, h: h * 1.2, name: 'branch tree' }), rnd, { amp: 0.03 });
  return [pts, (P) => {
    const r = P2.rng(seed + 1);
    P.fill(P2.shade(PAL.wood, -0.1)); P.felt(0.4);
    if (kind !== 'bare') P.layer((g) => { for (const [x, y, rr] of clusters) D.ell(g, x, y, rr, rr * 0.9); }, kind === 'fruit' ? '#8a5a2a' : cols[2], { rim: 0.5 });
    P.layer((g) => wood(g), P2.shade(PAL.wood, -0.25), { lip: 0.8, depth: 0.8 });
    if (CAPS) P.layer((g) => { for (const [x0, y0, , , x1, y1] of limbs) { g.beginPath(); g.moveTo(x0, y0 + w * 0.03); g.lineTo(x1, y1 + w * 0.02); g.lineWidth = w * 0.03; g.strokeStyle = capCol(); g.stroke(); } }, capCol(), { lip: 1 });
    if (kind === 'blossom') P.layer((g) => { for (const [x, y, rr] of clusters) for (let k = 0; k < 4; k++) P2.motif.flower(g, x + (r() - 0.5) * rr * 1.3, y + (r() - 0.5) * rr * 1.1, rr * 0.42, k % 2 ? cols[0] : cols[1], PAL.gold); }, cols[0], { depth: 0.7 });
    if (kind === 'fruit') P.layer((g) => { for (const [x, y, rr] of clusters) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + (r() - 0.5) * rr * 1.2, y + (r() - 0.5) * rr, rr * 0.34, 0, 7); g.fill(); } }, '#ec6a2a', { depth: 0.8 });
    P.innerShade('#2a1608', { alpha: 0.25, blurPx: 6 });
  }];
}

// a bamboo clump: canes slotted as a cross, leaf sprays as layers
function bamboo({ h = between(8, 10) } = {}) {
  const w = h * 0.45, canes = [-0.3, -0.1, 0.12, 0.3].map((u) => [u * w, h * (0.8 + Math.abs(u) * -0.4 + 0.15)]);
  const sprays = canes.flatMap(([x, ch]) => [[x, ch * 0.95, 1], [x, ch * 0.72, -1], [x, ch * 0.5, 1]]);
  const draw = (g) => { for (const [x, ch] of canes) D.rect(g, x - w * 0.04, 0, w * 0.08, ch); for (const [x, y, s] of sprays) D.ell(g, x + s * w * 0.12, y, w * 0.2, h * 0.07, s * 0.4); };
  return [P2.fromDrawing(draw, { w: w * 1.3, h: h * 1.05, name: 'bamboo' }), (P) => {
    const r = P2.rng(7);
    P.fill('#5f8f48'); P.felt(0.4);
    P.layer((g) => { for (const [x, ch] of canes) D.rect(g, x - w * 0.04, -1, w * 0.08, ch + 1); }, '#9aae5a', { lip: 0.8 });
    P.draw((g) => { g.fillStyle = P2.shade('#9aae5a', -0.35); for (const [x, ch] of canes) for (let y = h * 0.12; y < ch; y += h * 0.13) g.fillRect(x - w * 0.045, y, w * 0.09, h * 0.012); });
    P.layer((g) => { for (const [x, y, s] of sprays) for (let k = 0; k < 5; k++) P2.fillLeaf(g, x, y, w * 0.26, (s > 0 ? 0.3 : Math.PI - 0.3) + (k - 2) * 0.28 + (r() - 0.5) * 0.1, 0.22); }, '#7aa556', { depth: 0.6 });
    if (CAPS) snowCap(P, scallopTop(-w * 0.4, w * 0.4, h * 0.98, capDepth(h * 0.08), 4));
    P.innerShade('#1e2a10', { alpha: 0.25, blurPx: 6 });
  }];
}

// low things: a bush (leaves in two tones, flowers), a rock, a snow drift, a tuft
const mound = (w, h, lobes = 7, depth = 0.18) => P2.roughen(P2.shape.mound(rnd, { w, h, lobes, depth }), rnd);
function bush({ w = between(3.8, 5.2), col = pick(PAL.bush), flowers = null, bloom = 7, big = 1, tips = null } = {}) {
  const h = w * 0.55, seed = Math.floor(rnd() * 1e6);
  return [mound(w, h, 8, 0.16), (P) => {
    const r = P2.rng(seed), { box } = P;
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.2), 0.4); P.felt(0.5);
    const at = () => [box.x0 + box.w * (0.12 + r() * 0.76), box.h * (0.1 + r() * 0.65)];
    P.layer((g) => { for (let i = 0; i < 16; i++) { const [x, y] = at(); P2.fillLeaf(g, x, y, w / 6, Math.PI / 2 + (r() - 0.5) * 2.2, 0.34); } }, P2.shade(col, 0.18), { depth: 0.7 });
    P.layer((g) => { for (let i = 0; i < 9; i++) { const [x, y] = at(); P2.fillLeaf(g, x, y, w / 7, Math.PI / 2 + (r() - 0.5) * 2.2, 0.34); } }, P2.shade(col, -0.18), { depth: 0.7 });
    if (tips) P.layer((g) => { for (let i = 0; i < 14; i++) { const [x, y] = at(); P2.fillLeaf(g, x, y + box.h * 0.15, w / 12, Math.PI / 2 + (r() - 0.5) * 1.2, 0.4); } }, tips, { depth: 0.5 });
    if (flowers) P.layer((g) => { for (let i = 0; i < bloom; i++) { const [x, y] = at(); P2.motif.flower(g, x, y, w * 0.06 * big, Array.isArray(flowers) ? flowers[i % flowers.length] : flowers, '#f6e6a8'); } }, Array.isArray(flowers) ? flowers[0] : flowers, { depth: 0.6 });
    if (CAPS) snowCap(P, scallopTop(box.x0 + box.w * 0.12, box.x1 - box.w * 0.12, box.y1 + 0.2, capDepth(h * 0.3), 4));
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 });
  }];
}
function rock({ w = between(2.8, 4.2) } = {}) {
  return [mound(w, w * 0.55, 4, 0.12), (P) => {
    const { box } = P, c = PAL.stone;
    P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.15), 0.5); P.felt(0.6);
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0 - 1); g.lineTo(box.x1 + 1, box.y0 - 1); g.lineTo(box.x0 + box.w * 0.7, box.y1); g.closePath(); g.fill(); }, P2.shade(c, -0.18), { lip: 0.6 });
    P.marks('tick', { color: P2.shade(c, -0.45), alpha: 0.35, size: 0.06, angle: 0.8 });
    if (CAPS) snowCap(P, scallopTop(box.x0 + box.w * 0.15, box.x1 - box.w * 0.15, box.y1 + 0.2, capDepth(box.h * 0.35), 3));
    else P.marks('dab', { color: BASE === 'autumn' ? '#9a8a40' : '#7e9a50', alpha: 0.45, size: 0.07, density: 0.35 });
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

// the spring ox (立春 鞭春牛; 惊蛰 at the plough)
const ox = (h = 3.4, festive = true) => piece((g, ink) => {
  const s = h / 1.5;
  g.fillStyle = ink('#8a5a34'); D.rect(g, -0.7 * s, 0, 0.18 * s, 0.6 * s, 0.05 * s); D.rect(g, 0.45 * s, 0, 0.18 * s, 0.6 * s, 0.05 * s);
  g.fillStyle = ink(festive ? '#d18d3c' : '#8a6a4a'); D.ell(g, 0, 0.78 * s, 0.85 * s, 0.38 * s); D.rect(g, -0.55 * s, 0, 0.2 * s, 0.7 * s, 0.05 * s); D.rect(g, 0.6 * s, 0, 0.2 * s, 0.7 * s, 0.05 * s);
  D.poly(g, [[-0.82 * s, 0.9 * s], [-1.0 * s, 0.6 * s], [-0.95 * s, 0.55 * s], [-0.78 * s, 0.82 * s]]);
  g.fillStyle = ink(festive ? '#d99a48' : '#9a7a58'); D.ell(g, 0.92 * s, 0.9 * s, 0.3 * s, 0.26 * s); D.ell(g, 1.12 * s, 0.8 * s, 0.17 * s, 0.14 * s);
  g.fillStyle = ink('#f2e2c0'); D.poly(g, [[0.8 * s, 1.08 * s], [0.62 * s, 1.32 * s], [0.7 * s, 1.36 * s], [0.9 * s, 1.14 * s]]); D.poly(g, [[0.98 * s, 1.12 * s], [1.05 * s, 1.4 * s], [1.12 * s, 1.36 * s], [1.08 * s, 1.1 * s]]);
  if (festive) {
    g.fillStyle = ink(PAL.red); D.rect(g, -0.45 * s, 0.55 * s, 0.9 * s, 0.55 * s, 0.08 * s);
    g.fillStyle = ink(PAL.gold, 'print'); D.rect(g, -0.45 * s, 0.58 * s, 0.9 * s, 0.06 * s); for (let k = 0; k < 4; k++) D.ell(g, -0.32 * s + k * 0.22 * s, 0.85 * s, 0.06 * s, 0.06 * s);
    g.fillStyle = ink(PAL.red); D.ell(g, 0.88 * s, 1.18 * s, 0.14 * s, 0.12 * s); g.fillStyle = ink('#f08a7a', 'print'); D.ell(g, 0.88 * s, 1.18 * s, 0.07 * s, 0.06 * s);
  } else { g.fillStyle = ink('#6a4a2a'); D.rect(g, 0.55 * s, 1.0 * s, 0.12 * s, 0.25 * s, 0.03 * s); }   // the yoke
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.98 * s, 0.96 * s, 0.035 * s, 0.035 * s); D.ell(g, 1.2 * s, 0.78 * s, 0.025 * s, 0.025 * s);
}, { w: 2.8 * h / 1.5, h: h * 1.02, name: 'ox' });
// a plough behind the ox (惊蛰)
const plough = (h = 1.6) => piece((g, ink) => {
  g.fillStyle = ink('#7a5232'); D.poly(g, [[-0.9 * h, 0.15 * h], [0.9 * h, 0.75 * h], [0.95 * h, 0.68 * h], [-0.85 * h, 0.05 * h]]); D.rect(g, -0.7 * h, 0, 0.1 * h, 0.9 * h, 0.03 * h);
  g.fillStyle = ink('#8a8e96'); D.poly(g, [[-0.95 * h, 0], [-0.5 * h, 0], [-0.6 * h, 0.2 * h]]);
}, { w: 2.0 * h, h: 1.0 * h, name: 'plough' });

// villagers: small frontal figures in this season's clothes, each with one thing in hand (or an umbrella)
const villager = (o = {}) => piece((g, ink) => {
  const { coat = '#3f6a8a', trousers = '#2f3a4a', hat = null, scarf = null, hold = null, umbrella = null } = o;
  g.fillStyle = ink(trousers); D.rect(g, -0.22, 0, 0.18, 0.9, 0.05); D.rect(g, 0.04, 0, 0.18, 0.9, 0.05);
  g.fillStyle = ink('#3a2418'); D.rect(g, -0.25, 0, 0.23, 0.12, 0.04); D.rect(g, 0.02, 0, 0.23, 0.12, 0.04);
  if (hold === 'hoe') { g.fillStyle = ink('#8a5a34'); D.rect(g, 0.42, 0.2, 0.07, 2.1); g.fillStyle = ink('#7a828a'); D.rect(g, 0.3, 2.2, 0.32, 0.14, 0.03); }
  if (hold === 'branch') { g.fillStyle = ink('#7f9e4c'); D.poly(g, [[0.4, 1.3], [0.48, 1.3], [0.75, 2.4], [0.66, 2.42]]); }
  if (hold === 'fan') { g.fillStyle = ink('#e8d8a8'); D.ell(g, 0.62, 1.5, 0.26, 0.3); g.fillStyle = ink('#8a5a34'); D.rect(g, 0.46, 1.05, 0.06, 0.3); }
  if (umbrella) { g.fillStyle = ink('#6a4a2a'); D.rect(g, 0.38, 0.9, 0.05, 1.75); g.fillStyle = ink(umbrella); D.poly(g, [[-0.6, 2.55], [1.36, 2.55], [0.4, 3.05]]); g.fillStyle = ink(P2.shade(umbrella, -0.25), 'print'); for (const u of [-0.25, 0.1, 0.4, 0.7, 1.05]) D.poly(g, [[0.4, 3.0], [u - 0.02, 2.57], [u + 0.02, 2.57]]); }
  g.fillStyle = ink(coat); D.rect(g, -0.36, 0.8, 0.72, 0.95, 0.16); D.rect(g, -0.52, 0.95, 0.18, 0.7, 0.08); D.rect(g, 0.34, 0.95, 0.18, 0.7, 0.08);
  g.fillStyle = ink(P2.shade(coat, -0.3), 'print'); D.rect(g, -0.02, 0.85, 0.04, 0.85); D.ell(g, 0.1, 1.45, 0.03, 0.03); D.ell(g, 0.1, 1.2, 0.03, 0.03);
  if (scarf) { g.fillStyle = ink(scarf); D.rect(g, -0.3, 1.58, 0.6, 0.16, 0.06); D.rect(g, 0.08, 1.2, 0.14, 0.4, 0.04); }
  if (hold === 'eggs') { g.fillStyle = ink('#e05a4a'); D.rect(g, -0.04, 1.05, 0.08, 0.6); g.fillStyle = ink('#f4ecd8'); D.ell(g, 0, 1.0, 0.13, 0.17); g.fillStyle = ink('#e05a4a', 'print'); D.rect(g, -0.13, 0.98, 0.26, 0.03); }
  g.fillStyle = ink('#f0d6b4'); D.ell(g, 0, 2.02, 0.27, 0.29); D.ell(g, -0.44, 0.95, 0.09, 0.08); D.ell(g, 0.44, 0.95, 0.09, 0.08);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.1, 2.02, 0.03, 0.04); D.ell(g, 0.1, 2.02, 0.03, 0.04);
  g.fillStyle = ink('#d98a70', 'print'); D.ell(g, -0.15, 1.92, 0.05, 0.03); D.ell(g, 0.15, 1.92, 0.05, 0.03);
  if (hat === 'straw') { g.fillStyle = ink('#e2c070'); D.poly(g, [[-0.62, 2.2], [0.62, 2.2], [0, 2.62]]); g.fillStyle = ink('#b8903e', 'print'); D.rect(g, -0.5, 2.24, 1.0, 0.04); }
  else if (hat === 'knit') { g.fillStyle = ink(PAL.red); D.rect(g, -0.28, 2.12, 0.56, 0.24, 0.1); g.fillStyle = ink('#f6f2ea'); D.ell(g, 0, 2.4, 0.09, 0.08); D.rect(g, -0.29, 2.12, 0.58, 0.07, 0.03); }
  else { g.fillStyle = ink('#2a2028'); D.ell(g, 0, 2.17, 0.27, 0.16); D.rect(g, -0.08, 2.24, 0.16, 0.14, 0.06); }
  if (hold === 'basket') { g.fillStyle = ink('#b88a4a'); D.rect(g, 0.3, 0.6, 0.5, 0.36, 0.08); g.fillStyle = ink(o.fill || PAL.blossom[0]); for (let k = 0; k < 3; k++) D.ell(g, 0.4 + k * 0.15, 0.98, 0.08, 0.07); }
  if (hold === 'backBasket') { g.fillStyle = ink('#b88a4a'); D.rect(g, -0.62, 1.1, 0.34, 0.62, 0.06); g.fillStyle = ink('#9ac860'); D.ell(g, -0.45, 1.74, 0.17, 0.08); }
  if (hold === 'snowball') { g.fillStyle = ink('#fbfbfd'); D.ell(g, 0.62, 1.62, 0.14, 0.14); }
}, { w: umbrellaW(o), h: o.umbrella ? 3.1 : 2.75, name: 'villager' });
function umbrellaW(o) { return o.umbrella ? 3.0 : 1.95; }
// a child flying a kite: the string runs from the hand to a swallow kite high above (one die-cut piece)
const kiteFlyer = (o = {}) => piece((g, ink) => {
  const { coat = '#c8402e', kite = '#e8b040', tail = '#3a6a9a' } = o;
  g.fillStyle = ink('#2f3a4a'); D.rect(g, -0.2, 0, 0.16, 0.7, 0.05); D.rect(g, 0.04, 0, 0.16, 0.7, 0.05);
  g.fillStyle = ink(coat); D.rect(g, -0.3, 0.62, 0.6, 0.8, 0.14); D.poly(g, [[0.25, 1.25], [0.35, 1.35], [0.75, 1.8], [0.65, 1.86]]);
  g.fillStyle = ink('#f0d6b4'); D.ell(g, 0, 1.66, 0.24, 0.25); D.ell(g, 0.72, 1.86, 0.08, 0.08);
  g.fillStyle = ink('#2a2028'); D.ell(g, 0, 1.82, 0.24, 0.12);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.08, 1.66, 0.03, 0.035); D.ell(g, 0.08, 1.66, 0.03, 0.035);
  g.fillStyle = ink('#f4ecd8'); D.poly(g, [[0.7, 1.86], [0.78, 1.86], [2.08, 5.3], [2.0, 5.32]]);   // the string, cut as a thin strip
  g.fillStyle = ink(kite); D.poly(g, [[2.05, 5.9], [1.3, 5.3], [1.75, 5.25], [2.05, 4.9], [2.35, 5.25], [2.8, 5.3]]);   // a swallow kite
  g.fillStyle = ink(tail); D.poly(g, [[1.95, 5.0], [2.15, 5.0], [2.35, 4.2], [2.05, 4.6], [1.75, 4.2]]);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 2.05, 5.6, 0.06, 0.06); g.fillStyle = ink(PAL.red, 'print'); D.rect(g, 1.5, 5.3, 1.1, 0.06);
}, { w: 6.0, h: 6.1, name: 'kite flyer' });
// a stone arch bridge over the stream (清明): a die-cut card standing across the water
const archBridge = (w = 6) => piece((g, ink) => {
  g.fillStyle = ink('#a8a496'); D.poly(g, [[-w / 2, 0], [-w * 0.32, 0], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI - i / 12 * Math.PI; return [Math.cos(a) * w * 0.32, Math.sin(a) * w * 0.26]; }), [w * 0.32, 0], [w / 2, 0], [w * 0.36, w * 0.36], [-w * 0.36, w * 0.36]]);
  g.fillStyle = ink('#8e8a7e'); D.rect(g, -w * 0.38, w * 0.34, w * 0.76, w * 0.06, 0.05);
  g.fillStyle = ink('#7e7a6e', 'print'); for (let k = 0; k < 7; k++) D.rect(g, -w * 0.32 + k * w * 0.1, w * 0.28, w * 0.03, w * 0.05);
}, { w: w * 1.05, h: w * 0.42, name: 'arch bridge' });
// 谷雨: a tea bush in a row; a peony bush
const teaBush = () => bush({ w: between(2.6, 3.2), col: '#4f7a3e', tips: '#b4d670' });
const peony = () => bush({ w: between(3.4, 4.2), col: '#5f8a48', flowers: ['#e0607a', '#f4a6b8', '#c8304a'], bloom: 6, big: 2.2 });
// 立夏 / 小满 / 芒种: wheat in clumps
const wheat = (gold = false) => piece((g, ink) => {
  const stalk = gold ? '#c8a040' : '#9ab050', ear = gold ? '#e8c058' : '#c4c86a';
  g.fillStyle = ink(stalk); for (const [x, a] of [[-0.5, -0.25], [-0.25, -0.1], [0, 0.04], [0.25, 0.15], [0.5, 0.3]]) D.poly(g, [[x - 0.05, 0], [x + 0.05, 0], [x + a * 1.6 + 0.03, 2.2], [x + a * 1.6 - 0.03, 2.2]]);
  g.fillStyle = ink(stalk); D.ell(g, 0, 0.2, 0.7, 0.18);
  g.fillStyle = ink(ear); for (const [x, a] of [[-0.5, -0.25], [-0.25, -0.1], [0, 0.04], [0.25, 0.15], [0.5, 0.3]]) D.ell(g, x + a * 1.65, 2.35, 0.11, 0.32, -a);
  g.fillStyle = ink(P2.shade(ear, -0.3), 'print'); for (const [x, a] of [[-0.5, -0.25], [0, 0.04], [0.5, 0.3]]) for (let k = 0; k < 3; k++) D.rect(g, x + a * 1.65 - 0.09, 2.18 + k * 0.12, 0.18, 0.025);
}, { w: 2.6, h: 3.0, name: 'wheat' });
// 小暑 / 立秋: watermelons on the vine, one cut open
const melons = (h = 1.3) => piece((g, ink) => {
  g.fillStyle = ink('#5a8a3a'); D.ell(g, 0, 0.15 * h, 1.1 * h, 0.13 * h);
  for (const [x, s] of [[-0.55, 0.9], [0.45, 1]]) { g.fillStyle = ink('#3f7a3a'); D.ell(g, x * h, 0.42 * h * s, 0.48 * h * s, 0.4 * h * s); g.fillStyle = ink('#1f4a24', 'print'); for (const u of [-0.25, -0.08, 0.08, 0.25]) D.ell(g, (x + u * s) * h, 0.42 * h * s, 0.04 * h, 0.36 * h * s); }
  g.fillStyle = ink('#3f7a3a'); D.ell(g, 0.0, 0.28 * h, 0.36 * h, 0.28 * h); g.fillStyle = ink('#f4ecd8'); D.ell(g, 0.0, 0.3 * h, 0.3 * h, 0.24 * h); g.fillStyle = ink('#e0403a'); D.ell(g, 0.0, 0.31 * h, 0.26 * h, 0.2 * h);
  g.fillStyle = ink('#2a1608', 'print'); for (let k = 0; k < 6; k++) D.ell(g, (-0.15 + (k % 3) * 0.15) * h, (0.26 + Math.floor(k / 3) * 0.1) * h, 0.02 * h, 0.03 * h);
}, { w: 2.4 * h, h: 0.95 * h, name: 'melons' });
// 处暑: a lotus river lantern, lit
const riverLantern = (h = 0.9) => glowAlso(piece((g, ink) => {
  g.fillStyle = ink('#e88aa0'); D.poly(g, [[-0.5 * h, 0.1 * h], [-0.3 * h, 0.65 * h], [-0.1 * h, 0.2 * h], [0, 0.75 * h], [0.1 * h, 0.2 * h], [0.3 * h, 0.65 * h], [0.5 * h, 0.1 * h], [0.3 * h, 0], [-0.3 * h, 0]]);
  g.fillStyle = ink('#f4c4d0'); D.poly(g, [[-0.25 * h, 0.1 * h], [-0.12 * h, 0.5 * h], [0, 0.15 * h], [0.12 * h, 0.5 * h], [0.25 * h, 0.1 * h]]);
  g.fillStyle = ink('#ffd27a', 'print'); D.ell(g, 0, 0.42 * h, 0.06 * h, 0.12 * h);
}, { w: 1.1 * h, h: 0.85 * h, name: 'river lantern' }), (gc) => { gc.beginPath(); gc.ellipse(0, 0.42 * 0.9, 0.12 * 0.9, 0.2 * 0.9, 0, 0, 7); gc.fill(); });
// 白露: an egret standing in the shallows; silver reeds
const egret = (h = 2.2) => piece((g, ink) => {
  g.fillStyle = ink('#3a3a3a'); D.rect(g, -0.06 * h, 0, 0.03 * h, 0.4 * h); D.rect(g, 0.04 * h, 0, 0.03 * h, 0.4 * h);
  g.fillStyle = ink('#f6f4ee'); D.ell(g, 0, 0.5 * h, 0.3 * h, 0.15 * h, -0.3); D.poly(g, [[0.15 * h, 0.55 * h], [0.22 * h, 0.58 * h], [0.18 * h, 0.85 * h], [0.12 * h, 0.85 * h]]); D.ell(g, 0.2 * h, 0.88 * h, 0.08 * h, 0.06 * h);
  g.fillStyle = ink('#e8b040'); D.poly(g, [[0.26 * h, 0.9 * h], [0.46 * h, 0.86 * h], [0.26 * h, 0.85 * h]]);
  g.fillStyle = ink('#d8d6ce', 'print'); D.ell(g, -0.08 * h, 0.48 * h, 0.15 * h, 0.06 * h, -0.3); g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.22 * h, 0.89 * h, 0.012 * h, 0.012 * h);
}, { w: 1.1 * h, h: 1.0 * h, name: 'egret' });
const reeds = (h = between(2.8, 3.4)) => piece((g, ink) => {
  g.fillStyle = ink('#9a9a6a'); D.ell(g, 0, 0.1 * h, 0.32 * h, 0.1 * h); for (const [x, a] of [[-0.22, -0.25], [0, 0.02], [0.2, 0.28], [-0.1, 0.4]]) D.poly(g, [[x * h - 0.025 * h, 0], [x * h + 0.025 * h, 0], [x * h + a * h * 0.6 + 0.012 * h, 0.9 * h], [x * h + a * h * 0.6 - 0.012 * h, 0.9 * h]]);
  g.fillStyle = ink('#ece6d6'); for (const [x, a] of [[-0.22, -0.25], [0, 0.02], [0.2, 0.28]]) D.ell(g, x * h + a * h * 0.6, 0.94 * h, 0.08 * h, 0.13 * h, -a);
}, { w: 0.95 * h, h: 1.1 * h, name: 'reeds' });
// 寒露: chrysanthemums in a pot, a bed of them
const mumPot = (h = 1.6) => piece((g, ink) => {
  g.fillStyle = ink('#8a5a3a'); D.poly(g, [[-0.32 * h, 0.45 * h], [0.32 * h, 0.45 * h], [0.24 * h, 0], [-0.24 * h, 0]]);
  g.fillStyle = ink('#4f7a3e'); D.ell(g, 0, 0.62 * h, 0.42 * h, 0.22 * h);
  for (const [x, y, c] of [[-0.22, 0.78, '#f2c23a'], [0.18, 0.82, '#f2c23a'], [0, 0.92, '#f6f0e0'], [0.3, 0.66, '#e0702a']]) { g.fillStyle = ink(c); D.ell(g, x * h, y * h, 0.16 * h, 0.13 * h); g.fillStyle = ink(P2.shade(c, -0.25), 'print'); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; D.rect(g, x * h + Math.cos(a) * 0.08 * h - 0.01 * h, y * h + Math.sin(a) * 0.06 * h - 0.01 * h, 0.02 * h, 0.02 * h); } }
  g.fillStyle = ink('#6a4024', 'print'); D.rect(g, -0.3 * h, 0.36 * h, 0.6 * h, 0.04 * h);
}, { w: 1.0 * h, h: 1.1 * h, name: 'chrysanthemum' });
// 霜降: a rack of persimmons drying (柿饼)
const persimmonRack = (h = 2.6) => piece((g, ink) => {
  g.fillStyle = ink('#7a5232'); D.rect(g, -0.9 * h, 0, 0.07 * h, h); D.rect(g, 0.83 * h, 0, 0.07 * h, h); D.rect(g, -0.95 * h, 0.94 * h, 1.9 * h, 0.07 * h);
  g.fillStyle = ink('#c8a870'); for (let k = 0; k < 6; k++) D.rect(g, (-0.7 + k * 0.28) * h - 0.008 * h, 0.2 * h, 0.016 * h, 0.75 * h);
  g.fillStyle = ink('#e8702a'); for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) D.ell(g, (-0.7 + k * 0.28) * h, (0.3 + j * 0.17) * h, 0.075 * h, 0.07 * h);
  g.fillStyle = ink('#5a6a2a', 'print'); for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) D.rect(g, (-0.7 + k * 0.28) * h - 0.02 * h, (0.36 + j * 0.17) * h, 0.04 * h, 0.02 * h);
  if (CAPS) { g.fillStyle = ink('#f6f7fb'); D.rect(g, -0.95 * h, 1.0 * h, 1.9 * h, 0.03 * h); }
}, { w: 2.0 * h, h: 1.08 * h, name: 'persimmon rack' });
// 立冬: a pile of cabbages; 小雪: pickling jars
const cabbages = (h = 1.3) => piece((g, ink) => {
  for (const [x, y, s] of [[-0.55, 0, 0.9], [0.5, 0, 0.95], [0, 0, 1], [-0.25, 0.45, 0.85], [0.28, 0.45, 0.85], [0, 0.85, 0.8]]) {
    g.fillStyle = ink('#e8ecd0'); D.ell(g, x * h, (y + 0.3) * h * 1, 0.32 * h * s, 0.3 * h * s); g.fillStyle = ink('#9ab868'); D.ell(g, x * h, (y + 0.42) * h, 0.24 * h * s, 0.18 * h * s);
    g.fillStyle = ink('#c8d4a8', 'print'); D.rect(g, x * h - 0.01 * h, (y + 0.08) * h, 0.02 * h, 0.3 * h * s);
  }
  if (CAPS) { g.fillStyle = ink('#f6f7fb'); D.ell(g, 0, 1.22 * h, 0.22 * h, 0.06 * h); }
}, { w: 2.1 * h, h: 1.5 * h, name: 'cabbages' });
const jars = (h = 1.5) => piece((g, ink) => {
  for (const [x, s] of [[-0.55, 0.85], [0.5, 0.95], [0, 1.05]]) {
    g.fillStyle = ink('#7a4a2a'); D.ell(g, x * h, 0.38 * h * s, 0.34 * h * s, 0.38 * h * s); D.rect(g, x * h - 0.2 * h * s, 0.6 * h * s, 0.4 * h * s, 0.18 * h * s, 0.04 * h);
    g.fillStyle = ink('#c8a46a'); D.rect(g, x * h - 0.24 * h * s, 0.76 * h * s, 0.48 * h * s, 0.08 * h * s, 0.03 * h);
    g.fillStyle = ink('#5a3218', 'print'); D.rect(g, x * h - 0.3 * h * s, 0.45 * h * s, 0.6 * h * s, 0.03 * h);
    if (CAPS) { g.fillStyle = ink('#f6f7fb'); D.ell(g, x * h, 0.84 * h * s, 0.22 * h * s, 0.05 * h); }
  }
  g.fillStyle = ink(PAL.red, 'print'); D.rect(g, -0.08 * h, 0.4 * h, 0.16 * h, 0.16 * h);
}, { w: 1.9 * h, h: 1.05 * h, name: 'jars' });
// harvest pieces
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
  if (CAPS) { g.fillStyle = ink('#f6f7fb'); D.poly(g, [[-0.25 * h, 0.78 * h], [0.25 * h, 0.78 * h], [0, h]]); }
}, { w: 1.1 * h, h: 1.05 * h, name: 'straw stack' });
const scarecrow = (h = 3.4) => piece((g, ink) => {
  g.fillStyle = ink('#7a5232'); D.rect(g, -0.03 * h, 0, 0.06 * h, 0.85 * h); D.rect(g, -0.4 * h, 0.58 * h, 0.8 * h, 0.05 * h);
  g.fillStyle = ink('#3f7a8a'); D.poly(g, [[-0.36 * h, 0.62 * h], [0.36 * h, 0.62 * h], [0.18 * h, 0.3 * h], [-0.18 * h, 0.3 * h]]);
  g.fillStyle = ink('#c8452d', 'print'); D.rect(g, -0.1 * h, 0.4 * h, 0.12 * h, 0.1 * h);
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
}, { w: 1.4 * h, h: 1.05 * h, name: 'basket' });
const hen = (h = 1.4) => piece((g, ink) => {
  g.fillStyle = ink('#d8a060'); D.rect(g, -0.05 * h, 0, 0.04 * h, 0.25 * h); D.rect(g, 0.08 * h, 0, 0.04 * h, 0.25 * h);
  g.fillStyle = ink('#f2e8d6'); D.ell(g, 0, 0.45 * h, 0.38 * h, 0.25 * h); D.poly(g, [[-0.3 * h, 0.5 * h], [-0.5 * h, 0.82 * h], [-0.2 * h, 0.6 * h]]); D.ell(g, 0.3 * h, 0.72 * h, 0.14 * h, 0.15 * h);
  g.fillStyle = ink('#c8402e'); D.ell(g, 0.3 * h, 0.88 * h, 0.08 * h, 0.05 * h); D.ell(g, 0.4 * h, 0.62 * h, 0.04 * h, 0.05 * h);
  g.fillStyle = ink('#e0a040'); D.poly(g, [[0.42 * h, 0.74 * h], [0.52 * h, 0.7 * h], [0.42 * h, 0.67 * h]]);
  g.fillStyle = ink('#d8c6a8', 'print'); D.ell(g, -0.05 * h, 0.45 * h, 0.18 * h, 0.1 * h); g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.33 * h, 0.75 * h, 0.02 * h, 0.02 * h);
}, { w: 1.1 * h, h: 1.0 * h, name: 'hen' });
// summer water pieces
const lotusLeaf = (h = between(2.2, 3)) => piece((g, ink) => {
  g.fillStyle = ink('#5c8a3e'); D.rect(g, -0.05 * h, 0, 0.1 * h, 0.8 * h);
  g.fillStyle = ink('#4c8a48'); D.ell(g, 0, 0.86 * h, 0.5 * h, 0.17 * h); g.fillStyle = ink('#6aa45a'); D.ell(g, 0.04 * h, 0.9 * h, 0.4 * h, 0.1 * h);
  g.fillStyle = ink('#3a6e3a', 'print'); for (let k = -2; k <= 2; k++) D.poly(g, [[0, 0.86 * h], [k * 0.12 * h - 0.01 * h, 0.95 * h], [k * 0.12 * h + 0.01 * h, 0.95 * h]]);
}, { w: 1.1 * h, h: 1.1 * h, name: 'lotus leaf' });
const lotusFlower = (h = between(2.4, 3.2)) => piece((g, ink) => {
  g.fillStyle = ink('#5c8a3e'); D.rect(g, -0.04 * h, 0, 0.08 * h, 0.7 * h);
  g.fillStyle = ink('#de7d95'); D.ell(g, -0.13 * h, 0.82 * h, 0.1 * h, 0.17 * h, 0.5); D.ell(g, 0.13 * h, 0.82 * h, 0.1 * h, 0.17 * h, -0.5);
  g.fillStyle = ink('#f1a6b6'); D.ell(g, 0, 0.86 * h, 0.11 * h, 0.2 * h); g.fillStyle = ink('#fbe3e4', 'print'); D.ell(g, 0, 0.9 * h, 0.05 * h, 0.12 * h);
  g.fillStyle = ink('#e8c04a', 'print'); D.ell(g, 0, 0.72 * h, 0.06 * h, 0.03 * h);
}, { w: 0.6 * h, h: 1.1 * h, name: 'lotus flower' });
const cattails = (h = between(2.6, 3.4)) => piece((g, ink) => {
  g.fillStyle = ink('#6a8a3e'); D.ell(g, -0.02 * h, 0.1 * h, 0.34 * h, 0.1 * h);
  g.fillStyle = ink('#7f9a48'); for (const [x, a] of [[-0.25, -0.2], [0, 0.05], [0.22, 0.25], [-0.1, 0.4]]) D.poly(g, [[x * h - 0.03 * h, 0], [x * h + 0.03 * h, 0], [x * h + a * h * 0.6 + 0.015 * h, 0.95 * h], [x * h + a * h * 0.6 - 0.015 * h, 0.95 * h]]);
  g.fillStyle = ink('#7a4a2a'); for (const [x, a] of [[-0.25, -0.2], [0, 0.05], [0.22, 0.25]]) D.rect(g, x * h + a * h * 0.5 - 0.045 * h, 0.7 * h, 0.09 * h, 0.2 * h, 0.04 * h);
}, { w: 0.9 * h, h: 1.05 * h, name: 'cattails' });
const boat = (h = 2.2) => piece((g, ink) => {
  g.fillStyle = ink('#3a3e4a'); D.ell(g, 0, 0.62 * h, 0.55 * h, 0.3 * h);
  g.fillStyle = ink('#8a5a34'); D.poly(g, [[-1.0 * h, 0.42 * h], [1.0 * h, 0.42 * h], [0.75 * h, 0], [-0.75 * h, 0]]);
  g.fillStyle = ink('#6a4024', 'print'); D.rect(g, -0.9 * h, 0.3 * h, 1.8 * h, 0.04 * h);
  g.fillStyle = ink('#555a66', 'print'); for (let k = -3; k <= 3; k++) D.rect(g, k * 0.14 * h - 0.01 * h, 0.45 * h, 0.02 * h, 0.4 * h);
  g.fillStyle = ink('#e2c070'); D.poly(g, [[0.55 * h, 0.95 * h], [0.95 * h, 0.95 * h], [0.75 * h, 1.12 * h]]); g.fillStyle = ink('#3f6a8a'); D.rect(g, 0.65 * h, 0.42 * h, 0.2 * h, 0.5 * h, 0.06 * h);
  g.fillStyle = ink('#8a6a40'); D.poly(g, [[0.82 * h, 0.7 * h], [0.86 * h, 0.72 * h], [1.15 * h, 0.05 * h], [1.1 * h, 0.03 * h]]);
}, { w: 2.4 * h, h: 1.2 * h, name: 'boat' });
// winter pieces
const snowman = (h = 2.8) => piece((g, ink) => {
  g.fillStyle = ink('#f6f7fb'); D.ell(g, 0, 0.3 * h, 0.32 * h, 0.3 * h); g.fillStyle = ink('#fbfbfd'); D.ell(g, 0, 0.72 * h, 0.21 * h, 0.2 * h);
  g.fillStyle = ink('#8a5a34'); D.poly(g, [[-0.15 * h, 0.66 * h], [-0.5 * h, 0.82 * h], [-0.48 * h, 0.85 * h], [-0.13 * h, 0.71 * h]]); D.poly(g, [[0.15 * h, 0.66 * h], [0.48 * h, 0.8 * h], [0.46 * h, 0.84 * h], [0.13 * h, 0.71 * h]]);
  g.fillStyle = ink(PAL.red); D.rect(g, -0.2 * h, 0.52 * h, 0.4 * h, 0.08 * h, 0.03 * h); D.rect(g, 0.06 * h, 0.3 * h, 0.08 * h, 0.24 * h, 0.03 * h);
  g.fillStyle = ink('#2c2a36'); D.rect(g, -0.16 * h, 0.88 * h, 0.32 * h, 0.04 * h); D.rect(g, -0.11 * h, 0.9 * h, 0.22 * h, 0.16 * h, 0.02 * h);
  g.fillStyle = ink('#2c2a36', 'print'); D.ell(g, -0.07 * h, 0.76 * h, 0.022 * h, 0.022 * h); D.ell(g, 0.07 * h, 0.76 * h, 0.022 * h, 0.022 * h); for (let k = 0; k < 3; k++) D.ell(g, 0, 0.2 * h + k * 0.1 * h, 0.02 * h, 0.02 * h);
  g.fillStyle = ink('#e8782a', 'print'); D.poly(g, [[0, 0.73 * h], [0.14 * h, 0.7 * h], [0, 0.68 * h]]);
}, { w: 1.05 * h, h: 1.08 * h, name: 'snowman' });
const lanternPost = (h = 3.6) => glowAlso(piece((g, ink) => {
  g.fillStyle = ink('#5a3a28'); D.rect(g, -0.04 * h, 0, 0.08 * h, 0.95 * h); D.rect(g, -0.04 * h, 0.9 * h, 0.36 * h, 0.05 * h);
  g.fillStyle = ink('#3a2418'); D.rect(g, 0.245 * h, 0.8 * h, 0.03 * h, 0.12 * h);
  g.fillStyle = ink(PAL.red); D.ell(g, 0.26 * h, 0.72 * h, 0.12 * h, 0.13 * h);
  g.fillStyle = ink('#e8b040'); D.rect(g, 0.2 * h, 0.83 * h, 0.12 * h, 0.04 * h); D.rect(g, 0.2 * h, 0.57 * h, 0.12 * h, 0.04 * h);
  g.fillStyle = ink('#e8b040', 'print'); D.rect(g, 0.25 * h, 0.47 * h, 0.02 * h, 0.1 * h);
  g.fillStyle = ink('#a8241e', 'print'); for (const u of [-0.06, 0, 0.06]) D.rect(g, 0.26 * h + u * h - 0.005 * h, 0.61 * h, 0.01 * h, 0.22 * h);
}, { w: 0.85 * h, h: 1.0 * h, name: 'lantern post' }), (gc) => D.ell(gc, 0.26 * h, 0.72 * h, 0.09 * h, 0.1 * h));
// 大寒: a gate of red lanterns across the path, firecrackers hanging from one post
const lanternGate = (w = 7) => glowAlso(piece((g, ink) => {
  const h = w * 0.62;
  g.fillStyle = ink('#5a3a28'); D.rect(g, -w / 2, 0, w * 0.04, h); D.rect(g, w / 2 - w * 0.04, 0, w * 0.04, h); D.rect(g, -w / 2 - w * 0.03, h - w * 0.04, w * 1.06, w * 0.05);
  g.fillStyle = ink('#3a2418'); for (const u of [-0.3, 0, 0.3]) D.rect(g, u * w - w * 0.005, h * 0.8, w * 0.01, h * 0.16);
  g.fillStyle = ink(PAL.red); for (const u of [-0.3, 0, 0.3]) D.ell(g, u * w, h * 0.74, w * 0.07, w * 0.075);
  g.fillStyle = ink('#e8b040'); for (const u of [-0.3, 0, 0.3]) { D.rect(g, u * w - w * 0.035, h * 0.74 + w * 0.065, w * 0.07, w * 0.015); D.rect(g, u * w - w * 0.035, h * 0.74 - w * 0.08, w * 0.07, w * 0.015); }
  g.fillStyle = ink('#c8302c'); for (let k = 0; k < 9; k++) D.rect(g, -w / 2 + w * 0.045, h * (0.2 + k * 0.065), w * 0.04, h * 0.05, w * 0.005);   // a string of firecrackers
  g.fillStyle = ink('#e8b040', 'print'); for (let k = 0; k < 9; k++) D.rect(g, -w / 2 + w * 0.045, h * (0.215 + k * 0.065), w * 0.04, h * 0.008);
  g.fillStyle = ink('#f6f7fb'); D.rect(g, -w / 2 - w * 0.03, h + w * 0.005, w * 1.06, w * 0.02);
}, { w: w * 1.1, h: w * 0.66, name: 'lantern gate' }), (gc) => { for (const u of [-0.3, 0, 0.3]) D.ell(gc, u * w, w * 0.62 * 0.74, w * 0.05, w * 0.055); });
const woodpile = (h = 1.5) => piece((g, ink) => {
  g.fillStyle = ink('#7a4a2c'); D.rect(g, -0.8 * h, 0, 1.6 * h, 0.75 * h, 0.06 * h);
  g.fillStyle = ink('#d8a870'); for (let row = 0; row < 3; row++) for (let k = 0; k < 6 - row; k++) D.ell(g, (-0.6 + k * 0.24 + row * 0.12) * h, (0.12 + row * 0.22) * h, 0.1 * h, 0.1 * h);
  g.fillStyle = ink('#a8783e', 'print'); for (let row = 0; row < 3; row++) for (let k = 0; k < 6 - row; k++) D.ell(g, (-0.6 + k * 0.24 + row * 0.12) * h, (0.12 + row * 0.22) * h, 0.035 * h, 0.035 * h);
  if (CAPS) { g.fillStyle = ink('#f6f7fb'); D.ell(g, -0.1 * h, 0.75 * h, 0.75 * h, 0.12 * h); }
}, { w: 1.8 * h, h: 0.95 * h, name: 'woodpile' });
const stoneLantern = (h = 2.4) => glowAlso(piece((g, ink) => {
  g.fillStyle = ink('#9a9aa4'); D.rect(g, -0.22 * h, 0, 0.44 * h, 0.1 * h, 0.02 * h); D.rect(g, -0.08 * h, 0.1 * h, 0.16 * h, 0.42 * h); D.rect(g, -0.2 * h, 0.5 * h, 0.4 * h, 0.08 * h);
  g.fillStyle = ink('#b2b2bc'); D.rect(g, -0.15 * h, 0.58 * h, 0.3 * h, 0.22 * h, 0.02 * h);
  g.fillStyle = ink('#ffc860', 'print'); D.rect(g, -0.08 * h, 0.62 * h, 0.16 * h, 0.14 * h);
  g.fillStyle = ink('#8a8a96'); D.poly(g, [[-0.32 * h, 0.8 * h], [0.32 * h, 0.8 * h], [0, 0.98 * h]]);
  if (CAPS) { g.fillStyle = ink('#f6f7fb'); D.poly(g, [[-0.26 * h, 0.86 * h], [0.26 * h, 0.86 * h], [0, 1.0 * h]]); }
}, { w: 0.75 * h, h: 1.05 * h, name: 'stone lantern' }), (gc) => gc.fillRect(-0.08 * h, 0.62 * h, 0.16 * h, 0.14 * h));
const snowballs = (h = 0.9) => piece((g, ink) => { g.fillStyle = ink('#fbfbfd'); for (const [x, s] of [[-0.5, 0.8], [0.1, 1], [0.6, 0.7], [-0.1, 0.7]]) D.ell(g, x * h, 0.35 * h * s + (x === -0.1 ? 0.5 * h : 0), 0.35 * h * s, 0.33 * h * s); }, { w: 1.8 * h, h: 1.1 * h, name: 'snowballs' });

// ---- 6. the houses: whitewashed box folds with dark tile roofs (粉墙黛瓦), the term's dress on the facade -------------
function paintFront(w, wallH, o = {}) {
  return (P) => {
    const { box } = P, cx = 0;
    P.gradient(P2.shade(PAL.wall, 0.05), P2.shade(PAL.wall, -0.08), 0.4); P.felt(0.8);
    P.marks('dab', { color: P2.shade(PAL.wall, -0.18), alpha: 0.25, size: 0.06, density: 0.25 });
    P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, wallH * 0.14 + 1), P2.shade(PAL.stone, -0.05), { lip: 0.8, depth: 0.8 });
    P.marks('brick', { color: P2.shade(PAL.stone, -0.45), alpha: 0.4, size: 0.06, region: { x0: box.x0, x1: box.x1, y0: box.y0, y1: wallH * 0.14 } });
    const dw = w * 0.24, dh = wallH * 0.56;
    P.layer((g) => { g.fillRect(cx - dw / 2 - dw * 0.12, -1, dw * 1.24, dh + dw * 0.12 + 1); }, P2.shade(PAL.wood, -0.2), { rim: 0.6, lip: 0.6 });
    P.layer((g) => { g.fillRect(cx - dw / 2, -1, dw / 2 - dw * 0.02, dh + 1); g.fillRect(cx + dw * 0.02, -1, dw / 2 - dw * 0.02, dh + 1); }, PAL.wood, { lip: 0.7, depth: 0.7 });
    P.draw((g) => { g.fillStyle = PAL.gold; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * dw * 0.1, dh * 0.5, dw * 0.04, 0, 7); g.fill(); } });
    const ww = w * 0.17, wh = wallH * 0.26, wy = wallH * 0.42;
    for (const s of [-1, 1]) {
      const x = cx + s * w * 0.3;
      P.layer((g) => g.fillRect(x - ww / 2 - ww * 0.12, wy - ww * 0.12, ww * 1.24, wh + ww * 0.24), P2.shade(PAL.wood, -0.15), { lip: 0.7, depth: 0.7 });
      P.draw((g) => {
        g.fillStyle = GLOW ? '#ffcf6a' : '#e9dcb8'; g.fillRect(x - ww / 2, wy, ww, wh);
        g.fillStyle = P2.shade(PAL.wood, -0.1); for (let k = 1; k < 4; k++) { g.fillRect(x - ww / 2 + ww * k / 4 - ww * 0.02, wy, ww * 0.04, wh); g.fillRect(x - ww / 2, wy + wh * k / 4 - ww * 0.02, ww, ww * 0.04); }
      });
      if (GLOW) P.glow((gc) => gc.fillRect(x - ww / 2, wy, ww, wh));
    }
    if (o.couplets) {
      P.layer((g) => { for (const s of [-1, 1]) g.fillRect(cx + s * (dw * 0.62 + dw * 0.1) - dw * 0.1, dh * 0.08, dw * 0.2, dh * 0.82); g.save(); g.translate(cx, dh + dw * 0.45); g.rotate(Math.PI / 4); g.fillRect(-dw * 0.17, -dw * 0.17, dw * 0.34, dw * 0.34); g.restore(); }, PAL.red, { lip: 0.7, depth: 0.6 });
      P.draw((g) => { g.fillStyle = P2.rgba(PAL.gold, 0.9); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.fillRect(cx + s * (dw * 0.62 + dw * 0.1) - dw * 0.05, dh * (0.18 + k * 0.18), dw * 0.1, dh * 0.08); g.fillRect(cx - dw * 0.07, dh + dw * 0.38, dw * 0.14, dw * 0.14); });
    }
    if (o.lanterns) {
      const ly = wallH * 0.86;
      P.layer((g) => { for (const s of [-1, 1]) D.ell(g, cx + s * dw * 0.95, ly, w * 0.055, w * 0.065); }, PAL.red, { lip: 0.8, depth: 0.7 });
      P.draw((g) => { g.fillStyle = PAL.gold; for (const s of [-1, 1]) { g.fillRect(cx + s * dw * 0.95 - w * 0.03, ly + w * 0.055, w * 0.06, w * 0.015); g.fillRect(cx + s * dw * 0.95 - w * 0.03, ly - w * 0.07, w * 0.06, w * 0.015); } });
      P.glow((gc) => { for (const s of [-1, 1]) D.ell(gc, cx + s * dw * 0.95, ly, w * 0.04, w * 0.05); });
    }
    if (o.corn) P.layer((g) => { for (const [x, c] of [[-0.42, 0], [0.42, 1]]) for (let k = 0; k < 6; k++) { g.fillStyle = c ? '#c8402e' : '#e8b03a'; D.ell(g, x * w, wallH * (0.78 - k * 0.075), w * (c ? 0.022 : 0.035), wallH * 0.04); } }, '#e8b03a', { lip: 0.8, depth: 0.6 });
    if (o.vine) P.layer((g) => { for (let k = 0; k < 14; k++) P2.fillLeaf(g, box.x1 - w * 0.06 - (k % 3) * w * 0.03, k * wallH * 0.06, w * 0.06, Math.PI / 2 + (k % 2 ? 0.7 : -0.7), 0.4); }, '#6f9a4a', { depth: 0.6 });
    if (V.mood === 'rain' || V.mood === 'mist') P.marks('dab', { color: '#5a6a60', alpha: 0.12, size: 0.1, density: 0.3, region: { x0: box.x0, x1: box.x1, y0: wallH * 0.14, y1: wallH * 0.4 } });   // damp lime
    P.innerShade(P2.shade(PAL.wall, -0.6), { alpha: 0.28, blurPx: 10 });
  };
}
const paintGable = (P) => {
  const { box } = P;
  P.gradient(P2.shade(PAL.wall, 0.03), P2.shade(PAL.wall, -0.12), 0.5); P.felt(0.8);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1), P2.shade(PAL.stone, -0.05), { lip: 0.8, depth: 0.8 });
  const cx = (box.x0 + box.x1) / 2, cy = box.h * 0.55, rr = box.w * 0.1;
  P.layer((g) => D.ell(g, cx, cy, rr * 1.2, rr * 1.2), P2.shade(PAL.wood, -0.15), { lip: 0.6, depth: 0.6 });
  P.draw((g) => { g.fillStyle = GLOW ? '#ffcf6a' : '#e9dcb8'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); g.fillStyle = P2.shade(PAL.wood, -0.1); g.fillRect(cx - rr, cy - rr * 0.08, rr * 2, rr * 0.16); g.fillRect(cx - rr * 0.08, cy - rr, rr * 0.16, rr * 2); });
  if (GLOW) P.glow((gc) => { gc.beginPath(); gc.arc(cx, cy, rr, 0, 7); gc.fill(); });
  P.innerShade(P2.shade(PAL.wall, -0.6), { alpha: 0.3, blurPx: 10 });
};
const paintRoof = (P) => {
  const { box } = P, c = PAL.roof;
  P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.12), 0); P.felt(0.6);
  P2.scallopTiles(P, box, { color: c, rows: 6 });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y1 - box.h * 0.09, box.w + 2, box.h * 0.09 + 1), P2.shade(c, -0.35), { rim: 0.8 });
  if (CAPS) snowCap(P, scallopTop(box.x0 - 1, box.x1 + 1, box.y1 + 1, box.h * (SNOW ? 0.55 * Math.max(0.6, V.snow) : 0.2), 7));
  if (BASE === 'autumn' && !V.frost) P.layer((g) => { for (let k = 0; k < 7; k++) { g.fillStyle = PAL.leaf[k % 3]; P2.fillLeaf(g, box.x0 + box.w * (0.1 + k * 0.12), box.h * (0.2 + (k % 3) * 0.2), box.w * 0.04, k * 1.3, 0.4); } }, PAL.leaf[0], { depth: 0.5 });
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.25, blurPx: 8 });
};
function house(x, z, yaw, { w = 5.4, d = 4.0, wallH = 3.6, roofH = 2.4, dress = {} } = {}) {
  const seed = Math.floor(rnd() * 1e5);
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.35, paper: H.paper, seed, print: H.cardOpts(x, z), paints: { front: paintFront(w, wallH, dress), gable: paintGable, roof: paintRoof } });
  const cw = w * 0.12, chH = roofH * 0.6;
  const ch = makeCard(P2.shape.rect(cw, chH), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 11, folds: ['bottom'], pxPerUnit: 40, paint: (P) => {
    P.gradient('#8e8a8e', '#6e6a72', 0.5); P.marks('brick', { color: '#3a3440', alpha: 0.5, size: 0.12 });
    P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y1 - P.box.h * 0.16, P.box.w + 2, P.box.h * 0.16 + 1), CAPS ? capCol() : '#4c4852', { lip: 0.8 });
  } });
  ch.position.set(-w * 0.26, -roofH * 0.2, 0); node.userData.ridge.add(ch);
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: Math.max(w, d) * 0.55 });
  if (GLOW) { H.glowing(h.group); H.lamp(x + Math.sin(yaw) * 3, 2.0, z + Math.cos(yaw) * 3, 1, 10); }
  return { h, chimney: { object: ch, offset: [0, chH * 1.02, 0] } };
}

// ---- 7. placement helpers -----------------------------------------------------------------------------------------
const pathDist = (x, z) => { let d = 1e9; for (let s = -6; s <= 6; s += 0.25) d = Math.min(d, Math.hypot(x - pathX(z + s), s)); return d; };
const streamDist = (x, z) => { if (WATER?.kind !== 'stream') return 1e9; let d = 1e9; for (let s = -7; s <= 7; s += 0.25) d = Math.min(d, Math.hypot(x - streamX(z + s), s)); return d; };
const inField = (x, z, m = 0) => FIELDS.some(([fx, fz, fw, fd, fa]) => { const dx = x - fx, dz = z - fz, u = dx * Math.cos(fa) + dz * Math.sin(fa), v = -dx * Math.sin(fa) + dz * Math.cos(fa); return Math.abs(u) < fw / 2 + m && Math.abs(v) < fd / 2 + m; });
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => pathDist(x, z) > 2.2 + m && streamDist(x, z) > 3.4 + m && !inPond(x, z, 1.15 + m * 0.1) && !inField(x, z, 0.3 + m * 0.5) && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const LIFE = { chimneys: [], flowers: [], creatures: [], floaters: [] };
const place = ([pts, paint], o) => H.popup(pts, paint, o);
const fieldPt = (i, u, v) => { const [fx, fz, , , fa] = FIELDS[i]; return [fx + u * Math.cos(fa) - v * Math.sin(fa), fz + u * Math.sin(fa) + v * Math.cos(fa)]; };

// the kinds this page dresses its groups with (back to front: the biggest first)
const coats = { spring: ['#4a7a9a', '#8a4a5a', '#5a7a4a'], summer: ['#f0ead8', '#7aa0b8', '#d8b0a0'], autumn: ['#3f6a8a', '#8a5a3a', '#5a6a4a'], winter: ['#3a4a6a', '#7a3a3a', '#4a5a4a'] }[BASE];
const person = () => villager({ coat: pick(coats), hat: BASE === 'winter' ? 'knit' : BASE === 'spring' ? null : 'straw', scarf: BASE === 'winter' ? '#e8d8b8' : null,
  umbrella: V.mood === 'rain' || V.life.includes('drizzle') ? pick(['#d8a040', '#c8402e', '#4a7a9a']) : null, hold: V.landmark === 'cool' ? 'fan' : pick(['hoe', 'basket', null]) });
const KINDS = {
  spring: { bush: () => bush({ flowers: rnd() < 0.4 ? PAL.blossom[0] : null }), rock, tuft, basket: () => fruitBasket(1.1, PAL.leaf[1]), hen, villager: person },
  summer: { bush: () => bush({ flowers: rnd() < 0.3 ? '#f0e6a0' : null }), rock, tuft, cattails, hen, villager: person },
  autumn: { bush: () => bush(), rock, tuft, sheaf, pumpkins, basket: () => fruitBasket(1.2), hen, villager: person },
  winter: { bush: () => bush(), ...(V.snow > 0 ? { drift } : { tuft }), rock, woodpile, villager: person },
}[BASE];
if (V.landmark === 'tea') Object.assign(KINDS, { tea: teaBush, peony });
if (V.landmark === 'chrysanthemum') Object.assign(KINDS, { mum: mumPot });
if (V.landmark === 'egrets') Object.assign(KINDS, { reeds });
if (['wheatGreen', 'wheatTurn', 'mangzhong'].includes(V.field)) Object.assign(KINDS, { wheat: () => wheat(V.field === 'mangzhong') });
if (V.landmark === 'cabbages') Object.assign(KINDS, { cabbages });
const ORDERK = ['bush', 'peony', 'drift', 'rock', 'cattails', 'reeds', 'woodpile', 'tea', 'tuft', 'wheat', 'sheaf', 'pumpkins', 'cabbages', 'mum', 'basket', 'villager', 'hen'];
const CAP = { villager: 3, hen: 4, basket: 3 }, used = {};
function group(x, z, kinds, size = 1, ok = free) {
  kinds = kinds.filter((k) => KINDS[k]).sort((a, b) => ORDERK.indexOf(a) - ORDERK.indexOf(b));
  clusterLayout(x, z, { n: kinds.length, size: size * 5.5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!ok(c.x, c.z, 0.2)) return;
    const k = kinds[i], h = place(KINDS[k](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size * (k === 'villager' ? 1.15 : 1), sway: ['bush', 'tuft', 'cattails', 'reeds', 'wheat', 'tea', 'peony'].includes(k) ? 0.6 : 0 });
    if (k === 'hen') LIFE.creatures.push([h, 'peck']);
    if (k === 'bush' || k === 'tuft' || k === 'peony') LIFE.flowers.push([c.x, c.z]);
  });
}
const kindsFor = (n) => { const all = Object.keys(KINDS), out = []; let guard = 0; while (out.length < Math.min(n, all.length) && guard++ < 60) { const k = pick(all); if (!out.includes(k) && (used[k] || 0) < (CAP[k] ?? 1e9)) { out.push(k); used[k] = (used[k] || 0) + 1; } } return out; };
const TREES = {
  spring: () => (rnd() < 0.35 ? willow() : rnd() < 0.5 ? branchTree({ h: between(6.5, 8) }) : roundTree({ blossom: true, leaf: ['#a9c06a', '#c4d27e', '#8faa52'] })),
  bud: () => (rnd() < 0.5 ? willow() : roundTree({ leaf: ['#a8b878', '#c0cc8a', '#90a464'] })),
  peach: () => (rnd() < 0.7 ? branchTree({ h: between(6.5, 8), cols: ['#f08ea4', '#e0607e', '#fbd0da'] }) : willow()),
  willow: () => (rnd() < 0.6 ? willow() : roundTree({ leaf: ['#9bb562', '#b8c874', '#7f9e4c'] })),
  green: () => (rnd() < 0.3 ? bamboo() : rnd() < 0.3 ? willow() : roundTree({ leaf: ['#7aa556', '#9ac060', '#5f8f48'] })),
  summer: () => (rnd() < 0.25 ? bamboo() : roundTree({ h: between(7.5, 9.5) })),
  mulberry: () => (rnd() < 0.5 ? roundTree({ accent: '#6a2a5a', accentN: 16, leaf: ['#6f9a48', '#8ab456', '#55803c'] }) : roundTree({ h: between(7.5, 9.5) })),
  earlyAutumn: () => (rnd() < 0.5 ? roundTree({ leaf: ['#8a9a4a', '#c8b03e', '#6f8a3e'] }) : roundTree({ leaf: ['#c8a03a', '#e0c050', '#9a8a3a'] })),
  pale: () => (rnd() < 0.5 ? roundTree({ leaf: ['#c8b46a', '#ddd090', '#a8985a'] }) : roundTree({ leaf: ['#d4a454', '#e6c47a', '#b8884a'] })),
  persimmon: () => (rnd() < 0.45 ? roundTree({ accent: '#e8592a', accentN: 14, leaf: ['#d98a34', '#e8b444', '#b8582a'] }) : roundTree({ leaf: ['#e6b43c', '#f0cc56', '#d0942a'] })),
  maple: () => (rnd() < 0.6 ? roundTree({ leaf: ['#c8402e', '#e0703a', '#a83226'] }) : roundTree({ leaf: ['#e6b43c', '#f0cc56', '#d0942a'] })),
  bare: () => (rnd() < 0.5 ? branchTree({ kind: 'fruit', h: between(6.5, 8) }) : rnd() < 0.5 ? branchTree({ kind: 'bare' }) : roundTree({ leaf: ['#b8582a', '#d08a3a', '#8a4a2a'] })),
  bareWinter: () => (rnd() < 0.45 ? pine() : branchTree({ kind: 'bare', h: between(6.5, 8.5) })),
  winter: () => (rnd() < 0.75 ? pine() : branchTree({ kind: 'bare', h: between(6.5, 8) })),
  plum: () => (rnd() < 0.5 ? pine() : branchTree({ h: between(6, 7.5), cols: rnd() < 0.5 ? ['#c8344a', '#e05a6a', '#f4c8cc'] : ['#f2c23a', '#e8a828', '#fbe6a0'] })),
};
const tree = TREES[V.trees];

// ---- 8. the world: landmarks by hand, then the fill ----------------------------------------------------------------
function buildWorld() {
  const at = (z, off) => [pathX(z) - off, z];
  const homes = [[at(-12, 7.5), { w: 5.6, d: 4.2, wallH: 3.7, roofH: 2.5 }, 0.35], [at(-5, 6.5), { w: 4.6, d: 3.8, wallH: 3.3, roofH: 2.3 }, 0.55], [at(-23, 9), { w: 5.0, d: 3.8, wallH: 3.5, roofH: 2.4 }, 0.2]];
  for (const [[x, z], dims, yaw] of homes) { const { chimney } = house(x, z, yaw, { ...dims, dress: V.dress || {} }); LIFE.chimneys.push(chimney); mark(x, z, 4.6); }
  const yards = { spring: [['basket', 'hen'], ['bush', 'villager'], ['tuft', 'hen']], summer: [['basket', 'hen'], ['tuft', 'villager'], ['bush', 'hen']],
    autumn: [['pumpkins', 'basket', 'hen'], ['sheaf', 'villager'], ['basket', 'hen']], winter: [['woodpile', 'rock'], ['villager', 'rock'], ['woodpile', 'bush']] }[BASE];
  homes.forEach(([[x, z]], i) => { const gx = x + 3.6, gz = z + 3.2; group(gx, gz, yards[i], 0.55, (px, pz) => pathDist(px, pz) > 1.9 && keepOut.slice(0, 3).every(([hx, hz, r]) => Math.hypot(px - hx, pz - hz) > r - 0.8)); mark(gx, gz, 2); });

  const LX = pathX(-1) - 4.5, LZ = -1;          // the landmark spot, left of the path in the sharp band
  const W = WATER;
  const L = {
    ox() {
      place(ox(3.2), { x: LX, z: LZ, yaw: 0.25, scale: 1.25 }); mark(LX, LZ, 3.2);
      place(villager({ coat: '#8a3a3a', hold: 'branch' }), { x: LX + 3.2, z: LZ + 1.2, yaw: 0.1, scale: 1.2 });
      place(branchTree({ h: 8 }), { x: LX - 4, z: LZ - 3.5, cross: true, sway: 0.5 }); mark(LX - 4, LZ - 3.5, 3);
    },
    umbrellas() {
      for (const [dz, c, s] of [[-2, '#d8a040', 1.25], [2.5, '#c8402e', 1.2], [-7, '#4a7a9a', 1.1]]) { const x = pathX(dz) + (dz > 0 ? -0.6 : 0.6); place(villager({ coat: pick(coats), umbrella: c }), { x, z: dz, yaw: 0.2, scale: s }); }
      place(roundTree({ leaf: ['#a8b878', '#c0cc8a', '#90a464'], h: 8.5 }), { x: LX - 3, z: LZ - 2, cross: true, sway: 0.6 }); mark(LX - 3, LZ - 2, 3);
    },
    plough() {
      const [fx, fz] = fieldPt(1, -1, 0.5);
      place(ox(3.0, false), { x: fx, z: fz, yaw: -0.3, scale: 1.2 }); place(plough(1.6), { x: fx - 3.6, z: fz + 0.6, yaw: -0.3, scale: 1.1 });
      place(villager({ coat: '#4a5a6a', hat: 'straw', hold: 'branch' }), { x: fx - 5.4, z: fz + 0.8, scale: 1.2 });
      place(branchTree({ h: 8, cols: ['#f08ea4', '#e0607e', '#fbd0da'] }), { x: LX, z: LZ, cross: true, sway: 0.5 }); mark(LX, LZ, 3.4);
    },
    kites() {
      place(kiteFlyer(), { x: LX + 1, z: LZ, yaw: 0.15, scale: 1.25 }); mark(LX + 1, LZ, 3);
      const [fx, fz] = fieldPt(1, -2, 4.6); place(kiteFlyer({ coat: '#3a6a9a', kite: '#e0607a', tail: '#e8b040' }), { x: fx, z: fz, yaw: -0.2, scale: 1.1 });
      place(fruitBasket(1.1, '#f4ecd8'), { x: LX - 2.5, z: LZ + 1.5, scale: 1.1 });   // eggs (春分竖蛋)
    },
    qingming() {
      const z = -9, x = streamX(z); place(archBridge(7.5), { x, z, yaw: Math.atan2(0.9, 1) + Math.PI / 2, scale: 1 }); mark(x, z, 4.5);
      for (const [dz, c] of [[-1, '#4a7a9a'], [2.5, '#d8a040']]) place(villager({ coat: pick(coats), umbrella: c }), { x: pathX(dz) + 0.5, z: dz, scale: 1.2 });
      place(fruitBasket(1.1, '#5f8a3a'), { x: LX + 1, z: LZ + 1.6, scale: 1.2 });   // a basket of 青团
      place(willow({ h: 9.5 }), { x: LX - 2, z: LZ - 3, cross: true, sway: 0.7 }); mark(LX - 2, LZ - 3, 3);
    },
    tea() {
      FIELDS.forEach((F, i) => { if (i > 1) return; for (let v = -F[3] / 2 + 0.9; v < F[3] / 2 - 0.5; v += 1.3) for (let u = -F[2] / 2 + 1; u < F[2] / 2 - 0.8; u += 2.6) { const [x, z] = fieldPt(i, u + (v % 2.6 > 1.3 ? 1.3 : 0), v); place(teaBush(), { x, z, scale: 0.75, sway: 0.4 }); } });
      const [fx, fz] = fieldPt(1, 0, 0); place(villager({ coat: '#4a7a9a', hat: 'straw', hold: 'backBasket' }), { x: fx, z: fz + 0.3, scale: 1.2 });
      const [gx, gz] = fieldPt(1, -3, 2); place(villager({ coat: '#c84a5a', hat: 'straw', hold: 'backBasket' }), { x: gx, z: gz, scale: 1.15 });
      for (const [dx, dz] of [[0, 0], [2.6, 1], [-2.2, 1.4]]) place(peony(), { x: LX + dx, z: LZ + dz, sway: 0.5 }); mark(LX, LZ, 3.5);
    },
    eggs() {
      place(villager({ coat: '#c84a5a', hold: 'eggs' }), { x: LX, z: LZ, scale: 1.3 }); place(villager({ coat: '#4a7a9a', hold: 'eggs' }), { x: LX + 1.8, z: LZ + 0.6, scale: 1.15 }); mark(LX, LZ, 2.6);
      place(fruitBasket(1.2, '#f4ecd8'), { x: LX - 2, z: LZ + 1, scale: 1.1 });
      for (let k = 0; k < 7; k++) { const [x, z] = fieldPt(1, -4 + k * 1.4, (k % 2) * 2 - 1); place(wheat(false), { x, z, sway: 0.6 }); }
    },
    mulberry() {
      place(roundTree({ h: 9, accent: '#6a2a5a', accentN: 24, leaf: ['#6f9a48', '#8ab456', '#55803c'] }), { x: LX, z: LZ, cross: true, sway: 0.5 }); mark(LX, LZ, 3.4);
      place(fruitBasket(1.2, '#6a2a5a'), { x: LX + 2.6, z: LZ + 1.4 }); place(villager({ coat: '#4a7a9a', hat: 'straw', hold: 'basket', fill: '#6a2a5a' }), { x: LX + 3.8, z: LZ + 0.4, scale: 1.2 });
      for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) { const [x, z] = fieldPt(i, -5 + k * 2, (k % 2) * 2 - 1); place(wheat(false), { x, z, sway: 0.6 }); }
    },
    planting() {
      for (const [u, v, s] of [[-3, -1, 1.2], [0, 0.6, 1.15], [3, -0.5, 1.1]]) { const [x, z] = fieldPt(1, u, v); place(villager({ coat: pick(coats), hat: 'straw' }), { x, z, scale: s }); }
      const [ax, az] = fieldPt(0, 0, 0); for (let k = 0; k < 5; k++) place(sheaf(), { x: ax + (k - 2) * 2.2, z: az + (k % 2) * 1.5, yaw: (rnd() - 0.5) * 0.4 });
      for (let k = 0; k < 6; k++) { const [x, z] = fieldPt(3, -4 + k * 1.6, (k % 2) * 2 - 1); place(wheat(true), { x, z, sway: 0.6 }); }
      place(fruitBasket(1.2, '#8ab456'), { x: LX, z: LZ, scale: 1.2 }); place(villager({ coat: '#c84a5a', hat: 'straw', hold: 'basket', fill: '#8ab456' }), { x: LX + 1.6, z: LZ, scale: 1.2 }); mark(LX, LZ, 2.4);
    },
    lotus() {
      for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283 + rnd() * 0.3, r = 0.3 + rnd() * 0.55; place(k % 3 === 0 ? lotusFlower() : lotusLeaf(), { x: W.x + Math.cos(a) * W.rx * r, z: W.z + Math.sin(a) * W.rz * r, yaw: (rnd() - 0.5) * 0.6, sway: 0.5 }); }
      LIFE.floaters.push([place(boat(1.6), { x: W.x - 2, z: W.z + 1.8, yaw: 0.3, sway: 0.3 }), 0.5]);
      for (const a of [2.2, 2.8, 3.6, 4.4, 5.4, 0.4]) place(cattails(), { x: W.x + Math.cos(a) * W.rx * 1.08, z: W.z + Math.sin(a) * W.rz * 1.08, yaw: (rnd() - 0.5) * 0.5, sway: 0.7 });
      place(bamboo({ h: 10 }), { x: W.x - W.rx - 3, z: W.z - 3.5, cross: true, sway: 0.6 }); mark(W.x - W.rx - 3, W.z - 3.5, 2.6);
    },
    melons() {
      if (W?.lotus) L.lotus();
      place(melons(1.3), { x: LX, z: LZ, scale: 1.25 }); place(melons(1.1), { x: LX + 2.8, z: LZ - 1.2 }); mark(LX, LZ, 3);
      place(villager({ coat: pick(coats), hat: 'straw', hold: 'fan' }), { x: LX - 2.2, z: LZ + 0.8, scale: 1.2 });
    },
    cool() { L.lotus(); place(villager({ coat: '#f0ead8', hold: 'fan' }), { x: LX, z: LZ, scale: 1.3 }); place(villager({ coat: '#7aa0b8', hold: 'fan' }), { x: LX + 1.8, z: LZ + 0.5, scale: 1.1 }); place(melons(1.1), { x: LX - 2, z: LZ + 1 }); mark(LX, LZ, 2.6); },
    riverLanterns() {
      for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + rnd() * 0.4, r = 0.2 + rnd() * 0.65; const x = W.x + Math.cos(a) * W.rx * r, z = W.z + Math.sin(a) * W.rz * r; place(riverLantern(), { x, z, yaw: (rnd() - 0.5) * 0.6, scale: 1.1 }); if (k % 3 === 0) H.lamp(x, 0.8, z, 0.5, 5); }
      for (const a of [2.4, 3.4, 5.0]) place(cattails(), { x: W.x + Math.cos(a) * W.rx * 1.08, z: W.z + Math.sin(a) * W.rz * 1.08, sway: 0.6 });
      place(villager({ coat: '#7aa0b8' }), { x: W.x - W.rx - 0.5, z: W.z + 2, scale: 1.2 }); place(villager({ coat: '#c84a5a' }), { x: W.x - W.rx + 1, z: W.z + 3.2, scale: 1.05 });
      mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
      place(lanternPost(), { x: pathX(-3) + 2.4, z: -3, scale: 1.2 }); H.lamp(pathX(-3) + 2, 3, -2.8, 0.8, 9);
    },
    egrets() {
      for (const [a, r, s] of [[0.5, 0.4, 1.2], [2.2, 0.55, 1.0], [3.8, 0.3, 1.1], [5.2, 0.6, 0.95]]) place(egret(), { x: W.x + Math.cos(a) * W.rx * r, z: W.z + Math.sin(a) * W.rz * r, yaw: (rnd() - 0.5) * 0.8, scale: s });
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; place(reeds(), { x: W.x + Math.cos(a) * W.rx * 1.08, z: W.z + Math.sin(a) * W.rz * 1.08, sway: 0.7 }); }
      mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
      place(roundTree({ h: 9, leaf: ['#c8b46a', '#ddd090', '#a8985a'] }), { x: LX, z: LZ, cross: true, sway: 0.5 }); mark(LX, LZ, 3.4);
    },
    harvest() {
      place(roundTree({ h: 9.5, accent: '#e8592a', accentN: 22, leaf: ['#d98a34', '#e8b444', '#b8582a'] }), { x: pathX(-2) + 5, z: -2, cross: true, sway: 0.5 }); mark(pathX(-2) + 5, -2, 3.4);
      place(scarecrow(3.6), { x: FIELDS[1][0] - 1, z: FIELDS[1][1] + 1, yaw: -0.2 });
      for (const i of [0, 1, 2]) for (let k = 0; k < 5; k++) { const [x, z] = fieldPt(i, (rnd() - 0.5) * 9, (rnd() - 0.5) * 5); place(rnd() < 0.3 ? strawStack() : sheaf(), { x, z, yaw: (rnd() - 0.5) * 0.5 }); }
      place(villager({ coat: '#3f6a8a', hat: 'straw', hold: 'hoe' }), { x: FIELDS[1][0] + 3, z: FIELDS[1][1] + 2, scale: 1.15 });
    },
    chrysanthemum() {
      for (const [dx, dz, s] of [[0, 0, 1.3], [1.6, 0.8, 1.1], [-1.5, 0.7, 1.15], [0.4, 2, 1.0], [-0.8, -1.2, 1.2]]) place(mumPot(), { x: LX + dx, z: LZ + dz, scale: s });
      mark(LX, LZ, 3); place(roundTree({ h: 9.5, leaf: ['#c8402e', '#e0703a', '#a83226'] }), { x: LX - 3.5, z: LZ - 3.5, cross: true, sway: 0.5 }); mark(LX - 3.5, LZ - 3.5, 3);
      for (const i of [0, 1]) for (let k = 0; k < 4; k++) { const [x, z] = fieldPt(i, (rnd() - 0.5) * 9, (rnd() - 0.5) * 5); place(strawStack(), { x, z }); }
    },
    persimmonRack() {
      place(persimmonRack(), { x: LX, z: LZ, yaw: 0.2, scale: 1.25 }); mark(LX, LZ, 3.4);
      place(branchTree({ kind: 'fruit', h: 9 }), { x: pathX(-2) + 5, z: -2, cross: true, sway: 0.3 }); mark(pathX(-2) + 5, -2, 3.4);
      place(villager({ coat: '#8a5a3a', hold: 'basket', fill: '#e8702a' }), { x: LX + 3, z: LZ + 0.8, scale: 1.2 });
    },
    cabbages() {
      place(cabbages(1.4), { x: LX, z: LZ, scale: 1.2 }); place(woodpile(1.5), { x: LX + 2.8, z: LZ - 1 }); place(villager({ coat: '#5a4a3a', hat: 'knit', scarf: '#e8d8b8', hold: 'basket', fill: '#e8ecd0' }), { x: LX - 2, z: LZ + 0.8, scale: 1.2 }); mark(LX, LZ, 3);
      place(stoneLantern(), { x: W.x - W.rx - 1.5, z: W.z + 2.5 });
    },
    jars() {
      place(jars(1.5), { x: LX, z: LZ, scale: 1.2 }); place(cabbages(1.1), { x: LX + 2.6, z: LZ - 0.8 }); place(villager({ coat: '#3a4a6a', hat: 'knit', scarf: '#e8d8b8' }), { x: LX - 2, z: LZ + 1, scale: 1.2 }); mark(LX, LZ, 3);
      place(stoneLantern(), { x: W.x - W.rx - 1.5, z: W.z + 2.5 }); mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
    },
    snowball() {
      place(snowman(3.6), { x: LX, z: LZ, yaw: 0.2, scale: 1.2 }); mark(LX, LZ, 2.4);
      for (const [dx, dz, c] of [[3, 1, '#c8402e'], [-2.6, 2, '#3a6a9a'], [1, 3.4, '#5a7a4a']]) place(villager({ coat: c, hat: 'knit', scarf: '#e8d8b8', hold: 'snowball' }), { x: LX + dx, z: LZ + dz, scale: 1.1 });
      place(snowballs(), { x: LX + 1.4, z: LZ + 1.8 });
      place(villager({ coat: '#7a3a3a', hat: 'knit', scarf: '#e8d8b8' }), { x: W.x, z: W.z, scale: 1.3 }); mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
    },
    dongzhi() {
      place(snowman(3.0), { x: LX + 0.3, z: LZ + 0.5, yaw: 0.2, scale: 1.1 }); mark(LX + 0.3, LZ + 0.5, 2);
      for (const [z, sd] of [[-3, 1], [-11, 1], [-19, -1], [4, -1]]) { const x = pathX(z) + sd * 2.6; place(lanternPost(), { x, z, yaw: sd > 0 ? -0.3 : 0.3, scale: 1.25 }); H.lamp(x + sd * -0.8, 3.0, z + 0.3, 0.8, 9); mark(x, z, 1); }
      place(stoneLantern(), { x: W.x - W.rx - 1.5, z: W.z + 2.5 }); mark(W.x - W.rx - 1.5, W.z + 2.5, 1.2);
      place(branchTree({ h: 7.5, cols: ['#c8344a', '#e05a6a', '#f4c8cc'] }), { x: W.x - W.rx + 1, z: W.z - W.rz - 2.5, cross: true, sway: 0.3 }); mark(W.x - W.rx + 1, W.z - W.rz - 2.5, 3);
      place(villager({ coat: '#7a3a3a', hat: 'knit', scarf: '#e8d8b8' }), { x: W.x - 1, z: W.z + 0.5, scale: 1.4 });
      place(villager({ coat: '#3a4a6a', hat: 'knit', scarf: PAL.red }), { x: W.x + 2.2, z: W.z - 0.8, scale: 1.2 });
      mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
    },
    plums() {
      for (const [dx, dz, c] of [[0, 0, 0], [-3.6, -2.5, 1], [3.5, -3.4, 0]]) { const cols = c ? ['#f2c23a', '#e8a828', '#fbe6a0'] : ['#c8344a', '#e05a6a', '#f4c8cc']; place(branchTree({ h: 7.5, cols }), { x: LX + dx, z: LZ + dz, cross: true, sway: 0.3 }); mark(LX + dx, LZ + dz, 2.8); }
      for (const [dx, dz, c] of [[-1, 0.5, '#7a3a3a'], [2.2, -0.8, '#3a4a6a'], [0.5, 2, '#5a7a4a']]) place(villager({ coat: c, hat: 'knit', scarf: '#e8d8b8' }), { x: W.x + dx, z: W.z + dz, scale: 1.25 });
      mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
    },
    newYear() {
      const z = 1.5, x = pathX(z); place(lanternGate(7.5), { x, z, yaw: Math.atan2(0.65, 1) * 0.6, scale: 1 }); H.lamp(x, 3.5, z + 0.5, 1, 10); mark(x, z, 2);
      for (const [zz, sd] of [[-6, 1], [-14, -1]]) { const xx = pathX(zz) + sd * 2.6; place(lanternPost(), { x: xx, z: zz, yaw: sd > 0 ? -0.3 : 0.3, scale: 1.25 }); H.lamp(xx, 3, zz + 0.3, 0.8, 9); mark(xx, zz, 1); }
      place(villager({ coat: '#c8302c', hat: 'knit', scarf: '#f2c04e' }), { x: LX, z: LZ, scale: 1.3 }); place(villager({ coat: '#c8302c', hat: 'knit', scarf: '#f2c04e' }), { x: LX + 1.6, z: LZ + 0.8, scale: 1.05 }); mark(LX, LZ, 2.4);
      place(snowman(2.8), { x: LX - 2.2, z: LZ + 1 });
      place(branchTree({ h: 7.5, cols: ['#c8344a', '#e05a6a', '#f4c8cc'] }), { x: W.x - W.rx + 1, z: W.z - W.rz - 2.5, cross: true, sway: 0.3 }); mark(W.x - W.rx + 1, W.z - W.rz - 2.5, 3);
    },
  };
  L[V.landmark]();
  if (W?.kind === 'pond' && !W.frozen && !W.lotus && V.landmark !== 'riverLanterns' && V.landmark !== 'egrets') {   // a plain pond: reeds, ducks of paper
    for (const a of [2.2, 3.0, 4.2, 5.4]) place(cattails(), { x: W.x + Math.cos(a) * W.rx * 1.08, z: W.z + Math.sin(a) * W.rz * 1.08, sway: 0.7 });
    LIFE.floaters.push([place(boat(1.6), { x: W.x - 1, z: W.z + 1, yaw: 0.3, sway: 0.3 }), 0.5]); mark(W.x, W.z, Math.max(W.rx, W.rz) * 1.1);
  }
  if (W?.kind === 'stream' && V.landmark !== 'qingming') for (let z2 = -40; z2 < 14; z2 += 7.5) { const x2 = streamX(z2) - 4.2 - rnd(); if (free(x2, z2, 0.5)) { place(willow(), { x: x2, z: z2, cross: true, sway: 0.7 }); mark(x2, z2, 3.4); } }
  // far hills behind the village: nested sails stepped in value
  const hillCol = V.snow > 0 ? '#cdd3e2' : V.frost ? '#b8b0a0' : PAL.hill;
  const peak = (w, h) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - 0.15)); p.push([x, h * (1 - Math.pow(k, 1.7))]); } p.push([-w / 2, 0]); return p; };
  for (const [hx, hz] of [[-28, -36], [4, -40], [30, -35]]) for (let k = 0; k < 3; k++) {
    const col = P2.shade(hillCol, -0.15 + k * 0.1);
    place([P2.roughen(peak(12 - k * 2, 8 - k * 1.8), rnd), (P) => { P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0.3); P.felt(0.5); P.marks(CAPS ? 'dab' : 'scallop', { color: CAPS ? '#ffffff' : P2.shade(col, -0.25), alpha: 0.45, size: 0.05 }); if (CAPS) snowCap(P, scallopTop(P.box.x0 + P.box.w * 0.3, P.box.x1 - P.box.w * 0.3, P.box.y1 + 0.2, P.box.h * 0.3, 3)); P.innerShade(P2.shade(col, -0.5), { alpha: 0.3, blurPx: 10 }); }], { x: hx + (k - 1) * 1.2, z: hz + k * 1.5 });
    mark(hx, hz + 1.5, 6);
  }

  // the fill: woods (high), groups (middle), clearings (low), only where the camera sees
  rnd = P2.rng(202);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) + 0.16 * Math.sin(x * 0.21 + z * 0.15 + ph[2]) + 0.1 * Math.sin(x * 0.05 - z * 0.31 + ph[3]);
  const trees = [], placed = [];
  const see = (x, z, m, y) => H.inFrame(x, z, m, y) || (FILM !== null && H.inReach?.(x, z, m * 0.5, y));
  for (let gz = -44; gz <= 16; gz += 3.1) for (let gx = -44; gx <= 44; gx += 3.1) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
    if (!see(x, z, 0.12, 4) || l < 0.28 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
    placed.push([x, z]);
    if (l > 0.56 && free(x, z, 1.6) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.8)) { trees.push([x, z]); place(tree(), { x, z, cross: true, sway: 0.7 }); }
    else if (free(x, z, 1.0)) group(x, z, kindsFor(3 + Math.floor(rnd() * 3)), 1.1);
  }
  for (let gz = -30; gz <= 12; gz += 2.0) for (let gx = -40; gx <= 40; gx += 2.0) {
    rnd = P2.rng(cellSeed(gx, gz, 69));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6, l = lush(x, z);
    if (!see(x, z, 0.05, 1) || l < 0.3 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.8)) continue;
    placed.push([x, z]);
    const mk = V.snow > 0 ? pick([drift, rock, tuft]) : pick([tuft, tuft, rock, () => bush({ w: 2.6, flowers: BASE === 'spring' ? PAL.blossom[0] : null })]);
    place(mk(), { x, z, yaw: (rnd() - 0.5) * 0.7, scale: 0.6 + rnd() * 0.25, sway: 0.5 });
  }
  // big blurred pieces across the bottom edge sell the miniature scale
  rnd = P2.rng(303);
  for (const [sx, dz, s, kind] of [[-1.05, 5.2, 1.9, 'tree'], [-0.4, 6.7, 1.7, 'bush'], [1.05, 7.2, 2.0, 'tree'], [0.3, 8.2, 1.4, 'bush']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    if (kind === 'bush') place(V.snow > 0 ? drift({ w: 5 }) : bush({ w: 5 }), { x: p.x, z: p.z + dz, scale: s });
    else place(SNOW ? pine() : tree(), { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.5 });
  }
}
buildWorld();

// ---- 9. a living world: this term's own life ------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34] });
const SHARP_FLOWERS = () => LIFE.flowers.filter(([x, z]) => z > -18 && z < 1 && Math.abs(x - pathX(z)) < 16);
const LIFE_KINDS = {
  petals: () => life.fallers({ count: 36, cut: 'petal', colors: PAL.blossom, size: [0.16, 0.24], land: 9 }),
  leaves: () => life.fallers({ count: 54, cut: 'leaf', colors: [...PAL.leaf, '#e8592a'], size: [0.2, 0.3], land: 9 }),
  redLeaves: () => life.fallers({ count: 54, cut: 'leaf', colors: ['#c8402e', '#e0703a', '#e6b43c', '#a83226'], size: [0.2, 0.3], land: 9 }),
  fewLeaves: () => life.fallers({ count: 16, cut: 'leaf', colors: ['#c8a03a', '#d08a3a', '#9a8a3a'], size: [0.2, 0.3], land: 9 }),
  rain: () => life.fallers({ count: 160, cut: 'streak', streak: true, colors: ['#e8eef0', '#cfdcdc'], size: [0.18, 0.26], fall: [3.2, 4.2], sway: 0.05, tumble: 0, land: 0.3 }),
  drizzle: () => life.fallers({ count: 70, cut: 'streak', streak: true, colors: ['#eef2f0', '#d8e2de'], size: [0.14, 0.2], fall: [2.6, 3.4], sway: 0.05, tumble: 0, land: 0.3 }),
  snow: () => life.fallers({ count: 90, cut: 'flake', colors: ['#ffffff', '#f2f4fa'], size: [0.12, 0.2], fall: [0.4, 0.7], land: 12 }),
  snowLight: () => life.fallers({ count: 45, cut: 'flake', colors: ['#ffffff', '#f2f4fa'], size: [0.1, 0.16], fall: [0.35, 0.6], land: 12 }),
  snowHeavy: () => life.fallers({ count: 200, cut: 'flake', colors: ['#ffffff', '#f2f4fa'], size: [0.14, 0.24], fall: [0.5, 0.9], land: 12 }),
  confetti: () => life.fallers({ count: 50, cut: 'confetti', colors: ['#c8302c', '#e05a3a', '#f2c04e'], size: [0.12, 0.18], fall: [0.6, 1.0], land: 9 }),   // firecracker paper
  mist: () => life.mist({ count: 8, alpha: 0.12, color: V.mood === 'dawn' ? '#f0f0ec' : '#e8ece6' }),
  swallows: () => life.flock({ size: 4, height: 3.4, colors: ['#2e3440', '#3a4050'] }),
  birds: () => life.flock({ size: 4, height: 3.4, colors: ['#f6f1e6', '#e9e2d4'] }),
  geese: () => life.flock({ size: 7, height: 3.8, colors: ['#8a7a66', '#a8987e'] }),
  butterflies: () => life.flyers({ count: 7, colors: ['#f6d64a', '#ef8a3c', '#e8a0b8'], anchors: SHARP_FLOWERS().slice(0, 7), roam: 1.2 }),
  bees: () => life.flyers({ count: 8, colors: ['#e8b030', '#3a2a1a'], anchors: SHARP_FLOWERS().slice(0, 8), roam: 1.0, size: 0.14 }),
  dragonflies: () => life.flyers({ count: 10, colors: ['#4a8ab0', '#d4452e', '#3a7a5a'], anchors: WATER ? [[WATER.x ?? 20, WATER.z ?? -6], ...LIFE.flowers.slice(0, 6)] : LIFE.flowers.slice(0, 8), roam: 2.2, size: 0.26 }),
  fireflies: () => life.flyers({ count: 26, colors: ['#e8ff9a', '#fff2a0'], anchors: WATER?.x ? [[WATER.x, WATER.z], [WATER.x - 5, WATER.z + 2], [WATER.x + 4, WATER.z - 2], ...LIFE.flowers.slice(0, 5)] : LIFE.flowers.slice(0, 8), roam: 2.6, glow: 1.6, day: 0, night: 1, size: 0.1 }),
  clouds: () => life.cloudShadows({ count: 4 }),
  puffs: () => life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.2, 0.45], colors: V.snow > 0 ? ['#eef0f6', '#e2e6f0'] : ['#f3e8d2', '#ece0c8'] }),
};
for (const k of V.life) LIFE_KINDS[k]();
for (const [h, roam] of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam });
for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, roam: 1.0 });
life.setNight({ summerNight: 1, snowNight: 1, lanternDusk: 0.6, snowdusk: 0.5 }[V.mood] ?? 0);
life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- 10. the film shot: one committed camera move, the world rising on cue ----------------------------------------
if (FILM !== null) {
  const view = H.view, D0 = view.dist, Y0 = view.yaw, P0 = view.pitch, LEN = Number(Q.get('len')) || 2.4;
  const ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const MOVES = [
    (u) => ({ dist: D0 * (1.12 - 0.2 * u), yaw: Y0 - 3 + 6 * u, pitch: P0 }),           // dolly in, drifting right
    (u) => ({ dist: D0 * 0.98, yaw: Y0 + 9 - 18 * u, pitch: P0 - 1 }),                    // truck across
    (u) => ({ dist: D0 * (1.0 - 0.1 * u), yaw: Y0, pitch: P0 + 6 - 9 * u }),              // crane down
    (u) => ({ dist: D0 * (0.9 + 0.14 * u), yaw: Y0 - 8 + 8 * u, pitch: P0 + 2 }),         // pull back, settling
  ];
  const mv = MOVES[FILM % MOVES.length];
  H.onStep((t) => { const c = mv(ease(t / LEN)); view.dist = c.dist; view.yaw = view.tyaw = c.yaw; view.pitch = view.tpitch = c.pitch; });
  H.onRestart(() => { const c = mv(0); view.dist = c.dist; view.yaw = view.tyaw = c.yaw; view.pitch = view.tpitch = c.pitch; });
}

// ---- 11. the book: open on arrival, fold flat and turn on navigation ----------------------------------------------
const arrived = (() => { try { return sessionStorage.getItem('jieqi-turn') === '1'; } catch { return false; } })();
try { sessionStorage.removeItem('jieqi-turn'); } catch { /* private mode */ }
const AUTO = arrived || navigator.webdriver || flags.TEST || Q.has('open') || FILM !== null;
if (AUTO) H.cue(FILM !== null ? 0.2 : 0.15, () => H.setOpen(true));
H.start();
window.__book = {
  term: TERM,
  open() { H.setOpen(true); },
  turn() {
    H.recordFlap({ size: 1, up: false, key: 9999, pan: 0, distance: 1 });
    H.setOpen(false);
    return new Promise((res) => setTimeout(() => { try { sessionStorage.setItem('jieqi-turn', '1'); } catch { /* ignore */ } res(); }, 900));
  },
};
document.dispatchEvent(new CustomEvent('book-ready', { detail: { term: TERM, auto: AUTO, film: FILM } }));
