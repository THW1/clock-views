// === CONTEXT ===
// Purpose:     Draws the parts of the Prague dial as reliefs: wall, moulding, plate, numerals, rings, arms, Sun.
// Decisions:   Lines and scales come from the formulas in core/prague.mjs. Numerals and signs are drawn here as pen
//              strokes after the old forms (4 as a loop, 7 as a peak); no font has them.
//              Own drawing, measured against photos but not traced: the photos are CC BY-SA, this project is MIT.
//              The Roman numerals are a part of their own, because summer time turns them (see core/prague.mjs).
// Constraints: Browser only; run by build/bake.mjs.
// Invariants:  U = pixels per plate radius, the same for all parts, so that gold looks equally thick everywhere.
//              Turning parts are drawn in the position of angle 0 (pointing up; zodiac with 0 degrees Aries up).
// Related:     core/scene.mjs lists the parts with size and height.
// === END CONTEXT ===
import { Relief, pen, limb, ring, paint, hex, fbm, noise } from './relief.js';
import { radius, altitudeCircle, halfDay, ECLIPTIC } from '../core/prague.mjs';
import { EPS, equatorial } from '../core/sky.mjs';

export const U = 860;
const GOLD = hex('#d9a441'), BLACK = hex('#1d2127'), SKY = hex('#476f80'), EARTH = hex('#5a7f9b'), RED = hex('#84352c'), NIGHT = hex('#1f2229'), IRON = hex('#24262a');
const gold = (h = 7, bevel = 5, profile = 'flat') => ({ h, bevel, profile, color: GOLD, gold: 1, rough: 1.3, grain: 17 });
const rad = a => a * Math.PI / 180;
const at = (c, r, a) => [c + r * U * Math.sin(rad(a)), c - r * U * Math.cos(rad(a))];
const upright = (ctx, c, r, a, f) => { ctx.save(); ctx.translate(...at(c, r, a)); ctx.rotate(rad(a)); f(ctx); ctx.restore(); };

