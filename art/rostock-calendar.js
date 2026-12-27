// === CONTEXT ===
// Purpose:     Draws the Rostock calendar: fixed zodiac with scholars, the disc with its rings, the hub, the calendar man.
// Decisions:   Own drawing after the clock, not traced. Order and content of the rings follow the disc in use since 2018.
//              The disc is drawn at double size (F): 365 lines of writing. Its relief is kept at half of that, it is nearly flat.
//              Frame and square shape are those of the upper dial, so that both look alike side by side; the original sits in a
//              niche behind columns. The look of the calendar man is free invention, the photos hardly show him.
//              Feasts in red are a choice of the main ones. Letters: UnifrakturMaguntia and Abril Fatface.
// Constraints: Browser only; run by build/bake.mjs, which loads the fonts.
// Invariants:  U pixels = 1, as in art/rostock.js. Everything on the disc is placed with onDisc() of core/calendar.mjs.
//              Lines are read from outside to inside, upright at the left, where the staff points.
//              The windows of the hub must stay over the numbers of calLengths (WINDOWS, STEP).
// Related:     core/calendar.mjs (content, angles), art/rostock.js (tools), core/scene.mjs (places)
// === END CONTEXT ===
import { Relief, ring, paint, hex, limb } from './relief.js';
import { Carving, blob, oval, line } from './carve.js';
import { SIGNS, HIDES, STANDING } from './rostock-figures.js';
import { U, C, S, F, GOLD, P, band, sector, spoke, upright, write, oak, dark, gold, boards, frame, pointing } from './rostock.js';
import { FIRST, LAST, INDEX, MONTHS, NAMES, onDisc, dayLetter, yearRow, sunrise } from '../core/calendar.mjs';

const D = Math.PI / 180, RED = hex('#a32a22'), BLACK = hex('#1c1b1c'), WHITE = hex('#e0d8c6'), PAPER = hex('#e4ddcd'), OCHRE = hex('#a87b3d'), GREEN = hex('#3f6a4e'), YELLOW = hex('#c39a2e'), INK = hex('#17181b');
const FRAKTUR = 'UnifrakturMaguntia', FAT = '"Abril Fatface"';
const R1 = 0.818, HUB = 0.286, V = U * F;     // outer edge of the disc, edge of the hub, pixels per unit on the disc
export const WINDOWS = [-103, 77], STEP = 15; // where the gold hands point; degrees per hour on the disc of the lengths

