import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from 'astronomy-engine';
import { sunLongitude, moonLongitude } from '../core/sky.mjs';
import { pose, radius, altitudeCircle, sunOnWall } from '../core/prague.mjs';
import { pose as plate, DAYS, onDisc as onPlate, ofMonth, dayOfPlate, sundayLetter } from '../core/prague-calendar.mjs';
import { pose as rostock, PLANETS } from '../core/rostock.mjs';
import { orloj, carousel, since, pause, PRAGUE_SHOW, ROSTOCK_SHOW } from '../core/show.mjs';
import { CLOCKS } from '../core/scene.mjs';
import { pose as calendar, NAMES, yearRow, sunrise, dayOfDisc, onDisc, INDEX, FIRST, LAST } from '../core/calendar.mjs';

const near = (a, b, tol, what) => assert.ok(Math.abs(((a - b + 540) % 360) - 180) <= tol, `${what}: ${a} vs ${b}`);
const CEST = { wall: 120, standard: 60 }, CET = { wall: 60, standard: 60 };

test('Sun and Moon against astronomy-engine, 2020-2060', () => {
  for (let t = Date.UTC(2020, 0, 1); t < Date.UTC(2061, 0, 1); t += 864e5 * 3.7) {
    near(sunLongitude(t), A.SunPosition(new Date(t)).elon, 0.02, 'Sun');
    near(moonLongitude(t), A.EclipticGeoMoon(new Date(t)).lon, 0.36, 'Moon');
  }
});

// commons.wikimedia.org: "Prag, Altstaedter Rathaus, Astronomische Uhr -- 2019 -- 6591.jpg", 20 June 2019, 13:40
test('Prague photo of 20 June 2019', () => {
  const p = pose(Date.UTC(2019, 5, 20, 11, 40), CEST);
  near(p.hand, 10, 0.01, 'hand at 12:40 CET');
  near(p.moonArm, 150, 3, 'Moon arm at the X');
  assert.ok(p.zodiac > 90 && p.zodiac < 105, 'star between VI and VII');
  assert.ok(p.czechHour > 16 && p.czechHour < 17, 'Old Czech hour between 16 and 17');
});

test('hand and Roman ring together read the wall time in any zone', () => {
  for (const [zone, h] of [[CEST, 13 + 40 / 60], [{ wall: -240, standard: -300 }, 7 + 40 / 60], [{ wall: 540, standard: 540 }, 20 + 40 / 60]]) {
    const p = pose(Date.UTC(2019, 5, 20, 11, 40), zone);
    near(p.hand - p.roman, 15 * (h - 12), 0.01, 'reading');
  }
});

test('Sun crosses the painted horizon at Old Czech 24', () => {
  const day = Date.UTC(2026, 9, 5), at = k => pose(day + k * 6e4, CET), h = altitudeCircle(0);
  let k = 0; while (!(at(k).czechHour > 23.9 && at(k + 1).czechHour < 1)) k++;
  const p = at(k), a = p.hand * Math.PI / 180;
  assert.ok(Math.abs(Math.hypot(p.sunRadius * Math.sin(a), h.y + p.sunRadius * Math.cos(a)) - h.r) < 0.01);
  assert.ok(Math.abs(sunOnWall(p)[1]) < 0.01, 'altitude 0');
});

test('tropics', () => { assert.equal(radius(23.439), 1); assert.ok(Math.abs(radius(-23.439) - 0.431) < 0.001); });

// commons.wikimedia.org: "Prague Town Hall Clock 2021 16.jpg", Sunday 24 October 2021, 11:50
test('Prague calendar photo of 24 October 2021', () => {
  const p = plate(Date.UTC(2021, 9, 24, 9, 50), CEST);
  near(p.disc + onPlate(dayOfPlate(2021, 9, 24)), 0, 0.01, 'row of 24 October under the pointer');
  near(p.disc + ofMonth(9), 8.2, 1.5, 'October picture'); near(p.disc + ofMonth(10), -21.3, 1.5, 'November picture');       // measured on the photo, which is taken from the side
  assert.equal(p.letter, 'c'); assert.equal(p.sundays, 'c', 'a Sunday has the Sunday letter');
});

test('Prague calendar: writing, leap year, midnight', () => {
  assert.deepEqual(DAYS.map(m => m.length), [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]); assert.ok(DAYS.flat().every(d => d.length === 2 && d[0] && d[1]));
  for (const [m, d, name, syllable] of [[0, 1, 'Nový rok', 'Ob'], [6, 6, 'M. Jana Husi', 'Jan'], [8, 28, 'S. Václava muč.', 'Vác'], [11, 6, 'Mikuláše bisk.', 'sMi'], [11, 27, 'Jana evang.', 'dil']]) { const p = plate(Date.UTC(2026, m, d, 11), CET); assert.deepEqual([p.name, p.syllable], [name, syllable]); }
  assert.deepEqual([23, 24, 25, 26, 29].map(d => plate(Date.UTC(2028, 1, d, 11), CET).day), [54, 55, 55, 56, 59], 'rests one night on 24 February');
  assert.equal(plate(Date.UTC(2028, 2, 1, 11), CET).day, 60); assert.equal(plate(Date.UTC(2026, 11, 31, 23, 30), CET).day, 1, 'new day at midnight of the zone');
  for (let y = 2020; y < 2060; y++) for (let m = 0; m < 12; m++) for (let d = 1; d <= 28; d += 9) { const late = m > 1 || (m === 1 && d > 24); assert.equal(plate(Date.UTC(y, m, d, 11), CET).letter === sundayLetter(y).at(late ? -1 : 0), new Date(Date.UTC(y, m, d)).getUTCDay() === 0, `Sunday letter ${y}-${m + 1}-${d}`); }
});

