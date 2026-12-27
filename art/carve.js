// === CONTEXT ===
// Purpose:     Tools to carve figures: rounded pieces laid over each other from back to front, then cuts.
//              People, animals with four legs and wings are built from the same few pieces.
// Decisions:   Figures are described in units of their own (about -1 to 1) and work at any size, so they can be judged
//              large on a sheet and used small on the dial.
//              The faces stay simple: at the size of the dial an eye has two pixels.
// Constraints: Browser only; needs art/relief.js.
// Invariants:  z = height at which a piece lies; pieces in front need a higher z than what they cover.
// Related:     art/rostock-figures.js and art/rostock.js use it.
// === END CONTEXT ===
import { limb, fbm, hex } from './relief.js';

/** Closed smooth outline through points. */
export const blob = (...p) => x => {
  const n = p.length; x.beginPath(); x.moveTo(...p[0]);
  for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]; x.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  x.fill();
};
export const poly = (...p) => x => { x.beginPath(); p.forEach(q => x.lineTo(...q)); x.closePath(); x.fill(); };
export const oval = (u, v, a, b, t = 0) => x => { x.beginPath(); x.ellipse(u, v, a, b, t, 0, 7); x.fill(); };
export const line = (...p) => x => limb(x, p);
/** Points of a curve, for limbs that bend: from [x, y, r] over a control point to [x, y, r]. */
export const bend = (a, c, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1], a[2] + (b[2] - a[2]) * t]; });

export const COLORS = { stone: '#5a655c', robe: '#4d6360', dark: '#3f5350', skin: '#b38a68', hose: '#8c3b32', white: '#c9c1ac', hair: '#5b4330', slate: '#566268', hide: '#6d6455', fawn: '#80694a', wood: '#7a5a3c', brown: '#6d5a48', gold: '#c99a45', pale: '#b79d63', night: '#2f3841', leaf: '#5d6b3e', straw: '#b59b5c', pig: '#b78a72' };