const DIGIT = [
  'M.3,.04 C.02,.14 .02,.86 .3,.97 C.58,.86 .58,.14 .3,.04',
  'M.14,.16 L.32,.03 L.32,.98 M.16,.98 L.48,.94',
  'M.06,.22 C.14,-.02 .52,-.02 .5,.24 C.48,.5 .14,.72 .06,.96 C.24,.84 .4,1.02 .6,.88',
  'M.08,.1 C.24,-.04 .52,.02 .48,.24 C.45,.42 .3,.46 .2,.46 C.44,.46 .58,.62 .52,.82 C.44,1.04 .16,1.0 .04,.86',
  'M.02,.98 C.24,.62 .54,.36 .5,.16 C.46,-.02 .2,-.02 .18,.16 C.16,.36 .44,.66 .64,.98',
  'M.54,.04 L.2,.08 L.13,.44 C.34,.34 .57,.46 .53,.7 C.49,.96 .2,1.02 .04,.88',
  'M.5,.04 C.2,.12 .04,.4 .06,.7 C.08,1.02 .5,1.04 .54,.74 C.56,.5 .28,.42 .1,.62',
  'M.04,.98 C.16,.62 .26,.32 .32,.04 C.4,.32 .5,.66 .6,.98',
  'M.3,.46 C.04,.36 .06,.03 .3,.03 C.54,.03 .56,.36 .3,.46 C.0,.58 .02,.98 .3,.98 C.58,.98 .6,.58 .3,.46',
  'M.1,.97 C.4,.88 .56,.6 .54,.3 C.52,-.02 .1,-.04 .06,.26 C.04,.5 .32,.58 .5,.38',
];
const SIGN = [
  'M.1,.38 C-.02,.1 .3,.0 .4,.26 C.47,.46 .5,.7 .5,1 M.5,1 C.5,.7 .53,.46 .6,.26 C.7,.0 1.02,.1 .9,.38',
  'M.08,.02 C.18,.36 .36,.4 .5,.4 C.64,.4 .82,.36 .92,.02 M.5,.4 C.12,.4 .12,.98 .5,.98 C.88,.98 .88,.4 .5,.4',
  'M.08,.03 C.3,.17 .7,.17 .92,.03 M.08,.97 C.3,.83 .7,.83 .92,.97 M.32,.14 L.32,.86 M.68,.14 L.68,.86',
  'M.97,.3 C.72,.02 .28,.02 .1,.26 M.24,.22 C.02,.22 .02,.52 .24,.52 C.46,.52 .46,.22 .24,.22 M.03,.7 C.28,.98 .72,.98 .9,.74 M.76,.48 C.54,.48 .54,.78 .76,.78 C.98,.78 .98,.48 .76,.48',
  'M.24,.46 C.02,.46 .02,.78 .24,.78 C.46,.78 .46,.46 .24,.46 M.38,.54 C.3,.3 .2,.02 .5,.02 C.82,.02 .74,.34 .66,.6 C.56,.92 .76,1.06 .94,.84',
  'M.0,.1 C.12,.1 .14,.2 .14,.32 L.14,.86 M.14,.32 C.2,.05 .36,.08 .36,.32 L.36,.86 M.36,.32 C.42,.05 .58,.08 .58,.32 L.58,.78 C.58,.95 .72,1 .84,1 M.58,.42 C.7,.22 .92,.3 .86,.54 C.8,.76 .62,.9 .46,1',
  'M.05,.94 L.95,.94 M.05,.7 L.38,.7 C.14,.5 .2,.1 .5,.1 C.8,.1 .86,.5 .62,.7 L.95,.7',
  'M.0,.1 C.12,.1 .14,.2 .14,.32 L.14,.86 M.14,.32 C.2,.05 .36,.08 .36,.32 L.36,.86 M.36,.32 C.42,.05 .58,.08 .58,.32 L.58,.78 C.58,.98 .78,1 .96,.8 M.76,.76 L.97,.78 L.98,.98',
  'M.08,.95 L.92,.06 M.5,.05 L.92,.05 L.92,.48 M.2,.48 L.56,.86',
  'M.0,.08 C.14,.1 .18,.3 .18,.5 L.2,.76 M.18,.46 C.25,.08 .46,.04 .48,.36 C.5,.72 .44,.96 .24,1.02 M.48,.62 C.56,.4 .92,.46 .86,.72 C.8,.94 .5,.9 .48,.66',
  'M.02,.42 L.22,.2 L.38,.42 L.56,.2 L.72,.42 L.9,.2 L.99,.3 M.02,.78 L.22,.56 L.38,.78 L.56,.56 L.72,.78 L.9,.56 L.99,.66',
  'M.14,.02 C.42,.3 .42,.7 .14,.98 M.86,.02 C.58,.3 .58,.7 .86,.98 M.14,.5 L.86,.5',
];

/** Roman numeral, centred, height 1: broad and fine strokes with serifs. */
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], WIDE = { I: 0.31, V: 0.68, X: 0.68 };
function roman(ctx, text, size) {
  const total = [...text].reduce((s, c) => s + WIDE[c], 0);
  ctx.scale(size, size);
  const bar = (x1, y1, x2, y2, w) => { ctx.beginPath(); ctx.moveTo(x1 - w / 2, y1); ctx.lineTo(x1 + w / 2, y1); ctx.lineTo(x2 + w / 2, y2); ctx.lineTo(x2 - w / 2, y2); ctx.fill(); };
  const serif = (x, y, w) => { const s = y < 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x + w * 0.45, y + s * 0.05, x + w * 0.4, y + s * 0.12); ctx.lineTo(x - w * 0.4, y + s * 0.12); ctx.quadraticCurveTo(x - w * 0.45, y + s * 0.05, x - w, y); ctx.fill(); };
  let x = -total / 2;
  for (const c of text) {
    const m = x + WIDE[c] / 2; x += WIDE[c];
    if (c === 'I') { bar(m, -0.5, m, 0.5, 0.15); serif(m, -0.5, 0.135); serif(m, 0.5, 0.135); }
    if (c === 'V') { bar(m - 0.2, -0.5, m, 0.5, 0.17); bar(m + 0.2, -0.5, m, 0.5, 0.09); serif(m - 0.2, -0.5, 0.13); serif(m + 0.2, -0.5, 0.11); }
    if (c === 'X') { bar(m - 0.21, -0.5, m + 0.21, 0.5, 0.17); bar(m + 0.21, -0.5, m - 0.21, 0.5, 0.09); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) serif(m + a * 0.21, b * 0.5, 0.115); }
  }
}