/** Word along a ring. inward: heads towards the centre, for the lower half. */
function around(x, c, u, r, a, text, font, px, { inward = false, most = 1e9 } = {}) {
  x.font = `${px}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = [...text].map(l => x.measureText(l).width + px * 0.03), sum = w.reduce((p, q) => p + q), k = Math.min(1, most / sum); let at = -sum * k / 2;
  [...text].forEach((l, i) => {
    const t = (a + (inward ? -1 : 1) * (at + w[i] * k / 2) / (r * u) / D) * D; at += w[i] * k;
    x.save(); x.translate(c + r * u * Math.sin(t), c - r * u * Math.cos(t)); x.rotate(t + (inward ? Math.PI : 0)); x.scale(k, 1); x.fillText(l, 0, 0); x.restore();
  });
}

// ---- fixed: oak, red scale, ground of the zodiac. 0 degrees Cancer at the top, clockwise
export function calFront() {
  const R = boards(); frame(R);
  R.add(band(1.052, 1.012), { h: 6, bevel: 4, z: 6, color: paint(hex('#7d2a25'), 0.2, 40, 30), rough: 1, grain: 11 });
  R.add(x => { for (let d = 0; d < 360; d += 5) spoke(1.014, d % 30 ? 1.022 : 1.05, d, d % 30 ? 2.4 : 3.5)(x); }, { color: WHITE });
  R.add(x => { for (let d = 5; d <= 360; d += 5) { const n = (d - 1) % 30 + 1; upright(x, C, 1.0365, d - (n === 30 ? 1.1 : 0), write(n, 21)); } }, { color: WHITE });
  R.add(band(1.0, 0.83), { color: (x, y) => oak(x, y).map(v => v * 0.82) });
  R.add(x => { x.beginPath(); x.arc(C, C, 0.83 * U, 0, 7); x.fill(); }, { color: hex('#15130f') });
  return R.finish({ hollow: 0.035, wide: 14, worn: hex('#a58a62'), wear: 0.16 });
}

/** Middle and half length in degrees, verse; the lower ones are shorter, to leave room for the calendar man. */
const VERSES = [[-45, 23.5, 'Ein Tag sagt\u2019s dem andern'], [45, 23.5, 'und eine Nacht thut\u2019s kund der andern'], [-141, 19, 'O Mensch bedenk das Ende'], [141, 19, 'So wirst du nimmer übel thun']];
function scholar(K, i) {
  const cloth = ['robe', 'hose', 'dark', 'slate'][i], M = K.sub(0, 0, { color: cloth });
  M.part(blob([-0.2, -0.3], [0.2, -0.3], [0.52, -0.02], [0.66, 0.7], [0.6, 0.98], [-0.6, 0.98], [-0.66, 0.7], [-0.52, -0.02]), 60, 0.3, 8, cloth);
  M.lines([[[-0.14, -0.1], [-0.2, 0.4], [-0.3, 0.95]], [[0.14, -0.1], [0.2, 0.4], [0.3, 0.95]]], 0.03, 10);
  M.part(line([-0.2, -0.2, 0.07], [0, -0.12, 0.08], [0.2, -0.2, 0.07]), 26, 0.07, 60, 'white');
  M.arm([-0.42, 0.05], [-0.56, 0.5], [-0.1, 0.44], { r: 0.12, z: 56 }).arm([0.42, 0.05], [0.56, 0.5], [0.12, 0.3], { r: 0.12, z: 60 });
  M.head(0, -0.52, { r: 0.24, beard: i % 2 === 1, hat: ['hood', null, 'hood', 'cap'][i], hair: i === 1 ? 'long' : 'short', z: 70, hairColor: i === 1 ? 'white' : 'hair' });
}
export function calCarvings() {
  const R = new Relief(S), rod = { h: 15, bevel: 8, profile: 'round', color: dark(oak), rough: 1.4, grain: 9 };
  R.add(band(1.068, 1.05), rod).add(band(1.012, 0.996), rod).add(band(0.844, 0.826), rod);
  for (let s = 0; s < 12; s++) R.add(spoke(0.836, 1.004, s * 30, 13), { ...rod, bevel: 6 });
  SIGNS.forEach((sign, s) => {                 // heads look back to the sign before; people lie along the ring, as on the clock
    const a = s * 30 - 75, lying = STANDING.includes(sign), q = lying ? 0.148 : 0.146, K = new Carving(R, new DOMMatrix().translate(...P(0.919, a)).rotate(a).scale(q * U), q * U, HIDES[s]);
    sign(lying ? K.sub(0, 0, { turn: -90 }) : s === 2 ? K : K.sub(0, 0, { flip: true }));
  });
  VERSES.forEach(([a, half, text], i) => {
    const x = Math.sign(a), low = Math.abs(a) > 90, q = 0.135 * U; scholar(new Carving(R, new DOMMatrix().translate(C + x * 0.925 * U, C + (low ? 0.915 : -0.905) * U).scale(x * q, q), q), i);
    for (const e of [-1, 1]) R.add(oval(...P(1.107, a + e * half), 0.027 * U, 0.036 * U, a * D), { h: 13, bevel: 13, profile: 'round', z: 14, level: true, color: OCHRE.map(v => v * 0.8) });
    R.add(sector(1.131, 1.083, a - half, a + half), { h: 8, bevel: 6, z: 24, level: true, color: paint(OCHRE, 0.18, 40, 30) });
    R.add(y => around(y, C, U, 1.106, a, text, FRAKTUR, 37, { inward: low, most: 2 * (half - 1.5) * D * 1.106 * U }), { color: WHITE });
  });
  return R.finish({ hollow: 0.045, wide: 12, worn: hex('#94805e'), wear: 0.12 });
}

// ---- the disc
const HEADS = [[0.524, 'Die Gülden Zahl.', 50], [0.4825, 'Das Jahr Christi.', 50], [0.447, 'Der Sontags Buchstabe.', 40], [0.4205, 'Der Sonnen Circkel.', 37], [0.396, 'Römer Zins Zahl.', 35], [0.3645, 'Wochen u. Tage zw. Weihnacht u. Fastnacht.', 25], [0.32, 'Termin Ostern.', 46]];
const dot = t => t.endsWith('.') ? t : t + '.';
const EASTER = { 2: 'März', 3: 'April' };
export function calDisc() {
  const c = Math.ceil((R1 + 0.004) * V), R = new Relief(2 * c), at = (r, a) => [c + r * V * Math.sin(a * D), c - r * V * Math.cos(a * D)];
  const whole = r => x => { x.beginPath(); x.arc(c, c, r * V, 0, 7); x.fill(); }, hoop = (r1, r2) => x => ring(x, c, c, r1 * V, r2 * V);
  const wedge = (x, r1, r2, a1, a2) => { const t = a => (a - 90) * D; x.beginPath(); x.arc(c, c, r1 * V, t(a1), t(a2)); x.arc(c, c, r2 * V, t(a2), t(a1), true); x.closePath(); x.fill(); };
  /** Text on the line of angle a, from radius r1 inwards, at most down to r2. */
  const row = (x, a, r1, r2, text, font, px, centre = false) => {
    x.font = `${px}px ${font}`; x.textAlign = centre ? 'center' : 'left'; x.textBaseline = 'middle'; const w = x.measureText(text).width, k = Math.min(1, (r1 - r2) * V / w);
    x.save(); x.translate(...at(centre ? (r1 + r2) / 2 : r1, a)); x.rotate((a + 90) * D); x.scale(k, 1); x.fillText(text, 0, 0); x.restore();
  };
  R.add(whole(R1), { h: 8, bevel: 9, color: paint(PAPER, 0.09, 160, 160), rough: 1.2, grain: 70 });
  R.cut(x => { x.lineWidth = 3.5; for (const y of [-0.42, 0.06, 0.5]) { x.beginPath(); x.moveTo(0, c + y * V); x.lineTo(2 * c, c + (y + 0.012) * V); x.stroke(); } }, 3, 1.2, 0.35);

  // gold ring with the months, chequered ring of the days
  R.add(hoop(R1, 0.736), { h: 7, bevel: 9, z: 9, color: GOLD.map(v => v * 0.92), gold: 0.8, rough: 1.4, grain: 14 });
  let n = 1; MONTHS.forEach(([name, days]) => {
    const a = onDisc(n + (days - 1) / 2), half = days / 2 * 360 / 365 - 0.55; n += days;
    R.add(x => wedge(x, 0.804, 0.75, a - half, a + half), { h: -5, bevel: 5, color: paint(BLACK, 0.3, 60, 60) });
    R.add(x => around(x, c, V, 0.776, a, `${name}, HABET DIES ${days}.`, FAT, 60, { inward: true, most: 2 * half * D * 0.776 * V * 0.95 }), { color: GOLD, gold: 0.9 });
  });
  for (const red of [true, false]) R.add(x => { for (let d = 1; d <= 365; d++) if (((d + (d > 88)) % 2 === 1) === red) wedge(x, 0.733, 0.719, onDisc(d) - 0.49, onDisc(d) + 0.49); }, { h: red ? 2 : 0, bevel: 2, color: red ? RED : WHITE });

  // lines between the rings
  for (const [r, w, col] of [[0.7365, 0.0028, BLACK], [0.7165, 0.0026, BLACK], [0.6755, 0.003, RED], [0.588, 0.0042, RED], [0.5455, 0.0034, YELLOW], [0.504, 0.005, RED], [0.4615, 0.0046, GREEN], [0.4325, 0.0044, RED], [0.4085, 0.0032, YELLOW], [0.3835, 0.0028, BLACK], [0.3455, 0.0022, BLACK]])
    R.add(hoop(r + w / 2, r - w / 2), { color: col, h: 1.5, bevel: 3, profile: 'round' });

  // perpetual rings: number and letter of the day, name, sunrise for two days
  const date = []; for (const [, days] of MONTHS) for (let d = 1; d <= days; d++) date.push(d);
  R.add(x => { for (let d = 1; d <= 365; d++) {
    const a = onDisc(d); row(x, a, 0.7125, 0.6805, date[d - 1], FAT, 25, true); if (dayLetter(d) !== 'A') row(x, a, 0.672, 0.654, dayLetter(d), FRAKTUR, 22, true);
    if (!NAMES[d - 1].endsWith('*')) row(x, a, 0.6505, 0.592, dot(NAMES[d - 1]), FRAKTUR, 19.5);
  } }, { color: INK });
  R.add(x => { for (let d = 1; d <= 365; d++) { if (dayLetter(d) === 'A') row(x, onDisc(d), 0.672, 0.654, 'A', FRAKTUR, 22, true); if (NAMES[d - 1].endsWith('*')) row(x, onDisc(d), 0.6505, 0.592, dot(NAMES[d - 1].slice(0, -1)), FRAKTUR, 19.5); } }, { color: RED });
  R.add(x => { for (let d = 1; d <= 365; d += 2) { const last = d === 365, m = Math.round(sunrise(last ? d : d + 0.5).minutes), a = onDisc(last ? d : d + 0.5); row(x, a, 0.584, 0.569, Math.floor(m / 60), FAT, last ? 17 : 30, true); row(x, a, 0.567, 0.5485, String(m % 60).padStart(2, '0'), FAT, last ? 15 : 25, true); } }, { color: INK });

  // rings of the years, from the headings on, anticlockwise
  const GAP = 36, turnOf = y => -(y - FIRST + 0.5) * (360 - GAP) / (LAST - FIRST + 1), years = Array.from({ length: LAST - FIRST + 1 }, (_, i) => yearRow(FIRST + i));
  R.add(x => { for (const y of years) {
    const a = turnOf(y.year); row(x, a, 0.541, 0.508, y.golden + '.', FAT, 38, true); row(x, a, 0.5, 0.465, y.year, FAT, 33);
    row(x, a, 0.4295, 0.4115, y.solar + '.', FAT, 27, true); row(x, a, 0.4055, 0.3865, y.indiction + '.', FAT, 25, true); row(x, a, 0.3805, 0.3485, `${y.weeks}W: ${y.days}t.`, FRAKTUR, 22); row(x, a, 0.342, 0.293, `${y.easter[1]} ${EASTER[y.easter[0]]}`, FRAKTUR, 22);
  } }, { color: INK });
  R.add(x => { for (const y of years) row(x, turnOf(y.year), 0.4575, 0.437, y.letter, FRAKTUR, 32, true); }, { color: RED });
  R.add(x => { for (const [r, text, px] of HEADS) around(x, c, V, r, GAP / 2 + 1.6, text, FRAKTUR, px, { most: (GAP - 7) * D * r * V }); }, { color: INK });
  R.add(x => { for (const [r] of HEADS) upright(x, 0, 0, 0, () => { x.translate(...at(r, 2.6 + 0.4 / r)); x.rotate((2.6 + 0.4 / r) * D); limb(x, [[-19, -2, 2.6], [-3, -2, 4]]); limb(x, [[0, 1, 8.5], [8, 1, 8]]); x.fillRect(9, -7, 6, 16); }); }, { color: RED });   // little hands to the first year

  const out = R.finish({ hollow: 0.03, wide: 12, worn: hex('#b9a988'), wear: 0.1 }), small = new OffscreenCanvas(c, c), g = small.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(out.relief, 0, 0, c, c);
  return { color: out.color, relief: small };
}

// ---- hub: numbers of the lengths, cover with two windows, hands
export function calLengths() {                 // stands for 12 hours; turned by STEP for every hour more of daylight
  const c = Math.round(0.26 * V), R = new Relief(2 * c);
  R.add(x => { x.beginPath(); x.arc(c, c, c - 1, 0, 7); x.fill(); }, { color: paint(hex('#23201b'), 0.3, 40, 40) });
  R.add(x => { for (let h = 6; h <= 18; h++) for (const side of [0, 1]) {
    const a = WINDOWS[side] + (side ? 1 : -1) * (h - 12) * STEP; x.save(); x.translate(c + 0.226 * V * Math.sin(a * D), c - 0.226 * V * Math.cos(a * D)); x.rotate((a + (side ? -90 : 90)) * D); x.font = `46px ${FAT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(h, 0, 0); x.restore();
  } }, { color: GOLD, gold: 0.9 });
  return R.finish({});
}
export function calHub() {
  const c = Math.round((HUB + 0.006) * V), R = new Relief(2 * c), wood = paint(hex('#2a2520'), 0.4, 90, 60);
  const open = x => { x.beginPath(); x.arc(c, c, HUB * V, 0, 7); x.closePath(); for (const w of WINDOWS) { const t = d => (w + d - 90) * D; x.moveTo(c + 0.248 * V * Math.cos(t(-12)), c + 0.248 * V * Math.sin(t(-12))); x.arc(c, c, 0.248 * V, t(-12), t(12)); x.arc(c, c, 0.2 * V, t(12), t(-12), true); x.closePath(); } x.fill('evenodd'); };
  R.add(open, { h: 14, bevel: 9, color: wood, rough: 2.4, grain: 30 });
  R.add(x => ring(x, c, c, HUB * V, 0.27 * V), { h: 11, bevel: 10, profile: 'round', color: paint(RED, 0.25, 40, 40) });
  const T = (r, a, text, inward, px = 41) => R.add(x => around(x, c, V, r, a, text, FRAKTUR, px, { inward, most: 74 * D * r * V }), { color: GOLD, gold: 0.9, h: 2, bevel: 3 });
  T(0.243, -47, 'Wie lang der tag', false); T(0.212, -47, 'von stunden ist.', false); T(0.212, -147, 'Allhier sieht man', true); T(0.243, -147, 'zu aller frist', true);
  T(0.243, 33, 'Allhier wird dir', false); T(0.212, 33, 'auch fürgebracht', false); T(0.212, 133, 'Wie lang von stunden', true); T(0.243, 133, 'ist die nacht.', true);
  for (let i = 0; i < 36; i++) {               // flames
    const a = i * 10 * D, long = i % 2 ? 0.15 : 0.178, p = []; for (let k = 0; k <= 10; k++) { const t = k / 10, r = (0.03 + (long - 0.03) * t) * V, w = a + 0.05 * Math.sin(t * 9 + i) * (0.4 + t); p.push([c + r * Math.sin(w), c - r * Math.cos(w), (0.0088 - 0.0062 * t) * V * (0.5 + t * 0.8)]); }
    R.add(line(...p), { h: 15, bevel: 13, profile: 'round', z: 12, level: true, color: paint(i % 2 ? hex('#6b4a28') : hex('#8a6535'), 0.3, 20, 20), gold: 0.25, rough: 1.6, grain: 9 });
  }
  return R.finish({ hollow: 0.04, wide: 14, worn: hex('#8f7a55'), wear: 0.12 });
}
/** The two gold hands over the windows, and the black pointer to the sunrise. */
export function calHands() {
  const c = Math.round(0.56 * U), R = new Relief(2 * c), iron = { h: 9, bevel: 5, profile: 'round', color: hex('#26231f'), rough: 1, grain: 8 }, at = (r, a) => [c + r * U * Math.sin(a * D), c - r * U * Math.cos(a * D)];
  R.add(line([...at(0.262, INDEX), 4.2], [...at(0.52, INDEX), 2.8], [...at(0.552, INDEX), 0.8]), iron).add(oval(...at(0.5, INDEX), 6, 6), iron);
  R.add(line([...at(0.13, WINDOWS[0]), 3.4], [...at(0.13, WINDOWS[1]), 3.4]), gold(9, 4));
  for (const w of WINDOWS) pointing(new Carving(R, new DOMMatrix().translate(...at(0.142, w)).rotate(w).scale(0.058 * U), 0.058 * U, 'gold'));
  R.add(oval(c, c, 9, 9), { ...gold(12, 9), z: 8 });
  for (let k = 0; k < R.G.length; k++) if (R.A[k] > 0 && R.C[k * 3] > 90) R.G[k] = 1;
  return R.finish({ hollow: 0.03, wide: 7 });
}

