// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { NUOVI, creaNuovi } from './passaggi-nuovi.js';

export { NUOVI };
export const FORME = Object.freeze(['tutto', 'tendina', 'cerchio', 'orologio', 'strisce', 'quadri', 'inchiostro', 'retino', 'luce', 'immagine']);
export const MOTI = Object.freeze(['fermo', 'spinge', 'copre', 'zoom', 'gira', 'sfoca', 'disturbo', 'colpo']);
export const CURVE = Object.freeze(['dolce', 'lineare', 'accelera', 'frena', 'rimbalzo']);
export const GESTI = Object.freeze(['dissolve', 'scivola', 'cresce', 'cade', 'gira', 'sfoca', 'subito']);
export const VIVE = Object.freeze(['galleggia', 'pulsa', 'dondola', 'trema', 'gira']);
export const CON_VERSO = Object.freeze(['tendina', 'strisce', 'quadri', 'retino']);
export const CON_CENTRO = Object.freeze(['cerchio', 'orologio', 'inchiostro']);
export const CON_GRANA = Object.freeze(['strisce', 'quadri', 'inchiostro', 'retino']);
export const MISURE = Object.freeze({
  ms: [100, 5000, 800], verso: [0, 359, 0], x: [0, 1, .5], y: [0, 1, .5], morbido: [0, 1, .2], grana: [2, 40, 12], forza: [0, 1, .5], bordo: [0, 1, 0], lampo: [0, 1, 0],
  sosta: [0, 5000, 700], grande: [0, 1, .5],
  'pezzi.passo': [0, 1000, 120], 'pezzi.ms': [100, 3000, 500], 'pezzi.dopo': [0, 3000, 300], 'pezzi.verso': [0, 359, 180],
});
const GESTO = Object.freeze({ ritardo: [0, 5000, 0], ms: [100, 5000, 500], verso: [0, 359, 180] });
const TINTA = /^#[0-9a-f]{6}$/i, IMPRONTA = /^[a-f0-9]{16,64}$/i;
const num = (v, [a, b, d]) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);
const uno = (v, elenco, d) => (elenco.includes(v) ? v : d);
const testo = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

export const PORTE = Object.freeze(['webcam', 'punto']);
export const TAPPE = 3, PUNTI = 80;
const lasagoma = (im) => (im && IMPRONTA.test(String(im.impronta || '')) ? { impronta: String(im.impronta), nome: testo(im.nome, 80) } : null);
const latinta = (v, d) => (TINTA.test(v) ? v.toLowerCase() : d);
const latraccia = (l) => (Array.isArray(l) ? l : []).filter((q) => Array.isArray(q) && q.length === 2 && q.every((v) => typeof v === 'number' && Number.isFinite(v))).slice(0, PUNTI).map((q) => q.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000));

