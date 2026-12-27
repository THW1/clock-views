// === CONTEXT ===
// Purpose:     Draws the upper front of the Prague clock and its moving figures: niches, windows, roof, Vanity, Miser, Death and
//              Turk in parts, twelve apostles, rooster.
// Decisions:   Places, colours and attitudes after photos on Wikimedia Commons ("Prague orloj - details.jpg", "Lascar Pražský orloj
//              (4502252142).jpg", "Smrtka a turek Prazsky orloj.jpg", "Sochy marnivec a lakomec Prazsky orloj.jpg"), not traced.
//              What moves is a part of its own, drawn around its joint: limb() puts the joint at a given pixel.
//              Attributes of the apostles as listed on kudyznudy.cz; their clothes and faces are invented.
// Constraints: Browser only; run by build/bake.mjs.
// Invariants:  Joints, sizes and places must match pragueLayers() in core/scene.mjs. The windows are holes: the apostles pass
//              behind them, so orlojTop must cover the wall for 1.2 to both sides.
// Related:     core/scene.mjs (places), core/show.mjs (motion), art/prague-calendar.js (niches, leaves, person)
// === END CONTEXT ===
import { Relief, hex, fbm, noise, limb as stroke, paint } from './relief.js';
import { blob, poly, oval, line, bend } from './carve.js';
import { Painting } from './prague-figures.js';
import { niches, leaves, person, plinth, old, SAND } from './prague-calendar.js';

const U = 860, Q = 0.47 * U, BONE = '#c6bb94', EYES = '#a99478';
const kit = (W, H, y0) => {                    // drawing in plate radii, the middle of the picture at height y0
  const X = x => W / 2 + x * U, Y = y => H / 2 - (y - y0) * U, R = new Relief(W, H);
  const box = (x0, y0, x1, y1) => x => x.fillRect(X(x0), Y(y1), (x1 - x0) * U, (y1 - y0) * U), form = (...p) => x => { x.beginPath(); p.forEach(([u, v]) => x.lineTo(X(u), Y(v))); x.closePath(); x.fill(); };
  const stone = (h, bevel, o = {}) => ({ h, bevel, color: old, rough: 3, grain: 36, z: 0, level: true, ...o }), roll = (h, bevel, o = {}) => stone(h, bevel, { profile: 'round', ...o });
  return { R, X, Y, box, form, stone, roll };
};
const PEOPLE = { people: [1.42, 1.78], shafts: [1.23, 1.6, 1.97], near: 1.2, far: 2.0, up: 0.53 };

/** Wall and niches beside and below the dial. */
export function orlojFrame() {
  const k = kit(3526, 2408, -0.1), { R, X, Y, box, stone, roll } = k;
  R.add(box(-1.22, -1.5, 1.22, 1.32), stone(8, 8));
  R.cut(x => { for (let j = -3; j < 5; j++) { x.fillRect(X(-1.22), Y(j * 0.36) - 2, 2.44 * U, 4); for (let i = -3; i < 4; i++) x.fillRect(X((i + (j & 1) / 2) * 0.62), Y((j + 1) * 0.36), 4, 0.36 * U); } }, 6, 2, 0.2);
  niches(k, { ...PEOPLE, low: -1.6, high: 1.5 });
  for (const [y0, y1, h, z] of [[-1.44, -1.36, 34, 30], [-1.5, -1.44, 22, 16]]) R.add(box(-2.03, y0, 2.03, y1), roll(h, 0.03 * U, { z }));
  return R.finish({ hollow: 0.045, wide: 18, worn: hex('#a9987b'), wear: 0.18 });
}

