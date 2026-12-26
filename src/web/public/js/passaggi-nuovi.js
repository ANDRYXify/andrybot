// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const NUOVI = Object.freeze(['sciame', 'dentro', 'diorama', 'acqua', 'vetro', 'telo', 'tratto', 'mano']);

const F = 1.7, SCATTO = 16;
const seme = (n) => { let s = Math.imul(n + 1, 0x9E3779B1) >>> 0; return () => { s = Math.imul(s ^ s >>> 15, 0x2C1B3C6D); s = Math.imul(s ^ s >>> 12, 0x297A2D39); s ^= s >>> 15; return (s >>> 0) / 4294967296; }; };
const fra = (v, a, b) => Math.min(b, Math.max(a, v));
const dolce = (u) => { const x = fra(u, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };

export function giroVicino(w, h) {
  let n = 1; while (n < Math.max(w, h)) n *= 2;
  const out = new Uint32Array(w * h); let k = 0;
  for (let d = 0; d < n * n; d++) {
    let x = 0, y = 0, t = d;
    for (let s = 1; s < n; s *= 2) {
      const rx = 1 & (t >> 1), ry = 1 & (t ^ rx);
      if (!ry) { if (rx) { x = s - 1 - x; y = s - 1 - y; } [x, y] = [y, x]; }
      x += s * rx; y += s * ry; t >>= 2;
    }
    if (x < w && y < h) out[k++] = y * w + x;
  }
  return out;
}

export function accoppia(a, b, giro) {
  const n = giro.length, ordina = (d) => {
    const conta = new Uint32Array(97), dove = new Uint8Array(n), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const c = giro[i] * 4; dove[i] = (d[c] * 54 + d[c + 1] * 183 + d[c + 2] * 19) / 256 * 96 / 256; conta[dove[i] + 1]++; }
    for (let i = 1; i < 97; i++) conta[i] += conta[i - 1];
    for (let i = 0; i < n; i++) out[conta[dove[i]]++] = giro[i];
    return out;
  };
  const da = ordina(a), verso = ordina(b), out = new Uint32Array(n);
  for (let i = 0; i < n; i++) out[da[i]] = verso[i];
  return out;
}

