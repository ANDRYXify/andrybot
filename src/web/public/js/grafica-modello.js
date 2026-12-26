// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const MISURE = Object.freeze({ lato: [16, 8000], livelli: 200, testo: 2000, corpo: [6, 1200], storia: 120 });
export const FORMATI = Object.freeze({
  post: [1080, 1350], quadrato: [1080, 1080], storia: [1080, 1920], miniatura: [1280, 720], schermata: [1920, 1080],
  copertina: [1200, 480], pannello: [320, 160], discord: [960, 540], x: [1500, 500], emote: [112, 112],
});
export const FORME = Object.freeze(['rettangolo', 'cerchio', 'triangolo', 'stella', 'scoppio', 'fumetto', 'freccia', 'linea', 'biglietto', 'pennellata']);
export const TRAME = Object.freeze(['no', 'puntini', 'righe', 'raggi']);
export const FUSIONI = Object.freeze(['normale', 'moltiplica', 'schiarisce', 'sovrappone', 'luce']);
export const RITAGLI = Object.freeze(['no', 'cerchio', 'angoli', 'strappo']);
export const ALLINEA = Object.freeze(['sinistra', 'centro', 'destra']);
export const RITOCCHI = Object.freeze({ luce: [-100, 100], contrasto: [-100, 100], colore: [-100, 100], calore: [-100, 100], sfoca: [0, 60] });

const num = (v, a, b, base) => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : base; };
const una = (v, fra, base = fra[0]) => (fra.includes(v) ? v : base);
const testo = (v, n) => String(v ?? '').slice(0, n);
export const tinta = (v, base = '#000000') => (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : base);
const IMPRONTA = /^(?:[0-9a-f]{64}|p-[a-z0-9]{2,24})$/;

let conto = 0;
export const nuovoId = () => 'l' + (globalThis.crypto?.randomUUID?.().replace(/-/g, '').slice(0, 12) || (Date.now().toString(36) + (++conto).toString(36)));

function riempi(r) {
  const o = r && typeof r === 'object' ? r : { a: r };
  const a = tinta(o.a);
  return { a, b: o.b ? tinta(o.b, a) : null, verso: num(o.verso, 0, 360, 180), trama: una(o.trama, TRAME), passo: num(o.passo, 4, 400, 24) };
}
const ombra = (o) => (o ? { x: num(o.x, -400, 400, 0), y: num(o.y, -400, 400, 8), sfoca: num(o.sfoca, 0, 200, 16), colore: tinta(o.colore), forza: num(o.forza, 0, 1, .4) } : null);
const bordo = (b) => (b && num(b.sp, 0, 200, 0) > 0 ? { sp: num(b.sp, 0, 200, 4), colore: tinta(b.colore) } : null);

