// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const TESTA = `precision highp float;
uniform vec2 R; uniform float T, S, V, LL, LF; uniform vec3 P, A, B, C, D, N; uniform vec4 Z; uniform sampler2D F; uniform vec2 K; uniform vec2 G;
float h1(float n){ return fract(sin(n * 91.3458) * 47453.5453); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
float sm(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
mat2 giro(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float stelle(vec2 p, float f, float soglia){ vec2 q = p * f, i = floor(q); float h = h2(i); if (h < soglia) return 0.; vec2 o = .2 + .6 * vec2(h2(i + 7.7), h2(i + 3.1)); float d = length(fract(q) - o); return sm(.11, 0., d) * (.45 + .55 * sin(T * (.4 + h2(i + 1.3)) + h * 90.)) * (.35 + .65 * h2(i + 9.)); }
`;
const CODA = `
float inLin(float c){ return c <= .03928 ? c / 12.92 : pow((c + .055) / 1.055, 2.4); }
float inS(float c){ return c <= .0030348 ? c * 12.92 : 1.055 * pow(c, 1. / 2.4) - .055; }
float tetto(float y, float k){ float m = k * .5; return y < m ? y : m + m * (1. - exp(-(y - m) / m)); }
void main(){
  vec2 u = gl_FragCoord.xy / R, p = gl_FragCoord.xy / R.y;
  vec3 c = clamp(mondo(u, p), 0., 1.);
  float sx = Z.x > G.x + .004 ? clamp((Z.x - u.x) / (Z.x - G.x), 0., 1.) : 0., dx = G.y > Z.y + .004 ? clamp((u.x - Z.y) / (G.y - Z.y), 0., 1.) : 0.;
  float fuori = sm(0., .8, max(sx, dx)) * step(G.x, u.x) * step(u.x, G.y) * sm(Z.w, Z.w - .06, u.y);
  vec3 l = vec3(inLin(c.r), inLin(c.g), inLin(c.b));
  float y = dot(l, vec3(.2126, .7152, .0722)), k = mix(LL, LF, fuori);
  if (S > .5) l *= tetto(y, k) / max(y, 1e-5); else l = 1. - (1. - l) * tetto(1. - y, 1. - k) / max(1. - y, 1e-5);
  c = vec3(inS(l.r), inS(l.g), inS(l.b));
  gl_FragColor = vec4(c + (h2(gl_FragCoord.xy) - .5) / 255., 1);
}`;

const PIASTRA = `
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec2 quadro(vec2 u, vec2 fuoco){ float a = R.x / R.y / (16. / 9.); vec2 s = a > 1. ? vec2(1., 1. / a) : vec2(a, 1.); return (u * s + (1. - s) * fuoco) * .976 + .012; }
float lastra(vec2 q, float c, float r){ q = clamp(q, K, 1. - K); return texture2D(F, vec2((q.x + c) * .5, (3. - r - 1. + q.y) / 3.)).r; }
float hdr(float v){ v = pow(v, 2.2); return v / (1. - min(v, .985)); }
float piana(vec2 q, float c, float r){ float v = lastra(q, c, r), a = 6.28318 * h2(gl_FragCoord.xy), l = .004 + .014 * h2(gl_FragCoord.yx + 7.); vec2 d = vec2(cos(a), sin(a)) * l, e = vec2(-d.y, d.x); vec4 g = vec4(lastra(q + d, c, r), lastra(q - d, c, r), lastra(q + e, c, r), lastra(q - e, c, r)), s = abs(g - v); return mix(dot(g, vec4(.25)), v, sm(.010, .022, max(max(s.x, s.y), max(s.z, s.w)))); }
float amb(vec2 q){ return hdr(piana(q, 0., 0.)); }
float calde(vec2 q){ return hdr(lastra(q, 1., 0.)); }
float altre(vec2 q){ return hdr(lastra(q, 0., 1.)); }
float giorno(vec2 q){ return hdr(piana(q, 1., 1.)); }
float cieloQ(vec2 q){ return 1. - lastra(q, 0., 2.); }
float vicino(vec2 q){ return lastra(q, 1., 2.); }
vec2 respiro(vec2 q){ return q + (vicino(q) - .3) * vec2(sin(T * .09), .5 * sin(T * .07 + 1.)) * .007; }
vec3 pellicola(vec3 x){ x *= .82; return pow(clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
vec3 lume(vec3 c, float f){ c = lin(c); float y = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(y), c, .9) / max(y, .12) * .34; return c * f + vec3(1., .96, .9) * max(f - 1.4, 0.) * .1; }
vec3 notte(vec3 c, float quanto){ c = lin(c); float y = dot(c, vec3(.2126, .7152, .0722)); return mix(vec3(1.), c / max(y, .02), quanto); }
vec3 chiara(float g, vec3 tinta, float quanto){ g = clamp(g, 0., 1.15); vec3 fondo = lin(mix(P * .56, D, .17)), mezzo = lin(mix(mix(P, tinta, quanto), vec3(1.), .12)), cima = lin(mix(mix(P, tinta, quanto * .3), vec3(1.), .72)); vec3 c = g < .5 ? mix(fondo, mezzo, sm(0., .5, g)) : mix(mezzo, cima, sm(.5, 1.1, g)); return pow(c, vec3(1. / 2.2)); }
`;

const SCENE = {
  citta: `
vec3 mondo(vec2 u, vec2 p){
  vec2 q = respiro(quadro(u, vec2(.5, .42))); float riva = .325, acqua = sm(riva, riva - .01, q.y), giu = clamp((riva - q.y) / riva, 0., 1.);
  float o = vn(vec2(q.x * 34. + T * .22, q.y * (300. - 170. * giu) + T * .7)) - .5; q += acqua * vec2(o * .011, o * .004) * (.25 + giu);
  if (S < .5) { float ci = cieloQ(q), al = sm(.32, 1., q.y); vec3 c = chiara(giorno(q), mix(mix(A, D, al * ci + (1. - ci) * .5), D, acqua * .6), .34); return c * mix(vec3(1.), mix(A, vec3(1.), .4), clamp(calde(q) * .45 * V, 0., .6)); }
  vec2 cella = floor(q * vec2(300., 190.)); float h = h2(cella), t = T * (.01 + .02 * h) + h * 50., vive = mix(h2(vec2(floor(t), h * 91.)), h2(vec2(floor(t) + 1., h * 91.)), sm(.96, 1., fract(t))); vive = mix(mix(.35, 1.15, sm(.16 - .16 * V, .3 - .1 * V, vive)), 1., acqua);
  float ci = cieloQ(q), alone = sm(.34, .95, q.y); vec3 aria = mix(notte(mix(A, B, .4), .85) * .15, notte(N, .8) * .042, alone);
  vec3 c = amb(q) * (ci * aria * 2.2 + (1. - ci) * notte(mix(D, N, .5), .7) * .10);
  c += lume(A, calde(q) * vive * (1.05 + .7 * V)) + lume(mix(mix(mix(A, vec3(1.), .45), C, step(.869, q.x) * step(q.x, .902)), B, step(.763, q.x) * step(q.x, .816)), altre(q) * vive * (.42 + .7 * V));
  c += ci * lin(vec3(.8, .88, 1.)) * stelle(p + vec2(T * .0005, 0.), 46., .955) * sm(.5, .95, u.y) * .35;
  return pellicola(c);
}`,
  orbita: `
vec3 mondo(vec2 u, vec2 p){
  vec2 q = quadro(u, vec2(.62, .5)); vec2 cu = p + vec2(T * .0007, T * .0002); q += (vicino(q) - .3) * vec2(sin(T * .05), .6 * sin(T * .04 + 1.)) * .012; float ci = cieloQ(q);
  float via = exp(-pow((p.y - .16 - p.x * .5) * 2.6, 2.)), po = fb(cu * 3. + 2.), pf = fb(cu * 11. + 7.), buio = sm(.42, .7, fb(cu * 5.5 + 13.));
  if (S < .5) { vec3 c = mix(P, mix(D, vec3(1.), .55), .3 * via * po + .08), t0 = c; t0 -= (stelle(cu, 40., .93) + stelle(cu + 3., 90., .95) * .6) * .28 * (1. - C) * ci;
    float l = giorno(q), pia = sm(.004, .05, calde(q)); vec3 tn = mix(D, A, pia), g = mix(mix(P, tn, mix(.34, .52, pia)) * .90, mix(mix(P, tn, .06), vec3(1.), .8), sm(.10, 1.02, l)); return mix(mix(c * mix(vec3(.93), D, .05), g, sm(.02, .20, l)), t0, ci); }
  float st = 0.; for (int i = 0; i < 3; i++) { float k = float(i), f = 34. + 44. * k; vec2 z = cu * f, id = floor(z); float h = h2(id + k * 31.); vec2 o = .15 + .7 * vec2(h2(id + 7.7), h2(id + 3.1)); st += step(.90 - .16 * via * po, h) * exp(-dot(fract(z) - o, fract(z) - o) * 190.) * (.05 + .95 * pow(h2(id + 5.), 7.)) * (.8 + .2 * sin(T * (.5 + h) + h * 40.)) * (1.9 - .5 * k); }
  vec3 c = ci * (lin(vec3(.86, .92, 1.)) * st + via * (po * .7 + pf * .5) * (1. - .8 * buio) * mix(notte(D, .75), notte(A, .6), po) * .035 + notte(P, .8) * .003);
  c += notte(mix(A, vec3(1.), .25), .75) * calde(q) * .62 + notte(mix(D, vec3(1.), .45), .55) * amb(q) * (.62 + .2 * V);
  float fu = h1(floor(T * 1.7)) ; c += lume(C, altre(q) * (.55 + .9 * V + .8 * step(.8, fu) * h1(floor(T * 11.))));
  float gc = floor(T / 11.), ft = fract(T / 11.) * 5.5; vec2 dir = normalize(vec2(-1., -.4)), z = p - vec2(h1(gc) * R.x / R.y, .8 + .3 * h1(gc + 4.)) - dir * ft; float lu = dot(z, -dir), la = abs(dot(z, vec2(-dir.y, dir.x)));
  c += ci * step(0., lu) * exp(-lu * 11.) * exp(-la * la * 900000.) * step(ft, 1.7) * step(.45 - .45 * V, h1(gc + 8.)) * .9;
  return pellicola(c);
}`,
  abisso: `
vec3 mondo(vec2 u, vec2 p){
  vec2 q = quadro(u, vec2(.12, .5)); float bat = sin(T * .8 + q.x * 7.), giu = 1. - q.y; q += vec2(sin(T * .55 + q.y * 9. + q.x * 3.) * .0042 * (.3 + giu), bat * .0032 * (.6 + .5 * sin(q.x * 5. + 1.)));
  vec2 so = p - vec2(R.x / R.y * .74, 1.5); float a = atan(so.x, -so.y), ra = vn(vec2(a * 11. + T * .04, T * .03)) * vn(vec2(a * 27. - T * .05, 3.)) * pow(u.y, 1.6);
  float ne = 0.; for (int i = 0; i < 3; i++) { float k = float(i), f = 9. + 9. * k; vec2 z = p * f + vec2(sin(T * .07 + k) * .9 + k * 5., T * (.10 + .05 * k) + k * 3.), id = floor(z); float h = h2(id + k * 17.), r = .015 + .05 * pow(h2(id + 9.), 3.) * (3. - k) * .6; vec2 o = .2 + .6 * vec2(h2(id + 3.), h2(id + 8.)); ne += step(.62, h) * sm(r, r * .35, length(fract(z) - o)) * (.03 + .16 * h2(id + 1.)) / (1. + 9. * r * (3. - k)); }
  float k = calde(q), l = altre(q), m = amb(q);
  if (S < .5) { vec3 c = chiara(.40 + .60 * giorno(q) - .16 * giu * giu, mix(A, D, .16), .46); c *= mix(vec3(1.), A * .46 + .24, (.92 * (1. - exp(-k * 1.9)))); c *= mix(vec3(1.), D * .44 + .22, (.94 * (1. - exp(-l * 2.6)))); return c + ra * .10 - ne * .25; }
  vec3 c = notte(mix(A, D, .35), .9) * (m * m * .62 + m * .055) + notte(A, .6) * ra * (.05 + .03 * V) + ne * notte(mix(A, vec3(1.), .5), .5) * .35;
  c += lume(mix(A, vec3(1.), .16), k * (.85 + .35 * V) * (.94 + .06 * bat)) + lume(mix(D, vec3(1.), .1), l * (.62 + .4 * V));
  return pellicola(c);
}`,
  tavola: `
vec3 mondo(vec2 u, vec2 p){
  float H = R.x / R.y; vec3 ink = S > .5 ? mix(P, vec3(1), .93) : vec3(.05), c = P; vec2 f = vec2(H * .8, .56), o = p - f; float r = length(o * vec2(.8, 1.)), a = atan(o.y, o.x);
  float t = floor(T * 3.) * .7 * step(.5, V) + T * .01, n = 0.;
  for (int i = 0; i < 2; i++) { float fr = i == 0 ? 66. : 131., id = floor((a / 6.28318 + .5) * fr + t * (i == 0 ? .16 : -.11)), g = fract((a / 6.28318 + .5) * fr + t * (i == 0 ? .16 : -.11)), h = h1(id + float(i) * 57.); float da = .3 + .5 * h, sp = (.1 + .4 * h1(id + 9.)) * sm(da, da + .75, r); float px = fr / (3.14159 * max(r, .05) * R.y); n = max(n, step(.3, h) * sm(sp + px, max(sp - px, 0.), abs(g - .5) * 2.) * min(1., sp / px) * step(da, r)); }
  float campo = fb(p * 1.7 + vec2(T * .01, -T * .006)), gr = sm(.35, 1.05, campo + (1. - u.y) * .5 - .12 + .1 * sin(T * .1));
  vec2 q = giro(.7854) * p * 84.; float pun = length(fract(q) - .5); float ret = sm(.02, -.06, pun - gr * .62);
  c = mix(c, S > .5 ? mix(P, ink, .3) : mix(P, ink, .26), ret); c = mix(c, ink, n * (S > .5 ? .8 : .88));
  vec2 z = giro(-.3) * (p - vec2(H * .8, .3)); float px = 1.2 / R.y, bo = z.y - .05 * sin(z.x * 3.1 + 1.) - .012 * sin(z.x * 9. + 2.), largo = .080 + .022 * vn(vec2(z.x * 4., 1.)) - .030 * sm(-.2, -1., z.x), j = bo / largo;
  float filo = vn(vec2(j * 34. + 60., z.x * 1.6 + 4.)) * .62 + vn(vec2(j * 88. + 20., z.x * 5. + 7.)) * .38, fine = -.62 - .44 * vn(vec2(j * 21. + 9., 3.)) - .10 * vn(vec2(j * 70., 8.)), secco = sm(.35, -.95, z.x) * .60 + .26 * pow(abs(j), 3.) + .20 * sm(.55, 1., vn(vec2(z.x * 2.3 + 5., j * 1.4 + 3.)));
  float orlo = 1. + .10 * (vn(vec2(z.x * 26., step(0., j) * 9.)) - .5) + .05 * (vn(vec2(z.x * 90., step(0., j) * 5.)) - .5), carta = .10 * (vn(p * 210.) - .5);
  float pen = sm(px, -px, (abs(j) - orlo) * largo) * sm(-.03, .03, filo + .10 - secco * .82 + carta) * sm(-px, px * 3., z.x - fine);
  c = mix(c, A, pen);
  for (int i = 0; i < 26; i++) { float k = float(i), m = pow(h1(k + 80.), 5.), lato = step(.5, h1(k + 13.)) * 2. - 1., x = -.75 + 1.5 * h1(k), y = .05 * sin(x * 3.1 + 1.) + lato * (.10 + .20 * h1(k + 40.) * h1(k + 41.)), an = lato * (.5 + .9 * h1(k + 5.)); vec2 s = giro(-an) * (z - vec2(x, y)); float al = 1. + 2.4 * h1(k + 22.) * (1. - m), ra = .0016 + .015 * m; s.x /= al; s.y *= 1. + .5 * clamp(s.x / ra, -1., 1.) * (1. - m); float d = length(s) - ra * (1. + .22 * (vn(vec2(atan(s.y, s.x) * 1.6 + 9., k)) - .5)); c = mix(c, A, sm(px, -px, d)); }
  float bordo = min(min(u.x * H, (1. - u.x) * H), min(u.y, 1. - u.y)); return mix(c, c, step(0., bordo));
}`,
  lanterne: `
vec3 botto(vec2 p, float k, out vec3 lampo){
  float d = 7.5, t0 = T / d + h1(k), g = floor(t0), t = fract(t0) * d - 1.1, H = R.x / R.y, sal = h1(g * 5.3 + k), px = 1. / R.y; lampo = vec3(0.); if (h1(g * 3.1 + k) > .40 + .60 * V || t > 3.6) return lampo;
  vec2 o = vec2(H * (.37 + .28 * h1(g + k)), .80 + .13 * h1(g + k + 2.)), z = p - o; float salice = step(.62, h1(g * 2.7 + k)), rag = mix(.15 + .09 * sal, .19 + .07 * sal, salice);
  vec3 tin = mix(A, mix(B, D, step(.6, h1(g + 7.))), step(.35, h1(g + 1.))), col = lin(mix(tin, vec3(1.), .08)), oro = vec3(1., .46, .13), c = vec3(0.); col = pow(col / max(max(col.r, col.g), col.b), vec3(1.5));
  if (t < 0.) { float su = (t + 1.1) / 1.1, y = -.42 * pow(1. - su, 1.7), x = .012 * sin(su * 9. + g) * (1. - su); vec2 e = z - vec2(x, y); float coda = exp(-abs(e.x + .006 * sin(e.y * 90.)) / (px * .9)) * exp(e.y * 26.) * step(e.y, 0.) * (.35 + .65 * h2(floor(vec2(e.y * 260., T * 24.)))); return oro * (coda * .55 + exp(-dot(e, e) / (px * px * 5.)) * 1.6) * sm(0., .25, su); }
  float ap = 1. - exp(-t * mix(3.4, 2.3, salice)), RR = rag * ap, eta = t / mix(2.1, 3.3, salice), luce = pow(max(1. - eta, 0.), 1.5), r0 = length(z); lampo = mix(vec3(1.), col, .6) * exp(-t * 5.) ;
  if (r0 > rag * 1.7) return col * exp(-r0 * r0 * 26.) * luce * .012;
  z.y += (.030 + .032 * salice) * t * t * pow(clamp(r0 / max(RR, .001), 0., 1.3), 1.6); float r = length(z), an = atan(z.y, z.x) / 6.28318 + .5;
  for (int i = 0; i < 8; i++) {
    float n = float(i), q = floor(9. + 40. * sin((n + .6) / 8. * 1.5708)), giro0 = h1(n * 7. + g + k), a = (an + giro0) * q, id = floor(a);
    for (int m = -1; m < 2; m++) {
      float w = mod(id + float(m), q), h = h2(vec2(w, n * 13. + g)), h3 = h2(vec2(w + 40., n + g * 3.)), da = (a - (id + float(m)) - .5 - .75 * (h - .5)) / q * 6.28318 * r, te = RR * sin((n + h2(vec2(w + 9., n * 5. + g))) / 8. * 1.5708) * (.90 + .16 * h3), co = te * mix(.16 + .52 * sm(.15, .8, eta) * (.5 + .5 * h), .05, salice), x = clamp((r - co) / max(te - co, .0005), 0., 1.);
      float gr = px * (.55 + .5 * h3), filo = exp(-da * da / (gr * gr)) * step(co, r) * step(r, te), brilla = mix(1., step(.52, h2(vec2(floor(r * 330.), w + floor(T * 11. + h * 9.)))) * 1.9, clamp(eta * 1.6 - .15 + .5 * salice * (1. - x), 0., 1.));
      float vita = luce * (.45 + .9 * h) * step(eta, .62 + .38 * h3); vec3 to = mix(oro * .55, mix(col, vec3(1., .93, .82), sm(.80, 1., x) * (1. - eta) * .8), mix(sm(.05, .75, x), sm(.55, 1., x) * .5, salice));
      vec2 te2 = vec2(da, r - te); c += to * filo * pow(x, 1.25) * brilla * vita * 2.3 + mix(col, vec3(1.), .45) * exp(-dot(te2, te2) / (px * px * 1.1)) * vita * 1.5 * (1. - .7 * eta) + to * exp(-dot(te2, te2) / (px * px * 110.)) * vita * .11;
    }
  }
  float fumo = vn(z * 26. + vec2(T * .15, g)) * vn(z * 11. - T * .06);
  c *= sm(1.34, 1.16, r0 / max(RR, .001));
  return c * (.75 + .35 * V) + col * exp(-r * r / (rag * rag * .5)) * (.09 * luce + .22 * fumo * luce) + vec3(1., .94, .84) * exp(-r * r / (.0009 + .004 * t)) * exp(-t * 7.) * 1.6;
}
vec3 mondo(vec2 u, vec2 p){
  vec2 q = quadro(u, vec2(.5, .74)); q.x = 1. - q.x; float su = sm(.45, .9, q.y); q.x += su * (vn(vec2(q.x * 7., T * .35)) - .5) * .0026; q = respiro(q);
  float ci = cieloQ(q), tr = .90 + .20 * vn(vec2(q.x * 9. + q.y * 5., T * 1.3));
  if (S < .5) { vec3 c = chiara(pow(giorno(q), .62) * 1.04, mix(mix(A, B, .5), P, .5 * ci), .30); return c * mix(vec3(1.), mix(A, vec3(1.), .25), clamp(calde(q) * .42, 0., .72)) * mix(vec3(1.), mix(D, vec3(1.), .25), clamp(altre(q) * .42, 0., .72)); }
  vec3 c = amb(q) * mix(notte(mix(D, N, .5), .7) * .16, mix(notte(mix(A, C, .4), .8) * .22, notte(N, .8) * .10, sm(.62, 1., q.y)), ci);
  vec3 l1 = vec3(0.), l2 = vec3(0.), l3 = vec3(0.); vec3 bo = botto(p, 1., l1) + botto(p, 2., l2) + botto(p, 5., l3); l1 += l3; c += (amb(q) * .30 + ci * .012) * (l1 + l2) * (.35 + .65 * V); c += ci * bo + ci * stelle(p, 40., .95) * sm(.7, 1., q.y) * .25;
  c += lume(mix(A, B, .35), pow(calde(q), .66) * tr * (1.22 + .4 * V)) + lume(mix(B, D, .25), pow(altre(q), .66) * tr * (1.10 + .45 * V));
  return pellicola(c);
}`,
  aurora: `
vec3 drappo(vec2 q){
  vec3 rd = normalize(vec3((q.x - .46) * 1.78, (q.y - .33) * .95 + .02, .78)), c = vec3(0.); float da = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584))) + .7 * h2(gl_FragCoord.xy));
  for (int i = 0; i < 32; i++) {
    float k = (float(i) + da) / 32., h = 1. + k * .85; vec2 g = rd.xz * h / (rd.y + .10) * .34; g.y -= T * .006;
    float on = 1.9 * (vn(vec2(g.y * 1.5 - T * .010, 3. + T * .006)) - .5) + .34 * (vn(vec2(g.y * 5.2 + T * .025, 8.)) - .5), v = g.x - .10 - on, v2 = g.x + .95 - on * .7, v3 = g.x - 1.25 - on * 1.2;
    float nastro = exp(-v * v * 380.) + .50 * exp(-v2 * v2 * 260.) + .40 * exp(-v3 * v3 * 260.) + .05 * exp(-v * v * 9.), raggi = .22 + .95 * pow(vn(vec2(g.y * 24. + g.x * 46. + T * .10, 2.)), 1.4) * (.5 + 1. * vn(vec2(g.y * 61. + g.x * 137. - T * .12, 5.))), piega = .35 + .65 * sm(.25, .75, vn(vec2(g.y * 1.1 + 1.7, T * .02))), su = exp(-k * 2.9) * sm(0., .05, k);
    c += (lin(A) * exp(-k * 1.2) * 1.7 + lin(D) * sm(.30, .9, k) * 2.0 + vec3(.22) * exp(-k * 14.)) * nastro * raggi * piega * su;
  }
  return c * .30 * sm(-.01, .10, rd.y) + lin(A) * .018 * exp(-pow((q.y - .60) * 4., 2.));
}
vec3 mondo(vec2 u, vec2 p){
  vec2 q = quadro(u, vec2(.5, .5)); q += (vicino(q) - .2) * vec2(sin(T * .06), 0.) * .004; float riva = .342, acqua = sm(riva, riva - .008, q.y), giu = clamp((riva - q.y) / riva, 0., 1.);
  float o = vn(vec2(q.x * 22. + T * .15, q.y * (320. - 220. * giu) + T * .5)) - .5; q += acqua * vec2(o * .006, o * .006) * (.2 + giu); float ci = cieloQ(q);
  if (S < .5) { vec3 c = chiara(pow(giorno(q), .8), mix(A, D, .5), .30); return ci > .02 ? mix(c, mix(A, vec3(1.), .35), clamp(dot(drappo(q), vec3(.5)), 0., .6) * ci) : c; }
  vec2 sp = vec2(q.x + o * .03 * giu, riva + (riva - q.y) * 1.02); float cs = cieloQ(sp); vec3 dr = vec3(0.); if (ci > .02) dr = drappo(q) * ci; else if (acqua * cs > .02) dr = drappo(vec2(sp.x, sp.y + o * .05)) * cs * acqua * (.62 - .30 * giu);
  vec3 c = amb(q) * mix(notte(mix(P, D, .1), .8) * .13, notte(P, .95) * .09, ci) + notte(A, .55) * pow(calde(q), .85) * .34 * (1. - ci) * (.85 + .15 * sin(T * .3)) * (.8 + .5 * V) + lume(mix(B, vec3(1., .75, .42), .6), altre(q) * .9);
  c += dr * (.80 + .45 * V) + (ci + cs * acqua * .35) * lin(vec3(.85, .92, 1.)) * (stelle(vec2(q.x * 1.78, acqua > .5 ? sp.y : q.y), 44., .93) + .6 * stelle(vec2(q.x * 1.78, q.y) + 4., 90., .95)) * .34;
  return pellicola(c);
}`,
  pioggia: `
