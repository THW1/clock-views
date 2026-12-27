// === CONTEXT ===
// Purpose:     Puts the pieces together: which part lies where for a moment, and where the light comes from.
// Decisions:   Prague is lit by its own dial's Sun, not by a separate calculation: the real clock hangs on a south
//              wall, so light, shadow and dial always tell the same story. A lantern takes over at night.
//              With dimming switched off, both clocks keep the light of DAYLIGHT, a late morning, day and night.
//              Rostock hangs inside a church: window light that wanders with the hour, a lamp at night.
//              Layers marked frame belong to the building; the widget leaves them out.
//              A layer never changes its size, only stretch: Plasma loads the pictures anew for another size. For the same reason
//              the list of layers stays the same during a show; whoever is not to be seen waits at AWAY.
//              Everything a host needs to know about a clock is in CLOCKS, so web and Plasma need no code per clock.
// Invariants:  Sizes and heights are in plate radii and must match the canvas sizes in art/.
//              Order in the list = order from the wall to the viewer. fine = picture has this many times 860 pixels per radius.
// Constraints: Also loaded by Plasma's QML engine: no generators, no flatMap, no {...object}, constants above their first use.
// Tests:       tests/core.test.mjs, tests/test_plasma.py
// Related:     core/prague.mjs, core/prague-calendar.mjs, core/rostock.mjs, core/calendar.mjs and core/show.mjs (angles), art/ (sizes); drawn by web/render.mjs and plasma/qml/ClockView.qml.
// === END CONTEXT ===
import { pose as praguePose, sunOnWall, systemZone, ECLIPTIC } from './prague.mjs';
import { pose as platePose } from './prague-calendar.mjs';
import { pose as rostockPose } from './rostock.mjs';
import { pose as calendarPose, INDEX } from './calendar.mjs';
import { orloj, carousel, since, PRAGUE_SHOW, ROSTOCK_SHOW } from './show.mjs';
import { sin, cos } from './sky.mjs';

const U = 860, px = (w, h = w) => [w / U, h / U];
const arm = (part, [w, b, r], angle, lift) => ({ part, size: [w, b + r], at: [0, (r - b) / 2], angle, lift });

/** Tiles of the wall that cover the view from [left, bottom] to [right, top]. */
function tiles(part, size, [x0, y0], [x1, y1]) {
  const out = [];
  for (let y = Math.round(y0 / size); y <= Math.round(y1 / size); y++) for (let x = Math.round(x0 / size); x <= Math.round(x1 / size); x++) out.push({ part, size: [size, size], at: [x * size, y * size] });
  return out;
}

