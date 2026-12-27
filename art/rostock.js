// === CONTEXT ===
// Purpose:     Draws the parts of the upper Rostock dial: wall, oak front with its rings, carvings, discs, pointers, hand.
// Decisions:   Everything fixed is two pictures, front and carvings, so that figures and numerals cast shadows on the oak.
//              Own drawing after the clock, not traced: the photos are CC BY-SA and this project is MIT.
//              The frame is simpler than the original's; the wall of whitewashed brick is free invention.
//              The two small discs are drawn at double size (F), otherwise their names would be unreadable.
// Constraints: Browser only; run by build/bake.mjs, which also loads the font Cinzel.
// Invariants:  U pixels = dial radius = 1. Sizes must match core/scene.mjs. Ring radii are measured on photos.
//              Longitudes and the names on the planet disc run anticlockwise.
// Related:     art/rostock-figures.js (figures), core/rostock.mjs (angles, order of the planets), core/scene.mjs (places), art/rostock-calendar.js (uses
//              boards, frame and tools from here)
// === END CONTEXT ===
import { Relief, ring, paint, hex, fbm, noise } from './relief.js';
import { Carving, blob, poly, oval, line, bend } from './carve.js';
import { SIGNS, HIDES, STANDING, MONTHS, EVANGELISTS } from './rostock-figures.js';
import { onRing, PLANETS } from '../core/rostock.mjs';
import { sunLongitude } from '../core/sky.mjs';

export const U = 860, FRAME = 1.2, DISC = 0.45;
export const C = FRAME * U, S = 2 * C, F = 2;
const D = Math.PI / 180;
export const GOLD = hex('#d8ab52'), PANEL = hex('#2b3742'), RED = hex('#7d2a25'), GREEN = hex('#4b5a45'), OAK = hex('#6d472c'), OCHRE = hex('#a87b3d'), WHITE = hex('#e0d8c6'), NIGHT = hex('#1b2027');
export const gold = (h, bevel, profile = 'round') => ({ h, bevel, profile, color: GOLD, gold: 1, rough: 1.2, grain: 9 });
export const P = (r, a, c = C) => [c + r * U * Math.sin(a * D), c - r * U * Math.cos(a * D)];
export const disc = (c, r) => x => { x.beginPath(); x.arc(c, c, r, 0, 7); x.fill(); };
export const band = (r1, r2, c = C) => x => ring(x, c, c, r1 * U, r2 * U);
export const sector = (r1, r2, a1, a2) => x => { const t = a => (a - 90) * D; x.beginPath(); x.arc(C, C, r1 * U, t(a1), t(a2)); x.arc(C, C, r2 * U, t(a2), t(a1), true); x.closePath(); x.fill(); };
export const spoke = (r1, r2, a, w, c = C) => x => { x.lineWidth = w; x.beginPath(); x.moveTo(...P(r1, a, c)); x.lineTo(...P(r2, a, c)); x.stroke(); };
/** Letters or drawing at a place of a ring, feet towards the centre. */
export const upright = (x, c, r, a, f) => { x.save(); x.translate(...P(r, a, c)); x.rotate(a * D); f(x); x.restore(); };
export const write = (text, px, dy = 0) => x => { x.font = `600 ${px}px Cinzel`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, dy); };
/** Word along a ring, letter by letter, read from outside. */
function along(x, c, r, a, text, px) {
  x.font = `600 ${px}px Cinzel`; const w = [...text].map(l => x.measureText(l).width + px * 0.06), sum = w.reduce((p, q) => p + q); let u = -sum / 2;
  [...text].forEach((l, i) => { upright(x, c, r, a + (u + w[i] / 2) / (r * U) / D, write(l, px)); u += w[i]; });
}

export const oak = (x, y) => {                        // grain runs across
  const w = 15 * fbm(x / 240, y / 90), g = fbm(x / 150, (y + w * 3) / 7.5, 5), p = noise(x / 20, (y + w * 3) / 1.7), f = 0.72 + 0.55 * g - (p > 0.8 ? 0.2 : 0);
  return [OAK[0] * f, OAK[1] * f * (0.96 + 0.08 * g), OAK[2] * f];
};
const upend = (x, y) => oak(y + 555, x + 222);
export const dark = f => (x, y) => f(x, y).map(v => v * 0.72);

