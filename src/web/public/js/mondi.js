// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const TESTA = `precision highp float;
uniform vec2 R; uniform float T, S, V, LL, LF; uniform vec3 P, A, B, C, D, N; uniform vec4 Z; uniform vec2 G;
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

const SCENE = {
  citta: `
vec3 palazzi(vec3 sotto, vec2 p, float n, float f, float alto, vec3 muro, float luci){
  float x = p.x * f + n * 31.7, id = floor(x), g = fract(x), a = h1(id + n * 7.), gr = step(.55, h1(id * 1.7 + n)) * .14 * alto;
  float cima = alto * (.42 + .58 * a), lato = .5 - abs(g - .5);
  float corpo = step(.03, lato) * step(p.y, cima) + step(.2, lato) * step(p.y, cima + gr);
  float asta = step(.82, h1(id + 3.3 + n)) * step(abs(g - .5), .0016 * f) * step(p.y, cima + gr + alto * .34);
  if (corpo + asta < .5) return sotto;
  vec3 c = mix(muro, muro * (S > .5 ? 1.35 : .94), step(.5, g));
  vec2 w = vec2(g * 9., p.y * f * 11.), iw = floor(w), fw = fract(w);
  float dentro = step(.22, fw.x) * step(fw.x, .78) * step(.24, fw.y) * step(fw.y, .74) * step(1., iw.x) * step(iw.x, 7.) * step(w.y, cima * f * 11. - .6) * step(.03, lato);
  float s = h2(iw + id * 13.1 + n * 71.), t = T * (.012 + .03 * s) + s * 40., on = mix(h2(vec2(floor(t), s * 97.)), h2(vec2(floor(t) + 1., s * 97.)), sm(.93, 1., fract(t)));
  float acceso = sm(.72 - .34 * V, .8 - .34 * V, on) * dentro * luci;
  vec3 lume = mix(A, mix(B, D, step(.86, s)), step(.7, s));
  c = mix(c, S > .5 ? lume : mix(lume, vec3(1), .2), acceso * (.55 + .45 * h2(iw + 5.)));
  float faro = step(.82, h1(id + 3.3 + n)) * sm(.03 / f * 3., 0., length(vec2((g - .5) / f, p.y - cima - gr - alto * .34)));
  return c + (S > .5 ? C : -C * .4) * faro * (.25 + .75 * pow(.5 + .5 * sin(T * 1.6 + a * 20.), 6.));
}
vec3 mondo(vec2 u, vec2 p){
  float H = R.x / R.y; vec3 alto = S > .5 ? mix(P, N * .3, .75) : mix(P, N, .2), basso = S > .5 ? mix(mix(P, N * .5, .5), A * .7, .42) : mix(P, A, .26);
  vec3 c = mix(basso, alto, sm(.02, .8, u.y));
  float nu = fb(vec2(p.x * 1.3 - T * .012, p.y * 4.)); c = mix(c, S > .5 ? mix(c, C * .5, .5) : vec3(1), sm(.45, .85, nu) * .45 * sm(.2, .6, u.y));
  c += S * stelle(p + vec2(T * .0006, 0), 34., .93) * sm(.45, .9, u.y) * .8;
  vec2 m = p - vec2(H - .16, .8); float d = length(m), lu = sm(.085, .082, d);
  c += (S > .5 ? mix(A, vec3(1), .55) * .22 : vec3(.1)) * exp(-d * 6.); c = mix(c, S > .5 ? mix(A, vec3(1), .7) * (.82 + .18 * vn(p * 40.)) : vec3(1), lu);
  vec3 q = S > .5 ? P : mix(P, N * .8, .5);
  c = palazzi(c, p, 1., 9., .5, mix(c, q, .35), .55); c = mix(c, basso, .16);
  c = palazzi(c, p, 2., 6.5, .37, mix(basso, q, S > .5 ? .62 : .4), .85); c = mix(c, basso, .1);
  c = palazzi(c, p, 3., 4.4, .24, S > .5 ? P * .75 : mix(P, N * .62, .48), 1.);
  float y = u.y - .028; vec2 v = vec2(p.x * 5. - T * .22, 0.), v2 = vec2(p.x * 5. + T * .17 + 9., 0.);
  c = mix(c, S > .5 ? P * .45 : mix(P, N * .5, .6), step(u.y, .036));
  c += S * (A * sm(.012, 0., abs(y - .004)) * sm(.93, 1., vn(v * vec2(2., 1.)) + .22) + C * sm(.012, 0., abs(y + .01)) * sm(.93, 1., vn(v2 * vec2(2., 1.)) + .22));
  return c;
}`,
  orbita: `
vec3 mondo(vec2 u, vec2 p){
  float H = R.x / R.y; vec3 c = S > .5 ? mix(P * .7, D * .22, fb(p * 1.6 + 3.) * .8) : mix(P, D, .1 + .1 * u.y);
  float via = exp(-pow((p.y - .25 - p.x * .42) * 3.2, 2.)), po = fb(p * 3.2 + vec2(T * .004, 0.));
  c = mix(c, S > .5 ? mix(mix(A, C, .5), D, po * .6) * .5 : mix(P, A, .3), via * po * (S > .5 ? .75 : .6));
  c += (S > .5 ? vec3(1) : vec3(-.22)) * (stelle(p + T * .0012, 26., .9) + stelle(p + T * .0007 + 5., 48., .93) * .7 + stelle(p + 9., 90., .95) * .5);
  float r = .4; vec2 o = p - vec2(H - .2, .12); vec2 q = giro(-.36) * o;
  float an = length(vec2(q.x, q.y / .2)) / r, righe = .55 + .45 * vn(vec2(an * 34., 2.)); righe *= sm(1.28, 1.34, an) * sm(2.35, 2.2, an) * (1. - .85 * sm(.04, 0., abs(an - 1.86)));
  float d = length(o) / r; vec3 anello = S > .5 ? mix(D, vec3(1), .25) * .85 : mix(D, vec3(1), .35), luceA = S > .5 ? A : mix(A, vec3(1), .3);
  float ombra = 1. - .88 * sm(-.1, .25, dot(normalize(q), vec2(.86, -.5))) * step(length(q - dot(q, vec2(.86, -.5)) * vec2(.86, -.5)), r * .95);
  float quanto = righe * (.62 + .3 * V) * mix(1., ombra, S > .5 ? 1. : .4);
  c = mix(c, anello, quanto * step(0., q.y));
  c += (S > .5 ? luceA * .5 : vec3(.05)) * exp(-max(d - 1., 0.) * 9.) * step(1., d);
  if (d < 1.) {
    vec3 n = vec3(o / r, sqrt(max(0., 1. - d * d))); vec2 t = giro(-.36) * n.xy; float lon = atan(t.x, n.z) + T * .018, lat = t.y;
    float w = fb(vec2(lon * 1.4, lat * 7.)) , f = .5 + .5 * sin(lat * 17. + w * 5.);
    vec3 su = S > .5 ? mix(mix(P, A, .55), mix(A, vec3(1), .35), f * .7 + w * .3) : mix(mix(P, A, .38), vec3(1), f * .55);
    su = mix(su, mix(D, su, .4), sm(.62, .75, w) * .6);
    float g = sm(-.18, .85, dot(n, normalize(vec3(-.62, .62, .42)))); c = S > .5 ? su * g + luceA * pow(1. - n.z, 3.) * .55 * sm(-.3, .5, dot(n.xy, vec2(-.6, .7))) : mix(mix(P, A, .5), su, .35 + .65 * g);
    c = mix(c, c * .45, S * righe * step(q.y, .0) * 0.);
  }
  c = mix(c, anello, quanto * step(q.y, 0.));
  float an2 = T * .03 + 2.4; vec2 lu = vec2(H - .2, .12) + giro(.36) * vec2(cos(an2) * 1.05, sin(an2) * .3); vec2 l = p - lu; float dl = length(l) / .028;
  if (sin(an2) > 0. ? d > 1. : true) { float sf = sm(1., .94, dl); c = mix(c, (S > .5 ? mix(P, vec3(1), .8) : mix(P, D, .35)) * (S > .5 ? sm(-.5, .9, dot(l / .028, vec2(-.7, .7))) : 1.), sf); }
  float gc = floor(T / 9.), ft = fract(T / 9.) * 4.5; vec2 da = vec2(h1(gc) * H, .75 + .3 * h1(gc + 4.)), dir = normalize(vec2(-1., -.38)); vec2 z = p - da - dir * ft * 1.1; float lungo = dot(z, -dir), largo = abs(dot(z, vec2(-dir.y, dir.x)));
  c += (S > .5 ? mix(luceA, vec3(1), .6) : -vec3(.3)) * step(0., lungo) * exp(-lungo * 9.) * sm(.0028, 0., largo) * step(ft, 1.6) * step(.4 - .4 * V, h1(gc + 8.));
  return c;
}`,
  abisso: `
vec4 medusa(vec2 p, vec2 o, float s, float f, vec3 col){
  float bat = .5 + .5 * sin(T * .9 + f), sq = 1. + .13 * bat; vec2 q = (p - o) / s; q.x /= sq; q.y *= 1. + .16 * bat;
  float e = length(q * vec2(1., q.y > 0. ? 1.12 : 2.6)), orlo = .05 * sin(q.x * 16. + f) * step(q.y, 0.), dentro = sm(1., .9, e + orlo) * step(-.36, q.y);
  float a = dentro * (.2 + .5 * pow(e, 4.) + .3 * sm(.5, 0., length(q - vec2(0., .2)))) + .3 * exp(-abs(e - .97) * 26.) * step(-.3, q.y);
  a += dentro * .22 * pow(abs(cos(atan(q.x, q.y + .5) * 7.)), 8.);
  for (int i = 0; i < 6; i++) { float k = float(i) - 2.5, y = -q.y - .2, l = 1.5 + 1.1 * h1(float(i) + f), on = sin(y * 2.6 - T * 1.1 + f + k) * .13 * y + sin(y * 6. - T * 1.7 + k * 2.) * .03 * y; float dx = abs(q.x - k * .24 * (1. + .1 * y) - on); a += step(0., y) * sm(l, 0., y) * (.34 * sm(.05, 0., dx) + .1 * exp(-dx * 14.)); }
  a += .16 * exp(-length(q * vec2(1., .8)) * 1.8);
  return vec4(col, clamp(a, 0., 1.));
}
vec3 mondo(vec2 u, vec2 p){
  float H = R.x / R.y; vec3 fondo = S > .5 ? P * .55 : mix(P, A, .34), su = S > .5 ? mix(P, mix(A, D, .3), .46) : mix(P, vec3(1), .5);
  vec3 c = mix(fondo, su, pow(u.y, 1.5)); vec2 so = p - vec2(H * .72, 1.35); float a = atan(so.x, -so.y);
  float ra = vn(vec2(a * 9. + T * .05, T * .04)) * vn(vec2(a * 23. - T * .07, 4.)); c = mix(c, S > .5 ? mix(A, vec3(1), .3) : vec3(1), sm(.12, .6, ra) * pow(u.y, 1.7) * (S > .5 ? .42 + .2 * V : .75));
  vec2 ca = p * 7. + vec2(T * .05, 0.); float cz = 1. - abs(2. * vn(ca + 1.6 * vn(ca * .7 + T * .13)) - 1.); c += (S > .5 ? A * .1 : vec3(.08)) * pow(cz, 3.) * sm(.62, 1., u.y);
  float fo = sm(.0, .014, u.y - .06 - .09 * fb(vec2(p.x * 2.3, 2.))); c = mix(mix(fondo, S > .5 ? vec3(0) : mix(P, A, .6), S > .5 ? .55 : .6), c, fo);
  for (int i = 0; i < 9; i++) { float k = float(i), x = h1(k + 2.) * H, y = .04 + .05 * h1(k), al = .12 + .16 * h1(k * 3. + 1.), t = (p.y - y) / al; if (t > 0. && t < 1.) { float on = sin(t * 3.5 - T * .6 + k) * .025 * t; c = mix(c, S > .5 ? mix(fondo, C, .28) : mix(P, C, .55), sm(.012 * (1. - t) + .002, .0, abs(p.x - x - on - sin(t * 19. + k) * .008))); } }
  vec2 ne = p * 15. + vec2(sin(T * .1) * .7, T * .12); vec2 ni = floor(ne); float ns = h2(ni); c += (S > .5 ? mix(A, vec3(1), .5) : vec3(.2)) * step(.72, ns) * sm(.075, 0., length(fract(ne) - .2 - .6 * vec2(h2(ni + 3.), h2(ni + 8.)))) * (.12 + .4 * h2(ni + 1.));
  for (int i = 0; i < 6; i++) { float k = float(i), s = .035 + .075 * h1(k * 5. + 1.), xx = i < 3 ? H - .06 - .3 * h1(k + 11.) : (i < 5 ? .1 + .24 * h1(k + 5.) : H * .5);
    vec2 o = vec2(xx + .03 * sin(T * .13 + k), mod(h1(k + 20.) * 1.7 + T * (.006 + .008 * h1(k)), 1.7) - .3); vec4 m = medusa(p, o, s, k * 2.1, S > .5 ? mix(i == 1 || i == 4 ? D : A, vec3(1), .28) : (i == 1 || i == 4 ? D : A)); c = mix(c, m.rgb, m.a * (S > .5 ? .85 : .5) * (.8 + .2 * V)); }
  return c;
}`,
  tavola: `
vec3 mondo(vec2 u, vec2 p){
  float H = R.x / R.y; vec3 ink = S > .5 ? mix(P, vec3(1), .93) : vec3(.05), c = P; vec2 f = vec2(H * .8, .56), o = p - f; float r = length(o * vec2(.8, 1.)), a = atan(o.y, o.x);
  float t = floor(T * 3.) * .7 * step(.5, V) + T * .01, n = 0.;
  for (int i = 0; i < 2; i++) { float fr = i == 0 ? 66. : 131., id = floor((a / 6.28318 + .5) * fr + t * (i == 0 ? .16 : -.11)), g = fract((a / 6.28318 + .5) * fr + t * (i == 0 ? .16 : -.11)), h = h1(id + float(i) * 57.); float da = .3 + .5 * h, sp = (.1 + .4 * h1(id + 9.)) * sm(da, da + .75, r); n = max(n, step(.3, h) * sm(sp, sp * .6, abs(g - .5) * 2.) * step(da, r)); }
  float campo = fb(p * 1.7 + vec2(T * .01, -T * .006)), gr = sm(.35, 1.05, campo + (1. - u.y) * .5 - .12 + .1 * sin(T * .1));
  vec2 q = giro(.7854) * p * 84.; float pun = length(fract(q) - .5); float ret = sm(.02, -.06, pun - gr * .62);
  c = mix(c, S > .5 ? mix(P, ink, .3) : mix(P, ink, .26), ret); c = mix(c, ink, n * (S > .5 ? .8 : .88));
  vec2 z = giro(-.3) * (p - vec2(H * .8, .3)); float bo = z.y - .05 * sin(z.x * 3.1 + 1.) , sp = .075 + .02 * vn(vec2(z.x * 5., 1.)), setole = vn(vec2(z.x * 3., z.y * 170.));
  float pen = sm(sp, sp - .012, abs(bo)) * step(.18 + .5 * sm(-.1, .75, z.x) * step(0., z.x) + .5 * sm(.5, .95, -z.x), setole + .2 * step(abs(bo), sp * .6)) * sm(.95, .8, abs(z.x));
  c = mix(c, A, pen);
  for (int i = 0; i < 14; i++) { float k = float(i); vec2 s = vec2(H * .8, .3) + giro(.3) * vec2((h1(k) - .3) * 1.1, (h1(k + 40.) - .5) * .5); float d = length(p - s); c = mix(c, i < 9 ? A : ink, sm(1., .85, d / (.003 + .017 * pow(h1(k + 80.), 3.) + .004 * vn(vec2(atan(p.y - s.y, p.x - s.x) * 3., k))))); }
  float bordo = min(min(u.x * H, (1. - u.x) * H), min(u.y, 1. - u.y)); return mix(c, c, step(0., bordo));
}`,
  lanterne: `
vec3 botto(vec3 c, vec2 p, float k){
  float d = 5.5, t0 = T / d + h1(k) , g = floor(t0), t = fract(t0) * 1.35, H = R.x / R.y; if (h1(g * 3.1 + k) > .3 + .7 * V) return c;
  vec2 o = vec2(mix(.08, .3, h1(g + k)) * H, .66 + .2 * h1(g + k + 2.)); if (h1(g + k * 9.) > .5) o.x = H - o.x; vec2 q = p - o - vec2(0., -.05 * t * t); float r = length(q), a = atan(q.y, q.x), rag = (.12 + .13 * h1(g + 5.)) * (1. - exp(-t * 5.));
  vec3 col = mix(A, mix(B, D, step(.6, h1(g + 7.))), step(.35, h1(g + 1.)));
  for (int i = 0; i < 3; i++) { float n = 12. + 8. * float(i), rr = rag * (.45 + .28 * float(i)), an = a * n / 6.28318 + h1(g + float(i)), id = floor(an); float dd = length(vec2((fract(an) - .5) * 6.28318 * r / n, r - rr * (.92 + .16 * h1(id + g)))); c += (S > .5 ? mix(col, vec3(1), .35) : -(1. - col) * .7) * (sm(.007, 0., dd) + .5 * exp(-dd * 160.)) * sm(1.2, .25, t) * step(.02, t); }
  return c;
}
vec3 mondo(vec2 u, vec2 p){
  float H = R.x / R.y; vec3 alto = S > .5 ? mix(P, N * .32, .55) : mix(P, N, .16), basso = S > .5 ? mix(mix(P, C * .5, .4), A * .75, .45) : mix(P, A, .32), c = mix(basso, alto, sm(.05, .75, u.y));
  c += S * stelle(p, 30., .92) * sm(.4, .9, u.y) * .7; c = botto(c, p, 1.); c = botto(c, p, 2.);
  for (int i = 0; i < 3; i++) { float k = float(i), y = .3 - k * .075 + .13 * (fb(vec2(p.x * (1.3 + k * .5) + k * 9., 1.)) - .5) * (1.6 - k * .3); c = mix(c, S > .5 ? mix(basso, P * .5, .35 + .3 * k) : mix(basso, N * .8, .16 + .15 * k), sm(.003, -.003, p.y - y)); }
  vec2 lu = p * 13. + vec2(sin(T * .2 + p.y * 3.) * .5, T * .1); vec2 li = floor(lu); float ls = h2(li + 2.); c += S * mix(B, vec3(1), .3) * step(.8, ls) * sm(.09, 0., length(fract(lu) - .3 - .4 * vec2(h2(li), h2(li + 6.)))) * pow(.5 + .5 * sin(T * 1.1 + ls * 60.), 3.) * sm(.42, .1, u.y);
  for (int i = 0; i < 3; i++) { float k = float(i), sc = 1. - .22 * k, passo = .19 * sc, x = p.x + k * .07, filo = .99 - .1 * k + .17 * pow(abs(fract(x / 1.3 + k * .37) - .5) * 2., 2.) - .17, id = floor(x / passo);
    c = mix(c, S > .5 ? P * .4 : mix(P, D, .7), sm(.0022, .0008, abs(p.y - filo)));
    for (int j = -1; j < 2; j++) { float n = id + float(j), xc = (n + .5) * passo, fc = .99 - .1 * k + .17 * pow(abs(fract(xc / 1.3 + k * .37) - .5) * 2., 2.) - .17, an = .13 * sin(T * .8 + n * 1.7 + k), h = h1(n + k * 13.); vec2 q = giro(an) * (vec2(x, p.y) - vec2(xc, fc)); float rx = .03 * sc * (.85 + .4 * h), ry = rx * (h > .5 ? 1.35 : .95); vec2 e = (q - vec2(0., -ry - .014)) / vec2(rx, ry); float d = length(e);
      vec3 col = h > .72 ? D : h > .38 ? A : B; c = mix(c, S > .5 ? P * .4 : mix(P, D, .7), sm(.0014, .0006, abs(q.x)) * step(q.y, 0.) * step(-.016, q.y));
      c += (S > .5 ? col * (.2 + .12 * V) : vec3(0.)) * exp(-max(d - 1., 0.) * 2.6) * step(1., d) * .6;
      if (d < 1.) { float ner = sm(.1, .0, abs(fract(e.y * 3.5) - .5) - .38) , cal = exp(-dot(e, e) * 1.3); c = mix(S > .5 ? col * .5 : col, mix(col, vec3(1), S > .5 ? .75 : .45), cal * (.75 + .1 * sin(T * 3. + n * 5.))) * (1. - .16 * (1. - ner)); }
      c = mix(c, S > .5 ? P * .35 : mix(P, D, .8), step(abs(q.x), rx * .45) * (step(abs(e.y - 1.), .1) + step(abs(e.y + 1.), .1))); c = mix(c, col, step(abs(q.x + sin(q.y * 90.) * .001), .0012) * step(-1.9, e.y) * step(e.y, -1.1)); } }
  return c;
}`,
  aurora: `
float cresta(float x, float n){ float s = 0., a = .5; x += n * 23.; for (int i = 0; i < 6; i++) { s += a * (1. - abs(2. * vn(vec2(x, n)) - 1.)); x = x * 2.1 + 3.7; a *= .48; } return s; }
vec3 cielo(vec2 u, vec2 p){
  vec3 c = S > .5 ? mix(mix(P, D * .45, .4), P * .55, sm(.2, 1., u.y)) : mix(mix(P, D, .34), mix(P, B, .16), sm(.12, .8, u.y)); c += S * (stelle(p, 32., .9) + .6 * stelle(p + 4., 70., .94)) * sm(.3, .7, u.y);
  for (int i = 0; i < 3; i++) { float k = float(i), x = p.x * (.8 + .25 * k) + k * 5.3, on = fb(vec2(x * 1.3 + T * .018, T * .024 + k * 9.)), y = u.y - (.5 + .12 * k + .5 * (on - .45)); float str = .4 + .6 * vn(vec2(x * 26. + on * 22., T * .22 + k)), str2 = .65 + .35 * vn(vec2(x * 90. + on * 40., T * .3)); float a = sm(-.03, .015, y) * exp(-max(y, 0.) * (6.4 - k)) * str * str * str2 * sm(.34, .66, fb(vec2(x * .9 - T * .01, k * 4. + 2.)) + .1 * V) * (1. - .28 * k); vec3 col = mix(A, mix(B, D, .45 * k), sm(.0, .42, y)); c = S > .5 ? c + col * a * (.8 + .3 * V) : mix(c, mix(col, vec3(1), .35), a * .7); }
  return c;
}
vec3 mondo(vec2 u, vec2 p){
  float riva = .13; vec2 v = u, q = p; bool lago = u.y < riva; if (lago) { float d = riva - u.y; v.y = riva + d * 1.7 + (vn(vec2(p.x * 26., d * 190. - T * .5)) - .5) * .05 * (d / riva + .15); v.x += (vn(vec2(p.x * 7., d * 60. + T * .3)) - .5) * .008; q = vec2(v.x * R.x / R.y, v.y); }
  vec3 c = cielo(v, q), nebbia = S > .5 ? mix(P, A * .5, .3) : mix(P, vec3(1), .5);
  for (int i = 0; i < 3; i++) { float k = float(i), h = riva + (.62 - .19 * k) * pow(cresta(q.x * (1. + k * .5) + k * 3., k + 1.), 2.1), m = sm(.002, -.002, q.y - h); vec3 roccia = S > .5 ? mix(mix(P, D * .4, .5), P * .32, .3 + .35 * k) : mix(P, C, .3 + .17 * k); float pend = cresta(q.x * (1. + k * .5) + k * 3. + .006, k + 1.) - cresta(q.x * (1. + k * .5) + k * 3. - .006, k + 1.); float neve = sm(.0, .05, q.y - riva - .2 + .05 * k - .09 * vn(vec2(q.x * 30., q.y * 12.))) * (.3 + .7 * sm(-.004, .004, pend)); if (i < 2) roccia = mix(roccia, S > .5 ? mix(roccia, mix(A, vec3(1), .6), .4) : vec3(1), neve); roccia = mix(roccia, nebbia, sm(.12, .0, q.y - riva) * .35); c = mix(c, roccia, m); }
  float ab = p.x * 60., id = floor(ab), al = .012 + .05 * h1(id) * h1(id + 5.) + .045 * vn(vec2(p.x * 3., 7.)), yy = (q.y - riva + .003) / al; if (yy < 1. && yy > 0.) c = mix(c, S > .5 ? P * .22 : mix(P, C * .6, .62), step(abs(fract(ab) - .5 + .16 * (h1(id + 2.) - .5)), (1. - yy) * (.32 + .16 * fract(yy * 5.))));
  if (lago) c = mix(c, S > .5 ? P * .5 : mix(P, C, .2), .3); return c;
}`,
  pioggia: `
vec3 luci(vec2 p){
  vec3 c = S > .5 ? mix(P * .55, D * .3, .55 * (1. - p.y)) : mix(P, D, .2 * (1. - p.y) + .06);
  for (int l = 0; l < 3; l++) { float k = float(l), f = 2.6 + k * 1.5; vec2 q = p * f + vec2(k * 7.3 + sin(T * .02 + k) * .3, k * 3.1), i = floor(q);
    for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 n = i + vec2(x, y); float h = h2(n + k * 19.); if (h < .5) continue; vec2 o = n + .15 + .7 * vec2(h2(n + 4.), h2(n + 8.)); float r = (.2 + .26 * h2(n + 2.)) , d = length(q - o); float s = sm(r, r - .05, d) * (.62 + .38 * sm(r * .55, r, d)); vec3 col = h > .88 ? D : h > .76 ? C : h > .62 ? B : A; s *= (.16 + .14 * V + .3 * h2(n + 6.)) * (.8 + .2 * sin(T * .3 + h * 50.)); c = S > .5 ? c + col * s : mix(c, mix(col, vec3(1), .3), s * 1.1); } }
  return c;
}
vec3 gocce(vec2 p, float f, float vel){
  vec2 q = p * vec2(f, f * .28); q.y += T * vel * .2 + h1(floor(q.x)) * 7.; vec2 i = floor(q), g = fract(q) - .5; float n = h2(i + f), t = fract(T * vel + n * 9.), x = (n - .5) * .6 + sin((p.y + n) * 34.) * .05, y = -sin(t + sin(t + sin(t) * .5)) * .42; vec2 a = vec2(g.x - x, (g.y - y) / .28); float d = sm(.13, .05, length(a)), sc = sm(.09, .03, abs(g.x - x)) * sm(-.02, .06, g.y - y) * sm(.5, y, g.y) * .55; vec2 e = vec2(g.x - x, fract((g.y) * 9.) - .5); float sg = sm(.09, .03, length(e * vec2(1., .55))) * sc; return vec3(a * d * 1.4 + e * sg * 1.6, d + sg * .8 + sc * .2) * step(.25, n);
}
vec3 mondo(vec2 u, vec2 p){
  vec2 s = p * 38., i = floor(s); float h = h2(i), vi = fract(T * .025 + h * 7.); vec2 o = fract(s) - .25 - .5 * vec2(h2(i + 2.), h2(i + 5.)); float r = (.06 + .2 * h2(i + 9.)) * sm(1., .7, vi) * step(.45, h), m = sm(r, r * .55, length(o)) * step(.01, r);
  vec3 a = gocce(p, 9., .055) + gocce(p + 3.7, 15., .08); vec2 n = o * m * 1.6 + a.xy; vec3 c = luci(p - n * .55);
  float b = m + a.z; vec2 l = normalize(vec2(-.5, .8)); c += (S > .5 ? vec3(.5) : vec3(.35)) * pow(max(0., dot(n * 3.2, l)), 2.) * min(b, 1.); if (S < .5) c = mix(c, c * .86, min(b, 1.) * sm(.0, .3, dot(n * 2., -l)));
  return c * (S > .5 ? 1. + .25 * min(b, 1.) : 1.);
}`,
};
export const MONDI = Object.keys(SCENE);
const FERMO = 41.7, FPS = 30;
const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0, 1); }';
const terna = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