/** Wall of ashlar, repeats every 2.8 plate radii in both directions. */
export function stone() {
  const T = 2160, m = 48, S = T + 2 * m, R = new Relief(S), tone = hex('#a08f74'), H = T / 9, B = T / 6;
  const n = (x, y, f, k) => { let s = 0, a = 0.5; for (; k--; f *= 2, a /= 2) s += a * noise(((x - m) / T + 1) * f, ((y - m) / T + 1) * f, f); return s; };
  R.add(x => x.fillRect(0, 0, S, S), { color: (x, y) => { const a = n(x, y, 16, 5), f = 0.72 + 0.42 * a + 0.1 * noise(x / 1.7, y / 1.7); return [tone[0] * f, tone[1] * f * (0.97 + 0.06 * a), tone[2] * f * 0.96]; }, z: 0 });
  for (let k = 0; k < S * S; k++) R.H[k] += 7 * n(k % S, (k / S) | 0, 90, 4);
  R.cut(x => { for (let j = -1; j <= 9; j++) { x.fillRect(0, m + j * H - 3, S, 6); const row = (j + 9) % 9; for (let i = -1; i <= 6; i++) x.fillRect(m + (i + (row % 2) / 2 + 0.3 * noise(((i + 6) % 6) * 3.3, row * 5.1)) * B, m + j * H, 6, H); } }, 9, 1.6, 0.4);
  return R.finish({ hollow: 0.06, wide: 16, crop: m });
}

export function moulding() {
  const S = 2560, c = S / 2, k = U, R = new Relief(S), dark = hex('#6d5f4c');
  const old = (x, y) => { const f = 0.75 + 0.5 * fbm(x / 72, y / 72, 5); return dark.map(v => v * f); };
  R.add(x => ring(x, c, c, 1.47 * k, 1.1 * k), { h: 17, bevel: 17, z: 0, color: old, rough: 3, grain: 36 });
  for (const [a, b, h, e] of [[1.46, 1.39, 27, 0.035], [1.265, 1.2, 25, 0.033]]) R.add(x => ring(x, c, c, a * k, b * k), { h, bevel: e * k, profile: 'round', color: old, rough: 3, grain: 36 });
  R.cut(x => ring(x, c, c, 1.385 * k, 1.27 * k), 19, 8, 0.2);
  R.cut(x => { x.lineWidth = 5; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(...at(c, 1.17, i * 45 + 16.9)); x.lineTo(...at(c, 1.47, i * 45 + 16.9)); x.stroke(); } }, 8, 1.4, 0.35);
  for (let i = 0; i < 32; i++) {              // leaves in the hollow
    const f = (x, d) => upright(x, c, 1.327, i * 11.25, x => { x.scale(k, k); d(x); });
    R.add(x => f(x, x => { for (const [dx, dy, r, t] of [[0, -0.012, 0.03, 0], [-0.038, 0.002, 0.024, -0.6], [0.038, 0.002, 0.024, 0.6], [-0.022, 0.03, 0.02, -1.4], [0.022, 0.03, 0.02, 1.4]]) { x.beginPath(); x.ellipse(dx, dy, r * 0.8, r * 1.25, t, 0, 7); x.fill(); } }), { h: 27, bevel: 22, profile: 'round', color: (x, y) => dark.map(v => v * (0.85 + 0.45 * fbm(x / 48, y / 48))), rough: 2, grain: 19 });
    R.cut(x => f(x, x => { x.lineWidth = 0.007; x.beginPath(); x.moveTo(0, 0.045); x.lineTo(0, -0.04); x.moveTo(0, 0.03); x.lineTo(-0.05, -0.005); x.moveTo(0, 0.03); x.lineTo(0.05, -0.005); x.stroke(); }), 11, 1.6, 0.3);
  }
  return R.finish({ hollow: 0.05, wide: 19, worn: hex('#bba98a'), wear: 0.2 });
}

