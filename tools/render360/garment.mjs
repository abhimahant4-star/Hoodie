// Builds a hoodie mesh and drapes it over an invisible body with a cloth simulation (XPBD).
// Usage: node tools/render360/garment.mjs [variant ...]   ->  cache/<variant>.bin
import { Worker, isMainThread, workerData } from "node:worker_threads";
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
export const VARIANTS = {
  regular: { seed: 1, fit: 1, hem: -1.14 },
  regularB: { seed: 5, fit: 1, hem: -1.14 },
  zip: { seed: 9, fit: 1, hem: -1.14, zip: 1 },
  over: { seed: 13, fit: 1.1, hem: -1.18 },
  overZip: { seed: 17, fit: 1.08, hem: -1.16, zip: 1 },
  crop: { seed: 21, fit: 1.07, hem: -0.8 },
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);

function shapes(V) {
  const F = V.fit, H = V.hem;
  // Arm centre line: shoulder, elbow, wrist
  const A = [0.385 * F, 0.5, -0.01], B = [0.69 * F + 0.02, -0.12, -0.05], C = [0.79 * F + 0.03, -1.02, 0.13];
  const arm = (t) => [0, 1, 2].map((i) => mix(mix(A[i], B[i], t), mix(B[i], C[i], t), t));
  const N = 14, pts = Array.from({ length: N + 1 }, (_, i) => arm(i / N));
  const limb = (x, y, z) => {
    let bd = 1e9, bt = 0;
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const h = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
      const d = Math.hypot(x - a[0] - dx * h, y - a[1] - dy * h, z - a[2] - dz * h);
      if (d < bd) { bd = d; bt = (i + h) / N; }
    }
    return [bd, bt];
  };
  const trunk = (x, y, z, w, d, top, slope, round) => {
    const r = Math.pow(Math.pow(Math.abs(x) / w, 2.35) + Math.pow(Math.abs(z) / d, 2.35), 1 / 2.35);
    const s = (r - 1) * Math.min(w, d);
    const ax = Math.sqrt(x * x + 0.004);
    return smax(s, (y - (top - slope * ax - 0.3 * ax * ax) + 0.3 * z * z) * 0.92, round);
  };
  const ell = (x, y, z, a, b, c) => {
    const k = Math.hypot(x / a, y / b, z / c), g = Math.hypot(x / a / a, y / b / b, z / c / c);
    return g < 1e-6 ? -Math.min(a, b, c) : (k * (k - 1)) / g;
  };
  const tEnd = arm(1), tp = arm(0.97), dl = Math.hypot(tEnd[0] - tp[0], tEnd[1] - tp[1], tEnd[2] - tp[2]);
  const ed = [0, 1, 2].map((i) => (tEnd[i] - tp[i]) / dl);

  const torso = (x, y, z) => {
    const w = mix(0.5, 0.525, ss(-0.9, 0.3, y)) * F, rib = 1 - ss(H + 0.14, H + 0.2, y);
    const d = mix(0.3, 0.315, ss(-0.9, 0.2, y)) * mix(1, F, 0.6) * (1 - 0.3 * ss(0.35, 0.85, y));
    return smax(trunk(x, y, z, w - rib * 0.025, d - rib * 0.02, 0.83, 0.36, 0.15), H - y, 0.01);
  };
  const sleeve = (x, y, z) => {
    const [d, t] = limb(Math.abs(x), y, z);
    let r = mix(0.178 * mix(1, F, 0.7), 0.128, ss(0, 0.85, t));
    r = mix(r, 0.088, ss(0.872, 0.9, t));
    const e = (Math.abs(x) - tEnd[0]) * ed[0] + (y - tEnd[1]) * ed[1] + (z - tEnd[2]) * ed[2];
    return [smax(d - r, e, 0.008), t];
  };
  const hood = (x, y, z) => {
    const yy = y - 1.07;
    const zz = z + 0.07 + 0.09 * ss(0, 0.45, yy) - 0.05 * ss(0, 0.5, -yy);
    const crown = ell(x, yy, zz, 0.335, 0.405, 0.385);
    const collar = ell(x, y - 0.83, z + 0.02, 0.335, 0.2, 0.275);
    return smin(crown, collar, 0.2);
  };
  // Face opening, as a 2D teardrop seen from the front. Negative inside.
  const face = (x, y, z) => {
    if (z < -0.02) return 1;
    const q = y - 1.09, w = Math.max(0.235 * (1 - 0.95 * ss(0.08, -0.33, q)), 0.012);
    return (Math.hypot(x / w, q / 0.315) - 1) * Math.min(w, 0.2);
  };
  const body = (x, y, z) => {
    const ax = Math.abs(x);
    const t = trunk(x, y, z, mix(0.475, 0.445, ss(-0.9, 0.2, y)) * mix(1, F, 0.55), mix(0.265, 0.255, ss(-0.9, 0, y)) * (1 - 0.3 * ss(0.4, 0.85, y)), 0.775, 0.37, 0.14);
    const [d, at] = limb(ax, y, z);
    const a = d - mix(0.125, 0.062, ss(0.05, 0.9, at));
    const neck = Math.hypot(x, z + 0.02) - 0.15 + Math.max(0, y - 1.1) * 2;
    const head = ell(x, y - 1.08, z + 0.08, 0.265, 0.325, 0.29);
    return smin(smin(t, a, 0.1), smin(Math.max(neck, 0.5 - y), head, 0.1), 0.08);
  };
  return { torso, sleeve, hood, face, body, arm, outer: (x, y, z) => smin(smin(torso(x, y, z), sleeve(x, y, z)[0], 0.05), hood(x, y, z), 0.06) };
}

