// 折纸邮差 · game.js: ride a paper bicycle through a paper town and deliver five letters. The road and the houses
// fold up ahead of you; every delivered letter opens the next district. harness.js and lib/ are the papercraft kit
// (the harness takes the bicycle's speed / accel / turn through its walk options); every piece here is this game's own.
//
// PAPER SPEC
// BRIEF    a small cosy game: a postman on a bicycle, a town made of paper, calm, tactile; "simple to play, about the
//          look and the feel"; roads and houses fold up in front of the rider; a letter delivered = a new district
// SUBJECT  one town along one winding road; the twist: the town is a letter being unfolded - airmail stripes on the
//          gates, kraft envelopes, postal green; the reader looks first at the green bicycle and its red mail crate
// STOCK    cream cardstock, kraft backs, quiet fibre; the ground a watercolour sheet
// PALETTE  ground #e2dcc2 / wash #cfd3ae (pale sage); road #f1e8cf; postal green #2f7d5b (lead); kraft #c9a56a;
//          airmail red #cf4a3a and blue #3f6aa8 (accents); ink #33261e; shadow leak #7a5a2a (warm);
//          district tints: plaza terracotta #c8683e, cherry #eea3b1, canal teal #6fb0a8, bamboo #7ea24a, lantern #c8302c
// LIGHT    day: warm key from the left 55 deg off axis, 45 up; eases to a lantern dusk as letters are delivered
// LENS     fov 28, pitch 47, dist 60; the rider ~8 % of the frame, in the sharp band; blurred pieces at the bottom edge
// FORMAT   a live page, 16:9 authored; phones in either orientation (rotate: true), touch stick
// GROUND   a stone-slab road (the leading line), a canal with two built bridges, a pond, a paved post-office square
// LAYOUT   the road snakes right, back left, right again: five districts in a row along it, a striped gate between each
// MOTION   pieces rise in a ring ahead of the rider (ripple by distance) and fold back behind him; hinges only
// LIFE     petals in the cherry lane, leaves, butterflies, birds, chimney smoke, cats that wander, fireflies at dusk
// TYPES    crosses (trees, bamboo), box folds (houses, the post office), built bridges, drawn cards (props, people),
//          the rider: a 3D model of ~16 cards (profile bicycle, spinning wheels, pedalling legs, frontal body)
// SOUND    paper flaps as things rise, a felt piano under it, a chime per letter, a bicycle bell on Space
// BANNED   sky, horizon, table; grey shadows; stamped clones in a row; cards edge-on; anything glossy
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { bridge } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';
import { createHarness, MOODS } from './harness.js';

const Q = new URLSearchParams(location.search), D = P2.draw2;
const C = {
  ground: '#e2dcc2', washes: ['#cfd3ae', '#e6dfc6', '#d6d6b4', '#ebe4cc'], road: '#f1e8cf', slab: '#b3aa98', ink: '#33261e',
  green: '#2f7d5b', greenDark: '#215c43', kraft: '#c9a56a', red: '#cf4a3a', blue: '#3f6aa8', cream: '#f6efdc', gold: '#e6b84a',
  wall: '#f1e8d6', wood: '#7a4a32', stone: '#a9a495', water: '#7fb6ae', waterDeep: '#56958e',
  leaf: ['#6f9a4e', '#8ab25c', '#557f40'], bush: ['#7c9f52', '#96ae62', '#5f8a48'],
};
// the five districts, in road order: name, tint, roofs, trees, the letter's addressee and the shop sign
const DISTRICTS = [
  { key: 'plaza', name: '邮局广场', tint: '#d9c9a0', roofs: ['#c8683e', '#b8553a', '#d07a44'], door: '#2f7d5b', to: '面包店的老周', sign: '饼', signCol: '#c8863a' },
  { key: 'cherry', name: '樱花巷', tint: '#ecd3cf', roofs: ['#8a6a8a', '#a8708a', '#7a5a7e'], door: '#c8607a', to: '花店的阿婆', sign: '花', signCol: '#d9788e' },
  { key: 'canal', name: '运河市集', tint: '#cfe0d4', roofs: ['#4f6a78', '#3f7a80', '#5a6470'], door: '#3f6aa8', to: '茶摊的林叔', sign: '茶', signCol: '#3f8a78' },
  { key: 'bamboo', name: '竹林坡', tint: '#d3dcae', roofs: ['#b89a52', '#a8884a', '#c4a860'], door: '#6a8a3e', to: '竹编铺的小满', sign: '竹', signCol: '#6a8a3e' },
  { key: 'lantern', name: '灯笼街', tint: '#e8cdb4', roofs: ['#3f4a66', '#4a4460', '#35506a'], door: '#c8302c', to: '街尾的奶奶', sign: '灯', signCol: '#c8302c' },
];
const N = DISTRICTS.length;

// ---- the road: one line through the town; everything else is laid out from it ------------------------------------
const ROAD = P2.pathLine([[-40, 12], [-22, 15], [-4, 12], [14, 15], [32, 12], [41, 4], [40, -6], [30, -13], [14, -11], [-2, -14], [-18, -11], [-32, -14],
  [-41, -22], [-40, -31], [-30, -38], [-12, -36], [6, -39], [22, -36], [40, -39]], { step: 0.5 });
const RP = ROAD.pts, RS = [0]; for (let i = 1; i < RP.length; i++) RS.push(RS[i - 1] + Math.hypot(RP[i][0] - RP[i - 1][0], RP[i][1] - RP[i - 1][1]));
const RLEN = RS[RS.length - 1];
const roadAt = (s) => {   // -> { x, z, tx, tz } at arc length s
  s = Math.max(0, Math.min(RLEN - 1e-3, s)); let i = 1; while (RS[i] < s) i++;
  const u = (s - RS[i - 1]) / (RS[i] - RS[i - 1] || 1), [ax, az] = RP[i - 1], [bx, bz] = RP[i], l = Math.hypot(bx - ax, bz - az) || 1;
  return { x: ax + (bx - ax) * u, z: az + (bz - az) * u, tx: (bx - ax) / l, tz: (bz - az) / l };
};
const nearestS = (x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < RP.length; i++) { const d = (RP[i][0] - x) ** 2 + (RP[i][1] - z) ** 2; if (d < bd) { bd = d; b = i; } } return [RS[b], Math.sqrt(bd)]; };
// the canal: from the far edge down to a pond between the first two passes of the road; it crosses the road twice
const canalX = (z) => 4 + Math.sin(z * 0.12) * 2.5, CANAL_END = -7, CANAL_HALF = 2.5;
const POND = { x: canalX(CANAL_END), z: -1.5, rx: 6.5, rz: 4.2 };
const canalPts = []; for (let z = -80; z <= CANAL_END; z += 1) canalPts.push([canalX(z), z]);
const crossings = []; for (let i = 1; i < RP.length; i++) { const a = RP[i - 1], b = RP[i]; if (a[1] < CANAL_END - 2 && (a[0] - canalX(a[1])) * (b[0] - canalX(b[1])) <= 0) crossings.push(RS[i]); }
// district cuts along the road: plaza | cherry | canal market (the first bridge inside) | bamboo | (the second bridge) lantern
const sNear = (x, z) => nearestS(x, z)[0];
const CUTS = [sNear(-2, 12), sNear(40, -7), sNear(-19, -11), crossings[1] - 7, RLEN + 1];
const districtOfS = (s) => CUTS.findIndex((c) => s < c);
const GX0 = -90, GZ0 = -90, GW = 180, GH = 150, DGRID = new Int8Array(GW * GH);
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) DGRID[j * GW + i] = districtOfS(sNear(GX0 + i + 0.5, GZ0 + j + 0.5));
const districtAt = (x, z) => { const i = Math.floor(x - GX0), j = Math.floor(z - GZ0); return i < 0 || j < 0 || i >= GW || j >= GH ? N - 1 : DGRID[j * GW + i]; };
const inPond = (x, z, k = 1) => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;
const canalDist = (x, z) => (z > CANAL_END + 1 ? 1e9 : Math.abs(x - canalX(z)));

// ---- harness: a walking world; the camera follows the rider over the whole town --------------------------------------
const START = roadAt(5);
const EVENING = { key: '#ffb07c', ki: 3.0, dir: [-0.87, 0.42, 0.5], fill: '#7a70b4', fi: 1.25, sky: '#b4a6d8', skyG: '#5a4a78', si: 1.0, leak: '#5a3a7a', glow: 1.3, lamp: 6.5,
  post: { exposure: 1.0, tint: [1.02, 0.97, 1.0], saturation: 1.0, haze: '#c48aa0', hazeStart: 24, hazeEnd: 80, hazeAmount: 0.4, vignette: 0.13, vignetteColor: '#1a1430', shadowTint: '#241e50' } };
const KD = 60 / 66;
const H = createHarness({ ground: C.ground, view: { pitch: 47, dist: 60, target: [START.x - 9.3 * KD, 1.5, START.z - 9 * KD] }, play: true, autoOpen: false, rotate: true,
  walkArea: { x0: -50, x1: 48, z0: -47, z1: 21 }, subject: [START.x, START.z], walk: { step: 0.75, radius: 0.7, speed: 2.5, accel: 9, turn: 7 },
  light: { leak: '#7a5a2a' }, moods: { ...MOODS, evening: EVENING } });
const { walk, flags } = H;