/** Wall with the two windows and the rooster's niche, under the bent roof. */
export function orlojTop() {
  const k = kit(3526, 2666, 2.85), { R, X, Y, box, form, stone, roll } = k, PALE = hex('#a29682'), PLASTER = hex('#b79d82'), COPPER = hex('#5a8f7c');
  const pale = (x, y) => { const f = 0.62 + 0.4 * fbm(x / 140, y / 110, 4) + 0.24 * fbm(x / 14, y / 12, 3); return PALE.map(v => v * f); };
  niches(k, { ...PEOPLE, low: 1.2, high: 2.42 });
  R.add(form([-1.2, 1.58], [-1.2, 2.6], [-1.06, 3.2], [-0.6, 3.6], [0.6, 3.6], [1.06, 3.2], [1.2, 2.6], [1.2, 1.58]), stone(9, 9, { color: pale }));
  R.cut(x => { for (let j = 0; j < 7; j++) { const y = 1.66 + j * 0.27, w = j < 4 ? 1.19 : 1; x.fillRect(X(-w), Y(y) - 2, 2 * w * U, 3); for (let i = -2; i < 3; i++) x.fillRect(X((i + (j & 1) / 2) * 0.5 + 0.1), Y(y + 0.27), 3, 0.27 * U); } }, 4, 2, 0.16);
  R.add(box(-1.22, 1.2, 1.22, 1.6), stone(9, 9, { z: 4 }));
  for (const [x, y0, y1, h, z] of [[1.0, 1.585, 1.655, 40, 26], [0.96, 1.54, 1.585, 22, 14]]) R.add(box(-x, y0, x, y1), roll(h, 0.026 * U, { z }));
  // windows
  for (const e of [-0.56, 0.56]) { R.add(box(e - 0.285, 1.735, e + 0.285, 2.405), stone(20, 8, { z: 9, color: pale })).add(box(e - 0.25, 1.77, e + 0.25, 2.37), stone(-10, 14, { z: 29, color: pale })).add(box(e - 0.3, 1.715, e + 0.3, 1.755), roll(24, 12, { z: 18, color: pale })); }
  // niche of the rooster
  R.add(form([-0.215, 2.5], [0.215, 2.5], [0.215, 2.92], [0.1, 3.02], [0, 3.16], [-0.1, 3.02], [-0.215, 2.92]), stone(24, 10, { z: 9, color: pale }));
  R.add(form([-0.165, 2.545], [0.165, 2.545], [0.165, 2.9], [0.07, 2.98], [0, 3.06], [-0.07, 2.98], [-0.165, 2.9]), stone(-26, 16, { z: 28, color: (x, y) => pale(x, y).map(v => v * 0.3) }));
  R.add(box(-0.23, 2.485, 0.23, 2.535), roll(26, 14, { z: 24, color: pale }));
  leaves(R, [[0, 3.2, 0.7, 0]].map(([a, b, s, t]) => [X(a), Y(b), s, t]), 30);
  // angel with a scroll, stone
  const A = new Painting(R, new DOMMatrix().translate(X(0), Y(1.99)).scale(0.36 * U), 0.36 * U, '#857b68', null, 1), S = '#857b68';
  for (const f of [false, true]) A.sub(f ? -0.16 : 0.16, -0.34).wing(0, 0, 0.62, f ? 62 : -62, { flip: f, z: 12, n: 6, spread: 34 });
  A.part(blob([-0.3, -0.42], [0.3, -0.42], [0.42, 0.1], [0.4, 0.86], [-0.4, 0.86], [-0.42, 0.1]), 60, 0.22, 26).lines([[[-0.1, -0.2], [-0.2, 0.3], [-0.16, 0.8]], [[0.14, -0.2], [0.22, 0.3], [0.2, 0.8]], [[0.02, 0.2], [0.04, 0.5], [0, 0.82]]], 0.026, 11);
  A.part(poly([-0.44, 0.34], [0.4, -0.02], [0.48, 0.2], [-0.36, 0.56]), 26, 0.05, 84, '#978c77').arm([-0.26, -0.3], [-0.46, 0.06], [-0.26, 0.4], { z: 70, sleeve: S }).arm([0.26, -0.3], [0.5, 0.0], [0.36, 0.18], { z: 70, sleeve: S }).part(oval(-0.24, 0.44, 0.07, 0.07), 28, 0.06, 100, S).part(oval(0.345, 0.2, 0.07, 0.07), 28, 0.06, 100, S); A.head(0, -0.62, { r: 0.18, z: 74, hair: 'long', tone: S, hairColor: S, eyes: S, look: -5 });
  // roof: plaster vault between the round arch and the bent outline, copper on its edge
  const outline = [...bend([0, 4.16, 0], [-0.16, 3.93], [-0.52, 3.8, 0], 10), ...bend([-0.52, 3.8, 0], [-1.12, 3.6], [-1.3, 3.05, 0], 14), ...bend([-1.3, 3.05, 0], [-1.4, 2.76], [-2.0, 2.5, 0], 12)].map(([a, b]) => [a, b]), mirror = l => l.map(([a, b]) => [-a, b]).reverse();
  const arch = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * i / 40; return [-1.02 * Math.cos(a), 2.72 + 0.86 * Math.sin(a)]; }), inner = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * i / 40; return [-0.92 * Math.cos(a), 2.72 + 0.7 * Math.sin(a)]; });
  const plaster = d => (x, y) => { const f = d * (0.72 + 0.36 * fbm(x / 170, y / 120, 4) + 0.14 * fbm(x / 9, y / 9, 3)); return PLASTER.map(v => v * f); };
  R.add(form(...arch, [1.02, 2.5], [0.92, 2.62], ...inner.slice().reverse(), [-0.92, 2.62], [-1.02, 2.5]), stone(26, 30, { z: 22, color: plaster(0.62) }));                    // underside
  R.add(form(...mirror(outline), ...outline.slice(1), [-1.98, 2.36], [-1.52, 2.1], [-1.1, 2.24], [-1.06, 2.5], ...arch, [1.06, 2.5], [1.1, 2.24], [1.52, 2.1], [1.98, 2.36]), stone(30, 26, { z: 48, color: plaster(1) }));
  for (const s of [-1, 1]) R.add(form([s * 1.98, 2.38], [s * 1.52, 2.1], [s * 1.1, 2.24], [s * 1.08, 2.46], [s * 1.5, 2.4]), stone(-14, 16, { z: 76, color: plaster(0.66) }));   // underside of the ends
  R.cut(x => { for (const l of [outline, mirror(outline)]) { x.lineWidth = 7; x.beginPath(); l.forEach(([a, b]) => x.lineTo(X(a), Y(b - 0.075))); x.stroke(); } x.beginPath(); arch.forEach(([a, b]) => x.lineTo(X(a * 1.03), Y(2.72 + (b - 2.72) * 1.035))); x.stroke(); }, 9, 4, 0.2);
  const copper = { h: 22, bevel: 12, profile: 'round', color: (x, y) => COPPER.map(v => v * (0.6 + 0.7 * fbm(x / 30, y / 40, 4))), rough: 3, grain: 14, z: 72, level: true };
  for (const l of [outline, mirror(outline)]) R.add(x => stroke(x, l.map(([a, b]) => [X(a), Y(b), 14])), copper);
  for (const s of [-1, 1]) for (let i = 1; i < 12; i++) { const j = i * 3 - 1, [a, b] = outline[Math.min(j, outline.length - 1)]; R.add(x => { for (const [u, v, r] of [[0, 0.045, 0.02], [-0.022, 0.03, 0.015], [0.022, 0.03, 0.015], [0, 0.015, 0.012]]) { x.beginPath(); x.arc(X(s * a + u), Y(b + v), r * U, 0, 7); x.fill(); } }, { ...copper, z: 78 }); }
  R.add(x => stroke(x, [[X(0), Y(4.12), 18], [X(0), Y(4.3), 9], [X(0), Y(4.36), 3]]), { ...copper, z: 80 }).add(oval(X(0), Y(4.25), 26, 14), { ...copper, z: 84 });
  for (const e of [-0.56, 0.56]) R.hole(box(e - 0.21, 1.795, e + 0.21, 2.345));
  return R.finish({ hollow: 0.045, wide: 20, worn: hex('#b5a68a'), wear: 0.12 });
}