export class Carving {
  constructor(R, M, q, color = 'stone') { this.R = R; this.M = M; this.q = q; this.color = color; }
  /** A place on this carving with its own units; turn in degrees clockwise; flip mirrors left and right. */
  sub(x, y, { s = 1, turn = 0, flip = false, color = this.color } = {}) { return new Carving(this.R, this.M.translate(x, y).rotate(turn).scale(flip ? -s : s, s), this.q * s, color); }
  draw(f) { return x => { x.setTransform(this.M); f(x); }; }
  /** Like part, but it grows out of what lies below. */
  grow(f, h, bevel, z, color = this.color) { return this.part(f, h, bevel, z, color, true); }
  part(f, h, bevel, z, color = this.color, merge = false) {
    const k = 0.00265 * this.q, c = hex(COLORS[color]);
    this.R.add(this.draw(f), { h: h * k, bevel: bevel * this.q, profile: 'round', z: z * k, level: true, merge, rough: 2.2 * k, grain: Math.max(5, 10 * k), color: (x, y, t) => { const n = 0.8 + 0.36 * fbm(x / 34, y / 28) + 0.1 * t; return [c[0] * n, c[1] * n, c[2] * n]; } });
    return this;
  }
  cut(f, w = 0.014, depth = 9) { this.R.cut(this.draw(x => { x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); f(x); x.stroke(); }), depth * 0.004 * this.q, Math.max(0.6, 0.003 * this.q), 0.34); return this; }
  lines(list, w, depth) { return this.cut(x => { for (const [a, ...rest] of list) { x.moveTo(...a); if (rest.length === 2) x.quadraticCurveTo(...rest[0], ...rest[1]); else for (const p of rest) x.lineTo(...p); } }, w, depth); }

  // ---- people. Upright, height about 1.8: head at y = -0.75, feet at y = 0.9
  head(x, y, { r = 0.14, look = 0, hair = 'short', hat, beard, z = 60, tone = 'skin', hairColor = 'hair', eyes = 'white' } = {}) {
    const S = this.sub(x, y, { s: r / 0.14, turn: look });
    if (hair === 'long') { S.part(blob([-0.11, -0.16], [0.11, -0.16], [0.165, -0.02], [0.17, 0.12], [0.2, 0.24], [0.11, 0.27], [-0.11, 0.27], [-0.2, 0.24], [-0.17, 0.12], [-0.165, -0.02]), 26, 0.08, z - 14, hairColor); S.lines([[[-0.135, 0], [-0.15, 0.12], [-0.17, 0.24]], [[0.135, 0], [0.15, 0.12], [0.17, 0.24]], [[-0.12, 0.1], [-0.12, 0.18], [-0.13, 0.25]], [[0.12, 0.1], [0.12, 0.18], [0.13, 0.25]]], 0.012, 6); }
    else S.part(oval(0, -0.02, 0.155, 0.165), 26, 0.09, z - 10, hairColor);
    S.part(oval(0, 0.02, 0.112, 0.148), 34, 0.11, z, tone);
    if (beard) S.part(blob([-0.1, 0.06], [0.1, 0.06], [0.09, 0.2], [0, 0.29], [-0.09, 0.2]), 24, 0.06, z + 10, hairColor);
    S.part(line([0, -0.015, 0.012], [0, 0.055, 0.02]), 10, 0.02, z + 32, tone);
    for (const s of [-1, 1]) S.part(oval(0.047 * s, -0.008, 0.026, 0.016), 6, 0.012, z + 30, eyes).cut(c => { c.moveTo(0.047 * s, -0.008); c.lineTo(0.048 * s, -0.007); }, 0.022, 10);
    S.lines([[[-0.078, -0.026], [-0.048, -0.046], [-0.018, -0.026]], [[0.018, -0.026], [0.048, -0.046], [0.078, -0.026]], [[-0.038, 0.092], [0, 0.102], [0.038, 0.092]]], 0.012, 8);
    if (hair !== 'none') S.part(blob([-0.13, 0.0], [-0.14, -0.1], [-0.06, -0.18], [0.06, -0.18], [0.14, -0.1], [0.13, 0.0], [0.08, -0.08], [0, -0.1], [-0.08, -0.08]), 20, 0.04, z + 16, hairColor);
    if (hat === 'cap') S.part(blob([-0.14, -0.08], [-0.13, -0.19], [0, -0.25], [0.13, -0.19], [0.14, -0.08], [0, -0.06]), 30, 0.08, z + 30, 'white').part(line([-0.18, -0.09, 0.028], [-0.09, -0.072, 0.034], [0, -0.066, 0.036], [0.09, -0.072, 0.034], [0.18, -0.09, 0.028]), 20, 0.034, z + 42, 'white');
    if (hat === 'hood') S.part(blob([-0.17, 0.08], [-0.17, -0.1], [0, -0.23], [0.17, -0.1], [0.17, 0.08], [0.1, -0.06], [0, -0.1], [-0.1, -0.06]), 26, 0.05, z + 24, this.color);
    if (hat === 'band') S.part(line([-0.13, -0.085, 0.018], [0, -0.115, 0.018], [0.13, -0.085, 0.018]), 12, 0.018, z + 34, 'gold');
    return this;
  }
  arm(shoulder, elbow, hand, { r = 0.075, z = 44, sleeve = this.color } = {}) {
    this.grow(line([...shoulder, r * 1.15], [...elbow, r]), 40, r * 1.1, z - 6, sleeve).part(line([...elbow, r], [...hand, r * 0.62]), 32, r, z + 6, sleeve);
    return this.part(oval(hand[0] + (hand[0] - elbow[0]) * 0.09, hand[1] + (hand[1] - elbow[1]) * 0.09, r * 0.72, r * 0.72), 24, r * 0.7, z + 12, 'skin');
  }
  leg(hip, knee, foot, { r = 0.085, z = 14, hose = 'hose', toe = 1 } = {}) {
    this.part(line([...hip, r * 1.15], [...knee, r * 0.85], [...foot, r * 0.55]), 34, r * 1.1, z, hose);
    return this.part(line([foot[0] - toe * 0.02, foot[1] + 0.02, 0.052], [foot[0] + toe * 0.13, foot[1] + 0.045, 0.032]), 26, 0.05, z + 8, 'dark');
  }
  /** Coat with belt; hem = [left, right, y]. */
  coat({ lean = 0, hem = [-0.27, 0.27, 0.38], waist = 0.0, z = 26, color = this.color, wide = 0.2 } = {}) {
    const [a, b, y] = hem;
    this.part(blob([lean - wide * 0.55, -0.62], [lean + wide * 0.55, -0.62], [lean + wide, -0.5], [lean * 0.6 + wide * 0.86, -0.2], [wide * 0.8, waist], [b, y - 0.08], [b - 0.02, y], [(a + b) / 2, y + 0.03], [a + 0.02, y], [a, y - 0.08], [-wide * 0.8, waist], [lean * 0.6 - wide * 0.86, -0.2], [lean - wide, -0.5]), 46, 0.17, z, color);
    this.lines([[[-wide * 0.45, waist + 0.06], [a * 0.7, (waist + y) / 2], [a * 0.66, y - 0.02]], [[0, waist + 0.06], [(a + b) * 0.2, (waist + y) / 2], [(a + b) / 2, y]], [[wide * 0.45, waist + 0.06], [b * 0.7, (waist + y) / 2], [b * 0.66, y - 0.02]]], 0.02, 10);
    return this.part(line([-wide * 0.86, waist, 0.03], [0, waist + 0.025, 0.03], [wide * 0.86, waist, 0.03]), 14, 0.03, z + 40, 'brown');
  }
  ground(a = -0.5, b = 0.5, y = 0.98, color = 'brown') { return this.part(blob([a, y - 0.03], [(a + b) / 2, y - 0.07], [b, y - 0.03], [b - 0.03, y + 0.05], [a + 0.03, y + 0.05]), 14, 0.05, 2, color); }

  // ---- wings: rows of feathers from the outside in. From the shoulder at 0,0 towards the tip
  wing(x, y, len, turn, { flip = false, n = 8, spread = 62, z = 10, color = this.color } = {}) {
    const S = this.sub(x, y, { s: len, turn, flip, color });
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = (-spread * t) * Math.PI / 180, l = 1 - 0.52 * t, b = 0.075 + 0.03 * t, c = Math.cos(a), s = -Math.sin(a), u = 0.1 * (1 - t); S.part(blob([u, 0.02 * i], [u + c * l * 0.5 - s * b, s * l * 0.5 + c * b], [u + c * l * 0.92 - s * b * 0.6, s * l * 0.92 + c * b * 0.6], [u + c * l, s * l], [u + c * l * 0.85 + s * b * 0.8, s * l * 0.85 - c * b * 0.8], [u + c * l * 0.4 + s * b, s * l * 0.4 - c * b]), 22, 0.07, z + (n - i) * 2.2, color); S.lines([[[u + c * l * 0.3, s * l * 0.3], [u + c * l * 0.9, s * l * 0.9]]], 0.013, 6); }
    for (let i = 0; i < 6; i++) { const a = (-spread * 0.9 * i / 5) * Math.PI / 180, l = 0.46 - 0.03 * i; S.part(line([0.04, 0.01 * i, 0.07], [Math.cos(a) * l, -Math.sin(a) * l, 0.055]), 24, 0.06, z + 24 + (6 - i) * 2, color); }
    return S.part(line([-0.02, 0.02, 0.09], [0.24, -0.02, 0.075], [0.55, -0.02, 0.04]), 30, 0.08, z + 40, color) && this;
  }
  /** Name on a ribbon that follows a smooth line; the ends curl. */
  ribbon(pts, w, text, { z = 40, size = w * 1.05, from = 0.12, to = 0.88 } = {}) {
    const path = new Path2D(); path.moveTo(...pts[0]); for (let i = 1; i + 1 < pts.length; i += 2) path.quadraticCurveTo(...pts[i], ...pts[i + 1]);
    const stroke = (lw, cap) => x => { x.lineWidth = lw; x.lineCap = cap; x.lineJoin = 'round'; x.stroke(path); };
    for (const p of [pts[0], pts.at(-1)]) this.part(oval(...p, w * 0.62, w * 0.62), 22, w * 0.3, z - 8, 'wood');
    this.part(stroke(w, 'butt'), 9, w * 0.14, z, 'wood');
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); let d = `M${pts[0]}`; for (let i = 1; i + 1 < pts.length; i += 2) d += `Q${pts[i]} ${pts[i + 1]}`; el.setAttribute('d', d);
    const L = el.getTotalLength(), M = this.M;
    this.R.add(x => { x.setTransform(M); x.font = `600 ${size}px Cinzel`; x.textAlign = 'center'; x.textBaseline = 'middle'; const wide = [...text].map(c => x.measureText(c).width + size * 0.05), sum = wide.reduce((a, b) => a + b), k = Math.min(1, L * (to - from) / sum); let at = L * (from + to) / 2 - sum * k / 2; [...text].forEach((c, i) => { const s = at + wide[i] * k / 2; at += wide[i] * k; if (c === ' ') return; const p = el.getPointAtLength(s), q = el.getPointAtLength(s + 0.01); x.setTransform(M.translate(p.x, p.y).rotate(Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI).scale(k, 1)); x.fillText(c, 0, 0); }); }, { color: hex('#e6decb') });
    return this;
  }
}
