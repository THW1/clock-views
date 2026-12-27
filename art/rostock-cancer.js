// === CONTEXT ===
// Purpose:     Look test for Rostock: the carved sign Cancer with its piece of oak, degree scale and hour panels.
// Decisions:   The sector is drawn upright (on the clock it leans 15 degrees to the left).
//              Rostock carves Cancer as a crayfish seen from above. Own drawing after that idea, not traced.
//              Board, hour numerals and figure are three parts, so that numerals and figure cast shadows.
//              Body = stacked rounded outlines, back to front; grooves are cut afterwards, as a carver would.
// Constraints: Browser only; run by build/bake.mjs.
// Invariants:  K = pixels per dial radius; ring radii are measured from photos of the clock.
// === END CONTEXT ===
import { Relief, limb, paint, hex, fbm, noise } from './relief.js';

const W = 1500, H = 1350, K = 3150, CX = W / 2, CY = 1.015 * K;   // centre of the dial, far below the picture
const rad = a => a * Math.PI / 180, P = (r, a) => [CX - r * K * Math.sin(rad(a)), CY - r * K * Math.cos(rad(a))];  // a = degrees to the left
const GOLD = hex('#d8ab52'), PANEL = hex('#2b3742'), RED = hex('#7d2a25'), GREEN = hex('#565d50'), OAK = hex('#6d472c');

const oak = (x, y) => {                        // grain runs across
  const w = 26 * fbm(x / 420, y / 160), g = fbm(x / 260, (y + w * 3) / 13, 5), p = noise(x / 34, (y + w * 3) / 2.1), f = 0.72 + 0.55 * g - (p > 0.8 ? 0.22 : 0);
  return [OAK[0] * f, OAK[1] * f * (0.96 + 0.08 * g), OAK[2] * f];
};

/** One gothic letter stroke set: numerals built from upright strokes with diamond ends. */
function gothic(ctx, text, s) {
  const wide = { i: 0.3, x: 0.56, v: 0.6 }, total = [...text].reduce((a, c) => a + wide[c], 0); let u = -total / 2; ctx.scale(s, s);
  const poly = (...p) => { ctx.beginPath(); p.forEach(q => ctx.lineTo(...q)); ctx.fill(); };
  const foot = (x, y) => poly([x - 0.13, y], [x, y - 0.1], [x + 0.13, y], [x, y + 0.1]);
  const stem = (x, a = -0.4, b = 0.4) => { poly([x - 0.07, a], [x + 0.07, a], [x + 0.07, b], [x - 0.07, b]); foot(x, a); foot(x, b); };
  for (const c of text) {
    const m = u + wide[c] / 2; u += wide[c];
    if (c === 'i') stem(m);
    if (c === 'x') { stem(m - 0.02); poly([m - 0.24, 0.02], [m - 0.16, -0.06], [m + 0.24, -0.02], [m + 0.16, 0.06]); foot(m + 0.2, -0.36); poly([m, -0.36], [m + 0.2, -0.42], [m + 0.2, -0.32], [m, -0.26]); poly([m - 0.02, 0.3], [m - 0.02, 0.42], [m - 0.27, 0.56], [m - 0.23, 0.44]); }
    if (c === 'v') { stem(m - 0.14); stem(m + 0.14, -0.3, 0.3); }
  }
}

const sector = (x, r1, r2, a1, a2) => { x.beginPath(); x.arc(CX, CY, r1 * K, -Math.PI / 2 - rad(a2), -Math.PI / 2 - rad(a1)); x.arc(CX, CY, r2 * K, -Math.PI / 2 - rad(a1), -Math.PI / 2 - rad(a2), true); x.closePath(); x.fill(); };

