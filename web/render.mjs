// === CONTEXT ===
// Purpose:     Draws a stack of flat relief parts with light, gloss and soft shadows (WebGL2).
// Decisions:   One textured quad per part, so the same shader maps one to one to a ShaderEffect item in Plasma.
//              A shadow is the part's own transparency, read from a blurred mip level and shifted away from the
//              light by the part's height. No shadow maps, no second set of pictures.
//              Gold is lit by reflection of a simple painted surrounding; without one flat gold looks brown.
// Constraints: WebGL2. Pictures must come from the same origin.
// Invariants:  Parts are drawn from bottom to top; each shadow darkens everything drawn before it.
//              Relief pictures hold directions, not colours: never let the browser colour-convert them.
// Related:     art/relief.js writes the pictures; web/clock.mjs supplies parts, angles and light.
// === END CONTEXT ===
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
uniform sampler2D color, relief; uniform vec2 turn; uniform int mode; uniform float lod, dark, phase; uniform vec2 soft;
uniform vec3 L, key, sky, ground;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 around(vec3 r) {                                                      // what gold sees
  vec3 c = mix(ground * .3, sky * 1.7, smoothstep(-.35, .6, r.y));
  c *= .42 + .9 * smoothstep(.99, .35, r.z);                                // the dark figure in front
  return c + key * .6 * pow(max(dot(r, L), 0.), 5.);
}
vec3 shade(vec3 a, vec3 n, float gold) {
  vec3 r = vec3(2. * n.z * n.xy, 2. * n.z * n.z - 1.);
  float d = max(dot(n, L), 0.);
  vec3 paint = a * (mix(ground, sky, n.y * .5 + .5) * .75 + key * d) + key * .035 * pow(max(dot(r, L), 0.), 14.);
  vec3 metal = a * 1.5 * around(r) + a * key * d * .3 + mix(a, vec3(1.), .4) * key * 1.5 * pow(max(dot(r, L), 0.), 40.);
  return mix(paint, metal, gold);
}
float veil(vec2 p) { vec2 d = step(vec2(0.), p) * step(p, vec2(1.)); return d.x * d.y * textureLod(color, p, lod).a; }
vec3 tone(vec3 c) { c = c * (1. + c * .12) / (1. + c * .62); return pow(c, vec3(1. / 2.2)); }
void main() {
  if (mode == 1) {                                                         // soft shadow: ring of samples, each a little blurred
    float s = veil(uv); for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, r = sqrt((float(i) + 1.) / 12.); s += veil(uv + soft * r * vec2(cos(a), sin(a))); }
    o = vec4(0., 0., 0., dark * s / 13.); return;
  }
  if (mode == 3) { o = vec4(0., 0., 0., dark * smoothstep(1.3, .6, length(q))); return; }
  if (mode == 2) {                                                         // Moon: a ball, half silver, half black
    float d = length(q) * 1.03, a = clamp((1. - d) / fwidth(d) + .5, 0., 1.); if (a <= 0.) discard;
    vec3 n = vec3(q.x, -q.y, 0.) * 1.03; n.z = sqrt(max(0., 1. - dot(n, n)));
    float s = smoothstep(-.03, .03, n.x * sin(phase) - n.z * cos(phase));
    vec3 m = vec3(turn.x * n.x + turn.y * n.y, -turn.y * n.x + turn.x * n.y, n.z);
    vec3 c = mix(shade(vec3(.022, .024, .03), m, 0.) + key * .5 * pow(max(dot(reflect(vec3(0., 0., -1.), m), L), 0.), 30.), shade(vec3(.62, .64, .66), m, .8), s);
    o = vec4(tone(c), 1.) * a; return;
  }
  vec4 c = texture(color, uv); if (c.a < .004) discard;
  vec3 e = texture(relief, uv).rgb; vec2 t = e.xy * 2. - 1.;
  vec3 n = normalize(vec3(turn.x * t.x + turn.y * t.y, -turn.y * t.x + turn.x * t.y, sqrt(max(.02, 1. - dot(t, t)))));
  o = vec4(tone(shade(lin(c.rgb / c.a), n, smoothstep(.15, .85, e.z))), 1.) * c.a;
}`;

export async function renderer(canvas, base, names) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('WebGL2 is not available');
  const prog = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(prog, h); }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray());
  const U = Object.fromEntries(['box', 'turn', 'shift', 'view', 'color', 'relief', 'mode', 'lod', 'soft', 'pad', 'dark', 'phase', 'L', 'key', 'sky', 'ground'].map(n => [n, gl.getUniformLocation(prog, n)]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(U.relief, 1);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const load = async (name, kind) => {
    const blob = await (await fetch(`${base}${name}-${kind}.webp`)).blob();
    const img = await createImageBitmap(blob, { premultiplyAlpha: kind === 'color' ? 'premultiply' : 'none', colorSpaceConversion: 'none' });
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return { t, w: img.width };
  };
  const parts = Object.fromEntries(await Promise.all(names.map(async n => [n, { color: await load(n, 'color'), relief: await load(n, 'relief') }])));

  /** layers: {part | ball, at: [x, y], size: [w, h], angle, lift}; view: half width and height shown. */
  return function draw(layers, light, view) {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2fv(U.view, view); for (const k of ['L', 'key', 'sky', 'ground']) gl.uniform3fv(U[k], light[k]);
    const z = Math.max(0.36, light.L[2]), sx = -light.L[0] / z, sy = -light.L[1] / z;
    for (const l of layers) {
      const a = (l.angle ?? 0) * Math.PI / 180, p = parts[l.part];
      gl.uniform2f(U.turn, Math.cos(a), Math.sin(a)); gl.uniform4f(U.box, ...(l.at ?? [0, 0]), ...l.size); gl.uniform1f(U.phase, (l.phase ?? 0) * Math.PI / 180);
      if (p) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.relief.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.color.t); }
      if (l.lift) {
        gl.uniform2f(U.shift, sx * l.lift, sy * l.lift); gl.uniform1i(U.mode, p ? 1 : 3); gl.uniform1f(U.dark, light.shadow);
        const b = l.lift * 0.22; gl.uniform2f(U.soft, b / l.size[0], b / l.size[1]); gl.uniform1f(U.pad, 1.4);
        if (p) gl.uniform1f(U.lod, Math.max(0, Math.log2(b * 0.45 * p.color.w / l.size[0])));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.uniform2f(U.shift, 0, 0); gl.uniform1f(U.pad, 1); gl.uniform1i(U.mode, p ? 0 : 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
}