/** Darkness behind a window or a door. */
export function shade() { const R = new Relief(64); R.add(x => x.fillRect(0, 0, 64, 64), { color: (x, y) => [22 + 10 * y / 64, 18 + 7 * y / 64, 15 + 5 * y / 64] }); return R.finish({ hollow: 0, wide: 2 }); }

/** Sliding pane of blue glass with white stars, in lead. */
export function pane() {
  const W = 388, H = 500, R = new Relief(W, H), GLASS = hex('#6f8fc4'), w = W / 5, h = H / 6;
  R.add(x => x.fillRect(0, 0, W, H), { color: (x, y) => { const f = 0.62 + 0.3 * noise(Math.floor(x / w) * 7.3, Math.floor(y / h) * 3.1) + 0.3 * fbm(x / 40, y / 50, 3); return GLASS.map(v => v * f); }, h: 4, bevel: 3 });
  R.add(x => { for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) { const m = (i + 0.5) * w, n = (j + 0.5) * h; x.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 9 : 25, a = k * Math.PI / 4; x.lineTo(m + r * Math.sin(a), n - r * Math.cos(a)); } x.fill(); } }, { h: 2, bevel: 3, color: hex('#d4dbe4') });
  R.add(x => { for (let i = 0; i <= 5; i++) x.fillRect(i * w - 2.5, 0, 5, H); for (let j = 0; j <= 6; j++) x.fillRect(0, j * h - 2.5, W, 5); }, { h: 5, bevel: 2.5, profile: 'round', color: hex('#2e3134') });
  return R.finish({ hollow: 0.02, wide: 5 });
}

/** A moving part: its joint is at pixel [ax, ay]; units as on the figure it belongs to. */
function limb(w, h, ax, ay, f, q = Q) { const R = new Relief(w, h); f(new Painting(R, new DOMMatrix().translate(ax, ay).scale(q), q, 'white', null, 1)); return R.finish({ hollow: 0.045, wide: 9 }); }
const fist = (K, x, y, z, c = 'skin') => { K.part(oval(x, y, 0.062, 0.056), 28, 0.05, z, c); return K.lines([-0.03, 0, 0.03].map(d => [[x + d, y - 0.04], [x + d + 0.004, y + 0.035]]), 0.01, 6); };

// Vanity with his mirror
export const vain = () => person(516, 860, 8, K => {
  plinth(K);
  K.part(blob([-0.2, -0.56], [0.24, -0.58], [0.4, -0.1], [0.38, 0.8], [0.1, 0.86], [-0.3, 0.7], [-0.34, 0.0]), 34, 0.16, 6, 'wine').lines([[[0.28, -0.4], [0.34, 0.2], [0.28, 0.82]], [[0.2, -0.3], [0.24, 0.3], [0.18, 0.84]], [[-0.26, 0.1], [-0.28, 0.4], [-0.22, 0.7]]], 0.022, 11);
  K.leg([-0.08, 0.3], [-0.1, 0.58], [-0.14, 0.84], { z: 30, hose: 'skin', toe: -1 }).leg([0.08, 0.3], [0.1, 0.58], [0.08, 0.84], { z: 32, hose: 'skin' }); for (const [a, b] of [[-0.12, -0.14], [0.095, 0.08]]) K.part(line([a, 0.6, 0.075], [b, 0.83, 0.058]), 34, 0.07, 48, 'hide').part(line([a - 0.06, 0.59, 0.03], [a + 0.06, 0.59, 0.03]), 22, 0.03, 66, 'brown');
  K.skirt([0, -0.1], 0.19, [-0.27, 0.26, 0.4], { color: '#3f7370', z: 44, n: 6 }).torso([0, -0.54], [0, -0.06], { w: 0.23, v: 0.19, color: '#3f7370', z: 54 }).part(line([-0.18, -0.09, 0.026], [0.18, -0.09, 0.026]), 16, 0.026, 96, 'gold').part(blob([-0.2, -0.6], [0.2, -0.6], [0.26, -0.44], [0.08, -0.46], [0, -0.36], [-0.08, -0.46], [-0.26, -0.44]), 24, 0.06, 92, 'wine');
  K.arm([-0.22, -0.46], [-0.36, -0.2], [-0.48, -0.32], { z: 90, sleeve: '#3f7370' });
});
export const vainHead = () => limb(200, 240, 100, 197, K => {
  K.part(line([0, 0.02, 0.075], [0, -0.08, 0.07]), 30, 0.07, 30, 'skin').head(0, -0.15, { r: 0.13, hair: 'long', look: -10, z: 50, eyes: EYES, hairColor: 'dark' }).lines([[[-0.06, -0.08], [0, -0.1], [0.05, -0.07]]], 0.02, 8);
  K.part(blob([-0.16, -0.24], [-0.18, -0.36], [0, -0.42], [0.17, -0.36], [0.15, -0.24], [0, -0.27]), 34, 0.09, 88, 'wine').part(line([-0.16, -0.25, 0.028], [0, -0.28, 0.03], [0.15, -0.25, 0.028]), 22, 0.028, 102, 'rose').part(oval(-0.08, -0.35, 0.034, 0.034), 20, 0.03, 122, 'gold');
});
export const vainMirror = () => limb(300, 420, 236, 262, K => {
  K.grow(line([0, 0, 0.09], [-0.06, 0.2, 0.075]), 40, 0.08, 20, '#3f7370').part(line([-0.06, 0.2, 0.075], [-0.28, 0.02, 0.05]), 34, 0.07, 32, '#3f7370').part(line([-0.33, 0.14, 0.02], [-0.33, -0.16, 0.018]), 22, 0.02, 40, 'gold');
  K.part(oval(-0.33, -0.36, 0.145, 0.205), 24, 0.03, 44, 'gold').part(oval(-0.33, -0.36, 0.115, 0.172), 8, 0.12, 50, 'steel').lines([[[-0.4, -0.3], [-0.36, -0.42], [-0.28, -0.48]]], 0.014, 5); fist(K, -0.32, 0.0, 56);
});

