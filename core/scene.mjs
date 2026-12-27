// === CONTEXT ===
// Purpose:     Puts the pieces together: which part lies where for a moment, and where the light comes from.
// Decisions:   Prague is lit by its own dial's Sun, not by a separate calculation: the real clock hangs on a south
//              wall, so light, shadow and dial always tell the same story. A lantern takes over at night.
//              With dimming switched off, both clocks keep the light of DAYLIGHT, a late morning, day and night.
//              Rostock hangs inside a church: window light that wanders with the hour, a lamp at night.
//              Layers marked frame belong to the building; the widget leaves them out.
//              Everything a host needs to know about a clock is in CLOCKS, so web and Plasma need no code per clock.
// Invariants:  Sizes and heights are in plate radii and must match the canvas sizes in art/.
//              Order in the list = order from the wall to the viewer. fine = picture has this many times 860 pixels per radius.
// Constraints: Also loaded by Plasma's QML engine: no generators, no flatMap, no {...object}, constants above their first use.
// Related:     core/prague.mjs, core/prague-calendar.mjs, core/rostock.mjs and core/calendar.mjs (angles), art/ (sizes); drawn by web/render.mjs and plasma/qml/ClockView.qml.
// === END CONTEXT ===
import { pose as praguePose, sunOnWall, ECLIPTIC } from './prague.mjs';
import { pose as platePose } from './prague-calendar.mjs';
import { pose as rostockPose } from './rostock.mjs';
import { pose as calendarPose, INDEX } from './calendar.mjs';
import { sin, cos } from './sky.mjs';

const PRAGUE = ['stone', 'moulding', 'plate', 'numerals', 'czechRing', 'zodiacRing', 'sunArm', 'moonArm', 'starArm', 'sun', 'hub'];
const U = 860, px = (w, h = w) => [w / U, h / U];
const arm = (part, [w, b, r], angle, lift) => ({ part, size: [w, b + r], at: [0, (r - b) / 2], angle, lift });

/** Tiles of the wall that cover the view from [left, bottom] to [right, top]. */
function tiles(part, size, [x0, y0], [x1, y1]) {
  const out = [];
  for (let y = Math.round(y0 / size); y <= Math.round(y1 / size); y++) for (let x = Math.round(x0 / size); x <= Math.round(x1 / size); x++) out.push({ part, size: [size, size], at: [x * size, y * size] });
  return out;
}

function pragueLayers(p) {
  return [
    { part: 'moulding', size: px(2560), lift: 0.02, frame: true },
    { part: 'czechRing', size: px(2030), angle: p.czech, lift: 0.012 },
    { part: 'plate', size: px(1772) },
    { part: 'numerals', size: px(1772), angle: p.roman, lift: 0.008 },
    arm('starArm', [0.13, 0.42, 0.97], p.zodiac, 0.03),
    { part: 'zodiacRing', size: px(1292), at: [-ECLIPTIC.off, 0], angle: p.zodiac, lift: 0.045 },
    arm('moonArm', [0.1, 0.3, 0.86], p.moonArm, 0.075),
    { ball: true, size: [0.115, 0.115], at: [0, p.moonRadius], angle: p.moonArm, phase: p.elongation, lift: 0.09 },
    arm('sunArm', [0.16, 0.62, 1.16], p.hand, 0.1),
    { part: 'sun', size: [0.25, 0.25], at: [0, p.sunRadius], angle: p.hand, lift: 0.115 },
    { part: 'hub', size: px(90), lift: 0.12 },
  ];
}

const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function blend(lamps, sky, ground, shadow) {  // several lamps become one direction with their summed colour
  const w = lamps.map(l => Math.max(...l.color)), d = [0, 1, 2].map(i => lamps.reduce((s, l, k) => s + l.dir[i] * w[k], 0)), n = Math.hypot(...d);
  return { lamp: d.map(v => v / n), key: [0, 1, 2].map(i => lamps.reduce((s, l) => s + l.color[i], 0)), sky, ground, shadow };
}