export function normalizzaLivello(l, w = 1080, h = 1350) {
  if (!l || !['testo', 'immagine', 'forma'].includes(l.tipo)) return null;
  const [min] = [1], max = MISURE.lato[1] * 2;
  const c = {
    id: typeof l.id === 'string' && /^[a-z0-9-]{2,40}$/i.test(l.id) ? l.id : nuovoId(), tipo: l.tipo, nome: testo(l.nome, 60),
    x: num(l.x, -max, max, w / 2), y: num(l.y, -max, max, h / 2), w: num(l.w, min, max, w / 2), h: num(l.h, min, max, h / 4),
    giro: ((num(l.giro, -3600, 3600, 0) % 360) + 360) % 360, opaco: num(l.opaco, 0, 1, 1), fusione: una(l.fusione, FUSIONI),
    visto: l.visto !== false, fermo: !!l.fermo, gruppo: l.gruppo ? testo(l.gruppo, 40) : null, ombra: ombra(l.ombra), bordo: bordo(l.bordo),
  };
  if (l.tipo === 'testo') Object.assign(c, {
    testo: testo(l.testo, MISURE.testo), carattere: testo(l.carattere, 60) || 'Archivo', peso: num(l.peso, 100, 900, 700), corsivo: !!l.corsivo,
    corpo: num(l.corpo, ...MISURE.corpo, 80), colore: tinta(l.colore), allinea: una(l.allinea, ALLINEA), interlinea: num(l.interlinea, .6, 3, 1.1),
    spazio: num(l.spazio, -.2, 1, 0), maiuscolo: !!l.maiuscolo, fondo: l.fondo ? { colore: tinta(l.fondo.colore), aria: num(l.fondo.aria, 0, 2, .25), angoli: num(l.fondo.angoli, 0, 1, 0) } : null,
  });
  if (l.tipo === 'forma') Object.assign(c, { forma: una(l.forma, FORME), riempi: l.riempi === null ? null : riempi(l.riempi), angoli: num(l.angoli, 0, 1, 0), punte: Math.round(num(l.punte, 3, 40, 5)) });
  if (l.tipo === 'immagine') {
    if (!IMPRONTA.test(l.img) && l.img !== 'faccia') return null;
    const t = l.taglio || {}, tx = num(t.x, 0, .99, 0), ty = num(t.y, 0, .99, 0);
    Object.assign(c, {
      img: l.img, scontorno: IMPRONTA.test(l.scontorno) ? l.scontorno : null, ritaglio: una(l.ritaglio, RITAGLI), angoli: num(l.angoli, 0, 1, .2),
      taglio: { x: tx, y: ty, w: num(t.w, .01, 1 - tx, 1 - tx), h: num(t.h, .01, 1 - ty, 1 - ty) }, specchio: !!l.specchio, disegno: !!l.disegno, dipinto: !!l.dipinto,
      ritocchi: Object.fromEntries(Object.entries(RITOCCHI).map(([k, [a, b]]) => [k, num(l.ritocchi?.[k], a, b, 0)])),
    });
  }
  return c;
}

export function normalizza(d) {
  const w = Math.round(num(d?.w, ...MISURE.lato, 1080)), h = Math.round(num(d?.h, ...MISURE.lato, 1350));
  const visti = new Set();
  const livelli = (Array.isArray(d?.livelli) ? d.livelli : []).slice(0, MISURE.livelli).map((l) => normalizzaLivello(l, w, h)).filter(Boolean)
    .map((l) => { if (visti.has(l.id)) l = { ...l, id: nuovoId() }; visti.add(l.id); return l; });
  return { v: 1, nome: testo(d?.nome, 80), w, h, fondo: d?.fondo === null ? null : riempi(d?.fondo ?? '#ffffff'), livelli };
}

export const prendi = (d, id) => d.livelli.find((l) => l.id === id) || null;
export const immagini = (d) => new Set(d.livelli.flatMap((l) => [l.img, l.scontorno]).filter((i) => IMPRONTA.test(i)));
export const cambia = (d, ids, fa) => {
  const s = new Set([].concat(ids));
  return { ...d, livelli: d.livelli.map((l) => (s.has(l.id) ? normalizzaLivello({ ...l, ...(typeof fa === 'function' ? fa(l) : fa) }, d.w, d.h) : l)) };
};
export const aggiungi = (d, l) => (d.livelli.length < MISURE.livelli && (l = normalizzaLivello(l, d.w, d.h)) ? { ...d, livelli: [...d.livelli, l] } : d);
export const togli = (d, ids) => { const s = new Set([].concat(ids)); return { ...d, livelli: d.livelli.filter((l) => !s.has(l.id)) }; };

export function copia(d, ids, passo = 24) {
  const s = new Set([].concat(ids)), gruppi = new Map(), nuovi = [];
  for (const l of d.livelli) if (s.has(l.id)) {
    if (l.gruppo && !gruppi.has(l.gruppo)) gruppi.set(l.gruppo, nuovoId());
    nuovi.push({ ...l, id: nuovoId(), gruppo: l.gruppo ? gruppi.get(l.gruppo) : null, x: l.x + passo, y: l.y + passo });
  }
  const posto = Math.max(0, MISURE.livelli - d.livelli.length);
  return [{ ...d, livelli: [...d.livelli, ...nuovi.slice(0, posto)] }, nuovi.slice(0, posto).map((l) => l.id)];
}

