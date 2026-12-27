import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from 'astronomy-engine';
import { sunLongitude, moonLongitude } from '../core/sky.mjs';
import { pose, radius, altitudeCircle, sunOnWall } from '../core/prague.mjs';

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
