// === CONTEXT ===
// Purpose:     The lighting of the clocks as GLSL text: relief parts, soft shadows, the Moon ball.
// Decisions:   One source for both renderers, so that web and Plasma cannot drift apart. Text in a module instead of
//              a .glsl file, because the web page can then import it without a loader.
//              Gold is lit by reflection of a simple painted surrounding; without one flat gold looks brown.
// Constraints: Only what GLSL ES 300 and GLSL 440 (Qt, through qsb) have in common. The host declares the uniforms:
//              vec3 lamp (direction to the light), key, sky, ground; vec2 turn (cos, sin of the part's angle), soft;
//              float lod, dark, phase; sampler2D skin (colour), relief. No capital letters: QML forbids them.
// Related:     web/render.mjs, build/shaders.mjs (Plasma); art/relief.js writes the pictures.
// === END CONTEXT ===
export const LIGHT = `
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 around(vec3 r) {                                                      // what gold sees
  vec3 c = mix(ground * .3, sky * 1.7, smoothstep(-.35, .6, r.y));
  c *= .42 + .9 * smoothstep(.99, .35, r.z);                               // the dark figure in front
  return c + key * .6 * pow(max(dot(r, lamp), 0.), 5.);
}
vec3 shade(vec3 a, vec3 n, float gold) {
  vec3 r = vec3(2. * n.z * n.xy, 2. * n.z * n.z - 1.);
  float d = max(dot(n, lamp), 0.);
  vec3 paint = a * (mix(ground, sky, n.y * .5 + .5) * .75 + key * d) + key * .035 * pow(max(dot(r, lamp), 0.), 14.);
  vec3 metal = a * 1.5 * around(r) + a * key * d * .3 + mix(a, vec3(1.), .4) * key * 1.5 * pow(max(dot(r, lamp), 0.), 40.);
  return mix(paint, metal, gold);
}
vec3 tone(vec3 c) { c = c * (1. + c * .12) / (1. + c * .62); return pow(c, vec3(1. / 2.2)); }
`;

export const PART = `
vec4 part(vec2 uv) {
  vec4 c = texture(skin, uv); if (c.a < .004) return vec4(0.);
  vec3 e = texture(relief, uv).rgb; vec2 t = e.xy * 2. - 1.;
  vec3 n = normalize(vec3(turn.x * t.x + turn.y * t.y, -turn.y * t.x + turn.x * t.y, sqrt(max(.02, 1. - dot(t, t)))));
  return vec4(tone(shade(lin(c.rgb / c.a), n, smoothstep(.15, .85, e.z))), 1.) * c.a;
}
`;

export const SHADOW = `
float veil(vec2 p) { vec2 d = step(vec2(0.), p) * step(p, vec2(1.)); return d.x * d.y * textureLod(skin, p, lod).a; }
vec4 shadow(vec2 uv) {                                                     // a ring of samples, each a little blurred
  float s = veil(uv);
  for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, r = sqrt((float(i) + 1.) / 12.); s += veil(uv + soft * r * vec2(cos(a), sin(a))); }
  return vec4(0., 0., 0., dark * s / 13.);
}
`;

/** q runs from -1 to 1 across the ball, y down. Half silver, half black; the edge shows the phase. */
export const BALL = `
vec4 ballShadow(vec2 q) { return vec4(0., 0., 0., dark * smoothstep(1.3, .6, length(q))); }
vec4 ball(vec2 q) {
  float d = length(q) * 1.03, a = clamp((1. - d) / fwidth(d) + .5, 0., 1.); if (a <= 0.) return vec4(0.);
  vec3 n = vec3(q.x, -q.y, 0.) * 1.03; n.z = sqrt(max(0., 1. - dot(n, n)));
  float s = smoothstep(-.03, .03, n.x * sin(phase) - n.z * cos(phase));
  vec3 m = vec3(turn.x * n.x + turn.y * n.y, -turn.y * n.x + turn.x * n.y, n.z);
  vec3 black = shade(vec3(.022, .024, .03), m, 0.) + key * .5 * pow(max(dot(reflect(vec3(0., 0., -1.), m), lamp), 0.), 30.);
  return vec4(tone(mix(black, shade(vec3(.62, .64, .66), m, .8), s)), 1.) * a;
}
`;
