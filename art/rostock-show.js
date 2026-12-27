// === CONTEXT ===
// Purpose:     Draws the gallery above the Rostock dial: niches with six apostles, two doors, Christ, and the six on the carousel.
// Decisions:   After a photo of 30 September 2019 (commons.wikimedia.org, "Astronomische Uhr St. Marien–Kirche Rostock.jpg") and the
//              report on the apostle works by E. Koch (University of Rostock, 2015). The gallery is drawn about twice as high as it is
//              and seen from the front, not from below; otherwise the figures would be too small to see. Clothes, faces and
//              attributes are invented, except Judas in blue and green with his purse, the others who walk in red.
// Constraints: Browser only; run by build/bake.mjs.
// Invariants:  Sizes and places match galleryLayers() in core/scene.mjs. The doors are holes at 0.42 to both sides.
// Related:     core/scene.mjs, core/show.mjs, art/prague-show.js (apostle)
// === END CONTEXT ===
import { Relief, hex, limb as stroke, noise } from './relief.js';
import { blob, poly, oval, line, bend } from './carve.js';
import { Painting } from './prague-figures.js';
import { apostle } from './prague-show.js';
import { oak, dark, gold } from './rostock.js';

const U = 860, F = 2, RED = hex('#7d2a25'), SKIN = '#b98a68';
const figure = (w, h, ax, ay, q, f) => { const R = new Relief(w, h); f(new Painting(R, new DOMMatrix().translate(ax, ay).scale(q), q, 'white', null, 1), R); return R.finish({ hollow: 0.045, wide: 9 }); };

