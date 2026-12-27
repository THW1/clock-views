// === CONTEXT ===
// Purpose:     Rostock calendar disc (St. Marien): what is written on it, and how it stands on a day.
// Decisions:   Contents of the disc in use since 2018: the years 2018 to 2150, sunrise in Central European Time.
//              The disc has no 29 February; it then stays on the 28th, as on the clock, where the leap day is stopped by hand.
//              It moves on at midnight of the system's time zone. Sunrise and length of day stay Rostock's: they are painted.
//              NAMES come from the Mecklenburg-Schwerin state calendars of 1826, 1844, 1845 and 1846 (archive.org, public
//              domain), not from the disc, whose full list is only in print. Where both can be read, they differ in spelling
//              only. Rejected: reading the disc from photos; most names are too small there.
// Constraints: Plain ES module for browser, Node and QML. Angles are degrees clockwise from the top.
// Invariants:  The days run anticlockwise on the disc, so it turns clockwise. INDEX and SUN_DAY are measured on two dated
//              photos and belong together: only so does the Sun arrow stand at the Sun's place in the zodiac.
//              NAMES has 365 entries. Zodiac around the disc: 0 degrees Cancer at the top, clockwise (the upper dial runs the
//              other way round).
// Related:     art/rostock-calendar.js draws the disc with these functions, core/scene.mjs places the parts.
// Tests:       tests/core.test.mjs
// Limitations: Outside 2018-2150 the disc turns, but the year is not on it.
// === END CONTEXT ===
import { sin, cos, turn, sunLongitude, equatorial } from './sky.mjs';

export const FIRST = 2018, LAST = 2150, DAY = 360 / 365, INDEX = -115, SUN_DAY = 56;     // SUN_DAY: the arrow is fixed at 25 February
const LAT = 54.089, LON = 12.139;

export const MONTHS = [['IANVARIVS', 31], ['FEBRVARIVS', 28], ['MARTIVS', 31], ['APRILIS', 30], ['MAIVS', 31], ['IVNIVS', 30], ['IVLIVS', 31], ['AVGVSTVS', 31], ['SEPTEMBER', 30], ['OCTOBER', 31], ['NOVEMBER', 30], ['DECEMBER', 31]];
/** Feasts are marked with a star; they are red on the disc. */
export const NAMES = `
Neujahr* Abel Enoch Methusalem Simeon Heil._3_Könige* Julian Erhard Beatus Paul_Eremita Hygin Reinhold Hilarius Felix Maurus Marcellus Antonius Prisca Sara Fabian_Seb. Agnes Vincenz Emerentia Timotheus Pauli_Bekehr.* Polycarp Chrysostomus Karl_der_Gr. Samuel Adelgunde Virgilius
Brigitte Mariä_Reinig.* Blasius Veronica Agathe Dorothea Richard Salomon Apollonia Scholastica Euphrosine Eulalie Benignus Valentin Faustin Juliane Constantia Concordia Susanne Eucharius Esaias Petri_Stuhlf. Serenus Matthias* Victorie Nestor Leander Justus
Albinus Simplicius Kunigunde Adrian Friederich Gottfried Perpetua Cyprian Nathan Michaeus Constantin Gregor Ernst Zacharias Longin Gabriel Gertrud Anselm Joseph Hubertus Benedict Raphael Theodoricus Casimir Mariä_Verkünd.* Emanuel Rupertus Gideon Eustachius Adonias Detlov
Theodore Marie_v._Egypt. Ferdinand Ambrosius Maximus Cölestin Aaron Apollonius Bogislav Daniel Ezechiel Julius Justin Tiburtius Olympia Carisius Rudolph Valerian Timon Sulpitius Adolarius Cajus Georg Albert Marcus* Ezechias Anastasius Vitalis Raimund Walpurgis
Philipp_Jacob* Sigismund Kreuz_Erfind. Florian Gotthard Aggaeus Domicilla Stanislaus Hermes Gordian Pancratius Liberatus Servatius Christian Sophie Peregrinus Jodocus Erich Potentia Athanasius Prudentia Helena Desiderius Esther Urban Eduard Ludolph Wilhelm Manilius Wigand Petronella
Nicodemus Gottschalk Erasmus Darius Bonifacius Artemius Lucretia Medardus Barnim Flavius Barnabas Basilides Tobias Valerius Vitus Justine Neander Homer Gervasius Sylverius Rahel Achatius Basilius Johannes_Bapt.* Febronia Jeremias 7_Schläfer Josua Petrus_Paulus* Lucina
Theobald Mariä_Heims.* Cornelius Ulrich Demetrius Hector Willibald Kilian Cyrillus 7_Brüder Eleonore Heinrich Margarethe Bonaventura Apostel_Theil. Ruth Alexius Rosine Rufine Elias Praxedes Maria_Magdal.* Apollinaris Christine Jacobus* Anna Martha Pantaleon Beatrix Abdon Germanus
Petri_Kettenf. Gustav Eleasar Dominicus Oswald Hector Donatus Cyriacus Romanus Laurentius* Hermann Clara Hildebert Eusebius Mariä_Himmelf.* Isaac Bilibald Agapetus Sebald Bernhard Rebecca Philibert Zachäus Bartholomäus* Ludwig Samuel Gebhard Augustin Joh._Enthaupt. Benjamin Paulin
Egidius Elisa Mansuetus Theodosia Moses Magnus Regina Mariä_Geburt* Bruno Sosthenes Protus Syrus Amatus Kreuz_Erhöh. Nicodemus Eufemia Lambertus Titus Werner Fausta Matthäus* Mauritius Hoseas Joh._Empfängn. Cleophas Cyprian Adolph Wenceslaus Michaelis* Hieronymus
Remigius Vollrath Jairus Franz Aurelia Fides Sergius Charitas Dionysius Gereon Burchard Maximilian Angelus Calixtus Hedwig Gallus Florentin Lucas* Lucius Felician Ursula Cordula Severin Salome Crispin Amandus Sabine Simon_Judas* Engelhard Absalom Wolfgang
Allerheiligen* Allerseelen Malachias Charlotte Blandius Leonhard Engelbert Cäcilie Theodorus Martin_Luther Martin_Bischof* Jonas Briccius Levin Leopold Ottomar Alphaeus Gelasius Elisabeth Amos Mariä_Opfer. Alfonsus Clemens Chrysogenes Catharine Conrad Otto Günther Eberhard Andreas*
Arnold Candida Agricola Barbara Abigail Nicolaus* Agathon Mariä_Empf.* Joachim Judith Damasus Epimachus Lucie Nicasius Johanne Ananias Ignatz Wunibald Loth Abraham Thomas* Beata Dagobert Adam_Eva Weihnachten* 2._Weihnacht.* Johannes_Ev.* Unsch._Kindl.* Noah David Sylvester
`.trim().split(/\s+/).map(n => n.replace(/_/g, ' '));