/** Gothic numerals from upright strokes with diamond ends. */
function gothic(ctx, text, s) {
  const wide = { i: 0.3, x: 0.56, v: 0.6 }, total = [...text].reduce((a, c) => a + wide[c], 0); let u = -total / 2; ctx.scale(s, s);
  const shape = (...p) => { ctx.beginPath(); p.forEach(q => ctx.lineTo(...q)); ctx.fill(); };
  const foot = (x, y) => shape([x - 0.13, y], [x, y - 0.1], [x + 0.13, y], [x, y + 0.1]);
  const stem = (x, a = -0.4, b = 0.4) => { shape([x - 0.07, a], [x + 0.07, a], [x + 0.07, b], [x - 0.07, b]); foot(x, a); foot(x, b); };
  for (const c of text) {
    const m = u + wide[c] / 2; u += wide[c];
    if (c === 'i') stem(m);
    if (c === 'x') { shape([m - 0.27, -0.4], [m - 0.11, -0.4], [m + 0.27, 0.4], [m + 0.11, 0.4]); foot(m - 0.19, -0.4); foot(m + 0.19, 0.4); shape([m + 0.17, -0.45], [m + 0.25, -0.38], [m - 0.17, 0.45], [m - 0.25, 0.38]); }
    if (c === 'v') { shape([m - 0.27, -0.4], [m - 0.11, -0.4], [m + 0.09, 0.42], [m - 0.03, 0.5]); foot(m - 0.19, -0.4); shape([m + 0.15, -0.4], [m + 0.24, -0.4], [m + 0.04, 0.48], [m - 0.04, 0.4]); foot(m + 0.19, -0.4); }
  }
}

// ---- wall: whitewashed brick, two stretchers and a header in turn. Repeats at its edges
export function bricks() {
  const T = 1376, m = 32, W = T + 2 * m, R = new Relief(W), rows = 32, H = T / rows, B = T / 5, wash = hex('#a89a83'), clay = hex('#8a5a43');
  const n = (x, y, f, k) => { let s = 0, a = 0.5; for (; k--; f *= 2, a /= 2) s += a * noise(((x - m) / T + 1) * f, ((y - m) / T + 1) * f, f); return s; };
  R.add(x => x.fillRect(0, 0, W, W), { color: (x, y) => { const f = 0.74 + 0.42 * n(x, y, 12, 5), t = Math.max(0, n(x, y, 9, 4) * 3.2 - 1.9); return wash.map((v, i) => (v + (clay[i] - v) * Math.min(0.22, t)) * f); }, z: 0 });
  for (let k = 0; k < W * W; k++) R.H[k] += 6 * n(k % W, (k / W) | 0, 40, 4) + 2 * n(k % W, (k / W) | 0, 200, 2);
  R.cut(x => { for (let j = -1; j <= rows; j++) {
    const row = (j + rows) % rows, y = m + j * H; x.fillRect(0, y - 2.5, W, 5);
    for (let i = -1; i <= 5; i++) for (const d of [0, 0.4, 0.8]) x.fillRect(m + (i + d + (row % 2) * 0.5 + 0.02 * noise(row * 3.7, ((i + 5) % 5) * 7.3 + d)) * B, y, 5, H);
  } }, 5, 2.4, 0.08);
  return R.finish({ hollow: 0.03, wide: 10, crop: m });
}

/** Oak boards that fill the picture. */
export function boards() {
  const R = new Relief(S);
  R.add(x => x.fillRect(0, 0, S, S), { color: oak, z: 0 });
  for (let k = 0; k < S * S; k++) { const x = k % S, y = (k / S) | 0; R.H[k] += 1.8 * fbm(x / 150, (y + 45 * fbm(x / 240, y / 90)) / 7.5, 5) + 1.3 * fbm(x / 34, y / 29, 3); }
  R.cut(x => { x.lineWidth = 3; for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(0, S * i / 7 + 5 * (i % 3)); x.lineTo(S, S * i / 7 - 4 * (i % 2)); x.stroke(); } }, 5, 1, 0.45);   // joints between boards

  return R;
}

/** Square frame of front and calendar: four rails, a red strip inside, corner blocks with roses. */
export function frame(R) {
  const a = 0.02 * U, b = 0.135 * U, rail = (x0, y0, w, h) => x => x.fillRect(x0, y0, w, h);
  for (const [x0, y0, w, h, c] of [[0, 0, S, b, oak], [0, S - b, S, b, oak], [0, 0, b, S, upend], [S - b, 0, b, S, upend]]) R.add(rail(x0, y0, w, h), { h: 24, bevel: 20, z: 6, level: true, color: dark(c), rough: 1.6, grain: 12 });
  for (const e of [a * 0.6, b - a * 1.2]) for (const v of [e, S - e]) for (const across of [true, false]) R.add(line(across ? [b, v, a * 0.6] : [v, b, a * 0.6], across ? [S - b, v, a * 0.6] : [v, S - b, a * 0.6]), { h: 13, bevel: 9, profile: 'round', z: 24, level: true, color: dark(across ? oak : upend) });
  const q = b + 0.018 * U; for (const across of [true, false]) for (const v of [b + 0.009 * U, S - b - 0.009 * U]) R.add(across ? rail(b, v - 6, S - 2 * b, 12) : rail(v - 6, b, 12, S - 2 * b), { h: 6, bevel: 4, z: 6, level: true, color: paint(RED, 0.2, 40, 30) });
  for (let i = 0; i < 4 * 17; i++) {           // leaves along the rails
    const t = q + (S - 2 * q) * ((i % 17) + 0.5) / 17, v = b / 2, e = (i / 17) | 0, [x, y, r] = [[t, v, 0], [t, S - v, 0], [v, t, 90], [S - v, t, 90]][e];
    const K = new Carving(R, new DOMMatrix().translate(x, y).rotate(r).scale(0.05 * U), 0.05 * U, 'wood');
    for (const d of [-0.62, -0.31, 0, 0.31, 0.62]) K.part(line([0, 0.62, 0.07], [d * 0.9, 0.05, 0.15], [d * 1.35, -0.5 + Math.abs(d) * 0.45, 0.07]), 70, 0.14, 200 + 26 * (1 - Math.abs(d)), 'wood');
  }
  for (const x of [b / 2, S - b / 2]) for (const y of [b / 2, S - b / 2]) {
    R.add(x0 => x0.fillRect(x - b / 2, y - b / 2, b, b), { h: 12, bevel: 9, z: 26, level: true, color: dark(oak) });
    const K = new Carving(R, new DOMMatrix().translate(x, y).scale(0.055 * U), 0.055 * U, 'gold');
    for (let i = 0; i < 8; i++) K.part(oval(0.55 * Math.cos(i * 45 * D), 0.55 * Math.sin(i * 45 * D), 0.33, 0.2, i * 45 * D), 60, 0.2, 300, i % 2 ? 'hose' : 'wood'); K.part(oval(0, 0, 0.26, 0.26), 60, 0.22, 330, 'gold');
  }
}