export function ordina(d, ids, verso) {
  const s = new Set([].concat(ids)), l = [...d.livelli];
  if (verso === 'cima' || verso === 'fondo') {
    const suoi = l.filter((x) => s.has(x.id)), altri = l.filter((x) => !s.has(x.id));
    return { ...d, livelli: verso === 'cima' ? [...altri, ...suoi] : [...suoi, ...altri] };
  }
  const su = verso === 'su', da = su ? l.length - 2 : 1, passo = su ? -1 : 1;
  for (let i = da; i >= 0 && i < l.length; i += passo) { const j = su ? i + 1 : i - 1; if (s.has(l[i].id) && !s.has(l[j].id)) [l[i], l[j]] = [l[j], l[i]]; }
  return { ...d, livelli: l };
}
export function sposta(d, id, posto) {
  const l = d.livelli.filter((x) => x.id !== id), chi = prendi(d, id);
  if (!chi) return d;
  l.splice(Math.min(l.length, Math.max(0, posto)), 0, chi);
  return { ...d, livelli: l };
}

export const conGruppi = (d, ids) => {
  const s = new Set(ids), g = new Set(d.livelli.filter((l) => s.has(l.id) && l.gruppo).map((l) => l.gruppo));
  return d.livelli.filter((l) => s.has(l.id) || g.has(l.gruppo)).map((l) => l.id);
};

const RAD = Math.PI / 180;
export function angoli(l) {
  const c = Math.cos(l.giro * RAD), s = Math.sin(l.giro * RAD);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * l.w / 2, y = b * l.h / 2; return [l.x + x * c - y * s, l.y + x * s + y * c]; });
}
export function scatola(livelli) {
  if (!livelli.length) return null;
  let a = Infinity, b = Infinity, c = -Infinity, e = -Infinity;
  for (const l of livelli) for (const [x, y] of angoli(l)) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); }
  return { x: a, y: b, w: c - a, h: e - b };
}
export function dentro(l, px, py, aria = 0) {
  const c = Math.cos(l.giro * RAD), s = Math.sin(l.giro * RAD), dx = px - l.x, dy = py - l.y;
  return Math.abs(dx * c + dy * s) <= l.w / 2 + aria && Math.abs(-dx * s + dy * c) <= l.h / 2 + aria;
}
export function sotto(d, px, py, aria = 0) {
  const presi = d.livelli.filter((l) => l.visto && !l.fermo && dentro(l, px, py, l.forma === 'linea' ? Math.max(aria, 8) : 0)).reverse();
  return presi.find((l) => l.w * l.h < d.w * d.h * .9) || presi[0] || null;
}

export function tira(l, [hx, hy], px, py, { libero = false, dalCentro = false } = {}) {
  const c = Math.cos(l.giro * RAD), s = Math.sin(l.giro * RAD), k = dalCentro ? 2 : 1;
  const fx = dalCentro ? l.x : l.x - (hx * l.w / 2) * c + (hy * l.h / 2) * s, fy = dalCentro ? l.y : l.y - (hx * l.w / 2) * s - (hy * l.h / 2) * c;
  const dx = px - fx, dy = py - fy, a = (dx * c + dy * s) * hx * k, b = (-dx * s + dy * c) * hy * k;
  let w = hx ? Math.max(2, a) : l.w, h = hy ? Math.max(2, b) : l.h;
  if (hx && hy && !libero) { const r = Math.max(2 / Math.min(l.w, l.h), (a * l.w + b * l.h) / (l.w * l.w + l.h * l.h)); w = l.w * r; h = l.h * r; }
  if (dalCentro) return { x: l.x, y: l.y, w, h };
  return { x: fx + (hx * w / 2) * c - (hy * h / 2) * s, y: fy + (hx * w / 2) * s + (hy * h / 2) * c, w, h };
}
export const gira = (l, px, py, scatti = 0) => {
  const g = (Math.atan2(py - l.y, px - l.x) / RAD + 90 + 360) % 360;
  if (scatti) return (Math.round(g / scatti) * scatti) % 360;
  const vicino = Math.round(g / 45) * 45;
  return Math.abs(g - vicino) < 2 ? vicino % 360 : g;
};

