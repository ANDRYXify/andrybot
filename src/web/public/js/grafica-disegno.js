// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const GIRO = Math.PI * 2, RAD = Math.PI / 180;
const FUSIONE = { normale: 'source-over', moltiplica: 'multiply', schiarisce: 'screen', sovrappone: 'overlay', luce: 'soft-light' };
const caso = (n) => { let h = Math.imul(n + 1, 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const MISURA = typeof document === 'undefined' ? null : tela(1, 1).getContext('2d');

export const carattere = (l, corpo = l.corpo) => `${l.corsivo ? 'italic ' : ''}${l.peso} ${corpo}px "${l.carattere.replace(/["\\]/g, '')}", Archivo, sans-serif`;
function prepara(ctx, l) { ctx.font = carattere(l); ctx.letterSpacing = l.spazio * l.corpo + 'px'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; }

export function impagina(l, ctx = MISURA) {
  prepara(ctx, l);
  const t = l.maiuscolo ? l.testo.toUpperCase() : l.testo, largo = (s) => ctx.measureText(s).width - (s ? l.spazio * l.corpo : 0), righe = [];
  const aria = l.fondo ? l.fondo.aria * l.corpo : 0, max = l.w - aria * 2 + .01;
  for (const p of t.split('\n')) {
    let riga = '';
    for (let parola of p.split(/(?<=\s)/)) {
      if (riga && largo((riga + parola).trimEnd()) > max) { righe.push(riga.trimEnd()); riga = ''; }
      while (largo(parola.trimEnd()) > max && [...parola].length > 1) {
        const c = [...parola]; let n = c.length - 1; while (n > 1 && largo(c.slice(0, n).join('')) > max) n--;
        righe.push(c.slice(0, n).join('')); parola = c.slice(n).join('');
      }
      riga += parola;
    }
    righe.push(riga.trimEnd());
  }
  const m = ctx.measureText('Hxg'), su = m.fontBoundingBoxAscent || l.corpo * .8, giu = m.fontBoundingBoxDescent || l.corpo * .2, passo = l.corpo * l.interlinea;
  return { righe: righe.map((s) => ({ s, w: largo(s) })), passo, aria, base: (passo - su - giu) / 2 + su, h: righe.length * passo + aria * 2 };
}
export function adagia(l, righe, ctx = MISURA) {
  let c = { ...l };
  for (let i = 0; i < 90; i++) {
    const g = impagina(c, ctx), parole = (c.maiuscolo ? c.testo.toUpperCase() : c.testo).split(/\s+/);
    if (g.righe.length <= righe && parole.every((p) => ctx.measureText(p).width <= c.w - g.aria * 2)) return { ...c, h: g.h };
    c = { ...c, corpo: c.corpo * .97 };
  }
  return { ...c, h: impagina(c, ctx).h };
}
export const conAltezza = (l) => { if (l.tipo !== 'testo') return l; const h = impagina(l).h; if (Math.abs(h - l.h) < .01) return l; const s = Math.sin(l.giro * RAD), c = Math.cos(l.giro * RAD), d = (h - l.h) / 2; return { ...l, h, x: l.x - d * s, y: l.y + d * c }; };

function tondo(p, x, y, w, h, r) { p.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
function poligono(p, punti) { punti.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); }
const raggiera = (n, w, h, r) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * GIRO - Math.PI / 2, k = r(i); return [Math.cos(a) * w / 2 * k, Math.sin(a) * h / 2 * k]; });