// ---- oak front with frame, rings, scales
export function front() {
  const R = boards(), wood = (o = {}) => ({ color: dark(oak), rough: 1.4, grain: 9, ...o });
  frame(R);
  // hour ring: frame, blue-black panels, green and red slats between them
  R.add(band(1.012, 0.86), { h: 11, bevel: 7, z: 3, ...wood() });
  for (let i = 0; i < 24; i++) {
    R.add(sector(0.988, 0.876, i * 15 - 6.7, i * 15 + 6.7), { h: 5, bevel: 5, color: paint(PANEL, 0.2, 45, 34), rough: 1.2, grain: 13 });
    R.add(spoke(0.872, 0.992, i * 15 + 7.5, 13), { h: 7, bevel: 5, profile: 'round', color: GREEN, rough: 1, grain: 9 }).add(spoke(0.872, 0.992, i * 15 + 7.5, 4.5), { h: 4, bevel: 2, color: RED });
  }
  // degree scale, white on red; the signs begin where 30 ends, and the numbers run anticlockwise
  R.add(band(0.86, 0.806), { h: 6, bevel: 4, z: 9, color: paint(RED, 0.2, 40, 30), rough: 1, grain: 11 });
  R.add(x => { for (let d = 0; d < 360; d += 1) { const long = d % 30 === 0, five = d % 5 === 0; spoke(0.808, long ? 0.857 : five ? 0.818 : 0.813, onRing(d), long ? 3 : five ? 2.6 : 1.3)(x); } }, { color: WHITE });
  R.add(x => { for (let d = 5; d <= 360; d += 5) { const n = (d - 1) % 30 + 1; upright(x, C, 0.8385, onRing(d - (n === 30 ? 1.15 : 0)), write(n, 20)); } }, { color: WHITE });

  // months: ground a little darker, and the month borders where the Sun stands on the first
  R.add(band(0.592, 0.46), { color: (x, y) => oak(x, y).map(v => v * 0.8) });
  R.add(band(0.46, 0.44), { h: 6, bevel: 5, profile: 'round', color: RED });
  return R.finish({ hollow: 0.035, wide: 14, worn: hex('#a58a62'), wear: 0.16 });
}