export function calamita(box, d, altri, soglia) {
  const mio = (a, n) => [box[a], box[a] + box[n] / 2, box[a] + box[n]];
  const linee = (a, n, tot) => [0, tot / 2, tot, ...altri.flatMap((o) => [o[a], o[a] + o[n] / 2, o[a] + o[n]])];
  const cerca = (a, n, tot) => {
    let m = null;
    for (const v of linee(a, n, tot)) for (const p of mio(a, n)) { const q = v - p; if (Math.abs(q) <= soglia && (!m || Math.abs(q) < Math.abs(m.q) - 1e-6)) m = { q, v }; }
    return m;
  };
  const x = cerca('x', 'w', d.w), y = cerca('y', 'h', d.h);
  return { dx: x?.q || 0, dy: y?.q || 0, guide: [...(x ? [['x', x.v]] : []), ...(y ? [['y', y.v]] : [])] };
}

export function allineaA(d, ids, come) {
  const scelti = d.livelli.filter((l) => ids.includes(l.id)), tutto = scelti.length > 1 ? scatola(scelti) : { x: 0, y: 0, w: d.w, h: d.h };
  return cambia(d, ids, (l) => {
    const b = scatola([l]);
    if (come === 'sinistra') return { x: l.x + tutto.x - b.x };
    if (come === 'destra') return { x: l.x + tutto.x + tutto.w - b.x - b.w };
    if (come === 'alto') return { y: l.y + tutto.y - b.y };
    if (come === 'basso') return { y: l.y + tutto.y + tutto.h - b.y - b.h };
    return come === 'mezzo' ? { y: l.y + tutto.y + tutto.h / 2 - b.y - b.h / 2 } : { x: l.x + tutto.x + tutto.w / 2 - b.x - b.w / 2 };
  });
}
export function distribuisci(d, ids, asse) {
  const [a, n] = asse === 'y' ? ['y', 'h'] : ['x', 'w'];
  const s = d.livelli.filter((l) => ids.includes(l.id)).map((l) => ({ l, b: scatola([l]) })).sort((p, q) => p.b[a] + p.b[n] / 2 - q.b[a] - q.b[n] / 2);
  if (s.length < 3) return d;
  const da = s[0].b[a], fine = s.at(-1).b[a] + s.at(-1).b[n], vuoto = (fine - da - s.reduce((t, { b }) => t + b[n], 0)) / (s.length - 1);
  let qui = da; const dove = new Map();
  for (const { l, b } of s) { dove.set(l.id, l[a] + qui - b[a]); qui += b[n] + vuoto; }
  return cambia(d, ids, (l) => ({ [a]: dove.get(l.id) }));
}

export function scala(l, k) {
  const o = { x: l.x * k, y: l.y * k, w: l.w * k, h: l.h * k };
  if (l.corpo) o.corpo = l.corpo * k;
  if (l.ombra) o.ombra = { ...l.ombra, x: l.ombra.x * k, y: l.ombra.y * k, sfoca: l.ombra.sfoca * k };
  if (l.bordo) o.bordo = { ...l.bordo, sp: l.bordo.sp * k };
  if (l.riempi) o.riempi = { ...l.riempi, passo: l.riempi.passo * k };
  if (l.ritocchi) o.ritocchi = { ...l.ritocchi, sfoca: l.ritocchi.sfoca * k };
  return { ...l, ...o };
}
export function ricorta(l, iw, ih) {
  const r = l.w / l.h, t = l.taglio;
  let w = t.w * iw, h = t.h * ih;
  if (w / h < r) { w = h * r; if (w > iw) { w = iw; h = iw / r; } } else { h = w / r; if (h > ih) { h = ih; w = ih * r; } }
  const cx = (t.x + t.w / 2) * iw, cy = (t.y + t.h / 2) * ih;
  return { taglio: { x: Math.min(iw - w, Math.max(0, cx - w / 2)) / iw, y: Math.min(ih - h, Math.max(0, cy - h / 2)) / ih, w: w / iw, h: h / ih } };
}
export function inquadra(l, iw, ih, { dx = 0, dy = 0, zoom = 1 } = {}) {
  const c = Math.cos(l.giro * RAD), s = Math.sin(l.giro * RAD), lx = (dx * c + dy * s) * (l.specchio ? -1 : 1), ly = -dx * s + dy * c, t = l.taglio;
  const max = Math.min(1 / t.w, 1 / t.h), min = Math.max(.03 / t.w, .03 / t.h), k = Math.min(max, Math.max(min, 1 / zoom)), w = t.w * k, h = t.h * k;
  return { taglio: { x: Math.min(1 - w, Math.max(0, t.x + (t.w - w) / 2 - lx / l.w * t.w)), y: Math.min(1 - h, Math.max(0, t.y + (t.h - h) / 2 - ly / l.h * t.h)), w, h } };
}
export const scalaDa = (l, k, ax, ay) => { const n = scala(l, k); return { ...n, x: n.x + ax * (1 - k), y: n.y + ay * (1 - k) }; };