export function schegge(cx, cy, asp, quanti) {
  const r = seme(7), W = asp / 2, lontano = Math.hypot(W + Math.abs(cx), .5 + Math.abs(cy)), raggi = Math.round(9 + quanti * .42), anelli = Math.round(4 + quanti * .13), V = [], out = [];
  const giri = Array.from({ length: raggi }, (_, i) => (i + (r() - .5) * .72) / raggi * 2 * Math.PI);
  for (let a = 0; a <= anelli; a++) V.push(giri.map((g) => { const l = a === anelli ? lontano * 1.6 : lontano * 1.05 * Math.pow(a / anelli, 1.55) * (a ? 1 + (r() - .5) * .42 : 0), k = g + (a ? (r() - .5) * .16 / a : 0); return [cx + Math.cos(k) * l, cy + Math.sin(k) * l]; }));
  const dentro = (poli) => {
    for (const [ax, segno, lim] of [[0, -1, W], [0, 1, W], [1, -1, .5], [1, 1, .5]]) {
      const d = (p) => p[ax] * segno - lim, nuovo = [];
      for (let k = 0; k < poli.length; k++) { const p = poli[k], q = poli[(k + 1) % poli.length], dp = d(p), dq = d(q); if (dp <= 0) nuovo.push(p); if ((dp < 0) !== (dq < 0) && dp !== dq) { const t = dp / (dp - dq); nuovo.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
      poli = nuovo;
    }
    return poli;
  };
  const metti = (poli) => {
    poli = dentro(poli); if (poli.length < 3) return;
    let gx = 0, gy = 0; for (const p of poli) { gx += p[0] / poli.length; gy += p[1] / poli.length; }
    out.push({ poli, gx, gy, l: Math.min(1, Math.hypot(gx - cx, gy - cy) / lontano), caso: [r(), r(), r(), r()] });
  };
  for (let a = 0; a < anelli; a++) for (let i = 0; i < raggi; i++) {
    const n = (i + 1) % raggi, q = [V[a][i], V[a + 1][i], V[a + 1][n], V[a][n]], c = r();
    if (!a) metti([q[0], q[1], q[2]]); else if (c < .38) metti(q); else if (c < .69) { metti([q[0], q[1], q[2]]); metti([q[0], q[2], q[3]]); } else { metti([q[0], q[1], q[3]]); metti([q[1], q[2], q[3]]); }
  }
  return out;
}

export function stradaMano(punti, asp, largo) {
  const w = 96, h = Math.max(8, Math.round(96 / asp)), n = punti.length, P = punti.map(([x, y]) => [x * asp, y, 0]), mezzo = largo / 2; let oltre = 0, max = 0;
  for (let i = 1; i < n; i++) P[i][2] = P[i - 1][2] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = (x + .5) / w * asp, Y = (y + .5) / h; let l = 1e9;
    for (let i = 0; i < Math.max(1, n - 1); i++) { const a = P[i], b = P[i + 1] || a, bx = b[0] - a[0], by = b[1] - a[1], q = bx * bx + by * by, t = q ? fra(((X - a[0]) * bx + (Y - a[1]) * by) / q, 0, 1) : 0; l = Math.min(l, Math.hypot(X - a[0] - bx * t, Y - a[1] - by * t)); }
    if (l > mezzo) { oltre++; max = Math.max(max, l - mezzo); }
  }
  return { punti: P, mezzo, tutto: (P.at(-1)[2] || 0) + mezzo, oltre: max + .02, parte: oltre ? fra(1 - oltre / (w * h) * .6, .35, .97) : .98 };
}

export const inquadra = (r, k) => [r[0] * (1 - k), r[1] * (1 - k), 1 + (r[2] - 1) * k, 1 + (r[3] - 1) * k];
const stringi = (r, asp) => { const w = r[2] * asp, h = r[3], q = w / h > asp ? [h * asp, h] : [w, w / asp]; return [r[0] + (w - q[0]) / 2 / asp, r[1] + (h - q[1]) / 2, q[0] / asp, q[1]]; };
function tuffo(r, k) { const s = Math.pow(r[2], k), q = r[2] >= .999 ? k : (1 - s) / (1 - r[2]); return [r[0] * q, r[1] * q, s, Math.pow(r[3], k)]; }

const TESTA = `#version 300 es
precision highp float;
#define PI 3.14159265
uniform sampler2D u_a, u_b, u_d; uniform float u_p, u_asp, u_forza, u_grana, u_px; uniform vec2 u_c, u_verso; uniform vec3 u_tinta;
float caso(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
float onda(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(caso(i), caso(i + vec2(1, 0)), f.x), mix(caso(i + vec2(0, 1)), caso(i + vec2(1, 1)), f.x), f.y); }
float macchia(vec2 q) { float s = 0., k = .5; for (int i = 0; i < 5; i++) { s += onda(q) * k; q = q * 2.03 + 17.1; k *= .5; } return clamp((s - .2) / .58, 0., 1.); }
float lume(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
float quinta(float x) { x = clamp(x, 0., 1.); return x * x * x * (x * (x * 6. - 15.) + 10.); }
`;
const PIENO = `#version 300 es
out vec2 v; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); v = vec2(p.x + 1., 1. - p.y) * .5; gl_Position = vec4(p, 0., 1.); }`;
const LENTE = `const float F = ${F.toFixed(2)};
vec4 lente(vec3 p) { float w = (F - p.z) / F; return vec4(p.x * 2. / u_asp, -p.y * 2., 0., 1.) * vec4(1., 1., 0., 0.) + vec4(0., 0., 0., max(w, .0001)); }
`;
const FONDO = TESTA + `in vec2 v; out vec4 o; uniform float u_buio;
void main() {
  vec3 a = textureLod(u_a, v, 6.5).rgb, b = textureLod(u_b, v, 6.5).rgb; vec2 q = (v - .5) * vec2(u_asp, 1.);
  vec3 c = mix(a, b, smoothstep(.3, .7, u_p)); c = mix(c, u_tinta * (.35 + lume(c)), .35) * u_buio * (1.15 - dot(q, q) * .55);
  o = vec4(c + (caso(gl_FragCoord.xy * .013) - .5) / 160., 1.);
}`;

const STRADA = TESTA + `in vec2 v; out vec4 o; uniform vec3 u_pt[80]; uniform int u_n; uniform float u_mezzo, u_tutto, u_parte, u_oltre;
void main() {
  vec2 q = v * vec2(u_asp, 1.); float dentro = 9., fuori = 9.;
  for (int i = 0; i < 80; i++) {
    if (i >= max(1, u_n - 1)) break; vec3 a = u_pt[i], b = u_pt[min(i + 1, u_n - 1)]; vec2 d = b.xy - a.xy; float k = dot(d, d), t = k > 0. ? clamp(dot(q - a.xy, d) / k, 0., 1.) : 0., lungo = a.z + t * sqrt(k); vec2 n = q - a.xy - d * t; float l = length(n), lato = d.x * n.y - d.y * n.x > 0. ? 1. : -1.;
    float pelo = onda(vec2(l * lato * 95. + 7., lungo * 3.2)) * .6 + onda(vec2(l * lato * 230., lungo * 7.)) * .4, orlo = l + (onda(vec2(lungo * 26., lato * 9. + 3.)) - .5) * .016;
    if (orlo <= u_mezzo) dentro = min(dentro, (lungo + l * l / u_mezzo * .55 + (pelo - .5) * .11 * (.35 + l / u_mezzo) + .05) / (u_tutto + .1)); else fuori = min(fuori, l - u_mezzo);
  }
  float r = dentro < 9. ? clamp(dentro, 0., 1.) * u_parte : u_parte + clamp(max(fuori, 0.) / u_oltre, 0., 1.) * (1. - u_parte), x = floor(r * 65535. + .5); o = vec4(floor(x / 256.) / 255., mod(x, 256.) / 255., 0., 1.);
}`;
const SHADER = {
  sciame: [TESTA + LENTE + `
layout(location = 0) in vec2 a_q; layout(location = 1) in vec4 a_ab; layout(location = 2) in vec3 a_s; uniform vec2 u_cella; out vec2 v_a, v_b, v_q; out float v_g, v_e, v_luce;
void main() {
  vec2 pa = (a_ab.xy - .5) * vec2(u_asp, 1.), pb = (a_ab.zw - .5) * vec2(u_asp, 1.), c = (u_c - .5) * vec2(u_asp, 1.);
  float lontano = length(vec2(u_asp, 1.) * .5 + abs(c)), parte = length(pa - c) / lontano * .72 + a_s.y * .28, u = clamp((u_p * 1.42 - parte * .42), 0., 1.), e = quinta(u), g = sin(PI * u); g *= g;
  vec2 d = pb - pa, lato = vec2(-d.y, d.x); float giro = onda(pa * 1.6 + 3.) * 2. - 1.;
  vec2 p = mix(pa, pb, e) + lato * g * .42 * giro * u_forza;
  vec2 f = p * 2.1 + vec2(u_p * 1.3, a_s.z * .35);
  p += vec2(onda(f + 11.) - onda(f + 11. + vec2(0., .7)), onda(f + 37. + vec2(.7, 0.)) - onda(f + 37.)) * g * .55 * u_forza;
  float z = g * u_forza * ((a_s.x - .42) * .95 + (onda(pa * 2.4 + 9.) - .5) * .5);
  float m = mix(1.012, .62 + a_s.z * .5, smoothstep(0., .35, g));
  vec4 w = lente(vec3(p, z)); w.xy += a_q * u_cella * m * 2. * vec2(1., -1.);
  gl_Position = w; v_q = a_q; v_g = smoothstep(0., .3, g); v_e = smoothstep(.32, .68, e); v_luce = 1. + z * .55;
  v_a = a_ab.xy; v_b = a_ab.zw;
}`, TESTA + `in vec2 v_a, v_b, v_q; in float v_g, v_e, v_luce; uniform vec2 u_cella; out vec4 o;
void main() {
  vec2 q = v_q * 2.; float r = length(q), n = mix(4., 0., v_g), tondo = 1. - smoothstep(.82, 1., r);
  float alfa = mix(1., tondo, v_g); if (alfa < .01) discard;
  vec2 k = v_q * u_cella; float l = v_g * 1.6;
  vec3 c = mix(textureLod(u_a, v_a + k, l).rgb, textureLod(u_b, v_b + k, l).rgb, v_e);
  float su = sqrt(max(0., 1. - r * r)), luce = dot(normalize(vec3(q, su + .15)), normalize(vec3(-.45, -.65, .62)));
  c = mix(c, c * (.62 + .55 * max(luce, 0.)) * v_luce + pow(max(luce, 0.), 24.) * .28, v_g);
  o = vec4(c, alfa);
}`],
  acqua: [PIENO, TESTA + `in vec2 v; out vec4 o;
float R; vec3 goccia(vec2 q, vec2 c, float parte, float tutto) {
  float p = clamp((u_p - parte) / (1. - parte), 0., 1.); vec2 d = q - c; float r = length(d); r *= 1. + (onda(d / max(r, 1e-4) * 1.6 + vec2(9., 9. + p * 2.)) - .5) * .06;
  float fronte = (pow(p, .82) * 1.32 - .02) * tutto, dietro = fronte - r;
  float busta = smoothstep(-.05, .02, dietro) * exp(-max(dietro, 0.) * 4.6) * (1. - smoothstep(.72, 1., p)) * step(.0001, p);
  float k = 34., h = cos(dietro * k) * busta, dh = (-sin(dietro * k) * k - 4.6 * cos(dietro * k)) * busta;
  R = max(R, step(.0001, p) * smoothstep(0., .011, dietro));
  return vec3(-normalize(d + 1e-5) * dh, h);
}
void main() {
  vec2 s = vec2(u_asp, 1.), q = (v - .5) * s, c = (u_c - .5) * s; R = 0.; vec3 w = vec3(0.); int n = int(u_grana);
  for (int i = 0; i < 9; i++) {
    if (i >= n) break; float f = float(i); vec2 x = i == 0 ? c : (vec2(caso(vec2(f, 3.7)), caso(vec2(f, 8.1))) - .5) * s * .86;
    w += goccia(q, x, f * .34 / float(max(n, 2)), length(s * .5 + abs(x)) * (n > 1 ? .78 : 1.));
  }
  w *= n > 1 ? .5 : 1.; w.xy *= min(1., 26. / max(length(w.xy), 1e-4)); R = max(R, smoothstep(.86, .97, u_p));
  vec2 g = w.xy * .0056 * u_forza; vec3 N = normalize(vec3(-w.xy * (.03 + .06 * u_forza), 1.));
  vec2 da = g / s; float l = min(length(w.xy) * .05, 2.5);
  vec3 a = vec3(textureLod(u_a, v + da * .9, l).r, textureLod(u_a, v + da, l).g, textureLod(u_a, v + da * 1.12, l).b), b = vec3(textureLod(u_b, v + da * .9, l).r, textureLod(u_b, v + da, l).g, textureLod(u_b, v + da * 1.12, l).b);
  vec3 col = mix(a, b, R), cielo = mix(textureLod(u_a, v + N.xy * .32, 6.).rgb, textureLod(u_b, v + N.xy * .32, 6.).rgb, R);
  float quanto = smoothstep(0., 3., length(w.xy)), fr = pow(1. - N.z, 1.4) * 1.5;
  col = mix(col, cielo * 1.35 + .04, clamp(fr, 0., .55)); col *= 1. + w.z * .13;
  vec3 luce = normalize(vec3(-.42, -.62, .66)); float sp = pow(max(dot(reflect(vec3(0., 0., -1.), N), luce), 0.), 26.);
  col += (cielo * .7 + .42) * sp * quanto * .95;
  o = vec4(col, 1.);
}`],
  tratto: [PIENO, TESTA + `in vec2 v; out vec4 o;
float L(sampler2D t, vec2 q, float l) { return lume(textureLod(t, q, l).rgb); }
float segni(sampler2D t, vec2 uv, float scatto, float fatto) {
  vec2 s = vec2(u_asp, 1.), q = uv * s, tr = vec2(onda(q * 9. + scatto * 7.), onda(q * 9. + 40. + scatto * 7.)) - .5; vec2 z = uv + tr * .0034 / s; float l = log2(max(1., 2.2 / u_px / 1080.)) + .6, e = .0014;
  float a = L(t, z + vec2(-e, -e) / s, l), b = L(t, z + vec2(e, -e) / s, l), c = L(t, z + vec2(-e, e) / s, l), d = L(t, z + vec2(e, e) / s, l);
  float bordo = length(vec2(a + c - b - d, a + b - c - d)); float riga = smoothstep(.07, .26, bordo * (.95 + .6 * onda(q * 60.)));
  float buio = 1. - L(t, z, l + 2.5), ton = 0.; vec2 m = q + tr * .012;
  for (int i = 0; i < 3; i++) {
    float f = float(i), g = .62 + f * 1.13, x = dot(m, vec2(cos(g), sin(g))) * (150. - f * 14.); x += onda(m * 7. + f * 13.) * 2.4;
    float peso = smoothstep(.5 + f * .17, .78 + f * .15, buio), t2 = abs(fract(x) - .5) * 2.; ton = max(ton, smoothstep(1. - peso * .55, 1.06 - peso * .4, t2) * step(.01, peso) * (.55 + .45 * onda(m * 40. + f)));
  }
  float ordine = macchia(q * 2.3 + 5.) * .62 + uv.x * .38; float su = smoothstep(ordine - .05, ordine + .05, fatto * 1.12 - .06);
  return max(riga, ton * .8) * su;
}
void main() {
  vec2 s = vec2(u_asp, 1.), q = v * s; float scatto = floor(u_p * 9.), fibra = (onda(q * 210.) - .5) * .035 + (macchia(q * 5.) - .5) * .05; vec3 carta = vec3(.965, .94, .885) + fibra;
  float va = smoothstep(.02, .36, u_p), viene = smoothstep(.6, .985, u_p);
  float ma = macchia(q * 2.6 + 21.) * .55 + (1. - lume(textureLod(u_a, v, 5.).rgb)) * .2 + v.x * .25, mb = macchia(q * 2.6 + 63.) * .55 + lume(textureLod(u_b, v, 5.).rgb) * .2 + v.x * .25;
  float ka = 1. - smoothstep(ma - .07, ma + .07, va * 1.16 - .08), kb = smoothstep(mb - .07, mb + .07, viene * 1.16 - .08);
  float oa = 1. - smoothstep(0., .05, abs(va * 1.16 - .08 - ma)), ob = 1. - smoothstep(0., .05, abs(viene * 1.16 - .08 - mb));
  float ia = segni(u_a, v, scatto, 1.) * (1. - smoothstep(-.06, .06, smoothstep(.36, .62, u_p) * 1.14 - .07 - (macchia(q * 2.3 + 5.) * .62 + v.x * .38))), ib = segni(u_b, v, scatto + 3., smoothstep(.36, .64, u_p));
  float in1 = max(ia, ib); vec3 col = mix(carta, u_tinta, in1);
  vec3 ca = texture(u_a, v).rgb, cb = texture(u_b, v).rgb; vec3 acqA = mix(carta * (ca * .75 + .25), ca, smoothstep(.0, .5, ka)), acqB = mix(carta * (cb * .75 + .25), cb, smoothstep(.0, .6, kb));
  col = mix(col, mix(acqA, u_tinta, ia * .55 * smoothstep(0., .1, u_p)), ka * step(u_p, .5)); col = mix(col, mix(acqB, u_tinta, ib * .55 * (1. - smoothstep(.86, 1., u_p))), kb * step(.5, u_p));
  col *= 1. - (oa * step(u_p, .4) + ob * step(.55, u_p)) * .13;
  o = vec4(mix(ca, mix(col, cb, smoothstep(.95, 1., u_p)), smoothstep(0., .03, u_p)), 1.);
}`],
  mano: [PIENO, TESTA + `in vec2 v; out vec4 o; uniform vec2 u_md;
float quando(ivec2 p) { vec2 c = texelFetch(u_d, clamp(p, ivec2(0), ivec2(u_md) - 1), 0).rg; return (c.r * 65280. + c.g * 255.) / 65535.; }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); int e = max(1, int(u_md.y / 360.)); float ora = u_p * 1.04 - .008, t = quando(p), m[4] = float[4](t, quando(p + ivec2(1, 0)), quando(p + ivec2(0, 1)), quando(p + ivec2(1, 1))), k = 0.;
  for (int i = 0; i < 4; i++) k += smoothstep(0., .006, ora - m[i]) * .25;
  float y = ora - t, umido = k * exp(-max(y, 0.) * 11.) * (1. - smoothstep(.88, 1., u_p)); vec2 g = vec2(quando(p + ivec2(e, 0)) - quando(p - ivec2(e, 0)), quando(p - ivec2(0, e)) - quando(p + ivec2(0, e))); g *= min(1., .02 / (length(g) + 1e-5)) * 38.;
  vec3 N = normalize(vec3(-g * umido * 2.2, 1.)), a = texture(u_a, v).rgb, b = texture(u_b, v + N.xy * umido * .005).rgb; float ombra = exp(-max(-y, 0.) * 85.) * (1. - k) * smoothstep(0., .05, u_p) * .38;
  float lu = dot(N, normalize(vec3(-.45, -.6, .66))); b = b * mix(1., .5 + lu * .76, umido) + pow(max(dot(reflect(vec3(0., 0., -1.), N), normalize(vec3(-.45, -.6, .66))), 0.), 14.) * umido * .28;
  o = vec4(mix(a * (1. - ombra), b, k), 1.);
}`],
  dentro: [PIENO, TESTA + `in vec2 v; out vec4 o; uniform vec4 u_ra, u_rb, u_ra2, u_rb2, u_buco; uniform float u_k, u_vivo;
void main() {
  vec3 s = vec3(0.); float n = 0., j = caso(gl_FragCoord.xy * .0173);
  for (int i = 0; i < 14; i++) {
    float t = (float(i) + j) / 14.; vec4 ra = mix(u_ra, u_ra2, t), rb = mix(u_rb, u_rb2, t); vec2 ua = ra.xy + v * ra.zw, ub = rb.xy + v * rb.zw; vec3 a = texture(u_a, ua).rgb, b = texture(u_b, ub).rgb;
    float k = u_k;
    if (u_buco.z > 0.) { vec2 d = (ua - u_buco.xy) / u_buco.zw; vec2 bordo = min(d, 1. - d) * u_buco.zw * vec2(u_asp, 1.); k = smoothstep(0., .0022 * ra.w, min(bordo.x, bordo.y)) * u_vivo; b = texture(u_b, d).rgb; }
    s += mix(a, b, k); n += 1.;
  }
  o = vec4(s / n, 1.);
}`],
  vetro: [TESTA + LENTE + `
layout(location = 0) in vec4 a_p; layout(location = 1) in vec4 a_g; layout(location = 2) in vec4 a_s; uniform float u_ombra; out vec2 v_uv; out vec3 v_n; out float v_via, v_filo, v_crepa, v_lato;
mat3 ruota(vec3 a, float t) { a = normalize(a); float s = sin(t), c = cos(t), k = 1. - c; return mat3(a.x * a.x * k + c, a.y * a.x * k + a.z * s, a.z * a.x * k - a.y * s, a.x * a.y * k - a.z * s, a.y * a.y * k + c, a.z * a.y * k + a.x * s, a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, a.z * a.z * k + c); }
void main() {
  vec2 c = (u_c - .5) * vec2(u_asp, 1.); float parte = .15 + a_g.z * .3 + a_s.w * .08, t = max(0., u_p - parte) / (1. - parte) * 1.02;
  v_crepa = smoothstep(a_g.z - .02, a_g.z + .03, u_p / .15 * 1.05); vec2 via = normalize(a_g.xy - c + vec2(1e-4)); float vicino = 1. / (.42 + a_g.z * 1.5);
  mat3 r = ruota(vec3(a_s.xy - .5, (a_s.z - .5) * .7) + 1e-4, (v_crepa * (a_s.x - .5) * .05 + t * (2.2 + a_s.w * 4.5) * (.5 + vicino * .32)) * (.55 + u_forza * .7));
  vec3 p = r * vec3(a_p.xy - a_g.xy, a_p.z * .0075) + vec3(a_g.xy, 0.);
  p.xy += via * t * vicino * .52 * u_forza * 1.4; p.z += t * (.35 + a_s.y * .75) * vicino * .55 * u_forza - t * t * .25; p.y += t * t * 1.75 - t * .3 * a_s.z;
  if (u_ombra > 0.) { p.xy += vec2(.018, .03) * (.3 + t * 2.2); p.z = min(p.z, 0.) - .001; }
  v_uv = a_p.xy / vec2(u_asp, 1.) + .5; v_n = r * (a_g.w > .5 ? vec3(normalize(a_p.xy - a_g.xy + 1e-5), .35) : vec3(0., 0., 1.)); v_lato = a_g.w; v_filo = a_p.w; v_via = 1. - smoothstep(.93, 1.04, t); gl_Position = lente(p);
}`, TESTA + `in vec2 v_uv; in vec3 v_n; in float v_via, v_filo, v_crepa, v_lato; uniform float u_ombra; out vec4 o;
void main() {
  if (u_ombra > 0.) { o = vec4(0., 0., 0., .3 * v_via * v_crepa * smoothstep(.2, .3, u_p) * (1. - smoothstep(.55, .95, u_p))); return; }
  vec3 n = normalize(v_n); bool dietro = n.z < 0.; vec2 uv = v_uv + n.xy * .022 * v_crepa; vec3 c = texture(u_a, uv).rgb;
  if (dietro) { c = mix(textureLod(u_a, uv, 3.).rgb, vec3(.09, .11, .13), .5); n = -n; }
  vec3 luce = normalize(vec3(-.4, -.6, .7)); float sp = pow(max(dot(reflect(vec3(0., 0., -1.), n), luce), 0.), 34.), fr = pow(1. - abs(n.z), 2.);
  vec3 cielo = textureLod(u_b, fract(v_uv + n.xy * .5), 5.5).rgb;
  c = mix(c * (.82 + .18 * n.z), cielo * 1.2 + .08, clamp(fr * .75, 0., .7)) + sp * .75 * v_crepa * step(.004, length(n.xy));
  if (v_lato > .5) c = mix(vec3(.38, .56, .55) * (.45 + .7 * max(dot(n, luce), 0.)) + cielo * .3, vec3(1.), .06 + sp);
  float filo = (1. - smoothstep(0., .0021 + .0012 * v_crepa, v_filo)) * v_crepa * (1. - v_lato); c = mix(c, vec3(.93, .98, 1.) * (.62 + .5 * max(dot(n, luce), 0.)), filo * .72);
  o = vec4(c, v_via);
}`],
  telo: [TESTA + LENTE + `
layout(location = 0) in vec2 a_q; uniform float u_ombra; out vec2 v_uv; out vec3 v_n; out float v_via, v_alto;
vec3 posto(vec2 uv) {
  vec2 q = (uv - .5) * vec2(u_asp, 1.); float s = dot(q, u_verso) / (u_asp * abs(u_verso.x) + abs(u_verso.y)) + .5, tr = dot(q, vec2(-u_verso.y, u_verso.x));
  float u = clamp(u_p * 1.62 - (1. - s) * .56 - .06 * sin(tr * 3.1 + 1.), 0., 1.6), g = smoothstep(0., .3, u);
  float w = sin(tr * 8.5 + s * 3. + sin(s * 5. - u_p * 8.) * 1.1) * .62 + sin(s * 9. - u_p * 17. + tr * 2.2) * .5 + sin(tr * 19. - s * 6. + u_p * 6.) * .2 + sin(s * 23. - u_p * 29. - tr * 6.) * .12;
  float via = u * u * 1.55; vec3 p = vec3(q + u_verso * via, 0.);
  p.xy += vec2(-u_verso.y, u_verso.x) * (sin(s * 6. - u_p * 11.) * .05 - tr * .2 * g) * g * u_forza * 1.5;
  p.z = g * (.12 + u * .3) + w * g * .13 * (u_forza * 1.5 + .25); p.y -= g * u * .1; return p;
}
void main() {
  vec3 p = posto(a_q); float e = .006; vec3 dx = posto(a_q + vec2(e, 0.)) - p, dy = posto(a_q + vec2(0., e)) - p; v_n = normalize(cross(dx, dy)); v_uv = a_q; v_alto = p.z; v_via = 1.;
  if (u_ombra > 0.) { p.xy += vec2(.35, .5) * p.z * u_ombra; p.z = 0.; }
  gl_Position = lente(p);
}`, TESTA + `in vec2 v_uv; in vec3 v_n; in float v_via, v_alto; uniform float u_ombra; out vec4 o;
void main() {
  if (u_ombra > 0.) { o = vec4(0., 0., 0., .034 * smoothstep(0., .05, v_alto)); return; }
  vec3 n = normalize(v_n); bool dietro = n.z < 0.; if (dietro) n = -n; float piega = smoothstep(0., .02, abs(n.x) + abs(n.y));
  vec3 c = texture(u_a, v_uv).rgb; if (dietro) c = mix(c, u_tinta, .35) * .62; float l = dot(n, normalize(vec3(-.5, -.62, .6))) / .6; vec2 tr = v_uv * vec2(u_asp, 1.) * 620.;
  float trama = 1. + (sin(tr.x) * sin(tr.y)) * .018 * piega; vec3 luce = c * mix(1., clamp(.5 + .52 * l, .4, 1.14), piega) * trama;
  luce += pow(max(dot(reflect(vec3(0., 0., -1.), n), normalize(vec3(-.5, -.62, .6))), 0.), 9.) * .1 * piega * (c + .25); o = vec4(luce, 1.);
}`],
  diorama: [TESTA + LENTE + `
layout(location = 0) in vec2 a_q; uniform vec4 u_r; uniform vec3 u_occhio, u_piano; uniform float u_morbida; out vec2 v_q; out float v_w;
void main() {
  vec2 q = a_q; if (u_morbida > 0.) q = (q - .5) * (1. + u_morbida * 2. / u_r.zw) + .5;
  vec3 p = vec3((u_r.xy + q * u_r.zw - .5) * vec2(u_asp, 1.), u_piano.x); p.xy += u_piano.yz; p.z -= u_occhio.z; float s = sin(u_occhio.x), c = cos(u_occhio.x), t = sin(u_occhio.y), d = cos(u_occhio.y);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); p = vec3(p.x, d * p.y - t * p.z, t * p.y + d * p.z);
  v_q = q; float w = (F - p.z) / F; v_w = w; gl_Position = vec4(p.x * 2. / u_asp, -p.y * 2., 0., w);
}`, TESTA + `in vec2 v_q; in float v_w; uniform sampler2D u_s; uniform vec4 u_r; uniform float u_morbida, u_alfa, u_nebbia; out vec4 o;
void main() {
  float vicino = smoothstep(.06, .42, v_w);
  if (u_morbida > 0.) { vec2 d = max(abs(v_q - .5) - .5, 0.) * u_r.zw; vec2 i = max(.5 - abs(v_q - .5), 0.) * u_r.zw; float f = length(d) > 0. ? 1. - smoothstep(0., u_morbida, length(d)) : 1.; o = vec4(0., 0., 0., f * f * u_alfa * vicino * textureLod(u_s, clamp(v_q, 0., 1.), 4.).a); return; }
  vec4 c = texture(u_s, v_q); c.rgb = mix(c.rgb, textureLod(u_s, vec2(.5), 9.).rgb * .5, u_nebbia * c.a * .5); o = c * u_alfa * vicino;
}`],
};

export function creaNuovi(gl, { programma, trame }) {
  const fatti = {}, dati = {}; let campi = null, prova = null;
  const pr = (k, v, p) => (fatti[k] ||= (() => { const x = programma(v, p), u = {}; return { x, u: new Proxy({}, { get: (t, n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(x, 'u_' + n))) }) }; })());
  const usa = (k) => { const [v, p] = SHADER[k], x = pr(k, v, p); gl.useProgram(x.x); return x.u; };
  function campo(w, h) {
    if (campi?.w === w && campi.h === h) return campi;
    if (campi) { for (const r of campi.r) gl.deleteRenderbuffer(r); gl.deleteFramebuffer(campi.f); for (const x of campi.s) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } }
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f = gl.createFramebuffer(), r = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r);
    const s = [0, 1].map(() => {
      const t = gl.createTexture(), b = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f: b };
    });
    return (campi = { w, h, f, r: [r], s });
  }
  const comuni = (u, o, p, w, h) => {
    const g = (o.verso || 0) * Math.PI / 180, x = parseInt((o.tinta || '#ffffff').slice(1), 16);
    gl.uniform1i(u.a, 0); gl.uniform1i(u.b, 1); gl.uniform1i(u.d, 2); gl.uniform1f(u.p, p); gl.uniform1f(u.asp, w / h); gl.uniform1f(u.forza, o.forza); gl.uniform1f(u.grana, o.grana); gl.uniform1f(u.px, 1 / h);
    gl.uniform2f(u.c, o.x, o.y); gl.uniform2f(u.verso, Math.cos(g), Math.sin(g)); gl.uniform3f(u.tinta, (x >> 16) / 255, (x >> 8 & 255) / 255, (x & 255) / 255);
  };
  function pieno(k, o, p, w, h, altro) { const u = usa(k); comuni(u, o, p, w, h); altro?.(u); gl.bindVertexArray(prova ||= gl.createVertexArray()); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function fondo(o, p, w, h, buio) { const x = pr('fondo', PIENO, FONDO); gl.useProgram(x.x); comuni(x.u, o, p, w, h); gl.uniform1f(x.u.buio, buio); gl.bindVertexArray(prova ||= gl.createVertexArray()); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  const copia = (qui) => { const x = pr('copia', PIENO, TESTA + 'in vec2 v; out vec4 o; uniform int u_qui; void main() { o = vec4((u_qui == 0 ? texture(u_a, v) : texture(u_b, v)).rgb, 1.); }'); gl.useProgram(x.x); gl.uniform1i(x.u.a, 0); gl.uniform1i(x.u.b, 1); gl.uniform1i(x.u.qui, qui); gl.bindVertexArray(prova ||= gl.createVertexArray()); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  function scatti(n, w, h, disegna) {
    const c = campo(w, h), m = pr('media', PIENO, TESTA + 'in vec2 v; out vec4 o; uniform sampler2D u_s; void main() { o = texelFetch(u_s, ivec2(gl_FragCoord.xy), 0); }');
    gl.bindFramebuffer(gl.FRAMEBUFFER, c.s[1].f); gl.viewport(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.viewport(0, 0, w, h); disegna((i + .5) / n - .5);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, c.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, c.s[0].f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, n > 1 ? c.s[1].f : null); gl.useProgram(m.x); gl.uniform1i(m.u.s, 4); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, c.s[0].t); gl.bindVertexArray(prova ||= gl.createVertexArray());
      if (i) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (i + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } else gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
    }
    if (n > 1) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, c.s[1].t); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }
  const sopra = (pre) => { gl.enable(gl.BLEND); gl.blendFuncSeparate(pre ? gl.ONE : gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
  const lista = (dentro, passo, pezzi, ogni = 0) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, dentro, gl.STATIC_DRAW); let da = 0; for (const [i, n] of pezzi) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, passo * 4, da * 4); gl.vertexAttribDivisor(i, ogni); da += n; } return { a, b }; };
  const scarta = (x) => { if (x) { gl.deleteVertexArray(x.a); for (const b of [x.b, x.c]) if (b) gl.deleteBuffer(b); } };

  const griglia = document.createElement('canvas'), gx = griglia.getContext('2d', { willReadFrequently: true });
  const punti = (el, w, h) => { griglia.width = w; griglia.height = h; gx.imageSmoothingQuality = 'medium'; gx.drawImage(el, 0, 0, w, h); return gx.getImageData(0, 0, w, h).data; };

  const EFFETTI = {
    sciame({ a, b, o, p, w, h, chiave }) {
      const lato = Math.round(fra(o.grana, 2, 40) * 9), gh = w > h ? lato : Math.round(lato * h / w), gw = Math.round(gh * w / h), D = dati.sciame ||= {};
      if (D.chiave !== chiave || D.gw !== gw || D.gh !== gh) {
        if (D.gw !== gw || D.gh !== gh) D.giro = giroVicino(gw, gh);
        const verso = accoppia(punti(a, gw, gh).slice(), punti(b, gw, gh), D.giro), n = gw * gh, r = seme(3), alto = new Float32Array(n).map(() => r()), ord = new Uint32Array(n).map((_, i) => i).sort((x, y) => alto[x] - alto[y]), v = new Float32Array(n * 7);
        for (let k = 0; k < n; k++) { const i = ord[k], j = verso[i], c = k * 7; v[c] = (i % gw + .5) / gw; v[c + 1] = ((i / gw | 0) + .5) / gh; v[c + 2] = (j % gw + .5) / gw; v[c + 3] = ((j / gw | 0) + .5) / gh; v[c + 4] = alto[i]; v[c + 5] = r(); v[c + 6] = r(); }
        scarta(D.v); D.v = lista(v, 7, [[1, 4], [2, 3]], 1); D.v.c = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, D.v.c); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        Object.assign(D, { chiave, gw, gh, n });
      }
      scatti(w * h > 3e5 ? 5 : 1, w, h, (s) => {
        const q = fra(p + s * SCATTO / o.ms, 0, 1); fondo(o, q, w, h, .34);
        const u = usa('sciame'); comuni(u, o, q, w, h); gl.uniform2f(u.cella, 1 / gw, 1 / gh); sopra(); gl.bindVertexArray(D.v.a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, D.n);
      });
    },
    acqua({ o, p, w, h }) { pieno('acqua', { ...o, grana: 1 + Math.round((fra(o.grana, 2, 40) - 2) / 38 * 8) }, p, w, h); },
    tratto({ o, p, w, h }) { pieno('tratto', o, p, w, h); },
    mano({ o, p, w, h }) {
      const D = dati.mano ||= {}, t = o.traccia?.length ? o.traccia : TRACCIA, k = JSON.stringify(t) + [w, h, o.grana];
      if (D.k !== k) {
        if (D.t) { gl.deleteTexture(D.t); gl.deleteFramebuffer(D.f); }
        const S = stradaMano(t, w / h, .08 + fra(o.grana, 2, 40) / 40 * .5), x = pr('strada', PIENO, STRADA); D.k = k; D.t = gl.createTexture(); D.f = gl.createFramebuffer();
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, D.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const e of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, e, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, D.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, D.t, 0); gl.useProgram(x.x); gl.uniform1f(x.u.asp, w / h);
        gl.uniform3fv(x.u.pt, new Float32Array(S.punti.flat())); gl.uniform1i(x.u.n, S.punti.length); for (const e of ['mezzo', 'tutto', 'parte', 'oltre']) gl.uniform1f(x.u[e], S[e]);
        gl.bindVertexArray(prova ||= gl.createVertexArray()); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, D.t); pieno('mano', o, p, w, h, (u) => { gl.uniform1i(u.d, 3); gl.uniform2f(u.md, w, h); });
    },
    dentro({ o, p, w, h, porta }) {
      const asp = w / h, A = stringi(porta?.a || [fra(o.x - .15, 0, .7), fra(o.y - .15, 0, .7), .3, .3], asp), B = porta?.b ? stringi(porta.b, asp) : null;
      const vista = (q) => { const x = fra(q, 0, 1); return B ? (x < .5 ? [tuffo(A, dolce(x * 2) * 1), [0, 0, 1, 1]] : [A, tuffo(B, 1 - dolce(x * 2 - 1))]) : [tuffo(A, dolce(x)), [0, 0, 1, 1]]; };
      const d = .016, u0 = vista(p - d), u1 = vista(p + d), k = B ? fra((p - .46) / .08, 0, 1) : 0;
      if (B) { if (p < .5) { u0[1] = u1[1] = B; } else { u0[0] = u1[0] = A; } }
      pieno('dentro', o, p, w, h, (u) => { gl.uniform4fv(u.ra, u0[0]); gl.uniform4fv(u.ra2, u1[0]); gl.uniform4fv(u.rb, u0[1]); gl.uniform4fv(u.rb2, u1[1]); gl.uniform1f(u.k, k); gl.uniform1f(u.vivo, fra(p / .22, 0, 1)); gl.uniform4fv(u.buco, B ? [0, 0, 0, 0] : A); });
    },
    vetro({ o, p, w, h }) {
      const D = dati.vetro ||= {}, asp = w / h, quante = fra(o.grana, 2, 40), k = [o.x, o.y, asp, quante].join();
      if (D.k !== k) {
        const pezzi = schegge((o.x - .5) * asp, o.y - .5, asp, quante), v = [], metti = (x, y, z, filo, s, lato) => v.push(x, y, z, filo, s.gx, s.gy, s.l, lato, ...s.caso);
        pezzi.sort((x, y) => y.l - x.l + (y.caso[1] - x.caso[1]) * .3);
        for (const s of pezzi) for (let i = 0; i < s.poli.length; i++) {
          const a = s.poli[i], b = s.poli[(i + 1) % s.poli.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, alto = Math.abs((b[0] - a[0]) * (a[1] - s.gy) - (a[0] - s.gx) * (b[1] - a[1])) / l;
          metti(a[0], a[1], -1, 0, s, 1); metti(b[0], b[1], -1, 0, s, 1); metti(b[0], b[1], 1, 0, s, 1); metti(a[0], a[1], -1, 0, s, 1); metti(b[0], b[1], 1, 0, s, 1); metti(a[0], a[1], 1, 0, s, 1);
          metti(s.gx, s.gy, 1, alto, s, 0); metti(a[0], a[1], 1, 0, s, 0); metti(b[0], b[1], 1, 0, s, 0);
        }
        scarta(D.v); D.v = lista(new Float32Array(v), 12, [[0, 4], [1, 4], [2, 4]]); D.n = v.length / 12; D.k = k;
      }
      scatti(w * h > 3e5 ? 6 : 1, w, h, (s) => {
        const q = fra(p + s * SCATTO / o.ms, 0, 1); copia(1); const u = usa('vetro'); comuni(u, o, q, w, h); sopra(); gl.bindVertexArray(D.v.a);
        gl.uniform1f(u.ombra, 1); gl.drawArrays(gl.TRIANGLES, 0, D.n); gl.uniform1f(u.ombra, 0); gl.drawArrays(gl.TRIANGLES, 0, D.n);
      });
    },
    telo({ o, p, w, h }) {
      const D = dati.telo ||= {}, g = (o.verso || 0) * Math.PI / 180, k = Math.round((o.verso || 0) / 5);
      if (D.k !== k) {
        const nx = 96, ny = 54, celle = [], c = Math.cos(g), s = Math.sin(g), v = [];
        for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) celle.push([x / nx, y / ny]);
        celle.sort((a, b) => (a[0] * c + a[1] * s) - (b[0] * c + b[1] * s));
        for (const [x, y] of celle) { const X = x + 1 / nx, Y = y + 1 / ny; v.push(x, y, X, y, X, Y, x, y, X, Y, x, Y); }
        scarta(D.v); D.v = lista(new Float32Array(v), 2, [[0, 2]]); D.n = v.length / 2; D.k = k;
      }
      scatti(w * h > 3e5 ? 5 : 1, w, h, (s) => {
        const q = fra(p + s * SCATTO / o.ms, 0, 1); copia(1); const u = usa('telo'); comuni(u, o, q, w, h); gl.bindVertexArray(D.v.a); sopra();
        for (let x = .5; x < 1.5; x += .1) { gl.uniform1f(u.ombra, x); gl.drawArrays(gl.TRIANGLES, 0, D.n); } gl.uniform1f(u.ombra, 0); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, D.n);
      });
    },
    diorama({ o, p, w, h, strati }) {
      const D = dati.diorama ||= { t: [], v: lista(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2, [[0, 2]]) }, tutti = [strati?.a, strati?.b].flatMap((l, qui) => (l?.length ? l : [{ r: [0, 0, 1, 1] }]).map((x, i) => ({ ...x, i, qui })));
      gl.activeTexture(gl.TEXTURE5);
      tutti.forEach((x, i) => { if (!x.tela) return; x.t = D.t[i] ||= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x.tela); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); });
      const LONTANO = 2.6, passo = .3 * (.5 + o.forza);
      scatti(w * h > 3e5 ? 6 : 1, w, h, (s) => {
        const q = fra(p + s * SCATTO / o.ms, 0, 1), via = dolce((q - .22) / .66), giro = Math.sin(Math.PI * dolce(q * 1.02)), apre = dolce(q / .3), chiude = 1 - dolce((q - .7) / .3), g = (o.verso || 0) * Math.PI / 180;
        fondo(o, q, w, h, .42); const u = usa('diorama'); comuni(u, o, q, w, h); gl.uniform1i(u.s, 5); sopra(true); gl.bindVertexArray(D.v.a);
        const occhio = [giro * .52 * o.forza * 1.6 * Math.cos(g), -giro * .3 * o.forza * 1.4 * Math.sin(g) - giro * .1, -via * LONTANO + Math.sin(Math.PI * dolce(q / .5)) * (q < .5 ? .34 : 0)];
        gl.uniform3fv(u.occhio, occhio); gl.activeTexture(gl.TEXTURE5);
        const conZ = tutti.map((x) => ({ x, z: x.qui ? -LONTANO + x.i * passo * chiude : x.i * passo * apre })).sort((m, n) => m.z - n.z);
        for (const { x, z } of conZ) {
          if (!x.qui && q > .92) continue;
          const r = x.r, alfa = x.qui ? fra((q - .06) / .2, 0, 1) : 1 - fra((q - .72) / .2, 0, 1); gl.uniform4fv(u.r, r); gl.uniform1f(u.nebbia, x.qui ? 1 - via : 0);
          const alto = x.i * (x.qui ? chiude : apre);
          gl.bindTexture(gl.TEXTURE_2D, x.t || trame[x.qui]);
          if (alto > .02) { gl.uniform3f(u.piano, z - passo * .9 * Math.min(1, alto), .012 * alto, .02 * alto); gl.uniform1f(u.morbida, .05); gl.uniform1f(u.alfa, .34 * alfa * Math.min(1, alto)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
          gl.uniform3f(u.piano, z, 0, 0); gl.uniform1f(u.morbida, 0); gl.uniform1f(u.alfa, alfa); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
    },
  };
  return {
    scalda(k) { usa(k); if (k === 'mano') pr('strada', PIENO, STRADA); if (k === 'sciame' || k === 'diorama') pr('fondo', PIENO, FONDO); },
    disegna(k, cosa) { const { p } = cosa; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cosa.w, cosa.h); if (p <= 0 || p >= 1) copia(p >= 1 ? 1 : 0); else EFFETTI[k](cosa); gl.disable(gl.BLEND); gl.bindVertexArray(null); },
  };
}
export const TRACCIA = Object.freeze([[-.1, .16], [.3, .06], [.7, .09], [1.1, .05], [1.12, .27], [.7, .32], [.3, .28], [-.1, .36], [-.12, .55], [.3, .5], [.7, .54], [1.1, .48], [1.12, .7], [.7, .76], [.3, .71], [-.1, .8], [-.12, .96], [.4, .93], [1.1, .97]].map(Object.freeze));