// Miser with purse and stick
export const miser = () => person(516, 860, 8, K => {
  plinth(K); K.leg([-0.08, 0.6], [-0.1, 0.72], [-0.12, 0.84], { z: 10, hose: 'dark', toe: -1 }).leg([0.08, 0.6], [0.1, 0.72], [0.12, 0.84], { z: 12, hose: 'dark' });
  K.skirt([0, -0.12], 0.2, [-0.3, 0.3, 0.78], { color: '#4d3f30', z: 24, n: 7 }).torso([0, -0.54], [0, -0.08], { w: 0.25, v: 0.2, color: '#4d3f30', z: 40 }).part(blob([0.0, -0.1], [0.12, -0.12], [0.13, 0.76], [0.0, 0.78]), 18, 0.05, 70, 'night').lines([[[0.05, 0], [0.07, 0.4], [0.06, 0.74]]], 0.02, 9);
  K.part(blob([-0.26, -0.56], [0, -0.62], [0.26, -0.56], [0.3, -0.36], [0.06, -0.42], [-0.02, -0.34], [-0.3, -0.36]), 30, 0.08, 84, '#6b5638').arm([-0.23, -0.46], [-0.32, -0.18], [-0.1, -0.24], { z: 92, sleeve: '#4d3f30' });
});
export const miserHead = () => limb(240, 240, 120, 197, K => {
  K.part(line([0, 0.02, 0.075], [0, -0.08, 0.07]), 30, 0.07, 30, 'skin').head(0, -0.15, { r: 0.13, look: 6, z: 50, eyes: EYES, hairColor: 'dark' }).lines([[[-0.05, -0.12], [-0.06, -0.08], [-0.04, -0.05]], [[0.07, -0.12], [0.08, -0.08], [0.06, -0.05]]], 0.012, 7);
  K.part(blob([-0.14, -0.24], [-0.13, -0.4], [0, -0.44], [0.13, -0.4], [0.14, -0.24]), 36, 0.09, 88, 'dark').part(oval(0, -0.235, 0.27, 0.052), 24, 0.045, 100, 'dark');
});
export const miserPurse = () => limb(140, 260, 70, 61, K => {
  K.part(line([-0.02, 0.0, 0.012], [0, 0.12, 0.012]), 14, 0.012, 20, 'brown').part(blob([-0.05, 0.12], [0.05, 0.12], [0.13, 0.3], [0.08, 0.42], [-0.08, 0.42], [-0.13, 0.3]), 48, 0.13, 26, '#7a4a30').part(line([-0.055, 0.14, 0.022], [0.055, 0.14, 0.022]), 18, 0.022, 60, 'gold').lines([[[-0.03, 0.17], [-0.06, 0.28], [-0.05, 0.38]], [[0.03, 0.17], [0.06, 0.28], [0.05, 0.38]]], 0.014, 7); fist(K, 0, 0, 60, 'skin');
});
export const miserStick = () => limb(200, 640, 57, 148, K => {
  K.part(line([0.18, 0.18, 0.022], [0.12, 1.16, 0.017]), 24, 0.022, 26, 'wood').grow(line([0, 0, 0.09], [0.1, 0.2, 0.078]), 40, 0.08, 20, '#4d3f30').part(line([0.1, 0.2, 0.075], [0.18, 0.28, 0.05]), 32, 0.07, 34, '#4d3f30'); fist(K, 0.19, 0.3, 58, 'skin');
});