export function gallery() {
  const W = 2150, H = 946, y0 = 1.75, X = x => W / 2 + x * U, Y = y => H / 2 - (y - y0) * U, R = new Relief(W, H);
  const box = (a, b, c, d) => x => x.fillRect(X(a), Y(d), (c - a) * U, (d - b) * U), wood = (h, bevel, o = {}) => ({ h, bevel, color: oak, rough: 1.4, grain: 20, z: 0, level: true, ...o }), roll = (h, bevel, o = {}) => wood(h, bevel, { profile: 'round', ...o });
  R.add(box(-1.22, 1.24, 1.22, 2.06), wood(8, 6));
  // arch with its opening: niche or door
  const opening = (m, w, top) => x => { x.beginPath(); x.moveTo(X(m - w), Y(1.335)); x.lineTo(X(m - w), Y(top - w)); x.arc(X(m), Y(top - w), w * U, Math.PI, 0); x.lineTo(X(m + w), Y(1.335)); x.fill(); };
  const places = [-1.06, -0.86, -0.66, -0.42, 0.42, 0.66, 0.86, 1.06];
  for (const m of places) { const door = Math.abs(m) < 0.5, w = door ? 0.1 : 0.078; R.add(opening(m, w + 0.02, 1.735), { ...gold(12, 6), z: 8, level: true }).add(opening(m, w + 0.009, 1.722), wood(14, 6, { z: 10, color: dark(oak) })); if (!door) R.add(opening(m, w, 1.71), wood(-22, 10, { z: 22, color: hex('#23282c') })); }
  for (const m of [-1.17, -0.96, -0.76, -0.545, -0.295, 0.295, 0.545, 0.76, 0.96, 1.17]) {            // herms between the arches
    R.add(x => { x.beginPath(); x.moveTo(X(m) - 26, Y(1.72)); x.lineTo(X(m) + 26, Y(1.72)); x.lineTo(X(m) + 17, Y(1.34)); x.lineTo(X(m) - 17, Y(1.34)); x.fill(); }, wood(24, 9, { z: 10 })).add(x => { x.beginPath(); x.moveTo(X(m) - 17, Y(1.7)); x.lineTo(X(m) + 17, Y(1.7)); x.lineTo(X(m) + 10, Y(1.37)); x.lineTo(X(m) - 10, Y(1.37)); x.fill(); }, wood(-8, 6, { z: 34, color: dark(oak) }));
    R.add(x => { for (let i = 0; i < 4; i++) stroke(x, bend([X(m), Y(1.4 + i * 0.075), 3], [X(m) + (i % 2 ? 17 : -17), Y(1.43 + i * 0.075)], [X(m), Y(1.465 + i * 0.075), 3], 8)); }, gold(6, 3)).add(box(m - 0.037, 1.715, m + 0.037, 1.752), roll(26, 9, { z: 16 }));
  }
  // carved spandrels, bands and cornice
  R.add(x => { for (const m of places) for (const s of [-1, 1]) { const a = m + s * 0.066; stroke(x, bend([X(a + s * 0.02), Y(1.7), 4], [X(a + s * 0.05), Y(1.77)], [X(a - s * 0.03), Y(1.752), 3], 10)); stroke(x, bend([X(a), Y(1.735), 3], [X(a - s * 0.012), Y(1.71)], [X(a + s * 0.018), Y(1.708), 3], 8)); } }, { ...gold(7, 4), z: 9, level: true });
  for (const [a, b, h, z, c] of [[1.2, 1.24, 30, 30, oak], [1.24, 1.262, 12, 22, RED], [1.262, 1.288, 22, 24, oak], [1.288, 1.3, 8, 18, hex('#c8bfae')], [1.3, 1.338, 34, 26, oak], [1.752, 1.79, 24, 20, oak], [1.79, 1.806, 10, 14, RED], [1.806, 1.9, 8, 10, dark(oak)], [1.9, 1.925, 22, 26, oak], [1.925, 1.938, 10, 24, RED], [1.938, 2.0, 32, 34, oak], [2.0, 2.05, 38, 46, oak]]) R.add(box(-1.235, a, 1.235, b), roll(h, Math.min(20, (b - a) * U * 0.45), { z, color: c }));
  R.add(x => { for (let i = 0; i < 58; i++) x.fillRect(X(-1.2 + i * 0.0418), Y(1.888), 17, 22); }, roll(16, 5, { z: 18 })).add(x => { for (let i = 0; i < 58; i++) { x.beginPath(); x.arc(X(-1.19 + i * 0.0418), Y(1.832), 5.5, 0, 7); x.fill(); } }, { ...gold(7, 5), z: 18, level: true });
  // middle: panel behind Christ under a canopy, round step in front
  R.add(box(-0.235, 1.338, 0.235, 1.95), wood(16, 8, { z: 14, color: dark(oak) })).add(x => { x.beginPath(); x.moveTo(X(-0.19), Y(1.34)); x.lineTo(X(-0.19), Y(1.78)); x.arc(X(0), Y(1.78), 0.19 * U, Math.PI, 0); x.lineTo(X(0.19), Y(1.34)); x.fill(); }, wood(-10, 12, { z: 30, color: hex('#2c3740') }));
  R.add(x => { for (let i = 0; i < 24; i++) { const a = Math.PI * (i + 0.5) / 24, c = [X(0), Y(1.78)]; stroke(x, [[c[0] - 0.1 * U * Math.cos(a), c[1] - 0.1 * U * Math.sin(a), 2], [c[0] - (i % 2 ? 0.17 : 0.15) * U * Math.cos(a), c[1] - (i % 2 ? 0.17 : 0.15) * U * Math.sin(a), 4]]); } }, { ...gold(5, 4), z: 22, level: true });
  R.add(x => { x.beginPath(); x.moveTo(X(-0.27), Y(1.95)); x.lineTo(X(-0.17), Y(2.1)); x.lineTo(X(0.17), Y(2.1)); x.lineTo(X(0.27), Y(1.95)); x.fill(); }, wood(40, 14, { z: 50 })).add(box(-0.29, 1.93, 0.29, 1.968), roll(44, 14, { z: 56 })).add(box(-0.28, 1.968, 0.28, 1.98), { ...roll(12, 4, { z: 80, color: RED }) }).add(box(-0.19, 2.085, 0.19, 2.12), roll(30, 12, { z: 60 }));
  R.add(x => { for (let i = -5; i <= 5; i++) { x.beginPath(); x.arc(X(i * 0.05), Y(1.925), 0.019 * U, 0, Math.PI); x.fill(); } }, { ...gold(16, 8), z: 58, level: true });
  R.add(x => { x.beginPath(); x.moveTo(X(-0.56), Y(1.338)); x.quadraticCurveTo(X(0), Y(1.2), X(0.56), Y(1.338)); x.fill(); }, wood(30, 8, { z: 34 })).add(x => stroke(x, bend([X(-0.56), Y(1.332), 7], [X(0), Y(1.198)], [X(0.56), Y(1.332), 7], 24)), roll(18, 7, { z: 60 })).add(x => stroke(x, bend([X(-0.55), Y(1.312), 3], [X(0), Y(1.178)], [X(0.55), Y(1.312), 3], 24)), { ...gold(6, 3), z: 64, level: true });
  // the six who stand
  const STAND = [['blue', 'red', 'key', 'grey', false], ['cream', 'moss', 'club', 'brown', true], ['wine', 'straw', 'saltire', 'grey', true], ['green', 'cream', 'saw', 'dark', false], ['red', 'slate', 'spear', 'fawn', true], ['straw', 'blue', 'book', 'hair', true]];
  [-1.06, -0.86, -0.66, 0.66, 0.86, 1.06].forEach((m, i) => { const [robe, cloak, hold, hair, long] = STAND[i], q = 0.172 * U; apostle(new Painting(R, new DOMMatrix().translate(X(m), Y(1.5)).scale(q), q, 'white', null, 0.8), { robe, cloak, hold, hair, long, halo: false }); });
  for (const s of [-1, 1]) R.hole(opening(0.42 * s, 0.1, 1.71));
  return R.finish({ hollow: 0.045, wide: 14 });
}
export function galDoor() {
  const W = 176, H = 312, R = new Relief(W, H), leaf = a => x => { x.beginPath(); x.moveTo(a, H - a); x.lineTo(a, W / 2 + 2); x.arc(W / 2, W / 2 + 2, W / 2 - a, Math.PI, 0); x.lineTo(W - a, H - a); x.fill(); };
  R.add(leaf(1), { h: 12, bevel: 5, color: oak, rough: 1.4, grain: 20 }).add(leaf(20), { h: -7, bevel: 6, color: dark(oak) }).add(leaf(34), { h: 8, bevel: 9, color: hex('#5c2a24'), rough: 1.4, grain: 12 });
  R.add(x => { x.beginPath(); x.arc(W / 2, H * 0.6, 8, 0, 7); x.fill(); for (const s of [-1, 1]) for (const d of [-1, 1]) stroke(x, bend([W / 2, H * 0.6 + d * 14, 3], [W / 2 + s * 34, H * 0.6 + d * 20], [W / 2 + s * 14, H * 0.6 + d * 62, 3], 10)); }, gold(7, 4));
  return R.finish({ hollow: 0.03, wide: 8 });
}