// ---- the printed ground ----------------------------------------------------------------------------------------------------
let waterInside = () => false;
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, water, drifts }) => {
  washes(C.washes);
  // each district tints the page around its stretch of road: soft washes, no borders
  for (let s = 0; s < RLEN; s += 5) { const p = roadAt(s), d = DISTRICTS[districtOfS(s)]; for (let k = 0; k < 3; k++) { const x = X(p.x + (rnd() - 0.5) * 22), y = Z(p.z + (rnd() - 0.5) * 20), r = (7 + rnd() * 8) * ppu, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, P2.rgba(d.tint, 0.5)); gr.addColorStop(1, P2.rgba(d.tint, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  // the canal and its pond
  const inC = water(bandOf(canalPts, CANAL_HALF), { colors: [C.water, C.waterDeep], rim: '#efe6cc', rimPts: bandOf(canalPts, CANAL_HALF * 1.22), deepPts: bandOf(canalPts, CANAL_HALF * 0.5), flow: Math.PI / 2 });
  const pond = Array.from({ length: 44 }, (_, i) => { const a = i / 44 * Math.PI * 2, w = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2); return [POND.x + Math.cos(a) * POND.rx * w, POND.z + Math.sin(a) * POND.rz * w]; });
  const inP = water(pond, { colors: [C.water, C.waterDeep], rim: '#efe6cc' });
  waterInside = (x, z) => inC(x, z) || inP(x, z);
  for (let k = 0; k < 14; k++) { const a = rnd() * 6.283, r = 0.3 + rnd() * 0.55, x = POND.x + Math.cos(a) * POND.rx * r, z = POND.z + Math.sin(a) * POND.rz * r, rr = (0.4 + rnd() * 0.3) * ppu; g.fillStyle = rnd() < 0.5 ? '#5f9450' : '#78a860'; g.beginPath(); g.moveTo(X(x), Z(z)); g.arc(X(x), Z(z), rr, a, a + 5.8); g.closePath(); g.fill(); }
  // the post-office square: a paved round of slabs
  { const p = roadAt(4); torn(Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.283; return [p.x - 1 + Math.cos(a) * 9.5, p.z - 2 + Math.sin(a) * 6.5]; }), C.road);
    g.strokeStyle = P2.rgba(C.slab, 0.55); g.lineWidth = 0.08 * ppu; for (let r = 2; r < 9.5; r += 1.6) { g.beginPath(); g.ellipse(X(p.x - 1), Z(p.z - 2), r * ppu, r * 0.68 * ppu, 0, 0, 7); g.stroke(); } }
  // the road: a torn pale strip, a soft verge, then slabs laid across it
  torn(bandOf(RP, (u) => 2.25 + Math.sin(u * 70) * 0.12), C.road);
  for (let s = 0.6; s < RLEN; s += 1.12 + rnd() * 0.15) {
    const p = roadAt(s), a = Math.atan2(p.tz, p.tx), w = (0.62 + rnd() * 0.08) * ppu, d = (0.42 + rnd() * 0.08) * ppu;
    g.save(); g.translate(X(p.x), Z(p.z)); g.rotate(a + (rnd() - 0.5) * 0.08);
    for (const off of [-1.05, 0, 1.05]) { g.fillStyle = P2.shade(C.slab, (rnd() - 0.4) * 0.2); g.beginPath(); g.roundRect(-d, off * 1.25 * ppu - w * 0.95, 2 * d, w * 1.9, 0.1 * ppu); g.fill(); g.strokeStyle = P2.rgba(P2.shade(C.slab, -0.4), 0.4); g.lineWidth = 1.3; g.stroke(); }
    g.restore();
  }
  drifts((x, y) => {
    if (rnd() < 0.72) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#7c9052' : '#98a862', 0.75); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
    else { g.fillStyle = rnd() < 0.5 ? '#f6eeda' : rnd() < 0.5 ? '#eea3b1' : '#e6b84a'; for (let s = 0; s < 5; s++) { const t = s / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2.2, y + Math.sin(t) * 2.2, 1.6, 0, 7); g.fill(); } }
  });
});
walk.block((x, z) => waterInside(x, z));

