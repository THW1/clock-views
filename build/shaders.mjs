// === CONTEXT ===
// Purpose:     Compiles shader/light.mjs for Plasma: one .qsb file for each kind of drawing.
// Decisions:   The compiled files are committed, so that installing needs no shader compiler.
// Constraints: Needs qsb (Fedora: qt6-qtshadertools-devel) or pyside6-qsb; set QSB to its path if it is not found.
// Invariants:  Names in the block must equal the properties of the ShaderEffects in plasma/qml/ClockView.qml.
//              Run again after every change of shader/light.mjs.
// Usage:       node build/shaders.mjs
// === END CONTEXT ===
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { LIGHT, PART, SHADOW, BALL } from '../shader/light.mjs';

const root = new URL('../', import.meta.url).pathname, dir = mkdtempSync(tmpdir() + '/clock-');
const qsb = process.env.QSB ?? execFileSync('sh', ['-c', 'command -v qsb || command -v qsb-qt6 || command -v pyside6-qsb']).toString().trim();
const head = names => `#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
  mat4 qt_Matrix; float qt_Opacity; ${names}
};
`;
const lit = 'vec2 turn; vec3 lamp; vec3 key; vec3 sky; vec3 ground;';
const skin = 'layout(binding = 1) uniform sampler2D skin;\n', relief = 'layout(binding = 2) uniform sampler2D relief;\n';
const main = e => `void main() { fragColor = ${e} * qt_Opacity; }\n`;
const [ball, ballShadow] = BALL.split(/(?=vec4 ballShadow)|(?=vec4 ball\()/).filter(t => t.trim()).sort();     // each alone: Qt warns about unused names
for (const [name, text] of Object.entries({                                  // shadows are drawn 1.4 times as large as the part
  part: head(lit) + skin + relief + LIGHT + PART + main('part(qt_TexCoord0)'),
  shadow: head('float lod; float dark; vec2 soft;') + skin + SHADOW + main('shadow((qt_TexCoord0 - 0.5) * 1.4 + 0.5)'),
  ball: head('float phase; ' + lit) + LIGHT + ball + main('ball(qt_TexCoord0 * 2. - 1.)'),
  ballShadow: head('float dark;') + ballShadow + main('ballShadow((qt_TexCoord0 * 2. - 1.) * 1.4)'),
})) {
  writeFileSync(`${dir}/${name}.frag`, text);
  execFileSync(qsb, ['--glsl', '300 es,330', '-o', `${root}plasma/shaders/${name}.frag.qsb`, `${dir}/${name}.frag`], { stdio: 'inherit' });
}
