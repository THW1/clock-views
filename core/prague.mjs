// === CONTEXT ===
// Purpose:     Prague astronomical dial: geometry of the plate, and the angle of every moving part for a moment.
// Decisions:   The hand shows the wall time of the system's time zone. The sky behind it is drawn as if the clock
//              hung in that zone (noon in standard time = top), so blue still means day when travelling.
//              Summer time turns the Roman ring by 15 degrees instead of the hand; turning the hand would put the
//              Sun in the wrong part of the sky. Rejected: CET all year, as on the tower.
//              The zodiac ring is set from the hand, not from sidereal time, so the Sun always sits where hand and
//              ring cross, as on the real clock. Price: up to 16.5 minutes against the real sky.
// Constraints: Plain ES module for browser, Node and QML. Angles are degrees clockwise from the top.
// Invariants:  Lengths are in units of the Tropic of Cancer = edge of the painted plate = 1.
//              Latitude stays Prague's: the plate is painted for it.
// Related:     art/prague.js draws the parts with the functions exported here.
// Tests:       tests/core.test.mjs, against a dated photo of the clock
// Limitations: Zones whose clocks differ much from the Sun (western China, Spain) shift day and night accordingly.
// === END CONTEXT ===
import { sin, cos, tan, turn, EPS, equatorial, sunLongitude, moonLongitude } from './sky.mjs';

export const LAT = 50.087;
const unit = tan((90 + EPS) / 2);

/** Distance from the centre of a point with this declination (stereographic, from the north pole). */
export const radius = dec => tan((90 + dec) / 2) / unit;

/** Circle of equal altitude: radius and distance of its centre below the middle. */
export function altitudeCircle(alt) {
  const a = radius(alt - (90 - LAT)), b = radius(90 - (LAT - alt));
  return { r: (a + b) / 2, y: (b - a) / 2 };
}

export const ECLIPTIC = { r: (radius(EPS) + radius(-EPS)) / 2, off: (radius(EPS) - radius(-EPS)) / 2 };

/** Hour angle of sunset on the painted horizon. */
export const halfDay = dec => Math.acos(-tan(LAT) * tan(dec)) * 180 / Math.PI;

/** Minutes east of Greenwich, now and in standard time. */
export function systemZone(ms) {
  const y = new Date(ms).getFullYear(), at = (m) => -new Date(y, m, 1).getTimezoneOffset();
  return { wall: -new Date(ms).getTimezoneOffset(), standard: Math.min(at(0), at(6)) };
}

export function pose(ms, zone = systemZone(ms)) {
  const hours = turn((ms / 6e4 + zone.standard) / 4) / 15;
  const sun = sunLongitude(ms), moon = moonLongitude(ms), s = equatorial(sun), m = equatorial(moon);
  const hand = 15 * (hours - 12), zodiac = turn(hand + s.ra), sunset = halfDay(s.dec);
  return {
    hand,
    roman: -(zone.wall - zone.standard) / 4,
    zodiac,                                  // hour angle of 0 degrees Aries
    czech: sunset,                           // where the 24 stands
    moonArm: turn(zodiac - m.ra),
    sunRadius: radius(s.dec), moonRadius: radius(m.dec),
    elongation: turn(moon - sun),
    sun, moon, dec: s.dec,
    czechHour: turn(hand - sunset) / 15 || 24,
  };
}

/** Direction to the Sun seen from the south wall: x right, y up, z towards the viewer. */
export function sunOnWall({ hand, dec }) {
  return [
    -cos(dec) * sin(hand),
    sin(LAT) * sin(dec) + cos(LAT) * cos(dec) * cos(hand),
    sin(LAT) * cos(dec) * cos(hand) - cos(LAT) * sin(dec),
  ];
}
