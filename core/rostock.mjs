// === CONTEXT ===
// Purpose:     Rostock astronomical dial (St. Marien): the angle of every moving part for a moment.
// Decisions:   The hand shows the wall time of the system's time zone directly, summer time included. That is possible
//              here, unlike in Prague: the hour ring has nothing to do with the zodiac ring behind it.
//              Sun and Moon pointers follow the real sky (ecliptic longitude), not the wheels of the original.
//              The planet-hour disc runs evenly: one name an hour, 24 of its 28 names a day, not in hours of changing length
//              from sunrise. Counted from midnight, as the Mecklenburg state calendar of 1826 explains the names of the days.
//              Its pointer hangs by a weight and always stands upright; it does not turn with the hand.
// Constraints: Plain ES module for browser, Node and QML. Angles are degrees clockwise from the top.
// Invariants:  PLANETS is the old order of the hours; art/rostock.js writes the names on the disc in this order,
//              anticlockwise, the first one at the top.
// Related:     core/scene.mjs places the parts, art/rostock.js draws them.
// Tests:       tests/core.test.mjs, against a dated photo of the clock
// === END CONTEXT ===
import { turn, sunLongitude, moonLongitude } from './sky.mjs';

export const PLANETS = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];
/** Place of an ecliptic longitude on the fixed zodiac ring: Aries begins at the right, the signs run anticlockwise. */
export const onRing = lon => turn(90 - lon);

export function pose(ms, wall = -new Date(ms).getTimezoneOffset()) {
  const h = ms / 36e5 + wall / 60 + 96;      // hours since a Sunday, midnight, on the wall clock (1 January 1970 was a Thursday)
  const week = ((h % 168) + 168) % 168, hour = week % 24, sun = sunLongitude(ms), moon = moonLongitude(ms), hand = 15 * (hour - 12);
  return {
    hand, hour, sun, moon,
    sunRod: onRing(sun), moonRod: onRing(moon),
    elongation: turn(moon - sun),
    planets: turn((week - 0.5) * 360 / 28),
    ruler: PLANETS[Math.floor(week) % 7],
  };
}
