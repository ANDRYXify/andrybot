// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const LATO = 256;
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export function media(dati, w, h, r) {
  const t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x < w; x++) { if (x + r < w) s += dati[y * w + x + r]; if (x - r > 0) s -= dati[y * w + x - r - 1]; if (x >= 0) t[y * w + x] = s / (Math.min(w - 1, x + r) - Math.max(0, x - r) + 1); } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += t[(y + r) * w + x]; if (y - r > 0) s -= t[(y - r - 1) * w + x]; if (y >= 0) o[y * w + x] = s / (Math.min(h - 1, y + r) - Math.max(0, y - r) + 1); } }
  return o;
}
export function rifila(guida, sagoma, w, h, r = 8, eps = 1e-4) {
  const n = w * h, per = (a, b) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * b[i]; return o; };
  const mg = media(guida, w, h, r), ms = media(sagoma, w, h, r), mgs = media(per(guida, sagoma), w, h, r), mgg = media(per(guida, guida), w, h, r), a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { a[i] = (mgs[i] - mg[i] * ms[i]) / (mgg[i] - mg[i] * mg[i] + eps); b[i] = ms[i] - a[i] * mg[i]; }
  const ma = media(a, w, h, r), mb = media(b, w, h, r), o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = Math.min(1, Math.max(0, ma[i] * guida[i] + mb[i]));
  return o;
}
export async function applica(img, sagoma, sw, sh) {
  const W = img.width, H = img.height, k = Math.min(1, 1024 / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
  const g = tela(w, h), c = g.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, w, h);
  const px = c.getImageData(0, 0, w, h), luce = new Float32Array(w * h); for (let i = 0; i < w * h; i++) luce[i] = (px.data[i * 4] * .299 + px.data[i * 4 + 1] * .587 + px.data[i * 4 + 2] * .114) / 255;
  const m = tela(sw, sh), mc = m.getContext('2d'), md = mc.createImageData(sw, sh); for (let i = 0; i < sw * sh; i++) { md.data[i * 4] = sagoma[i]; md.data[i * 4 + 3] = 255; } mc.putImageData(md, 0, 0);
  c.imageSmoothingQuality = 'high'; c.drawImage(m, 0, 0, w, h); const larga = c.getImageData(0, 0, w, h), s = new Float32Array(w * h); for (let i = 0; i < w * h; i++) s[i] = larga.data[i * 4] / 255;
  const fine = rifila(luce, s, w, h, Math.max(3, Math.round(Math.max(w, h) / 128)));
  let somma = 0; for (let i = 0; i < w * h; i++) { const t = Math.min(1, Math.max(0, (fine[i] - .28) / .5)), a = t * t * (3 - 2 * t); somma += a; px.data[i * 4 + 3] = Math.round(a * 255); }
  if (somma < w * h * .01) return null;
  c.putImageData(px, 0, 0);
  const o = tela(W, H), oc = o.getContext('2d'); oc.drawImage(img, 0, 0); oc.globalCompositeOperation = 'destination-in'; oc.imageSmoothingQuality = 'high'; oc.drawImage(g, 0, 0, W, H);
  return new Promise((ok, ko) => o.toBlob((b) => (b ? ok(b) : ko(new Error('tela'))), 'image/png'));
}

export function creaScontorno({ crea = () => new Worker('/js/studio-persona-lavoro.js'), riposo = 60000 } = {}) {
  let lavoro = null, pronta = null, via = 0, conto = 0; const attese = new Map();
  const spegni = (e) => { lavoro?.terminate(); lavoro = pronta = null; for (const a of attese.values()) a.ko(e || new Error('spento')); attese.clear(); };
  const accendi = () => pronta || (pronta = new Promise((ok, ko) => {
    lavoro = crea(); const guasto = (m) => { const e = new Error(m || 'persona'); ko(e); spegni(e); };
    lavoro.onerror = (e) => guasto(e.message);
    lavoro.onmessage = ({ data: d }) => { if (d.pronta) return ok(); if (d.guasto) return guasto(d.guasto); const a = attese.get(d.id); attese.delete(d.id); a?.ok(d); };
  }));
  return async (img) => {
    clearTimeout(via); await accendi();
    const t = tela(LATO, LATO), c = t.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, LATO, LATO);
    const dati = new Uint8Array(c.getImageData(0, 0, LATO, LATO).data.buffer), id = 'foto' + (++conto);
    const d = await new Promise((ok, ko) => { attese.set(id, { ok, ko }); lavoro.postMessage({ id, n: 1, dati }, [dati.buffer]); });
    via = setTimeout(() => spegni(), riposo);
    return applica(img, d.dati, d.w, d.h);
  };
}
