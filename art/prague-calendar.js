// === CONTEXT ===
// Purpose:     Draws the Prague calendar: the turning plate, the coat of arms, the pointer, the stone frame and four wooden people.
// Decisions:   Layout and colours measured on a photo of 24 October 2021 (commons.wikimedia.org, "Prague Town Hall Clock 2021 16.jpg",
//              CC BY-SA), not traced. The pictures are in art/prague-figures.js.
//              Plate and arms are drawn at double size (F): 365 lines of writing. Their relief is kept at half of that.
//              The font has no Czech carons and rings; czech() puts them on by hand. Rejected: another font for these letters only.
//              The people stand closer to the plate than on the tower, so that two of them fit into a square picture.
//              The carved branch and leaves are free invention in the manner of the original.
// Constraints: Browser only; run by build/bake.mjs, which loads the fonts.
// Invariants:  Edge of the plate = 1. Everything on it is placed with onDisc() and ofMonth() of core/prague-calendar.mjs, feet of the
//              pictures to the middle. Writing runs outwards; numbers and letters stand upright at the top, under the pointer.
//              Lattice between months where the year begins and then every second gap, dots in the others.
// Related:     core/prague-calendar.mjs (content, angles), core/scene.mjs (sizes and places); art/prague-show.js uses niches, leaves, person
// === END CONTEXT ===
import { Relief, ring, paint, hex, fbm, limb, noise } from './relief.js';
import { blob, poly, oval, line, bend } from './carve.js';
import { Painting, PICTURES, CHILDREN } from './prague-figures.js';
import { DAYS, onDisc, ofMonth, dayLetter } from '../core/prague-calendar.mjs';

const U = 860, F = 2, V = U * F, D = Math.PI / 180, FRAKTUR = 'UnifrakturMaguntia';
const GOLD = hex('#d9a441'), BROWN = hex('#2b1a17'), BLUE = hex('#6f8a93'), INK = hex('#1b2830'), RED = hex('#8f2a2c'), WINE = hex('#5d1f20'), GREEN = hex('#4d5a2e'), AZURE = hex('#2f5a86'), IRON = hex('#24262a');
const gold = (h = 5, bevel = 5, profile = 'flat') => ({ h, bevel, profile, color: GOLD, gold: 1, rough: 1.1, grain: 24 });
const MONTH = [0.652, 0.168], SIGN = [0.385, 0.0995], HUB = 0.267;             // distance from the middle, radius with frame
const EDGE = 0.818, ROWS = [0.838, 0.858, 0.971, 0.996];                       // inner edge of the writing; ends of number, letter, name, syllable

const MARK = { '\u030c': 1, '\u0301': 0, '\u030a': 2 };
/** Writes from 0,0 to the right, middle of the line at 0; returns the width. */
function czech(x, text, px, draw = true) {
  x.font = `${px}px ${FRAKTUR}`; x.textAlign = 'left'; x.textBaseline = 'middle'; let at = 0;
  for (const c of text) {
    const [base, mark] = c.normalize('NFD'), kind = MARK[mark], w = x.measureText(kind ? base : c).width;
    if (draw && kind === undefined) x.fillText(c, at, 0);
    if (draw && kind === 0) x.fillText(c, at, 0);
    if (draw && kind > 0) {
      x.fillText(base, at, 0); const top = -px * (/[A-Z]/.test(base) ? 0.5 : 0.36), m = at + w / 2, s = px * 0.1; x.lineWidth = px * 0.075; x.beginPath();
      if (kind === 2) x.arc(m, top - s * 0.6, s * 0.75, 0, 7); else if (base === 't' || base === 'd') { x.moveTo(at + w, top - s * 0.4); x.lineTo(at + w - s * 0.6, top + s * 1.3); } else { x.moveTo(m - s, top - s * 1.3); x.lineTo(m, top); x.lineTo(m + s, top - s * 1.3); }
      x.stroke();
    }
    at += w;
  }
  return at;
}

const half = pic => { const c = new OffscreenCanvas(pic.width / 2, pic.height / 2), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, c.width, c.height); return c; };