export function plate() {
  const S = Math.ceil(2.06 * U), c = S / 2, R = new Relief(S);
  const disc = (x, r, y = 0) => { x.beginPath(); x.arc(c, c + y * U, r * U, 0, 7); x.fill(); };
  const clip = x => { x.beginPath(); x.arc(c, c, U, 0, 7); x.clip(); };
  const line = (f, w = 5.5, o) => R.add(x => { clip(x); x.lineWidth = w; x.beginPath(); f(x); x.stroke(); }, o ?? gold(5, 3));
  R.add(x => disc(x, 1), { color: paint(SKY, 0.16, 90, 50), z: 0, rough: 1.4, grain: 9 });
  const hz = altitudeCircle(0), nt = altitudeCircle(-18);
  R.add(x => { clip(x); disc(x, hz.r, hz.y); }, { color: paint(RED, 0.16, 90, 50) });
  R.add(x => disc(x, nt.r, nt.y), { color: paint(NIGHT, 0.2, 90, 50) });
  line(x => x.arc(c, c + hz.y * U, hz.r * U, 0, 7));
  for (let k = 1; k < 12; k++) line(x => { for (let d = -EPS; d <= EPS + 0.01; d += EPS / 12) { const h = halfDay(d), p = at(c, radius(d), -h + h * k / 6); d === -EPS ? x.moveTo(...p) : x.lineTo(...p); } });
  line(x => x.arc(c, c, radius(0) * U, 0, 7));
  R.add(x => disc(x, radius(-EPS)), { color: paint(EARTH, 0.14, 80, 60), z: 0, level: true, rough: 1.4, grain: 9 });
  line(x => x.arc(c, c, radius(-EPS) * U, 0, 7), 6.5);
  // Earth: a globe turned to 50 degrees north
  const g = 0.235, P = (la, lo) => { const s = Math.sin(rad(la)), q = Math.cos(rad(la)), e = Math.cos(rad(50)), f = Math.sin(rad(50)), z = f * s + e * q * Math.cos(rad(lo)); return [c + g * U * q * Math.sin(rad(lo)), c - g * U * (e * s - f * q * Math.cos(rad(lo))), z]; };
  R.add(x => disc(x, g), { h: 9, bevel: g * U, profile: 'round', color: paint(hex('#4b83b0'), 0.25, 50, 40) });
  const arcs = pts => line(x => { let on = false; for (const [u, v, z] of pts) { if (z < 0) { on = false; continue; } on ? x.lineTo(u, v) : x.moveTo(u, v); on = true; } }, 3.6, gold(3, 2));
  for (let lo = 0; lo < 360; lo += 20) arcs(Array.from({ length: 81 }, (_, i) => P(-80 + 2 * i, lo)));
  for (let la = -60; la <= 80; la += 20) arcs(Array.from({ length: 181 }, (_, i) => P(la, 2 * i)));
  line(x => x.arc(c, c, g * U, 0, 7), 5);
  // hours of the day 1 to 12, and the words on the horizon
  const ink = { color: hex('#15181c') };
  for (let k = 1; k <= 12; k++) { const d = 12, h = halfDay(d), a = -h + h * (k - 0.5) / 6; R.add(x => { const [u, v] = at(c, 0.8, a), s = 0.052 * U, t = String(k); [...t].forEach((q, i) => pen(x, ['', 'M.12,.18 L.34,.03 L.34,.98', DIGIT[2], DIGIT[3], 'M.44,.98 L.44,.03 L.04,.68 L.62,.68', DIGIT[5], DIGIT[6], 'M.04,.06 L.56,.06 C.36,.36 .24,.64 .22,.98', DIGIT[8], DIGIT[9]][+q] || DIGIT[0], u + (i - t.length / 2) * s * 0.7, v - s / 2, s, { w: 0.13 })); }, ink); }
  const word = (t, r0, y0, a, dir) => R.add(x => { x.font = `600 ${0.05 * U}px Cinzel`; x.textAlign = 'center'; x.textBaseline = 'middle'; [...t].forEach((q, i) => { const b = a + dir * (i - (t.length - 1) / 2) * 0.058 / r0; x.save(); x.translate(c + r0 * U * Math.sin(b), c + y0 * U - r0 * U * Math.cos(b)); x.rotate(b); x.fillText(q, 0, 0); x.restore(); }); }, ink);
  word('ORTVS', hz.r + 0.045, hz.y, rad(-37), 1); word('AVRORA', hz.r - 0.055, hz.y, rad(-40), 1);
  word('OCCASVS', hz.r + 0.045, hz.y, rad(37), 1); word('CREPVSCVLVM', hz.r - 0.055, hz.y, rad(40), 1);
  R.add(x => ring(x, c, c, U * 1.012, U * 0.988), gold(9, 6, 'round'));
  return R.finish({ hollow: 0.05, wide: 10 });
}