// ---- the pieces ----------------------------------------------------------------------------------------------------------
let rnd = P2.rng(77);
const between = (a, b) => a + rnd() * (b - a), pick = (a) => a[Math.floor(rnd() * a.length)];
const piece = (draw, o) => P2.drawnPiece(draw, o);
const glowAlso = ([pts, paint], glow) => [pts, (P) => { paint(P); P.glow(glow); }];
const textAt = (g, ch, x, y, size, color) => { g.save(); g.translate(x, y); g.scale(size / 100, -size / 100); g.fillStyle = color; g.font = '900 100px "Songti SC","Noto Serif SC","WenQuanYi Zen Hei",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, 4); g.restore(); };
const mound = (w, h, lobes = 7, depth = 0.18) => P2.roughen(P2.shape.mound(rnd, { w, h, lobes, depth }), rnd);

function roundTree({ h = between(7, 9), leaf = C.leaf, blossom = null, fruit = null } = {}) {
  const w = h * between(0.74, 0.84), th = h * 0.3, ry = (h - th) / 2, rx = w / 2, cy = th + ry, ph = rnd() * 6.28;
  const lobes = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283 + ph; return [Math.cos(a) * rx * 0.44, cy + Math.sin(a) * ry * 0.4, rx * 0.54, ry * 0.58]; });
  const crown = (g) => { D.ell(g, 0, cy, rx * 0.8, ry * 0.82); for (const [x, y, a, b] of lobes) D.ell(g, x, y, a, b); };
  const trunk = [[-w * 0.075, 0], [w * 0.075, 0], [w * 0.04, th + ry * 0.5], [-w * 0.04, th + ry * 0.5]];
  const pts = P2.roughen(P2.fromDrawing((g) => { D.poly(g, trunk); crown(g); }, { w: w * 1.1, h: h * 1.06, name: 'tree' }), rnd), seed = Math.floor(rnd() * 1e6);
  return [pts, (P) => {
    const r = P2.rng(seed), inCrown = () => { const a = r() * 6.283, d = Math.sqrt(r()) * 0.82; return [Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]; };
    P.gradient(P2.shade(leaf[0], 0.08), P2.shade(leaf[0], -0.2), 0.4); P.felt(0.5);
    P.layer((g) => { D.poly(g, trunk.map(([x, y]) => [x, y === 0 ? -1 : y])); P2.fillLimb(g, 0, th * 0.9, -w * 0.08, th + ry * 0.4, -w * 0.2, th + ry * 0.7, w * 0.04, w * 0.02); P2.fillLimb(g, 0, th, w * 0.1, th + ry * 0.5, w * 0.22, th + ry * 0.8, w * 0.04, w * 0.02); }, C.wood, { lip: 0.8 });
    P.layer((g) => crown(g), leaf[0], { rim: 0.5 });
    P.layer((g) => { for (let i = 0; i < 20; i++) { const [x, y] = inCrown(); P2.fillLeaf(g, x, y, w / 6.5, Math.PI / 2 + (r() - 0.5) * 2.4, 0.32); } }, leaf[1], { depth: 0.8 });
    P.layer((g) => { for (let i = 0; i < 11; i++) { const [x, y] = inCrown(); P2.fillLeaf(g, x, y, w / 7.5, Math.PI / 2 + (r() - 0.5) * 2.6, 0.32); } }, leaf[2], { depth: 0.8 });
    if (blossom) P.layer((g) => { for (let i = 0; i < 24; i++) { const [x, y] = inCrown(); P2.motif.flower(g, x, y, w * 0.06, blossom[i % blossom.length], C.gold); } }, blossom[0], { depth: 0.7 });
    if (fruit) P.layer((g) => { for (let i = 0; i < 14; i++) { const [x, y] = inCrown(); g.beginPath(); g.arc(x, y, w * 0.05, 0, 7); g.fill(); } }, fruit, { depth: 0.8 });
    P.innerShade(P2.shade(leaf[0], -0.6), { alpha: 0.3, blurPx: 8 });
  }];
}
function willow({ h = between(8, 9.5) } = {}) {
  const w = h * 0.8, cy = h * 0.78, n = 8, lf = ['#8fae5c', '#b0c470'];
  const strands = Array.from({ length: n }, (_, i) => [-w * 0.42 + i * w * 0.84 / (n - 1), cy - h * (0.36 + 0.16 * Math.sin(i * 1.7 + 1)), w * 0.075]);
  const crown = (g) => { D.ell(g, 0, cy, w * 0.48, h * 0.2); D.ell(g, -w * 0.18, cy + h * 0.06, w * 0.28, h * 0.15); D.ell(g, w * 0.2, cy + h * 0.05, w * 0.27, h * 0.14); };
  const hang = (g) => { for (const [x, y0, sw] of strands) D.rect(g, x - sw / 2, y0, sw, cy - y0, sw / 2); };
  const trunk = [[-w * 0.07, 0], [w * 0.07, 0], [w * 0.035, cy], [-w * 0.035, cy]];
  const pts = P2.roughen(P2.fromDrawing((g) => { D.poly(g, trunk); crown(g); hang(g); }, { w: w * 1.1, h: h * 1.05, name: 'willow' }), rnd, { amp: 0.04 }), seed = Math.floor(rnd() * 1e6);
  return [pts, (P) => {
    const r = P2.rng(seed);
    P.gradient(lf[1], P2.shade(lf[0], -0.1), 0.2); P.felt(0.5);
    P.layer((g) => D.poly(g, trunk.map(([x, y]) => [x, y === 0 ? -1 : y])), C.wood, { lip: 0.8 });
    P.layer((g) => crown(g), lf[0], { rim: 0.5 }); P.layer((g) => hang(g), lf[1], { depth: 0.7 });
    P.layer((g) => { for (const [x, y0] of strands) for (let y = y0 + 0.3; y < cy + h * 0.1; y += 0.42) { P2.fillLeaf(g, x, y, 0.42, -Math.PI / 2 - 0.6 + r() * 0.2, 0.32); P2.fillLeaf(g, x, y + 0.2, 0.42, -Math.PI / 2 + 0.6 - r() * 0.2, 0.32); } }, '#c9d47e', { depth: 0.6 });
    P.innerShade(P2.shade(lf[0], -0.6), { alpha: 0.28, blurPx: 8 });
  }];
}
function bamboo({ h = between(8, 10) } = {}) {
  const w = h * 0.45, canes = [-0.3, -0.1, 0.12, 0.3].map((u) => [u * w, h * (0.95 - Math.abs(u) * 0.4)]);
  const sprays = canes.flatMap(([x, ch]) => [[x, ch * 0.95, 1], [x, ch * 0.72, -1], [x, ch * 0.5, 1]]);
  const draw = (g) => { for (const [x, ch] of canes) D.rect(g, x - w * 0.04, 0, w * 0.08, ch); for (const [x, y, s] of sprays) D.ell(g, x + s * w * 0.12, y, w * 0.2, h * 0.07, s * 0.4); };
  return [P2.fromDrawing(draw, { w: w * 1.3, h: h * 1.05, name: 'bamboo' }), (P) => {
    const r = P2.rng(7);
    P.fill('#5f8f48'); P.felt(0.4);
    P.layer((g) => { for (const [x, ch] of canes) D.rect(g, x - w * 0.04, -1, w * 0.08, ch + 1); }, '#9aae5a', { lip: 0.8 });
    P.draw((g) => { g.fillStyle = P2.shade('#9aae5a', -0.35); for (const [x, ch] of canes) for (let y = h * 0.12; y < ch; y += h * 0.13) g.fillRect(x - w * 0.045, y, w * 0.09, h * 0.012); });
    P.layer((g) => { for (const [x, y, s] of sprays) for (let k = 0; k < 5; k++) P2.fillLeaf(g, x, y, w * 0.26, (s > 0 ? 0.3 : Math.PI - 0.3) + (k - 2) * 0.28 + (r() - 0.5) * 0.1, 0.22); }, '#7aa556', { depth: 0.6 });
    P.innerShade('#1e2a10', { alpha: 0.25, blurPx: 6 });
  }];
}
function bush({ w = between(3.6, 5), col = pick(C.bush), flowers = null } = {}) {
  const h = w * 0.55, seed = Math.floor(rnd() * 1e6);
  return [mound(w, h, 8, 0.16), (P) => {
    const r = P2.rng(seed), { box } = P, at = () => [box.x0 + box.w * (0.12 + r() * 0.76), box.h * (0.1 + r() * 0.65)];
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.2), 0.4); P.felt(0.5);
    P.layer((g) => { for (let i = 0; i < 16; i++) { const [x, y] = at(); P2.fillLeaf(g, x, y, w / 6, Math.PI / 2 + (r() - 0.5) * 2.2, 0.34); } }, P2.shade(col, 0.18), { depth: 0.7 });
    P.layer((g) => { for (let i = 0; i < 9; i++) { const [x, y] = at(); P2.fillLeaf(g, x, y, w / 7, Math.PI / 2 + (r() - 0.5) * 2.2, 0.34); } }, P2.shade(col, -0.18), { depth: 0.7 });
    if (flowers) P.layer((g) => { for (let i = 0; i < 7; i++) { const [x, y] = at(); P2.motif.flower(g, x, y, w * 0.065, flowers[i % flowers.length], '#f6e6a8'); } }, flowers[0], { depth: 0.6 });
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 });
  }];
}
function rock({ w = between(2.6, 3.8) } = {}) {
  return [mound(w, w * 0.55, 4, 0.12), (P) => {
    const { box } = P, c = C.stone;
    P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.15), 0.5); P.felt(0.6);
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0 - 1); g.lineTo(box.x1 + 1, box.y0 - 1); g.lineTo(box.x0 + box.w * 0.7, box.y1); g.closePath(); g.fill(); }, P2.shade(c, -0.18), { lip: 0.6 });
    P.marks('tick', { color: P2.shade(c, -0.45), alpha: 0.35, size: 0.06, angle: 0.8 }); P.marks('dab', { color: '#7e9a50', alpha: 0.45, size: 0.07, density: 0.35 });
    P.innerShade(P2.shade(c, -0.6), { alpha: 0.35, blurPx: 8 });
  }];
}
function tuft({ w = between(2.2, 3.2), col = pick(C.bush) } = {}) {
  return [P2.shape.mound(rnd, { w, h: w * 0.7, lobes: 7, depth: 0.42 }), (P) => { P.gradient(P2.shade(col, 0.15), P2.shade(col, -0.15), 0); P.felt(0.4); P.marks('hatch', { color: P2.shade(col, -0.35), alpha: 0.4, size: 0.05, angle: 1.4 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 6 }); }];
}
// street furniture and people (drawn pieces: every fill its own cut layer)
const lampPost = (h = 3.8) => glowAlso(piece((g, ink) => {
  g.fillStyle = ink('#3a3a40'); D.rect(g, -0.04 * h, 0, 0.08 * h, 0.82 * h); D.rect(g, -0.1 * h, 0, 0.2 * h, 0.05 * h, 0.01 * h); D.poly(g, [[-0.15 * h, 0.95 * h], [0.15 * h, 0.95 * h], [0, 1.02 * h]]);
  g.fillStyle = ink('#ffe0a0'); D.rect(g, -0.1 * h, 0.8 * h, 0.2 * h, 0.16 * h, 0.02 * h);
  g.fillStyle = ink('#3a3a40', 'print'); D.rect(g, -0.01 * h, 0.8 * h, 0.02 * h, 0.16 * h); D.rect(g, -0.1 * h, 0.8 * h, 0.2 * h, 0.015 * h);
}, { w: 0.5 * h, h: 1.08 * h, name: 'lamp' }), (gc) => gc.fillRect(-0.09 * 3.8, 0.81 * 3.8, 0.18 * 3.8, 0.14 * 3.8));
const lanternPost = (h = 3.8) => glowAlso(piece((g, ink) => {
  g.fillStyle = ink('#5a3a28'); D.rect(g, -0.04 * h, 0, 0.08 * h, 0.95 * h); D.rect(g, -0.04 * h, 0.9 * h, 0.36 * h, 0.05 * h);
  g.fillStyle = ink('#3a2418'); D.rect(g, 0.245 * h, 0.8 * h, 0.03 * h, 0.12 * h);
  g.fillStyle = ink('#c8302c'); D.ell(g, 0.26 * h, 0.72 * h, 0.12 * h, 0.13 * h);
  g.fillStyle = ink('#e8b040'); D.rect(g, 0.2 * h, 0.83 * h, 0.12 * h, 0.04 * h); D.rect(g, 0.2 * h, 0.57 * h, 0.12 * h, 0.04 * h);
  g.fillStyle = ink('#a8241e', 'print'); for (const u of [-0.06, 0, 0.06]) D.rect(g, 0.26 * h + u * h - 0.005 * h, 0.61 * h, 0.01 * h, 0.22 * h);
}, { w: 0.85 * h, h: 1.0 * h, name: 'lantern post' }), (gc) => D.ell(gc, 0.26 * 3.8, 0.72 * 3.8, 0.09 * 3.8, 0.1 * 3.8));
const fence = (w = 5) => piece((g, ink) => {
  g.fillStyle = ink('#b8875a'); D.rect(g, -w / 2, 0.55, w, 0.16); D.rect(g, -w / 2, 1.1, w, 0.16);
  g.fillStyle = ink('#c99a68'); for (let k = 0; k < 7; k++) { const x = -w / 2 + 0.15 + k * (w - 0.6) / 6; D.poly(g, [[x, 0], [x + 0.3, 0], [x + 0.3, 1.5], [x + 0.15, 1.72], [x, 1.5]]); }
}, { w: w + 0.2, h: 1.8, name: 'fence' });
const bench = () => piece((g, ink) => {
  g.fillStyle = ink('#5a4030'); D.rect(g, -1.3, 0, 0.16, 1.5); D.rect(g, 1.14, 0, 0.16, 1.5);
  g.fillStyle = ink(C.green); D.rect(g, -1.5, 0.7, 3.0, 0.22, 0.05); D.rect(g, -1.5, 1.15, 3.0, 0.3, 0.05);
}, { w: 3.2, h: 1.6, name: 'bench' });
const mailbox = (h = 2.3) => piece((g, ink) => {   // the green pillar box (邮筒)
  g.fillStyle = ink(C.greenDark); D.rect(g, -0.3 * h, 0, 0.6 * h, 0.1 * h, 0.02 * h);
  g.fillStyle = ink(C.green); D.rect(g, -0.24 * h, 0.08 * h, 0.48 * h, 0.72 * h, 0.03 * h);
  g.fillStyle = ink(C.greenDark); D.ell(g, 0, 0.8 * h, 0.29 * h, 0.12 * h); D.rect(g, -0.29 * h, 0.76 * h, 0.58 * h, 0.06 * h);
  g.fillStyle = ink('#1a2a22'); D.rect(g, -0.16 * h, 0.62 * h, 0.32 * h, 0.05 * h, 0.01 * h);
  g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.24 * h, 0.5 * h, 0.48 * h, 0.03 * h); D.rect(g, -0.24 * h, 0.2 * h, 0.48 * h, 0.03 * h);
  textAt(g, '邮', 0, 0.36 * h, 0.22 * h, ink(C.gold, 'print'));
}, { w: 0.7 * h, h: 0.98 * h, name: 'mailbox' });
const mailFlag = (h = 2.6) => piece((g, ink) => { g.fillStyle = ink('#5a4030'); D.rect(g, -0.03 * h, 0, 0.06 * h, h); g.fillStyle = ink(C.red); D.poly(g, [[0.02 * h, 0.98 * h], [0.5 * h, 0.86 * h], [0.02 * h, 0.72 * h]]); g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0.16 * h, 0.86 * h, 0.05 * h, 0.05 * h); }, { w: 1.1 * h, h: 1.04 * h, name: 'mail flag' });
const crates = (h = 1.4) => piece((g, ink) => {
  for (const [x, y, s] of [[-0.4, 0, 1], [0.4, 0, 0.9], [0, 0.66, 0.8]]) { g.fillStyle = ink(C.kraft); D.rect(g, (x - 0.42 * s) * h, y * h, 0.84 * s * h, 0.7 * s * h, 0.03 * h); g.fillStyle = ink(P2.shade(C.kraft, -0.3), 'print'); D.rect(g, (x - 0.42 * s) * h, (y + 0.32 * s) * h, 0.84 * s * h, 0.04 * h); g.fillStyle = ink(x ? C.red : C.blue, 'print'); D.rect(g, (x - 0.2 * s) * h, (y + 0.42 * s) * h, 0.4 * s * h, 0.14 * s * h); }
}, { w: 2.0 * h, h: 1.4 * h, name: 'crates' });
const stall = (aw = C.red) => piece((g, ink) => {   // a market stall: a striped awning on two poles, a table of goods
  g.fillStyle = ink('#6a4630'); D.rect(g, -1.7, 0, 0.14, 2.9); D.rect(g, 1.56, 0, 0.14, 2.9);
  g.fillStyle = ink('#a8784a'); D.rect(g, -1.8, 0.9, 3.6, 0.3, 0.04); g.fillStyle = ink('#8a5e3a'); D.rect(g, -1.6, 0, 3.2, 0.92);
  g.fillStyle = ink(C.cream); D.poly(g, [[-2.0, 2.5], [2.0, 2.5], [1.75, 3.3], [-1.75, 3.3]]);
  g.fillStyle = ink(aw); for (let k = 0; k < 5; k++) { const x0 = -2.0 + k * 0.8 + 0.2, t0 = -1.75 + k * 0.7 + 0.175; D.poly(g, [[x0, 2.5], [x0 + 0.4, 2.5], [t0 + 0.35, 3.3], [t0, 3.3]]); }
  g.fillStyle = ink(C.cream); for (let k = 0; k < 8; k++) D.ell(g, -1.75 + k * 0.5, 2.5, 0.25, 0.14);
  for (const [x, c] of [[-1.1, '#e88a3a'], [-0.4, '#d9584a'], [0.35, '#8ab25c'], [1.05, '#e6c04a']]) { g.fillStyle = ink(c); D.ell(g, x, 1.32, 0.3, 0.2); D.ell(g, x + 0.12, 1.5, 0.16, 0.13); }
  g.fillStyle = ink('#5a3e28', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -1.6, 0.15 + k * 0.2, 3.2, 0.03);
}, { w: 4.3, h: 3.5, name: 'stall' });
const boat = (h = 1.6) => piece((g, ink) => {
  g.fillStyle = ink('#3a3e4a'); D.ell(g, 0, 0.62 * h, 0.55 * h, 0.3 * h);
  g.fillStyle = ink('#8a5a34'); D.poly(g, [[-1.0 * h, 0.42 * h], [1.0 * h, 0.42 * h], [0.75 * h, 0], [-0.75 * h, 0]]);
  g.fillStyle = ink('#6a4024', 'print'); D.rect(g, -0.9 * h, 0.3 * h, 1.8 * h, 0.04 * h);
}, { w: 2.2 * h, h: 1.0 * h, name: 'boat' });
const pots = (h = 1.3, col = '#e0607a') => piece((g, ink) => {
  g.fillStyle = ink('#8a6a4a'); D.rect(g, -0.85 * h, 0, 1.7 * h, 0.08 * h, 0.02 * h);
  for (const [x, s] of [[-0.6, 0.85], [0.55, 0.9], [0, 1.05]]) { g.fillStyle = ink('#b86a44'); D.poly(g, [[(x - 0.24 * s) * h, 0.42 * s * h], [(x + 0.24 * s) * h, 0.42 * s * h], [(x + 0.17 * s) * h, 0], [(x - 0.17 * s) * h, 0]]); g.fillStyle = ink('#5f8a48'); D.ell(g, x * h, 0.6 * s * h, 0.3 * s * h, 0.2 * s * h); g.fillStyle = ink(col); for (const [u, v] of [[-0.14, 0.7], [0.12, 0.74], [0, 0.82]]) D.ell(g, (x + u * s) * h, v * s * h, 0.09 * s * h, 0.08 * s * h); }
}, { w: 1.9 * h, h: 1.0 * h, name: 'pots' });
const cat = (h = 1.2, coat = '#d98a3e') => piece((g, ink) => {
  g.fillStyle = ink(coat); D.ell(g, 0, 0.35 * h, 0.42 * h, 0.3 * h); D.ell(g, 0.36 * h, 0.66 * h, 0.2 * h, 0.18 * h); D.poly(g, [[0.2 * h, 0.76 * h], [0.24 * h, 0.98 * h], [0.34 * h, 0.82 * h]]); D.poly(g, [[0.4 * h, 0.82 * h], [0.5 * h, 0.98 * h], [0.54 * h, 0.76 * h]]);
  D.poly(g, [[-0.36 * h, 0.4 * h], [-0.6 * h, 0.8 * h], [-0.52 * h, 0.84 * h], [-0.28 * h, 0.5 * h]]); D.rect(g, -0.22 * h, 0, 0.1 * h, 0.2 * h); D.rect(g, 0.14 * h, 0, 0.1 * h, 0.2 * h);
  g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0.08 * h, 0.26 * h, 0.2 * h, 0.12 * h); g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.3 * h, 0.68 * h, 0.02 * h, 0.03 * h); D.ell(g, 0.43 * h, 0.68 * h, 0.02 * h, 0.03 * h);
}, { w: 1.4 * h, h: 1.05 * h, name: 'cat' });
const villager = (o = {}) => piece((g, ink) => {
  const { coat = '#3f6a8a', trousers = '#2f3a4a', hat = null, wave = false, hold = null } = o;
  g.fillStyle = ink(trousers); D.rect(g, -0.22, 0, 0.18, 0.9, 0.05); D.rect(g, 0.04, 0, 0.18, 0.9, 0.05);
  g.fillStyle = ink('#3a2418'); D.rect(g, -0.25, 0, 0.23, 0.12, 0.04); D.rect(g, 0.02, 0, 0.23, 0.12, 0.04);
  g.fillStyle = ink(coat); D.rect(g, -0.36, 0.8, 0.72, 0.95, 0.16); D.rect(g, -0.52, 0.95, 0.18, 0.7, 0.08);
  if (wave) D.poly(g, [[0.3, 1.5], [0.42, 1.62], [0.78, 2.3], [0.62, 2.36]]); else D.rect(g, 0.34, 0.95, 0.18, 0.7, 0.08);
  g.fillStyle = ink(P2.shade(coat, -0.3), 'print'); D.rect(g, -0.02, 0.85, 0.04, 0.85);
  g.fillStyle = ink('#f0d6b4'); D.ell(g, 0, 2.02, 0.27, 0.29); D.ell(g, -0.44, 0.95, 0.09, 0.08); if (wave) D.ell(g, 0.72, 2.36, 0.1, 0.1); else D.ell(g, 0.44, 0.95, 0.09, 0.08);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.1, 2.02, 0.03, 0.04); D.ell(g, 0.1, 2.02, 0.03, 0.04); D.rect(g, -0.07, 1.88, 0.14, 0.025);
  g.fillStyle = ink('#d98a70', 'print'); D.ell(g, -0.16, 1.93, 0.05, 0.03); D.ell(g, 0.16, 1.93, 0.05, 0.03);
  if (hat === 'straw') { g.fillStyle = ink('#e2c070'); D.poly(g, [[-0.62, 2.2], [0.62, 2.2], [0, 2.62]]); }
  else if (hat === 'bun') { g.fillStyle = ink('#8a8a90'); D.ell(g, 0, 2.2, 0.28, 0.15); D.ell(g, 0, 2.4, 0.13, 0.11); }
  else { g.fillStyle = ink('#2a2028'); D.ell(g, 0, 2.17, 0.27, 0.16); }
  if (hold === 'basket') { g.fillStyle = ink('#b88a4a'); D.rect(g, -0.85, 0.55, 0.5, 0.36, 0.08); g.fillStyle = ink('#e88a3a'); for (let k = 0; k < 3; k++) D.ell(g, -0.75 + k * 0.15, 0.93, 0.08, 0.07); }
}, { w: 2.0, h: 2.75, name: 'villager' });
const gate = (w = 6.4) => piece((g, ink) => {   // the district gate: a boom in airmail stripes
  g.fillStyle = ink('#5a4030'); D.rect(g, -w / 2, 0, 0.3, 2.3); D.rect(g, w / 2 - 0.3, 0, 0.3, 2.3);
  g.fillStyle = ink(C.cream); D.rect(g, -w / 2 - 0.2, 1.25, w + 0.4, 0.7, 0.08);
  g.fillStyle = ink(C.red, 'print'); for (let k = 0; k < 8; k += 2) D.poly(g, [[-w / 2 + k * w / 8, 1.3], [-w / 2 + (k + 0.7) * w / 8, 1.3], [-w / 2 + (k + 1.2) * w / 8, 1.9], [-w / 2 + (k + 0.5) * w / 8, 1.9]]);
  g.fillStyle = ink(C.blue, 'print'); for (let k = 1; k < 8; k += 2) D.poly(g, [[-w / 2 + k * w / 8, 1.3], [-w / 2 + (k + 0.7) * w / 8, 1.3], [-w / 2 + (k + 1.2) * w / 8, 1.9], [-w / 2 + (k + 0.5) * w / 8, 1.9]]);
  g.fillStyle = ink(C.kraft); D.rect(g, -0.75, 2.0, 1.5, 1.0, 0.06); D.rect(g, -0.06, 1.9, 0.12, 0.2);
  g.fillStyle = ink(C.cream, 'print'); D.poly(g, [[-0.6, 2.85], [0.6, 2.85], [0, 2.4]]); g.fillStyle = ink(C.red, 'print'); D.ell(g, 0, 2.3, 0.14, 0.14);
}, { w: w + 0.6, h: 3.1, name: 'gate' });
const envelope = (w = 1.7) => piece((g, ink) => {
  g.fillStyle = ink(C.cream); D.rect(g, -w / 2, 0, w, w * 0.66, 0.04);
  g.fillStyle = ink(C.red, 'print'); for (let k = 0; k < 6; k += 2) D.rect(g, -w / 2 + k * w / 6, 0, w / 12, w * 0.07); g.fillStyle = ink(C.blue, 'print'); for (let k = 1; k < 6; k += 2) D.rect(g, -w / 2 + k * w / 6, 0, w / 12, w * 0.07);
  g.fillStyle = ink('#eadfc4'); D.poly(g, [[-w / 2, w * 0.66], [w / 2, w * 0.66], [0, w * 0.28]]);
  g.fillStyle = ink(C.red); D.ell(g, 0, w * 0.32, w * 0.09, w * 0.09);
}, { w: w * 1.1, h: w * 0.72, name: 'envelope' });