/** Christ from the waist up. His right arm is a part of its own. */
export const salvator = () => figure(600, 680, 300, 388, 0.235 * U * F, (K, R) => {
  R.add(x => { x.setTransform(K.M); for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * Math.PI; stroke(x, [[0.17 * Math.sin(a), -0.52 - 0.17 * Math.cos(a), 0.022], [(i % 2 ? 0.36 : 0.3) * Math.sin(a), -0.52 - (i % 2 ? 0.36 : 0.3) * Math.cos(a), 0.006]]); } }, { ...gold(12, 6) });
  K.part(blob([-0.2, -0.32], [0.2, -0.32], [0.34, -0.16], [0.38, 0.3], [0.34, 0.66], [-0.34, 0.66], [-0.38, 0.3], [-0.34, -0.16]), 56, 0.2, 20, 'cream').lines([[[-0.06, -0.2], [-0.12, 0.2], [-0.1, 0.62]], [[0.08, -0.2], [0.14, 0.2], [0.12, 0.62]]], 0.022, 10);
  K.part(blob([0.06, -0.34], [0.26, -0.32], [0.4, -0.06], [0.42, 0.66], [-0.1, 0.66], [-0.3, 0.5], [-0.12, 0.28], [0.1, 0.04]), 40, 0.14, 60, 'red').lines([[[0.24, -0.24], [0.26, 0.1], [-0.14, 0.44]], [[0.32, -0.1], [0.34, 0.2], [0.04, 0.6]], [[0.38, 0.1], [0.38, 0.4], [0.26, 0.64]]], 0.022, 11);
  K.arm([0.32, -0.18], [0.42, 0.16], [0.18, 0.22], { z: 96, sleeve: 'red' }).part(oval(0.12, 0.13, 0.12, 0.12), 44, 0.11, 110, 'blue').part(line(...bend([0.0, 0.13, 0.014], [0.12, 0.18], [0.24, 0.13, 0.014], 8)), 16, 0.014, 152, 'gold').part(line([0.12, 0.01, 0.016], [0.12, -0.14, 0.014]), 18, 0.016, 130, 'gold').part(line([0.065, -0.09, 0.013], [0.175, -0.09, 0.013]), 18, 0.014, 132, 'gold');
  K.head(0, -0.5, { r: 0.155, beard: true, hair: 'long', z: 84, eyes: '#a99478', hairColor: 'hair' });
});
export const salvatorArm = () => figure(200, 340, 117, 265, 0.235 * U * F, K => {            // raised, drawn upwards from the shoulder
  K.grow(line([0, 0, 0.1], [-0.12, -0.18, 0.082]), 44, 0.09, 20, 'cream').part(line([-0.12, -0.18, 0.084], [-0.08, -0.38, 0.06]), 36, 0.08, 30, 'cream').part(oval(-0.075, -0.48, 0.055, 0.062), 26, 0.05, 44, SKIN);
  for (const [u, v] of [[-0.02, -0.63], [-0.065, -0.645]]) K.part(line([-0.06 + (u + 0.045) * 0.5, -0.5, 0.02], [u - 0.03, v, 0.016]), 24, 0.018, 48, SKIN); K.part(line([-0.04, -0.47, 0.02], [0.012, -0.55, 0.016]), 24, 0.018, 52, SKIN);
});

const walker = o => () => figure(360, 660, 180, 372, 0.2 * U * F, K => apostle(K, { halo: false, ...o }));
export const walker1 = walker({ robe: 'wine', cloak: 'red', hold: 'key', hair: 'grey', long: false }), walker2 = walker({ robe: 'cream', cloak: 'red', hold: 'snake', hair: 'fawn', beard: false }), walker3 = walker({ robe: 'red', cloak: 'wine', hold: 'club', hair: 'brown' }), walker4 = walker({ robe: 'rose', cloak: 'red', hold: 'cross', hair: 'dark', long: false }), walker5 = walker({ robe: 'cream', cloak: 'wine', hold: 'book', hair: 'dark', bald: true });
export const judas = walker({ robe: 'green', cloak: 'blue', hold: 'purse', hair: 'hair', look: -14 });