function pittore(tela, { severo = true } = {}) {
  const gl = tela.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: severo, preserveDrawingBuffer: false });
  if (!gl) return null;
  const fatti = new Map(), buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const programma = (nome) => {
    if (fatti.has(nome)) return fatti.get(nome);
    const pezzo = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const p = gl.createProgram(), f = pezzo(gl.FRAGMENT_SHADER, TESTA + SCENE[nome] + CODA);
    gl.attachShader(p, pezzo(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    let out = null;
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) { const u = {}; for (const k of ['R', 'T', 'S', 'V', 'LL', 'LF', 'P', 'A', 'B', 'C', 'D', 'N', 'Z', 'G']) u[k] = gl.getUniformLocation(p, k); out = { p, u }; }
    else if (!gl.isContextLost()) console.error('mondo', nome, gl.getShaderInfoLog(f));
    fatti.set(nome, out); return out;
  };
  return {
    gl,
    disegna(nome, { T, V, S, colori, zona, lati, buio, luce }) {
      const q = programma(nome); if (!q) return false;
      const { u } = q; gl.viewport(0, 0, tela.width, tela.height); gl.useProgram(q.p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(u.R, tela.width, tela.height); gl.uniform1f(u.T, T); gl.uniform1f(u.S, S ? 1 : 0); gl.uniform1f(u.V, V); gl.uniform1f(u.LL, buio); gl.uniform1f(u.LF, luce); gl.uniform4fv(u.Z, zona); gl.uniform2fv(u.G, lati);
      for (const k of ['P', 'A', 'B', 'C', 'D', 'N']) gl.uniform3fv(u[k], terna(colori[k]));
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    },
    via() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
const LUCE = { scuro: { basse: .13, serie: .5, piene: 1 }, chiaro: { basse: .42, serie: .22, piene: .06 } };
const BUIO = { scuro: .0325, chiaro: .57 }, NIENTE = [1, 1, 0, 2], PIXEL = 1_500_000;
const dati = (m, V, T, zona, lati) => { const s = m.scuro ? 'scuro' : 'chiaro'; return { T, V, S: m.scuro, colori: m.colori, zona, lati, buio: BUIO[s], luce: LUCE[s][m.luci] ?? LUCE[s].serie }; };

export function creaMondo(casa, { area, visibile = () => true }) {
  const tela = document.createElement('canvas'); tela.id = 'mondo-tela'; tela.setAttribute('aria-hidden', 'true');
  let pt = null, m = null, piano = false, inOnda = false, V = 0, T = FERMO, giro = 0, prima = 0, passo = 1, conta = 0, somma = 0, stanco = false, posto = null, mis = 0, disegnati = 0;
  const muove = () => !piano && !stanco && !inOnda && m?.ritmo !== 'fermo' && !document.hidden && document.hasFocus() && visibile();
  const cambia = () => V !== (inOnda ? 1 : 0);
  const misura = () => {
    const w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return false;
    const k = Math.min(Math.min(devicePixelRatio || 1, 1.25) * passo, Math.sqrt(PIXEL / (w * h))), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k));
    if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
    const a = area(w, h); posto = { zona: [a.da / w, a.a / w, 0, 1 - a.alto / h], lati: [a.sinistra / w, a.destra / w] }; mis = performance.now(); return true;
  };
  const dipingi = () => { if (!pt || !m || !visibile() || !misura()) return; if (pt.disegna(m.nome, dati(m, V, T, posto.zona, posto.lati))) { disegnati++; tela.classList.add('pronto'); } };
  const passoSu = (ora) => {
    giro = 0; if (!pt || !m) return;
    const d = Math.min(ora - prima, 120);
    if (d < 1000 / FPS - 4) { giro = requestAnimationFrame(passoSu); return; }
    prima = ora; const va = muove();
    if (va) { T += d / 1000 * (m.ritmo === 'lento' ? .4 : 1); conta++; somma += d; }
    if (cambia()) { const meta = inOnda ? 1 : 0; V = piano || m.ritmo === 'fermo' ? meta : Math.abs(meta - V) < .01 ? meta : V + Math.sign(meta - V) * Math.min(Math.abs(meta - V), d / 2400); }
    if (conta >= 45) { if (somma / conta > 56) { if (passo > .5) passo *= .7; else stanco = true; } conta = somma = 0; }
    if (posto && ora - mis < 500 && visibile()) { if (pt.disegna(m.nome, dati(m, V, T, posto.zona, posto.lati))) disegnati++; } else dipingi();
    if (va || cambia()) giro = requestAnimationFrame(passoSu);
  };
  const sveglia = () => { if (!giro && pt && m && (muove() || cambia())) { prima = performance.now(); conta = somma = 0; giro = requestAnimationFrame(passoSu); } };
  const monta = () => { pt = pittore(tela); if (!pt) { pt = pittore(tela, { severo: false }); if (pt) { stanco = true; passo = .6; } } };
  const persa = (e) => { e.preventDefault(); pt = null; tela.classList.remove('pronto'); }, ritorna = () => { monta(); dipingi(); sveglia(); };
  tela.addEventListener('webglcontextlost', persa); tela.addEventListener('webglcontextrestored', ritorna);
  casa.append(tela); monta();
  const oss = new ResizeObserver(() => { dipingi(); sveglia(); }); oss.observe(tela);
  for (const e of ['focus', 'blur']) addEventListener(e, sveglia); document.addEventListener('visibilitychange', sveglia);
  return {
    veste(nuovo, { fermo = false } = {}) { m = nuovo; piano = fermo; if (!pt) { tela.hidden = true; return false; } dipingi(); sveglia(); return true; },
    onda(b) { if (inOnda === !!b) return; inOnda = !!b; if (piano || stanco) V = inOnda ? 1 : 0; dipingi(); sveglia(); },
    misura() { dipingi(); sveglia(); },
    segui(el) { oss.observe(el); },
    stato: () => ({ nome: m?.nome, V, T, muove: !!giro, stanco, disegnati, passo, posto }),
    via() { cancelAnimationFrame(giro); giro = 0; m = null; oss.disconnect(); for (const e of ['focus', 'blur']) removeEventListener(e, sveglia); document.removeEventListener('visibilitychange', sveglia); tela.remove(); pt?.via(); pt = null; },
  };
}

const foto = new Map(); let studiolo = null, riposo = 0;
export function fotoMondo(m, w = 400, h = 190) {
  const k = JSON.stringify([m.nome, m.colori, m.scuro, m.luci, w, h]);
  if (!foto.has(k)) {
    if (!studiolo) { const t = document.createElement('canvas'); const p = pittore(t, { severo: false }); if (!p) return null; studiolo = { t, p }; }
    studiolo.t.width = w; studiolo.t.height = h; if (!studiolo.p.disegna(m.nome, dati(m, .6, FERMO, NIENTE, [0, 1]))) return null;
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(studiolo.t, 0, 0);
    if (foto.size > 60) foto.clear(); foto.set(k, c);
    clearTimeout(riposo); riposo = setTimeout(() => { studiolo?.p.via(); studiolo = null; }, 4000);
  }
  const da = foto.get(k), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(da, 0, 0); return c;
}