export function normalizzaTratto(p) {
  const o = p && typeof p === 'object' ? p : {};
  return {
    effetto: uno(o.effetto, NUOVI, ''), traccia: latraccia(o.traccia), porta: uno(o.porta, PORTE, 'webcam'),
    ms: Math.round(num(o.ms, MISURE.ms)), forma: uno(o.forma, FORME, 'tutto'), verso: Math.round(num(o.verso, MISURE.verso)), x: num(o.x, MISURE.x), y: num(o.y, MISURE.y),
    morbido: num(o.morbido, MISURE.morbido), grana: Math.round(num(o.grana, MISURE.grana)), contrario: o.contrario === true,
    immagine: lasagoma(o.immagine),
    moto: uno(o.moto, MOTI, 'fermo'), forza: num(o.forza, MISURE.forza), tinta: latinta(o.tinta, '#ffffff'), bordo: num(o.bordo, MISURE.bordo), lampo: num(o.lampo, MISURE.lampo),
    curva: uno(o.curva, CURVE, 'dolce'),
  };
}
export const normalizzaTappa = (t) => ({
  sosta: Math.round(num(t?.sosta, MISURE.sosta)), fondo: latinta(t?.fondo, '#ba007a'), immagine: lasagoma(t?.immagine), intera: t?.intera === true,
  retino: t?.retino !== false, semplice: t?.semplice === true, testo: testo(t?.testo, 60), inchiostro: latinta(t?.inchiostro, '#ffffff'), grande: num(t?.grande, MISURE.grande), poi: normalizzaTratto(t?.poi),
});
export function normalizzaPassaggio(p) {
  const o = p && typeof p === 'object' ? p : {}, z = o.pezzi && typeof o.pezzi === 'object' ? o.pezzi : {};
  return {
    ...normalizzaTratto(o), resta: o.resta === true, tappe: (Array.isArray(o.tappe) ? o.tappe : []).slice(0, TAPPE).map(normalizzaTappa),
    pezzi: { gesto: uno(z.gesto, GESTI, 'niente'), passo: Math.round(num(z.passo, MISURE['pezzi.passo'])), ms: Math.round(num(z.ms, MISURE['pezzi.ms'])), dopo: Math.round(num(z.dopo, MISURE['pezzi.dopo'])), verso: Math.round(num(z.verso, MISURE['pezzi.verso'])) },
  };
}
export const tratti = (o) => [o, ...o.tappe.map((t) => t.poi)];
export const ultimoTratto = (o) => o.tappe.reduce((s, t, i) => s + t.sosta + (i ? o.tappe[i - 1].poi.ms : o.ms), 0);
export const durataTutta = (o) => ultimoTratto(o) + tratti(o).at(-1).ms;
export function dove(o, ms) {
  let da = 0;
  for (const [i, x] of tratti(o).entries()) {
    const ultimo = i === o.tappe.length, sosta = ultimo ? 0 : o.tappe[i].sosta;
    if (ultimo || ms < da + x.ms) return { i, o: x, t: Math.min(1, Math.max(0, (ms - da) / x.ms)), da };
    if (ms < da + x.ms + sosta) return { i, o: x, t: 1, da };
    da += x.ms + sosta;
  }
}
export function normalizzaGesto(g) {
  if (!g || typeof g !== 'object' || !GESTI.includes(g.gesto)) return null;
  return { gesto: g.gesto, ritardo: Math.round(num(g.ritardo, GESTO.ritardo)), ms: Math.round(num(g.ms, GESTO.ms)), verso: Math.round(num(g.verso, GESTO.verso)), curva: uno(g.curva, CURVE, 'frena') };
}
export function normalizzaViva(a) {
  if (!a || typeof a !== 'object' || !VIVE.includes(a.tipo)) return null;
  return { tipo: a.tipo, forza: num(a.forza, [0, 1, .4]), ms: Math.round(num(a.ms, [300, 30000, 3000])) };
}
export function normalizzaPosti(l, posizione, max) {
  const visti = new Set(), out = [];
  for (const x of Array.isArray(l) ? l : []) {
    const id = String(x?.id || ''), o = posizione(x?.o, 'o'), v = posizione(x?.v, 'v');
    if (out.length >= max || !/^[a-z0-9]{1,24}$/.test(id) || visti.has(id) || !o || !v) continue;
    visti.add(id); out.push({ id, nome: testo(x.nome, 40) || 'Posto', o, v });
  }
  return out;
}
export const normalizzaMossa = (m) => ({ ms: Math.round(num(m?.ms, [0, 5000, 600])), curva: uno(m?.curva, CURVE, 'dolce') });