/** Number of the day on the disc, 1 to 365; 29 February counts as the 28th. */
export function dayOfDisc(month, day) { let n = Math.min(day, MONTHS[month][1]); for (let m = 0; m < month; m++) n += MONTHS[m][1]; return n; }
/** Place of a day on the unturned disc. */
export const onDisc = n => -(n - 0.5) * DAY;
export const dayLetter = n => 'ABCDEFG'[(n - 1) % 7];

/** Easter Sunday as [month, day], month from 0 (Gregorian rule, Gauss/Butcher). */
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114;
  return [Math.floor(q / 31) - 1, q % 31 + 1];
}
/** The seven rings that depend on the year. */
export function yearRow(y) {
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0, first = new Date(Date.UTC(y, 0, 1)).getUTCDay(), letter = (7 - first) % 7, e = easter(y);
  const days = Math.round((Date.UTC(y, e[0], e[1]) - Date.UTC(y - 1, 11, 25)) / 864e5) - 47;      // Christmas to Shrove Tuesday
  return { year: y, golden: y % 19 + 1, letter: 'ABCDEFG'[letter] + (leap ? 'ABCDEFG'[(letter + 6) % 7] : ''), solar: (y + 8) % 28 + 1, indiction: (y + 2) % 15 + 1, weeks: Math.floor(days / 7), days: days % 7, easter: e };
}

/** Sunrise in Rostock in minutes after midnight, Central European Time, and length of the day in hours. */
export function sunrise(n) {
  const ms = Date.UTC(2026, 0, n, 5), lon = sunLongitude(ms), s = equatorial(lon);                // 2026: an ordinary year in the middle of a leap cycle
  const half = Math.acos((sin(-0.833) - sin(LAT) * sin(s.dec)) / (cos(LAT) * cos(s.dec))) * 180 / Math.PI;
  const mean = turn(280.459 + 0.98564736 * (ms / 864e5 + 2440587.5 - 2451545)), late = turn(s.ra - mean + 180) - 180;   // sundial behind the clock, degrees
  return { minutes: 4 * (180 - half + late - LON + 15), length: 2 * half / 15 };
}

export function pose(ms, wall = -new Date(ms).getTimezoneOffset()) {
  const d = new Date(ms + wall * 6e4), n = dayOfDisc(d.getUTCMonth(), d.getUTCDate()), disc = INDEX - onDisc(n), s = sunrise(n);
  return {
    hour: d.getUTCHours() + d.getUTCMinutes() / 60, sun: sunLongitude(ms),
    day: n, disc, sunArrow: disc + onDisc(SUN_DAY),
    name: NAMES[n - 1].replace('*', ''), letter: dayLetter(n), length: s.length, sunrise: s.minutes, row: yearRow(d.getUTCFullYear()),
  };
}