// Death with rope and hourglass
export const death = () => person(516, 860, 8, K => {
  plinth(K); K.part(blob([0.0, -0.58], [0.26, -0.54], [0.36, -0.1], [0.34, 0.8], [0.06, 0.84], [0.04, 0.2]), 34, 0.14, 6, 'blue').lines([[[0.18, -0.4], [0.24, 0.2], [0.18, 0.8]], [[0.28, -0.2], [0.3, 0.3], [0.27, 0.78]]], 0.022, 11);
  const bone = (pts, z) => { K.part(line(...pts), 30, 0.04, z, BONE); for (const [a, b, r] of [pts[0], pts.at(-1)]) K.part(oval(a, b, r * 1.55, r * 1.35), 30, r * 1.3, z + 8, BONE); };
  bone([[-0.12, 0.06, 0.036], [-0.16, 0.24, 0.03], [-0.12, 0.42, 0.04]], 36); bone([[-0.12, 0.47, 0.036], [-0.07, 0.64, 0.026], [-0.03, 0.8, 0.034]], 34); bone([[0.12, 0.06, 0.036], [0.17, 0.24, 0.03], [0.18, 0.4, 0.04]], 40); bone([[0.18, 0.46, 0.036], [0.16, 0.64, 0.026], [0.12, 0.8, 0.034]], 38);
  K.part(line([-0.03, 0.83, 0.04], [-0.14, 0.87, 0.026]), 26, 0.036, 40, BONE).part(line([0.12, 0.83, 0.04], [0.0, 0.88, 0.026]), 26, 0.036, 44, BONE);
  K.part(blob([-0.17, -0.06], [-0.04, 0.0], [0.04, 0.0], [0.17, -0.06], [0.13, 0.12], [0.03, 0.08], [-0.03, 0.08], [-0.13, 0.12]), 36, 0.07, 46, BONE); for (const s of [-1, 1]) K.part(oval(0.08 * s, 0.03, 0.036, 0.028), -10, 0.02, 74, 'dark');
  for (let i = 0; i < 9; i++) K.part(oval(0, -0.52 + i * 0.062, 0.036, 0.026), 26, 0.024, 44, BONE);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const w = 0.15 + 0.05 * Math.sin((i + 1) / 7 * Math.PI) - (i > 4 ? 0.03 * (i - 4) : 0), y = -0.5 + i * 0.054; K.part(line(...bend([0, y, 0.013], [s * w * 1.35, y - 0.02], [s * w * 0.9, y + 0.1, 0.012], 8), ...(i < 5 ? bend([s * w * 0.9, y + 0.1, 0.012], [s * w * 0.5, y + 0.14], [s * 0.03, y + 0.07, 0.01], 6) : [])), 20, 0.013, 52 + i, BONE); }
  K.part(line([0, -0.5, 0.026], [0, -0.26, 0.02]), 20, 0.024, 76, BONE); for (const s of [-1, 1]) K.part(line([s * 0.02, -0.53, 0.02], [s * 0.22, -0.54, 0.024]), 24, 0.022, 72, BONE);
  K.part(line([0.04, -0.6, 0.05], [0.26, -0.5, 0.055], [0.3, -0.3, 0.04]), 26, 0.05, 70, 'blue');
});
export const deathHead = () => limb(200, 240, 100, 197, K => {
  for (let i = 0; i < 3; i++) K.part(oval(0, 0.04 - i * 0.05, 0.036, 0.028), 26, 0.024, 24, BONE);
  K.part(oval(0, -0.24, 0.15, 0.152), 46, 0.14, 40, BONE).part(blob([-0.1, -0.2], [0.1, -0.2], [0.09, -0.04], [0.05, 0.01], [-0.05, 0.01], [-0.09, -0.04]), 34, 0.08, 46, BONE);
  for (const s of [-1, 1]) K.part(oval(0.056 * s, -0.195, 0.042, 0.04, 0.2 * s), -16, 0.03, 80, '#1c1712'); K.part(poly([0, -0.15], [0.022, -0.1], [-0.022, -0.1]), -12, 0.015, 80, '#1c1712');
  K.lines([[[-0.07, -0.058], [0, -0.05], [0.07, -0.058]], ...[-0.05, -0.025, 0, 0.025, 0.05].map(u => [[u, -0.08], [u, -0.03]])], 0.012, 9);
});
/** From the eye in the wall down to the hand. */
export const rope = () => limb(40, 560, 20, 14, K => { K.part(line([0, 0, 0.012], [0, 1.338, 0.012]), 12, 0.012, 4, 'cream').lines(Array.from({ length: 32 }, (_, i) => [[-0.012, 0.03 + i * 0.041], [0.012, 0.045 + i * 0.041]]), 0.006, 4).part(oval(0, 0, 0.034, 0.034), 18, 0.02, 8, 'gold'); });
export const deathRope = () => limb(240, 200, 189, 54, K => {
  const bone = (pts, z) => { K.part(line(...pts), 30, 0.035, z, BONE); for (const [a, b, r] of [pts[0], pts.at(-1)]) K.part(oval(a, b, r * 1.5, r * 1.3), 28, r * 1.3, z + 6, BONE); };
  K.part(line([-0.26, 0.0, 0.028], [-0.26, 0.1, 0.032]), 22, 0.028, 18, 'gold');
  bone([[0, 0, 0.032], [-0.1, 0.12, 0.026], [-0.17, 0.24, 0.03]], 30); bone([[-0.17, 0.24, 0.028], [-0.22, 0.12, 0.022], [-0.26, 0.0, 0.026]], 40); for (let i = 0; i < 4; i++) K.part(line([-0.31, -0.05 + i * 0.026, 0.013], [-0.22, -0.045 + i * 0.026, 0.013]), 20, 0.013, 56 + i, BONE);
});
export const deathGlass = () => limb(240, 320, 60, 170, K => {
  const bone = (pts, z) => { K.part(line(...pts), 30, 0.035, z, BONE); for (const [a, b, r] of [pts[0], pts.at(-1)]) K.part(oval(a, b, r * 1.5, r * 1.3), 28, r * 1.3, z + 6, BONE); };
  bone([[0, 0, 0.032], [0.05, 0.12, 0.026], [0.08, 0.24, 0.03]], 24); bone([[0.08, 0.24, 0.028], [0.13, 0.14, 0.022], [0.18, 0.05, 0.026]], 34);
  const G = K.sub(0.21, -0.12, { turn: 6 }); G.part(blob([-0.07, -0.17], [0.07, -0.17], [0.075, -0.08], [0.012, 0], [0.075, 0.08], [0.07, 0.17], [-0.07, 0.17], [-0.075, 0.08], [-0.012, 0], [-0.075, -0.08]), 40, 0.07, 40, '#9fb0ac').part(blob([-0.055, 0.09], [0.055, 0.09], [0.062, 0.165], [-0.062, 0.165]), 16, 0.04, 70, '#a05a34');
  for (const y of [-0.19, 0.19]) G.part(line([-0.085, y, 0.024], [0.085, y, 0.024]), 28, 0.024, 60, 'gold'); for (const x of [-0.085, 0.085, 0.0]) G.part(line([x, -0.18, 0.011], [x, 0.18, 0.011]), 18, 0.011, x ? 64 : 84, 'gold');
  for (let i = 0; i < 4; i++) K.part(line([0.14, 0.0 + i * 0.026, 0.013], [0.23, 0.005 + i * 0.026, 0.013]), 20, 0.013, 100 + i, BONE);
});

