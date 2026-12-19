// Rasterises a garment once per light sample, each with its own shadow map, and averages the result.
// That gives true soft shadows and ambient occlusion from a full studio lighting setup.
import { assemble, parse } from "./mesh.js";

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 r; layout(location=3) in vec4 i; layout(location=4) in float m;
uniform mat4 uVP; uniform vec2 uRot, uJit;
out vec3 vP, vN, vR; out vec4 vI; flat out float vM;
invariant gl_Position;
vec3 R(vec3 v) { return vec3(v.x * uRot.x - v.z * uRot.y, v.y, v.x * uRot.y + v.z * uRot.x); }
void main() { vP = R(p); vN = R(n); vR = r; vI = i; vM = m; gl_Position = uVP * vec4(vP, 1); gl_Position.xy += uJit * gl_Position.w; }`;
const DEPTH = `#version 300 es
precision mediump float; void main() {}`;
const QUAD = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0, 1); }`;
// Exposure, a gentle film curve, sRGB, straight alpha
const POST = `#version 300 es
precision highp float; uniform highp sampler2D uT; uniform float uN, uExp; out vec4 o;
void main() {
  vec4 c = texelFetch(uT, ivec2(gl_FragCoord.xy), 0);
  float a = c.a / uN;
  vec3 x = a > 0. ? c.rgb / a * uExp : vec3(0);
  x = x * (1. + x / 5.) / (1. + x * .42);
  x = mix(12.92 * x, 1.055 * pow(max(x, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, x));
  o = vec4(clamp(x, 0., 1.), a);
}`;

const cv = document.createElement("canvas");
const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance", antialias: false });
gl.getExtension("EXT_color_buffer_float");
gl.getExtension("EXT_float_blend");
const info = gl.getExtension("WEBGL_debug_renderer_info");
window.gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "?";

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error((window.err = gl.getShaderInfoLog(s)));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error((window.err = gl.getProgramInfoLog(p)));
  const cache = {};
  return { p, u: (n) => (cache[n] ??= gl.getUniformLocation(p, n)) };
}
const main = program(VS, await (await fetch("fabric.glsl")).text()), depth = program(VS, DEPTH), post = program(QUAD, POST);

const SM = 1536, shadowTex = gl.createTexture(), shadowFbo = gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D, shadowTex);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
gl.drawBuffers([gl.NONE]);

let acc, accT, accD, aw = 0, ah = 0;
function target(w, h) {
  if (w === aw && h === ah) return;
  if (acc) {
    gl.deleteFramebuffer(acc);
    gl.deleteTexture(accT);
    gl.deleteRenderbuffer(accD);
  }
  aw = cv.width = w;
  ah = cv.height = h;
  acc = gl.createFramebuffer();
  accT = gl.createTexture();
  accD = gl.createRenderbuffer();
  gl.bindTexture(gl.TEXTURE_2D, accT);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindRenderbuffer(gl.RENDERBUFFER, accD);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, acc);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, accT, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, accD);
}

