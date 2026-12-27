// === CONTEXT ===
// Purpose:     Draws a clock with the web renderer into a PNG, for comparison in tests/test_plasma.py.
// Constraints: Chrome (CHROME = path) and npm install.
// Usage:       node tests/web_picture.mjs out.png 2026-10-05T09:10Z 600 [clock]
// === END CONTEXT ===
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';

const [out, time, size, name = 'prague'] = process.argv.slice(2), root = new URL('../', import.meta.url).pathname;
const page0 = `<!doctype html><canvas id=c width=${size} height=${size}></canvas><script type=module>
import { renderer } from './web/render.mjs'; import { CLOCKS } from './core/scene.mjs';
const k = CLOCKS['${name}'], p = k.pose(Date.parse('${time}')), e = Math.max(k.edge / 0.98, k.wide ?? 0), v = [e, e], c = document.getElementById('c');
const draw = renderer(c, 'web/parts/', e => { if (e) throw e; paint(); }), paint = () => { if (draw([...k.wall([-e, -e], v), ...k.layers(p)], k.light(p, true), v)) window.png = c.toDataURL(); }; paint();</script>`;
const server = createServer(async (q, r) => {
  const path = root + q.url.slice(1);
  try { r.setHeader('content-type', q.url === '/' ? 'text/html' : path.endsWith('webp') ? 'image/webp' : 'text/javascript'); r.end(q.url === '/' ? page0 : await readFile(path)); } catch { r.writeHead(404).end(); }
}).listen(0);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(); page.on('pageerror', e => { console.error(e.message); process.exit(1); });
await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction('window.png', { timeout: 60000 });
await writeFile(out, Buffer.from((await page.evaluate('window.png')).split(',')[1], 'base64'));
await browser.close(); server.close();
