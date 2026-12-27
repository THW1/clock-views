// === CONTEXT ===
// Purpose:     The moving figures: what stands where, a number of seconds after the show began. Silent.
// Decisions:   Prague: every full hour of the system's time, day and night; the tower pauses at night, sources differ on the hours
//              (9 to 21 or to 23). Order after kudyznudy.cz: Death pulls the rope, windows open, six apostles in each window,
//              windows close, the rooster flaps his wings three times. Seconds and swings are chosen here.
//              Rostock: 12 and 24 o'clock, after the report on the apostle works by E. Koch (University of Rostock, 2015): a carousel
//              turns once in a minute, five apostles turn to Christ, who raises his arm for each; Judas, the last one, does not turn
//              and always stands outside in front of the left door.
// Constraints: Plain ES module for browser, Node and QML.
// Invariants:  Pure functions of the time. Before the start and after the end everything stands as at rest, so hosts may be late
//              or leave out pictures. Peter comes first in Prague's left window, Judas last in Rostock.
// Related:     core/scene.mjs places the parts; web and Plasma ask pause() when to draw next.
// Tests:       tests/core.test.mjs
// === END CONTEXT ===

/** Minutes between two shows and length in seconds. */
export const PRAGUE_SHOW = { every: 60, length: 52 }, ROSTOCK_SHOW = { every: 720, length: 65 };

/** Seconds since the last start; wall = minutes east of Greenwich. */
export const since = (ms, wall, { every }) => ((ms / 1000 + wall * 60) % (every * 60) + every * 60) % (every * 60);

/** Milliseconds until the next picture: 25 a second during a show (12 where pictures are saved), never past its start. */
export function pause(show, ms, interval, wall = -new Date(ms).getTimezoneOffset()) {
  if (!show) return interval;
  const s = since(ms, wall, show);
  return s < show.length ? (interval > 5000 ? 80 : 40) : Math.min(interval, Math.max(40, (show.every * 60 - s) * 1000));
}

const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const swing = (s, period, late = 0) => Math.sin(2 * Math.PI * (s / period - late));

/** Prague: angles in degrees, windows 0 shut to 1 open, wheel = place of the first apostle (0 = middle of the window). */
export function orloj(s) {
  const on = s < PRAGUE_SHOW.length ? ease(0, 1.5, s) * (1 - ease(41, 43, s)) : 0, step = Math.min(6.999, Math.max(0, (s - 3) / 5.4)), k = Math.floor(step);
  return {
    rope: on * 13 * swing(s, 1.3), nod: on * 6 * swing(s, 1.3, 0.1), glass: on * 24,
    turk: on * swing(s, 1.9), miser: on * 6 * swing(s, 1.6), purse: on * 12 * swing(s, 0.8), stick: on * 7 * swing(s, 1.6, 0.25),
    vain: on * 7 * swing(s, 2.2), mirror: on * 6 * swing(s, 2.2, 0.3),
    windows: ease(1.5, 3.2, s) * (1 - ease(41, 43, s)),
    wheel: s < PRAGUE_SHOW.length ? -60 + 60 * (k + ease(0, 0.5, step - k)) : -60,
    flap: s > 44 && s < 50 ? Math.sin(Math.PI * (s - 44) / 2) ** 2 : 0,
  };
}

/** Rostock: places of the six on the carousel (0 = in front of Christ, 90 = right door, -90 = left door), first one first. */
export function carousel(s) {
  const t = s < ROSTOCK_SHOW.length ? Math.min(1, Math.max(0, (s - 2) / 60)) : 0, places = [];
  for (let i = 0; i < 6; i++) places.push((((-60 - 36 * (5 - i) - 360 * t + 180) % 360) + 360) % 360 - 180);
  const near = places.map((a, i) => i < 5 ? 1 - ease(12, 24, Math.abs(a)) : 0);
  return { places, turned: near, arm: Math.max(...near), doors: s < ROSTOCK_SHOW.length ? ease(0, 1.8, s) * (1 - ease(62.2, 64, s)) : 0 };
}