// ---- everything carved: mouldings, numerals, figures
const LAND = ['white', 'white', 'leaf', 'leaf', 'leaf', 'leaf', 'straw', 'straw', 'brown', 'brown', 'brown', 'white'];     // ground and trees through the year
const CROWN = [null, null, null, 'leaf', 'leaf', 'leaf', 'leaf', 'leaf', 'straw', 'gold', null, null];
const NAMES = ['IANVARIVS', 'FEBRVARIVS', 'MARTIVS', 'APRILIS', 'MAIVS', 'IVNIVS', 'IVLIVS', 'AVGVSTVS', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
function tree(K, x, h, crown) {
  K.part(line([x, 0.95, 0.07], [x + 0.02, 0.95 - h * 0.5, 0.05], [x - 0.02, 0.95 - h, 0.03]), 30, 0.06, 6, 'wood');
  for (const [u, v] of [[-0.24, 0.25], [0.24, 0.3], [-0.14, 0.02], [0.15, 0]]) K.part(line([x, 0.95 - h * 0.55, 0.035], [x + u, 0.95 - h + v, 0.018]), 22, 0.03, 6, 'wood');
  if (crown) for (const [u, v, r] of [[0, -0.08, 0.27], [-0.22, 0.14, 0.22], [0.22, 0.16, 0.22]]) K.part(oval(x + u, 0.95 - h + v, r, r * 0.9), 44, r * 0.8, 12 - u * 10, crown);
}
export function carvings() {
  const R = new Relief(S), at = (r, a, q, color) => new Carving(R, new DOMMatrix().translate(...P(r, a)).rotate(a).scale(q * U), q * U, color);
  const rod = { h: 17, bevel: 9, profile: 'round', color: dark(oak), rough: 1.4, grain: 9 };
  R.add(band(0.808, 0.788), rod).add(band(0.61, 0.59), rod).add(band(1.03, 1.008), { ...rod, h: 20 });
  for (let s = 0; s < 12; s++) R.add(spoke(0.6, 0.8, onRing(s * 30), 15), { ...rod, bevel: 7 });

  for (let i = 0; i < 24; i++) R.add(x => upright(x, C, 0.931, i * 15, x => gothic(x, ['xii', 'i', 'ii', 'iii', 'iiii', 'v', 'vi', 'vii', 'viii', 'viiii', 'x', 'xi'][i % 12], 0.088 * U)), { h: 15, bevel: 9, profile: 'ridge', color: GOLD, gold: 1, rough: 1.3, grain: 9 });

  SIGNS.forEach((sign, s) => sign(at(0.699, onRing(s * 30 + 15), STANDING.includes(sign) ? 0.092 : 0.158, HIDES[s])));

  const first = NAMES.map((_, m) => sunLongitude(Date.UTC(2026, m, 1)));
  MONTHS.forEach((month, m) => {
    const from = first[m], wide = (first[(m + 1) % 12] - from + 360) % 360, a = onRing(from + wide / 2);
    R.add(spoke(0.462, 0.592, onRing(from), 7), { ...rod, h: 11, bevel: 4 });
    const K = at(0.5315, a, 0.056, 'robe');
    K.part(sectorOf(K, 0.485, 0.473, a, wide / 2 - 1.2), 20, 0.06, 2, LAND[m]);
    for (const [x, h] of [[-1.25, 1.5], [1.3, 1.25], [1.95, 0.9]]) tree(K.sub(0, x * x * 0.055), x, h, CROWN[m]);
    month(K);
    R.add(sector(0.4795, 0.461, a - wide * 0.38, a + wide * 0.38), { h: 7, bevel: 4, z: 9, level: true, color: OCHRE });
    R.add(x => along(x, C, 0.4697, a, NAMES[m], 14.5), { color: WHITE });
  });

  for (const [name, x, y] of [['matthew', -1, -1], ['john', 1, -1], ['mark', -1, 1], ['luke', 1, 1]]) EVANGELISTS[name](new Carving(R, new DOMMatrix().translate(C + x * 0.845 * U, C + y * 0.85 * U).scale(0.2 * U), 0.2 * U));
  return R.finish({ hollow: 0.045, wide: 12, worn: hex('#94805e'), wear: 0.12 });
}
/** Sector of a ring, drawn in the units of a carving that stands on that ring. */
function sectorOf(K, r1, r2, a, half) { const back = K.M.inverse(); return x => { x.transform(back.a, back.b, back.c, back.d, back.e, back.f); sector(r1, r2, a - half, a + half)(x); }; }

// ---- Moon under the disc, seen through its window: new Moon towards the pointer, full Moon opposite
export function face(K, r, z, color, depth = 4) {
  const f = K.sub(0, 0, { s: r }), dim = color === 'night';
  f.part(oval(0, 0, 1, 1), 30, 0.5, z, color);
  f.part(blob([-0.07, -0.18], [0.07, -0.18], [0.15, 0.2], [0, 0.27], [-0.15, 0.2]), 26, 0.14, z + 24, color);
  for (const s of [-1, 1]) { f.part(oval(0.36 * s, -0.1, 0.15, 0.085), 12, 0.07, z + 28, dim ? 'slate' : 'white'); f.part(oval(0.36 * s, -0.09, 0.06, 0.07), 8, 0.05, z + 34, 'dark'); f.part(oval(0.44 * s, 0.28, 0.19, 0.16), 14, 0.16, z + 22, color); }
  return f.lines([[[-0.56, -0.2], [-0.36, -0.36], [-0.16, -0.22]], [[0.16, -0.22], [0.36, -0.36], [0.56, -0.2]], [[-0.3, 0.47], [0, 0.6], [0.3, 0.47]], [[-0.18, 0.57], [0, 0.66], [0.18, 0.57]]], 0.05, depth);
}
export function moonDisc() {
  const c = Math.round(0.43 * U), R = new Relief(2 * c), r = 0.2 * U, half = 0.2 * U, K = y => new Carving(R, new DOMMatrix().translate(c, c + y).scale(U), U);
  R.add(disc(c, c - 2), { h: 4, bevel: 4, color: paint(NIGHT, 0.3, 40, 40) });
  R.add(x => { x.lineWidth = 5; x.beginPath(); x.arc(c, c - half, r - 6, 0, 7); x.stroke(); }, { h: 4, bevel: 2, profile: 'round', color: hex('#7d8488') });
  R.add(x => { x.beginPath(); x.arc(c, c + half, r - 3, 0, 7); x.fill(); }, { h: 22, bevel: 80, profile: 'round', color: paint(hex('#cfc7b2'), 0.16, 50, 50), rough: 2, grain: 30 });
  face(K(-half), r / U * 0.93, 3, 'night'); face(K(half), r / U * 0.8, 9, 'white');
  return R.finish({ hollow: 0.03, wide: 10 });
}

// ---- disc of the Sun: pointer up; age of the Moon anticlockwise, window, dragon and stars
export function sunDisc() {
  const c = Math.round((DISC + 0.005) * U), R = new Relief(2 * c), w = 0.2 * U, hole = 0.184 * U, cy = c - w;
  const open = (x, r) => { x.beginPath(); x.arc(c, c, r, 0, 7); x.closePath(); x.moveTo(c + hole, cy); x.arc(c, cy, hole, 0, 7); x.fill('evenodd'); };
  R.add(x => open(x, DISC * U), { h: 6, bevel: 5, color: paint(NIGHT, 0.35, 60, 60), rough: 1.4, grain: 20 });
  R.add(band(DISC, 0.402, c), { h: 7, bevel: 5, color: paint(OCHRE, 0.2, 40, 40), rough: 1, grain: 12 });
  R.add(x => ring(x, c, cy, hole + 0.017 * U, hole), { h: 9, bevel: 6, profile: 'round', color: paint(OCHRE, 0.2, 40, 40) });
  R.add(x => { for (let d = 1; d < 30; d++) { const a = -d * 360 / 29.53; upright(x, c, 0.427, a, write(d, 27, 1)); x.beginPath(); x.arc(...P(0.427, a + 180 / 29.53, c), 2.4, 0, 7); x.fill(); } }, { color: WHITE });
  const free = (x, y) => Math.hypot(x, y) < 0.385 && Math.hypot(x, y + 0.2) > 0.225;
  // dragon, bent around the window: tail rolled up at the left, head at the right
  const K = new Carving(R, new DOMMatrix().translate(c, c).scale(U), U, 'pale'), knots = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12, a = (90 + 540 * (1 - u)) * D, r = 0.022 + 0.05 * u; knots.push([-0.225 + r * Math.cos(a), 0.12 + r * Math.sin(a), 0.006 + 0.014 * u]); }
  knots.push([-0.12, 0.215, 0.027], [-0.02, 0.175, 0.035], [0.08, 0.165, 0.04], [0.175, 0.2, 0.038], [0.255, 0.155, 0.033], [0.27, 0.07, 0.027]);
  const glue = []; for (let i = 0; i + 1 < knots.length; i++) for (let k = 0; k < 4; k++) { const [a, b, d, e] = [knots[Math.max(0, i - 1)], knots[i], knots[i + 1], knots[Math.min(knots.length - 1, i + 2)]], t = k / 4; glue.push([0, 1, 2].map(q => b[q] + t * ((d[q] - a[q]) / 2 + t * (a[q] - 2.5 * b[q] + 2 * d[q] - e[q] / 2 + t * (1.5 * (b[q] - d[q]) + (e[q] - a[q]) / 2))))); }
  glue.push(knots.at(-1));
  for (const [i, s, l] of [[50, 1, 0.07], [53, -1, 0.06], [62, 1, 0.07], [64, -1, 0.06]]) { const [x, y] = glue[i], [u, v] = glue[i + 1], n = Math.hypot(u - x, v - y), px = -(v - y) / n * s, py = (u - x) / n * s; K.part(line([x, y, 0.018], [x + px * l * 0.6 + 0.015, y + py * l * 0.6, 0.011], [x + px * l, y + py * l, 0.008]), 14, 0.014, 2); for (const e of [-0.018, 0, 0.018]) K.part(line([x + px * l, y + py * l, 0.007], [x + px * l * 1.25 + e, y + py * l * 1.25, 0.003]), 9, 0.006, 3); }
  K.part(line(...glue), 22, 0.034, 4);
  for (let i = 6; i < glue.length - 2; i++) { const [x, y, r] = glue[i], [u, v] = glue[i + 1], n = Math.hypot(u - x, v - y) || 1; K.lines([[[x - (v - y) / n * r * 0.9, y + (u - x) / n * r * 0.9], [x + (u - x) / n * r * 0.4, y + (v - y) / n * r * 0.4], [x + (v - y) / n * r * 0.9, y - (u - x) / n * r * 0.9]]], 0.0025, 3); }
  const H = K.sub(glue.at(-1)[0], glue.at(-1)[1], { s: 0.075, turn: 12 });
  H.part(blob([-0.5, 0.35], [-0.55, -0.35], [0, -0.75], [0.45, -0.55], [0.5, 0.1], [0.2, 0.55]), 170, 0.4, 60);
  H.part(blob([-0.25, -0.5], [0.05, -0.9], [0.1, -1.6], [-0.1, -1.75], [-0.3, -1.3], [-0.45, -0.8]), 130, 0.2, 90).part(blob([0.1, -0.6], [0.4, -0.75], [0.45, -1.35], [0.3, -1.4], [0.12, -1.0]), 110, 0.15, 70);
  H.part(line(...bend([0.12, -1.0, 0.09], [0.15, -1.75], [-0.1, -2.15, 0.03])), 80, 0.09, 60, 'hose').part(oval(-0.12, -0.75, 0.1, 0.1), 60, 0.09, 220, 'white');
  for (const s of [-1, 1]) H.part(line([0.1 + 0.25 * s, -0.25, 0.14], [0.2 + 0.6 * s, 0.3, 0.03]), 110, 0.1, 120);
  for (let i = 0; i < 400; i++) {              // stars where nothing else is
    const x = (noise(i * 3.7, 1.2) * 1.5 - 0.75) * 0.6, y = (noise(4.4, i * 5.1) * 1.5 - 0.75) * 0.6, big = i % 5 === 0;
    if (!free(x, y) || glue.some(([u, v, r]) => Math.hypot(u - x, v - y) < r + 0.028) || Math.hypot(x - glue.at(-1)[0], y - glue.at(-1)[1] + 0.05) < 0.14) continue;
    R.add(v => { v.translate(c + x * U, c + y * U); v.beginPath(); for (let k = 0; k < 12; k++) { const q = k % 2 ? 2 : big ? 9 : 5; v.lineTo(q * Math.sin(k * 30 * D + i), q * Math.cos(k * 30 * D + i)); } v.fill(); }, { color: GOLD, gold: 1, h: 2, bevel: 2 });
  }
  return R.finish({ hollow: 0.04, wide: 9 });
}