export const PRONTE = Object.freeze(Object.fromEntries(Object.entries({
  dissolvenza: { ms: 300, curva: 'lineare' },
  sciame: { effetto: 'sciame', ms: 2200, grana: 10, forza: .5, curva: 'lineare' },
  tuffocam: { effetto: 'dentro', ms: 1300, curva: 'lineare' },
  diorama: { effetto: 'diorama', ms: 2400, forza: .5, curva: 'lineare' },
  goccia: { effetto: 'acqua', ms: 1800, grana: 2, forza: .5, curva: 'lineare' },
  acquazzone: { effetto: 'acqua', ms: 2200, grana: 26, forza: .45, curva: 'lineare' },
  vetro: { effetto: 'vetro', ms: 1700, grana: 14, forza: .5, x: .62, y: .4, curva: 'lineare' },
  telo: { effetto: 'telo', ms: 1500, verso: 330, forza: .5, curva: 'lineare' },
  matita: { effetto: 'tratto', ms: 2800, tinta: '#17171c', curva: 'lineare' },
  pennellata: { effetto: 'mano', ms: 1600, grana: 14, curva: 'lineare' },
  annuncio: { effetto: 'mano', ms: 900, grana: 16, curva: 'lineare', tappe: [{ sosta: 700, fondo: '#ba007a', testo: '{scena}', inchiostro: '#ffffff', grande: .6, poi: { effetto: 'vetro', ms: 1300, grana: 10, forza: .6, curva: 'lineare' } }] },
  inchiostro: { ms: 1100, forma: 'inchiostro', morbido: .08, grana: 9, bordo: .5, tinta: '#101014' },
  retino: { ms: 900, forma: 'retino', morbido: .04, grana: 22, verso: 35 },
  squarcio: { ms: 650, forma: 'tendina', verso: 24, morbido: .01, bordo: .8, tinta: '#ffffff', moto: 'colpo', forza: .5, curva: 'accelera' },
  iride: { ms: 750, forma: 'cerchio', morbido: .02, bordo: .35, tinta: '#ffffff' },
  sipario: { ms: 1000, forma: 'strisce', verso: 0, grana: 9, morbido: .05 },
  mosaico: { ms: 900, forma: 'quadri', verso: 45, grana: 14, morbido: .15 },
  lancetta: { ms: 900, forma: 'orologio', morbido: .01, bordo: .4, curva: 'lineare' },
  lampo: { ms: 500, lampo: 1, tinta: '#ffffff' },
  tuffo: { ms: 700, moto: 'zoom', forza: .8, lampo: .15 },
  vortice: { ms: 1000, moto: 'gira', forza: .7 },
  spinta: { ms: 600, moto: 'spinge', verso: 0, curva: 'frena' },
  carta: { ms: 650, moto: 'copre', verso: 270, curva: 'frena' },
  nebbia: { ms: 900, moto: 'sfoca', forza: .7 },
  interferenza: { ms: 700, moto: 'disturbo', forza: .7, forma: 'quadri', grana: 30, morbido: .02, curva: 'lineare' },
  braci: { ms: 1300, forma: 'luce', morbido: .25, bordo: .7, tinta: '#ff7a1a' },
  regia: { ms: 700, resta: true },
  entrata: { ms: 500, curva: 'lineare', pezzi: { gesto: 'scivola', passo: 140, ms: 550, dopo: 150, verso: 180 } },
}).map(([k, v]) => [k, Object.freeze(normalizzaPassaggio(v))])));

const ID = /^[a-z0-9_-]{1,40}$/i;
export const valida = (q) => q === 'taglio' || q === 'dissolvenza' || (/^p:/.test(q) && Object.hasOwn(PRONTE, String(q).slice(2))) || (/^m:/.test(q) && ID.test(String(q).slice(2)));
export function normalizzaMie(l, max) {
  const visti = new Set(), out = [];
  for (const x of Array.isArray(l) ? l : []) {
    const id = String(x?.id || '');
    if (out.length >= max || !ID.test(id) || visti.has(id)) continue;
    visti.add(id); out.push({ id, nome: testo(x.nome, 40) || 'Transizione', ...normalizzaPassaggio(x) });
  }
  return out;
}
export function risolvi(quale, mie = []) {
  if (quale === 'taglio') return null;
  if (/^m:/.test(quale)) { const m = mie.find((x) => x.id === quale.slice(2)); if (m) return m; }
  return PRONTE[/^p:/.test(quale) ? quale.slice(2) : ''] || PRONTE.dissolvenza;
}

export function curva(nome, t) {
  const u = Math.min(1, Math.max(0, t));
  if (u === 0 || u === 1 || nome === 'lineare') return u;
  if (nome === 'accelera') return u * u * u;
  if (nome === 'frena') return 1 - (1 - u) ** 3;
  if (nome === 'rimbalzo') return 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2;
  return u * u * (3 - 2 * u);
}