// ---- houses: whitewashed box folds, each district its own roofs and doors; a shop sign over a recipient's door -------
const LIFE = { chimneys: [], flowers: [], cats: [], floaters: [] };
let lampN = 0;
function paintFront(w, wallH, o) {
  return (P) => {
    const { box } = P, dw = w * 0.24, dh = wallH * (o.post || o.sign ? 0.48 : 0.56), ww = w * 0.17, wh = wallH * 0.26, wy = wallH * (o.post ? 0.3 : 0.42);
    P.gradient(P2.shade(o.wall, 0.05), P2.shade(o.wall, -0.08), 0.4); P.felt(0.8);
    P.marks('dab', { color: P2.shade(o.wall, -0.18), alpha: 0.25, size: 0.06, density: 0.25 });
    P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, wallH * 0.14 + 1), P2.shade(C.stone, -0.05), { lip: 0.8, depth: 0.8 });
    P.marks('brick', { color: P2.shade(C.stone, -0.45), alpha: 0.4, size: 0.06, region: { x0: box.x0, x1: box.x1, y0: box.y0, y1: wallH * 0.14 } });
    P.layer((g) => g.fillRect(-dw / 2 - dw * 0.12, -1, dw * 1.24, dh + dw * 0.12 + 1), P2.shade(C.wood, -0.2), { rim: 0.6, lip: 0.6 });
    P.layer((g) => { g.fillRect(-dw / 2, -1, dw / 2 - dw * 0.02, dh + 1); g.fillRect(dw * 0.02, -1, dw / 2 - dw * 0.02, dh + 1); }, o.door, { lip: 0.7, depth: 0.7 });
    P.draw((g) => { g.fillStyle = C.gold; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * dw * 0.1, dh * 0.5, dw * 0.04, 0, 7); g.fill(); } });
    for (const s of [-1, 1]) {
      const x = s * w * 0.3;
      P.layer((g) => g.fillRect(x - ww / 2 - ww * 0.12, wy - ww * 0.12, ww * 1.24, wh + ww * 0.24), P2.shade(C.wood, -0.15), { lip: 0.7, depth: 0.7 });
      P.draw((g) => { g.fillStyle = '#f2dfa8'; g.fillRect(x - ww / 2, wy, ww, wh); g.fillStyle = P2.shade(C.wood, -0.1); for (let k = 1; k < 3; k++) { g.fillRect(x - ww / 2 + ww * k / 3 - ww * 0.025, wy, ww * 0.05, wh); g.fillRect(x - ww / 2, wy + wh * k / 3 - ww * 0.025, ww, ww * 0.05); } });
      P.glow((gc) => gc.fillRect(x - ww / 2, wy, ww, wh));
      if (o.boxes) P.layer((g) => { g.fillStyle = P2.shade(o.door, -0.1); g.fillRect(x - ww * 0.62, wy - ww * 0.34, ww * 1.24, ww * 0.2); g.fillStyle = o.boxes; for (let k = 0; k < 3; k++) P2.motif.flower(g, x - ww * 0.35 + k * ww * 0.35, wy - ww * 0.1, ww * 0.16, o.boxes, C.gold); }, o.door, { depth: 0.6 });
    }
    if (o.sign) {   // a round shop sign over the door
      const sy = dh + (wallH - dh) * 0.55, sr = Math.min(w * 0.11, (wallH - dh) * 0.4);
      P.layer((g) => D.ell(g, 0, sy, sr * 1.18, sr * 1.18), o.signCol, { lip: 0.8, depth: 0.8 }); P.layer((g) => D.ell(g, 0, sy, sr, sr), C.cream, { lip: 0.6, depth: 0.5 });
      P.draw((g) => textAt(g, o.sign, 0, sy, sr * 1.5, o.signCol));
    }
    if (o.post) {   // the post office: a green band with 邮局, a letter slot
      P.layer((g) => g.fillRect(-w * 0.2, dh + dw * 0.2, w * 0.4, wallH * 0.2), C.green, { lip: 0.8, depth: 0.8, rim: 0.6 });
      P.draw((g) => { textAt(g, '邮', -w * 0.085, dh + dw * 0.2 + wallH * 0.1, wallH * 0.15, C.gold); textAt(g, '局', w * 0.085, dh + dw * 0.2 + wallH * 0.1, wallH * 0.15, C.gold); });
    }
    if (o.lanterns) { const ly = wallH * 0.84; P.layer((g) => { for (const s of [-1, 1]) D.ell(g, s * dw * 0.95, ly, w * 0.055, w * 0.065); }, '#c8302c', { lip: 0.8, depth: 0.7 }); P.glow((gc) => { for (const s of [-1, 1]) D.ell(gc, s * dw * 0.95, ly, w * 0.04, w * 0.05); }); }
    P.innerShade(P2.shade(o.wall, -0.6), { alpha: 0.28, blurPx: 10 });
  };
}
const paintGable = (o) => (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2, cy = box.h * 0.55, rr = box.w * 0.1;
  P.gradient(P2.shade(o.wall, 0.03), P2.shade(o.wall, -0.12), 0.5); P.felt(0.8);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1), P2.shade(C.stone, -0.05), { lip: 0.8, depth: 0.8 });
  P.layer((g) => D.ell(g, cx, cy, rr * 1.2, rr * 1.2), P2.shade(C.wood, -0.15), { lip: 0.6, depth: 0.6 });
  P.draw((g) => { g.fillStyle = '#f2dfa8'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); }); P.glow((gc) => { gc.beginPath(); gc.arc(cx, cy, rr, 0, 7); gc.fill(); });
  P.innerShade(P2.shade(o.wall, -0.6), { alpha: 0.3, blurPx: 10 });
};
const paintRoof = (c) => (P) => { const { box } = P; P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.12), 0); P.felt(0.6); P2.scallopTiles(P, box, { color: c, rows: 6 }); P.layer((g) => g.fillRect(box.x0 - 1, box.y1 - box.h * 0.09, box.w + 2, box.h * 0.09 + 1), P2.shade(c, -0.35), { rim: 0.8 }); P.innerShade(P2.shade(c, -0.6), { alpha: 0.25, blurPx: 8 }); };
function house(x, z, yaw, d, { w = between(4.6, 5.6), wallH = between(3.3, 3.8), sign = false, post = false } = {}) {
  const dist = DISTRICTS[d], roofH = wallH * 0.66, depth = w * 0.76, seed = Math.floor(rnd() * 1e5), roof = post ? C.green : pick(dist.roofs);
  const o = { wall: post ? '#f4ecd8' : P2.shade(C.wall, (rnd() - 0.5) * 0.06), door: post ? C.red : dist.door, sign: sign ? dist.sign : null, signCol: dist.signCol, post,
    boxes: !post && rnd() < 0.5 ? pick(['#e0607a', '#f2c23a', '#f4a6b8']) : null, lanterns: d === 4 };
  const node = boxFold({ w, d: depth, wallH, roofH, overhang: 0.35, paper: H.paper, seed, print: { pxPerUnit: 40, effects: 1 }, paints: { front: paintFront(w, wallH, o), gable: paintGable(o), roof: paintRoof(roof) } });
  const cw = w * 0.12, chH = roofH * 0.6;
  const ch = makeCard(P2.shape.rect(cw, chH), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 11, folds: ['bottom'], pxPerUnit: 32, paint: (P) => { P.gradient('#8e8a8e', '#6e6a72', 0.5); P.marks('brick', { color: '#3a3440', alpha: 0.5, size: 0.12 }); P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y1 - P.box.h * 0.16, P.box.w + 2, P.box.h * 0.16 + 1), '#4c4852', { lip: 0.8 }); } });
  ch.position.set(-w * 0.26, -roofH * 0.2, 0); node.userData.ridge.add(ch);
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: Math.max(w, depth) * 0.52 });
  H.glowing(h.group); if (d === 4 && lampN < 9 && lampN++ >= 0) H.lamp(x + Math.sin(yaw) * 3, 2.0, z + Math.cos(yaw) * 3, 0.8, 9);   // a few real lamp pools, all in the lantern street
  LIFE.chimneys.push({ object: ch, offset: [0, chH * 1.02, 0] });
  return { h, w, depth };
}

