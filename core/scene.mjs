// === CONTEXT ===
// Purpose:     Puts the pieces together: which part lies where for a moment, and where the light comes from.
// Decisions:   Prague is lit by its own dial's Sun, not by a separate calculation: the real clock hangs on a south
//              wall, so light, shadow and dial always tell the same story. A lantern takes over at night.
//              With dimming switched off, both clocks keep the light of DAYLIGHT, a late morning, day and night.
//              Rostock hangs inside a church: window light that wanders with the hour, a lamp at night.
// Invariants:  Sizes and heights are in plate radii and must match the canvas sizes in art/prague.js.
//              Order in the list = order from the wall to the viewer.
// Constraints: Also loaded by Plasma's QML engine: no generators, no flatMap, constants above their first use.
// Related:     core/prague.mjs (angles), art/prague.js (sizes); drawn by web/render.mjs and plasma/qml/ClockView.qml.
// === END CONTEXT ===
import { sunOnWall, ECLIPTIC } from './prague.mjs';

export const PRAGUE = ['stone', 'moulding', 'plate', 'numerals', 'czechRing', 'zodiacRing', 'sunArm', 'moonArm', 'starArm', 'sun', 'hub'];
const U = 860, px = (w, h = w) => [w / U, h / U], arm = ([w, b, r]) => ({ size: [w, b + r], at: [0, (r - b) / 2] });

const TILE = 2.8;
/** Tiles of the wall that cover the view from [left, bottom] to [right, top]. */
export function stones([x0, y0], [x1, y1]) {
  const out = [];
  for (let y = Math.round(y0 / TILE); y <= Math.round(y1 / TILE); y++) for (let x = Math.round(x0 / TILE); x <= Math.round(x1 / TILE); x++) out.push({ part: 'stone', size: [TILE, TILE], at: [x * TILE, y * TILE] });
  return out;
}

export function pragueLayers(p) {
  const on = (r, a) => ({ angle: a, at: [0, r] });
  return [
    { part: 'moulding', size: px(2560), lift: 0.02 },
    { part: 'czechRing', size: px(2030), angle: p.czech, lift: 0.012 },
    { part: 'plate', size: px(1772) },
    { part: 'numerals', size: px(1772), angle: p.roman, lift: 0.008 },
    { part: 'starArm', ...arm([0.13, 0.42, 0.97]), angle: p.zodiac, lift: 0.03 },
    { part: 'zodiacRing', size: px(1292), at: [-ECLIPTIC.off, 0], angle: p.zodiac, lift: 0.045 },
    { part: 'moonArm', ...arm([0.1, 0.3, 0.86]), angle: p.moonArm, lift: 0.075 },
    { ball: true, size: [0.115, 0.115], ...on(p.moonRadius, p.moonArm), phase: p.elongation, lift: 0.09 },
    { part: 'sunArm', ...arm([0.16, 0.62, 1.16]), angle: p.hand, lift: 0.1 },
    { part: 'sun', size: [0.25, 0.25], ...on(p.sunRadius, p.hand), lift: 0.115 },
    { part: 'hub', size: px(90), lift: 0.12 },
  ];
}

const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function blend(lamps, sky, ground, shadow) {  // several lamps become one direction with their summed colour
  const w = lamps.map(l => Math.max(...l.color)), d = [0, 1, 2].map(i => lamps.reduce((s, l, k) => s + l.dir[i] * w[k], 0)), n = Math.hypot(...d);
  return { lamp: d.map(v => v / n), key: [0, 1, 2].map(i => lamps.reduce((s, l) => s + l.color[i], 0)), sky, ground, shadow };
}

/** Fixed light for "no dimming": use in place of the pose, and of the hour in the church. */
export const DAYLIGHT = { hand: -25, dec: 0, hour: 10.33 };

export function pragueLight(p) {
  const s = sunOnWall(p), up = s[1], direct = step(0, 0.12, up) * step(0, 0.2, s[2]), day = step(-0.22, 0.12, up), low = step(0.45, 0.02, up);
  return blend([
    { dir: s, color: mix([2.5, 2.35, 2.1], [2.6, 1.5, 0.75], low).map(v => v * direct) },
    { dir: [0.25, 0.7, 0.67], color: [0.35, 0.42, 0.5].map(v => v * day) },
    { dir: [-0.42, 0.5, 0.75], color: [0.85, 0.5, 0.24].map(v => v * (1 - day)) },
  ], mix([0.06, 0.07, 0.11], [0.62, 0.72, 0.86], day), mix([0.12, 0.08, 0.05], [0.42, 0.36, 0.29], day), 0.42 + 0.28 * Math.max(direct, 1 - day));
}

export const ROSTOCK = ['board', 'hours', 'crayfish'];   // look test: one sign only
export const rostockLayers = () => [
  { part: 'board', size: [2, 1.8] },
  { part: 'hours', size: [2, 1.8], lift: 0.022 },
  { part: 'crayfish', size: [2, 1.8], lift: 0.05 },
];

export function churchLight(hour) {
  const day = step(5.5, 9, hour) * step(20, 16.5, hour), t = (hour - 12.5) / 8;
  return blend([
    { dir: [0.75 * Math.sin(t * 1.5) || 0.01, 0.55, 0.55], color: [1.35, 1.4, 1.45].map(v => v * day) },
    { dir: [-0.6, -0.35, 0.72], color: [1.5, 0.95, 0.5].map(v => v * (0.12 + 0.8 * (1 - day))) },
  ], mix([0.07, 0.07, 0.09], [0.5, 0.52, 0.56], day), mix([0.12, 0.08, 0.05], [0.26, 0.21, 0.17], day), 0.6);
}