// ---- pointers and hand; all point up, with the centre of the dial at the marked place
const bar = (w, h) => new Relief(Math.ceil(w * U), Math.ceil(h * U));
export function sunRod() {                     // from the edge of the disc to the scale
  const R = bar(0.1, 0.42), c = 0.05 * U;
  R.add(line([c, 0.41 * U, 7], [c, 0.045 * U, 6]), gold(13, 7)).add(poly([c, 3], [c + 15, 0.055 * U], [c, 0.045 * U], [c - 15, 0.055 * U]), gold(10, 9, 'ridge'));
  return R.finish({});
}
export function moonRod() {
  const R = bar(0.1, 0.42), c = 0.05 * U, silver = { color: hex('#8d9296'), rough: 1.2, grain: 9 };
  R.add(line([c, 0.41 * U, 7], [c, 0.045 * U, 6]), { h: 13, bevel: 7, profile: 'round', ...silver }).add(poly([c, 3], [c + 13, 0.055 * U], [c, 0.045 * U], [c - 13, 0.055 * U]), { h: 10, bevel: 8, profile: 'ridge', ...silver });
  return R.finish({});
}
export function sunHead() {
  const r = 0.115 * U, R = new Relief(Math.ceil(2 * r)), K = new Carving(R, new DOMMatrix().translate(r, r).scale(U), U, 'gold');
  for (let i = 0; i < 24; i++) { const a = i * 15 * D, l = (i % 2 ? 0.088 : 0.11) * U, p = (q, t) => [r + q * Math.sin(a + t), r - q * Math.cos(a + t)]; R.add(poly(p(0.05 * U, -0.13), p(l, 0), p(0.05 * U, 0.13)), { ...gold(8, 6, 'ridge'), z: 0 }); }
  R.add(disc(r, 0.058 * U), { ...gold(20, 34), z: 8 }); face(K, 0.057, 9, 'gold', 6);
  for (let k = 0; k < R.G.length; k++) if (R.C[k * 3] > 1.5 * R.C[k * 3 + 2]) { R.G[k] = 1; for (let i = 0; i < 3; i++) R.C[k * 3 + i] = GOLD[i] * Math.min(1, R.C[k * 3] / 190); }
  return R.finish({ hollow: 0.05, wide: 6 });
}
export function moonHead() {
  const r = 0.066 * U, R = new Relief(Math.ceil(2 * r)), K = new Carving(R, new DOMMatrix().translate(r, r).scale(U), U);
  face(K, 0.062, 4, 'white', 5); return R.finish({ hollow: 0.05, wide: 6 });
}