vec3 rivoli(vec2 p, float f, float vel){
  float col = floor(p.x * f), h = h1(col + f), y = p.y + T * vel * (.6 + .8 * h) + h * 9.; float riga = floor(y * .9), t = fract(y * .9), n = h2(vec2(col, riga)); if (n < .55) return vec3(0.);
  float cx = (col + .5 + (n - .775) * 1.1 + .10 * sin(p.y * 19. + n * 40.) + .05 * sin(p.y * 47.)) / f, gy = .22, r = .0062 + .0045 * n; vec2 d = vec2((p.x - cx) / r, (t - gy) / .9 / (r * 1.45)); float te = length(d), go = sm(1., .72, te); float sc = step(gy, t) * sm(.0034, .0012, abs(p.x - cx)) * sm(1., .3, t) * step(.45, vn(vec2(col, p.y * 130.)));
  return vec3(-d * go * .055 - vec2((p.x - cx) * 5., 0.) * sc, clamp(go + sc * .6, 0., 1.));
}
vec3 mondo(vec2 u, vec2 p){
  vec2 q = quadro(u, vec2(.5, .5)); vec3 g = rivoli(p, 6.5, .035) + rivoli(p + 3.7, 11., .024); q += g.xy; float k = calde(q), l = altre(q), m = amb(q), lustro = pow(clamp(dot(g.xy * 14., normalize(vec2(-.5, -.8))), 0., 1.), 3.);
  if (S < .5) { vec3 c = chiara(pow(giorno(q), .72), mix(A, D, .5), .26); c = mix(c, mix(A, vec3(1.), .62), clamp(k * .34, 0., .62)); c = mix(c, mix(D, vec3(1.), .62), clamp(l * .30, 0., .55)); return c * (1. - .10 * g.z) + lustro * .3; }
  vec3 c = m * notte(mix(D, N, .4), .75) * .10 + lume(A, k * (.30 + .12 * V)) + lume(mix(D, C, .35), l * (.30 + .12 * V));
  return pellicola(c * (1. + .25 * g.z) + lustro * .10);
}`,
};
export const MONDI = Object.keys(SCENE);
const LASTRE = {
  citta: ['/img/mondi/citta.webp', '/img/mondi/citta-saggio.webp'],
  orbita: ['/img/mondi/orbita.webp', '/img/mondi/orbita-saggio.webp'],
  abisso: ['/img/mondi/abisso.webp', '/img/mondi/abisso-saggio.webp'],
  lanterne: ['/img/mondi/lanterne.webp', '/img/mondi/lanterne-saggio.webp'],
  aurora: ['/img/mondi/aurora.webp', '/img/mondi/aurora-saggio.webp'],
  pioggia: ['/img/mondi/pioggia.webp', '/img/mondi/pioggia-saggio.webp'],
};
const FERMO = 41.7, FPS = 30;
const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0, 1); }';
const terna = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

function pittore(tela, { severo = true, saggio = false, arrivata = () => {} } = {}) {
  const gl = tela.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: severo, preserveDrawingBuffer: false });
  if (!gl) return null;
  const fatti = new Map(), buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const programma = (nome) => {
    if (fatti.has(nome)) return fatti.get(nome);
    const pezzo = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const p = gl.createProgram(), f = pezzo(gl.FRAGMENT_SHADER, TESTA + (LASTRE[nome] ? PIASTRA : '') + SCENE[nome] + CODA);
    gl.attachShader(p, pezzo(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    let out = null;
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) { const u = {}; for (const k of ['R', 'T', 'S', 'V', 'LL', 'LF', 'P', 'A', 'B', 'C', 'D', 'N', 'Z', 'G', 'F', 'K']) u[k] = gl.getUniformLocation(p, k); out = { p, u }; }
    else if (!gl.isContextLost()) console.error('mondo', nome, gl.getShaderInfoLog(f));
    fatti.set(nome, out); return out;
  };
  const lastre = new Map(), largo = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 4096);
  const carica = async (nome) => {
    const im = new Image(); im.src = LASTRE[nome][saggio ? 1 : 0]; await im.decode(); if (gl.isContextLost()) return null;
    let da = im; const k = largo / Math.max(im.naturalWidth, im.naturalHeight); if (k < 1) { da = document.createElement('canvas'); da.width = Math.floor(im.naturalWidth * k); da.height = Math.floor(im.naturalHeight * k); da.getContext('2d').drawImage(im, 0, 0, da.width, da.height); }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, da);
    for (const [q, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, q, v);
    return { t, orlo: [1.5 / (da.width || im.naturalWidth), 2.25 / (da.height || im.naturalHeight)] };
  };
  const lastra = (nome) => {
    if (!LASTRE[nome]) return true;
    if (!lastre.has(nome)) { const c = { pronta: carica(nome).catch(() => null).then((l) => { c.l = l; if (l) arrivata(nome); else setTimeout(() => { lastre.delete(nome); arrivata(nome); }, 30000); return !!l; }) }; lastre.set(nome, c); }
    return lastre.get(nome).l || null;
  };
  return {
    gl,
    attendi: (nome) => { lastra(nome); return lastre.get(nome)?.pronta ?? Promise.resolve(true); },
    pronta: (nome) => !!lastre.get(nome)?.l,
    solo(nome) { for (const [k, c] of lastre) if (k !== nome && c.l) { gl.deleteTexture(c.l.t); lastre.delete(k); } },
    disegna(nome, { T, V, S, colori, zona, lati, buio, luce }) {
      const l = lastra(nome), q = l && programma(nome); if (!q) return false;
      const { u } = q; gl.viewport(0, 0, tela.width, tela.height); gl.useProgram(q.p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(u.R, tela.width, tela.height); gl.uniform1f(u.T, T); gl.uniform1f(u.S, S ? 1 : 0); gl.uniform1f(u.V, V); gl.uniform1f(u.LL, buio); gl.uniform1f(u.LF, luce); gl.uniform4fv(u.Z, zona); gl.uniform2fv(u.G, lati);
      for (const k of ['P', 'A', 'B', 'C', 'D', 'N']) gl.uniform3fv(u[k], terna(colori[k]));
      if (l.t) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, l.t); gl.uniform1i(u.F, 0); gl.uniform2fv(u.K, l.orlo); }
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    },
    via() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
const LUCE = { scuro: { basse: .13, serie: .5, piene: 1 }, chiaro: { basse: .42, serie: .22, piene: .06 } };
const BUIO = { scuro: .0325, chiaro: .57 }, NIENTE = [9, 9, 0, 2], PIXEL = 1_500_000;
const dati = (m, V, T, zona, lati) => { const s = m.scuro ? 'scuro' : 'chiaro'; return { T, V, S: m.scuro, colori: m.colori, zona, lati, buio: BUIO[s], luce: LUCE[s][m.luci] ?? LUCE[s].serie }; };

export function creaMondo(casa, { area, visibile = () => true, id = 'mondo-tela' }) {
  const tela = document.createElement('canvas'); tela.id = id; tela.setAttribute('aria-hidden', 'true');
  let pt = null, m = null, piano = false, inOnda = false, base = 0, V = 0, T = FERMO, giro = 0, prima = 0, passo = 1, conta = 0, somma = 0, stanco = false, posto = null, mis = 0, disegnati = 0;
  const muove = () => !piano && !stanco && !inOnda && m?.ritmo !== 'fermo' && !document.hidden && document.hasFocus() && visibile();
  const cambia = () => V !== (inOnda ? 1 : base);
  const misura = () => {
    const w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return false;
    const k = Math.min(Math.min(devicePixelRatio || 1, 1.25) * passo, Math.sqrt(PIXEL / (w * h))), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k));
    if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
    const a = area?.(w, h); posto = a ? { zona: [a.da / w, a.a / w, 0, 1 - a.alto / h], lati: [a.sinistra / w, a.destra / w] } : { zona: NIENTE, lati: [0, 1] }; mis = performance.now(); return true;
  };
  const dipingi = () => { if (!pt || !m || !visibile() || !misura()) return; if (pt.disegna(m.nome, dati(m, V, T, posto.zona, posto.lati))) { disegnati++; tela.classList.add('pronto'); } };
  const passoSu = (ora) => {
    giro = 0; if (!pt || !m) return;
    const d = Math.min(ora - prima, 120);
    if (d < 1000 / FPS - 4) { giro = requestAnimationFrame(passoSu); return; }
    prima = ora; const va = muove();
    if (va) { T += d / 1000 * (m.ritmo === 'lento' ? .4 : 1); conta++; somma += d; }
    if (cambia()) { const meta = inOnda ? 1 : base; V = piano || m.ritmo === 'fermo' ? meta : Math.abs(meta - V) < .01 ? meta : V + Math.sign(meta - V) * Math.min(Math.abs(meta - V), d / 2400); }
    if (conta >= 45) { if (somma / conta > 56) { if (passo > .5) passo *= .7; else stanco = true; } conta = somma = 0; }
    if (posto && ora - mis < 500 && visibile()) { if (pt.disegna(m.nome, dati(m, V, T, posto.zona, posto.lati))) disegnati++; } else dipingi();
    if (va || cambia()) giro = requestAnimationFrame(passoSu);
  };
  const sveglia = () => { if (!giro && pt && m && (muove() || cambia())) { prima = performance.now(); conta = somma = 0; giro = requestAnimationFrame(passoSu); } };
  const arrivata = (nome) => { if (nome !== m?.nome) return; if (pt?.pronta(nome)) pt.solo(nome); dipingi(); sveglia(); };
  const monta = () => { pt = pittore(tela, { arrivata }); if (!pt) { pt = pittore(tela, { severo: false, arrivata }); if (pt) { stanco = true; passo = .6; } } };
  const persa = (e) => { e.preventDefault(); pt = null; tela.classList.remove('pronto'); }, ritorna = () => { monta(); dipingi(); sveglia(); };
  tela.addEventListener('webglcontextlost', persa); tela.addEventListener('webglcontextrestored', ritorna);
  casa.append(tela); monta();
  const oss = new ResizeObserver(() => { dipingi(); sveglia(); }); oss.observe(tela);
  for (const e of ['focus', 'blur']) addEventListener(e, sveglia); document.addEventListener('visibilitychange', sveglia);
  return {
    veste(nuovo, { fermo = false } = {}) { if (m && m.nome !== nuovo.nome) tela.classList.remove('pronto'); m = nuovo; piano = fermo; if (!pt) { tela.hidden = true; return false; } dipingi(); sveglia(); return true; },
    onda(b) { if (inOnda === !!b) return; inOnda = !!b; if (piano || stanco) V = inOnda ? 1 : base; dipingi(); sveglia(); },
    luce(v) { base = v; if (piano || stanco) V = inOnda ? 1 : base; dipingi(); sveglia(); },
    misura() { dipingi(); sveglia(); },
    segui(el) { oss.observe(el); },
    stato: () => ({ nome: m?.nome, V, T, muove: !!giro, stanco, disegnati, passo, posto }),
    via() { cancelAnimationFrame(giro); giro = 0; m = null; oss.disconnect(); for (const e of ['focus', 'blur']) removeEventListener(e, sveglia); document.removeEventListener('visibilitychange', sveglia); tela.remove(); pt?.via(); pt = null; },
  };
}

const foto = new Map(); let studiolo = null, riposo = 0, inArrivo = 0;
export async function fotoMondo(m, w = 400, h = 190) {
  const k = JSON.stringify([m.nome, m.colori, m.scuro, m.luci, w, h]);
  if (!foto.has(k)) {
    if (!studiolo) { const t = document.createElement('canvas'); const p = pittore(t, { severo: false, saggio: true }); if (!p) return null; studiolo = { t, p }; }
    clearTimeout(riposo); const st = studiolo; inArrivo++; await st.p.attendi(m.nome); inArrivo--;
    if (!inArrivo) riposo = setTimeout(() => { studiolo?.p.via(); studiolo = null; }, 4000);
    st.t.width = w; st.t.height = h; if (!st.p.disegna(m.nome, dati(m, .6, FERMO, NIENTE, [0, 1]))) return null;
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(st.t, 0, 0);
    if (foto.size > 60) foto.clear(); foto.set(k, c);
  }
  const da = foto.get(k), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(da, 0, 0); return c;
}