export function numerals() {
  const S = Math.ceil(2.06 * U), c = S / 2, R = new Relief(S);
  for (let h = 0; h < 24; h++) R.add(x => upright(x, c, 0.913, h * 15, x => roman(x, ROMAN[(h + 11) % 12], 0.118 * U)), gold(15, 9));
  return R.finish({ hollow: 0.04, wide: 6 });
}

export function czechRing() {                 // 24 at the top
  const S = Math.ceil(2.36 * U), c = S / 2, R = new Relief(S);
  R.add(x => ring(x, c, c, 1.165 * U, 1.004 * U), { h: 8, bevel: 8, color: paint(BLACK, 0.25, 70, 40), z: 0, rough: 1.2, grain: 10 });
  R.add(x => { ring(x, c, c, 1.165 * U, 1.151 * U); ring(x, c, c, 1.032 * U, 1.018 * U); }, gold(9, 6, 'round'));
  for (let h = 1; h <= 24; h++) R.add(x => upright(x, c, 1.0915, h * 15, x => { const s = 0.088 * U, t = String(h), w = 0.6 * s; [...t].forEach((q, i) => pen(x, DIGIT[+q], (i - t.length / 2) * w, -s / 2, s, { w: 0.15 })); }), gold(13, 8));
  return R.finish({ hollow: 0.04, wide: 8 });
}