// commons.wikimedia.org: "Astronomische Uhr St. Marien–Kirche Rostock.jpg", 30 September 2019, the dial shows about 17:08
test('Rostock photo of 30 September 2019', () => {
  const p = rostock(Date.UTC(2019, 8, 30, 15, 8), 120);
  near(p.hand, 77, 0.01, 'hand');
  near(p.sun, 187, 1.5, 'Sun pointer'); near(p.moon, 213, 3, 'Moon pointer');
  assert.ok(p.elongation < 45, 'new Moon face in the window');
});

test('Rostock planet hours', () => {
  const at = (d, h, m = 30) => rostock(Date.UTC(2019, 8, 29 + d, h, m), 0);        // 29 September 2019 was a Sunday
  assert.deepEqual([0, 1, 2, 3].map(h => at(1, h).ruler), ['Moon', 'Saturn', 'Jupiter', 'Mars'], 'Monday');
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(d => at(d, 0).ruler), ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'], 'names of the days');
  for (let h = 0; h < 24 * 8; h++) {                                               // name under the upright pointer, from the angle alone
    const p = at(0, h), k = p.planets / 360 * 28;
    assert.ok(Math.abs(k - Math.round(k)) < 1e-6 && PLANETS[Math.round(k) % 7] === p.ruler, `hour ${h}`);
  }
});

test('Rostock hand shows the wall time in any zone', () => {
  for (const [wall, h] of [[120, 13 + 40 / 60], [-240, 7 + 40 / 60], [330, 17 + 10 / 60]]) near(rostock(Date.UTC(2019, 5, 20, 11, 40), wall).hand, 15 * (h - 12), 0.01, 'hand');
});

// commons.wikimedia.org: "Rostock Marienkirche Uhr Kalender.jpg", 29 March 2008; aur.uni-rostock.de, "Total view of the new calendarium", 3 January 2018
test('Rostock calendar: day under the staff, Sun arrow in the zodiac', () => {
  const p = calendar(Date.UTC(2018, 0, 3, 11), 60);
  near(p.disc + onDisc(dayOfDisc(0, 3)), INDEX, 0.01, 'row of 3 January under the staff');
  near(p.sunArrow, 191, 2, 'Sun arrow on the photo');
  near(calendar(Date.UTC(2008, 2, 29, 13), 60).disc + onDisc(dayOfDisc(2, 29)), INDEX, 0.01, 'row of 29 March under the staff');
  for (let n = 0; n < 365; n++) { const q = calendar(Date.UTC(2026, 0, 1 + n, 11), 60); near(q.sunArrow, q.sun - 90, 2.5, 'Sun arrow, day ' + n); }
  assert.equal(calendar(Date.UTC(2028, 1, 29, 11), 60).day, 59, '29 February stays on the 28th');
  assert.equal(calendar(Date.UTC(2026, 11, 31, 23, 30), 60).day, 1, 'new day at midnight of the zone');
});

test('Rostock calendar: rings of the year', () => {
  // example in M. Schukowski, DGC-Mitteilungen 149 (2017): golden number 4, letter A, solar cycle 10, indiction 10, 9 weeks 2 days, 16 April
  assert.deepEqual(yearRow(2017), { year: 2017, golden: 4, letter: 'A', solar: 10, indiction: 10, weeks: 9, days: 2, easter: [3, 16] });
  assert.equal(yearRow(2024).letter, 'GF');
  // Easter as printed in the Mecklenburg-Schwerin state calendars, and the latest possible date in 2038
  for (const [y, ...d] of [[1826, 2, 26], [1844, 3, 7], [1845, 2, 23], [1846, 3, 12], [2038, 3, 25]]) assert.deepEqual(yearRow(y).easter, d);
  for (let y = FIRST; y <= LAST; y++) {
    const r = yearRow(y);
    assert.equal(new Date(Date.UTC(y, ...r.easter)).getUTCDay(), 0, 'Easter is a Sunday'); assert.ok(r.weeks * 7 + r.days >= 41 && r.weeks * 7 + r.days <= 76, 'interval');
    const sunday = 'ABCDEFG'.indexOf(r.letter.at(-1)); assert.equal(new Date(Date.UTC(y, 11, 25 + (sunday - 'ABCDEFG'.indexOf('B') + 7) % 7)).getUTCDay(), 0, 'Sunday letter');   // 25 December has the letter B
  }
});