export function manesPlate() {
  const c = 1730, R = new Relief(2 * c), at = (r, a) => [c + r * V * Math.sin(a * D), c - r * V * Math.cos(a * D)];
  const disc = (r, a, s) => x => { x.beginPath(); x.arc(...at(r, a), s * V, 0, 7); x.fill(); }, hoop = (r1, r2) => x => ring(x, c, c, r1 * V, r2 * V);
  const inside = x => { x.beginPath(); x.arc(c, c, 0.808 * V, 0, 7); x.clip(); };
  const place = (x, r, a, f) => { x.save(); x.translate(...at(r, a)); x.rotate(a * D); x.scale(V, V); f(x); x.restore(); };
  R.add(disc(0, 0, 1), { h: 7, bevel: 9, color: paint(BLUE, 0.1, 150, 150), rough: 1.2, grain: 60 });

  // ground of the pictures, ornaments between them
  R.add(disc(0, 0, EDGE), { color: paint(BROWN, 0.35, 60, 60) });
  const gaps = i => ofMonth(i) + 15, cells = 0.0225;
  for (const col of [WINE, GREEN]) R.add(x => { inside(x); for (let i = 1; i < 12; i += 2) place(x, 0.735, gaps(i), x => { for (let u = -5; u < 5; u++) for (let v = -4; v < 5; v++) if (((u + v) % 2 === 0) === (col === WINE)) x.fillRect(u * cells + 0.002, v * cells + 0.002, cells - 0.004, cells - 0.004); }); }, { color: paint(col, 0.3, 14, 14) });
  R.add(x => { inside(x); for (let i = 1; i < 12; i += 2) place(x, 0.735, gaps(i), x => { for (let u = -5; u <= 5; u++) for (let v = -4; v <= 5; v++) if ((u + v) % 2 === 0) { x.beginPath(); x.arc(u * cells, v * cells, 0.0062, 0, 7); x.fill(); } }); }, gold(6, 9, 'round'));
  const lattice = (x, f) => { inside(x); for (let i = 0; i < 12; i += 2) place(x, 0.757, gaps(i), x => { x.rotate(Math.PI / 4); f(x); }); };
  for (const [k, col] of [WINE, AZURE, GREEN].entries()) R.add(x => lattice(x, x => { for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if ((Math.abs(u) + Math.abs(v) === 1 ? 0 : u === 0 ? 1 : 2) === k) x.fillRect(u * 0.024 - 0.012, v * 0.024 - 0.012, 0.024, 0.024); }), { color: paint(col, 0.3, 14, 14) });
  R.add(x => lattice(x, x => { for (const u of [-0.036, -0.012, 0.012, 0.036]) { x.fillRect(u - 0.0032, -0.15, 0.0064, 0.3); x.fillRect(-0.15, u - 0.0032, 0.3, 0.0064); } }), gold(5, 5));
  // flower and fan between months and signs, leaf at the arms
  for (let i = 0; i < 12; i++) {
    const g = f => x => place(x, 0.505, gaps(i), f), add = (f, o) => R.add(g(f), o), o = (u, v, a, b, t = 0) => x => { x.beginPath(); x.ellipse(u, v, a, b, t, 0, 7); x.fill(); };
    if (i % 2) {
      add(x => { for (const s of [-1, 1]) for (const [t, l] of [[0.25, 0.062], [0.62, 0.056], [1.0, 0.046]]) limb(x, [[0, 0.034, 0.004], [s * Math.sin(t) * l * 0.6, 0.034 - Math.cos(t) * l * 0.62, 0.0085], [s * Math.sin(t) * l, 0.034 - Math.cos(t) * l, 0.0055]]); }, gold(6, 10, 'round'));
      add(x => { limb(x, [[0, 0.04, 0.007], [0, -0.034, 0.002]]); for (const s of [-1, 1]) limb(x, [[0, 0.036, 0.004], [s * 0.022, -0.006, 0.0015]]); }, { h: 2, bevel: 5, color: paint(AZURE, 0.3, 20, 20) });
    } else {
      add(x => { for (const s of [-1, 1]) limb(x, [[s * 0.014, 0.046, 0.0085], [s * 0.048, 0.022, 0.0085]]); }, { h: 3, bevel: 8, color: paint(hex('#5f8093'), 0.3, 20, 20) });
      add(x => { for (const s of [-1, 1]) limb(x, [[s * 0.012, 0.026, 0.004], [s * 0.05, 0.004, 0.004]]); }, { h: 2, bevel: 6, color: paint(GREEN, 0.3, 20, 20) });
      add(x => { o(0, -0.028, 0.0085, 0.0125)(x); o(0, 0.0, 0.0085, 0.0125)(x); o(-0.0145, -0.014, 0.0125, 0.0085)(x); o(0.0145, -0.014, 0.0125, 0.0085)(x); }, gold(6, 10, 'round'));
    }
    R.add(x => place(x, 0.2985, gaps(i), x => { limb(x, [[0, 0.011, 0.0022], [0, -0.016, 0.0036]]); for (const s of [-1, 1]) limb(x, [[0, 0.004, 0.002], [s * 0.012, -0.002, 0.0042], [s * 0.016, 0.006, 0.0024]]); }), gold(4, 5, 'round'));
  }

  // round fields with double lines, bands at the edge and around the arms
  const plain = { ...gold(5, 7), z: 6, level: true };
  R.add(x => { for (let i = 0; i < 12; i++) { disc(MONTH[0], ofMonth(i), MONTH[1])(x); disc(SIGN[0], ofMonth(i), SIGN[1])(x); } }, plain).add(hoop(EDGE, 0.806), plain).add(hoop(0.2865, 0.262), plain);
  R.cut(x => { x.lineWidth = 0.0021 * V; for (let i = 0; i < 12; i++) for (const [[r, s], l] of [[MONTH, [0.0062, 0.0112]], [SIGN, [0.005, 0.0092]]]) for (const d of l) { x.beginPath(); x.arc(...at(r, ofMonth(i)), (s - d) * V, 0, 7); x.stroke(); } for (const r of [0.8115, 0.274]) { x.beginPath(); x.arc(c, c, r * V, 0, 7); x.stroke(); } }, 5, 1.3, 0.62);
  R.cut(x => { x.lineWidth = 1.5; for (let i = 0; i < 36; i++) { const p = (i - 18) * 0.05 * V; x.beginPath(); x.moveTo(c + p, 0); x.lineTo(c + p, 2 * c); x.moveTo(0, c + p); x.lineTo(2 * c, c + p); x.stroke(); } }, 0.7, 0.8, 0.05);   // sheets of gold leaf

  for (let i = 0; i < 12; i++) for (const [list, [r, s], inner] of [[PICTURES, MONTH, 0.0115], [CHILDREN, SIGN, 0.0095]]) {
    const q = (s - inner) * V, b = Math.ceil(q) + 3, P = new Relief(2 * b), [x, y] = at(r, ofMonth(i)), x0 = Math.round(x) - b, y0 = Math.round(y) - b;
    list[list === PICTURES ? i : (i + 10) % 12](new Painting(P, new DOMMatrix().translate(x - x0, y - y0).rotate(ofMonth(i)).scale(q), q, 'white', [x - x0, y - y0, q])); R.stamp(P, x0, y0);
  }

  // the writing
  const flat = DAYS.flatMap(m => m.map(([name, syllable], d) => ({ name: name.replace('*', ''), red: name.endsWith('*'), syllable, day: d + 1 })));
  R.add(x => { x.lineWidth = 1.7; x.globalAlpha = 0.75; x.beginPath(); for (let n = 0; n < 365; n++) { const a = onDisc(n + 0.5); x.moveTo(...at(EDGE, a)); x.lineTo(...at(ROWS[3], a)); } x.stroke(); for (const r of [ROWS[0], ROWS[1], ROWS[2]]) { x.beginPath(); x.arc(c, c, r * V, 0, 7); x.stroke(); } }, { color: INK });
  const out = (x, r1, r2, a, text, px) => { const w = czech(x, text, px, false), k = Math.min(1, (r2 - r1) * V / w); x.save(); x.translate(...at(r1, a)); x.rotate((a - 90) * D); x.scale(k, 1); czech(x, text, px); x.restore(); };
  const up = (x, r, a, text, px) => { x.save(); x.translate(...at(r, a)); x.rotate(a * D); x.scale(text.length > 1 ? 0.9 : 1, 1); x.translate(-czech(x, text, px, false) / 2, 0); czech(x, text, px); x.restore(); };
  for (const red of [false, true]) R.add(x => flat.forEach((d, i) => {
    const n = i + 1, a = onDisc(n); if (!red) { up(x, 0.8285, a, String(d.day), 24); out(x, 0.974, 0.9945, a, d.syllable, 19); }
    if ((dayLetter(n) === 'a') === red) up(x, 0.849, a, dayLetter(n), 27);
    if (d.red === red) out(x, 0.8635, 0.969, a, d.name + (d.name.endsWith('.') ? '' : '.'), 23);
  }), { color: red ? RED : INK });
  R.add(hoop(EDGE + 0.0035, EDGE - 0.001), { h: 3, bevel: 4, profile: 'round', color: hex('#3a4a50') });

  const done = R.finish({ hollow: 0.03, wide: 12, worn: hex('#cfd6cf'), wear: 0.05 });
  return { color: done.color, relief: half(done.relief) };
}

