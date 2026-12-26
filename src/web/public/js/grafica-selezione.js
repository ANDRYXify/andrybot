// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

export function allaga(dati, w, h, x, y, { tolleranza = 32, vicini = true } = {}) {
  x = Math.floor(x); y = Math.floor(y); const m = new Uint8ClampedArray(w * h); if (x < 0 || y < 0 || x >= w || y >= h) return m;
  const s = (y * w + x) * 4, r = dati[s], g = dati[s + 1], b = dati[s + 2], a = dati[s + 3], t = tolleranza, orlo = Math.max(6, t * .35);
  const quanto = (i) => { i *= 4; const da = Math.abs(dati[i + 3] - a), k = Math.max(dati[i + 3], a) / 255, d = Math.max(da, Math.abs(dati[i] - r) * k, Math.abs(dati[i + 1] - g) * k, Math.abs(dati[i + 2] - b) * k); return d <= t ? 255 : d >= t + orlo ? 0 : 255 * (1 - (d - t) / orlo); };
  if (!vicini) { for (let i = 0; i < w * h; i++) m[i] = quanto(i); return m; }
  const visto = new Uint8Array(w * h), pila = [y * w + x]; visto[pila[0]] = 1;
  while (pila.length) {
    const i = pila.pop(), v = quanto(i); m[i] = v; if (v < 255) continue; const cx = i % w;
    if (cx > 0 && !visto[i - 1]) { visto[i - 1] = 1; pila.push(i - 1); } if (cx < w - 1 && !visto[i + 1]) { visto[i + 1] = 1; pila.push(i + 1); }
    if (i >= w && !visto[i - w]) { visto[i - w] = 1; pila.push(i - w); } if (i < w * (h - 1) && !visto[i + w]) { visto[i + w] = 1; pila.push(i + w); }
  }
  return m;
}
export function allargata(m, w, h, n = 1) {
  for (let g = 0; g < n; g++) { const o = m.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (o[i] === 255) continue; m[i] = Math.max(o[i], x ? o[i - 1] : 0, x < w - 1 ? o[i + 1] : 0, y ? o[i - w] : 0, y < h - 1 ? o[i + w] : 0); } }
  return m;
}
export function inTela(m, w, h) { const c = tela(w, h), x = c.getContext('2d'), d = x.createImageData(w, h); for (let i = 0; i < w * h; i++) d.data[i * 4 + 3] = m[i]; x.putImageData(d, 0, 0); return c; }

export function contorno(alfa, w, h, soglia = 128) {
  const pieno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && alfa[(y * w + x) * 4 + 3] >= soglia, tratti = [];
  for (let y = 0; y <= h; y++) { let da = -1, su = 0; for (let x = 0; x <= w; x++) { const a = x < w && pieno(x, y - 1), b = x < w && pieno(x, y), v = a === b ? 0 : b ? 1 : -1; if (v !== su) { if (su) tratti.push([da, y, x, y]); da = x; su = v; } } }
  for (let x = 0; x <= w; x++) { let da = -1, su = 0; for (let y = 0; y <= h; y++) { const a = y < h && pieno(x - 1, y), b = y < h && pieno(x, y), v = a === b ? 0 : b ? 1 : -1; if (v !== su) { if (su) tratti.push([x, da, x, y]); da = y; su = v; } } }
  return tratti;
}

export function creaSelezione() {
  let c = null, x = null, box = null, linea = null, W = 0, H = 0;
  const conta = () => {
    linea = null; box = null; if (!c) return; const d = x.getImageData(0, 0, W, H).data; let a = W, b = H, e = -1, f = -1;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 1) { if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; f = j; }
    if (e < 0) { c = null; return; } box = { x: a, y: b, w: e - a + 1, h: f - b + 1 };
    const p = new Path2D(); for (const [i, j, u, v] of contorno(d, W, H)) { p.moveTo(i, j); p.lineTo(u, v); } linea = p;
  };
  function unisci(m, modo) {
    if (!c || c.width !== W || modo === 'nuova') { if (modo === 'togli' && !c) return; c = tela(W, H); x = c.getContext('2d', { willReadFrequently: true }); }
    x.globalCompositeOperation = modo === 'togli' ? 'destination-out' : modo === 'incrocia' ? 'destination-in' : 'source-over'; x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-over'; conta();
  }
  const s = {
    foglio(w, h) { if (w !== W || h !== H) { W = w; H = h; c = box = linea = null; } }, maschera: () => c, box: () => box, linea: () => linea,
    niente() { c = box = linea = null; }, metti: unisci,
    figura(p, modo) { const m = tela(W, H), y = m.getContext('2d'); y.fill(p); unisci(m, modo); },
    tutto() { const p = new Path2D(); p.rect(0, 0, W, H); s.figura(p, 'nuova'); },
    inverti() { const m = tela(W, H), y = m.getContext('2d'); y.fillRect(0, 0, W, H); if (c) { y.globalCompositeOperation = 'destination-out'; y.drawImage(c, 0, 0); } unisci(m, 'nuova'); },
    sfuma(n) { if (!c || !(n > 0)) return; const m = tela(W, H), y = m.getContext('2d'); y.filter = `blur(${n / 2}px)`; y.drawImage(c, 0, 0); unisci(m, 'nuova'); },
    cresci(n) { if (!c || !n) return; const m = tela(W, H), y = m.getContext('2d'), q = Math.abs(n), giro = Math.max(12, Math.ceil(q * 2)); if (n > 0) { for (let i = 0; i < giro; i++) y.drawImage(c, Math.cos(i / giro * Math.PI * 2) * q, Math.sin(i / giro * Math.PI * 2) * q); y.drawImage(c, 0, 0); } else { const o = tela(W, H), u = o.getContext('2d'); u.fillRect(0, 0, W, H); u.globalCompositeOperation = 'destination-out'; u.drawImage(c, 0, 0); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'destination-out'; for (let i = 0; i < giro; i++) y.drawImage(o, Math.cos(i / giro * Math.PI * 2) * q, Math.sin(i / giro * Math.PI * 2) * q); } unisci(m, 'nuova'); },
    sposta(dx, dy) { if (!c) return; const m = tela(W, H); m.getContext('2d').drawImage(c, dx, dy); unisci(m, 'nuova'); },
    dentro: (i, j) => !!c && i >= 0 && j >= 0 && i < W && j < H && x.getImageData(Math.floor(i), Math.floor(j), 1, 1).data[3] > 127,
  };
  return s;
}