// ---- print once, stamp many: a few seeded variants of every repeating kind -------------------------------------------
const POOL = {};
const kind = (name, make, n, { cross = false, sway = 0, solid = 0 } = {}) => { POOL[name] = { cross, sway, solid, v: Array.from({ length: n }, () => { const [pts, paint] = make(); return { pts, mat: H.printed(pts, paint, { cross }) }; }) }; };
kind('plane', () => roundTree(), 5, { cross: true, sway: 0.7, solid: 0.7 });
kind('cherry', () => roundTree({ h: between(6.5, 8), leaf: ['#eea3b1', '#f6c9cf', '#d9788e'], blossom: ['#fbe3e4', '#f4a6b8', '#fff4f0'] }), 5, { cross: true, sway: 0.7, solid: 0.7 });
kind('willow', () => willow(), 3, { cross: true, sway: 0.7, solid: 0.7 });
kind('bamboo', () => bamboo(), 4, { cross: true, sway: 0.6, solid: 0.6 });
kind('ginkgo', () => roundTree({ leaf: ['#e6b43c', '#f0cc56', '#d0942a'] }), 4, { cross: true, sway: 0.7, solid: 0.7 });
kind('orange', () => roundTree({ h: between(6, 7.5), fruit: '#ec7a2a' }), 3, { cross: true, sway: 0.6, solid: 0.7 });
kind('bush', () => bush(), 6, { sway: 0.6 });
kind('roses', () => bush({ flowers: ['#e0607a', '#f4a6b8'] }), 4, { sway: 0.6 });
kind('yellows', () => bush({ flowers: ['#f2c23a', '#f6e08a'] }), 3, { sway: 0.6 });
kind('rock', () => rock(), 5);
kind('tuft', () => tuft(), 5, { sway: 0.6 });
kind('lamp', () => lampPost(), 1, { solid: 0.3 });
kind('lantern', () => lanternPost(), 1, { solid: 0.3 });
kind('fence', () => fence(between(4.4, 5.4)), 2);
kind('bench', () => bench(), 1);
kind('crates', () => crates(), 2, { solid: 0.8 });
kind('stallR', () => stall(C.red), 1, { solid: 1.6 }); kind('stallB', () => stall(C.blue), 1, { solid: 1.6 }); kind('stallY', () => stall('#e6a83a'), 1, { solid: 1.6 });
kind('pots', () => pots(1.3, pick(['#e0607a', '#f2c23a', '#f4a6b8', '#c8402e'])), 4);
kind('cat', () => cat(1.2, pick(['#d98a3e', '#8f8172', '#f0e6d6', '#3a3a40'])), 4);
kind('person', () => villager({ coat: pick(['#3f6a8a', '#8a4a5a', '#5a7a4a', '#c88a4a', '#6a5a8a', '#b85a4a']), hat: pick([null, 'straw', 'bun']), hold: pick([null, 'basket']) }), 7);
kind('mailbox', () => mailbox(), 1, { solid: 0.5 });
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
function put(name, x, z, o = {}) {
  const K = POOL[name], v = K.v[Math.floor(rnd() * K.v.length)];
  const h = H.popup(v.pts, null, { materials: v.mat, x, z, cross: K.cross, sway: K.sway, solid: o.solid ?? K.solid, yaw: K.cross ? null : (o.yaw ?? (rnd() - 0.5) * 0.5), scale: o.scale ?? 0.9 + rnd() * 0.25 });
  if (name === 'lamp' || name === 'lantern') { H.glowing(h.group); if (name === 'lantern' && lampN < 9 && lampN++ >= 0) H.lamp(x, 3.2, z + 0.3, 0.8, 9); }
  if (name === 'cat') LIFE.cats.push(h);
  if (name === 'roses' || name === 'yellows' || name === 'pots') LIFE.flowers.push([x, z]);
  return h;
}
const free = (x, z, m = 0) => ROAD.dist(x, z) > 3.3 + m && canalDist(x, z) > CANAL_HALF + 1.6 + m && !inPond(x, z, 1.25 + m * 0.1) && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const inFrontOfRoad = (x, z) => { for (let i = 0; i < RP.length; i += 3) { const dz = z - RP[i][1]; if (dz > 2 && dz < 12 && Math.abs(x - RP[i][0]) < 3.5) return true; } return false; };
const camYaw = (want) => Math.max(-0.6, Math.min(0.6, want));   // nothing turns edge-on to the lens