/** Fixed light for "no dimming", in place of the pose. */
const DAYLIGHT = { hand: -25, dec: 0, hour: 10.33 };

function pragueLight(p) {
  const s = sunOnWall(p), up = s[1], direct = step(0, 0.12, up) * step(0, 0.2, s[2]), day = step(-0.22, 0.12, up), low = step(0.45, 0.02, up);
  return blend([
    { dir: s, color: mix([2.5, 2.35, 2.1], [2.6, 1.5, 0.75], low).map(v => v * direct) },
    { dir: [0.25, 0.7, 0.67], color: [0.35, 0.42, 0.5].map(v => v * day) },
    { dir: [-0.42, 0.5, 0.75], color: [0.85, 0.5, 0.24].map(v => v * (1 - day)) },
  ], mix([0.06, 0.07, 0.11], [0.62, 0.72, 0.86], day), mix([0.12, 0.08, 0.05], [0.42, 0.36, 0.29], day), 0.42 + 0.28 * Math.max(direct, 1 - day));
}

const PLATE = ['stone', 'manesPlate', 'manesArms', 'manesFrame', 'philosopher', 'michael', 'astronomer', 'chronicler', 'manesPointer'];

function plateLayers(p) {
  return [
    { part: 'manesPlate', size: px(1730), angle: p.disc, fine: 2 },
    { part: 'manesArms', size: px(466), lift: 0.012, fine: 2 },
    { part: 'manesFrame', size: px(3354, 2752), lift: 0.06, frame: true },
    { part: 'philosopher', size: px(516, 860), at: [-1.66, 0.13], lift: 0.05, frame: true },
    { part: 'michael', size: px(688, 1376), at: [-1.3, 0.43], lift: 0.05, frame: true },
    { part: 'astronomer', size: px(516, 860), at: [1.32, 0.13], lift: 0.05, frame: true },
    { part: 'chronicler', size: px(516, 860), at: [1.66, 0.13], lift: 0.05, frame: true },
    { part: 'manesPointer', size: px(86, 240), at: [0, 0.955], lift: 0.035 },
  ];
}

const ROSTOCK = ['bricks', 'front', 'carvings', 'moonDisc', 'moonRod', 'moonHead', 'sunDisc', 'sunRod', 'sunHead', 'hand', 'planets', 'needle', 'sebes', 'fingers'];
/** Place at this angle and distance from the centre for a part that has its own turn. */
const away = (r, angle, own) => [r * sin(angle - own), r * cos(angle - own)];

function rostockLayers(p) {
  return [
    { part: 'front', size: px(2064), lift: 0.035 },
    { part: 'carvings', size: px(2064), lift: 0.022 },
    { part: 'moonRod', size: px(86, 362), at: [0, 0.62], angle: p.moonRod, lift: 0.022 },
    { part: 'moonHead', size: px(114), at: [0, 0.7], angle: p.moonRod, lift: 0.03 },
    { part: 'moonDisc', size: px(740), angle: p.moonRod, lift: 0.01 },
    { part: 'sunRod', size: px(86, 362), at: [0, 0.62], angle: p.sunRod, lift: 0.03 },
    { part: 'sunHead', size: px(198), at: [0, 0.7], angle: p.sunRod, lift: 0.038 },
    { part: 'sunDisc', size: px(782), angle: p.sunRod, lift: 0.016 },
    { part: 'hand', size: px(233, 1583), angle: p.hand, lift: 0.075 },
    { part: 'planets', size: px(194), at: away(0.483, p.hand, p.planets), angle: p.planets, fine: 2 },
    { part: 'needle', size: px(52, 195), at: away(0.483, p.hand, 0), lift: 0.01 },
    { part: 'sebes', size: px(162), at: away(-0.483, p.hand, 0), fine: 2 },
    { part: 'fingers', size: px(233, 1583), angle: p.hand, lift: 0.012 },
  ];
}

const CALENDAR = ['bricks', 'calFront', 'calCarvings', 'sunRod', 'sunHead', 'calDisc', 'calLengths', 'calHub', 'calHands', 'calMan'];