test('Rostock calendar: names and sunrise', () => {
  assert.equal(NAMES.length, 365);
  for (const [m, d, name] of [[0, 1, 'Neujahr'], [11, 4, 'Barbara'], [11, 6, 'Nicolaus'], [11, 13, 'Lucie'], [5, 24, 'Johannes Bapt.'], [8, 29, 'Michaelis'], [11, 31, 'Sylvester']]) assert.equal(NAMES[dayOfDisc(m, d) - 1].replace('*', ''), name);
  const here = new A.Observer(54.089, 12.139, 0);
  for (let n = 1; n <= 365; n += 3) { const t = A.SearchRiseSet('Sun', here, 1, new Date(Date.UTC(2026, 0, n) - 36e5), 1).date; assert.ok(Math.abs((t / 6e4 + 60) % 1440 - sunrise(n).minutes) < 0.5, `sunrise, day ${n}`); }
});

test('moving figures: when they start and how often to draw', () => {
  const at = (h, m, s) => Date.UTC(2026, 11, 27, h, m, s);
  assert.equal(since(at(11, 0, 7), 60, PRAGUE_SHOW), 7); assert.equal(since(at(11, 0, 7), 60, ROSTOCK_SHOW), 7, 'noon in Rostock');
  assert.equal(since(at(23, 0, 7), 60, ROSTOCK_SHOW), 7, 'midnight'); assert.equal(since(at(17, 0, 7), 60, ROSTOCK_SHOW), 6 * 3600 + 7);
  assert.equal(since(at(11, 30, 7), 330, PRAGUE_SHOW), 7, 'zone with half hours');
  assert.equal(pause(undefined, at(11, 0, 7), 5000, 60), 5000); assert.equal(pause(PRAGUE_SHOW, at(11, 0, 7), 5000, 60), 40); assert.equal(pause(PRAGUE_SHOW, at(11, 0, 7), 20000, 60), 80);
  for (let s = PRAGUE_SHOW.length; s < 3600; s++) { const t = at(11, 0, s), p = pause(PRAGUE_SHOW, t, 20000, 60); assert.ok(p <= 20000 && (s === 3599 || t + p <= at(12, 0, 0)), `never sleeps past the start, second ${s}`); }
});

test('moving figures of Prague', () => {
  const rest = JSON.stringify(orloj(3000)); for (const s of [0, PRAGUE_SHOW.length, 1e5]) assert.equal(JSON.stringify(orloj(s)).replaceAll('-0', '0'), rest.replaceAll('-0', '0'), `at rest, second ${s}`);
  const seen = []; for (let s = 0; s < PRAGUE_SHOW.length; s += 0.1) { const a = orloj(s); if (a.windows === 1) for (let i = 0; i < 6; i++) if (Math.abs(a.wheel - 60 * i) < 1 && !seen.includes(i)) seen.push(i); assert.ok(a.flap === 0 || a.windows === 0, 'the rooster waits until the windows are shut'); }
  assert.deepEqual(seen, [0, 1, 2, 3, 4, 5], 'all six pass, Peter and Paul first');
  let flaps = 0, up = false; for (let s = 0; s < 60; s += 0.05) { const f = orloj(s).flap > 0.5; if (f && !up) flaps++; up = f; } assert.equal(flaps, 3);
});

test('moving figures of Rostock', () => {
  const outside = a => Math.abs(a) < 90.01;
  for (const s of [0, ROSTOCK_SHOW.length, 1e5]) { const c = carousel(s); assert.ok(c.places.every((a, i) => outside(a) === (i === 5)), 'only Judas stands outside'); assert.ok(c.places[5] < 0, 'at the left door'); assert.deepEqual([c.arm, c.doors], [0, 0]); }
  const met = []; let blessed = 0, up = false;
  for (let s = 0; s < ROSTOCK_SHOW.length; s += 0.1) { const c = carousel(s), i = c.places.findIndex(a => Math.abs(a) < 2); if (i >= 0 && !met.includes(i)) met.push(i); if (c.arm > 0.9 && !up) blessed++; up = c.arm > 0.9; if (i === 5) assert.equal(c.arm, 0, 'no blessing for Judas'); }
  assert.deepEqual(met, [0, 1, 2, 3, 4, 5], 'order in front of Christ'); assert.equal(blessed, 5);
});

test('a show only moves parts: same list, same sizes, so that Plasma loads nothing', () => {
  for (const [name, k] of Object.entries(CLOCKS)) if (k.show) {
    const list = s => k.layers(k.pose(Date.UTC(2026, 11, 27, 11, 0, s))).map(l => [l.part, l.size, l.lift, l.fine]), rest = JSON.stringify(list(200));
    for (let s = 0; s < k.show.length; s++) assert.equal(JSON.stringify(list(s)), rest, `${name}, second ${s}`);
  }
});
