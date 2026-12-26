// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { grana, punta, PENNELLI } from './grafica-pennello.js';

export const LATO = 256, MASSIMO = 8192;
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const pieno = (w, h) => ({ x: 0, y: 0, w, h });
export const unione = (a, b) => (!a ? b : !b ? a : { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.max(a.x + a.w, b.x + b.w) - Math.min(a.x, b.x), h: Math.max(a.y + a.h, b.y + b.h) - Math.min(a.y, b.y) });
export const stringi = (r, w, h) => { if (!r) return null; const x = Math.max(0, Math.floor(r.x)), y = Math.max(0, Math.floor(r.y)), c = Math.min(w, Math.ceil(r.x + r.w)), e = Math.min(h, Math.ceil(r.y + r.h)); return c > x && e > y ? { x, y, w: c - x, h: e - y } : null; };

const bordi = new WeakMap();
export function confine(t) {
  if (!t) return null; if (bordi.has(t)) return bordi.get(t);
  const { data: d, width: w, height: h } = t; let a = w, b = h, c = -1, e = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; e = y; }
  const r = c < 0 ? null : { x: a, y: b, w: c - a + 1, h: e - b + 1 }; bordi.set(t, r); return r;
}

export function creaPitture() {
  const quadri = new Map(); let conto = 0;
  const nome = () => 'p-' + (++conto).toString(36) + (globalThis.crypto?.randomUUID?.().slice(0, 8) || '');
  const colonne = (w) => Math.ceil(w / LATO);
  function leggi(c, r, prima) {
    const x = c.getContext('2d', { willReadFrequently: false }), nx = colonne(c.width), ny = Math.ceil(c.height / LATO), t = prima ? prima.slice() : new Array(nx * ny).fill(null);
    if (!r) return t;
    for (let j = Math.floor(r.y / LATO); j < ny && j * LATO < r.y + r.h; j++) for (let i = Math.floor(r.x / LATO); i < nx && i * LATO < r.x + r.w; i++) {
      const d = x.getImageData(i * LATO, j * LATO, Math.min(LATO, c.width - i * LATO), Math.min(LATO, c.height - j * LATO)); t[j * nx + i] = confine(d) ? d : null;
    }
    return t;
  }
  function metti(w, h, tegole, ceppo) { const k = nome(); quadri.set(k, { w, h, tegole, ceppo }); return k; }
  function mostra(k) {
    const q = quadri.get(k); if (!q) return null; const c = q.ceppo;
    if (!c.tela) { c.tela = tela(q.w, q.h); c.ora = new Array(q.tegole.length).fill(null); }
    if (c.ora !== q.tegole) {
      const x = c.tela.getContext('2d'), nx = colonne(q.w);
      q.tegole.forEach((t, n) => { if (t === c.ora[n]) return; const i = (n % nx) * LATO, j = Math.floor(n / nx) * LATO; if (t) x.putImageData(t, i, j); else x.clearRect(i, j, LATO, LATO); });
      c.ora = q.tegole;
    }
    return c.tela;
  }
  return {
    ha: (k) => quadri.has(k), misura: (k) => { const q = quadri.get(k); return q && { w: q.w, h: q.h }; }, mostra,
    vuoto: (w, h) => metti(w, h, new Array(colonne(w) * Math.ceil(h / LATO)).fill(null), {}),
    da(img, w = img.width, h = img.height) { const c = tela(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h); const t = leggi(c, pieno(w, h)); return metti(w, h, t, { tela: c, ora: t }); },
    posa(k, c, r) { const q = quadri.get(k); r = stringi(r, q.w, q.h); return r ? metti(q.w, q.h, leggi(c, r, q.tegole), q.ceppo) : k; },
    allarga(k, su, destra, giu, sinistra) {
      const q = quadri.get(k), c = tela(q.w + sinistra + destra, q.h + su + giu); c.getContext('2d').drawImage(mostra(k), sinistra, su); const t = leggi(c, pieno(c.width, c.height)); return metti(c.width, c.height, t, { tela: c, ora: t });
    },
    contenuto(k) {
      const q = quadri.get(k), nx = colonne(q.w); let r = null;
      q.tegole.forEach((t, n) => { const b = confine(t); if (b) r = unione(r, { ...b, x: b.x + (n % nx) * LATO, y: b.y + Math.floor(n / nx) * LATO }); });
      return r;
    },
    tieni(vivi) { for (const k of quadri.keys()) if (!vivi.has(k)) quadri.delete(k); },
    peso() { const v = new Set(); for (const q of quadri.values()) for (const t of q.tegole) if (t) v.add(t); let s = 0; for (const t of v) s += t.data.length; return s; },
    blob: (k) => new Promise((ok, ko) => { const m = mostra(k), c = tela(m.width, m.height); c.getContext('2d').drawImage(m, 0, 0); c.toBlob((b) => (b ? ok(b) : ko(new Error('tela'))), 'image/png'); }),
  };
}