// ---- the rider: a paper postman on a paper bicycle, a 3D model that reads from every side -----------------------------
// Faces +z. The bicycle is a profile construction (frame, two spinning wheels, pedalling legs either side); the rider
// adds frontal cards (chest, face, cap, a basket of letters in front, the red mail crate behind), each a layer clear of
// the profile cards, so nothing cuts through anything, standing or pedalling.
function riderModel() {
  const g = new H.THREE.Group(), body = new H.THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, name = '', back = 'mirror' } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [] });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const R = 0.62, AX = 1.05;   // wheel radius, half wheelbase
  // wheels: discs printed with a tyre, spokes and a hub; each on its own axle, a layer to the left of the frame
  const wheelArt = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#2c2a2e'); D.ell(gg, 0, R, R, R); gg.fillStyle = ink('#e9dfc8'); D.ell(gg, 0, R, R * 0.8, R * 0.8);
    gg.fillStyle = ink('#8a8478', 'print'); for (let k = 0; k < 6; k++) { gg.save(); gg.translate(0, R); gg.rotate(k * Math.PI / 6); gg.fillRect(-R * 0.78, -0.02, R * 1.56, 0.04); gg.restore(); }
    gg.fillStyle = ink(C.green); D.ell(gg, 0, R, R * 0.2, R * 0.2);
  }, { w: R * 2.2, h: R * 2.1, name: 'wheel', finish: false });
  const wheels = [-AX, AX].map((z, i) => { const ax = new H.THREE.Group(); ax.position.set(-0.07, R, z); ax.rotation.y = PROFILE; body.add(ax); const spin = new H.THREE.Group(); ax.add(spin); card(wheelArt, 400 + i, { y: -R, parent: spin, name: `wheel ${i}` }); return spin; });
  // the frame in profile: a diamond frame in postal green, saddle, handlebar, a rack behind (x = forward in the art)
  const frame = P2.drawnPiece((gg, ink) => {
    const tube = (x0, y0, x1, y1, w = 0.09) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2; D.poly(gg, [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]); };
    gg.fillStyle = ink(C.green); tube(-AX, R, -0.25, 1.32); tube(-AX, R, 0.05, 0.62); tube(-0.25, 1.32, 0.05, 0.62); tube(-0.25, 1.32, 0.78, 1.4); tube(0.05, 0.62, 0.78, 1.4); tube(AX, R, 0.72, 1.62, 0.08);
    gg.fillStyle = ink('#3a2a22'); D.rect(gg, -0.52, 1.32, 0.5, 0.12, 0.05); D.rect(gg, 0.6, 1.6, 0.34, 0.08, 0.03);   // saddle, handlebar
    gg.fillStyle = ink('#8a8478'); tube(-AX - 0.05, 1.3, -0.3, 1.3, 0.06); tube(-AX, R, -AX, 1.3, 0.05); D.ell(gg, 0.05, 0.62, 0.14, 0.14);   // rack, chainring
  }, { w: 2.9, h: 1.8, name: 'frame', finish: false });
  card(frame, 410, { z: 0, ry: PROFILE, name: 'frame' });
  // legs: one each side of the frame, pedalling about the hip; thigh and shin in one bent card
  const legArt = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#2a3a4a'); D.poly(gg, [[-0.12, 0.8], [0.12, 0.84], [0.36, 0.34], [0.2, 0.26]]); D.poly(gg, [[0.2, 0.44], [0.4, 0.38], [0.3, 0.06], [0.14, 0.1]]); gg.fillStyle = ink('#4a2a18'); D.rect(gg, 0.1, 0, 0.34, 0.13, 0.05); }, { w: 1.3, h: 1.9, name: `leg ${i}`, finish: false });
  const legs = [-1, 1].map((sd, i) => { const hip = new H.THREE.Group(); hip.position.set(sd * 0.17, 1.42, -0.3); hip.rotation.y = PROFILE; body.add(hip); const sw = new H.THREE.Group(); hip.add(sw); card(legArt(i), 420 + i, { y: -0.82, parent: sw, name: `leg ${i}` }); return sw; });
  // the torso: profile (leaning to the bars, the arm reaching forward, a satchel strap) and a frontal chest card
  const uniform = C.green, torsoSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(uniform, -0.06)); D.poly(gg, [[-0.3, 0], [0.16, 0], [0.4, 0.95], [-0.06, 1.0]]);
    gg.fillStyle = ink(C.kraft, 'print'); D.poly(gg, [[0.3, 0.95], [0.38, 0.92], [-0.12, 0.05], [-0.2, 0.08]]);
  }, { w: 1.0, h: 1.1, name: 'torso side', finish: false });
  card(torsoSide, 430, { x: 0.07, y: 1.4, z: -0.42, ry: PROFILE, name: 'torso side' });
  const armArt = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(uniform); D.poly(gg, [[-0.1, 0.62], [0.06, 0.74], [0.8, 0.2], [0.72, 0.06]]); gg.fillStyle = ink('#f0d6b4'); D.ell(gg, 0.8, 0.12, 0.09, 0.09); }, { w: 2.0, h: 0.85, name: `arm ${i}`, finish: false });
  for (const [i, sd] of [[0, -1], [1, 1]]) card(armArt(i), 432 + i, { x: sd * 0.43, y: 1.62, z: -0.12, ry: PROFILE, name: `arm ${i}` });
  const chest = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(uniform); D.rect(gg, -0.36, 0, 0.72, 0.95, 0.2);
    gg.fillStyle = ink(C.cream); D.poly(gg, [[-0.2, 0.95], [0.2, 0.95], [0.07, 0.76], [-0.07, 0.76]]);
    gg.fillStyle = ink(C.gold, 'print'); for (const y of [0.62, 0.42, 0.22]) D.ell(gg, 0, y, 0.035, 0.035);
    gg.fillStyle = ink(C.kraft, 'print'); D.poly(gg, [[-0.36, 0.86], [-0.28, 0.92], [0.34, 0.2], [0.26, 0.14]]);
  }, { w: 0.85, h: 1.0, name: 'chest', finish: false });
  card(chest, 431, { y: 1.5, z: 0.12, name: 'chest', back: (P) => { P.fill(P2.shade(uniform, -0.08)); P.felt(0.5); } });
  // the head: a face in front (the back of the card is hair), a profile behind it, a green cap with a brim on both
  const skin = '#f1d9b8', hair = '#3a2a22';
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.36, 0.34, 0.36);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.36, 0.04, 0.05); D.ell(gg, 0.12, 0.36, 0.04, 0.05); D.rect(gg, -0.08, 0.17, 0.16, 0.03, 0.015);
    gg.fillStyle = ink('#e09a80', 'print'); D.ell(gg, -0.2, 0.26, 0.06, 0.04); D.ell(gg, 0.2, 0.26, 0.06, 0.04);
  }, { w: 0.8, h: 0.78, name: 'face', finish: false });
  card(face, 440, { y: 2.42, z: 0.34, name: 'face', back: (P) => { P.fill(hair); P.felt(0.5); } });
  const headSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.36, 0.32, 0.36); gg.fillStyle = ink(hair); D.ell(gg, -0.14, 0.4, 0.22, 0.3); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.2, 0.36, 0.03, 0.045); }, { w: 0.75, h: 0.78, name: 'head side', finish: false });
  card(headSide, 441, { y: 2.42, z: -0.04, ry: PROFILE, name: 'head side' });
  const cap = (front) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.green); D.rect(gg, front ? -0.36 : -0.34, 0.02, front ? 0.72 : 0.56, 0.3, 0.12);
    gg.fillStyle = ink(C.greenDark); if (front) D.rect(gg, -0.4, 0, 0.8, 0.1, 0.04); else D.poly(gg, [[0.0, 0], [0.3, 0], [0.3, 0.09], [0.0, 0.1]]);
    gg.fillStyle = ink(C.gold, 'print'); D.ell(gg, front ? 0 : 0.1, 0.19, 0.07, 0.07);
  }, { w: 1.3, h: 0.45, name: front ? 'cap' : 'cap side', finish: false });
  card(cap(true), 442, { y: 2.98, z: 0.42, name: 'cap' }); card(cap(false), 443, { y: 2.98, z: -0.04, x: 0.07, ry: PROFILE, name: 'cap side' });
  // the front basket of letters (frontal, ahead of the bars) and the red mail crate on the rack (frontal, behind)
  const basket = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.cream); D.poly(gg, [[-0.3, 0.42], [0.02, 0.42], [0.06, 0.78], [-0.26, 0.74]]); gg.fillStyle = ink('#eadfc4'); D.poly(gg, [[0, 0.4], [0.3, 0.4], [0.26, 0.7], [-0.04, 0.72]]);
    gg.fillStyle = ink(C.kraft); D.poly(gg, [[-0.42, 0.5], [0.42, 0.5], [0.34, 0], [-0.34, 0]]);
    gg.fillStyle = ink(P2.shade(C.kraft, -0.3), 'print'); for (let k = 0; k < 3; k++) D.rect(gg, -0.38, 0.1 + k * 0.14, 0.76, 0.03);
    gg.fillStyle = ink(C.red, 'print'); D.ell(gg, 0.14, 0.6, 0.04, 0.04);
  }, { w: 0.95, h: 0.85, name: 'basket', finish: false });
  card(basket, 450, { y: 1.3, z: AX + 0.28, name: 'basket' });
  const crate = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.red); D.rect(gg, -0.42, 0, 0.84, 0.62, 0.05);
    gg.fillStyle = ink(C.cream, 'print'); D.rect(gg, -0.42, 0.24, 0.84, 0.14); textAt(gg, '邮', 0, 0.31, 0.16, ink(C.red, 'print'));
    gg.fillStyle = ink(C.cream); D.poly(gg, [[-0.3, 0.6], [0.0, 0.6], [0.02, 0.86], [-0.28, 0.82]]);
  }, { w: 0.95, h: 0.95, name: 'crate', finish: false });
  card(crate, 451, { y: 1.36, z: -AX - 0.12, name: 'crate' });
  const crateSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(C.red, -0.08)); D.rect(gg, -0.3, 0, 0.6, 0.62, 0.05); gg.fillStyle = ink(C.cream, 'print'); D.rect(gg, -0.3, 0.24, 0.6, 0.14); }, { w: 0.7, h: 0.7, name: 'crate side', finish: false });
  card(crateSide, 452, { x: -0.07, y: 1.36, z: -AX + 0.26, ry: PROFILE, name: 'crate side' });
  g.userData.stride = (walked, gait) => {
    for (const w of wheels) w.rotation.z = -walked / R;
    const ph = walked / 1.5 * Math.PI; legs[0].rotation.z = Math.sin(ph) * 0.42 * (0.3 + 0.7 * gait) - 0.1; legs[1].rotation.z = Math.sin(ph + Math.PI) * 0.42 * (0.3 + 0.7 * gait) - 0.1;
    body.position.y = 0;
  };
  return g;
}