function calendarLayers(p) {
  return [
    { part: 'calFront', size: px(2064), lift: 0.035 },
    { part: 'calCarvings', size: px(2064), lift: 0.02 },
    { part: 'sunRod', size: px(86, 362), at: [0, 0.84], angle: p.sunArrow, lift: 0.022 },     // its lower end is under the disc
    { part: 'calDisc', size: px(1414), angle: p.disc, lift: 0.01, fine: 2 },
    { part: 'sunHead', size: px(165), at: [0, 0.92], angle: p.sunArrow, lift: 0.03 },
    { part: 'calLengths', size: px(447), angle: (p.length - 12) * 15, fine: 2 },
    { part: 'calHub', size: px(502), lift: 0.008, fine: 2 },
    { part: 'calHands', size: px(964), lift: 0.007 },
    { part: 'calMan', size: px(534, 482), at: [-0.94, -0.49], lift: 0.03 },
  ];
}
/** The same with this point in the middle: where the staff meets the day. */
function closer(layers, x, y) {
  return layers.map(l => { const a = l.angle ?? 0, at = l.at ?? [0, 0]; return { part: l.part, size: l.size, angle: l.angle, lift: l.lift, fine: l.fine, frame: l.frame, at: [at[0] - x * cos(a) + y * sin(a), at[1] - x * sin(a) - y * cos(a)] }; });
}
const DAY_AT = [0.6 * sin(INDEX) - 0.03, 0.6 * cos(INDEX)];

function churchLight({ hour }) {
  const day = step(5.5, 9, hour) * step(20, 16.5, hour), t = (hour - 12.5) / 8;
  return blend([
    { dir: [0.75 * Math.sin(t * 1.5) || 0.01, 0.55, 0.55], color: [1.35, 1.4, 1.45].map(v => v * day) },
    { dir: [-0.6, -0.35, 0.72], color: [1.5, 0.95, 0.5].map(v => v * (0.12 + 0.8 * (1 - day))) },
  ], mix([0.07, 0.07, 0.09], [0.5, 0.52, 0.56], day), mix([0.12, 0.08, 0.05], [0.26, 0.21, 0.17], day), 0.6);
}

const churchBy = (p, dim) => churchLight(dim ? p : DAYLIGHT);

/** What a host needs: parts to load, pose(ms), layers(pose), light(pose, dim), wall(from, to), and the half size of the
 *  clock with its frame (edge) and without it, for the widget (alone). */
export const CLOCKS = {
  prague: { parts: PRAGUE, pose: praguePose, layers: pragueLayers, light: (p, dim) => pragueLight(dim ? p : DAYLIGHT), wall: (a, b) => tiles('stone', 2.8, a, b), edge: 1.47, alone: 1.165 },
  pragueCalendar: { parts: PLATE, pose: platePose, layers: plateLayers, light: (p, dim) => pragueLight(dim ? p : DAYLIGHT), wall: (a, b) => tiles('stone', 2.8, a, b), edge: 1.44, alone: 1.05 },
  pragueDay: { parts: PLATE, pose: platePose, layers: p => closer(plateLayers(p), 0, 0.72), light: (p, dim) => pragueLight(dim ? p : DAYLIGHT), wall: (a, b) => tiles('stone', 2.8, a, b), edge: 0.33, alone: 0.33 },
  rostock: { parts: ROSTOCK, pose: rostockPose, layers: rostockLayers, light: churchBy, wall: (a, b) => tiles('bricks', 1.6, a, b), edge: 1.2, alone: 1.2 },
  calendar: { parts: CALENDAR, pose: calendarPose, layers: calendarLayers, light: churchBy, wall: (a, b) => tiles('bricks', 1.6, a, b), edge: 1.2, alone: 1.2 },
  day: { parts: CALENDAR, pose: calendarPose, layers: p => closer(calendarLayers(p), DAY_AT[0], DAY_AT[1]), light: churchBy, wall: (a, b) => tiles('bricks', 1.6, a, b), edge: 0.25, alone: 0.25 },
};