export function creaColpo({ base, modo, pennello = 'penna', misura, colore = '#000000', forza = 1, morbido = 0, sorgente = null, spostata = [0, 0], recinto = null, chiuso = false }) {
  const w = base.width, h = base.height, p = PENNELLI[pennello] || PENNELLI.penna, strato = tela(w, h), s = strato.getContext('2d'), esito = tela(w, h), o = esito.getContext('2d'), prova = tela(1, 1), q = prova.getContext('2d');
  o.drawImage(base, 0, 0); let sporco = null, tutto = null;
  const tinto = modo === 'colore' ? colore : '#000000', duro = p.punta === 'dura' && morbido > 0;
  function timbra(lista) {
    for (const t of lista) {
      const c = punta(p.punta, t.d, tinto, duro ? morbido : 0), d = t.d * c.width / (c.width - 2), m = Math.max(1, d);
      s.globalAlpha = t.d < 1 ? t.a * t.d : t.a;
      if (t.giro) { s.save(); s.translate(t.x, t.y); s.rotate(t.giro); s.drawImage(c, -m / 2, -m / 2, m, m); s.restore(); } else s.drawImage(c, t.x - m / 2, t.y - m / 2, m, m);
      const r = { x: t.x - m * .75 - 1, y: t.y - m * .75 - 1, w: m * 1.5 + 2, h: m * 1.5 + 2 }; sporco = unione(sporco, r);
    }
    return componi();
  }
  function componi(area = null) {
    const r = stringi(area || sporco, w, h); sporco = null; if (!r) return esito; tutto = unione(tutto, r);
    prova.width = r.w; prova.height = r.h; q.globalCompositeOperation = 'source-over'; q.drawImage(strato, -r.x, -r.y);
    if (p.grana && modo !== 'sorgente') { q.globalCompositeOperation = 'destination-in'; q.fillStyle = q.createPattern(grana(), 'repeat'); q.setTransform(p.grana, 0, 0, p.grana, -r.x, -r.y); q.fillRect(r.x / p.grana, r.y / p.grana, r.w / p.grana, r.h / p.grana); q.setTransform(1, 0, 0, 1, 0, 0); }
    if (modo === 'sorgente') { q.globalCompositeOperation = 'source-in'; q.drawImage(sorgente, spostata[0] - r.x, spostata[1] - r.y); }
    if (recinto) { q.globalCompositeOperation = 'destination-in'; q.drawImage(recinto, -r.x, -r.y); }
    o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(r.x, r.y, r.w, r.h); o.drawImage(base, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
    o.globalAlpha = forza * (modo === 'colore' && p.forza || 1); o.globalCompositeOperation = modo === 'gomma' ? 'destination-out' : chiuso ? 'source-atop' : modo === 'colore' && p.fusione || 'source-over'; o.drawImage(prova, r.x, r.y);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; return esito;
  }
  return { timbra, esito, strato, area: () => tutto, versa(fa) { fa(s); return componi(pieno(w, h)); } };
}

export function creaSbava({ base, misura, forza = .6, recinto = null }) {
  const w = base.width, h = base.height, esito = tela(w, h), o = esito.getContext('2d'), n = Math.max(2, Math.ceil(misura)), posa = 1 - (1 - forza) ** .34, tiene = (forza * .9) ** .34, dita = tela(n, n), d = dita.getContext('2d'), m = tela(n, n), x = m.getContext('2d'), sagoma = punta('morbida', n);
  o.drawImage(base, 0, 0); let tutto = null, piene = false;
  return { esito, area: () => tutto, timbra(lista) {
    for (const t of lista) {
      const i = Math.round(t.x - n / 2), j = Math.round(t.y - n / 2);
      if (!piene) { d.drawImage(esito, -i, -j); piene = true; continue; }
      x.globalCompositeOperation = 'copy'; x.drawImage(dita, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(sagoma, 0, 0, n, n); if (recinto) x.drawImage(recinto, -i, -j);
      d.globalCompositeOperation = 'copy'; d.globalAlpha = 1; const prima = tela(n, n); prima.getContext('2d').drawImage(esito, -i, -j);
      o.globalAlpha = posa * t.a; o.drawImage(m, i, j); o.globalAlpha = 1;
      d.globalCompositeOperation = 'source-over'; d.globalAlpha = 1 - tiene; d.drawImage(prima, 0, 0); d.globalAlpha = 1;
      tutto = unione(tutto, { x: i, y: j, w: n, h: n });
    }
    return esito;
  } };
}

export function ritoccata(base, come) {
  const c = tela(base.width, base.height), x = c.getContext('2d'), n = Math.max(1.5, Math.max(base.width, base.height) / 260);
  if (come === 'sfoca') { x.filter = `blur(${n}px)`; x.drawImage(base, 0, 0); }
  else if (come === 'chiaro') { x.filter = 'brightness(1.35)'; x.drawImage(base, 0, 0); }
  else if (come === 'scuro') { x.filter = 'brightness(.68)'; x.drawImage(base, 0, 0); }
  else if (come === 'vivo') { x.filter = 'saturate(1.9)'; x.drawImage(base, 0, 0); }
  else if (come === 'spento') { x.filter = 'saturate(0)'; x.drawImage(base, 0, 0); }
  else {
    x.filter = `blur(${Math.min(3, n)}px)`; x.drawImage(base, 0, 0); const m = x.getImageData(0, 0, c.width, c.height), y = tela(c.width, c.height).getContext('2d'); y.drawImage(base, 0, 0); const o = y.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < o.data.length; i += 4) for (let k = 0; k < 3; k++) o.data[i + k] += (o.data[i + k] - m.data[i + k]) * 1.1;
    x.putImageData(o, 0, 0);
  }
  return c;
}

export function rattoppa(dati, w, h, buco, { giri = 160 } = {}) {
  let a = w, b = h, c = -1, e = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (buco[y * w + x]) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; e = y; }
  if (c < 0) return null;
  const orlo = []; for (let y = Math.max(1, b - 1); y <= Math.min(h - 2, e + 1); y++) for (let x = Math.max(1, a - 1); x <= Math.min(w - 2, c + 1); x++) { const i = y * w + x; if (!buco[i] && (buco[i - 1] || buco[i + 1] || buco[i - w] || buco[i + w])) orlo.push(i); }
  const passo = Math.max(1, Math.floor(orlo.length / 90)), campione = orlo.filter((_, i) => i % passo === 0), lw = c - a + 1, lh = e - b + 1, lontano = Math.max(lw, lh) * 3; let meglio = null;
  for (const giro of [1.05, 1.35, 1.8, 2.4, 3]) for (let g = 0; g < 32; g++) {
    const v = g / 32 * Math.PI * 2, dx = Math.round(Math.cos(v) * lw * giro), dy = Math.round(Math.sin(v) * lh * giro);
    if (Math.hypot(dx, dy) > lontano || a + dx - 1 < 0 || c + dx + 1 >= w || b + dy - 1 < 0 || e + dy + 1 >= h) continue;
    let tocca = false; for (let y = b; y <= e && !tocca; y += 2) for (let x = a; x <= c; x += 2) if (buco[y * w + x] && buco[(y + dy) * w + x + dx]) { tocca = true; break; }
    if (tocca) continue;
    let s = giro * 40; for (const i of campione) { const j = i + dy * w + dx; for (let k = 0; k < 3; k++) { const q = dati[i * 4 + k] - dati[j * 4 + k]; s += q * q / campione.length; } if (dati[j * 4 + 3] < 250) s += 4e4 / campione.length; }
    if (!meglio || s < meglio.s) meglio = { s, dx, dy };
  }
  if (!meglio || !orlo.length) return null;
  const salto = meglio.dy * w + meglio.dx, W = lw + 2, H = lh + 2, dentro = []; for (let y = b; y <= e; y++) for (let x = a; x <= c; x++) if (buco[y * w + x]) dentro.push((y - b + 1) * W + x - a + 1);
  for (let k = 0; k < 3; k++) {
    const m = new Float32Array(W * H); let media = 0; for (const i of orlo) { const x = i % w - a + 1, y = Math.floor(i / w) - b + 1, v = dati[i * 4 + k] - dati[(i + salto) * 4 + k]; if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = v; media += v / orlo.length; }
    for (const i of dentro) m[i] = media;
    for (let g = 0; g < giri; g++) for (const i of g & 1 ? dentro : [...dentro].reverse()) m[i] += (((m[i - 1] + m[i + 1] + m[i - W] + m[i + W]) / 4) - m[i]) * 1.7;
    for (const i of dentro) { const x = i % W + a - 1, y = Math.floor(i / W) + b - 1, j = (y * w + x); dati[j * 4 + k] = Math.max(0, Math.min(255, (dati[(j + salto) * 4 + k]) + m[i])); if (!k) dati[j * 4 + 3] = 255; }
  }
  return { x: a, y: b, w: lw, h: lh };
}