// Turk with a lute
export const turk = () => person(516, 860, 8, K => {
  plinth(K); K.bare([0.0, 0.66], [0.02, 0.76], [0.08, 0.85], { z: 12 }).bare([-0.12, 0.66], [-0.1, 0.76], [-0.06, 0.86], { z: 14 });
  K.skirt([0, -0.1], 0.2, [-0.28, 0.26, 0.76], { color: '#8a5230', z: 24, n: 7 }).torso([0, -0.54], [0, -0.06], { w: 0.24, v: 0.2, color: 'green', z: 36 }).part(blob([-0.22, -0.1], [0.2, -0.14], [0.26, 0.06], [0.0, 0.18], [-0.26, 0.1]), 30, 0.1, 66, '#8a5230').part(line([-0.19, -0.12, 0.024], [0.19, -0.15, 0.024]), 16, 0.024, 98, 'gold');
  K.arm([0.22, -0.46], [0.36, -0.2], [0.42, -0.36], { z: 100, sleeve: 'green' });
  K.part(line([0.12, -0.24, 0.026], [0.5, -0.5, 0.022]), 24, 0.024, 124, 'wood').part(line([0.49, -0.5, 0.034], [0.5, -0.42, 0.02]), 22, 0.026, 128, 'wood').part(blob([-0.2, -0.04], [-0.16, -0.24], [0.02, -0.3], [0.2, -0.28], [0.14, -0.1], [0.0, 0.06], [-0.14, 0.08]), 40, 0.12, 128, 'straw').part(oval(0.03, -0.13, 0.042, 0.038), 4, 0.02, 170, 'dark').lines([[[-0.1, 0.0], [0.48, -0.5]], [[-0.08, 0.02], [0.49, -0.48]]], 0.007, 6);
  K.arm([-0.22, -0.46], [-0.3, -0.14], [-0.08, -0.1], { z: 172, sleeve: 'green' }).part(oval(0.42, -0.42, 0.05, 0.045), 24, 0.045, 150, 'skin');
});
export const turkHead = () => limb(220, 260, 110, 216, K => {
  K.part(line([0, 0.02, 0.075], [0, -0.08, 0.07]), 30, 0.07, 30, 'skin').head(0, -0.15, { r: 0.13, look: 4, beard: true, z: 50, eyes: EYES, hairColor: 'dark' });
  K.part(blob([-0.18, -0.24], [-0.21, -0.38], [0, -0.48], [0.21, -0.38], [0.18, -0.24], [0, -0.27]), 46, 0.12, 86, '#6f8a63').lines([[[-0.18, -0.28], [0, -0.42], [0.18, -0.38]], [[-0.19, -0.35], [-0.02, -0.46], [0.12, -0.44]], [[-0.12, -0.25], [0.06, -0.34], [0.19, -0.32]]], 0.016, 9).part(oval(0.05, -0.34, 0.045, 0.04), 24, 0.035, 132, 'gold');
});