// ---- the town: landmarks and recipients by hand along the road, then the dressing --------------------------------------
const side = (s, off) => { const p = roadAt(s); return [p.x - p.tz * off, p.z + p.tx * off, p]; };   // off > 0: the road's left
const TARGETS = [], GATES = [];
function recipient(d, s, off) {
  const [x, z, p] = side(s, off), yaw = camYaw(Math.atan2(p.x - x, p.z - z) * 0.5);
  house(x, z, yaw, d, { w: 5.8, wallH: 3.9, sign: true }); mark(x, z, 5);
  const dir = Math.atan2(p.x - x, p.z - z), bx = x + Math.sin(dir) * 3.6 + Math.cos(dir) * 2.2, bz = z + Math.cos(dir) * 3.6 - Math.sin(dir) * 2.2;   // the pillar box at the kerb
  put('mailbox', bx, bz, { yaw: 0.15, scale: 1.1 });
  const flag = place(mailFlag(), { x: bx + 0.9, z: bz - 0.3, yaw: 0.2 }); flag.manual = true;
  const who = place(villager({ coat: ['#c8863a', '#d9788e', '#3f8a78', '#6a8a3e', '#8a5a7a'][d], hat: ['straw', 'bun', null, 'straw', 'bun'][d], wave: true }), { x: bx - 1.6, z: bz - 0.9, yaw: 0.1, scale: 1.2 }); who.manual = true;
  mark(bx, bz, 2.4);
  TARGETS[d] = { d, x: bx, z: bz, flag, who, done: false };
}
const place = ([pts, paint], o) => H.popup(pts, paint, o);

function buildTown() {
  // the post office at the start of the road, the rider's home
  { const [x, z] = side(6, -8.5); house(x, z, 0.25, 0, { w: 8, wallH: 4.6, post: true }); mark(x, z, 6.5); put('mailbox', x + 6, z + 3.2, { yaw: 0.1, scale: 1.15 }); put('crates', x - 5.5, z + 2.5); put('bench', x + 1.5, z + 5.2, { yaw: 0.2 }); mark(x + 1.5, z + 5.2, 2); }
  // the five recipients, one per district, each a little off the road so the rider has to look for the sign
  const span = (d) => [d ? CUTS[d - 1] : 0, Math.min(CUTS[d], RLEN)];
  [[0, 0.72, -8], [1, 0.62, 8.5], [2, 0.8, -8], [3, 0.55, 8.5], [4, 0.82, -8.5]].forEach(([d, u, off]) => { const [a, b] = span(d); recipient(d, a + (b - a) * u, off); });
  // the two bridges where the road crosses the canal: built decks the rider rides over
  for (const [i, s] of crossings.entries()) {
    const p = roadAt(s), yaw = Math.atan2(p.tx, p.tz), ca = Math.abs(Math.sin(yaw - Math.atan2(canalX(p.z + 0.5) - canalX(p.z - 0.5), 1))), sp = Math.min(13, 2 * (CANAL_HALF + 0.9) / Math.max(0.5, ca) + 1.6);
    const br = H.popup(null, null, { node: bridge({ span: sp, width: 4.2, paper: H.paper, colors: { stone: '#b8b0a0', wood: '#a8683a' }, seed: 91 + i, style: 'stone' }), height: 4, x: p.x, z: p.z, yaw, self: true });
    br.pivot.children[0].name = 'bridge'; walk.add(br.pivot.children[0]); mark(p.x, p.z, sp / 2 + 2); br.keep = true;
  }
  // the gates between districts
  for (let d = 0; d < N - 1; d++) { const p = roadAt(CUTS[d]); const h = place(gate(), { x: p.x, z: p.z, yaw: camYaw(Math.atan2(p.tz, p.tx) * 0.5), scale: 1.05 }); h.gate = true; h.manual = true; GATES[d] = h; mark(p.x, p.z, 2); }
  // the canal's life: boats, the market along the bank
  LIFE.floaters.push(place(boat(), { x: POND.x - 1, z: POND.z + 0.6, yaw: 0.3, sway: 0.3 })); mark(POND.x, POND.z, 7.5);
  LIFE.floaters.push(place(boat(1.4), { x: canalX(-24), z: -24, yaw: 0.9, sway: 0.3 }));

  // along the road: houses and street things, alternating sides, each district its own mix
  const STREET = [
    ['house', 'plane', 'lamp', 'house', 'bench', 'plane', 'house', 'pots'],
    ['house', 'cherry', 'cherry', 'house', 'lamp', 'cherry', 'fence', 'house', 'roses'],
    ['house', 'stallR', 'willow', 'stallB', 'house', 'crates', 'lamp', 'stallY', 'willow'],
    ['house', 'bamboo', 'bamboo', 'fence', 'house', 'ginkgo', 'bamboo', 'lamp', 'orange'],
    ['house', 'lantern', 'house', 'ginkgo', 'lantern', 'house', 'pots', 'lantern', 'plane'],
  ];
  rnd = P2.rng(505);
  const count = [0, 0, 0, 0, 0];
  for (let s = 14, k = 0; s < RLEN - 3; s += 4.6 + rnd() * 1.2, k++) {
    const d = districtOfS(s), what = STREET[d][count[d]++ % STREET[d].length], sd = k % 2 ? 1 : -1, isHouse = what === 'house';
    const tall = !isHouse && (POOL[what].cross || what.startsWith('stall'));
    let off = sd * (isHouse ? 7.4 + rnd() * 1.5 : what.startsWith('stall') ? 5 : 3.6 + rnd() * 1.6);
    if (tall && side(s, off)[1] > side(s, -off)[1]) off = -off;   // tall things stand behind the road, never between the rider and the lens
    const [x, z, p] = side(s, off);
    if (!free(x, z, isHouse ? 2.2 : 0.4) && !(ROAD.dist(x, z) > 3.2 && !isHouse && free(x, z, -0.2))) continue;
    if (waterInside(x, z) || districtAt(x, z) !== d) continue;
    if (isHouse) { house(x, z, camYaw(Math.atan2(p.x - x, p.z - z) * 0.45), d); mark(x, z, 4.6);
      if (rnd() < 0.6) { const kx = x + (rnd() < 0.5 ? 3.6 : -3.6), kz = z + 2.6; if (free(kx, kz, 0.2)) put(pick(['pots', 'person', 'cat', 'crates', 'roses']), kx, kz); } }
    else { put(what, x, z); mark(x, z, POOL[what].cross ? 2.6 : 1.6); if (what.startsWith('stall') && rnd() < 0.8) put('person', x + 2.6, z + 1.2); }
  }
  // the dressing: woods (high), groups (middle), clearings (low) over everything the camera can show
  const TREES = [['plane', 'plane', 'orange'], ['cherry', 'cherry', 'plane'], ['willow', 'plane', 'willow'], ['bamboo', 'bamboo', 'ginkgo'], ['ginkgo', 'plane', 'ginkgo']];
  const DRESS = [['bush', 'rock', 'tuft', 'yellows', 'person', 'cat'], ['roses', 'bush', 'tuft', 'rock', 'person', 'cat'], ['bush', 'crates', 'tuft', 'rock', 'person', 'cat'], ['bush', 'rock', 'tuft', 'yellows', 'person'], ['bush', 'roses', 'rock', 'tuft', 'person', 'cat']];
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  rnd = P2.rng(202); const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) + 0.16 * Math.sin(x * 0.21 + z * 0.15 + ph[2]) + 0.1 * Math.sin(x * 0.05 - z * 0.31 + ph[3]);
  const trees = [], placed = [], caps = { person: 26, cat: 12 }, used = {};
  for (let gz = -78; gz <= 40; gz += 3.4) for (let gx = -84; gx <= 84; gx += 3.4) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.8, z = gz + (rnd() - 0.5) * 2.8, l = lush(x, z), d = districtAt(x, z);
    if (!H.inReach(x, z, 0.04, 4) || l < 0.3 || waterInside(x, z)) continue;
    const far = ROAD.dist(x, z) > 16;   // beyond the houses: woods close the view, fewer small things
    if ((l > 0.55 || far) && !inFrontOfRoad(x, z) && free(x, z, 1.6) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > (far ? 5.6 : 4.8))) { trees.push([x, z]); put(pick(TREES[d]), x, z); placed.push([x, z]); }
    else if (!far && free(x, z, 1.0)) {
      const n = 2 + Math.floor(rnd() * 3), kinds = []; let guard = 0;
      while (kinds.length < n && guard++ < 30) { const k = pick(DRESS[d]); if (!kinds.includes(k) && (used[k] || 0) < (caps[k] ?? 1e9)) { kinds.push(k); used[k] = (used[k] || 0) + 1; } }
      clusterLayout(x, z, { n: kinds.length, size: 5.2, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => { if (free(c.x, c.z, 0.2) && !waterInside(c.x, c.z)) put(kinds[i], c.x, c.z, { yaw: c.yaw, scale: c.scale }); });
      placed.push([x, z]);
    }
  }
}

// ---- build ------------------------------------------------------------------------------------------------------------------
const TEST = flags.TEST;
const rider = riderModel();
const hero = H.popup(null, null, { node: rider, height: 3.3, x: START.x, z: START.z, yaw: Math.atan2(START.tx, START.tz), sway: 0, scale: 1.3 });
hero.manual = true;
H.setHero(hero, { stride: rider.userData.stride, steps: false });
if (TEST) { put('plane', START.x - 6, START.z - 6); put('mailbox', START.x + 4, START.z - 2); house(START.x + 8, START.z - 9, -0.3, 0, { sign: true }); put('person', START.x - 3, START.z + 1); }
else buildTown();
// locked districts and water stop the rider; the gate on the road shows where
let unlocked = 0, delivered = 0, finished = false;
walk.block((x, z) => !finished && districtAt(x, z) > unlocked);
for (const h of H.hinges) h.dist = districtAt(h.x, h.z);

// ---- life --------------------------------------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34] });
life.fallers({ count: 46, cut: 'petal', colors: ['#f4a6b8', '#fbe3e4', '#eea3b1', '#e6b43c'], size: [0.16, 0.24], land: 9 });
life.flock({ size: 4, height: 3.4, colors: ['#f6f1e6', '#e9e2d4'] });
life.flyers({ count: 8, colors: ['#f6d64a', '#ef8a3c', '#e8a0b8'], anchors: LIFE.flowers.slice(0, 40), roam: 1.3 });
life.flyers({ count: 22, colors: ['#e8ff9a', '#fff2a0'], anchors: LIFE.flowers.slice(0, 60), roam: 2.4, glow: 1.6, day: 0, night: 1, size: 0.1 });
life.puffs({ at: LIFE.chimneys, perEmitter: 2, life: 4.5, rise: 0.45, size: [0.2, 0.45], colors: ['#f3e8d2', '#ece0c8'] });
life.cloudShadows({ count: 4 });
const confetti = life.bursts({ capacity: 160, colors: [C.red, C.blue, C.cream, C.gold, C.green] });
for (const h of LIFE.cats) life.critter(h.group, { behaviour: 'pet', hero: hero.group.position, roam: 1.4 });
for (const h of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam: 0.4 });
life.reset(H.target);
H.onRestart(() => { life.reset(H.target); for (const h of H.hinges) { h.up = false; h.flipT = -9; } opened = false; firstRing = true; });