export function traccia(l) {
  const p = new Path2D(), { w, h } = l, x = -w / 2, y = -h / 2, m = Math.min(w, h);
  switch (l.forma) {
    case 'cerchio': p.ellipse(0, 0, w / 2, h / 2, 0, 0, GIRO); break;
    case 'triangolo': poligono(p, [[0, y], [w / 2, h / 2], [x, h / 2]]); break;
    case 'stella': poligono(p, raggiera(l.punte, w, h, (i) => (i % 2 ? .45 : 1))); break;
    case 'scoppio': poligono(p, raggiera(Math.max(9, l.punte), w, h, (i) => (i % 2 ? .62 + caso(i) * .12 : .82 + caso(i + 40) * .18))); break;
    case 'fumetto': {
      const g = Math.min(h * .24, w * .3), b = h / 2 - g, r = Math.min(w, h - g) * (.12 + l.angoli * .38), q = Math.min(w * .16, g * 1.1), a = x + r + (w - 2 * r) * .12;
      p.moveTo(x + r, y); p.lineTo(w / 2 - r, y); p.quadraticCurveTo(w / 2, y, w / 2, y + r); p.lineTo(w / 2, b - r); p.quadraticCurveTo(w / 2, b, w / 2 - r, b);
      p.lineTo(a + q, b); p.quadraticCurveTo(a + q * .55, b + g * .55, a - q * .35, h / 2); p.quadraticCurveTo(a + q * .02, b + g * .5, a, b);
      p.lineTo(x + r, b); p.quadraticCurveTo(x, b, x, b - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); p.closePath(); break;
    }
    case 'freccia': { const t = Math.min(w * .5, h), s = h * .2; poligono(p, [[x, -s], [w / 2 - t, -s], [w / 2 - t, y], [w / 2, 0], [w / 2 - t, h / 2], [w / 2 - t, s], [x, s]]); break; }
    case 'biglietto': {
      const r = m * .12, t = x + w * .72;
      p.moveTo(x, y); p.lineTo(t - r, y); p.arc(t, y, r, Math.PI, 0, true); p.lineTo(w / 2, y); p.lineTo(w / 2, h / 2); p.lineTo(t + r, h / 2); p.arc(t, h / 2, r, 0, Math.PI, true); p.lineTo(x, h / 2); p.closePath(); break;
    }
    case 'pennellata': {
      const n = 64, su = [], giu = [], onda = (i, seme) => (caso(i + seme) - .5) * .05 + (caso((i >> 3) + seme + 9) - .5) * .09;
      for (let i = 0; i <= n; i++) { const t = i / n, capo = 1 - Math.min(1, t * 14) ** .5; su.push([x + w * (.02 + t * .84), y + h * (.12 + capo * .22 + onda(i, 1))]); giu.unshift([x + w * (.02 + t * .84 + (caso(i) - .5) * .006), h / 2 - h * (.1 + capo * .16 + onda(i, 200))]); }
      poligono(p, [...su, ...giu]);
      for (let i = 0, q = 11; i < q; i++) { const da = x + w * (.8 + caso(i + 11) * .04), a = x + w * (.9 + caso(i + 31) * .1), c = y + h * (.15 + i / (q - 1) * .7), sp = h * (.035 + caso(i + 51) * .025), cala = h * (caso(i + 71) - .5) * .05; p.moveTo(da, c - sp); p.lineTo(a, c + cala - sp * .2); p.lineTo(a - w * .006, c + cala + sp * .3); p.lineTo(da, c + sp); p.closePath(); }
      break;
    }
    case 'linea': p.rect(x, y, w, h); break;
    default: tondo(p, x, y, w, h, m / 2 * l.angoli);
  }
  return p;
}

function sfuma(ctx, r, w, h) {
  if (!r.b || r.trama !== 'no') return r.a;
  const a = (r.verso - 90) * RAD, c = Math.cos(a), s = Math.sin(a), d = Math.abs(w * c) / 2 + Math.abs(h * s) / 2, g = ctx.createLinearGradient(-c * d, -s * d, c * d, s * d);
  g.addColorStop(0, r.a); g.addColorStop(1, r.b); return g;
}
function trama(ctx, r, w, h) {
  if (r.trama === 'no' || !r.b) return;
  const a = r.verso * RAD, d = Math.hypot(w, h) / 2 + r.passo, passo = Math.max(r.passo, d / 300); ctx.fillStyle = r.b; ctx.beginPath();
  if (r.trama === 'puntini') {
    const c = Math.cos(a - Math.PI / 2), s = Math.sin(a - Math.PI / 2), lungo = Math.abs(w * c) + Math.abs(h * s), q = passo / Math.SQRT2;
    for (let v = -Math.ceil(d / q); v <= d / q; v++) for (let u = -Math.ceil(d / q); u <= d / q; u++) {
      if ((u + v) & 1) continue;
      const x = u * q, y = v * q, t = Math.min(1, Math.max(0, (x * c + y * s) / lungo + .5)), raggio = passo * .72 * t ** .8;
      if (raggio > .25 && Math.abs(x) < w / 2 + passo && Math.abs(y) < h / 2 + passo) { ctx.moveTo(x + raggio, y); ctx.arc(x, y, raggio, 0, GIRO); }
    }
  } else if (r.trama === 'righe') {
    ctx.save(); ctx.rotate(a); for (let x = -d; x < d; x += passo) ctx.rect(x, -d, passo * .5, d * 2); ctx.fill(); ctx.restore(); return;
  } else {
    const n = Math.max(12, Math.round(GIRO * d / passo / 2));
    for (let i = 0; i < n; i++) {
      const c = (i + caso(i) * .7) / n * GIRO + a, sp = (.12 + caso(i + 300) * .5) / n * Math.PI, da = d * (.34 + caso(i + 600) * .3);
      ctx.moveTo(Math.cos(c) * da, Math.sin(c) * da); ctx.lineTo(Math.cos(c - sp) * d * 1.5, Math.sin(c - sp) * d * 1.5); ctx.lineTo(Math.cos(c + sp) * d * 1.5, Math.sin(c + sp) * d * 1.5); ctx.closePath();
    }
  }
  ctx.fill();
}
function stendi(ctx, r, p, w, h) { ctx.save(); ctx.fillStyle = sfuma(ctx, r, w, h); ctx.fill(p); if (r.trama !== 'no') { ctx.clip(p); trama(ctx, r, w, h); } ctx.restore(); }
function getta(ctx, o, k) { if (!o) return; const n = parseInt(o.colore.slice(1), 16); ctx.shadowColor = `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${o.forza})`; ctx.shadowBlur = o.sfoca * k; ctx.shadowOffsetX = o.x * k; ctx.shadowOffsetY = o.y * k; }

