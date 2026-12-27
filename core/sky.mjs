// === CONTEXT ===
// Purpose:     Positions of Sun and Moon for clock dials, in degrees.
// Decisions:   Short series instead of a library: this file must also load in Plasma's QML engine, and a dial
//              needs no more. Largest error 2020-2060 against astronomy-engine: Sun 0.013, Moon 0.35 degrees.
//              Moon latitude is left out: on both clocks the Moon rides on the ecliptic.
// Constraints: Plain ES module, no imports, no browser or Node API.
// Tests:       tests/core.test.mjs
// === END CONTEXT ===
const D = Math.PI / 180;
export const sin = x => Math.sin(x * D), cos = x => Math.cos(x * D), tan = x => Math.tan(x * D);
export const turn = x => ((x % 360) + 360) % 360;
export const EPS = 23.439;

const days = ms => ms / 864e5 + 2440587.5 - 2451545;   // since J2000

export function sunLongitude(ms) {
  const d = days(ms), g = 357.529 + 0.98560028 * d;
  return turn(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.020 * sin(2 * g));
}

export function moonLongitude(ms) {
  const T = days(ms) / 36525;
  return turn(218.32 + 481267.881 * T + 6.29 * sin(135.0 + 477198.87 * T) - 1.27 * sin(259.3 - 413335.36 * T)
    + 0.66 * sin(235.7 + 890534.22 * T) + 0.21 * sin(269.9 + 954397.74 * T)
    - 0.19 * sin(357.5 + 35999.05 * T) - 0.11 * sin(186.5 + 966404.03 * T));
}

/** Right ascension and declination of a point of the ecliptic. */
export const equatorial = lon => ({
  ra: turn(Math.atan2(sin(lon) * cos(EPS), cos(lon)) / D),
  dec: Math.asin(sin(lon) * sin(EPS)) / D,
});
