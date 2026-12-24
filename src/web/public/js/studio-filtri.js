// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const MISURE = Object.freeze({
  colore: Object.freeze({ luce: [-1, 1, 0], contrasto: [-1, 1, 0], colori: [-1, 1, 0], caldo: [-1, 1, 0], tinta: [-1, 1, 0], nitido: [0, 1, 0], sfoca: [0, 1, 0] }),
  chiave: Object.freeze({ simile: [0, 1, .38], morbido: [0, 1, .12], riflesso: [0, 1, .5] }),
  persona: Object.freeze({ bordo: [0, 1, .5], forza: [0, 1, .5] }),
  forma: Object.freeze({ angoli: [0, 1, .18], bordo: [0, 40, 0], ombra: [0, 1, 0], opaco: [0, 1, 1], giro: [-180, 180, 0] }),
  taglio: Object.freeze({ su: [0, .9, 0], giu: [0, .9, 0], sx: [0, .9, 0], dx: [0, .9, 0] }),
});
const RESTA = .1;
export const SFONDI = Object.freeze(['no', 'chiave', 'via', 'sfocato']);
export const FORME = Object.freeze(['riquadro', 'angoli', 'cerchio']);
export const FILTRABILI = Object.freeze(['webcam', 'schermo', 'video', 'immagine', 'remota']);
export const CON_PERSONA = Object.freeze(['webcam', 'remota', 'video', 'immagine']);
export const RICETTE = Object.freeze({
  naturale: {}, viva: { colori: .22, contrasto: .12, luce: .03 }, calda: { caldo: .28, colori: .08, luce: .03 }, fredda: { caldo: -.26, contrasto: .06 },
  morbida: { contrasto: -.16, luce: .07, colori: -.06 }, cinema: { contrasto: .22, colori: -.14, caldo: .1, tinta: -.04 }, bianconero: { colori: -1, contrasto: .14 }, notte: { luce: .24, contrasto: -.1, colori: .1 },
});

const ESA = /^#[0-9a-f]{6}$/i, IMPRONTA = /^[0-9a-f]{64}$/;
const fra = (v, [a, b, d]) => { const n = Number(v); return v === null || v === '' || !Number.isFinite(n) ? d : Math.round(Math.min(b, Math.max(a, n)) * 1000) / 1000; };
const gruppo = (g, q) => Object.fromEntries(Object.entries(MISURE[g]).map(([k, m]) => [k, fra(q?.[k], m)]));
const uguale = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function vuoti() {
  return { acceso: true, sfondo: 'no', chiave: { colore: '#00d23c', ...gruppo('chiave') }, persona: gruppo('persona'), colore: gruppo('colore'), forma: { tipo: 'riquadro', tintaBordo: '#ffffff', specchio: false, ...gruppo('forma') }, taglio: gruppo('taglio') };
}
export function normalizzaFiltri(fx, tipo = 'webcam') {
  if (!fx || typeof fx !== 'object' || !FILTRABILI.includes(tipo)) return null;
  const sfondo = SFONDI.includes(fx.sfondo) && (fx.sfondo === 'no' || fx.sfondo === 'chiave' || CON_PERSONA.includes(tipo)) ? fx.sfondo : 'no';
  const v = vuoti(), tinta = (t, d) => (ESA.test(String(t || '')) ? String(t).toLowerCase() : d);
  const r = {
    acceso: fx.acceso !== false, sfondo, chiave: { colore: tinta(fx.chiave?.colore, v.chiave.colore), ...gruppo('chiave', fx.chiave) }, persona: gruppo('persona', fx.persona), colore: gruppo('colore', fx.colore),
    forma: { tipo: FORME.includes(fx.forma?.tipo) ? fx.forma.tipo : 'riquadro', tintaBordo: tinta(fx.forma?.tintaBordo, v.forma.tintaBordo), specchio: fx.forma?.specchio === true, ...gruppo('forma', fx.forma) },
    taglio: gruppo('taglio', fx.taglio),
  };
  for (const [a, b] of [['su', 'giu'], ['sx', 'dx']]) { const s = r.taglio[a] + r.taglio[b]; if (s > 1 - RESTA) for (const k of [a, b]) r.taglio[k] = Math.floor(r.taglio[k] / s * (1 - RESTA) * 1000) / 1000; }
  if (IMPRONTA.test(String(fx.lut?.impronta || ''))) r.lut = { impronta: String(fx.lut.impronta), nome: String(fx.lut.nome || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 60), forza: fra(fx.lut.forza, [0, 1, 1]) };
  return !r.lut && uguale({ ...r, acceso: true }, v) ? null : r;
}

