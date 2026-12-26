// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const PENNELLI = Object.freeze({
  penna: { punta: 'dura', passo: .05, stringe: .85, vela: 0, flusso: 1 },
  matita: { punta: 'dura', passo: .07, stringe: .3, vela: .75, flusso: .5, grana: 1 },
  pennarello: { punta: 'dura', passo: .04, stringe: 0, vela: 0, flusso: 1 },
  setole: { punta: 'setole', passo: .03, stringe: .35, vela: .5, flusso: .55, segue: true },
  aerografo: { punta: 'morbida', passo: .07, stringe: .15, vela: .85, flusso: .14 },
  spruzzo: { punta: 'gocce', passo: .16, stringe: .2, vela: .5, flusso: .8, gira: true },
  evidenziatore: { punta: 'scalpello', passo: .03, stringe: 0, vela: 0, flusso: 1, forza: .45, fusione: 'multiply' },
});
export function creaPressione() {
  let prima = null;
  return ({ tipo, forza = 0, x, y, t, pennello }) => {
    if (tipo === 'pen') return Math.max(.02, Math.min(1, forza));
    if (pennello !== 'penna') return 1;
    const f = prima && t - prima.t < 400 ? prima.f + (Math.max(.3, 1 - Math.hypot(x - prima.x, y - prima.y) / Math.max(1, t - prima.t) * .28) - prima.f) * .25 : .75;
    prima = { x, y, t, f }; return f;
  };
}
export const caso = (n) => { let h = Math.imul(n + 1, 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return (h >>> 0) / 4294967296; };

export function creaTratto({ misura, pennello = 'penna', stabile = 0 }) {
  const p = PENNELLI[pennello] || PENNELLI.penna, laccio = misura * .02 + stabile;
  let a = null, b = null, fermo = null, avanzo = 0, n = 0, chiuso = false;
  const diametro = (f) => Math.max(.5, misura * (1 - p.stringe * (1 - f)));
  const timbro = (x, y, f, verso) => { n++; return { x, y, d: diametro(f), a: p.flusso * (1 - p.vela * (1 - f)), giro: p.gira ? caso(n) * Math.PI * 2 : p.segue ? verso : 0 }; };
  function curva(da, perno, fino, esce) {
    const lungo = Math.hypot(perno.x - da.x, perno.y - da.y) + Math.hypot(fino.x - perno.x, fino.y - perno.y);
    if (lungo < 1e-6) return;
    const pezzi = Math.min(4000, Math.max(2, Math.ceil(lungo / Math.max(.5, diametro(0) * p.passo)))); let q = da;
    for (let i = 1; i <= pezzi; i++) {
      const t = i / pezzi, u = 1 - t, o = { x: u * u * da.x + 2 * u * t * perno.x + t * t * fino.x, y: u * u * da.y + 2 * u * t * perno.y + t * t * fino.y, f: u * u * da.f + 2 * u * t * perno.f + t * t * fino.f };
      const l = Math.hypot(o.x - q.x, o.y - q.y); let s = Math.max(.35, diametro(q.f) * p.passo) - avanzo;
      while (s <= l) { const k = s / l, f = q.f + (o.f - q.f) * k; esce.push(timbro(q.x + (o.x - q.x) * k, q.y + (o.y - q.y) * k, f, Math.atan2(o.y - q.y, o.x - q.x))); avanzo = -s; s += Math.max(.35, diametro(f) * p.passo); }
      avanzo += l; q = o;
    }
  }
  const mezzo = (u, v) => ({ x: (u.x + v.x) / 2, y: (u.y + v.y) / 2, f: (u.f + v.f) / 2 });
  return {
    va(x, y, f = 1) {
      const esce = [], o = { x, y, f: Math.min(1, Math.max(0, f)) };
      if (chiuso) return esce;
      if (!b) { b = fermo = o; esce.push(timbro(x, y, o.f, 0)); return esce; }
      const l = Math.hypot(x - fermo.x, y - fermo.y); if (l <= laccio || !l) return esce;
      const k = (l - laccio) / l, c = { x: fermo.x + (x - fermo.x) * k, y: fermo.y + (y - fermo.y) * k, f: fermo.f + (o.f - fermo.f) * Math.min(1, .35 + k) };
      curva(a ? mezzo(a, b) : b, b, mezzo(b, c), esce); a = b; b = fermo = c; return esce;
    },
    fine() { const esce = []; if (a && !chiuso) curva(mezzo(a, b), b, b, esce); chiuso = true; return esce; },
  };
}

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const punte = new Map();
export function punta(tipo, diametro, colore = '#000000', morbido = 0) {
  const lato = Math.min(1024, Math.ceil(2 ** (Math.ceil(Math.log2(Math.max(8, diametro)) * 3) / 3)));
  const nome = `${tipo}|${lato}|${colore}|${morbido}`; let c = punte.get(nome);
  if (c) { punte.delete(nome); punte.set(nome, c); return c; }
  c = tela(lato + 2, lato + 2); const x = c.getContext('2d'), r = lato / 2; x.translate(r + 1, r + 1); x.fillStyle = colore;
  if (tipo === 'scalpello') { x.rotate(-Math.PI / 3.4); x.beginPath(); x.roundRect(-r * .97, -r * .24, r * 1.94, r * .48, r * .1); x.fill(); }
  else if (tipo === 'setole') { for (let i = 0; i < 46; i++) { const y = (i + .5) / 46 * 2 - 1, alto = Math.sqrt(1 - y * y), folto = caso(i * 7 + 3); if (folto < .2) continue; x.globalAlpha = .25 + folto * .75; x.beginPath(); x.ellipse((caso(i + 90) - .5) * r * .24 * alto, y * r * .97, r * (.05 + caso(i + 40) * .09), r * (.014 + caso(i + 60) * .028), 0, 0, Math.PI * 2); x.fill(); } }
  else if (tipo === 'gocce') { for (let i = 0; i < 34; i++) { const l = Math.sqrt(caso(i + 5)) * r * .94, v = caso(i + 55) * Math.PI * 2; x.globalAlpha = .4 + caso(i + 15) * .6; x.beginPath(); x.arc(Math.cos(v) * l, Math.sin(v) * l, r * (.012 + caso(i + 25) ** 3 * .075), 0, Math.PI * 2); x.fill(); } }
  else if (tipo === 'morbida' || morbido > 0) {
    const m = tipo === 'morbida' ? 1 : morbido, g = x.createRadialGradient(0, 0, r * (1 - m), 0, 0, r), n = parseInt(colore.slice(1), 16), rgb = `${n >> 16},${n >> 8 & 255},${n & 255}`;
    for (let i = 0; i <= 12; i++) { const t = i / 12; g.addColorStop(t, `rgba(${rgb},${(Math.cos(t * Math.PI) + 1) / 2})`); }
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.fill();
  } else { x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.fill(); }
  punte.set(nome, c); if (punte.size > 48) punte.delete(punte.keys().next().value);
  return c;
}

let carta = null;
export function grana() {
  if (carta) return carta;
  const L = 256, c = tela(L, L), x = c.getContext('2d'), d = x.createImageData(L, L);
  const rumore = (u, v, q, seme) => { const i = Math.floor(u / q), j = Math.floor(v / q), a = u / q - i, b = v / q - j, m = L / q, p = (s, t) => caso(((s % m) + m) % m + (((t % m) + m) % m) * m + seme), e = a * a * (3 - 2 * a), f = b * b * (3 - 2 * b); return (p(i, j) * (1 - e) + p(i + 1, j) * e) * (1 - f) + (p(i, j + 1) * (1 - e) + p(i + 1, j + 1) * e) * f; };
  for (let v = 0; v < L; v++) for (let u = 0; u < L; u++) { const h = rumore(u, v, 8, 11) * .14 + rumore(u, v, 2, 9001) * .44 + caso(u + v * L + 70001) * .42, t = Math.min(1, Math.max(0, (h - .2) / .42)); d.data[(u + v * L) * 4 + 3] = Math.round(255 * (t * t * (3 - 2 * t))); }
  x.putImageData(d, 0, 0); return (carta = c);
}
