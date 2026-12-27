// === CONTEXT ===
// Purpose:     Builds one clock part as a relief: colour, height and gold, from flat outlines.
// Decisions:   Every shape is a filled outline that is rounded inwards from its edge (distance to the outline ->
//              height). That gives carved and cast forms from simple drawings, without 3D modelling.
//              Runs in a browser at build time, because Path2D and canvas text give exact curves.
// Constraints: Browser only (canvas 2D). Called by build/bake.mjs.
// Invariants:  Heights are in pixels of this part's canvas; normals come from their slope, so changing the
//              canvas scale changes how steep a part looks.
//              Light is never painted in. Only hollows are darkened, which holds for every light.
// Related:     art/prague.js, art/rostock.js; the output format is read by shader/light.mjs.
// === END CONTEXT ===

// ---- noise
const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
/** Smooth noise 0..1; with a period it repeats after that many cells. */
export function noise(x, y, period = 0) {
  let i = Math.floor(x), j = Math.floor(y); const f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  let k = i + 1, l = j + 1; if (period) { i %= period; j %= period; k %= period; l %= period; }
  const a = hash(i, j), b = hash(k, j), c = hash(i, l), d = hash(k, l);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, y, n = 4) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a /= 2; } return s / (1 - a * 2); };

// ---- shapes
/** Broad-nib pen stroke along an SVG path in a unit box, as on old numerals and signs. */
export function pen(ctx, d, x, y, size, { w = 0.13, angle = -40, thin = 0.3 } = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = angle * Math.PI / 180;
  const nx = Math.cos(a) * w / 2, ny = Math.sin(a) * w / 2;
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = w * thin; ctx.fillStyle = ctx.strokeStyle = '#000';
  for (const sub of d.split(/(?=M)/)) {
    el.setAttribute('d', sub);
    const L = el.getTotalLength(), n = Math.max(2, Math.ceil(L * 60));
    let p = el.getPointAtLength(0);
    for (let i = 1; i <= n; i++) {
      const q = el.getPointAtLength(L * i / n);
      ctx.beginPath(); ctx.moveTo(p.x - nx, p.y - ny); ctx.lineTo(p.x + nx, p.y + ny); ctx.lineTo(q.x + nx, q.y + ny); ctx.lineTo(q.x - nx, q.y - ny); ctx.closePath();
      ctx.fill(); ctx.stroke(); p = q;
    }
  }
  ctx.restore();
}

/** Tapering limb through points [x, y, radius]. */
export function limb(ctx, pts) {
  for (let i = 0; i < pts.length; i++) {
    const [x, y, r] = pts[i];
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    if (!i) continue;
    const [u, v, q] = pts[i - 1], a = Math.atan2(y - v, x - u), s = Math.sin(a), c = Math.cos(a);
    ctx.beginPath(); ctx.moveTo(u - s * q, v + c * q); ctx.lineTo(x - s * r, y + c * r); ctx.lineTo(x + s * r, y - c * r); ctx.lineTo(u + s * q, v - c * q); ctx.fill();
  }
}

export const ring = (ctx, x, y, r1, r2) => { const T = Math.PI * 2; ctx.beginPath(); ctx.arc(x, y, r1, 0, T); ctx.closePath(); ctx.moveTo(x + r2, y); ctx.arc(x, y, r2, T, 0, true); ctx.closePath(); ctx.fill(); };

const PROFILE = {
  flat: t => t * t * (3 - 2 * t),           // board or cast plate with a soft edge
  round: t => Math.sqrt(t * (2 - t)),       // tube, body
  ridge: t => t,                            // chiselled letter: two slopes meeting in the middle
};

function distance(mask, w, h) {              // squared distance to the outside, Felzenszwalb
  const INF = 1e9, f = new Float32Array(w * h), n = Math.max(w, h), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
  for (let i = 0; i < f.length; i++) f[i] = mask[i] > 0.5 ? INF : 0;
  const pass = m => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < m; q++) {
      let s; do { const p = v[k]; s = (g[q] + q * q - g[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && k-- > 0);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; }
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) g[y] = f[y * w + x]; pass(h); for (let y = 0; y < h; y++) f[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) g[x] = f[y * w + x]; pass(w); for (let x = 0; x < w; x++) f[y * w + x] = d[x]; }
  return f;
}

export class Relief {
  constructor(w, h = w) {
    this.w = w; this.h = h;
    this.H = new Float32Array(w * h); this.A = new Float32Array(w * h); this.G = new Float32Array(w * h); this.C = new Float32Array(w * h * 3);
    this.cv = new OffscreenCanvas(w, h); this.ctx = this.cv.getContext('2d', { willReadFrequently: true });
  }