export const toccaColore = (fx) => !!fx && Object.entries(MISURE.colore).some(([k, m]) => fx.colore[k] !== m[2]);
export const daLavorare = (fx) => !!fx && fx.acceso && (fx.sfondo !== 'no' || toccaColore(fx) || !!fx.lut?.forza);
export const conPersona = (fx) => !!fx && fx.acceso && (fx.sfondo === 'via' || fx.sfondo === 'sfocato');
export const trasparente = (fx) => !!fx && fx.acceso && (fx.sfondo === 'chiave' || fx.sfondo === 'via');
export const conForma = (fx) => !!fx && fx.acceso && (fx.forma.tipo !== 'riquadro' || fx.forma.specchio || fx.forma.bordo > 0 || fx.forma.ombra > 0 || fx.forma.opaco < 1 || fx.forma.giro !== 0);
export const ritagliata = (fx) => !!fx && fx.acceso && Object.values(fx.taglio).some((v) => v > 0);
export const conta = (fx) => (fx?.acceso ? [fx.sfondo !== 'no', toccaColore(fx) || !!fx.lut?.forza, conForma(fx), ritagliata(fx)].filter(Boolean).length : 0);

export function pezzo(vw, vh, fx, specchio = false) {
  if (!ritagliata(fx)) return { x: 0, y: 0, w: vw, h: vh };
  const t = fx.taglio, sx = specchio ? t.dx : t.sx;
  return { x: vw * sx, y: vh * t.su, w: vw * (1 - t.sx - t.dx), h: vh * (1 - t.su - t.giu) };
}
export function cornice(p, fx) {
  if (!fx?.acceso || fx.forma.tipo !== 'cerchio') return p;
  const l = Math.min(p.w, p.h); return { x: p.x + (p.w - l) / 2, y: p.y + (p.h - l) / 2, w: l, h: l };
}

export function rgb(esa) { const n = parseInt(String(esa).slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
export function croma([r, g, b]) { return [-.168736 * r - .331264 * g + .5 * b, .5 * r - .418688 * g - .081312 * b]; }
export function resta(punto, k) {
  const [a, b] = croma(punto), [c, d] = croma(rgb(k.colore)), dist = Math.hypot(a - c, b - d), da = k.simile * .5, morbido = Math.max(.004, k.morbido * .35);
  const t = Math.min(1, Math.max(0, (dist - da) / morbido));
  return t * t * (3 - 2 * t);
}
export function coloreDaPunti(dati) {
  const p = []; for (let i = 0; i + 3 < dati.length; i += 4) if (dati[i + 3] > 200) p.push([dati[i], dati[i + 1], dati[i + 2]]);
  if (!p.length) return '';
  const mezzo = (k) => p.map((x) => x[k]).sort((x, y) => x - y)[p.length >> 1], m = [mezzo(0), mezzo(1), mezzo(2)];
  const vicini = p.filter((x) => Math.hypot(x[0] - m[0], x[1] - m[1], x[2] - m[2]) < 48), da = vicini.length ? vicini : p;
  return '#' + [0, 1, 2].map((k) => Math.round(da.reduce((s, x) => s + x[k], 0) / da.length).toString(16).padStart(2, '0')).join('');
}

export function leggiCubo(testo) {
  let n = 0, min = [0, 0, 0], max = [1, 1, 1]; const v = [];
  for (const riga of String(testo || '').split(/\r?\n/)) {
    const r = riga.trim(); if (!r || r[0] === '#') continue;
    const [k, ...resto] = r.split(/\s+/);
    if (k === 'LUT_3D_SIZE') { n = Number(resto[0]); continue; }
    if (k === 'DOMAIN_MIN') { min = resto.map(Number); continue; }
    if (k === 'DOMAIN_MAX') { max = resto.map(Number); continue; }
    if (/^[A-Z_]/.test(k)) continue;
    const t = r.split(/\s+/).map(Number); if (t.length !== 3 || !t.every(Number.isFinite)) return null;
    v.push(...t);
  }
  if (!Number.isInteger(n) || n < 2 || n > 65 || v.length !== n * n * n * 3 || max.some((x, i) => !(x > min[i]))) return null;
  return { n, dati: Uint8Array.from(v, (x, i) => Math.round(Math.min(1, Math.max(0, (x - min[i % 3]) / (max[i % 3] - min[i % 3]))) * 255)) };
}