export const FERMA = Object.freeze({ op: 1, dx: 0, dy: 0, k: 1, giro: 0, sfoca: 0 });
const direzione = (gradi) => { const a = gradi * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
export function posa(g, t, { p, W, H, esce = false }) {
  if (g.gesto === 'subito') return (t >= g.ritardo) === esce ? null : FERMA;
  const u = Math.min(1, Math.max(0, (t - g.ritardo) / g.ms)), k = curva(g.curva, esce ? 1 - u : u), via = 1 - k;
  if (k === 1) return FERMA;
  if (k === 0) return null;
  const s = { ...FERMA };
  if (g.gesto === 'dissolve') s.op = Math.min(1, k);
  if (g.gesto === 'sfoca') { s.op = Math.min(1, k); s.sfoca = Math.max(0, via) * 28; }
  if (g.gesto === 'cresce' || g.gesto === 'gira') { s.k = Math.max(.001, k); s.op = Math.min(1, k * 3); if (g.gesto === 'gira') s.giro = via * 200; }
  if (g.gesto === 'scivola' || g.gesto === 'cade') {
    const [x, y] = g.gesto === 'cade' ? [0, -1] : direzione(g.verso);
    const lx = x > .001 ? (W - p.x) / x : x < -.001 ? (p.x + p.w) / -x : Infinity, ly = y > .001 ? (H - p.y) / y : y < -.001 ? (p.y + p.h) / -y : Infinity, l = Math.min(lx, ly);
    s.dx = x * l * via; s.dy = y * l * via;
  }
  return s;
}

export function posaViva(a, ora, p) {
  const giro = (ora / a.ms) % 1, f = giro * 2 * Math.PI, s = { ...FERMA }, lato = Math.min(p.w, p.h);
  if (a.tipo === 'galleggia') { s.dy = Math.sin(f) * a.forza * lato * .16; s.giro = Math.cos(f) * a.forza * 3; }
  if (a.tipo === 'pulsa') s.k = 1 + a.forza * .16 * (1 - Math.cos(f));
  if (a.tipo === 'dondola') s.giro = Math.sin(f) * a.forza * 30;
  if (a.tipo === 'trema') { s.dx = (Math.sin(f * 13) + Math.sin(f * 29)) * a.forza * lato * .03; s.dy = (Math.sin(f * 17) + Math.cos(f * 23) - 1) * a.forza * lato * .03; }
  if (a.tipo === 'gira') s.giro = giro * 360;
  return s;
}
export const unisci = (a, b) => (!a || !b ? null : a === FERMA ? b : b === FERMA ? a : { op: a.op * b.op, dx: a.dx + b.dx, dy: a.dy + b.dy, k: a.k * b.k, giro: a.giro + b.giro, sfoca: a.sfoca + b.sfoca });

export function gestoDi(f, i, o, esce) {
  const suo = esce ? f.esce : f.entra;
  if (suo && !esce) return suo;
  if (suo) { const k = Math.min(1, o.ms / (suo.ritardo + suo.ms)); return { ...suo, ritardo: suo.ritardo * k, ms: Math.max(1, suo.ms * k) }; }
  const z = o.pezzi;
  if (esce || z.gesto === 'niente' || f.tipo === 'overlay') return null;
  return { gesto: z.gesto, ms: z.ms, verso: z.verso, ritardo: z.dopo + i * z.passo, curva: o.curva === 'rimbalzo' ? 'rimbalzo' : 'frena' };
}
export const fineGesto = (g) => g.ritardo + (g.gesto === 'subito' ? 0 : g.ms);
export function gestiEntrata(o, scena, f, tolti = new Set()) {
  const out = new Map(); let i = 0;
  for (const x of scena?.fonti || []) {
    if (!x.pos[f]?.vis || tolti.has(x.id)) continue;
    const g = gestoDi(x, i, o, false);
    if (x.tipo !== 'overlay') i++;
    if (g) out.set(x.id, g);
  }
  return out;
}

const segno = (f) => f.tipo + '|' + (f.media?.impronta || f.dispositivo || (f.tipo === 'testo' ? f.testo : f.tipo === 'overlay' ? f.overlay : ''));
const tocca = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export function chiResta(da, a, f) {
  const vivi = (s) => (s?.fonti || []).filter((x) => x.pos[f]?.vis), A = vivi(da), B = vivi(a), presi = new Set();
  let coppie = [];
  for (const y of B) { const x = A.find((z) => !presi.has(z.id) && segno(z) === segno(y)); if (x) { presi.add(x.id); coppie.push({ da: x, a: y }); } }
  const regge = (c) => {
    const su = new Set(coppie.flatMap((d) => [d.da.id, d.a.id]));
    const coperto = (l, x) => l.slice(l.indexOf(x) + 1).some((z) => !su.has(z.id) && tocca(x.pos[f], z.pos[f]));
    const scavalcato = coppie.some((d) => (A.indexOf(d.da) > A.indexOf(c.da)) !== (B.indexOf(d.a) > B.indexOf(c.a)));
    return !coperto(A, c.da) && !coperto(B, c.a) && !scavalcato;
  };
  for (let via; (via = coppie.find((c) => !regge(c)));) coppie = coppie.filter((c) => c !== via);
  return coppie;
}
export const fraDue = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: Math.max(1, a.w + (b.w - a.w) * k), h: Math.max(1, a.h + (b.h - a.h) * k), vis: true });