export function zodiacRing() {                // 0 degrees Aries up; centre = centre of the ecliptic
  const E = ECLIPTIC.r, S = Math.ceil(2.05 * E * U + 30), c = S / 2, R = new Relief(S);
  // centre of the ecliptic seen from the dial centre, for hour angle 0 of Aries: 90 degrees to the left
  const ox = -ECLIPTIC.off * U, oy = 0, pt = l => { const { ra, dec } = equatorial(l), r = radius(dec) * U; return [r * Math.sin(rad(-ra)) - ox, -r * Math.cos(rad(-ra)) - oy]; };
  const cut = (p, r) => { let k = 1; for (; k > 0; k -= 0.002) { const u = -ox + (p[0] + ox) * k, v = -oy + (p[1] + oy) * k; if (Math.hypot(u, v) <= r) return [u, v]; } };
  const B = E * 0.885 * U, I = E * 0.635 * U;
  for (let i = 0; i < 72; i++) { const p = pt(i * 5), q = cut(p, B - 4); R.add(x => { x.lineWidth = i % 6 ? 6.5 : 9; x.beginPath(); x.moveTo(c + p[0], c + p[1]); x.lineTo(c + q[0], c + q[1]); x.stroke(); }, { ...gold(9, 4), z: 0 }); }
  R.add(x => ring(x, c, c, B, I), { h: 10, bevel: 8, color: paint(BLACK, 0.25, 70, 40), z: 0, rough: 1.2, grain: 10 });
  R.add(x => { ring(x, c, c, E * U + 7, E * U - 7); }, { ...gold(11, 6, 'round'), z: 0 });
  R.add(x => { ring(x, c, c, B + 6, B - 6); ring(x, c, c, I + 6, I - 6); }, gold(8, 6, 'round'));
  for (let i = 0; i < 72; i++) { const [u, v] = pt(i * 5); R.add(x => { x.beginPath(); x.arc(c + u, c + v, 5, 0, 7); x.fill(); }, gold(5, 5, 'round')); }
  for (let i = 0; i < 12; i++) {
    const p = pt(i * 30), a = cut(p, B), b = cut(p, I);
    R.add(x => { x.lineWidth = 8; x.beginPath(); x.moveTo(c + a[0], c + a[1]); x.lineTo(c + b[0], c + b[1]); x.stroke(); }, gold(8, 4));
    const m = pt(i * 30 + 15), u = cut(m, B), v = cut(m, I), n = pt(i * 30 + 30), wide = Math.hypot(...[0, 1].map(q => (cut(n, (B + I) / 2)[q] - cut(p, (B + I) / 2)[q])));
    const X = (u[0] + v[0]) / 2, Y = (u[1] + v[1]) / 2, s = Math.min(0.118 * U, wide * 0.62), t = Math.atan2(X + ox, -(Y + oy));
    R.add(x => { x.save(); x.translate(c + X, c + Y); x.rotate(t); pen(x, SIGN[i], -s / 2, -s / 2, s, { w: 0.14, angle: -45 }); x.restore(); }, gold(13, 7));
  }
  return R.finish({ hollow: 0.04, wide: 8 });
}

// Arms point up. w wide, from y = -back to +reach (plate radii).
function arm(w, back, reach, draw) {
  const W = Math.ceil(w * U), S = Math.ceil((back + reach) * U), R = new Relief(W, S);
  draw(R, W / 2, y => (reach - y) * U);
  return R.finish({ hollow: 0.04, wide: 6, worn: hex('#6b6a66'), wear: 0.25 });
}
const iron = (h = 12, bevel = 7) => ({ h, bevel, color: paint(IRON, 0.3, 30, 30), rough: 2, grain: 14, z: 0 });
const bar = (c, Y, a, b, w1, w2) => x => { x.beginPath(); x.moveTo(c - w1, Y(a)); x.lineTo(c - w2, Y(b)); x.lineTo(c + w2, Y(b)); x.lineTo(c + w1, Y(a)); x.fill(); };
export const ARMS = { sun: [0.16, 0.62, 1.16], moon: [0.1, 0.3, 0.86], star: [0.13, 0.42, 0.97] };