/** Rooster of gilded metal; the wings are parts of their own. */
export const rooster = () => limb(260, 260, 130, 130, K => {
  K.color = 'gold';
  for (const [a, l] of [[-34, 0.8], [-16, 0.95], [0, 1], [16, 0.95], [34, 0.8]]) K.part(line([0, 0.1, 0.05], [0.5 * Math.sin(a / 57) * l, -0.36 * l, 0.07]), 26, 0.06, 4);
  for (const s of [-1, 1]) K.part(line([s * 0.1, 0.4, 0.04], [s * 0.11, 0.74, 0.03]), 26, 0.036, 20).part(line([s * 0.04, 0.78, 0.028], [s * 0.2, 0.78, 0.028]), 22, 0.028, 26);
  K.part(blob([0, -0.36], [0.24, -0.1], [0.3, 0.2], [0.14, 0.46], [-0.14, 0.46], [-0.3, 0.2], [-0.24, -0.1]), 62, 0.26, 24); for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) K.lines([[[i * 0.1 + (j % 2) * 0.05 - 0.05, -0.02 + j * 0.11], [i * 0.1 + (j % 2) * 0.05, 0.05 + j * 0.11], [i * 0.1 + (j % 2) * 0.05 + 0.05, -0.02 + j * 0.11]]], 0.018, 8);
  K.part(line([0, -0.2, 0.15], [0.01, -0.5, 0.1]), 46, 0.12, 50).part(oval(0.01, -0.58, 0.115, 0.115), 44, 0.1, 66).part(poly([-0.04, -0.58], [0.06, -0.58], [0.01, -0.45]), 24, 0.03, 108); for (const u of [-0.07, 0.0, 0.07]) K.part(line([u, -0.66, 0.036], [u * 1.3, -0.8, 0.024]), 24, 0.03, 70); for (const s of [-1, 1]) K.part(oval(0.01 + s * 0.055, -0.61, 0.018, 0.018), 8, 0.012, 108, 'dark');
}, 150);
const wing = s => () => limb(130, 130, 65 - s * 38.7, 48, K => { K.color = 'gold'; for (let i = 0; i < 5; i++) K.part(line([0, 0, 0.06], [s * (0.5 - i * 0.08), 0.16 + i * 0.09, 0.05], [s * (0.56 - i * 0.12), 0.24 + i * 0.09, 0.02]), 26, 0.05, 20 - i * 3); K.part(oval(0, 0.02, 0.09, 0.1), 30, 0.08, 26); }, 150);
export const wingRight = wing(1), wingLeft = wing(-1);