/** Coat of arms of the Old Town. It stands still. */
export function manesArms() {
  const c = 466, R = new Relief(2 * c), at = (r, a) => [c + r * V * Math.sin(a * D), c - r * V * Math.cos(a * D)], P = new DOMMatrix().translate(c, c).scale(V), g = f => x => { x.setTransform(P); f(x); };
  R.add(x => { x.beginPath(); x.arc(c, c, HUB * V, 0, 7); x.fill(); }, { h: 10, bevel: 8, color: paint(BROWN, 0.3, 60, 60), rough: 1.4, grain: 30 });
  R.add(x => { x.beginPath(); x.arc(c, c, 0.152 * V, 0, 7); x.fill(); }, { color: paint(WINE, 0.3, 50, 50) });
  R.add(x => { for (const [a, b] of [[HUB - 0.002, 0.2525], [0.1625, 0.1525]]) ring(x, c, c, a * V, b * V); }, gold(6, 6, 'round'));
  // scrolls: half circles from the outer and the inner ring. These radii let neighbours just touch, on both rings and across
  const [out, inn] = [[0.2545, 0.0657], [0.161, 0.0417]];
  R.add(x => { x.lineWidth = 0.0052 * V; x.beginPath(); x.arc(c, c, 0.2535 * V, 0, 2 * Math.PI); x.closePath(); x.moveTo(c + 0.1615 * V, c); x.arc(c, c, 0.1615 * V, 2 * Math.PI, 0, true); x.closePath(); x.save(); x.clip(); for (let i = 0; i < 24; i++) { const [q, a] = i % 2 ? inn : out; x.beginPath(); x.arc(...at(q, i * 15), a * V, 0, 7); x.stroke(); } x.restore(); }, gold(5, 5));
  R.add(x => { for (let i = 0; i < 24; i++) { const [q, a] = i % 2 ? inn : out, k = i % 2 ? 0.028 : 0.044; x.save(); x.translate(...at(i % 2 ? q + a : q - a, i * 15)); x.rotate(i * 15 * D + (i % 2 ? Math.PI : 0)); x.scale(V, V); limb(x, [[0, 0, 0.0014], [0, -k * 0.55, 0.0016], [0, -k * 0.76, 0.0044], [0, -k, 0.0006]]); for (const s of [-1, 1]) limb(x, bend([0, -k * 0.4, 0.0012], [s * k * 0.42, -k * 1.0], [s * k * 0.44, -k * 0.42, 0.0034])); x.restore(); } }, gold(5, 5, 'round'));
  // castle: wall that fills the lower part of the round field, gate, three towers
  const wall = x => { x.beginPath(); const y = 0.012; x.moveTo(-0.106, y); for (const s of [-0.106, 0.043]) for (let k = 0; k < 4; k++) { const u = s + k * 0.021; if (!k) x.lineTo(u, y); x.lineTo(u, y - (k % 2 ? 0 : 0.012)); x.lineTo(u + 0.021, y - (k % 2 ? 0 : 0.012)); } x.lineTo(0.127, y); x.arc(0, 0, 0.1275, 0.09, Math.PI - 0.09); x.closePath(); x.fill(); };
  const stone = { ...gold(9, 8), color: (x, y) => GOLD.map(v => v * (0.86 + 0.2 * noise(x / 40, y / 17))) };
  R.add(g(x => { for (const [u, w, y] of [[-0.078, 0.026, -0.056], [0.078, 0.026, -0.056], [0, 0.034, -0.062]]) { x.fillRect(u - w, y, 2 * w, 0.09); x.fillRect(u - w - 0.005, y - 0.011, 2 * w + 0.01, 0.012); if (u) { x.beginPath(); x.moveTo(u - w * 0.9, y - 0.011); x.lineTo(u, y - 0.044); x.lineTo(u + w * 0.9, y - 0.011); x.fill(); } else { x.beginPath(); x.moveTo(-w, y - 0.011); x.lineTo(-w * 0.62, y - 0.04); x.lineTo(w * 0.62, y - 0.04); x.lineTo(w, y - 0.011); x.fill(); } } }), stone);
  R.add(g(wall), stone);
  R.add(g(x => { x.beginPath(); x.moveTo(-0.021, 0.126); x.lineTo(-0.021, 0.075); x.quadraticCurveTo(-0.02, 0.052, 0, 0.044); x.quadraticCurveTo(0.02, 0.052, 0.021, 0.075); x.lineTo(0.021, 0.126); x.fill(); }), { h: -7, bevel: 5, color: paint(WINE, 0.4, 20, 40) });
  R.add(g(x => { for (const u of [-0.078, 0, 0.078]) { const w = u ? 0.0085 : 0.0095; x.fillRect(u - w, -0.04, 2 * w, 0.034); } }), { h: -5, bevel: 4, color: WINE });
  R.add(g(x => { for (const u of [-0.013, -0.0045, 0.0045, 0.013]) limb(x, [[u, 0.05 + Math.abs(u) * 0.6, 0.0016], [u, 0.082, 0.0016], [u, 0.088, 0.0004]]); for (const y of [0.062, 0.074]) x.fillRect(-0.02, y - 0.0014, 0.04, 0.0028); for (const u of [-0.078, 0, 0.078]) { x.fillRect(u - 0.0011, -0.04, 0.0022, 0.034); x.fillRect(u - 0.009, -0.026, 0.018, 0.002); } }), gold(4, 3));
  R.cut(g(x => { x.lineWidth = 0.0016; x.beginPath(); for (let j = 0; j < 7; j++) { const y = 0.027 + j * 0.0145, w = Math.sqrt(0.126 ** 2 - y * y); x.moveTo(-w, y); x.lineTo(w > 0.022 && y > 0.05 ? -0.022 : w, y); if (y > 0.05) { x.moveTo(0.022, y); x.lineTo(w, y); } for (let k = -4; k <= 4; k++) { const u = (k + (j % 2) / 2) * 0.027; if (Math.abs(u) < w && (y < 0.05 || Math.abs(u) > 0.022)) { x.moveTo(u, y - 0.0145); x.lineTo(u, y); } } } x.stroke(); }), 3, 1, 0.3);
  const done = R.finish({ hollow: 0.04, wide: 10 });
  return { color: done.color, relief: half(done.relief) };
}