export function board() {
  const R = new Relief(W, H);
  R.add(x => x.fillRect(0, 0, W, H), { color: oak, z: 0 });
  for (let k = 0; k < W * H; k++) { const x = k % W, y = (k / W) | 0; R.H[k] += 3.2 * fbm(x / 260, (y + 78 * fbm(x / 420, y / 160)) / 13, 5) + 2.2 * fbm(x / 60, y / 50, 3); }   // planed, not polished
  R.cut(x => { x.lineWidth = 5; for (const [a, b] of [[0.62, 40], [0.735, -8]]) { x.beginPath(); x.moveTo(0, CY - a * K + b); x.lineTo(W, CY - a * K + b + 9); x.stroke(); } }, 7, 1.4, 0.45);   // joints between boards

  // outer hour ring: panels with frames
  const wood = { color: (x, y) => oak(x * 0.8 + 900, y + 333).map(v => v * 0.8), rough: 2, grain: 14 };
  R.add(x => sector(x, 1.1, 0.862, -40, 40), { h: 16, bevel: 10, ...wood });
  for (let i = -2; i <= 2; i++) {
    R.add(x => sector(x, 0.99, 0.874, i * 15 - 7, i * 15 + 7), { h: 8, bevel: 9, color: paint(PANEL, 0.18, 80, 60), rough: 2, grain: 22 });
  }
  // degree scale: white on red, 30 degrees for the sign
  R.add(x => sector(x, 0.858, 0.808, -40, 40), { h: 10, bevel: 7, z: 14, color: paint(RED, 0.2, 70, 50), rough: 1.6, grain: 18 });
  const white = { color: hex('#d9d0bd') };
  for (let d = -20; d <= 20; d += 5) {
    R.add(x => { x.lineWidth = 5; x.beginPath(); x.moveTo(...P(0.808, d)); x.lineTo(...P((d + 15) % 30 === 0 ? 0.858 : 0.818, d)); x.stroke(); }, white);
    const n = ((d + 15 + 60 - 1) % 30) + 1;
    R.add(x => { x.translate(...P(0.836, d - ((d + 15) % 30 === 0 ? 0.9 : 0))); x.rotate(-rad(d)); x.font = '600 74px Cinzel'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 0, 4); }, white);
  }
  // frame of the sector
  const strip = (f, o) => R.add(f, { h: 26, bevel: 13, profile: 'round', z: 3, level: true, ...wood, ...o });
  strip(x => sector(x, 0.806, 0.786, -40, 40)); strip(x => sector(x, 0.614, 0.592, -40, 40));
  strip(x => sector(x, 0.588, 0.576, -40, 40), { color: paint(RED, 0.2, 70, 50), h: 14 });
  for (const a of [-15, 15]) strip(x => { x.lineWidth = 0.02 * K; x.beginPath(); x.moveTo(...P(0.6, a)); x.lineTo(...P(0.8, a)); x.stroke(); });

  return R.finish({ hollow: 0.035, wide: 20, worn: hex('#a58a62'), wear: 0.15 });
}

export function hours() {
  const R = new Relief(W, H);
  for (let i = -2; i <= 2; i++) {
    const n = { 1: 'x', 0: 'xi', '-1': 'xii', 2: 'viiii', '-2': 'i' }[i];
    R.add(x => { x.translate(...P(0.931, i * 15)); x.rotate(-rad(i * 15)); gothic(x, n, 0.088 * K); }, { h: 26, bevel: 17, profile: 'ridge', color: GOLD, gold: 1, rough: 2.4, grain: 15 });
  }
  return R.finish({ hollow: 0.03, wide: 10 });
}

