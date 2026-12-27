// === CONTEXT ===
// Purpose:     Draws a stack of flat relief parts with light, gloss and soft shadows (WebGL2).
// Decisions:   One textured quad per part, which maps one to one to a ShaderEffect item in Plasma.
//              A shadow is the part's own transparency, read from a blurred mip level and shifted away from the
//              light by the part's height. No shadow maps, no second set of pictures.
//              Pictures are fetched when a layer first needs them and only as large as shown, finer ones when the view gets closer:
//              all at full size would take several hundred MB, too much for a phone.
// Constraints: WebGL2. Pictures must come from the same origin.
// Invariants:  Parts are drawn from bottom to top; each shadow darkens everything drawn before it.
//              Relief pictures hold directions, not colours: never let the browser colour-convert them.
// Related:     shader/light.mjs (lighting, shared with Plasma), art/relief.js writes the pictures,
//              core/scene.mjs supplies parts, angles and light. plasma/qml/ClockView.qml is the counterpart in Plasma.
// === END CONTEXT ===
import { LIGHT, PART, SHADOW, BALL } from '../shader/light.mjs';

const VS = `#version 300 es
uniform vec4 box; uniform vec2 turn, shift, view; uniform float pad; out vec2 uv; out vec2 q;
void main() {
  vec2 p = (vec2(gl_VertexID & 1, gl_VertexID >> 1) - .5) * pad + .5; uv = p; q = p * 2. - 1.;
  vec2 l = box.xy + (p - .5) * vec2(1., -1.) * box.zw;                       // y up, part not yet turned
  vec2 w = vec2(turn.x * l.x + turn.y * l.y, -turn.y * l.x + turn.x * l.y) + shift;   // clockwise
  gl_Position = vec4(w / view, 0., 1.);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 uv, q; out vec4 o;
uniform sampler2D skin, relief; uniform vec2 turn, soft; uniform int mode; uniform float lod, dark, phase;
uniform vec3 lamp, key, sky, ground;
${LIGHT}${PART}${SHADOW}${BALL}
void main() { o = mode == 0 ? part(uv) : mode == 1 ? shadow(uv) : mode == 2 ? ball(q) : ballShadow(q); }`;

/** redraw is called when pictures have arrived. */
export function renderer(canvas, base, redraw) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('WebGL2 is not available');
  const prog = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(prog, h); }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray());
  const U = Object.fromEntries(['box', 'turn', 'shift', 'view', 'skin', 'relief', 'mode', 'lod', 'soft', 'pad', 'dark', 'phase', 'lamp', 'key', 'sky', 'ground'].map(n => [n, gl.getUniformLocation(prog, n)]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(U.relief, 1);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const load = async (name, kind, width) => {
    const answer = await fetch(`${base}${name}-${kind}.webp`); if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
    const img = await createImageBitmap(await answer.blob(), { premultiplyAlpha: kind === 'color' ? 'premultiply' : 'none', colorSpaceConversion: 'none', resizeWidth: width, resizeQuality: 'high' });
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    const w = img.width; img.close(); return { t, w };
  };
  const parts = {}, asked = {};              // by name: the pictures, and the width last asked for
  /** Fetches what these layers lack at this many pixels per radius; false while a picture is missing altogether. */
  function ready(layers, unit) {
    const want = {}, detail = Math.min(1, Math.ceil(unit * 1.15 / 860 * 6) / 6);
    for (const l of layers) if (l.part) want[l.part] = Math.max(want[l.part] ?? 0, Math.ceil(l.size[0] * 860 * (l.fine ?? 1) * detail));
    const missing = Object.keys(want).filter(n => !(asked[n] >= want[n])); for (const n of missing) asked[n] = want[n];
    if (missing.length) Promise.all(missing.map(async n => {
      const p = { color: await load(n, 'color', want[n]), relief: await load(n, 'relief', want[n]) }, late = asked[n] !== want[n], old = late ? p : parts[n];
      if (old) for (const k in old) gl.deleteTexture(old[k].t); if (!late) parts[n] = p;
    })).then(() => redraw(), redraw);
    return Object.keys(want).every(n => parts[n]);
  }

  /** layers: {part | ball, at: [x, y], size: [w, h], stretch, angle, lift}; view: half width and height shown. True when drawn. */
  return function draw(layers, light, view) {
    if (!ready(layers, canvas.width / 2 / view[0])) return false;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2fv(U.view, view); for (const k of ['lamp', 'key', 'sky', 'ground']) gl.uniform3fv(U[k], light[k]);
    const z = Math.max(0.36, light.lamp[2]), sx = -light.lamp[0] / z, sy = -light.lamp[1] / z;
    for (const l of layers) {
      const a = (l.angle ?? 0) * Math.PI / 180, p = parts[l.part];
      gl.uniform2f(U.turn, Math.cos(a), Math.sin(a)); gl.uniform4f(U.box, ...(l.at ?? [0, 0]), l.size[0] * (l.stretch?.[0] ?? 1), l.size[1] * (l.stretch?.[1] ?? 1)); gl.uniform1f(U.phase, (l.phase ?? 0) * Math.PI / 180);
      if (p) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.relief.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.color.t); }
      if (l.lift) {
        gl.uniform2f(U.shift, sx * l.lift, sy * l.lift); gl.uniform1i(U.mode, p ? 1 : 3); gl.uniform1f(U.dark, light.shadow);
        const b = l.lift * 0.22; gl.uniform2f(U.soft, b / l.size[0], b / l.size[1]); gl.uniform1f(U.pad, 1.4);
        if (p) gl.uniform1f(U.lod, Math.max(0, Math.log2(b * 0.45 * p.color.w / l.size[0])));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.uniform2f(U.shift, 0, 0); gl.uniform1f(U.pad, 1); gl.uniform1i(U.mode, p ? 0 : 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    return true;
  };
}