const HAND = 0.92, PLACE = 0.483, BIG = 0.113, SMALL = 0.094;            // half length, middle and radius of the small discs
/** Hand with stretched forefinger, pointing up; a Carving with units of about half its length. */
export function pointing(K) {
  K.part(poly([-0.33, 0.35], [0.33, 0.35], [0.4, 0.78], [-0.4, 0.78]), 45, 0.2, 60, 'gold').part(blob([-0.36, 0.38], [-0.38, -0.02], [-0.1, -0.12], [0.34, -0.08], [0.38, 0.36]), 75, 0.32, 62, 'gold');
  K.part(line([-0.2, 0.05, 0.13], [-0.2, -0.95, 0.085]), 60, 0.12, 84, 'gold'); for (const [x, y] of [[0.02, 0.02], [0.2, 0.06], [0.33, 0.12]]) K.part(line([x, y, 0.1], [x, y + 0.24, 0.08]), 42, 0.09, 118, 'gold'); K.part(line([-0.34, 0.3, 0.1], [-0.12, 0.12, 0.09], [0.06, 0.2, 0.08]), 42, 0.09, 136, 'gold');
}
export function hand() {
  const R = bar(0.27, 2 * HAND), c = 0.135 * U, m = HAND * U, iron = { color: paint(hex('#3a352f'), 0.2, 20, 20), rough: 1.4, grain: 9 };
  const y1 = m - PLACE * U, y2 = m + PLACE * U;
  const rail = (w, o) => { R.add(line([c, 0.13 * U, w], [c, 2 * m - 0.12 * U, w]), o); for (const [y, r] of [[y1, BIG + 0.009], [y2, SMALL + 0.009]]) R.add(x => { x.beginPath(); x.arc(c, y, r * U + w, 0, 7); x.fill(); }, o); };
  rail(9, { h: 9, bevel: 8, ...iron }); rail(4.5, { ...gold(9, 5), z: 9 });
  for (const [y, r] of [[y1, BIG + 0.004], [y2, SMALL + 0.004]]) R.add(x => { x.beginPath(); x.arc(c, y, r * U, 0, 7); x.fill(); }, { color: hex('#15161a'), z: 2, level: true });
  // pointing hand on a small dark ornament
  const K = new Carving(R, new DOMMatrix().translate(c, 0.1 * U).scale(0.085 * U), 0.085 * U, 'gold');
  R.add(line([c, 0.15 * U, 17], [c, 0.185 * U, 24], [c, 0.215 * U, 10]), { h: 12, bevel: 14, profile: 'round', z: 6, ...iron });
  pointing(K);
  for (let i = 0; i < 8; i++) { const a = i * 45 * D, l = (i % 2 ? 0.055 : 0.085) * U, sy = 2 * m - 0.088 * U, p = (q, t) => [c + q * Math.sin(a + t), sy - q * Math.cos(a + t)]; R.add(poly(p(0.02 * U, -0.45), p(l, 0), p(0.02 * U, 0.45)), { ...gold(13, 9, 'ridge'), z: 6 }); }
  R.add(x => { x.beginPath(); x.arc(c, 2 * m - 0.088 * U, 0.017 * U, 0, 7); x.fill(); }, { ...gold(12, 13), z: 12 });
  for (let k = 0; k < R.G.length; k++) if (R.A[k] > 0 && (k / R.w | 0) < 0.17 * U && R.C[k * 3] > 90) R.G[k] = 1;
  return R.finish({ hollow: 0.03, wide: 7 });
}
/** Rose over the axle, gold finger over the disc of the hours. */
export function fingers() {
  const R = bar(0.27, 2 * HAND), c = 0.135 * U, m = HAND * U, y2 = m + PLACE * U;
  for (let i = 0; i < 12; i++) { const a = i * 30 * D; R.add(oval(c + 21 * Math.cos(a), m + 21 * Math.sin(a), 13, 7, a), { ...gold(10, 7), z: 4 }); } R.add(x => { x.beginPath(); x.arc(c, m, 12, 0, 7); x.fill(); }, { ...gold(14, 11), z: 10 });
  R.add(line([c, y2 - SMALL * 1.06 * U, 5], [c, y2 - SMALL * 0.8 * U, 1.8]), gold(9, 5));
  return R.finish({});
}

