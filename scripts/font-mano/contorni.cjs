// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Dai riquadri (canale di copertura 0-255) ai contorni: marching squares sulla
// soglia 0.5 con interpolazione lineare (i bordi sfumati danno la posizione
// fine del tratto), anelli chiusi, levigatura leggera, semplificazione.
function contorni(px, w, h, { soglia = 0.5, minArea = 3 } = {}) {
  const W = w + 2, H = h + 2;
  const f = new Float32Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f[(y + 1) * W + x + 1] = px[y * w + x] / 255;
  const v = (x, y) => f[y * W + x];
  const segs = new Map();
  const key = (p) => p[0].toFixed(4) + ',' + p[1].toFixed(4);
  const interp = (x1, y1, x2, y2) => { const a = v(x1, y1), b = v(x2, y2); const t = (soglia - a) / (b - a); return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; };
  const lista = [];
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const a = v(x, y) >= soglia, b = v(x + 1, y) >= soglia, c = v(x + 1, y + 1) >= soglia, d = v(x, y + 1) >= soglia;
    const idx = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
    if (idx === 0 || idx === 15) continue;
    const T = () => interp(x, y, x + 1, y), R = () => interp(x + 1, y, x + 1, y + 1), B = () => interp(x, y + 1, x + 1, y + 1), L = () => interp(x, y, x, y + 1);
    const centro = (v(x, y) + v(x + 1, y) + v(x + 1, y + 1) + v(x, y + 1)) / 4 >= soglia;
    // segmenti orientati: il pieno resta a sinistra del verso di percorrenza
    const S = {
      1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[R, T]], 6: [[B, T]], 7: [[L, T]], 8: [[T, L]], 9: [[T, B]], 11: [[T, R]], 12: [[R, L]], 13: [[R, B]], 14: [[B, L]],
      5: centro ? [[L, T], [R, B]] : [[L, B], [R, T]],
      10: centro ? [[T, R], [B, L]] : [[T, L], [B, R]],
    }[idx];
    for (const [p, q] of S) lista.push([p(), q()]);
  }
  for (const s of lista) segs.set(key(s[0]), s);
  const anelli = [];
  const usati = new Set();
  for (const s of lista) {
    const k0 = key(s[0]); if (usati.has(k0)) continue;
    const anello = []; let cur = s;
    while (cur && !usati.has(key(cur[0]))) { usati.add(key(cur[0])); anello.push(cur[0]); cur = segs.get(key(cur[1])); }
    if (anello.length >= 3) anelli.push(anello.map(([x, y]) => [x - 1, y - 1]));
  }
  const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; s += x1 * y2 - x2 * y1; } return s / 2; };
  const lev = (r, n = 2) => { let a = r; for (let k = 0; k < n; k++) a = a.map((p, i) => { const q = a[(i - 1 + a.length) % a.length], s = a[(i + 1) % a.length]; return [(q[0] + 2 * p[0] + s[0]) / 4, (q[1] + 2 * p[1] + s[1]) / 4]; }); return a; };
  const rdp = (pts, eps) => {
    if (pts.length < 3) return pts;
    const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
    let max = -1, idx = 0; const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
    for (let i = 1; i < pts.length - 1; i++) { const [px_, py] = pts[i]; const t = Math.max(0, Math.min(1, ((px_ - ax) * dx + (py - ay) * dy) / L2)); const d = Math.hypot(px_ - (ax + t * dx), py - (ay + t * dy)); if (d > max) { max = d; idx = i; } }
    if (max <= eps) return [pts[0], pts[pts.length - 1]];
    return [...rdp(pts.slice(0, idx + 1), eps).slice(0, -1), ...rdp(pts.slice(idx), eps)];
  };
  const chiuso = (r, eps) => { const m = Math.floor(r.length / 2); const a = rdp([...r.slice(0, m + 1)], eps), b = rdp([...r.slice(m), r[0]], eps); return [...a.slice(0, -1), ...b.slice(0, -1)]; };
  return anelli.filter((r) => Math.abs(area(r)) >= minArea).map((r) => { const s = chiuso(lev(r), 0.22); return s.length >= 3 ? s : r; });
}
module.exports = { contorni };
