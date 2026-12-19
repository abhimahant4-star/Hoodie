// Turns a simulated garment into GPU-ready geometry: subdivision, pocket relief, hems, cords, eyelets.
const ss = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function parse(buf) {
  const [n, t] = new Uint32Array(buf, 0, 2);
  let o = 8;
  const f = (c) => {
    const a = new Float32Array(buf, o, c);
    o += c * 4;
    return a;
  };
  const P = f(n * 3), rest = f(n * 3), info = f(n * 4);
  return { n, P, rest, info, T: new Uint32Array(buf, o, t) };
}

/** One level of Loop subdivision. Every attribute is smoothed the same way. */
export function subdivide({ n, P, rest, info, T }) {
  const D = 10, A = new Float32Array(n * D);
  for (let i = 0; i < n; i++) {
    A.set(P.subarray(i * 3, i * 3 + 3), i * D);
    A.set(rest.subarray(i * 3, i * 3 + 3), i * D + 3);
    A.set(info.subarray(i * 4, i * 4 + 4), i * D + 6);
  }
  const m = new Map(), E = [], te = new Uint32Array(T.length);
  for (let i = 0; i < T.length; i += 3)
    for (let e = 0; e < 3; e++) {
      const a = T[i + e], b = T[i + ((e + 1) % 3)], c = T[i + ((e + 2) % 3)], k = a < b ? a * n + b : b * n + a;
      let q = m.get(k);
      if (q === undefined) {
        q = E.length;
        m.set(k, q);
        E.push([a, b, c, -1]);
      } else E[q][3] = c;
      te[i + e] = q;
    }
  const N = n + E.length, out = new Float32Array(N * D);
  const sum = new Float32Array(n * D), cnt = new Uint16Array(n), rs = new Float32Array(n * D), rc = new Uint8Array(n);
  for (const [a, b, , d] of E) {
    for (let k = 0; k < D; k++) {
      sum[a * D + k] += A[b * D + k];
      sum[b * D + k] += A[a * D + k];
      if (d < 0) {
        rs[a * D + k] += A[b * D + k];
        rs[b * D + k] += A[a * D + k];
      }
    }
    cnt[a]++;
    cnt[b]++;
    if (d < 0) {
      rc[a]++;
      rc[b]++;
    }
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < D; k++) {
      const j = i * D + k;
      if (k === 9) out[j] = A[j]; // angles wrap, so they are never averaged
      else if (rc[i]) out[j] = rc[i] === 2 ? A[j] * 0.75 + rs[j] * 0.125 : A[j];
      else {
        const c = cnt[i], be = c === 3 ? 3 / 16 : 3 / (8 * c);
        out[j] = A[j] * (1 - c * be) + sum[j] * be;
      }
    }
  E.forEach(([a, b, c, d], i) => {
    for (let k = 0; k < D; k++) {
      const x = A[a * D + k], y = A[b * D + k];
      out[(n + i) * D + k] =
        k === 9 ? (Math.abs(x - y) > 3 ? x : (x + y) / 2) : d < 0 ? (x + y) / 2 : (x + y) * 0.375 + (A[c * D + k] + A[d * D + k]) * 0.125;
    }
  });
  const nt = new Uint32Array(T.length * 4);
  for (let i = 0, o = 0; i < T.length; i += 3, o += 12) {
    const a = T[i], b = T[i + 1], c = T[i + 2], x = n + te[i], y = n + te[i + 1], z = n + te[i + 2];
    nt.set([a, x, z, x, b, y, z, y, c, x, y, z], o);
  }
  const rim = E.flatMap((e, i) => (e[3] < 0 ? [[e[0], n + i], [n + i, e[1]]] : []));
  const g = { n: N, P: new Float32Array(N * 3), rest: new Float32Array(N * 3), info: new Float32Array(N * 4), T: nt, rim };
  for (let i = 0; i < N; i++) {
    g.P.set(out.subarray(i * D, i * D + 3), i * 3);
    g.rest.set(out.subarray(i * D + 3, i * D + 6), i * 3);
    g.info.set(out.subarray(i * D + 6, i * D + 10), i * 4);
  }
  return g;
}