// ---- apostles. Full figure; behind the windows of Prague they are seen from the knees up
const holds = {
  key: K => K.part(line([0.2, -0.08, 0.02], [0.24, -0.6, 0.02]), 24, 0.02, 100, 'gold').part(x => { x.lineWidth = 0.034; x.beginPath(); x.arc(0.185, 0.02, 0.07, 0, 7); x.stroke(); }, 24, 0.017, 100, 'gold').part(poly([0.24, -0.62], [0.36, -0.6], [0.35, -0.46], [0.3, -0.5], [0.24, -0.47]), 22, 0.02, 100, 'gold'),
  axe: K => K.part(line([0.2, 0.2, 0.02], [0.27, -0.72, 0.02]), 24, 0.02, 100, 'wood').part(blob([0.26, -0.72], [0.4, -0.8], [0.44, -0.62], [0.4, -0.5], [0.26, -0.58]), 24, 0.04, 104, 'steel'),
  snake: K => K.part(blob([0.13, -0.5], [0.33, -0.5], [0.3, -0.36], [0.24, -0.32], [0.3, -0.2], [0.16, -0.2], [0.22, -0.32], [0.16, -0.36]), 34, 0.06, 100, 'gold').part(line(...bend([0.23, -0.48, 0.02], [0.34, -0.62], [0.22, -0.68, 0.02], 6), ...bend([0.22, -0.68, 0.02], [0.1, -0.76], [0.24, -0.84, 0.026], 6)), 22, 0.022, 96, 'leaf'),
  saltire: K => K.part(line([0.06, -0.78, 0.034], [0.46, 0.36, 0.034]), 26, 0.03, 92, 'wood').part(line([0.46, -0.78, 0.034], [0.06, 0.36, 0.034]), 26, 0.03, 98, 'wood'),
  cross: K => K.part(line([0.25, -0.94, 0.03], [0.25, 0.4, 0.03]), 26, 0.028, 96, 'wood').part(line([0.08, -0.68, 0.03], [0.42, -0.68, 0.03]), 26, 0.028, 98, 'wood'),
  club: K => K.part(line([0.22, 0.24, 0.024], [0.25, -0.3, 0.032], [0.28, -0.74, 0.06]), 30, 0.05, 100, 'wood'),
  book: K => K.part(poly([0.02, -0.3], [0.28, -0.4], [0.36, -0.12], [0.1, -0.02]), 26, 0.03, 100, 'wine').part(line([0.05, -0.27, 0.01], [0.13, -0.05, 0.01]), 12, 0.01, 122, 'gold').part(oval(0.21, -0.21, 0.03, 0.03), 16, 0.026, 122, 'gold').part(line([-0.3, 0.3, 0.018], [-0.36, -0.7, 0.012]), 22, 0.02, 90, 'steel').part(line([-0.42, -0.02, 0.018], [-0.26, -0.03, 0.018]), 20, 0.018, 96, 'gold'),
  spear: K => K.part(line([0.24, 0.5, 0.017], [0.28, -0.8, 0.017]), 24, 0.018, 98, 'wood').part(blob([0.28, -1.0], [0.325, -0.86], [0.28, -0.76], [0.235, -0.86]), 24, 0.03, 102, 'steel'),
  saw: K => K.part(poly([0.17, -0.8], [0.3, -0.8], [0.33, 0.16], [0.2, 0.16]), 16, 0.02, 98, 'steel').part(x => { x.beginPath(); for (let i = 0; i < 16; i++) { const y = -0.78 + i * 0.058, u = 0.172 + 0.03 * i / 16; x.moveTo(u + 0.01, y); x.lineTo(u - 0.026, y + 0.029); x.lineTo(u + 0.012, y + 0.058); } x.fill(); }, 14, 0.01, 98, 'steel').part(line([0.24, 0.2, 0.03], [0.29, 0.2, 0.03]), 24, 0.03, 100, 'wood'),
  boards: K => { for (let i = 0; i < 3; i++) K.part(poly([0.1 + i * 0.07, -0.62 + i * 0.05], [0.24 + i * 0.07, -0.66 + i * 0.05], [0.28 + i * 0.07, 0.08 + i * 0.03], [0.14 + i * 0.07, 0.12 + i * 0.03]), 20, 0.02, 88 + i * 8, i % 2 ? 'wood' : 'fawn'); },
  skin: K => K.part(blob([0.12, -0.34], [0.34, -0.36], [0.36, 0.0], [0.42, 0.4], [0.3, 0.34], [0.26, 0.5], [0.18, 0.36], [0.08, 0.42], [0.12, 0.0]), 26, 0.06, 98, 'pig').lines([[[0.2, -0.26], [0.2, 0.1], [0.16, 0.36]], [[0.28, -0.26], [0.3, 0.1], [0.34, 0.34]]], 0.018, 8).part(line([-0.24, -0.16, 0.012], [-0.3, -0.44, 0.02]), 20, 0.02, 98, 'steel'),
  scroll: K => K.part(poly([0.12, -0.52], [0.34, -0.56], [0.38, 0.0], [0.16, 0.04]), 14, 0.02, 98, 'cream').part(line([0.1, -0.53, 0.032], [0.36, -0.57, 0.032]), 28, 0.032, 102, 'cream').part(line([0.14, 0.05, 0.032], [0.4, 0.01, 0.032]), 28, 0.032, 102, 'cream').lines([0, 1, 2, 3, 4].map(i => [[0.17 + i * 0.006, -0.44 + i * 0.09], [0.32 + i * 0.006, -0.47 + i * 0.09]]), 0.01, 5),
  purse: K => K.part(blob([0.17, -0.2], [0.27, -0.2], [0.34, -0.04], [0.29, 0.1], [0.15, 0.1], [0.1, -0.04]), 44, 0.11, 100, '#7a5a30').part(line([0.17, -0.19, 0.02], [0.27, -0.19, 0.02]), 18, 0.02, 132, 'gold'),
  none: () => {},
};
/** robe, cloak and hair by name of a colour; look = turn of the head. */
export function apostle(K, { robe, cloak, hold = 'none', hair = 'hair', long = true, beard = true, bald = false, halo = true, look = 0 }) {
  K.bare([-0.08, 0.6], [-0.08, 0.72], [-0.1, 0.84], { z: 8, toe: -1 }).bare([0.08, 0.6], [0.08, 0.72], [0.1, 0.84], { z: 10 });
  if (halo) K.part(oval(0, -0.8, 0.235, 0.235), 8, 0.04, 2, 'gold').cut(x => { x.arc(0, -0.8, 0.2, 0, 7); }, 0.012, 5);
  K.skirt([0, -0.14], 0.19, [-0.27, 0.27, 0.78], { color: robe, z: 22, n: 6 }).torso([0, -0.54], [0, -0.1], { w: 0.24, v: 0.19, color: robe, z: 34 });
  K.part(blob([-0.24, -0.58], [-0.02, -0.62], [0.04, -0.4], [0.2, 0.02], [0.24, 0.34], [-0.06, 0.4], [-0.16, 0.74], [-0.33, 0.7], [-0.32, 0.0]), 36, 0.13, 60, cloak).lines([[[-0.14, -0.5], [-0.08, 0], [0.16, 0.28]], [[-0.2, -0.4], [-0.18, 0.1], [0.04, 0.34]], [[-0.26, -0.3], [-0.26, 0.2], [-0.22, 0.68]]], 0.022, 11);
  K.arm([-0.23, -0.46], [-0.32, -0.16], [-0.12, -0.18], { z: 84, sleeve: cloak }); holds[hold](K); K.arm([0.23, -0.46], [0.34, -0.14], [0.2, -0.2], { z: 118, sleeve: robe });
  K.head(0, -0.77, { r: 0.13, look, beard, hair: bald ? 'none' : long ? 'long' : 'short', z: 74, eyes: EYES, hairColor: hair });
}
const window_ = o => () => limb(320, 560, 160, 335, K => apostle(K, o), 0.38 * U);
export const peter = window_({ robe: 'blue', cloak: 'straw', hold: 'key', hair: 'grey', long: false }), matthias = window_({ robe: 'green', cloak: 'wine', hold: 'axe', look: -6 }), john = window_({ robe: 'red', cloak: 'moss', hold: 'snake', hair: 'fawn', beard: false, look: 5 }), andrew = window_({ robe: 'cream', cloak: 'blue', hold: 'saltire', hair: 'grey' }), philip = window_({ robe: 'wine', cloak: 'fawn', hold: 'cross', long: false, look: 4 }), james = window_({ robe: 'moss', cloak: 'red', hold: 'club', hair: 'brown' });
export const paul = window_({ robe: 'cream', cloak: 'red', hold: 'book', hair: 'dark', bald: true }), thomas = window_({ robe: 'slate', cloak: 'straw', hold: 'spear', hair: 'brown', look: -5 }), simon = window_({ robe: 'brown', cloak: 'green', hold: 'saw', hair: 'grey', long: false }), jude = window_({ robe: 'red', cloak: 'slate', hold: 'boards', look: 5 }), bartholomew = window_({ robe: 'moss', cloak: 'cream', hold: 'skin', hair: 'dark' }), barnabas = window_({ robe: 'blue', cloak: 'wine', hold: 'scroll', hair: 'fawn', look: -4 });