export function manesPointer() {               // fork of iron, held at the top, with a golden tip on the day
  const W = 86, H = 240, R = new Relief(W, H), Y = r => H / 2 - (r - 0.955) * U, m = W / 2, iron = { h: 9, bevel: 4, profile: 'round', color: IRON, rough: 1, grain: 9, z: 2, level: true };
  for (const s of [-1, 1]) R.add(x => limb(x, [[m + s * 0.034 * U, Y(1.085), 3.6], [m + s * 0.034 * U, Y(0.9), 3.6], [m + s * 0.012 * U, Y(0.8935), 3.2], [m, Y(0.8925), 3]]), iron);
  R.add(x => limb(x, [[m, Y(0.93), 0.8], [m, Y(0.905), 5.4], [m, Y(0.893), 7], [m, Y(0.881), 5.4], [m, Y(0.84), 0.6]]), { ...gold(9, 6, 'ridge'), z: 8, level: true });
  return R.finish({ hollow: 0.03, wide: 5 });
}

// ---- the stone around it
export const SAND = hex('#675b4a'), old = (x, y) => { const f = 0.42 + 0.5 * fbm(x / 160, y / 90, 4) + 0.45 * fbm(x / 13, y / 11, 4); return SAND.map(v => v * f); };
/** Pillars left and right with a niche for each of the people: console, column below, canopy above. up = height of the row. */
export function niches({ R, X, Y, box, form, stone, roll }, { people, shafts, near, far, low, high, up = 0 }) {
  for (const s of [-1, 1]) {
    R.add(box(...(s < 0 ? [-far, low, -near, high] : [near, low, far, high])), stone(9, 9, { z: 1 }));
    for (const u of shafts) R.add(form([s * u - 0.028, high], [s * u + 0.028, high], [s * u + 0.028, low], [s * u - 0.028, low]), roll(26, 22, { z: 6 })).add(form([s * u - 0.012, high], [s * u + 0.012, high], [s * u + 0.012, low], [s * u - 0.012, low]), roll(20, 10, { z: 26 }));
    for (const u of people) { const e = s * u;
      R.add(form([e - 0.05, up - 0.5], [e + 0.05, up - 0.5], [e + 0.055, low], [e - 0.055, low]), roll(40, 40, { z: 6 })).add(form([e - 0.022, up - 0.5], [e + 0.022, up - 0.5], [e + 0.024, low], [e - 0.024, low]), roll(18, 18, { z: 40 }));
      R.add(form([e - 0.15, up - 0.3], [e + 0.15, up - 0.3], [e + 0.14, up - 0.35], [e + 0.1, up - 0.42], [e + 0.062, up - 0.56], [e - 0.062, up - 0.56], [e - 0.1, up - 0.42], [e - 0.14, up - 0.35]), roll(52, 46, { z: 14 })).add(box(e - 0.165, up - 0.325, e + 0.165, up - 0.285), stone(16, 10, { z: 52 })).add(box(e - 0.085, up - 0.5, e + 0.085, up - 0.47), roll(18, 12, { z: 52 }));
      leaves(R, [[e - 0.075, -0.4, 0.62, 200], [e + 0.075, -0.4, 0.62, 160], [e, -0.41, 0.7, 180]].map(([a, b, k, t]) => [X(a), Y(up + b), k, t]), 62);
      // canopy: two pointed arches under a crown of tracery
      R.add(form([e - 0.17, up + 0.98], [e - 0.17, up + 1.24], [e + 0.17, up + 1.24], [e + 0.17, up + 0.98]), stone(24, 14, { z: 26 }));
      R.add(x => { for (const t of [-1, 1]) { const m = X(e + t * 0.085), y = Y(up + 0.98), w = 0.068 * U; x.beginPath(); x.moveTo(m - w, y + 12); x.quadraticCurveTo(m - w, y - 0.09 * U, m, y - 0.125 * U); x.quadraticCurveTo(m + w, y - 0.09 * U, m + w, y + 12); x.fill(); } }, { h: -16, bevel: 12, color: (x, y) => old(x, y).map(v => v * 0.35) });
      for (const t of [-1, 1]) R.add(x => { const m = X(e + t * 0.085), y = Y(up + 0.93), w = 0.08 * U; limb(x, [...bend([m - w, y, 7], [m - w, y - 0.13 * U], [m, y - 0.2 * U, 6]), ...bend([m, y - 0.2 * U, 6], [m + w, y - 0.13 * U], [m + w, y, 7])]); }, roll(22, 9, { z: 44 })).add(oval(X(e + t * 0.165), Y(up + 0.925), 13, 17), roll(22, 14, { z: 40 }));
      R.add(x => { x.lineWidth = 8; for (const t of [-1, 0, 1]) { x.beginPath(); x.arc(X(e + t * 0.105), Y(up + 1.19), 0.036 * U, 0, 7); x.stroke(); } }, roll(16, 5, { z: 48 })).add(box(e - 0.18, up + 1.235, e + 0.18, up + 1.265), roll(22, 13, { z: 44 }));
      leaves(R, [-0.14, -0.07, 0, 0.07, 0.14].map((t, i) => [X(e + t), Y(up + 1.285), 0.5, (i - 2) * 14]), 56);
      R.add(form([e - 0.045, up + 1.28], [e + 0.045, up + 1.28], [e + 0.018, high], [e - 0.018, high]), roll(30, 24, { z: 12 }));
    }
  }
}
export function manesFrame() {
  const W = 3354, H = 2752, X = x => W / 2 + x * U, Y = y => H / 2 - y * U, R = new Relief(W, H), c = X(0), d = Y(0), at = (r, a) => [c + r * U * Math.sin(a * D), d - r * U * Math.cos(a * D)];
  const box = (x0, y0, x1, y1) => x => x.fillRect(X(x0), Y(y1), (x1 - x0) * U, (y1 - y0) * U), form = (...p) => x => { x.beginPath(); p.forEach(([u, v]) => x.lineTo(X(u), Y(v))); x.closePath(); x.fill(); };
  const stone = (h, bevel, o = {}) => ({ h, bevel, color: old, rough: 3, grain: 36, z: 0, level: true, ...o }), roll = (h, bevel, o = {}) => stone(h, bevel, { profile: 'round', ...o });
  const hole = f => x => { f(x); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(c, d, 1.0 * U, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; };
  R.add(hole(box(-1.17, -1.3, 1.17, 1.6)), stone(10, 10));
  niches({ R, X, Y, box, form, stone, roll }, { people: [1.32, 1.66], shafts: [1.13, 1.49, 1.83], near: 1.1, far: 1.86, low: -1.6, high: 1.6 });
  // mouldings, branch in the hollow
  R.add(x => ring(x, c, d, 1.235 * U, 1.0 * U), stone(12, 14, { z: 16 }));
  R.add(x => ring(x, c, d, 1.24 * U, 1.18 * U), roll(38, 0.03 * U, { z: 24 })).add(x => ring(x, c, d, 1.262 * U, 1.235 * U), roll(20, 0.013 * U, { z: 24 })).add(x => ring(x, c, d, 1.052 * U, 1.0 * U), roll(30, 0.026 * U, { z: 20 }));
  R.cut(x => ring(x, c, d, 1.172 * U, 1.06 * U), 26, 9, 0.35);
  const wave = a => 1.114 + 0.018 * Math.sin(a * 11 * D) + 0.008 * Math.sin(a * 27 * D);
  R.add(x => limb(x, Array.from({ length: 241 }, (_, i) => [...at(wave(i * 1.5), i * 1.5), 17 + 8 * noise(i / 5, 2)])), roll(26, 15, { z: 14, grain: 14 }));
  for (const [side, z, k] of [[1, 18, 0], [-1, 22, 3], [1, 34, 7], [-1, 38, 11]]) leaves(R, Array.from({ length: 30 }, (_, i) => { const a = i * 12 + k + 5 * noise(i, k), r = 1.114 + side * (0.02 + 0.016 * noise(i * 1.7, k)); return [...at(r, a), 0.8 + 0.5 * noise(i * 2.1, k + 5), a + (side > 0 ? -10 : 150) + 80 * (noise(i, k + 9) - 0.2)]; }), z);
  // foliage in the upper corners, crouching men below, ledge
  for (const s of [-1, 1]) {
    for (const [z, k] of [[20, 0], [40, 50]]) leaves(R, Array.from({ length: 44 }, (_, i) => [s * (0.16 + 0.98 * noise(i * 3.3 + k, 1.7)), 0.72 + 0.95 * noise(4.1, i * 2.9 + k), 1.05 + 0.6 * noise(i, k), 360 * noise(i * 1.3, k)]).filter(([x, y]) => Math.hypot(x, y) > 1.32 && Math.abs(x) < 1.06).map(([x, y, q, t]) => [X(x), Y(y), q, t]), z);
    const M = new Painting(R, new DOMMatrix().translate(X(s * 0.98), Y(-1.06)).scale(s * 0.2 * U, 0.2 * U), 0.2 * U, 'stone', null, 1), tone = { tone: 'stone', hairColor: 'stone', eyes: 'stone' };
    M.part(blob([-0.7, 0.55], [-0.6, 0.0], [-0.1, -0.3], [0.5, -0.24], [0.72, 0.2], [0.7, 0.6]), 60, 0.3, 24).lines([[[-0.1, -0.2], [0.1, 0.1], [0.1, 0.5]], [[0.3, -0.2], [0.4, 0.1], [0.36, 0.5]], [[0.55, -0.1], [0.6, 0.2], [0.6, 0.5]]], 0.03, 10); M.head(-0.42, 0.0, { r: 0.26, z: 70, hair: 'long', look: -16, ...tone });
    for (const u of [-0.66, 0.02]) M.part(line([u + 0.14, 0.2, 0.1], [u, 0.52, 0.09]), 34, 0.09, 80).part(oval(u, 0.6, 0.12, 0.09), 30, 0.08, 90).lines([-0.05, 0, 0.05].map(t => [[u + t, 0.55], [u + t, 0.68]]), 0.016, 7);
  }
  for (const [y0, y1, h, z] of [[-1.24, -1.18, 34, 40], [-1.29, -1.24, 22, 20], [-1.36, -1.29, 14, 12]]) R.add(box(-1.16 - (z > 30 ? 0.03 : 0), y0, 1.16 + (z > 30 ? 0.03 : 0), y1), roll(h, 0.024 * U, { z }));
  R.add(box(-1.08, -1.6, 1.08, -1.4), { h: -12, bevel: 12, color: (x, y) => old(x, y).map(v => v * 0.8) });
  return R.finish({ hollow: 0.045, wide: 18, worn: hex('#a9987b'), wear: 0.18 });
}
/** Thick lobed leaves: [x, y, size, turn in degrees] in pixels. */
export function leaves(R, list, z) {
  const each = f => x => { for (const [u, v, k, t] of list) { x.save(); x.translate(u, v); x.rotate(t * D); x.scale(k * U, k * U); f(x); x.restore(); } };
  R.add(each(x => { for (const [dx, dy, r, t] of [[0, -0.026, 0.026, 0], [-0.03, -0.006, 0.021, -0.8], [0.03, -0.006, 0.021, 0.8], [-0.02, 0.02, 0.017, -1.5], [0.02, 0.02, 0.017, 1.5]]) { x.beginPath(); x.ellipse(dx, dy, r * 0.75, r * 1.2, t, 0, 7); x.fill(); } }), { h: 30, bevel: 17, profile: 'round', z, level: true, color: (x, y) => SAND.map(v => v * (0.8 + 0.5 * fbm(x / 48, y / 48))), rough: 3, grain: 16 });
  R.cut(each(x => { x.lineWidth = 0.006; x.beginPath(); x.moveTo(0, 0.034); x.lineTo(0, -0.045); x.moveTo(0, 0.018); x.lineTo(-0.04, -0.016); x.moveTo(0, 0.018); x.lineTo(0.04, -0.016); x.stroke(); }), 12, 1.6, 0.3);
}

// ---- carved people beside the plate, painted wood. Feet at 0.9
export function person(w, h, up, f) {
  const R = new Relief(w, h), q = 0.47 * U; f(new Painting(R, new DOMMatrix().translate(w / 2, h - 0.93 * q - up).scale(q), q, 'white', null, 1));
  return R.finish({ hollow: 0.045, wide: 9 });
}
export const plinth = K => K.part(blob([-0.3, 0.84], [0, 0.8], [0.3, 0.84], [0.32, 0.96], [-0.32, 0.96]), 26, 0.06, 2, 'leaf');
export const philosopher = () => person(516, 860, 8, K => {
  plinth(K); K.bare([0.06, 0.4], [0.1, 0.62], [0.12, 0.84], { z: 12 }).bare([-0.1, 0.36], [-0.14, 0.6], [-0.16, 0.84], { z: 16, toe: -1 });
  K.skirt([0, -0.1], 0.2, [-0.2, 0.2, 0.5], { color: 'leaf', z: 22, n: 4 }).torso([0, -0.54], [0, -0.04], { w: 0.24, v: 0.2, color: 'leaf', z: 26 });
  K.part(blob([0.0, -0.62], [0.26, -0.58], [0.34, -0.2], [0.36, 0.84], [0.1, 0.86], [-0.02, 0.4], [-0.14, 0.0], [-0.06, -0.3]), 40, 0.16, 50, 'wine').lines([[[0.1, -0.5], [0.04, 0], [0.18, 0.8]], [[0.2, -0.5], [0.18, 0], [0.26, 0.8]], [[0.02, -0.36], [-0.04, -0.02], [0.08, 0.5]]], 0.022, 11);
  K.arm([-0.2, -0.48], [-0.3, -0.18], [-0.44, -0.3], { z: 70, sleeve: 'wine' }).part(poly([-0.24, -0.34], [-0.08, -0.42], [0.04, -0.16], [-0.12, -0.08]), 20, 0.05, 80, 'moss').part(line([-0.26, -0.34, 0.035], [-0.08, -0.43, 0.035]), 26, 0.034, 90, 'moss').arm([0.22, -0.48], [0.24, -0.2], [0.0, -0.24], { z: 96, sleeve: 'wine' });
  K.head(-0.04, -0.77, { r: 0.13, look: -8, eyes: '#a99478', beard: true, hair: 'long', z: 70 }).part(blob([-0.14, -0.86], [-0.12, -1.02], [-0.02, -1.08], [0.08, -1.0], [0.08, -0.86]), 36, 0.09, 104, 'leaf').part(line([-0.19, -0.87, 0.04], [-0.04, -0.89, 0.046], [0.12, -0.87, 0.04]), 26, 0.04, 116, 'dark'); for (const u of [-0.13, -0.04, 0.05]) K.part(oval(u, -0.88, 0.03, 0.03), 18, 0.03, 140, 'gold');
});
export const michael = () => person(688, 1376, 104, K => {
  plinth(K);
  K.sub(-0.12, -0.5, { color: 'gold' }).wing(0, 0, 0.74, -118, { flip: true, z: 4, n: 8, spread: 40 }); K.sub(0.16, -0.5, { color: 'gold' }).wing(0, 0, 0.62, -52, { z: 4, n: 8, spread: 40 });
  K.skirt([0, 0.3], 0.24, [-0.3, 0.32, 0.86], { color: 'brown', z: 16, n: 7 }).skirt([0, -0.12], 0.18, [-0.32, 0.32, 0.42], { color: '#a3683f', z: 34, n: 6 }); for (let i = 0; i < 11; i++) K.part(line([-0.3 + i * 0.06, 0.4, 0.026], [-0.3 + i * 0.06, 0.46, 0.018]), 18, 0.024, 84, 'gold');
  K.torso([0, -0.54], [0, -0.08], { w: 0.22, v: 0.18, color: '#a3683f', z: 44 }).part(blob([-0.2, -0.6], [0, -0.48], [0.2, -0.6], [0.24, -0.48], [0.02, -0.36], [-0.24, -0.48]), 24, 0.06, 90, 'cream').part(line([-0.2, -0.52, 0.05], [-0.3, -0.2, 0.045], [-0.28, 0.0, 0.02]), 20, 0.05, 84, 'cream');
  K.arm([0.2, -0.5], [0.38, -0.68], [0.24, -0.98], { z: 90, sleeve: 'skin', r: 0.068 });
  K.part(blob([0.16, -1.08], [0.3, -1.08], [0.265, -2.14], [0.23, -2.24], [0.195, -2.14]), 26, 0.06, 100, 'steel').lines([[[0.23, -1.1], [0.23, -2.18]], ...Array.from({ length: 12 }, (_, i) => [[0.18, -1.16 - i * 0.08], [0.23, -1.12 - i * 0.08], [0.28, -1.16 - i * 0.08]].slice(0, 2))], 0.012, 6).part(line([0.08, -1.06, 0.02], [0.13, -1.09, 0.03], [0.23, -1.08, 0.036], [0.33, -1.09, 0.03], [0.38, -1.06, 0.02]), 26, 0.034, 112, 'gold').part(line([0.23, -1.06, 0.026], [0.23, -0.96, 0.026]), 22, 0.026, 108, 'gold');
  K.part(line([0.1, 0.0, 0.016], [0.5, -0.42, 0.016], [0.6, -0.525, 0.004]), 20, 0.018, 100, 'gold').part(oval(0.46, -0.38, 0.03, 0.03), 22, 0.03, 104, 'gold');
  K.part(oval(0.1, -0.1, 0.19, 0.25, 0.3), 26, 0.06, 112, 'gold').part(oval(0.1, -0.1, 0.165, 0.225, 0.3), 14, 0.16, 120, 'steel').part(line([0.17, -0.27, 0.024], [0.03, 0.08, 0.024]), 20, 0.024, 136, 'gold').part(line([-0.0, -0.18, 0.022], [0.2, -0.1, 0.022]), 20, 0.022, 137, 'gold'); for (const [u, v] of [[0.18, -0.29], [0.02, 0.1], [-0.02, -0.19], [0.22, -0.09]]) K.part(oval(u, v, 0.034, 0.034), 18, 0.03, 140, 'gold');
  K.head(-0.02, -0.79, { r: 0.13, eyes: '#a99478', hair: 'long', look: 4, z: 84, hairColor: 'brown' });
});
export const astronomer = () => person(516, 860, 8, K => {
  plinth(K); K.leg([-0.08, 0.3], [-0.1, 0.56], [-0.12, 0.84], { z: 14, hose: 'hide', toe: -1 }).leg([0.09, 0.3], [0.13, 0.56], [0.14, 0.82], { z: 16, hose: 'hide' }); for (const u of [-0.1, 0.12]) K.part(line([u - 0.08, 0.48, 0.035], [u + 0.08, 0.48, 0.035]), 22, 0.034, 44, 'gold');
  K.skirt([0, -0.12], 0.19, [-0.24, 0.26, 0.36], { color: 'blue', z: 26, n: 6 }).torso([0, -0.54], [0, -0.08], { w: 0.24, v: 0.19, color: 'blue', z: 36 }).part(line([-0.18, -0.12, 0.026], [0.18, -0.13, 0.026]), 16, 0.026, 84, 'gold'); for (let i = 0; i < 5; i++) K.part(oval(0, -0.5 + i * 0.07, 0.014, 0.014), 14, 0.014, 92, 'gold');
  K.part(blob([0.1, -0.62], [0.26, -0.56], [0.22, -0.3], [0.02, -0.02], [-0.16, 0.3], [-0.24, 0.72], [-0.34, 0.66], [-0.32, 0.1], [-0.16, -0.18], [0.04, -0.34]), 40, 0.11, 78, '#b8863f').lines([[[0.18, -0.52], [0.0, -0.16], [-0.24, 0.3]], [[0.1, -0.48], [-0.1, -0.12], [-0.29, 0.5]], [[0.2, -0.36], [0.0, 0.0], [-0.18, 0.3]]], 0.022, 11).part(blob([0.2, -0.1], [0.32, 0.0], [0.36, 0.26], [0.26, 0.2]), 24, 0.06, 20, '#b8863f');
  K.arm([-0.22, -0.48], [-0.32, -0.2], [-0.34, -0.38], { z: 96, sleeve: 'blue' }).part(line([0.5, -0.34, 0.034], [0.34, -0.16, 0.03]), 26, 0.03, 108, 'gold').part(line([0.34, -0.16, 0.028], [0.12, 0.1, 0.024]), 26, 0.026, 106, 'hide').arm([0.22, -0.48], [0.34, -0.24], [0.33, -0.2], { z: 112, sleeve: 'blue' });
  K.head(0, -0.77, { r: 0.13, eyes: '#a99478', look: -5, beard: true, z: 74 }).part(blob([-0.17, -0.86], [-0.19, -1.0], [0, -1.09], [0.19, -1.0], [0.17, -0.86], [0, -0.88]), 44, 0.11, 106, 'blue').lines([[[-0.16, -0.9], [0, -1.02], [0.17, -0.98]], [[-0.17, -0.97], [-0.02, -1.06], [0.12, -1.04]]], 0.016, 9).part(oval(-0.02, -0.93, 0.045, 0.04), 24, 0.035, 150, 'gold');
});
export const chronicler = () => person(516, 860, 8, K => {
  plinth(K); K.bare([0.02, 0.6], [0.04, 0.72], [0.1, 0.84], { z: 12 }).bare([-0.1, 0.6], [-0.08, 0.74], [-0.04, 0.86], { z: 16 });
  K.skirt([0, -0.12], 0.18, [-0.24, 0.26, 0.76], { color: 'moss', z: 24, n: 6 }).torso([0, -0.54], [0, -0.08], { w: 0.2, v: 0.17, color: 'moss', z: 32 });
  K.part(blob([-0.22, -0.6], [0.04, -0.64], [0.02, -0.4], [-0.08, 0.0], [-0.14, 0.76], [-0.32, 0.72], [-0.32, 0.0]), 38, 0.13, 60, 'wine').lines([[[-0.14, -0.5], [-0.2, 0.1], [-0.24, 0.7]], [[-0.04, -0.52], [-0.14, 0.0], [-0.18, 0.7]]], 0.022, 11).part(line([0.02, -0.16, 0.06], [0.14, -0.1, 0.05], [0.2, 0.24, 0.03]), 26, 0.05, 78, 'wine');
  K.arm([0.12, -0.46], [0.2, -0.16], [0.4, -0.24], { z: 84, sleeve: 'moss' }).part(poly([0.26, -0.36], [0.5, -0.56], [0.58, -0.44], [0.34, -0.2]), 22, 0.03, 96, 'cream').part(poly([0.24, -0.33], [0.32, -0.38], [0.4, -0.22], [0.33, -0.17]), 20, 0.03, 108, 'dark').arm([-0.12, -0.46], [-0.04, -0.2], [0.24, -0.28], { z: 112, sleeve: 'moss' });
  K.side(0.02, -0.78, { r: 0.135, hair: 'long', beard: true, z: 70 }).part(blob([-0.16, -0.86], [-0.14, -1.04], [0.02, -1.08], [0.16, -1.02], [0.16, -0.86]), 40, 0.1, 104, 'gold').part(line([-0.17, -0.86, 0.036], [0, -0.87, 0.042], [0.17, -0.86, 0.036]), 24, 0.036, 120, 'gold');
});