export function normals(P, T) {
  const N = new Float32Array(P.length);
  for (let i = 0; i < T.length; i += 3) {
    const a = T[i] * 3, b = T[i + 1] * 3, c = T[i + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
    const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const q of [a, b, c]) {
      N[q] += x;
      N[q + 1] += y;
      N[q + 2] += z;
    }
  }
  for (let i = 0; i < N.length; i += 3) {
    const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
    N[i] /= l;
    N[i + 1] /= l;
    N[i + 2] /= l;
  }
  return N;
}

/** Signed distance to the pocket panel in pattern space. Must match pocketSd in fabric.glsl. */
export function pocketSd(x, y, hem, zip) {
  const X = Math.abs(x), b = hem + 0.165, t = hem + 0.66, c = hem + 0.34, w0 = 0.335, w1 = 0.2;
  const slope = (w0 - w1) / (t - c);
  const side = y < c ? X - w0 : (X - (w0 - (y - c) * slope)) / Math.hypot(1, slope);
  return Math.max(side, y - t, b - y, zip ? 0.035 - X : -1);
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};

/** Sweeps a circle along a path. */
export function tube(path, r, { closed = false, seg = 10, attr } = {}) {
  const n = path.length, P = [], N = [], R = [], I = [], T = [];
  let up = [0, 0, 1];
  for (let i = 0; i < n; i++) {
    const a = path[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const t = unit(sub(b, a)), s = unit(cross(t, up));
    up = unit(cross(s, t));
    const rr = typeof r === "function" ? r(i / (n - 1)) : r;
    for (let k = 0; k < seg; k++) {
      const q = (k / seg) * Math.PI * 2, c = Math.cos(q), d = Math.sin(q), v = [0, 1, 2].map((j) => s[j] * c + up[j] * d);
      N.push(...v);
      P.push(...v.map((e, j) => path[i][j] + e * rr));
      if (attr) {
        R.push(...attr[i].rest);
        I.push(...attr[i].info);
      } else {
        R.push(k / seg, i * 0.01, 0);
        I.push(0, 0, 0, 0);
      }
    }
  }
  for (let i = 0; i < (closed ? n : n - 1); i++)
    for (let k = 0; k < seg; k++) {
      const j = (i + 1) % n, a = i * seg + k, b = i * seg + ((k + 1) % seg), c = j * seg + k, d = j * seg + ((k + 1) % seg);
      T.push(a, c, b, b, c, d);
    }
  return { P, N, R, I, T };
}

export function assemble(raw, { hem, zip }) {
  const g = subdivide(raw);
  let N = normals(g.P, g.T);
  // The pocket is a second layer of cloth, so it stands proud of the body
  for (let i = 0; i < g.n; i++) {
    if (g.rest[i * 3 + 2] < 0 || g.info[i * 4] > 0 || g.info[i * 4 + 1] > 0) continue;
    const h = 0.013 * ss(0.006, -0.008, pocketSd(g.rest[i * 3], g.rest[i * 3 + 1], hem, zip));
    for (let k = 0; k < 3; k++) g.P[i * 3 + k] += N[i * 3 + k] * h;
  }
  N = normals(g.P, g.T);
  const parts = [{ mat: 0, P: g.P, N, R: g.rest, I: g.info, T: g.T }];

  // Rolled edge along each opening
  const nx = new Map(g.rim);
  while (nx.size) {
    const loop = [];
    let v = nx.keys().next().value;
    while (nx.has(v)) {
      loop.push(v);
      const w = nx.get(v);
      nx.delete(v);
      v = w;
    }
    if (loop.length < 40) continue;
    const at = (a, d) => loop.map((i) => Array.from(a.subarray(i * d, i * d + d)));
    const rest = at(g.rest, 3), info = at(g.info, 4), L = loop.length;
    const face = rest.reduce((x, p) => x + p[1], 0) / L > 0.5;
    let path = at(g.P, 3);
    for (let r = 0; r < 6; r++) path = path.map((p, i) => p.map((c, k) => c * 0.5 + (path[(i + 1) % L][k] + path[(i + L - 1) % L][k]) * 0.25));
    parts.push({ mat: face ? 3 : 0, ...tube(path, face ? 0.0125 : 0.0085, { closed: true, attr: rest.map((e, i) => ({ rest: e, info: info[i] })) }) });
  }

  // Front-most cloth at a point, used to lay cords on the chest
  const front = (x, y) => {
    let z = -9, q = 0;
    for (let i = 0; i < g.n; i++) {
      const dx = g.P[i * 3] - x, dy = g.P[i * 3 + 1] - y;
      if (g.P[i * 3 + 2] > z && dx * dx + dy * dy < 1.6e-4) {
        z = g.P[i * 3 + 2];
        q = i;
      }
    }
    return [z, q];
  };
  let apex = 9;
  for (const [v] of g.rim) if (g.rest[v * 3 + 1] > 0.5) apex = Math.min(apex, g.P[v * 3 + 1]);
  for (const s of [-1, 1]) {
    const x0 = 0.1, y0 = apex + 0.02, len = s < 0 ? 0.5 : 0.455, M = 46, rad = 0.0105;
    const [ez, ei] = front(s * x0, y0), en = [N[ei * 3], N[ei * 3 + 1], N[ei * 3 + 2]];
    const pts = Array.from({ length: M }, (_, i) => {
      const t = i / (M - 1), x = s * (x0 + 0.012 * Math.sin(t * 3 + (s > 0 ? 0.6 : 0)) + 0.016 * t), y = y0 - t * len;
      return [x, y, front(x, y)[0] + rad * 0.9];
    });
    const low = pts.map((p) => p[2]);
    for (let r = 0; r < 260; r++) for (let i = 1; i < M - 1; i++) pts[i][2] = Math.max(low[i], (pts[i - 1][2] + pts[i + 1][2]) / 2 - 0.00035);
    pts[0][2] = ez - 0.012;
    pts[1][2] = Math.max(ez + 0.006, pts[1][2]);
    parts.push({ mat: 1, ...tube(pts, rad, { seg: 14 }) });
    const e = pts[M - 1];
    parts.push({ mat: 2, ...tube(Array.from({ length: 8 }, (_, i) => [e[0], e[1] + 0.006 - i * 0.0085, e[2]]), (t) => (t > 0.99 ? 0.004 : 0.0122), { seg: 18 }) });
    // Metal eyelet, lying flat on the cloth
    const u = unit(cross(Math.abs(en[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], en)), w = cross(en, u), c = [s * x0, y0, ez];
    const ring = Array.from({ length: 28 }, (_, i) => {
      const q = (i / 28) * Math.PI * 2;
      return c.map((v, k) => v + (u[k] * Math.cos(q) + w[k] * Math.sin(q)) * 0.0165 + en[k] * 0.003);
    });
    parts.push({ mat: 2, ...tube(ring, 0.0052, { closed: true }) });
  }
  if (zip) {
    const y = 0.7, z = front(0, y)[0] + 0.014;
    parts.push({ mat: 2, ...tube([[0, y + 0.03, z - 0.004], [0, y + 0.015, z], [0, y - 0.012, z]], 0.0125, { seg: 12 }) });
    parts.push({ mat: 2, ...tube(Array.from({ length: 7 }, (_, i) => [0, y - 0.015 - i * 0.012, front(0, y - 0.015 - i * 0.012)[0] + 0.016]), 0.0075, { seg: 12 }) });
  }

  // Interleave: position, normal, pattern position, pattern info, material
  let nv = 0, nt = 0;
  for (const p of parts) {
    nv += p.P.length / 3;
    nt += p.T.length;
  }
  const V = new Float32Array(nv * 14), T = new Uint32Array(nt);
  let vo = 0, to = 0;
  for (const p of parts) {
    const c = p.P.length / 3;
    for (let i = 0; i < c; i++) {
      const o = (vo + i) * 14;
      for (let k = 0; k < 3; k++) {
        V[o + k] = p.P[i * 3 + k];
        V[o + 3 + k] = p.N[i * 3 + k];
        V[o + 6 + k] = p.R[i * 3 + k];
      }
      for (let k = 0; k < 4; k++) V[o + 9 + k] = p.I[i * 4 + k];
      V[o + 13] = p.mat;
    }
    for (let i = 0; i < p.T.length; i++) T[to + i] = p.T[i] + vo;
    vo += c;
    to += p.T.length;
  }
  return { V, T };
}
