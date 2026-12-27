// === CONTEXT ===
// Purpose:     Draws the Prague dial with the web renderer into a PNG, for comparison in tests/test_plasma.py.
// Constraints: Chrome (CHROME = path) and npm install.
// Usage:       node tests/web_picture.mjs out.png 2026-10-05T09:10Z 600
// === END CONTEXT ===
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';

const [out, time, size] = process.argv.slice(2), root = new URL('../', import.meta.url).pathname;
const page0 = `<!doctype html><canvas id=c width=${size} height=${size}></canvas><script type=module>
import { pose } from './core/prague.mjs'; import { renderer } from './web/render.mjs'; import * as S from './core/scene.mjs';
const p = pose(Date.parse('${time}'), { wall: 120, standard: 60 }), v = [1.5, 1.5], c = document.getElementById('c');
(await renderer(c, 'web/parts/', S.PRAGUE))([...S.stones([-1.5, -1.5], v), ...S.pragueLayers(p)], S.pragueLight(p), v);
window.png = c.toDataURL();</script>`;
const server = createServer(async (q, r) => {
  const path = root + q.url.slice(1);
  try { r.setHeader('content-type', q.url === '/' ? 'text/html' : path.endsWith('webp') ? 'image/webp' : 'text/javascript'); r.end(q.url === '/' ? page0 : await readFile(path)); } catch { r.writeHead(404).end(); }
}).listen(0);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(); page.on('pageerror', e => { console.error(e.message); process.exit(1); });
await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction('window.png', { timeout: 60000 });
await writeFile(out, Buffer.from((await page.evaluate('window.png')).split(',')[1], 'base64'));
await browser.close(); server.close();
