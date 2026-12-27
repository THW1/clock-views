import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from 'astronomy-engine';
import { sunLongitude, moonLongitude } from '../core/sky.mjs';
import { pose, radius, altitudeCircle, sunOnWall } from '../core/prague.mjs';
import { pose as rostock, PLANETS } from '../core/rostock.mjs';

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
  for (let h = 0; h < 24 * 8; h++) {                                               // name under the hand's pointer, from the angles alone
    const p = at(0, h), k = ((p.hand - p.planets) % 360 + 720) % 360 / 360 * 28;
    assert.ok(Math.abs(k - Math.round(k)) < 1e-6 && PLANETS[Math.round(k) % 7] === p.ruler, `hour ${h}`);
  }
});

test('Rostock hand shows the wall time in any zone', () => {
  for (const [wall, h] of [[120, 13 + 40 / 60], [-240, 7 + 40 / 60], [330, 17 + 10 / 60]]) near(rostock(Date.UTC(2019, 5, 20, 11, 40), wall).hand, 15 * (h - 12), 0.01, 'hand');
});