const VERTICE = `#version 300 es
out vec2 v; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); v = vec2(p.x + 1., 1. - p.y) * .5; gl_Position = vec4(p, 0., 1.); }`;
const PUNTO = `#version 300 es
precision highp float;
uniform sampler2D u_a, u_b, u_d; uniform float u_p, u_m, u_asp, u_aspd, u_morbido, u_grana, u_forza, u_bordo, u_lampo; uniform vec2 u_verso, u_c; uniform vec3 u_tinta; uniform int u_forma, u_moto; uniform bool u_contrario;
in vec2 v; out vec4 o;
float caso(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
float onda(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(caso(i), caso(i + vec2(1, 0)), f.x), mix(caso(i + vec2(0, 1)), caso(i + vec2(1, 1)), f.x), f.y); }
float macchia(vec2 q) { float s = 0., k = .5; for (int i = 0; i < 5; i++) { s += onda(q) * k; q = q * 2.03 + 17.1; k *= .5; } return clamp((s - .2) / .58, 0., 1.); }
float lungo(vec2 q) { return dot(q, u_verso) / (u_asp * abs(u_verso.x) + abs(u_verso.y)) + .5; }
float mappa(vec2 uv) {
  vec2 q = (uv - .5) * vec2(u_asp, 1.), c = (u_c - .5) * vec2(u_asp, 1.); float lontano = length(vec2(u_asp, 1.) * .5 + abs(c));
  if (u_forma == 1) return lungo(q);
  if (u_forma == 2) return length(q - c) / lontano;
  if (u_forma == 3) return fract(atan(q.x - c.x, c.y - q.y) / 6.2831853 + 1.);
  if (u_forma == 4) return fract(lungo(q) * u_grana * .9999);
  if (u_forma == 5) { vec2 g = floor(q * u_grana) + .5; return lungo(g / u_grana) * .55 + caso(g) * .45; }
  if (u_forma == 6) return macchia(q * u_grana * .6 + 31.) * .62 + length(q - c) / lontano * .38;
  if (u_forma == 7) { vec2 r = vec2(dot(q, u_verso), dot(q, vec2(-u_verso.y, u_verso.x))) * u_grana, g = floor(r) + .5; vec2 l = vec2(dot(g, vec2(u_verso.x, -u_verso.y)), dot(g, vec2(u_verso.y, u_verso.x))) / u_grana; return lungo(l) * .5 + length(r - g) * .7; }
  if (u_forma == 8) return dot(texture(u_a, uv).rgb, vec3(.299, .587, .114));
  if (u_forma == 9) { vec2 k = u_asp > u_aspd ? vec2(1., u_aspd / u_asp) : vec2(u_asp / u_aspd, 1.); return dot(texture(u_d, (uv - .5) * k + .5).rgb, vec3(.299, .587, .114)); }
  return 0.;
}
vec2 girato(vec2 uv, float g) { vec2 q = (uv - u_c) * vec2(u_asp, 1.); float a = g * smoothstep(1.1, 0., length(q)), s = sin(a), c = cos(a); return vec2(c * q.x - s * q.y, s * q.x + c * q.y) / vec2(u_asp, 1.) + u_c; }
bool dentro(vec2 q) { return all(greaterThanEqual(q, vec2(0.))) && all(lessThanEqual(q, vec2(1.))); }
vec3 sfocata(sampler2D t, vec2 uv, float r) {
  if (r <= 0.) return texture(t, uv).rgb;
  float lod = log2(1. + r * 24.); vec3 s = textureLod(t, uv, lod).rgb;
  for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996, k = sqrt((float(i) + .5) / 16.) * r * .06; s += textureLod(t, uv + vec2(cos(a) / u_asp, sin(a)) * k, lod).rgb; }
  return s / 17.;
}
void main() {
  if (u_p <= 0. || (u_p >= 1. && u_m == 1.)) { o = vec4(u_p <= 0. ? texture(u_a, v).rgb : texture(u_b, v).rgb, 1.); return; }
  float p = u_p, m = u_m, gobba = sin(3.14159265 * p), r = 0.; vec2 ua = v, ub = v; bool qa = true, qb = true; vec3 a, b;
  if (u_moto == 1 || u_moto == 2) { vec2 d = u_verso / max(abs(u_verso.x), abs(u_verso.y)); ub = v + d * (1. - m); if (u_moto == 1) ua = v - d * m; qa = dentro(ua); qb = dentro(ub); }
  if (u_moto == 3) { ua = (v - u_c) / (1. + u_forza * 2.5 * m) + u_c; ub = (v - u_c) / (1. + u_forza * 1.6 * max(0., 1. - m)) + u_c; }
  if (u_moto == 4) { ua = girato(v, u_forza * 9. * m); ub = girato(v, u_forza * -9. * (1. - m)); }
  if (u_moto == 5) r = u_forza * gobba;
  if (u_moto == 7) { vec2 z = vec2(sin(p * 71.), cos(p * 59.)) * u_forza * .035 * (1. - p) * (1. - p) * p * 6.75; ua += z; ub += z; }
  if (u_moto == 6) {
    float tempo = floor(p * 14.), riga = floor(v.y * mix(9., 46., caso(vec2(tempo, 3.)))), s = (caso(vec2(riga, tempo)) - .5) * step(.55, caso(vec2(tempo + 7., riga))) * u_forza * .28 * gobba, c = u_forza * .018 * gobba;
    ua.x += s; ub.x += s; vec2 z = vec2(c, 0.);
    a = vec3(texture(u_a, ua + z).r, texture(u_a, ua).g, texture(u_a, ua - z).b); b = vec3(texture(u_b, ub + z).r, texture(u_b, ub).g, texture(u_b, ub - z).b);
  } else { a = sfocata(u_a, ua, r); b = sfocata(u_b, ub, r); }
  float k = p, s = max(.004, u_morbido), filo = 0.;
  if (u_forma > 0) {
    float x = clamp(mappa(v), 0., 1.); if (u_contrario) x = 1. - x;
    float y = p * (1. + s) - x; k = smoothstep(0., 1., y / s);
    filo = (1. - smoothstep(0., .02 + u_bordo * .07 + s * .5, abs(y - s * .5))) * smoothstep(0., .06, p) * (1. - smoothstep(.94, 1., p)) * min(1., u_bordo * 1.6);
  } else if (u_moto == 1 || u_moto == 2) k = 1.;
  if (!qb) { k = 0.; filo = 0.; } else if (!qa) k = 1.;
  vec3 c = !qa && !qb ? vec3(0.) : mix(a, b, k);
  c = mix(c, u_tinta, filo);
  o = vec4(mix(c, u_tinta, u_lampo * pow(gobba, 3.)), 1.);
}`;

