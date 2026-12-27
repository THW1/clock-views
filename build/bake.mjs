// === CONTEXT ===
// Purpose:     Draws every clock part once and writes it as two pictures: colour with transparency, and relief
//              (red/green = surface direction, blue = gold).
// Decisions:   Needs a real browser for exact curves and letters, so it drives the installed Chrome.
//              WebP, because relief as PNG is about five times larger.
// Constraints: Chrome or Chromium; set CHROME to its path if it is not found.
// Related:     art/*.js draw, web/render.mjs and plasma/qml/ClockView.qml read web/parts/.
// Usage:       node build/bake.mjs [part name ...]     without names: all parts
// === END CONTEXT ===
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const root = new URL('../', import.meta.url).pathname, out = root + 'web/parts/';
const PARTS = {
  'art/prague.js': ['stone', 'moulding', 'plate', 'numerals', 'czechRing', 'zodiacRing', 'sunArm', 'moonArm', 'starArm', 'sun', 'hub'],
  'art/prague-calendar.js': ['manesPlate', 'manesArms', 'manesFrame', 'manesPointer', 'philosopher', 'michael', 'astronomer', 'chronicler'],
  'art/prague-show.js': ['orlojFrame', 'orlojTop', 'shade', 'pane', 'rooster', 'wingRight', 'wingLeft', 'vain', 'vainHead', 'vainMirror', 'miser', 'miserHead', 'miserPurse', 'miserStick', 'death', 'deathHead', 'rope', 'deathRope', 'deathGlass', 'turk', 'turkHead',
    'peter', 'matthias', 'john', 'andrew', 'philip', 'james', 'paul', 'thomas', 'simon', 'jude', 'bartholomew', 'barnabas'],
  'art/rostock.js': ['bricks', 'front', 'carvings', 'moonDisc', 'moonRod', 'moonHead', 'sunDisc', 'sunRod', 'sunHead', 'hand', 'planets', 'needle', 'sebes', 'fingers'],
  'art/rostock-show.js': ['gallery', 'galDoor', 'salvator', 'salvatorArm', 'walker1', 'walker2', 'walker3', 'walker4', 'walker5', 'judas'],
  'art/rostock-calendar.js': ['calFront', 'calCarvings', 'calDisc', 'calLengths', 'calHub', 'calHands', 'calMan'],
};
const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
const server = createServer(async (q, r) => {
  const path = q.url === '/' ? null : root + q.url.slice(1);
  try { r.setHeader('content-type', path ? (path.endsWith('js') ? 'text/javascript' : 'font/woff2') : 'text/html'); r.end(path ? await readFile(path) : '<!doctype html>'); } catch { r.writeHead(404).end(); }
}).listen(0);
const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox'], protocolTimeout: 6e5 });
const page = await browser.newPage();
page.on('pageerror', e => console.error(e.message));
await page.goto(`http://localhost:${server.address().port}/`);
await page.evaluate(async () => {
  for (const [name, file, weight] of [['Cinzel', 'cinzel', 600], ['UnifrakturMaguntia', 'unifrakturmaguntia', 400], ['Abril Fatface', 'abril-fatface', 400]])
    document.fonts.add(await new FontFace(name, `url(/node_modules/@fontsource/${file}/files/${file}-latin-${weight}-normal.woff2)`, { weight: String(weight) }).load());
});
await mkdir(out, { recursive: true });
const want = process.argv.slice(2);
for (const [file, names] of Object.entries(PARTS)) for (const name of names.filter(n => !want.length || want.includes(n))) {
  const t = Date.now(), pics = await page.evaluate(async (file, name) => {
    const part = (await import('/' + file))[name](), b64 = async (c, quality) => { const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality })).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
    return { color: await b64(part.color, 0.9), relief: await b64(part.relief, 0.92), size: [part.color.width, part.color.height] };
  }, file, name);
  for (const k of ['color', 'relief']) await writeFile(`${out}${name}-${k}.webp`, Buffer.from(pics[k], 'base64'));
  console.log(name.padEnd(12), pics.size.join('x').padEnd(10), Math.round((pics.color.length + pics.relief.length) * 0.75 / 1024) + ' KB', ((Date.now() - t) / 1000).toFixed(1) + ' s');
}
await browser.close(); server.close();