function maschera(l) {
  const p = new Path2D(), x = -l.w / 2, y = -l.h / 2;
  if (l.ritaglio === 'cerchio') p.ellipse(0, 0, l.w / 2, l.h / 2, 0, 0, GIRO);
  else if (l.ritaglio === 'angoli') tondo(p, x, y, l.w, l.h, Math.min(l.w, l.h) / 2 * l.angoli);
  else if (l.ritaglio === 'strappo') {
    const n = 34, s = Math.min(l.w, l.h) * .035, lato = (a, b, seme) => Array.from({ length: n }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t + (a[0] === b[0] ? (x > a[0] - 1 ? 1 : -1) * caso(i + seme) * s : 0), a[1] + (b[1] - a[1]) * t + (a[1] === b[1] ? (y > a[1] - 1 ? 1 : -1) * caso(i + seme) * s : 0)]; });
    const A = [x, y], B = [-x, y], C = [-x, -y], D = [x, -y]; poligono(p, [...lato(A, B, 1), ...lato(B, C, 50), ...lato(C, D, 100), ...lato(D, A, 150)]);
  } else p.rect(x, y, l.w, l.h);
  return p;
}
function foto(ctx, l, sorgente, k) {
  const sw = sorgente.width, sh = sorgente.height, t = l.taglio, r = l.ritocchi, ritagliata = l.ritaglio !== 'no', adesivo = l.bordo && l.scontorno && !ritagliata;
  const margine = adesivo ? l.bordo.sp : 0, q = Math.min(4, k), T = tela((l.w + margine * 2) * q, (l.h + margine * 2) * q), c = T.getContext('2d');
  c.scale(q, q); c.translate(l.w / 2 + margine, l.h / 2 + margine); c.imageSmoothingQuality = 'high'; c.save();
  if (ritagliata) c.clip(maschera(l));
  const filtri = [r.luce && `brightness(${1 + r.luce / 100 * .8})`, r.contrasto && `contrast(${1 + r.contrasto / 100 * .8})`, r.colore && `saturate(${1 + r.colore / 100})`, r.sfoca && `blur(${r.sfoca * q}px)`].filter(Boolean);
  if (filtri.length) c.filter = filtri.join(' ');
  c.save(); if (l.specchio) c.scale(-1, 1); c.drawImage(sorgente, t.x * sw, t.y * sh, t.w * sw, t.h * sh, -l.w / 2, -l.h / 2, l.w, l.h); c.restore(); c.filter = 'none';
  if (r.calore) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = Math.abs(r.calore) / 100 * .34; c.fillStyle = r.calore > 0 ? '#ff8a1f' : '#1f7bff'; c.fillRect(-l.w, -l.h, l.w * 2, l.h * 2); c.globalAlpha = 1; }
  c.restore();
  let esce = T;
  if (adesivo) {
    const A = tela(T.width, T.height), a = A.getContext('2d'), sp = l.bordo.sp * q, n = Math.min(96, Math.max(24, Math.round(sp * 1.6)));
    for (const g of [1, .5]) for (let i = 0; i < n; i++) a.drawImage(T, Math.cos(i / n * GIRO) * sp * g, Math.sin(i / n * GIRO) * sp * g);
    a.globalCompositeOperation = 'source-in'; a.fillStyle = l.bordo.colore; a.fillRect(0, 0, A.width, A.height); a.globalCompositeOperation = 'source-over'; a.drawImage(T, 0, 0); esce = A;
  }
  getta(ctx, l.ombra, k); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(esce, -l.w / 2 - margine, -l.h / 2 - margine, l.w + margine * 2, l.h + margine * 2); ctx.shadowColor = 'transparent';
  if (l.bordo && !adesivo) { ctx.lineWidth = l.bordo.sp; ctx.strokeStyle = l.bordo.colore; ctx.lineJoin = 'round'; ctx.stroke(maschera(l)); }
}
function scritta(ctx, l) {
  const g = impagina(l, ctx), alto = -l.h / 2 + g.aria, dove = (w) => (l.allinea === 'centro' ? -w / 2 : l.allinea === 'destra' ? l.w / 2 - g.aria - w : -l.w / 2 + g.aria);
  if (l.fondo) {
    const p = new Path2D(), a = l.fondo.aria * l.corpo * .5;
    g.righe.forEach((r, i) => { if (r.s) tondo(p, dove(r.w) - a, alto + i * g.passo - a * .15, r.w + a * 2, g.passo + a * .3, g.passo / 2 * l.fondo.angoli); });
    ctx.fillStyle = l.fondo.colore; ctx.fill(p);
  }
  if (l.bordo) { ctx.lineJoin = 'round'; ctx.lineWidth = l.bordo.sp * 2; ctx.strokeStyle = l.bordo.colore; g.righe.forEach((r, i) => ctx.strokeText(r.s, dove(r.w), alto + i * g.passo + g.base)); }
  ctx.fillStyle = l.colore; g.righe.forEach((r, i) => ctx.fillText(r.s, dove(r.w), alto + i * g.passo + g.base));
}

