// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const giri = (g) => { const a = g * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };

export function tira(b, giro, h, dx, dy, { min = 40, prop = false, entro = null } = {}) {
  const [cs, sn] = giri(giro), lx = dx * cs + dy * sn, ly = dy * cs - dx * sn, W = b.w / 2, H = b.h / 2;
  let x0 = -W, x1 = W, y0 = -H, y1 = H;
  if (h.includes('e')) x1 = Math.max(x0 + min, x1 + lx);
  if (h.includes('w')) x0 = Math.min(x1 - min, x0 + lx);
  if (h.includes('s')) y1 = Math.max(y0 + min, y1 + ly);
  if (h.includes('n')) y0 = Math.min(y1 - min, y0 + ly);
  if (prop && h.length === 2) {
    const k = Math.max((x1 - x0) / b.w, (y1 - y0) / b.h, min / Math.min(b.w, b.h));
    if (h.includes('e')) x1 = x0 + b.w * k; else x0 = x1 - b.w * k;
    if (h.includes('s')) y1 = y0 + b.h * k; else y0 = y1 - b.h * k;
  }
  if (entro) { x0 = Math.max(x0, entro.x0); x1 = Math.min(x1, entro.x1); y0 = Math.max(y0, entro.y0); y1 = Math.min(y1, entro.y1); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, hh = y1 - y0;
  return { x: b.x + W + cx * cs - cy * sn - w / 2, y: b.y + H + cx * sn + cy * cs - hh / 2, w, h: hh };
}

export function iniziaTaglio({ vista, disegnata, s, vw, vh, specchio = false }) {
  const x = specchio ? vw - vista.x - vista.w : vista.x;
  return { box: disegnata, vw: vw * s, vh: vh * s, sx: x * s, su: vista.y * s };
}
export function ritaglia(t, giro, h, dx, dy, min = 24) {
  const W = t.box.w / 2, H = t.box.h / 2, entro = { x0: -W - t.sx, x1: -W - t.sx + t.vw, y0: -H - t.su, y1: -H - t.su + t.vh };
  const b = tira(t.box, giro, h, dx, dy, { min, entro }), dw = b.w - t.box.w, dh = b.h - t.box.h;
  const sx = t.sx - (h.includes('w') ? dw : 0), su = t.su - (h.includes('n') ? dh : 0), q = (v, d) => Math.max(0, Math.round(v / d * 1000) / 1000);
  return { box: b, taglio: { sx: q(sx, t.vw), dx: q(t.vw - sx - b.w, t.vw), su: q(su, t.vh), giu: q(t.vh - su - b.h, t.vh) } };
}
export const taglioDi = (t) => ({ sx: t.sx / t.vw, dx: Math.max(0, 1 - (t.sx + t.box.w) / t.vw), su: t.su / t.vh, giu: Math.max(0, 1 - (t.su + t.box.h) / t.vh) });
export function riquadroTaglio(t, giro, { sx, dx, su, giu }) {
  const [cs, sn] = giri(giro), W = t.box.w / 2, H = t.box.h / 2, w = t.vw * (1 - sx - dx), h = t.vh * (1 - su - giu);
  const cx = t.vw * sx - t.sx - W + w / 2, cy = t.vh * su - t.su - H + h / 2;
  return { x: t.box.x + W + cx * cs - cy * sn - w / 2, y: t.box.y + H + cx * sn + cy * cs - h / 2, w, h };
}
export function conProporzione(b, k) { const w = k === 1 ? Math.min(b.w, b.h) : b.h * k, h = w / k; return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h }; }

export function calamita(b, altri, W, H, soglia) {
  const righe = (d, D) => [0, D / 2, D, ...altri.flatMap((a) => [a[d], a[d] + a[d === 'x' ? 'w' : 'h'] / 2, a[d] + a[d === 'x' ? 'w' : 'h']])];
  const vicina = (d, l, D) => {
    let meglio = null;
    for (const r of righe(d, D)) for (const p of [0, l / 2, l]) { const via = r - (b[d] + p); if (Math.abs(via) <= soglia && (!meglio || Math.abs(via) < Math.abs(meglio.via) - .01)) meglio = { via, r }; }
    return meglio;
  };
  const x = vicina('x', b.w, W), y = vicina('y', b.h, H);
  return { x: b.x + (x?.via || 0), y: b.y + (y?.via || 0), guide: { x: x ? x.r : null, y: y ? y.r : null } };
}