export function crayfish() {
  const R = new Relief(W, H);
  // Head to the left. Units: 1 = q pixels, origin in the middle of the sector
  const [ox, oy] = P(0.7, 0), q = 565, T = f => x => { x.translate(ox + 20, oy); x.scale(q, q); f(x); };
  const skin = (x, y, t) => { const f = 0.82 + 0.34 * fbm(x / 55, y / 45) + 0.1 * (t ?? 0); return GREEN.map((v, i) => v * f * (i === 0 ? 1 + 0.1 * (fbm(x / 120, y / 120) - 0.5) : 1)); };
  const part = (f, h, bevel, z) => R.add(T(f), { h: h * 1.5, bevel: bevel * q, profile: 'round', z: z * 1.5, level: true, color: skin, rough: 3.4, grain: 15 });
  const L = (...p) => x => limb(x, p), both = f => { f(1); f(-1); };
  const path = d => x => x.fill(new Path2D(d));
  const G = (f, depth = 9, soft = 1.6) => R.cut(T(x => { x.lineWidth = 0.011; x.lineCap = 'round'; x.beginPath(); f(x); x.stroke(); }), depth * 1.4, soft, 0.32);

  // walking legs, four on each side
  both(s => { for (const [x0, x1, y1, x2, y2, x3, y3] of [[-0.2, -0.24, 0.25, -0.33, 0.36, -0.36, 0.46], [-0.11, -0.09, 0.27, -0.14, 0.41, -0.13, 0.5], [-0.02, 0.06, 0.27, 0.05, 0.42, 0.09, 0.5], [0.06, 0.2, 0.25, 0.23, 0.38, 0.31, 0.45]]) {
    const k = s < 0 ? 0.88 : 1;
    part(L([x2, s * y2 * k, 0.017], [x3, s * y3 * k, 0.006]), 20, 0.018, 8); part(L([x1, s * y1 * k, 0.021], [x2, s * y2 * k, 0.015]), 24, 0.022, 10); part(L([x0, s * 0.09, 0.03], [x1, s * y1 * k, 0.02]), 28, 0.03, 12);
  } });
  // feelers: two long ones sweeping back over the ground
  both(s => { const pts = []; for (let t = 0; t <= 1; t += 0.04) pts.push([-0.42 - 0.2 * Math.sin(t * 2.6) + 0.42 * t * t, s * (0.045 + 0.34 * t ** 0.8 + 0.035 * Math.sin(t * 5)), 0.0135 - 0.008 * t]); part(L(...pts), 13, 0.013, 7); });
  // tail fan, then the rings of the tail from back to front
  both(s => { part(path(`M.6,${s * 0.02} C.68,${s * 0.1} .78,${s * 0.24} .9,${s * 0.21} C.95,${s * 0.17} .86,${s * 0.05} .62,${s * 0.0} Z`), 26, 0.05, 12); part(path(`M.6,${s * 0.01} C.7,${s * 0.05} .84,${s * 0.15} .95,${s * 0.1} C.98,${s * 0.05} .86,${s * 0.0} .62,${s * -0.005} Z`), 30, 0.045, 18); });
  part(path('M.6,-.055 C.72,-.07 .9,-.062 .96,-.03 C.98,0 .98,0 .96,.03 C.9,.062 .72,.07 .6,.055 Z'), 34, 0.05, 24);
  both(s => { for (const [a, b] of [[0.17, 0.89], [0.09, 0.93], [0.13, 0.87]]) G(x => { x.moveTo(0.68, s * a * 0.45); x.quadraticCurveTo(0.78, s * a * 0.8, b, s * a * 0.98); }, 7); }); G(x => { x.moveTo(0.68, 0); x.lineTo(0.94, 0); }, 7);
  for (let i = 5; i >= 0; i--) { const x0 = 0.1 + i * 0.092, w = 0.142 - i * 0.0125, e = x0 + 0.125; part(path(`M${x0},${-w * 0.96} C${x0 + 0.05},${-w * 1.06} ${e},${-w * 1.02} ${e + 0.012},${-w * 0.9} C${e + 0.034},${-w * 0.4} ${e + 0.034},${w * 0.4} ${e + 0.012},${w * 0.9} C${e},${w * 1.02} ${x0 + 0.05},${w * 1.06} ${x0},${w * 0.96} Z`), 46 - i * 2, w * 0.95, 14 + (5 - i) * 2.4); }
  // claws: arm, wrist, hand with a fixed and a moving finger
  both(s => {
    const y = v => s * v;
    part(L([-0.26, y(0.1), 0.04], [-0.4, y(0.225), 0.034]), 34, 0.036, 14); part(L([-0.4, y(0.225), 0.036], [-0.52, y(0.2), 0.048]), 36, 0.045, 16);
    part(path(`M-.52,${y(0.13)} C-.6,${y(0.08)} -.72,${y(0.075)} -.78,${y(0.12)} C-.86,${y(0.13)} -.97,${y(0.12)} -1.03,${y(0.165)} C-.97,${y(0.175)} -.88,${y(0.185)} -.81,${y(0.185)} C-.8,${y(0.19)} -.79,${y(0.2)} -.79,${y(0.21)} C-.76,${y(0.3)} -.6,${y(0.31)} -.52,${y(0.26)} C-.48,${y(0.23)} -.48,${y(0.16)} -.52,${y(0.13)} Z`), 50, 0.09, 18);
    part(path(`M-.7,${y(0.215)} C-.78,${y(0.19)} -.92,${y(0.205)} -1.04,${y(0.205)} C-.99,${y(0.255)} -.86,${y(0.305)} -.73,${y(0.3)} C-.66,${y(0.29)} -.66,${y(0.23)} -.7,${y(0.215)} Z`), 38, 0.05, 26);
    G(x => { x.moveTo(-0.695, y(0.2)); x.quadraticCurveTo(-0.655, y(0.25), -0.7, y(0.305)); }, 10); G(x => { x.moveTo(-0.545, y(0.14)); x.quadraticCurveTo(-0.515, y(0.2), -0.55, y(0.265)); }, 8);
  });
  // small feelers, head and shield
  both(s => { part(L([-0.44, s * 0.02, 0.012], [-0.55, s * 0.045, 0.009], [-0.68, s * 0.03, 0.004]), 16, 0.012, 12); part(path(`M-.36,${s * 0.03} C-.44,${s * 0.045} -.5,${s * 0.075} -.53,${s * 0.07} C-.5,${s * 0.11} -.4,${s * 0.11} -.34,${s * 0.09} Z`), 24, 0.03, 16); });
  part(path('M-.56,0 C-.5,-.02 -.44,-.05 -.38,-.075 C-.28,-.135 -.05,-.17 .1,-.145 C.165,-.12 .165,.12 .1,.145 C-.05,.17 -.28,.135 -.38,.075 C-.44,.05 -.5,.02 -.56,0 Z'), 74, 0.16, 22);
  both(s => part(L([-0.385, s * 0.062, 0.021]), 22, 0.021, 58));
  G(x => { x.moveTo(-0.17, -0.135); x.bezierCurveTo(-0.06, -0.08, -0.06, 0.08, -0.17, 0.135); }, 15, 2.2);
  both(s => { G(x => { x.moveTo(-0.09, s * 0.03); x.quadraticCurveTo(0.02, s * 0.045, 0.12, s * 0.03); }, 8); G(x => { x.moveTo(-0.48, s * 0.012); x.quadraticCurveTo(-0.36, s * 0.035, -0.22, s * 0.03); }, 8); });
  for (let i = 0; i < 46; i++) { const u = noise(i * 7.7, 1.3), v = noise(3.1, i * 5.9), x = -0.36 + 0.46 * u, y = (v - 0.5) * 0.2; R.cut(T(c => { c.beginPath(); c.arc(x, y, 0.0055, 0, 7); c.fill(); }), 5, 1.4, 0.2); }
  return R.finish({ hollow: 0.035, wide: 22, worn: hex('#94805e'), wear: 0.16 });
}