function sagoma(ctx, l) {
  const p = traccia(l);
  if (l.riempi) stendi(ctx, l.riempi, p, l.w, l.h);
  if (!l.bordo) return;
  ctx.lineWidth = l.bordo.sp; ctx.lineJoin = 'round'; ctx.strokeStyle = l.bordo.colore; ctx.stroke(p);
  if (l.forma === 'biglietto') { ctx.setLineDash([l.bordo.sp * 2, l.bordo.sp * 2]); ctx.lineWidth = l.bordo.sp * .7; ctx.beginPath(); ctx.moveTo(l.w * .22, -l.h * .36); ctx.lineTo(l.w * .22, l.h * .36); ctx.stroke(); }
}
function insieme(ctx, l, k, fa) {
  if (!l.ombra && (l.opaco === 1 && l.fusione === 'normale' || !l.bordo)) return fa(ctx, l);
  const m = (l.bordo?.sp || 0) + (l.corpo || 0) * .4 + 2, q = Math.min(k, 4096 / Math.max(l.w + m * 2, l.h + m * 2)), T = tela((l.w + m * 2) * q, (l.h + m * 2) * q), c = T.getContext('2d');
  c.scale(q, q); c.translate(l.w / 2 + m, l.h / 2 + m); fa(c, l);
  getta(ctx, l.ombra, k); ctx.drawImage(T, -l.w / 2 - m, -l.h / 2 - m, T.width / q, T.height / q);
}

export function disegna(ctx, d, { k = 1, immagine = () => null, senza = null, trasparente = false } = {}) {
  ctx.save(); ctx.scale(k, k); ctx.beginPath(); ctx.rect(0, 0, d.w, d.h); ctx.clip();
  if (d.fondo && !trasparente) { ctx.save(); ctx.translate(d.w / 2, d.h / 2); const p = new Path2D(); p.rect(-d.w / 2, -d.h / 2, d.w, d.h); stendi(ctx, d.fondo, p, d.w, d.h); ctx.restore(); }
  for (const l of d.livelli) {
    if (!l.visto || l.id === senza) continue;
    ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.giro * RAD); ctx.globalAlpha = l.opaco; ctx.globalCompositeOperation = FUSIONE[l.fusione];
    if (l.tipo === 'testo') insieme(ctx, l, k, scritta);
    else if (l.tipo === 'immagine') { const s = immagine(l.scontorno || l.img); if (s) foto(ctx, l, s, k); }
    else insieme(ctx, l, k, sagoma);
    ctx.restore();
  }
  ctx.restore();
}

export async function esporta(d, { k = 1, tipo = 'image/png', qualita = .92, immagine, trasparente = false } = {}) {
  const c = tela(d.w * k, d.h * k); disegna(c.getContext('2d'), d, { k, immagine, trasparente: trasparente && tipo !== 'image/jpeg' });
  return new Promise((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko(new Error('tela'))), tipo, qualita));
}

export function inImmagine(l, immagine, k = 1) {
  const m = l.tipo === 'immagine' ? (l.bordo?.sp || 0) + 1 : (l.bordo?.sp || 0) * 1.5 + (l.corpo || 0) * .4 + 2, w = l.w + m * 2, h = l.h + m * 2, q = Math.min(k, 8000 / Math.max(w, h)), c = tela(w * q, h * q), nudo = { ...l, x: c.width / q / 2, y: c.height / q / 2, giro: 0, opaco: 1, fusione: 'normale', ombra: null, visto: true };
  disegna(c.getContext('2d'), { w: c.width / q, h: c.height / q, fondo: null, livelli: [nudo] }, { k: q, immagine }); return { tela: c, w: c.width / q, h: c.height / q };
}