/** Red pointer of the planet disc: hangs by its wavy lower end, so it stands upright. */
export function needle() {
  const R = bar(0.06, 2 * BIG), c = 0.03 * U, m = BIG * U, red = { h: 7, bevel: 4, profile: 'round', color: hex('#c22a20') }, tail = [];
  for (let i = 0; i <= 14; i++) tail.push([c + 4.5 * Math.sin(i * 0.95), m + 6 + i * 4.3, 4.6 - i * 0.24]);
  R.add(line([c, m, 4.5], [c, m - BIG * 0.8 * U, 2.6]), red).add(line(...tail), red).add(x => { x.beginPath(); x.arc(c, m, 7, 0, 7); x.fill(); }, { h: 8, bevel: 7, profile: 'round', z: 5, color: hex('#6b6f72') });
  return R.finish({});
}

// ---- small discs, at double size
const LATIN = { Sun: 'SOLL', Venus: 'VENVS', Mercury: 'MERCVR', Moon: 'LVNA', Saturn: 'SATVRN', Jupiter: 'IVPITER', Mars: 'MARS' };
const SIGIL = {                                // signs of the planets as strokes, in a box from -1 to 1
  Sun: x => { x.arc(0, 0, 0.75, 0, 7); x.moveTo(0.12, 0); x.arc(0, 0, 0.12, 0, 7); }, Moon: x => { x.arc(-0.1, 0, 0.8, -1.9, 1.9); x.moveTo(-0.36, -0.76); x.quadraticCurveTo(0.35, 0, -0.36, 0.76); },
  Mercury: x => { x.arc(0, -0.15, 0.4, 0, 7); x.moveTo(0, 0.25); x.lineTo(0, 1); x.moveTo(-0.32, 0.62); x.lineTo(0.32, 0.62); x.moveTo(-0.38, -1); x.quadraticCurveTo(0, -0.1, 0.38, -1); }, Venus: x => { x.arc(0, -0.38, 0.48, 0, 7); x.moveTo(0, 0.1); x.lineTo(0, 1); x.moveTo(-0.4, 0.55); x.lineTo(0.4, 0.55); },
  Mars: x => { x.arc(-0.18, 0.25, 0.55, 0, 7); x.moveTo(0.2, -0.16); x.lineTo(0.8, -0.8); x.moveTo(0.3, -0.85); x.lineTo(0.84, -0.84); x.lineTo(0.84, -0.3); }, Jupiter: x => { x.moveTo(-0.6, -0.6); x.quadraticCurveTo(0.2, -1.1, 0.05, -0.2); x.quadraticCurveTo(-0.1, 0.2, -0.65, 0.35); x.lineTo(0.7, 0.35); x.moveTo(0.35, -0.7); x.lineTo(0.35, 1); },
  Saturn: x => { x.moveTo(-0.3, -1); x.lineTo(-0.3, 0.7); x.moveTo(-0.65, -0.65); x.lineTo(0.15, -0.65); x.moveTo(-0.3, -0.1); x.bezierCurveTo(0.1, -0.5, 0.7, -0.1, 0.3, 0.4); x.quadraticCurveTo(0.1, 0.75, 0.5, 0.9); },
};
export function planets() {                    // first name at the top, the others follow anticlockwise
  const c = Math.round(BIG * U * F), R = new Relief(2 * c), k = c, G = { color: GOLD, gold: 0.85 };
  const up = (x, r, a, f) => { x.save(); x.translate(c + r * k * Math.sin(a * D), c - r * k * Math.cos(a * D)); x.rotate(a * D); f(x); x.restore(); };
  R.add(disc(c, c - 1), { h: 6, bevel: 6, color: NIGHT, rough: 1.5, grain: 20 });
  for (const r of [0.965, 0.79, 0.4]) R.add(x => ring(x, c, c, r * k + 1.5, r * k - 1.5), { ...G, h: 2, bevel: 1.5 });
  R.add(x => { x.lineWidth = 1.4; for (let i = 0; i < 28; i++) { const a = (i + 0.5) * 360 / 28 * D; x.beginPath(); x.moveTo(c + 0.4 * k * Math.sin(a), c - 0.4 * k * Math.cos(a)); x.lineTo(c + 0.965 * k * Math.sin(a), c - 0.965 * k * Math.cos(a)); x.stroke(); } }, G);
  R.add(x => { for (let i = 0; i < 28; i++) { const p = PLANETS[i % 7], a = -i * 360 / 28; up(x, 0.878, a, v => { v.scale(10.5, 10.5); v.lineWidth = 0.24; v.beginPath(); SIGIL[p](v); v.stroke(); }); up(x, 0.595, a, v => { v.rotate(-Math.PI / 2); v.font = '600 21px Cinzel'; const w = v.measureText(LATIN[p]).width; v.scale(Math.min(1, 68 / w), 1); write(LATIN[p], 21, 1)(v); }); } }, G);
  R.add(disc(c, 0.21 * k), { h: 4, bevel: 5, color: paint(hex('#7d2a25'), 0.2, 20, 20) }).add(x => ring(x, c, c, 0.225 * k, 0.2 * k), { ...G, h: 3, bevel: 3, profile: 'round' });
  R.add(x => { const T = 'HORAS PLANETARVM · '; [...T].forEach((l, i) => up(x, 0.3, i * 360 / T.length, write(l, 20))); }, G);
  return R.finish({});
}
export function sebes() {                      // stays upright; 24 below; the picture shows the mathematician
  const c = Math.round(SMALL * U * F), R = new Relief(2 * c), G = { color: GOLD, gold: 0.85 };
  R.add(disc(c, c - 1), { h: 6, bevel: 6, color: NIGHT, rough: 1.5, grain: 20 });
  for (const r of [0.96, 0.72]) R.add(x => ring(x, c, c, r * c + 1.6, r * c - 1.6), { ...G, h: 2, bevel: 1.5 });
  R.add(x => { for (let h = 1; h <= 24; h++) { const a = (180 + 15 * h) * D; x.save(); x.translate(c + 0.838 * c * Math.sin(a), c - 0.838 * c * Math.cos(a)); x.rotate(a); write(h, 25, 1)(x); x.restore(); } }, G);
  R.add(disc(c, 0.7 * c), { color: paint(hex('#5d6660'), 0.3, 40, 40) });
  const K = new Carving(R, new DOMMatrix().translate(c, c + 0.18 * c).scale(0.62 * c), 0.62 * c, 'dark'), round = f => x => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.arc(c, c, 0.695 * c, 0, 7); x.clip(); x.setTransform(K.M); f(x); };
  K.part(round(blob([-0.3, 0.05], [0.3, 0.05], [0.8, 0.3], [0.95, 1.1], [-0.95, 1.1], [-0.8, 0.3])), 50, 0.3, 4, 'dark').part(round(blob([-0.42, 0.08], [0, 0.0], [0.42, 0.08], [0.4, 0.24], [0, 0.32], [-0.4, 0.24])), 30, 0.1, 40, 'white').head(0, -0.36, { r: 0.36, beard: true, z: 40 });
  return R.finish({ hollow: 0.04, wide: 8 });
}