// ---- the calendar man at the left; his staff lies on the line of the day
export const MAN = { size: [0.62, 0.56], at: [-0.94, -0.49] };
export function calMan() {
  const [w, h] = MAN.size, R = new Relief(Math.ceil(w * U), Math.ceil(h * U)), px = (x, y) => [(x - MAN.at[0] + w / 2) * U, (MAN.at[1] + h / 2 - y) * U], t = INDEX * D;
  const tip = px(0.712 * Math.sin(t), 0.712 * Math.cos(t)), q = 0.235 * U, at = px(1.075 * Math.sin(t), 1.075 * Math.cos(t)), mx = at[0] - 0.44 * q, my = at[1] + 0.23 * q, M = new Carving(R, new DOMMatrix().translate(mx, my).scale(q), q, 'hose'), away = (k, w) => [at[0] + (tip[0] - at[0]) * k, at[1] + (tip[1] - at[1]) * k, w];
  M.ground(-0.42, 0.42, 0.97, 'brown').coat({ hem: [-0.36, 0.34, 0.92] });
  M.part(blob([-0.2, -0.56], [0.2, -0.56], [0.3, -0.3], [0.24, -0.16], [-0.24, -0.16], [-0.3, -0.3]), 30, 0.1, 66, 'dark');
  R.add(line(away(-0.14, 3.4), away(0.92, 2.8), away(1, 0.9)), { h: 12, bevel: 4, profile: 'round', z: 34, level: true, color: hex('#2b2620') });
  M.arm([0.2, -0.46], [0.36, -0.12], [0.42, -0.24], { z: 80, sleeve: 'hose' }).arm([-0.2, -0.46], [-0.3, -0.06], [0.22, -0.2], { z: 84, sleeve: 'hose' });
  M.head(0.02, -0.77, { beard: true, hat: 'hood', look: 8, z: 74 });
  return R.finish({ hollow: 0.045, wide: 10, worn: hex('#94805e'), wear: 0.1 });
}