function dialLayers(p) {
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

/** Part that turns around a point: [x, y] of the point, [u, v] from there to the middle of the unturned picture. */
const hinge = (part, size, [x, y], [u, v], angle, lift, o = {}) => ({ part, size, at: [x * cos(angle) - y * sin(angle) + u, x * sin(angle) + y * cos(angle) + v], angle, lift, frame: o.frame, stretch: o.stretch, fine: o.fine });
const AWAY = [99, 99];

const APOSTLES = [['peter', 'matthias', 'john', 'andrew', 'philip', 'james'], ['paul', 'thomas', 'simon', 'jude', 'bartholomew', 'barnabas']];
/** Places on a figure: its own units, 1.8 high, see person() in art/prague-calendar.js. */
const joint = (x, u, v) => [x + 0.47 * u, 0.66 - 0.0536 - 0.47 * v];

function pragueLayers(p) {
  const a = orloj(p.show), out = [], f = { frame: true }, body = (part, x) => ({ part, size: px(516, 860), at: [x, 0.66], lift: 0.05, frame: true });
  const J = joint(1.42, -0.2, -0.5), EYE = [J[0] - 0.122, 1.468], hand = [J[0] - 0.122 * cos(a.rope), J[1] + 0.122 * sin(a.rope)];      // rope from its eye in the wall to the hand
  const dx = hand[0] - EYE[0], dy = EYE[1] - hand[1], long = Math.hypot(dx, dy) / (EYE[1] - J[1]);
  for (const s of [-1, 1]) out.push({ part: 'shade', size: [0.5, 0.62], at: [0.56 * s, 2.07], frame: true });
  APOSTLES.forEach((six, w) => six.forEach((part, i) => {                       // two carousels behind the wall, mirrored
    const t = (w ? -1 : 1) * Math.max(-90, Math.min(90, a.wheel - 60 * i)); out.push({ part, size: px(320, 560), at: [0.56 * (w ? 1 : -1) + 0.42 * sin(t), 2.03], stretch: [0.7 + 0.3 * cos(t), 1], frame: true });
  }));
  for (const s of [-1, 1]) out.push({ part: 'pane', size: px(388, 500), at: [0.56 * s + 0.46 * s * a.windows, 2.07], lift: 0.02, frame: true });
  out.push({ part: 'orlojTop', size: px(3526, 2666), at: [0, 2.85], lift: 0.05, frame: true }, { part: 'rooster', size: px(260, 260), at: [0, 2.72 + 0.02 * a.flap], lift: 0.03, frame: true });
  out.push(hinge('wingRight', px(130, 130), [0.04, 2.745 + 0.02 * a.flap], [0.045, -0.02], 64 - 120 * a.flap, 0.02, f), hinge('wingLeft', px(130, 130), [-0.04, 2.745 + 0.02 * a.flap], [-0.045, -0.02], 120 * a.flap - 64, 0.02, f));
  out.push({ part: 'orlojFrame', size: px(3526, 2408), at: [0, -0.1], lift: 0.02, frame: true });
  return out.concat(dialLayers(p), [
    body('vain', -1.78), hinge('vainHead', px(200, 240), joint(-1.78, 0.02, -0.62), [0, 0.09], a.vain, 0.03, f), hinge('vainMirror', px(300, 420), joint(-1.78, 0.2, -0.46), [-0.1, 0.06], a.mirror, 0.04, f),
    body('miser', -1.42), hinge('miserHead', px(240, 240), joint(-1.42, 0.02, -0.62), [0, 0.09], a.miser, 0.03, f), hinge('miserStick', px(200, 640), joint(-1.42, 0.2, -0.46), [0.05, -0.2], a.stick, 0.03, f), hinge('miserPurse', px(140, 260), joint(-1.42, -0.02, -0.28), [0, -0.08], a.purse, 0.04, f),
    body('turk', 1.78), hinge('turkHead', px(220, 260), joint(1.78, 0, -0.62), [0.012 * a.turk, 0.1], 3 * a.turk, 0.03, { frame: true, stretch: [1 - 0.16 * Math.abs(a.turk), 1] }),
    body('death', 1.42), hinge('deathHead', px(200, 240), joint(1.42, 0, -0.62), [0, 0.09], a.nod, 0.03, f), hinge('rope', px(40, 560), EYE, [0, -0.309 * long], -Math.atan2(dx, dy) * 180 / Math.PI, 0.02, { frame: true, stretch: [1, long] }), hinge('deathRope', px(240, 200), J, [-0.08, -0.0535], a.rope, 0.04, f), hinge('deathGlass', px(240, 320), joint(1.42, 0.2, -0.48), [0.0698, 0.0116], -a.glass, 0.04, f),
  ]);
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
/** The same with this point in the middle, k times as large. */
function closer(layers, x, y, k = 1) {
  return layers.map(l => { const a = l.angle ?? 0, at = l.at ?? [0, 0]; return { part: l.part, ball: l.ball, phase: l.phase, stretch: l.stretch, size: l.size.map(v => v * k), angle: l.angle, lift: l.lift && l.lift * k, fine: l.fine && l.fine / k, frame: l.frame, at: [at[0] * k - x * cos(a) + y * sin(a), at[1] * k - x * sin(a) - y * cos(a)] }; });
}
const DAY_AT = [0.6 * sin(INDEX) - 0.03, 0.6 * cos(INDEX)];

const WALKERS = ['walker1', 'walker2', 'walker3', 'walker4', 'walker5', 'judas'];
/** Above the Rostock dial: Christ, two doors, six apostles in niches (part of the wall) and six on a carousel around him. */
function galleryLayers(p) {
  const c = carousel(p.show), DOOR = 0.42, size = px(180, 330), out = [], walk = front => c.places.forEach((a, i) => {
    const seen = front ? Math.abs(a) <= 90 : Math.abs(a) > 90 && Math.abs(a) < 118, t = c.turned[i];
    out.push({ part: WALKERS[i], size, fine: 2, at: seen ? [DOOR * sin(a) * (front ? 1 : 0.99), 1.5 - 0.05 * cos(a)] : AWAY, lift: front ? 0.02 : 0, stretch: [1 - 0.22 * t, 1 - 0.03 * t] });
  });
  for (const s of [-1, 1]) out.push({ part: 'shade', size: [0.26, 0.42], at: [DOOR * s, 1.52] });
  walk(false); out.push({ part: 'gallery', size: px(2150, 946), at: [0, 1.75], lift: 0.03 });
  for (const s of [-1, 1]) out.push({ part: 'galDoor', size: px(176, 312), at: [DOOR * s + 0.095 * s * c.doors, 1.513], stretch: [1 - 0.93 * c.doors, 1], lift: 0.012 });
  out.push({ part: 'salvator', size: px(300, 340), fine: 2, at: [0, 1.755], lift: 0.03 }, hinge('salvatorArm', px(100, 170), [-0.075, 1.72], [-0.01, 0.055], -145 * (1 - c.arm), 0.03, { fine: 2 }));
  walk(true); return out;
}

function churchLight({ hour }) {
  const day = step(5.5, 9, hour) * step(20, 16.5, hour), t = (hour - 12.5) / 8;
  return blend([
    { dir: [0.75 * Math.sin(t * 1.5) || 0.01, 0.55, 0.55], color: [1.35, 1.4, 1.45].map(v => v * day) },
    { dir: [-0.6, -0.35, 0.72], color: [1.5, 0.95, 0.5].map(v => v * (0.12 + 0.8 * (1 - day))) },
  ], mix([0.07, 0.07, 0.09], [0.5, 0.52, 0.56], day), mix([0.12, 0.08, 0.05], [0.26, 0.21, 0.17], day), 0.6);
}

const churchBy = (p, dim) => churchLight(dim ? p : DAYLIGHT);

const praguePlus = (ms, zone = systemZone(ms)) => { const p = praguePose(ms, zone); p.show = since(ms, zone.wall, PRAGUE_SHOW); p.plate = platePose(ms, zone); return p; };
const rostockPlus = (ms, wall = -new Date(ms).getTimezoneOffset()) => { const p = rostockPose(ms, wall); p.show = since(ms, wall, ROSTOCK_SHOW); return p; };

/** What a host needs: pose(ms), layers(pose), light(pose, dim), wall(from, to), the half height of the clock with its frame (edge) and
 *  without it, for the widget (alone), its half width where figures stand beside it (wide), and show, if figures move (pause() in
 *  show.mjs says how often to draw then); framed = they belong to the building, so nothing moves in the widget. */
export const CLOCKS = {
  prague: { show: PRAGUE_SHOW, pose: praguePlus, layers: pragueLayers, light: (p, dim) => pragueLight(dim ? p : DAYLIGHT), wall: (a, b) => tiles('stone', 2.8, a, b), edge: 1.47, wide: 2.05, framed: true, alone: 1.165 },
  pragueShow: { show: PRAGUE_SHOW, pose: praguePlus, layers: p => closer(pragueLayers(p), 0, 1.6), light: (p, dim) => pragueLight(dim ? p : DAYLIGHT), wall: (a, b) => tiles('stone', 2.8, a, b), edge: 1.72, wide: 2.05, framed: true, alone: 1.72 },
  pragueFront: { show: PRAGUE_SHOW, pose: praguePlus, layers: p => closer(plateLayers(p.plate), 0, 2.86, 1.07).concat(pragueLayers(p)), light: (p, dim) => pragueLight(dim ? p : DAYLIGHT), wall: (a, b) => tiles('stone', 2.8, a, b), edge: 4.42, wide: 2.05, framed: true, alone: 4.42 },
  pragueCalendar: { pose: platePose, layers: plateLayers, light: (p, dim) => pragueLight(dim ? p : DAYLIGHT), wall: (a, b) => tiles('stone', 2.8, a, b), edge: 1.44, alone: 1.05 },
  pragueDay: { pose: platePose, layers: p => closer(plateLayers(p), 0, 0.72), light: (p, dim) => pragueLight(dim ? p : DAYLIGHT), wall: (a, b) => tiles('stone', 2.8, a, b), edge: 0.33, alone: 0.33 },
  rostock: { pose: rostockPose, layers: rostockLayers, light: churchBy, wall: (a, b) => tiles('bricks', 1.6, a, b), edge: 1.2, alone: 1.2 },
  rostockShow: { show: ROSTOCK_SHOW, pose: rostockPlus, layers: p => closer(rostockLayers(p).concat(galleryLayers(p)), 0, 1.72), light: churchBy, wall: (a, b) => tiles('bricks', 1.6, a, b), edge: 0.62, alone: 0.62 },
  calendar: { pose: calendarPose, layers: calendarLayers, light: churchBy, wall: (a, b) => tiles('bricks', 1.6, a, b), edge: 1.2, alone: 1.2 },
  day: { pose: calendarPose, layers: p => closer(calendarLayers(p), DAY_AT[0], DAY_AT[1]), light: churchBy, wall: (a, b) => tiles('bricks', 1.6, a, b), edge: 0.25, alone: 0.25 },
};