const meshes = {};
export async function garment(name, opt) {
  if (meshes[name]) return meshes[name];
  const r = await fetch(`cache/${name}.bin`);
  if (!r.ok) throw new Error(`No garment "${name}". Run garment.mjs first.`);
  const { V, T } = assemble(parse(await r.arrayBuffer()), opt), va = gl.createVertexArray();
  gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, T, gl.STATIC_DRAW);
  [[3, 0], [3, 12], [3, 24], [4, 36], [1, 52]].forEach(([c, o], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, c, gl.FLOAT, false, 56, o);
  });
  return (meshes[name] = { va, count: T.length });
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}
function look(e, t) {
  const z = unit(e.map((v, i) => v - t[i])), x = unit(cross(Math.abs(z[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0], z)), y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
}
const persp = (half, dist, asp, n, f) => [dist / half / asp, 0, 0, 0, 0, dist / half, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
const ortho = (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1];
const halton = (i, b) => {
  let f = 1, r = 0;
  while (i) {
    f /= b;
    r += f * (i % b);
    i = Math.floor(i / b);
  }
  return r;
};

/** Studio: softboxes with a centre, half size, power and share of the samples; plus the room and floor. */
const LIGHTS = [
  { c: [-3.4, 3.2, 3.6], w: 1.5, h: 1.6, e: 3.5, n: 0.34 }, // key, upper left
  { c: [4.2, 1.0, 2.6], w: 1.3, h: 2.0, e: 0.62, n: 0.12 }, // fill
  { c: [3.6, 2.2, -3.2], w: 0.7, h: 2.2, e: 2.1, n: 0.14 }, // rim right
  { c: [-3.8, 1.8, -3.0], w: 0.7, h: 2.2, e: 1.5, n: 0.12 }, // rim left
  { dome: true, e: 0.75, n: 0.22 },
  { floor: true, e: 0.35, n: 0.06 },
];
function samples(N) {
  const out = [];
  for (const L of LIGHTS) {
    const n = Math.max(2, Math.round(N * L.n));
    for (let i = 0; i < n; i++) {
      const a = halton(i + 1, 2), b = halton(i + 1, 3);
      let d;
      if (L.c) {
        const z = unit(L.c), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
        d = unit(L.c.map((v, k) => v + x[k] * (a * 2 - 1) * L.w + y[k] * (b * 2 - 1) * L.h));
      } else {
        const q = a * Math.PI * 2, y = L.dome ? 0.08 + b * 0.9 : -0.35 - b * 0.6, r = Math.sqrt(1 - y * y);
        d = [Math.cos(q) * r, y, Math.sin(q) * r];
      }
      out.push({ d, e: (L.e / n) * Math.PI });
    }
  }
  return out;
}

let S = null;
export const setLook = (s) => void (S = s);
const tick = () => new Promise((r) => {
  const c = new MessageChannel();
  c.port1.onmessage = r;
  c.port2.postMessage(0);
});

/** cam: at = point looked at, half = half the visible height there, dist = distance, up = camera height above it */
export async function frame(w, h, angle, cam, N = 64) {
  target(w, h);
  const m = S.mesh, ls = samples(N), rot = [Math.cos(angle), Math.sin(angle)];
  const eye = [cam.at[0], cam.at[1] + cam.up, cam.at[2] + cam.dist];
  const vp = mul(persp(cam.half, cam.dist, w / h, cam.dist - 2, cam.dist + 2.5), look(eye, cam.at));
  const draw = () => gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
  gl.bindVertexArray(m.va);
  gl.enable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, acc);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  for (let i = 0; i < ls.length; i++) {
    const { d, e } = ls[i], q = ((i * 7) % ls.length) + 1;
    const lm = mul(ortho(1.75, 0.1, 8), look([d[0] * 4, 0.25 + d[1] * 4, d[2] * 4], [0, 0.25, 0]));
    const jit = [((halton(q, 2) - 0.5) * 2.4) / w, ((halton(q, 3) - 0.5) * 2.4) / h];
    // 1. Shadow map for this light
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
    gl.viewport(0, 0, SM, SM);
    gl.depthMask(true);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(depth.p);
    gl.uniformMatrix4fv(depth.u("uVP"), false, lm);
    gl.uniform2fv(depth.u("uRot"), rot);
    gl.uniform2f(depth.u("uJit"), 0, 0);
    draw();
    // 2. Depth as the camera sees it
    gl.bindFramebuffer(gl.FRAMEBUFFER, acc);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.colorMask(false, false, false, false);
    gl.uniformMatrix4fv(depth.u("uVP"), false, vp);
    gl.uniform2fv(depth.u("uJit"), jit);
    draw();
    // 3. Add this light's contribution
    gl.colorMask(true, true, true, true);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const u = main.u;
    gl.useProgram(main.p);
    gl.uniformMatrix4fv(u("uVP"), false, vp);
    gl.uniformMatrix4fv(u("uLM"), false, lm);
    gl.uniform2fv(u("uRot"), rot);
    gl.uniform2fv(u("uJit"), jit);
    gl.uniform3fv(u("uEye"), eye);
    gl.uniform3fv(u("uL"), d);
    gl.uniform3f(u("uE"), e, e, e);
    for (const k of ["uAlb", "uPanel", "uCord", "uInk"]) gl.uniform3fv(u(k), S[k]);
    for (const k of ["uHem", "uZip", "uPocket", "uHeather", "uPrint", "uFuzz", "uBounce"]) gl.uniform1f(u(k), S[k]);
    gl.uniform1i(u("uSh"), 0);
    gl.uniform1i(u("uFront"), 1);
    gl.uniform1i(u("uBack"), 2);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    draw();
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.depthMask(true);
    if (i % 12 === 11) {
      gl.flush();
      await tick();
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(post.p);
  gl.bindTexture(gl.TEXTURE_2D, accT);
  gl.uniform1i(post.u("uT"), 0);
  gl.uniform1f(post.u("uN"), ls.length);
  gl.uniform1f(post.u("uExp"), S.exp);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindTexture(gl.TEXTURE_2D, null);
  const e = gl.getError();
  if (e) window.err = `gl error ${e}`;
  return cv;
}

const prints = {};
/** Uploads print artwork, drawn on a 1024-unit square, to a texture unit. */
export function print(slot, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = 2048;
  const g = c.getContext("2d");
  g.scale(2, 2);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#fff";
  if (draw) draw(g);
  if (prints[slot]) gl.deleteTexture(prints[slot]);
  prints[slot] = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + slot);
  gl.bindTexture(gl.TEXTURE_2D, prints[slot]);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
}