export function creaPassaggi({ tela = null } = {}) {
  let gl = null, dove = {}, trame = [], guasto = '', perso = false, formaDi = null, nuovi = null, base = null, intoppo = '';
  function monta() {
    if (gl || guasto || perso) return !!gl;
    try {
      tela ||= typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(16, 16) : document.createElement('canvas');
      gl = tela.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('webgl2');
      tela.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); perso = true; gl = null; formaDi = null; nuovi = null; });
      tela.addEventListener('webglcontextrestored', () => { perso = false; });
      const pezzo = (tipo, t) => { const s = gl.createShader(tipo); gl.shaderSource(s, t); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const programma = (v, f) => {
        const p = gl.createProgram(); gl.attachShader(p, pezzo(gl.VERTEX_SHADER, v)); gl.attachShader(p, pezzo(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        return p;
      };
      const p = programma(VERTICE, PUNTO); base = { p, lista: gl.createVertexArray() }; gl.useProgram(p); gl.bindVertexArray(base.lista);
      dove = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (t[k] = gl.getUniformLocation(p, 'u_' + k))) });
      trame = [0, 1, 2].map((i) => {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.MIRRORED_REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
        return t;
      });
      nuovi = creaNuovi(gl, { programma, trame });
      gl.uniform1i(dove.a, 0); gl.uniform1i(dove.b, 1); gl.uniform1i(dove.d, 2);
    } catch (e) { guasto = String(e?.message || e).slice(0, 200); gl = null; }
    return !!gl;
  }
  function carica(i, el, sfuma) {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, trame[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sfuma ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (sfuma) gl.generateMipmap(gl.TEXTURE_2D);
  }
  return {
    fondi(a, b, o, t, forma = null, con = {}) {
      if (!monta()) return null;
      const w = a.width, h = a.height, m = curva(o.curva, t), p = t <= 0 ? 0 : t >= 1 ? 1 : Math.min(1, Math.max(.0001, m)), g = o.verso * Math.PI / 180, x = parseInt(o.tinta.slice(1), 16);
      try {
        if (tela.width !== w) tela.width = w;
        if (tela.height !== h) tela.height = h;
        const sfuma = !!o.effetto || o.moto === 'sfoca'; carica(0, a, sfuma); carica(1, b, sfuma);
        if (o.effetto) { nuovi.disegna(o.effetto, { a, b, o, p, w, h, chiave: '', ...con }); return tela; }
        gl.useProgram(base.p); gl.bindVertexArray(base.lista);
        const conForma = o.forma === 'immagine' && forma;
        if (conForma && formaDi !== forma) { carica(2, forma, false); formaDi = forma; }
        gl.viewport(0, 0, w, h);
        gl.uniform1i(dove.forma, o.forma === 'immagine' && !conForma ? 0 : FORME.indexOf(o.forma)); gl.uniform1i(dove.moto, MOTI.indexOf(o.moto)); gl.uniform1i(dove.contrario, o.contrario ? 1 : 0);
        gl.uniform1f(dove.p, p); gl.uniform1f(dove.m, m); gl.uniform1f(dove.asp, w / h); gl.uniform1f(dove.aspd, conForma ? (forma.naturalWidth || forma.width) / (forma.naturalHeight || forma.height) : 1);
        for (const k of ['morbido', 'grana', 'forza', 'bordo', 'lampo']) gl.uniform1f(dove[k], o[k]);
        gl.uniform2f(dove.verso, Math.cos(g), Math.sin(g)); gl.uniform2f(dove.c, o.x, o.y); gl.uniform3f(dove.tinta, (x >> 16) / 255, (x >> 8 & 255) / 255, (x & 255) / 255);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } catch (e) { intoppo = String(e?.message || e).slice(0, 300); return null; }
      return tela;
    },
    scalda(o) { try { if (monta()) { for (const x of tratti(o)) if (x.effetto) nuovi.scalda(x.effetto); } } catch (e) { intoppo = String(e?.message || e).slice(0, 300); } },
    stato: () => ({ guasto: guasto || intoppo, perso }),
  };
}