export const sunArm = () => arm(...ARMS.sun, (R, c, Y) => {
  R.add(bar(c, Y, -0.56, 0.99, 13, 9), iron());
  R.add(x => { x.beginPath(); x.ellipse(c, Y(-0.57), 32, 12, 0, 0, 7); x.fill(); }, iron(12, 9));
  R.add(bar(c, Y, 0, 0.55, 7, 7), gold(9, 5, 'round'));
  const s = 0.001 * U, L = (...p) => x => limb(x, p.map(([u, v, r]) => [c + u * s, Y(v), r * s]));    // the golden hand
  R.add(L([0, 0.955, 11], [0, 0.985, 15]), gold(12, 9, 'round'));
  R.add(x => { x.beginPath(); x.ellipse(c, Y(1.0), 26 * s, 9 * s, 0, 0, 7); x.fill(); }, gold(10, 7, 'round'));
  R.add(L([-3, 1.035, 24], [-2, 1.06, 25]), { ...gold(16, 18, 'round') });
  R.add(L([22, 1.02, 9], [34, 1.05, 8], [31, 1.075, 6]), gold(12, 7, 'round'));
  for (const [u, t] of [[14, 1.092], [2, 1.095], [-22, 1.085]]) R.add(L([u, 1.06, 8], [u, t, 7.5], [u + 2, t - 0.022, 7]), gold(12, 7, 'round'));
  R.add(L([-10, 1.07, 9], [-10, 1.115, 7.5], [-9, 1.15, 5]), gold(15, 7, 'round'));
  R.cut(x => { x.lineWidth = 2.4 * s; for (const u of [-16, -3, 9]) { x.beginPath(); x.moveTo(c + u * s, Y(1.062)); x.lineTo(c + (u + 1) * s, Y(1.09)); x.stroke(); } }, 6, 1, 0.35);
});
export const moonArm = () => arm(...ARMS.moon, (R, c, Y) => { R.add(bar(c, Y, -0.27, 0.84, 12, 8), iron()); R.add(x => { x.beginPath(); x.moveTo(c - 22, Y(0.8)); x.lineTo(c, Y(0.86)); x.lineTo(c + 22, Y(0.8)); x.lineTo(c, Y(0.77)); x.fill(); }, iron(12, 8)); });
export const starArm = () => arm(...ARMS.star, (R, c, Y) => {
  R.add(bar(c, Y, -0.41, 0.92, 7, 6), iron(9, 5));
  R.add(x => { x.beginPath(); for (let i = 0; i < 12; i++) { const r = (i % 2 ? 0.019 : 0.046) * U; x.lineTo(c + r * Math.sin(i * Math.PI / 6), Y(0.92) - r * Math.cos(i * Math.PI / 6)); } x.fill(); }, { ...gold(16, 18, 'ridge'), z: 8 });
});

export function sun() {
  const S = Math.ceil(0.25 * U), c = S / 2, R = new Relief(S), r = 0.05 * U;
  for (let i = 0; i < 32; i++) {
    const a = rad(i * 11.25), l = (i % 2 ? 0.092 : 0.118) * U, w = i % 2 ? 0.075 : 0.1, p = (q, t) => [c + q * Math.sin(a + t), c - q * Math.cos(a + t)];
    R.add(x => { x.beginPath(); x.moveTo(...p(r * 0.8, -w * 1.3)); x.quadraticCurveTo(...p(l * 0.75, i % 2 ? w * 0.4 : -w * 1.1), ...p(l, 0)); x.quadraticCurveTo(...p(l * 0.75, i % 2 ? w * 1.5 : w * 0.4), ...p(r * 0.8, w * 1.3)); x.fill(); }, { ...gold(9, 7, 'ridge'), z: 0 });
  }
  R.add(x => { x.beginPath(); x.arc(c, c, r, 0, 7); x.fill(); }, { ...gold(26, r, 'round'), z: 8 });
  return R.finish({ hollow: 0.03, wide: 6 });
}
export function hub() { const S = 90, R = new Relief(S); R.add(x => { x.beginPath(); x.arc(45, 45, 40, 0, 7); x.fill(); }, { ...iron(16, 22), profile: 'round' }); R.add(x => { x.beginPath(); x.arc(45, 45, 20, 0, 7); x.fill(); }, gold(12, 20, 'round')); return R.finish({}); }
