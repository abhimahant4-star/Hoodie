#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vP, vN, vR;
in vec4 vI;
flat in float vM; // 0 cloth, 1 cord, 2 metal, 3 hood edge
uniform vec3 uEye, uL, uE, uAlb, uPanel, uCord, uInk;
uniform mat4 uLM;
uniform sampler2DShadow uSh;
uniform sampler2D uFront, uBack;
uniform float uHem, uZip, uPocket, uHeather, uPrint, uFuzz, uBounce;
out vec4 o;

float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float ns(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1)), f.x), f.y), f.z);
}
// Must match pocketSd in mesh.js
float pocketSd(vec2 p) {
  float X = abs(p.x), b = uHem + .165, t = uHem + .66, c = uHem + .34, sl = (.335 - .2) / (t - c);
  float s = p.y < c ? X - .335 : (X - (.335 - (p.y - c) * sl)) / length(vec2(1, sl));
  return max(max(s, p.y - t), max(b - p.y, uZip > .5 ? .035 - X : -1.));
}
float line(float d, float w) { float a = fwidth(d); return 1. - smoothstep(w, w + a + .0006, abs(d)); }
float groove(float d, float s) { return exp(-d * d / s); }

void main() {
  vec3 V = normalize(uEye - vP), G = normalize(vN);
  bool inside = !gl_FrontFacing && vM < .5;
  if (!gl_FrontFacing) G = -G;
  float torso = step(vI.x, 0.) * step(vI.y, 0.), hood = step(0., vI.y), slv = (1. - torso) * (1. - hood), fr = step(0., vR.z);
  vec3 A = uAlb;
  float H = 0., ao = 1., fuzz = uFuzz, metal = 0., st = 0.;
  float dash = smoothstep(.25, .4, abs(fract((vR.x + vR.y * 1.07 + vR.z * .6) * 95.) - .5) * 2.);
  float px = length(fwidth(vR));

  if (vM < .5 || vM > 2.5) {
    if (hood + slv > .5) A = uPanel;
    // Knit surface
    H += (ns(vR * 260.) - .5) * .0011 + (ns(vR * 95.) - .5) * .0013 + (ns(vR * 26.) - .5) * .0016;
    float kn = 1. - smoothstep(.0012, .0035, px);
    H += kn * .0007 * sin(vR.y * 1300.) * sin((vR.x + vR.z * .7) * 950.);
    float m = mix(1., .55 + 1.98 * ns(vR * vec3(420, 150, 420)) * ns(vR * vec3(170, 60, 170) + 7.), uHeather);
    A *= m * (.96 + .08 * ns(vR * 9.));
    // Ribbed cuffs and hem
    float rh = torso * (1. - smoothstep(uHem + .146, uHem + .150, vR.y)), rc = slv * smoothstep(.887, .892, vI.z);
    float rb = rh + rc;
    if (rb > .5) {
      float u = rh > .5 ? atan(vR.z / .29, vR.x / .5) * 22.6 : vI.w * 5.093;
      float w = abs(fract(u) - .5) * 2., r = smoothstep(.12, .62, w);
      H = H * .6 + .0085 * r;
      ao *= mix(.62, 1., r);
    }
    float eh = vR.y - (uHem + .15), ec = (vI.z - .89) * 1.15;
    if (torso > .5) { ao *= 1. - .35 * line(eh, .0014); H -= .006 * groove(eh, 2e-5); st = max(st, line(eh - .012, .0016) * dash); }
    if (slv > .5) { ao *= 1. - .35 * line(ec, .0014); H -= .006 * groove(ec, 2e-5); st = max(st, line(ec + .012, .0016) * dash); }
    // Armhole, neck and hood seams
    if (hood < .5) { float d = vI.x / 1.5; ao *= 1. - .3 * line(d, .0010); H -= .007 * groove(d, 2e-5); st = max(st, max(line(d + .011, .0014), line(d + .018, .0014)) * dash); }
    float dn = vI.y / 1.5;
    ao *= 1. - .33 * line(dn, .0011);
    H -= .008 * groove(dn, 2.4e-5);
    st = max(st, line(dn + .012, .0014) * dash);
    if (hood > .5 && (vR.z < .05 || vR.y > 1.42)) {
      float s = vR.x < 0. ? -1. : 1., d = vR.x - s * .052;
      ao *= 1. - .28 * line(d, .0009);
      H -= .006 * groove(d, 2e-5);
      st = max(st, line(d - s * .010, .0013) * dash);
    }
    if (torso > .5) {
      if (abs(vR.x) > .35 && vR.y < .1) { ao *= 1. - .35 * line(vR.z, .0015); H -= .005 * groove(vR.z, 2e-5); }
      if (fr > .5) {
        float p = pocketSd(vR.xy);
        if (uPocket > .5) {
          bool open = vR.y > uHem + .34 && vR.y < uHem + .655;
          ao *= 1. - (open ? .55 : .3) * smoothstep(.012, 0., p) * step(0., p);
          H += .004 * smoothstep(.002, -.003, p);
          st = max(st, max(line(p + .010, .0015), line(p + .021, .0015)) * dash * step(p, 0.));
        }
        if (uZip > .5) {
          float x = abs(vR.x);
          if (x < .0125) {
            float t = fract(vR.y * 62. + step(0., vR.x) * .5), k = smoothstep(.2, .34, t) * smoothstep(.8, .66, t);
            metal = 1.; H = .004 * k; ao *= mix(.28, 1., k); A = vec3(.52); st = 0.;
          } else if (x < .024) { A *= .55; H -= .004; fuzz *= .4; ao *= .8; }
          else { H += .006 * smoothstep(.024, .028, x) * smoothstep(.062, .05, x); st = max(st, line(x - .034, .0014) * dash); }
        }
      }
      // Printed artwork
      vec2 uv = vec2(fr > .5 ? vR.x : -vR.x, vR.y - .53) + vec2(.5, 1.);
      float ink = fr > .5 ? texture(uFront, uv).a : texture(uBack, uv).a;
      ink *= uPrint * step(.05, abs(vR.z)) * step(abs(uv.x - .5), .499) * step(abs(uv.y - .5), .499) * (.93 + .07 * ns(vR * 300.));
      A = mix(A, uInk, ink);
      fuzz *= 1. - .75 * ink;
      H += .0012 * ink;
    }
    float lum = dot(A, vec3(.33));
    if (metal < .5) A = mix(A, lum > .2 ? A * .90 : A * 1.9 + .006, clamp(st, 0., 1.) * .8);
    H += .0016 * st;
    if (inside) { A *= lum > .2 ? .92 : 1.15; ao *= .9; }
  } else if (vM < 1.5) {
    A = uCord;
    float b = sin((vR.x * 2. + vR.y * 34.) * 6.2832) * sin((vR.x * 2. - vR.y * 34.) * 6.2832);
    H = .0013 * b;
    ao *= .93 + .07 * b;
  } else { metal = 1.; A = vec3(.56, .555, .545); }

  // Bump from the height above, using screen-space derivatives
  vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, G), r2 = cross(G, dx);
  float det = dot(dx, r1);
  vec3 N = normalize(abs(det) * G - sign(det) * (dFdx(H) * r1 + dFdy(H) * r2) * .8);
  if (dot(N, V) < .02) N = normalize(N + V * (.02 - dot(N, V)));

  vec4 s = uLM * vec4(vP + G * .011 * (dot(G, uL) > 0. ? 1. : -1.), 1.);
  vec3 c = s.xyz * .5 + .5;
  float sh = texture(uSh, vec3(c.xy, c.z - .0015));
  float nl = dot(N, uL), l0 = max(nl, 0.), nv = max(dot(N, V), .02);
  float d = mix(l0, max(nl + .18, 0.) / 1.3924, .5 * (1. - metal)) * smoothstep(-.12, .10, dot(G, uL));
  vec3 hv = normalize(uL + V);
  float nh = max(dot(N, hv), 0.), vh = max(dot(V, hv), 0.);
  vec3 c0;
  if (metal > .5) {
    float a = .11, k = nh * nh * (a - 1.) + 1.;
    c0 = A * (a / (3.1416 * k * k) * .25 / max(.35, nv) * l0 + .12 * d);
  } else {
    float F = .035 + .965 * pow(1. - vh, 5.), a = .36, k = nh * nh * (a - 1.) + 1.;
    float sp = a / (3.1416 * k * k) * F * .25 / max(.4, nv);
    // Raised fibres catch light at grazing angles
    float sn = sqrt(max(1. - nh * nh, 0.)), ch = 3.818 * pow(sn, 1.818) / 6.2832 / (4. * (l0 + nv - l0 * nv) + .05);
    c0 = A / 3.1416 * d + (sp * .55 + ch * fuzz) * l0;
  }
  vec3 L = c0 * sh * ao * uE;
  // Light bounced between folds, stronger on pale cloth
  L += A / 3.1416 * uE * uBounce * A * ao * (.6 + .15 * N.y) * (1. - metal);
  o = vec4(L, 1.);
}