export function famiglie(d) {
  const aria = Math.min(d.w, d.h) * .0125;
  let f = [];
  for (const l of d.livelli) {
    const b = scatola([l]);
    if (copre(d, l, b)) continue;
    let x = { ids: [l.id], gruppi: new Set(l.gruppo ? [l.gruppo] : []), a: b.x - aria, b: b.y - aria, c: b.x + b.w + aria, e: b.y + b.h + aria };
    for (let unite = true; unite;) {
      unite = false;
      f = f.filter((o) => {
        if (!(x.a < o.c && o.a < x.c && x.b < o.e && o.b < x.e) && ![...o.gruppi].some((g) => x.gruppi.has(g))) return true;
        x = { ids: [...o.ids, ...x.ids], gruppi: new Set([...o.gruppi, ...x.gruppi]), a: Math.min(x.a, o.a), b: Math.min(x.b, o.b), c: Math.max(x.c, o.c), e: Math.max(x.e, o.e) };
        unite = true; return false;
      });
    }
    f.push(x);
  }
  return f.map((x) => ({ ids: x.ids, x: (x.a + x.c) / 2, y: (x.b + x.e) / 2 }));
}
const fascia = (l) => ['rettangolo', 'linea', 'pennellata'].includes(l.forma);
const copre = (d, l, b) => l.tipo !== 'testo' && b.w >= d.w * .92 && b.h >= d.h * .92;
export function impila(d, w, h) {
  if (d.w / d.h < 1.4 * w / h) return null;
  const pezzi = [];
  for (const l of d.livelli) {
    const b = scatola([l]); if (copre(d, l, b)) continue;
    if (fascia(l) && b.x <= 0 && b.x + b.w >= d.w) return null;
    const x = Math.max(0, b.x), y = Math.max(0, b.y);
    pezzi.push({ l, x, y, c: Math.min(d.w, b.x + b.w), e: Math.min(d.h, b.y + b.h) });
  }
  pezzi.sort((a, b) => a.l.x - b.l.x);
  const guscio = (p) => ({ p, x: Math.min(...p.map((q) => q.x)), y: Math.min(...p.map((q) => q.y)), c: Math.max(...p.map((q) => q.c)), e: Math.max(...p.map((q) => q.e)) });
  const sopra = (a, b) => (a.l.x > b.x && a.l.x < b.c && a.l.y > b.y && a.l.y < b.e) || (a.l.gruppo && a.l.gruppo === b.l.gruppo);
  let due = null, meno = d.w * .2;
  for (let i = 1; i < pezzi.length; i++) {
    const a = guscio(pezzi.slice(0, i)), b = guscio(pezzi.slice(i)), entra = a.c - b.x;
    if (entra > meno || Math.min(a.c - a.x, b.c - b.x) < d.w * .18 || Math.min(a.e, b.e) - Math.max(a.y, b.y) < .3 * Math.min(a.e - a.y, b.e - b.y)) continue;
    if (a.p.some((q) => b.p.some((z) => sopra(q, z) || sopra(z, q)))) continue;
    meno = entra; due = [a, b];
  }
  if (!due) return null;
  if (due[0].y + due[0].e - due[1].y - due[1].e > d.h * .1) due.reverse();
  const alto = due.reduce((t, g) => t + g.e - g.y, 0), aria = alto * .06, k = Math.min(w * .88 / Math.max(...due.map((g) => g.c - g.x)), h * .8 / (alto + aria));
  if (k < Math.min(w / d.w, h / d.h) * 1.1) return null;
  const dove = new Map(); let y = (h - (alto + aria) * k) / 2;
  for (const g of due) { for (const q of g.p) dove.set(q.l.id, [w / 2 - k * (g.x + g.c) / 2, y - k * g.y]); y += (g.e - g.y + aria) * k; }
  return { k, dove };
}
export function adatta(d, w, h) {
  const pila = impila(d, w, h);
  const k = Math.min(w / d.w, h / d.h), grande = Math.max(w / d.w, h / d.h), rx = w / (d.w * k), ry = h / (d.h * k);
  const passo = (c, da, a) => { const t = c / da; return t < 1 / 3 ? 0 : t > 2 / 3 ? a - da * k : (a - da * k) / 2; };
  const casa = new Map(famiglie(d).flatMap((f) => f.ids.map((id) => [id, f])));
  const livelli = d.livelli.map((l) => {
    const su = pila?.dove.get(l.id);
    if (su) { const n = scala(l, pila.k); return { ...n, x: n.x + su[0], y: n.y + su[1] }; }
    const c = casa.get(l.id);
    if (!c) { const n = scala(l, grande); return { ...n, x: n.x + (w - d.w * grande) / 2, y: n.y + (h - d.h * grande) / 2 }; }
    const b = scatola([l]), n = scala(l, k), coricato = Math.abs(l.giro % 180 - 90) < 45;
    n.x += passo(c.x, d.w, w); n.y += passo(c.y, d.h, h);
    if (fascia(l) && b.x <= 0 && b.x + b.w >= d.w) { n[coricato ? 'h' : 'w'] *= rx; n.x = l.x * w / d.w; }
    if (fascia(l) && b.y <= 0 && b.y + b.h >= d.h) { n[coricato ? 'w' : 'h'] *= ry; n.y = l.y * h / d.h; }
    return n;
  });
  return normalizza({ ...d, w, h, fondo: d.fondo && { ...d.fondo, passo: d.fondo.passo * k }, livelli });
}