// Naive surface nets. Gives evenly sized quads, which suits cloth.
function surfaceNets(f, lo, hi, h) {
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / h) + 1), [nx, ny, nz] = n;
  const g = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[id(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const vid = new Int32Array(g.length).fill(-1), P = [], T = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0;
    const v = (a, b, d) => g[id(i + a, j + b, k + d)];
    const edge = (a, b, d, a2, b2, d2) => { const p = v(a, b, d), q = v(a2, b2, d2); if (p < 0 === q < 0) return; const t = p / (p - q); sx += mix(a, a2, t); sy += mix(b, b2, t); sz += mix(d, d2, t); c++; };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { edge(0, a, b, 1, a, b); edge(a, 0, b, a, 1, b); edge(a, b, 0, a, b, 1); }
    if (!c) continue;
    vid[id(i, j, k)] = P.length / 3;
    P.push(lo[0] + (i + sx / c) * h, lo[1] + (j + sy / c) * h, lo[2] + (k + sz / c) * h);
  }
  const quad = (a, b, c, d, flip) => { if (flip) T.push(a, c, b, a, d, c); else T.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = g[id(i, j, k)] < 0;
    if (s !== g[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !s);
    if (s !== g[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !s);
    if (s !== g[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !s);
  }
  return { P: new Float32Array(P), T: new Uint32Array(T) };
}

function compact(P, T, keep) {
  const map = new Int32Array(P.length / 3).fill(-1), np = [], nt = [];
  for (let i = 0; i < T.length; i += 3) {
    if (!keep(T[i], T[i + 1], T[i + 2])) continue;
    for (let e = 0; e < 3; e++) { const v = T[i + e]; if (map[v] < 0) { map[v] = np.length / 3; np.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } nt.push(map[v]); }
  }
  return { P: new Float32Array(np), T: new Uint32Array(nt) };
}

/** Edge list with the two opposite vertices (-1 on a boundary). */
function edges(T, n) {
  const m = new Map(), E = [];
  for (let i = 0; i < T.length; i += 3) for (let e = 0; e < 3; e++) {
    const a = T[i + e], b = T[i + ((e + 1) % 3)], o = T[i + ((e + 2) % 3)], k = a < b ? a * n + b : b * n + a;
    const at = m.get(k);
    if (at === undefined) { m.set(k, E.length); E.push([a, b, o, -1]); } else E[at][3] = o;
  }
  return E;
}

function relax(P, E, fixed, f, rounds) {
  const n = P.length / 3, S = new Float32Array(P.length), c = new Float32Array(n);
  for (let r = 0; r < rounds; r++) {
    S.fill(0); c.fill(0);
    for (const [a, b] of E) { for (let k = 0; k < 3; k++) { S[a * 3 + k] += P[b * 3 + k]; S[b * 3 + k] += P[a * 3 + k]; } c[a]++; c[b]++; }
    for (let i = 0; i < n; i++) {
      if (fixed[i]) continue;
      const p = [0, 1, 2].map((k) => mix(P[i * 3 + k], S[i * 3 + k] / c[i], 0.5));
      if (f) { const e = 0.003, d = f(...p), g = [f(p[0] + e, p[1], p[2]) - d, f(p[0], p[1] + e, p[2]) - d, f(p[0], p[1], p[2] + e) - d], l = Math.hypot(...g) || 1; for (let k = 0; k < 3; k++) p[k] -= (g[k] / l) * d * 0.9; }
      for (let k = 0; k < 3; k++) P[i * 3 + k] = p[k];
    }
  }
}

function build(name) {
  const V = VARIANTS[name], S = shapes(V), t0 = Date.now();
  const hemCut = V.hem + 0.012;
  let m = surfaceNets(S.outer, [-1.2, -1.28, -0.6], [1.2, 1.62, 0.6], 0.0165);
  const at = (P, i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
  const tip = S.arm(1), tipA = S.arm(0.97), axis = tip.map((v, i) => v - tipA[i]), al = Math.hypot(...axis);
  const endD = (p) => ((Math.abs(p[0]) - tip[0]) * axis[0] + (p[1] - tip[1]) * axis[1] + (p[2] - tip[2]) * axis[2]) / al;
  const nearCuff = (p) => Math.abs(p[0]) > 0.6 && p[1] < -0.6 && S.sleeve(...p)[1] > 0.9;
  const open = (p) => (nearCuff(p) ? endD(p) > -0.012 : p[1] < hemCut && S.torso(...p) < S.sleeve(...p)[0]) || (p[1] > 0.7 && S.face(...p) < 0);
  m = compact(m.P, m.T, (a, b, c) => !(open(at(m.P, a)) || open(at(m.P, b)) || open(at(m.P, c))));
  let P = m.P;
  const T = m.T, n = P.length / 3;
  let E = edges(T, n);
  const rim = new Uint8Array(n);
  for (const e of E) if (e[3] < 0) rim[e[0]] = rim[e[1]] = 1;
  // Tidy the stair-stepped rims into smooth curves, then even out the surface
  const R = E.filter((e) => e[3] < 0);
  const inner = new Uint8Array(n).map((_, i) => (rim[i] ? 0 : 1));
  relax(P, R, inner, null, 14);
  relax(P, E, rim, S.outer, 8);

  // Rest pose and pattern: where the garment has more cloth than the shape beneath it needs
  const rest = P.slice(), info = new Float32Array(n * 4), pin = new Float32Array(n).fill(1);
  const kind = new Uint8Array(n), tt = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = at(P, i), dT = S.torso(...p), [dS, t] = S.sleeve(...p), dH = S.hood(...p), c = S.arm(t);
    const ang = Math.atan2(p[2] - c[2], Math.abs(p[0]) - c[0]);
    info.set([dT - dS, Math.min(dT, dS) - dH, t, ang], i * 4);
    kind[i] = dH < dT && dH < dS ? 2 : dS < dT ? 1 : 0; tt[i] = t;
    if (rim[i] && p[1] < 0.5) pin[i] = 0;
    else if ((kind[i] === 1 && t > 0.89) || (kind[i] === 0 && p[1] < V.hem + 0.15)) pin[i] = 0.08;
  }
  // XPBD constraints: stretch along edges, bending across them
  const stretch = (i, dx, dy, dz) => {
    const y = rest[i * 3 + 1], L = Math.hypot(dx, dy, dz) || 1;
    if (kind[i] === 1) {
      const a = S.arm(clamp(tt[i] - 0.02, 0, 1)), b = S.arm(clamp(tt[i] + 0.02, 0, 1)), q = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...q);
      const sx = Math.sign(rest[i * 3]) || 1, along = Math.abs((dx * sx * q[0] + dy * q[1] + dz * q[2]) / l / L), t = tt[i];
      const rib = ss(0.885, 0.9, t), sa = mix(1.035 + 0.12 * ss(0.3, 0.7, t), 1, rib), sc = mix(1.015 + 0.05 * ss(0.6, 0.85, t), 0.97, rib);
      return Math.sqrt((along * sa) ** 2 + (1 - along * along) * sc * sc);
    }
    if (kind[i] === 0) {
      const v = Math.abs(dy) / L, rib = 1 - ss(V.hem + 0.14, V.hem + 0.165, y);
      const sa = mix(1.015 + 0.052 * (1 - ss(V.hem + 0.2, V.hem + 0.8, y)), 1, rib), sc = mix(1.035, 0.97, rib);
      return Math.sqrt((v * sa) ** 2 + (1 - v * v) * sc * sc);
    }
    return 1.035;
  };
  const ca = [], cb = [], cl = [], cs = [];
  const add = (a, b, w, k) => { const dx = rest[a * 3] - rest[b * 3], dy = rest[a * 3 + 1] - rest[b * 3 + 1], dz = rest[a * 3 + 2] - rest[b * 3 + 2]; ca.push(a); cb.push(b); cl.push(Math.hypot(dx, dy, dz) * w(dx, dy, dz)); cs.push(k); };
  for (const [a, b, o, q] of E) {
    const w = (x, y, z) => (stretch(a, x, y, z) + stretch(b, x, y, z)) / 2;
    add(a, b, w, 0.9);
    if (q >= 0) {
      const stiff = (kind[a] === 1 && tt[a] > 0.885) || (kind[a] === 0 && rest[a * 3 + 1] < V.hem + 0.15) ? 0.5 : kind[a] === 2 ? 0.16 : 0.1;
      add(o, q, w, stiff);
    }
  }
  // Longer-range bending ties keep the fleece from creasing like paper
  const nb = Array.from({ length: n }, () => []);
  for (const [a, b] of E) { nb[a].push(b); nb[b].push(a); }
  for (let i = 0; i < n; i++) {
    const p = at(rest, i), seen = new Set([i]); let ring = [i];
    for (let r = 0; r < 4; r++) { const nx = []; for (const v of ring) for (const u of nb[v]) if (!seen.has(u)) { seen.add(u); nx.push(u); } ring = nx; }
    for (let s = 0; s < 2 && ring.length; s++) { const u = ring[Math.floor((s * 0.5 + ((i * 0.618) % 0.5)) * ring.length)]; if (u > i) add(i, u, (x, y, z) => stretch(i, x, y, z), 0.035); void p; }
  }
  const M = ca.length, CA = new Uint32Array(M), CB = new Uint32Array(M), CL = new Float32Array(M), CS = new Float32Array(M);
  let rs = V.seed * 7919 + 1; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  const order = Uint32Array.from({ length: M }, (_, i) => i);
  for (let i = M - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), x = order[i]; order[i] = order[j]; order[j] = x; }
  order.forEach((o, i) => { CA[i] = ca[o]; CB[i] = cb[o]; CL[i] = cl[o]; CS[i] = cs[o]; });

  // Body distance field, sampled on a grid for speed
  const bh = 0.025, bl = [-1.25, -1.35, -0.65], bn = [101, 126, 53], bg = new Float32Array(bn[0] * bn[1] * bn[2]);
  for (let k = 0; k < bn[2]; k++) for (let j = 0; j < bn[1]; j++) for (let i = 0; i < bn[0]; i++) bg[i + bn[0] * (j + bn[1] * k)] = S.body(bl[0] + i * bh, bl[1] + j * bh, bl[2] + k * bh);
  const G = new Float64Array(4);
  const bodyAt = (x, y, z) => {
    const fx = clamp((x - bl[0]) / bh, 0, bn[0] - 1.01), fy = clamp((y - bl[1]) / bh, 0, bn[1] - 1.01), fz = clamp((z - bl[2]) / bh, 0, bn[2] - 1.01);
    const i = fx | 0, j = fy | 0, k = fz | 0, u = fx - i, v = fy - j, w = fz - k, o = i + bn[0] * (j + bn[1] * k), X = bn[0], Z = bn[0] * bn[1];
    const a = bg[o], b = bg[o + 1], c = bg[o + X], d = bg[o + X + 1], e = bg[o + Z], f = bg[o + Z + 1], g = bg[o + Z + X], h = bg[o + Z + X + 1];
    const x0 = mix(a, b, u), x1 = mix(c, d, u), x2 = mix(e, f, u), x3 = mix(g, h, u), y0 = mix(x0, x1, v), y1 = mix(x2, x3, v);
    G[0] = mix(y0, y1, w); G[3] = y1 - y0; G[2] = mix(x1 - x0, x3 - x2, w); G[1] = mix(mix(b - a, d - c, v), mix(f - e, h - g, v), w);
  };
  // Uneven starting state so the two sides never fold alike
  const ph = [rnd() * 9, rnd() * 9, rnd() * 9, rnd() * 9];
  for (let i = 0; i < n; i++) if (pin[i]) {
    const [x, y, z] = at(rest, i), q = 0.006;
    P[i * 3] += q * Math.sin(y * 11 + z * 7 + ph[0]) + (rnd() - 0.5) * 0.002; P[i * 3 + 1] += q * Math.sin(x * 9 + z * 8 + ph[1]); P[i * 3 + 2] += q * Math.sin(x * 10 + y * 12 + ph[2]) + (rnd() - 0.5) * 0.002;
  }
  const Q = P.slice(), STEPS = 420, IT = 7;
  for (let s = 0; s < STEPS; s++) {
    const grav = 0.000022 * Math.min(1, s / 60), damp = s > STEPS - 120 ? 0.93 : 0.985;
    for (let i = 0; i < n; i++) {
      if (!pin[i]) continue;
      for (let k = 0; k < 3; k++) { const j = i * 3 + k, v = clamp((P[j] - Q[j]) * damp, -0.012, 0.012); Q[j] = P[j]; P[j] += v; }
      P[i * 3 + 1] -= grav;
      // A closed zip holds the centre front straight
      if (V.zip && rest[i * 3 + 2] > 0 && rest[i * 3 + 1] < 0.72 && Math.abs(rest[i * 3]) < 0.045) P[i * 3] += (rest[i * 3] - P[i * 3]) * 0.4;
    }
    for (let it = 0; it < IT; it++) {
      const back = it & 1;
      for (let c0 = 0; c0 < M; c0++) {
        const c = back ? M - 1 - c0 : c0, a = CA[c] * 3, b = CB[c] * 3, dx = P[a] - P[b], dy = P[a + 1] - P[b + 1], dz = P[a + 2] - P[b + 2];
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, wa = pin[CA[c]], wb = pin[CB[c]], w = wa + wb;
        if (!w) continue;
        const g = (CS[c] * (l - CL[c])) / l / w, x = dx * g, y = dy * g, z = dz * g;
        P[a] -= x * wa; P[a + 1] -= y * wa; P[a + 2] -= z * wa; P[b] += x * wb; P[b + 1] += y * wb; P[b + 2] += z * wb;
      }
    }
    for (let i = 0; i < n; i++) {
      if (!pin[i]) continue;
      const j = i * 3; bodyAt(P[j], P[j + 1], P[j + 2]);
      const d = G[0] - 0.014;
      if (d >= 0) continue;
      const l = Math.hypot(G[1], G[2], G[3]) || 1;
      for (let k = 0; k < 3; k++) { P[j + k] -= (G[k + 1] / l) * d; Q[j + k] += (P[j + k] - Q[j + k]) * 0.5; }
    }
  }
  relax(P, E, new Uint8Array(n).map((_, i) => (pin[i] ? 0 : 1)), null, 1);

  mkdirSync(path.join(here, "cache"), { recursive: true });
  const head = new Uint32Array([n, T.length]);
  writeFileSync(path.join(here, "cache", `${name}.bin`), Buffer.concat([head, P, rest, info, T].map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength))));
  console.log(name, n, "verts", M, "constraints", ((Date.now() - t0) / 1000).toFixed(1) + "s", "NaN:", P.some(Number.isNaN));
}

if (isMainThread) {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VARIANTS);
  let running = 0;
  const next = () => { while (running < 4 && names.length) { running++; new Worker(new URL(import.meta.url), { workerData: names.shift() }).on("exit", () => { running--; next(); }); } };
  next();
} else build(workerData);