// the floating envelope over the next pillar box (a card that bobs and turns a little, never edge-on)
const [ePts, ePaint] = envelope();
const marker = makeCard(ePts, { paint: ePaint, paper: H.paper, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: 64, seed: 9, back: 'mirror', folds: [] });
marker.castShadow = true; H.scene.add(marker);

// ---- sound: the kit's paper flaps come from the harness; a felt piano under it, a chime per letter ---------------------
const CH = { C: [36, 43, 48, 52], G: [31, 38, 47, 50], Am: [33, 40, 45, 48], F: [29, 36, 45, 48], Em: [28, 35, 43, 47], Dm: [26, 33, 45, 50] };
const MEL = [[[0, 67], [1.5, 69], [2, 72]], [[0, 71], [2, 67]], [[0, 69], [1, 72], [2.5, 76]], [[0, 72], [2, 69]], [[0, 67], [1, 64], [2, 67]], [[0, 69], [2.5, 74]], [[0, 72], [1.5, 69], [3, 67]], [[0, 67]]];
const SCORE = { bpm: 84, gain: 0.5, wet: 0.34, reverbDuration: 2.6, seed: 7, bars: ['C', 'G', 'Am', 'F', 'C', 'Em', 'Dm', 'G'].map((c, i) => ({ beats: 4, chord: [],
  bass: [[0, CH[c][0], 0.26], [1, CH[c][1], 0.14], [2, CH[c][2], 0.15], [3, CH[c][3], 0.13], [3.5, CH[c][2], 0.11]], melody: MEL[i].map(([b, m]) => [b, m, 0.2]) })) };
const music = new FeltPianoPlayer(SCORE);
let muted = false, audioOn = false;
const startAudio = () => { if (audioOn) return; audioOn = true; try { music.unlock(); music.start(); } catch { /* no audio: play silent */ } };
const chime = (notes, o) => { try { if (audioOn) music.chime(notes, o); } catch { /* ignore */ } };

// ---- the reveal: pieces rise in a ring ahead of the rider and fold back behind him (worlds.md sections 4-5) ----------
// frame at dist 60, pitch 47, fov 28: ~12 H ahead to the top edge; R ~ 8.5 H so things rise as they enter the frame
const HH = H.heroHeight, RING = 8.6 * HH, BIAS = 0.45 * RING, NEAR = 6.4 * HH, OUT = 1.42 * RING, ROPE = 1.7 * HH;
const anchor = { x: START.x, z: START.z }, head = { x: 0, z: -1 };
let opened = false, revealT = 0, firstRing = true;
function reveal(time, dt, force = false) {
  const p = hero.group.position, gx = p.x - anchor.x, gz = p.z - anchor.z, gl = Math.hypot(gx, gz);
  if (gl > ROPE) { const k = 1 - Math.exp(-dt / 0.3); head.x += (gx / gl - head.x) * k; head.z += (gz / gl - head.z) * k; anchor.x = p.x - gx / gl * ROPE; anchor.z = p.z - gz / gl * ROPE; }
  revealT -= dt; if (revealT > 0 && !force) return; revealT = 0.12;
  const hl = Math.hypot(head.x, head.z) || 1, ax = anchor.x + head.x / hl * BIAS, az = anchor.z + head.z / hl * BIAS;
  let starts = 0;
  for (const h of H.hinges) {
    if (h.manual) continue;
    const dT = Math.hypot(h.x - p.x, h.z - p.z), dF = Math.hypot(h.x - ax, h.z - az), isOpen = !!h.up;
    const want = finished ? true : h.dist > unlocked ? false : (dF < RING || dT < NEAR) ? true : (dT > OUT && dF > RING * 1.12 && !h.keep) ? false : isOpen;
    if (want === isOpen || time - (h.flipT ?? -9) < 2) continue;
    if (want && starts >= (firstRing || finished ? 400 : 10)) continue;
    h.up = want; h.flipT = time; starts++;
    H.fold(h, want, want ? (firstRing || finished ? dT / HH * 0.03 : Math.max(0, (dT - NEAR) / HH * 0.02)) + (h.jit || 0) : (h.jit || 0) + 0.05);
  }
  firstRing = false;
}

// ---- the game ---------------------------------------------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const emit = (type, detail) => document.dispatchEvent(new CustomEvent(type, { detail }));
let playT = 0, moodK = 0, moodTo = 0, bellT = 0, deliverT = -9;
const MOOD_AT = [0, 0, 0.12, 0.35, 0.7, 1];
const state = () => ({ delivered, total: N, district: DISTRICTS[unlocked].name, letter: delivered < N ? { to: DISTRICTS[delivered].to, where: DISTRICTS[delivered].name, sign: DISTRICTS[delivered].sign, col: DISTRICTS[delivered].signCol } : null, time: playT, finished });
function deliver(t) {
  const T = TARGETS[delivered]; T.done = true; deliverT = t;
  H.fold(T.flag, true, 0.05); T.flag.up = true; H.fold(T.who, true, 0.35); T.who.up = true;
  confetti.spawn([T.x, 2.6, T.z], { count: 46, speed: [1.4, 2.6], upBoost: 1.3 });
  chime([72, 76, 79, 84, 88], { vel: 0.16 });
  delivered++; moodTo = MOOD_AT[delivered];
  if (delivered < N) { unlocked = delivered; const gt = GATES[unlocked - 1]; if (gt) { H.fold(gt, false, 0.6); gt.up = false; } emit('postman-delivered', { ...state(), unlockedName: DISTRICTS[unlocked].name }); }
  else { finished = true; for (const h of H.hinges) h.flipT = -9; chime([60, 64, 67, 72, 76, 79, 84], { vel: 0.16, step: 0.11 }); emit('postman-finished', state()); }
  emit('postman-state', state());
}
function begin() {
  if (opened) return; opened = true; startAudio();
  H.fold(hero, true, 0); for (const g of GATES) if (g) { H.fold(g, true, 0.6); g.up = true; }
  emit('postman-state', state());
}
const _v = new H.THREE.Vector3();
H.onStep((time, dt) => {
  life.update(dt, H.target);
  if (!opened) return;
  reveal(time, dt);
  if (!finished && delivered < N) playT += dt;
  // light: the day leans into a lantern dusk as the letters go out
  if (Math.abs(moodTo - moodK) > 0.002) { moodK += (moodTo - moodK) * (1 - Math.exp(-dt / 2.5)); H.mixMood('day', 'evening', moodK); life.setNight(Math.max(0, (moodK - 0.4) / 0.6)); }
  const p = hero.group.position, T = TARGETS[Math.min(delivered, N - 1)];
  if (!finished && T && !T.done && Math.hypot(p.x - T.x, p.z - T.z) < 3.4) deliver(time);
  // the envelope marker over the next pillar box; after a delivery it drops into the box
  const since = time - deliverT, M = finished ? null : TARGETS[delivered];
  if (since < 0.5 && delivered > 0) { const L = TARGETS[delivered - 1], u = since / 0.5; marker.visible = true; marker.position.set(L.x, 4.6 - u * u * 3.2, L.z); marker.rotation.set(-u * 1.2, 0.2, 0); }
  else if (M && since > 0.9) { marker.visible = true; marker.position.set(M.x, 4.6 + Math.sin(time * 2.2) * 0.25, M.z); marker.rotation.set(0, Math.sin(time * 0.9) * 0.45, Math.sin(time * 1.7) * 0.06); }
  else marker.visible = false;
  // the HUD's pointer: where the next pillar box is on (or off) the screen
  if (M && pointer) {
    _v.set(M.x, 4.2, M.z).project(H.camera);
    const off = Math.abs(_v.x) > 0.86 || Math.abs(_v.y) > 0.8 || _v.z > 1, a = Math.atan2(-_v.y, _v.x * (innerWidth / innerHeight)), k = Math.min(0.86 / Math.abs(_v.x || 1e-6), 0.78 / Math.abs(_v.y || 1e-6));
    pointer.style.opacity = off ? 1 : 0;
    if (off) { pointer.style.left = `${(0.5 + _v.x * k * 0.5) * 100}%`; pointer.style.top = `${(0.5 - _v.y * k * 0.5) * 100}%`; pointer.style.setProperty('--a', `${a}rad`); pointer.dataset.d = `${Math.round(Math.hypot(p.x - M.x, p.z - M.z) / 3.6)}`; }
  } else if (pointer) pointer.style.opacity = 0;
  if (timeEl && (time * 4 | 0) !== ((time - dt) * 4 | 0)) timeEl.textContent = fmt(playT);
  bellT -= dt;
});
const pointer = $('pointer'), timeEl = $('hud-time');
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const bell = () => { if (bellT > 0) return; bellT = 0.5; chime([88, 91], { vel: 0.14, step: 0.09 }); for (const c of LIFE.cats) { const q = c.group.position, p = hero.group.position; if (Math.hypot(q.x - p.x, q.z - p.z) < 6) confetti.spawn([q.x, 1.2, q.z], { count: 5, colors: [C.cream, C.gold], speed: [0.6, 1.0] }); } };
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); bell(); } if (e.code === 'KeyM') { muted = !muted; music.setMuted(muted); emit('postman-muted', { muted }); } });

H.start();
const AUTO = navigator.webdriver || TEST || Q.has('open');
window.__postman = {
  begin, bell, state, fmt, TARGETS, DISTRICTS, CUTS, roadAt, RLEN, districtAt,
  steer: (x, z) => window.__papercraft.steer(x, z),
  toggleMute() { muted = !muted; music.setMuted(muted); return muted; },
  /** tests: put the rider on the road at arc length s (or next to the next pillar box) */
  warp(s) { const p = typeof s === 'number' ? roadAt(s) : TARGETS[delivered]; return window.__papercraft.place(p.x + (typeof s === 'number' ? 0 : 2.5), p.z + (typeof s === 'number' ? 0 : 2.5)); },
  pieces: H.hinges.length,
};
if (AUTO) H.cue(0.1, () => begin());
emit('postman-ready', { auto: AUTO, ...state(), pieces: H.hinges.length });