  mask(draw, blur = 0) {
    const { ctx, w, h } = this;
    ctx.reset(); if (blur) ctx.filter = `blur(${blur}px)`; ctx.fillStyle = ctx.strokeStyle = '#000'; draw(ctx);
    const px = ctx.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) if (px[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(w - 1, x1 + 1); y1 = Math.min(h - 1, y1 + 1);
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, m = new Float32Array(bw * bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) m[y * bw + x] = px[((y + y0) * w + x + x0) * 4 + 3] / 255;
    return { m, x0, y0, bw, bh };
  }

  /** Lay a shape on what is already there; z = at least this high, with level = exactly this high. With merge the shape
   *  shows only where it stands higher than what is there, so it grows out of the ground without an edge. color: [r,g,b] or (x, y, height above ground 0..1) => [r,g,b]. */
  add(draw, { h = 0, bevel = 3, profile = 'flat', color, gold = 0, rough = 0, grain = 40, z = null, level = false, merge = false } = {}) {
    const M = this.mask(draw); if (!M) return this;
    const { m, x0, y0, bw, bh } = M, D2 = h || z !== null ? distance(m, bw, bh) : null, f = PROFILE[profile];
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
      let a = m[j * bw + i]; if (!a) continue;
      const x = i + x0, y = j + y0, k = y * this.w + x, t = D2 ? f(Math.min(1, Math.max(0, Math.sqrt(D2[j * bw + i]) - 0.5) / bevel)) : 0;
      const target = (z === null ? this.H[k] : level ? z : Math.max(this.H[k], z)) + h * t + (rough ? rough * (fbm(x / grain, y / grain) - 0.5) : 0);
      if (merge) { a *= Math.min(1, Math.max(0, target - this.H[k])); if (!a) continue; }
      this.H[k] += (target - this.H[k]) * a;
      if (color) {
        const c = typeof color === 'function' ? color(x, y, t) : color, A = this.A[k], out = a + A * (1 - a);
        for (let q = 0; q < 3; q++) this.C[k * 3 + q] = (c[q] * a + this.C[k * 3 + q] * A * (1 - a)) / out;
        this.A[k] = out; this.G[k] = this.G[k] * (1 - a) + gold * a;
      }
    }
    return this;
  }

  /** Cut a hole. */
  hole(draw) { const M = this.mask(draw); if (M) for (let y = 0; y < M.bh; y++) for (let x = 0; x < M.bw; x++) this.A[(y + M.y0) * this.w + x + M.x0] *= 1 - M.m[y * M.bw + x]; return this; }

  /** Lay a smaller relief on top, its corner at x0, y0. */
  stamp(o, x0, y0) {
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
      const i = y * o.w + x, a = o.A[i]; if (!a) continue;
      const k = (y + y0) * this.w + x + x0; this.H[k] += o.H[i] * a; this.G[k] = this.G[k] * (1 - a) + o.G[i] * a; this.A[k] = a + this.A[k] * (1 - a);
      for (let q = 0; q < 3; q++) this.C[k * 3 + q] = o.C[i * 3 + q] * a + this.C[k * 3 + q] * (1 - a);
    }
    return this;
  }

  /** Cut a groove; soft = width of the edge. tint darkens what is cut. */
  cut(draw, depth, soft = 2, tint = 0.25) {
    const M = this.mask(draw, soft); if (!M) return this;
    for (let j = 0; j < M.bh; j++) for (let i = 0; i < M.bw; i++) {
      const a = M.m[j * M.bw + i]; if (!a) continue;
      const k = (j + M.y0) * this.w + i + M.x0; this.H[k] -= depth * a;
      for (let q = 0; q < 3; q++) this.C[k * 3 + q] *= 1 - tint * a;
    }
    return this;
  }

  blurred(src, r) {                          // three box blurs
    const { w, h } = this; let a = Float32Array.from(src), b = new Float32Array(w * h);
    for (let n = 0; n < 3; n++) {
      for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { b[o + x] = s / (2 * r + 1); s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
      for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / (2 * r + 1); s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
    }
    return a;
  }

  /** worn: [r,g,b] shows through on exposed edges; crop: pixels to cut off on every side.
    Returns canvases {color, relief}. */
  finish({ hollow = 0.05, wide = 14, worn = null, wear = 0, smooth = 1, crop = 0 } = {}) {
    const { w, h, C, A, G } = this, H = smooth ? this.blurred(this.H, smooth) : this.H, N = this.blurred(H, 3), W = this.blurred(H, wide);
    const col = new ImageData(w, h), rel = new ImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, o = k * 4;
      const gx = H[y * w + Math.min(w - 1, x + 1)] - H[y * w + Math.max(0, x - 1)], gy = H[Math.min(h - 1, y + 1) * w + x] - H[Math.max(0, y - 1) * w + x];
      const l = 1 / Math.sqrt(gx * gx / 4 + gy * gy / 4 + 1);
      const deep = Math.max(0, W[k] - H[k]) + 1.5 * Math.max(0, N[k] - H[k]), ao = 1 / (1 + hollow * deep);
      const edge = worn ? Math.min(1, Math.max(0, (N[k] - H[k] < 0 ? (H[k] - N[k]) * wear : 0) * (0.2 + 1.6 * fbm(x / 23, y / 23)) - 0.35)) : 0;
      for (let q = 0; q < 3; q++) col.data[o + q] = (worn ? C[k * 3 + q] + (worn[q] - C[k * 3 + q]) * edge : C[k * 3 + q]) * ao;
      col.data[o + 3] = A[k] * 255;
      rel.data[o] = 127.5 - gx / 2 * l * 127.5; rel.data[o + 1] = 127.5 + gy / 2 * l * 127.5; rel.data[o + 2] = G[k] * 255; rel.data[o + 3] = 255;
    }
    const make = img => { const c = new OffscreenCanvas(w - 2 * crop, h - 2 * crop); c.getContext('2d').putImageData(img, -crop, -crop); return c; };
    return { color: make(col), relief: make(rel) };
  }
}

/** Paint with slight cloudiness and brush marks. */
export const paint = ([r, g, b], amount = 0.12, sx = 60, sy = 60) => (x, y) => { const n = 1 + amount * (fbm(x / sx, y / sy) - 0.5) * 2 + amount * 0.35 * (noise(x / 2.2, y / 2.2) - 0.5); return [r * n, g * n, b * n]; };
export const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