export function creaStoria(primo, max = MISURE.storia) {
  let passati = [], futuri = [], ora = primo, gesto = null;
  return {
    tutti: () => [...passati, ora, ...futuri], accorcia(n) { passati = passati.slice(-n); },
    ora: () => ora,
    metti(d, chi = null) {
      if (d === ora) return ora;
      if (!chi || chi !== gesto) { passati.push(ora); if (passati.length > max) passati.shift(); }
      gesto = chi; futuri = []; return (ora = d);
    },
    chiudi() { gesto = null; },
    annulla() { gesto = null; if (passati.length) { futuri.push(ora); ora = passati.pop(); } return ora; },
    rifai() { gesto = null; if (futuri.length) { passati.push(ora); ora = futuri.pop(); } return ora; },
    puo: () => ({ annulla: passati.length > 0, rifai: futuri.length > 0 }),
  };
}

export function matrice(l, iw, ih) {
  const c = Math.cos(l.giro * RAD), s = Math.sin(l.giro * RAD), t = l.taglio, m = l.specchio ? -1 : 1, sx = l.w / (iw * t.w) * m, sy = l.h / (ih * t.h), ox = (-t.x / t.w - .5) * l.w * m, oy = (-t.y / t.h - .5) * l.h;
  return [sx * c, sx * s, -sy * s, sy * c, l.x + ox * c - oy * s, l.y + ox * s + oy * c];
}
export const porta = ([a, b, c, d, e, f], x, y) => [a * x + c * y + e, b * x + d * y + f];
export function rovescia([a, b, c, d, e, f]) { const q = a * d - b * c; return [d / q, -b / q, -c / q, a / q, (c * f - d * e) / q, (b * e - a * f) / q]; }
export const ingrandisce = ([a, b, c, d]) => Math.sqrt(Math.abs(a * d - b * c));
export function stretta(l, iw, ih, r) {
  const [x, y] = porta(matrice(l, iw, ih), r.x + r.w / 2, r.y + r.h / 2), t = l.taglio;
  return { ...l, x, y, w: l.w * r.w / (t.w * iw), h: l.h * r.h / (t.h * ih), taglio: { x: r.x / iw, y: r.y / ih, w: r.w / iw, h: r.h / ih } };
}
export const rifila = (d, r) => normalizza({ ...d, w: Math.max(MISURE.lato[0], Math.round(r.w)), h: Math.max(MISURE.lato[0], Math.round(r.h)), livelli: d.livelli.map((l) => ({ ...l, x: l.x - r.x, y: l.y - r.y })) });
