// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import * as G from './grafica-modello.js';
import { disegna, inImmagine } from './grafica-disegno.js';
import { creaPressione, creaTratto, PENNELLI } from './grafica-pennello.js';
import { creaColpo, creaSbava, rattoppa, ritoccata, stringi, MASSIMO } from './grafica-pittura.js';
import { allaga, allargata, creaSelezione, inTela } from './grafica-selezione.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const MEMO = 'sb-tavolo-arnesi', DI_CASA = Object.freeze({
  colore: '', pennello: 'pennarello', misura: .022, forza: 1, morbido: 0, stabile: .15, nella: false,
  gomma: 'via', gMisura: .055, gMorbido: .15, gForza: 1, sceglie: 'rettangolo', tolleranza: 32, vicini: true,
  ritocco: 'chiaro', rMisura: .08, rForza: .35, tMisura: .07, tMorbido: .6, tForza: 1, cMisura: .035, sfuma: 'niente', tondo: false, rapporto: 'libero',
});
export const ARNESI = Object.freeze({ sposta: 'v', scegli: 'm', ritaglia: 'c', pennello: 'b', gomma: 'e', secchio: 'k', sfumatura: 'g', pipetta: 'i', timbro: 's', cerotto: 'j', ritocco: 'o', mano: 'h' });
const MISURA = { pennello: 'misura', gomma: 'gMisura', ritocco: 'rMisura', timbro: 'tMisura', cerotto: 'cMisura' };
const FORZA = { pennello: 'forza', gomma: 'gForza', ritocco: 'rForza', timbro: 'tForza', secchio: 'forza' };
const daCorsa = (v) => .001 * 500 ** (v / 100), aCorsa = (m) => Math.log(m / .001) / Math.log(500) * 100;

export function creaStrumenti(t) {
  const { pitture, L, toast } = t, scelta = creaSelezione();
  let o = { ...DI_CASA }, ora = 'sposta', vivo = null, taglio = null, posto = null, salto = null, ultimo = null, abbozzo = null, punti = null, sotto = null, giro = 0, recenti = [], dito = null;
  try { const m = JSON.parse(localStorage.getItem(MEMO) || '{}'); for (const k in DI_CASA) if (typeof m[k] === typeof DI_CASA[k]) o[k] = m[k]; recenti = (m.recenti || []).filter((c) => /^#[0-9a-f]{6}$/.test(c)).slice(0, 6); } catch {}
  const ricorda = () => { try { localStorage.setItem(MEMO, JSON.stringify({ ...o, recenti })); } catch {} };
  const colore = () => o.colore || t.marca()?.acc || '#ba007a', lato = () => Math.min(t.doc().w, t.doc().h), misura = () => o[MISURA[ora]] * lato();
  const usa = (c) => { recenti = [c, ...recenti.filter((x) => x !== c)].slice(0, 6); };

  function composta(w = t.doc().w, h = t.doc().h) { const d = t.doc(), c = tela(w, h); disegna(c.getContext('2d', { willReadFrequently: true }), { ...d, w: d.w, h: d.h }, { k: w / d.w, immagine: t.immagine }); return c; }
  const quota = () => { const d = t.doc(); return Math.min(1, 3000 / Math.max(d.w, d.h)); };
  const allineaScelta = () => { const d = t.doc(); scelta.foglio(d.w, d.h); };
  const inLivello = (img, m, w, h) => { const c = tela(w, h), x = c.getContext('2d'); x.setTransform(...G.rovescia(m)); x.drawImage(img, 0, 0, t.doc().w, t.doc().h); return c; };
  const mostrata = (l) => l.scontorno || l.img;

  function chiave(l) { const k = mostrata(l); if (pitture.ha(k)) return k; const b = t.fonte(k); if (!b) return null; const q = Math.min(1, MASSIMO / Math.max(b.width, b.height)); return pitture.da(b, Math.round(b.width * q), Math.round(b.height * q)); }
  function foglioNuovo() {
    const d = t.doc(), r = Math.max(1, Math.min(4, Math.round(1080 / Math.min(d.w, d.h)), Math.floor(MASSIMO / Math.max(d.w, d.h)))), k = pitture.vuoto(d.w * r, d.h * r);
    return G.normalizzaLivello({ tipo: 'immagine', disegno: true, dipinto: true, nome: L('Disegno', 'Drawing', 'Dibujo'), img: k, x: d.w / 2, y: d.h / 2, w: d.w, h: d.h }, d.w, d.h);
  }
  function stendi(l) {
    const d = t.doc(); let k = chiave(l); if (!k) return null; let { w, h } = pitture.misura(k), giu = l.taglio, inv = G.rovescia(G.matrice(l, w, h)), a = 0, b = 0, c = w, e = h;
    for (const [x, y] of [[0, 0], [d.w, 0], [d.w, d.h], [0, d.h]]) { const [u, v] = G.porta(inv, x, y); a = Math.min(a, u); b = Math.min(b, v); c = Math.max(c, u); e = Math.max(e, v); }
    const cella = (n) => Math.ceil(Math.max(0, n) / 64 - .01) * 64, sin = cella(-a), su = cella(-b), des = cella(c - w), sotto = cella(e - h);
    if ((sin || su || des || sotto) && w + sin + des <= MASSIMO && h + su + sotto <= MASSIMO) { k = pitture.allarga(k, su, des, sotto, sin); const W = w + sin + des, H = h + su + sotto; giu = { x: (giu.x * w + sin) / W, y: (giu.y * h + su) / H, w: giu.w * w / W, h: giu.h * h / H }; w = W; h = H; }
    return { k, l: G.stretta({ ...l, taglio: giu, img: k, scontorno: null }, w, h, { x: 0, y: 0, w, h }) };
  }
  function bersaglio(px, py, crea) {
    const l = t.uno();
    if (l && (l.fermo || !l.visto)) { toast(l.fermo ? L('Questo livello è bloccato.', 'This layer is locked.', 'Esta capa está bloqueada.') : L('Questo livello è nascosto.', 'This layer is hidden.', 'Esta capa está oculta.'), 'errore'); return null; }
    if (l?.tipo === 'immagine' && (l.disegno || !crea || o.nella)) return l;
    if (crea) return 'nuovo';
    if (l) { const m = inImmagine(l, t.immagine, Math.max(1, Math.min(4, 1600 / Math.max(l.w, l.h)))), k = pitture.da(m.tela); toast(L('Ora è un disegno. Con Annulla torna com’era.', 'It’s a drawing now. Undo brings it back.', 'Ahora es un dibujo. Con Deshacer vuelve como estaba.')); return G.normalizzaLivello({ ...l, tipo: 'immagine', disegno: true, dipinto: true, nome: t.nomeDi(l), img: k, w: m.w, h: m.h, taglio: { x: 0, y: 0, w: 1, h: 1 }, ritocchi: {}, scontorno: null, ritaglio: 'no', specchio: false, bordo: null }, t.doc().w, t.doc().h); }
    const s = [...t.doc().livelli].reverse().find((x) => x.tipo === 'immagine' && x.visto && !x.fermo && G.dentro(x, px, py));
    if (!s) toast(L('Scegli prima il livello su cui lavorare.', 'Pick the layer to work on first.', 'Elige antes la capa en la que trabajar.'), 'errore'); return s || null;
  }
  function comincia(px, py, crea, fa) {
    const chi = bersaglio(px, py, crea); if (!chi) return null; const nuovo = chi === 'nuovo'; let l = nuovo ? foglioNuovo() : chi, k;
    if (l.disegno) { const s = stendi(l); if (!s) return null; ({ l, k } = s); } else { k = chiave(l); if (!k) return null; }
    const base = pitture.mostra(k), copia = tela(base.width, base.height); copia.getContext('2d').drawImage(base, 0, 0);
    const m = G.matrice(l, base.width, base.height), inv = G.rovescia(m), kk = G.ingrandisce(m), rec = scelta.maschera() && inLivello(scelta.maschera(), m, base.width, base.height);
    vivo = { l, k, m, inv, scala: kk, nuovo, id: nuovo ? null : l.id, sopra: t.uno()?.id, base: copia, recinto: rec, doc: t.doc() }; vivo.colpo = fa(vivo); return vivo;
  }
  function finisci() {
    const v = vivo; vivo = null; if (!v) return; const area = v.colpo.area(); if (!area) return t.ridisegna();
    const k = pitture.posa(v.k, v.colpo.esito, area), { w, h } = pitture.misura(k); let l = v.l.disegno ? { ...v.l, img: k } : { ...v.l, scontorno: k, dipinto: true };
    if (l.disegno) { const c = pitture.contenuto(k); if (!c) { if (v.nuovo) return t.ridisegna(); t.fai(G.togli(t.doc(), v.id)); t.seleziona([]); return; } l = G.stretta(l, w, h, c); }
    const d = t.doc(); if (d.livelli.length >= G.MISURE.livelli && v.nuovo) return t.troppi();
    const i = d.livelli.findIndex((x) => x.id === v.sopra), livelli = v.nuovo ? d.livelli.toSpliced(i < 0 ? d.livelli.length : i + 1, 0, l) : d.livelli.map((x) => (x.id === v.id ? l : x));
    t.fai(G.normalizza({ ...d, livelli })); t.seleziona([l.id]); t.spazza();
  }
  const veste = (d) => { if (!vivo) return d; const l = { ...vivo.l, [vivo.l.disegno ? 'img' : 'scontorno']: 'vivo' }, i = d.livelli.findIndex((x) => x.id === vivo.sopra); return { ...d, livelli: vivo.nuovo ? d.livelli.toSpliced(i < 0 ? d.livelli.length : i + 1, 0, l) : d.livelli.map((x) => (x.id === vivo.id ? l : x)) }; };

  const passa = (v, x, y) => G.porta(v.inv, x, y);
  function traccia(px, py, premi, crea, fa) {
    const v = comincia(px, py, crea, fa); if (!v) return null; const m = misura() / v.scala, filo = creaTratto({ misura: m, pennello: v.colpo.pennello || (ora === 'pennello' ? o.pennello : 'pennarello'), stabile: ora === 'pennello' ? o.stabile ** 2 * 120 / t.vista().z / v.scala : 0 });
    const dai = (lista) => { if (lista.length) v.colpo.timbra(lista); t.ridisegna(); };
    v.va = (x, y, f) => { const [a, b] = passa(v, x, y); dai(filo.va(a, b, f)); ultimo = [x, y]; }; v.chiudi = () => dai(filo.fine());
    if (premi) v.va(px, py, premi); return v;
  }
  function parti(px, py, f, ev = {}) {
    const dritto = ev.shiftKey && ultimo; let v = null;
    if (ora === 'pennello') { usa(colore()); v = traccia(...(dritto || [px, py]), f, true, (v) => creaColpo({ base: v.base, modo: 'colore', pennello: o.pennello, misura: 1, colore: colore(), forza: o.forza, morbido: o.morbido, recinto: v.recinto, chiuso: !v.l.disegno })); }
    else if (ora === 'gomma') {
      const torna = o.gomma === 'torna'; if (torna && !(t.uno()?.tipo === 'immagine' && !t.uno().disegno)) { toast(L('«Rimetti» fa tornare i pezzi di una foto: scegline una.', '“Bring back” restores parts of a photo: pick one.', '«Recuperar» devuelve partes de una foto: elige una.'), 'errore'); return null; }
      v = traccia(...(dritto || [px, py]), f, false, (v) => { let s = null; if (torna) { const b = t.fonte(v.l.img); if (b) { s = tela(v.base.width, v.base.height); s.getContext('2d').drawImage(b, 0, 0, s.width, s.height); } } return creaColpo({ base: v.base, modo: torna && s ? 'sorgente' : 'gomma', sorgente: s, pennello: 'pennarello', morbido: o.gMorbido, forza: o.gForza, recinto: v.recinto }); });
    } else if (ora === 'ritocco') v = o.ritocco === 'sbava' ? traccia(px, py, f, false, (v) => creaSbava({ base: v.base, misura: misura() / v.scala, forza: .35 + o.rForza * .6, recinto: v.recinto })) : traccia(px, py, f, false, (v) => creaColpo({ base: v.base, modo: 'sorgente', sorgente: ritoccata(v.base, o.ritocco), pennello: 'aerografo', forza: Math.min(1, o.rForza * 1.4), recinto: v.recinto, chiuso: true }));
    else if (ora === 'cerotto') v = traccia(px, py, 1, false, (v) => Object.assign(creaColpo({ base: v.base, modo: 'colore', colore: '#ff4fa3', pennello: 'pennarello', forza: .5, recinto: v.recinto, chiuso: true }), { cerotto: true }));
    else if (ora === 'timbro') {
      if (ev.altKey || !posto) { if (ev.altKey) { posto = [px, py]; salto = null; t.ridisegna(); } else toast(L('Prima scegli da dove copiare: Alt e un clic.', 'First choose where to copy from: Alt-click.', 'Primero elige de dónde copiar: Alt y clic.')); return null; }
      salto ||= [px - posto[0], py - posto[1]]; const tutto = composta(t.doc().w * quota(), t.doc().h * quota());
      v = traccia(px, py, f, true, (v) => { const s = tela(v.base.width, v.base.height), x = s.getContext('2d'); x.setTransform(...G.rovescia(v.m)); x.drawImage(tutto, salto[0], salto[1], t.doc().w, t.doc().h); return creaColpo({ base: v.base, modo: 'sorgente', sorgente: s, pennello: 'pennarello', morbido: o.tMorbido, forza: o.tForza, recinto: v.recinto }); });
    }
    if (v && dritto) v.va(px, py, f); return v;
  }
  function rattoppaOra(v) {
    const r = stringi(v.colpo.area(), v.base.width, v.base.height); if (!r) return; const aria = Math.max(r.w, r.h) * 3 + 4, z = stringi({ x: r.x - aria, y: r.y - aria, w: r.w + aria * 2, h: r.h + aria * 2 }, v.base.width, v.base.height);
    const x = v.base.getContext('2d', { willReadFrequently: true }), d = x.getImageData(z.x, z.y, z.w, z.h), s = v.colpo.strato.getContext('2d').getImageData(z.x, z.y, z.w, z.h).data, rec = v.recinto?.getContext('2d').getImageData(z.x, z.y, z.w, z.h).data, buco = new Uint8Array(z.w * z.h); for (let i = 0; i < buco.length; i++) buco[i] = s[i * 4 + 3] > 40 && (!rec || rec[i * 4 + 3] > 127) && d.data[i * 4 + 3] > 0 ? 1 : 0;
    if (!rattoppa(d.data, z.w, z.h, buco)) { vivo = null; toast(L('Qui attorno non c’è abbastanza da copiare: prova con un segno più piccolo.', 'There isn’t enough around here to copy: try a smaller mark.', 'Aquí alrededor no hay bastante para copiar: prueba con una marca más pequeña.'), 'errore'); return; }
    const e = v.colpo.esito.getContext('2d'); e.clearRect(0, 0, v.base.width, v.base.height); e.drawImage(v.base, 0, 0); e.putImageData(d, z.x, z.y);
  }

  function secchio(px, py) {
    const q = quota(), d = t.doc(), w = Math.round(d.w * q), h = Math.round(d.h * q), c = composta(w, h), m = inTela(allargata(allaga(c.getContext('2d').getImageData(0, 0, w, h).data, w, h, px * q, py * q, { tolleranza: o.tolleranza, vicini: o.vicini }), w, h), w, h), x = m.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = colore(); x.fillRect(0, 0, w, h);
    usa(colore()); stendiTutto(px, py, (s, v) => { s.setTransform(...v.inv); s.drawImage(m, 0, 0, d.w, d.h); s.setTransform(1, 0, 0, 1, 0, 0); });
  }
  function stendiTutto(px, py, fa) { const v = comincia(px, py, true, (v) => creaColpo({ base: v.base, modo: 'colore', pennello: 'pennarello', forza: o.forza, recinto: v.recinto, chiuso: !v.l.disegno })); if (!v) return; v.colpo.versa((s) => fa(s, v)); finisci(); }
  const riempi = () => { usa(colore()); stendiTutto(0, 0, (s) => { s.fillStyle = colore(); s.fillRect(0, 0, s.canvas.width, s.canvas.height); }); };
  function sfuma(v, a, b) {
    const p = passa(v, ...a), q = passa(v, ...b), r = Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1])), n = parseInt(colore().slice(1), 16), fine = o.sfuma === 'secondo' ? t.marca().sec : `rgba(${n >> 16},${n >> 8 & 255},${n & 255},0)`;
    v.colpo.versa((s) => { s.clearRect(0, 0, s.canvas.width, s.canvas.height); const g = o.tondo ? s.createRadialGradient(...p, 0, ...p, r) : s.createLinearGradient(...p, ...q); g.addColorStop(0, colore()); g.addColorStop(1, fine); s.fillStyle = g; s.fillRect(0, 0, s.canvas.width, s.canvas.height); }); t.ridisegna();
  }
  function pesca(px, py) {
    const d = t.doc(); if (px < 0 || py < 0 || px >= d.w || py >= d.h) return; const c = tela(1, 1), x = c.getContext('2d'); x.translate(-Math.floor(px), -Math.floor(py)); disegna(x, d, { k: 1, immagine: t.immagine });
    const [r, g, b, a] = x.getImageData(0, 0, 1, 1).data; if (a < 8) return; o.colore = '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join(''); usa(o.colore); ricorda(); t.proprieta();
  }

  const modoDi = (ev) => (ev.shiftKey && ev.altKey ? 'incrocia' : ev.shiftKey ? 'aggiungi' : ev.altKey ? 'togli' : 'nuova');
  function tratteggia(punti) { const p = new Path2D(); punti.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; }
  function chiudiPunti(modo) { const p = punti; punti = abbozzo = null; if (p?.length > 2) { allineaScelta(); const f = tratteggia(p); f.closePath(); scelta.figura(f, modo); } sveglia(); t.proprieta(); }
  function scegliDa(ev, x0, y0, tira) {
    allineaScelta(); const modo = modoDi(ev);
    if (o.sceglie === 'bacchetta') { const q = quota(), d = t.doc(), w = Math.round(d.w * q), h = Math.round(d.h * q), m = inTela(allaga(composta(w, h).getContext('2d').getImageData(0, 0, w, h).data, w, h, x0 * q, y0 * q, { tolleranza: o.tolleranza, vicini: o.vicini }), w, h); let u = m; if (q !== 1) { u = tela(d.w, d.h); u.getContext('2d').drawImage(m, 0, 0, d.w, d.h); } scelta.metti(u, modo); sveglia(); return t.proprieta(); }
    if (o.sceglie === 'punti') { if (punti && Math.hypot(x0 - punti[0][0], y0 - punti[0][1]) < 9 / t.vista().z) return chiudiPunti(modo); punti = [...(punti || []), [x0, y0]]; abbozzo = tratteggia(punti); return sveglia(); }
    if (modo === 'nuova' && scelta.dentro(x0, y0)) { const prima = scelta.maschera(); return tira((x, y) => { abbozzo = new Path2D(); abbozzo.addPath(scelta.linea(), new DOMMatrix([1, 0, 0, 1, x - x0, y - y0])); sveglia(); }, (vivo, x, y) => { abbozzo = null; if (vivo && prima) scelta.sposta(x - x0, y - y0); else scelta.niente(); sveglia(); t.proprieta(); }); }
    const tutti = [[x0, y0]]; let figura = null;
    tira((x, y, e) => {
      if (o.sceglie === 'lazo') { tutti.push([x, y]); figura = tratteggia(tutti); figura.closePath(); }
      else { let w = x - x0, h = y - y0; if (e.shiftKey && modo === 'nuova') { const l = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * l; h = Math.sign(h || 1) * l; } figura = new Path2D(); if (o.sceglie === 'ellisse') figura.ellipse(x0 + w / 2, y0 + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2); else figura.rect(Math.min(x0, x0 + w), Math.min(y0, y0 + h), Math.abs(w), Math.abs(h)); }
      abbozzo = figura; sveglia();
    }, (vivo) => { abbozzo = null; if (vivo && figura) scelta.figura(figura, modo); else if (modo === 'nuova') scelta.niente(); sveglia(); t.proprieta(); });
  }

  const RAPPORTI = { libero: 0, post: 1080 / 1350, quadrato: 1, storia: 9 / 16, largo: 16 / 9 };
  const nelFoglio = (r) => { const d = t.doc(), x = Math.max(0, Math.min(d.w - 8, r.x)), y = Math.max(0, Math.min(d.h - 8, r.y)); return { x, y, w: Math.max(8, Math.min(d.w - x, r.w)), h: Math.max(8, Math.min(d.h - y, r.h)) }; };
  function inTaglio() { const d = t.doc(), b = scelta.box(), q = RAPPORTI[o.rapporto] || 0; let r = b ? { ...b } : { x: 0, y: 0, w: d.w, h: d.h }; if (q) { const w = Math.min(r.w, r.h * q), h = w / q; r = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h }; } taglio = nelFoglio(r); }
  function ritaglia(ev, x0, y0, tira) {
    const p = ev.target.closest?.('[data-punta]')?.dataset.punta, r0 = taglio, q = RAPPORTI[o.rapporto] || 0;
    if (p) {
      const [hx, hy] = p.split(',').map(Number), fx = hx < 0 ? r0.x + r0.w : r0.x, fy = hy < 0 ? r0.y + r0.h : r0.y, d = t.doc();
      return tira((x, y) => { x = Math.max(0, Math.min(d.w, x)); y = Math.max(0, Math.min(d.h, y)); let w = hx ? Math.max(8, (x - fx) * hx) : r0.w, h = hy ? Math.max(8, (y - fy) * hy) : r0.h; if (q) { const postoW = hx < 0 ? fx : d.w - fx, postoH = hy < 0 ? fy : d.h - fy; if (!hx) w = h * q; else if (!hy) h = w / q; else w = Math.max(w, h * q); w = Math.min(w, postoW, postoH * q); h = w / q; } taglio = nelFoglio({ x: hx < 0 ? fx - w : fx, y: hy < 0 ? fy - h : fy, w, h }); t.ridisegna(); }, () => t.proprieta());
    }
    if (x0 > r0.x && x0 < r0.x + r0.w && y0 > r0.y && y0 < r0.y + r0.h) return tira((x, y) => { const d = t.doc(); taglio = { ...r0, x: Math.max(0, Math.min(d.w - r0.w, r0.x + x - x0)), y: Math.max(0, Math.min(d.h - r0.h, r0.y + y - y0)) }; t.ridisegna(); });
    tira((x, y) => { let w = Math.abs(x - x0), h = Math.abs(y - y0); if (q) { w = Math.max(w, h * q); h = w / q; } taglio = nelFoglio({ x: x < x0 ? x0 - w : x0, y: y < y0 ? y0 - h : y0, w, h }); t.ridisegna(); }, () => t.proprieta());
  }
  const taglia = () => { if (!taglio) return; const r = { x: Math.round(taglio.x), y: Math.round(taglio.y), w: Math.round(taglio.w), h: Math.round(taglio.h) }; prendi('sposta'); scelta.niente(); sveglia(); t.fai(G.rifila(t.doc(), r)); t.adattaVista(); t.tutto(); };

  function daScelta({ taglia: via = false } = {}) {
    const m = scelta.maschera(), b = scelta.box(); if (!m) return null; const l = t.uno(), d = t.doc(), c = tela(d.w, d.h), x = c.getContext('2d');
    disegna(x, l ? { ...d, fondo: null, livelli: [l] } : d, { k: 1, immagine: t.immagine }); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0);
    const e = tela(b.w, b.h); e.getContext('2d').drawImage(c, -b.x, -b.y); if (via) svuota(); return { tela: e, box: b };
  }
  function svuota() { if (!scelta.maschera()) return false; const v = comincia(scelta.box().x + scelta.box().w / 2, scelta.box().y + scelta.box().h / 2, false, (v) => creaColpo({ base: v.base, modo: 'gomma', recinto: v.recinto })); if (!v) return true; v.colpo.versa((s) => s.fillRect(0, 0, s.canvas.width, s.canvas.height)); finisci(); return true; }
  function suLivello(via) { const p = daScelta({ taglia: via }); if (!p) return; const k = pitture.da(p.tela), b = p.box; scelta.niente(); sveglia(); prendi('sposta'); t.metti({ tipo: 'immagine', disegno: true, dipinto: true, nome: L('Ritaglio', 'Cut-out', 'Recorte'), img: k, x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w, h: b.h }); }
  function fondi(ids) {
    const d = t.doc(), suoi = d.livelli.filter((l) => ids.includes(l.id)); if (!suoi.length) return; const k = Math.max(1, Math.min(3, 1600 / Math.max(d.w, d.h))), aria = tela(d.w * k, d.h * k); disegna(aria.getContext('2d'), { ...d, fondo: null, livelli: suoi }, { k, immagine: t.immagine });
    const c = pitture.da(aria), r = pitture.contenuto(c); if (!r) return; const base = G.normalizzaLivello({ tipo: 'immagine', disegno: true, dipinto: true, nome: suoi.length > 1 ? L('Disegno', 'Drawing', 'Dibujo') : t.nomeDi(suoi[0]), img: c, x: d.w / 2, y: d.h / 2, w: d.w, h: d.h }, d.w, d.h), l = G.stretta(base, aria.width, aria.height, r), alto = d.livelli.findLastIndex((x) => ids.includes(x.id));
    t.fai(G.normalizza({ ...d, livelli: d.livelli.flatMap((x, i) => (i === alto ? [l] : ids.includes(x.id) ? [] : [x])) })); t.seleziona([l.id]);
  }

  function prendi(k) { if (vivo) finisci(); punti = abbozzo = null; ora = k; taglio = null; if (k === 'ritaglia') { t.finisciTesto(); inTaglio(); } if (k !== 'sposta') t.senzaInquadra(); t.segna(); t.proprieta(); t.ridisegna(); sveglia(); cerchio(); }

  let pressione = creaPressione();
  function forzaDi(ev) {
    return pressione({ tipo: ev.pointerType, forza: ev.pressure, x: ev.clientX, y: ev.clientY, t: ev.timeStamp, pennello: ora === 'pennello' ? o.pennello : '' });
  }
  function giu(ev, trascina) {
    if (ora === 'sposta') return false; const [x, y] = t.alFoglio(ev), tira = (muovi, fine) => trascina(ev, (e) => muovi(...t.alFoglio(e), e), (v, e) => fine?.(v, ...t.alFoglio(e), e));
    if (ora === 'mano') { const { x: a, y: b } = t.vista(); trascina(ev, (e, dx, dy) => t.porta(a + dx * t.vista().z, b + dy * t.vista().z)); return true; }
    if (ora === 'scegli') { scegliDa(ev, x, y, tira); return true; } if (ora === 'ritaglia') { ritaglia(ev, x, y, tira); return true; }
    if (ora === 'pipetta' || ora === 'pennello' && ev.altKey) { pesca(x, y); tira((a, b) => pesca(a, b)); return true; }
    if (ora === 'secchio') { secchio(x, y); return true; }
    if (ora === 'sfumatura') { usa(colore()); const v = comincia(x, y, true, (v) => creaColpo({ base: v.base, modo: 'colore', pennello: 'pennarello', forza: o.forza, recinto: v.recinto, chiuso: !v.l.disegno })); if (v) tira((a, b, e) => { if (e.shiftKey) { if (Math.abs(a - x) > Math.abs(b - y)) b = y; else a = x; } sfuma(v, [x, y], [a, b]); }, (mosso) => { if (mosso) finisci(); else { vivo = null; t.ridisegna(); } }); return true; }
    pressione = creaPressione(); const v = parti(x, y, forzaDi(ev), ev); if (!v) return true; dito = ev.pointerId; const s = ev.currentTarget && t.scena();
    s.setPointerCapture(ev.pointerId);
    const muovi = (e) => { if (e.pointerId !== dito || vivo !== v) return; for (const p of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) v.va(...t.alFoglio(p), forzaDi(p)); };
    const via = (e) => { if (e.pointerId !== dito) return; s.removeEventListener('pointermove', muovi); s.removeEventListener('pointerup', via); s.removeEventListener('pointercancel', via); dito = null; if (vivo === v) alza(v); };
    s.addEventListener('pointermove', muovi); s.addEventListener('pointerup', via); s.addEventListener('pointercancel', via); return true;
  }
  function alza(v) { v.chiudi(); if (v.colpo.cerotto) rattoppaOra(v); if (vivo === v) finisci(); else t.ridisegna(); ricorda(); }

  function sveglia() { if (!giro) giro = requestAnimationFrame(formiche); }
  const fermo = matchMedia('(prefers-reduced-motion: reduce)');
  let prima = 0;
  function formiche(ms = 0) {
    giro = 0; const c = t.formiche(); if (!c) return; const s = t.scena(), dpr = devicePixelRatio || 1, W = Math.round(s.clientWidth * dpr), H = Math.round(s.clientHeight * dpr), x = c.getContext('2d'), v = t.vista(), linea = scelta.linea();
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } else x.clearRect(0, 0, W, H); if (!linea && !abbozzo) return;
    const f = punta4(), p = x.createPattern(f, 'repeat'), n = fermo.matches ? 0 : ms / 90 % 8; p.setTransform(new DOMMatrix([1, 0, 0, 1, n, 0]));
    for (const q of [linea, abbozzo]) { if (!q) continue; const g = new Path2D(); g.addPath(q, new DOMMatrix([v.z * dpr, 0, 0, v.z * dpr, v.x * dpr, v.y * dpr])); x.lineWidth = Math.max(1, dpr); x.strokeStyle = p; x.stroke(g); }
    if (!fermo.matches && s.isConnected) { prima = ms; giro = requestAnimationFrame(formiche); }
  }
  let righe = null; const punta4 = () => { if (righe) return righe; righe = tela(8, 8); const x = righe.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 8 < 4 ? '#fff' : '#111'; x.fillRect(i, j, 1, 1); } return righe; };

  function cerchio(ev) {
    if (ev) sotto = [ev.clientX, ev.clientY]; const e = t.cerchio(); if (!e) return; const si = MISURA[ora] && sotto && t.sopraScena(); e.hidden = !si; if (!si) return; const b = t.scena().getBoundingClientRect(), n = Math.max(3, misura() * t.vista().z); e.style.width = e.style.height = n + 'px'; e.style.transform = `translate(${sotto[0] - b.left - n / 2}px,${sotto[1] - b.top - n / 2}px)`;
  }
  function croce() { if (ora !== 'timbro' || !posto) return ''; const v = t.vista(), p = salto && sotto ? (() => { const b = t.scena().getBoundingClientRect(); return [sotto[0] - b.left - salto[0] * v.z, sotto[1] - b.top - salto[1] * v.z]; })() : [v.x + posto[0] * v.z, v.y + posto[1] * v.z]; return `<i class="tv-croce" style="left:${p[0]}px;top:${p[1]}px"></i>`; }
  function sopra() {
    if (ora !== 'ritaglia' || !taglio) return croce(); const v = t.vista(), r = taglio;
    return `<div class="tv-scelta tv-taglio" style="left:${v.x + r.x * v.z}px;top:${v.y + r.y * v.z}px;width:${r.w * v.z}px;height:${r.h * v.z}px"><s></s><s></s><u></u><u></u>${[[-1, -1, 'nwse'], [0, -1, 'ns'], [1, -1, 'nesw'], [1, 0, 'ew'], [1, 1, 'nwse'], [0, 1, 'ns'], [-1, 1, 'nesw'], [-1, 0, 'ew']].map(([a, b, c]) => `<b data-punta="${a},${b}" style="left:${(a + 1) * 50}%;top:${(b + 1) * 50}%;cursor:${c}-resize"></b>`).join('')}</div>`;
  }

  const NOMI = {
    pennello: { pennarello: L('Pennarello', 'Marker', 'Rotulador'), penna: L('China', 'Ink', 'Tinta'), matita: L('Matita', 'Pencil', 'Lápiz'), setole: L('Setole', 'Bristles', 'Cerdas'), aerografo: L('Aerografo', 'Airbrush', 'Aerógrafo'), spruzzo: L('Spruzzo', 'Spatter', 'Salpicado'), evidenziatore: L('Evidenziatore', 'Highlighter', 'Subrayador') },
    ritocco: { chiaro: L('Schiarisci', 'Lighten', 'Aclarar'), scuro: L('Scurisci', 'Darken', 'Oscurecer'), sfoca: L('Sfoca', 'Blur', 'Desenfocar'), nitido: L('Più nitido', 'Sharpen', 'Más nítido'), vivo: L('Colori più vivi', 'More color', 'Más color'), spento: L('Togli il colore', 'Remove color', 'Quitar color'), sbava: L('Sbava', 'Smudge', 'Difuminar') },
  };
  const campione = (k) => { const c = tela(208, 60), x = c.getContext('2d'), f = creaTratto({ misura: 25, pennello: k }), s = tela(208, 60), col = creaColpo({ base: s, modo: 'colore', pennello: k, colore: getComputedStyle(t.scena()).color.startsWith('rgb') ? inEsa(getComputedStyle(t.scena()).color) : '#333333', misura: 25 }); const l = []; for (let i = 0; i <= 30; i++) { const u = i / 30; l.push(...f.va(20 + u * 168, 30 + Math.sin(u * Math.PI * 2) * 13, .25 + Math.sin(u * Math.PI) * .75)); } l.push(...f.fine()); col.timbra(l); x.drawImage(col.esito, 0, 0); return c; };
  const inEsa = (v) => '#' + (v.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('');
  const corsa = (n, k, v, a = 0, b = 100, dice = Math.round(v) + '%') => `<label class="tv-campo"><span>${n}</span><input type="range" data-ar="${k}" min="${a}" max="${b}" value="${Math.round(v)}"><output>${dice}</output></label>`;
  const grande = () => corsa(L('Grandezza', 'Size', 'Tamaño'), 'misura', aCorsa(o[MISURA[ora]]), 0, 100, Math.max(1, Math.round(misura())) + ' px');
  const fra = (k, voci) => `<div class="tv-fila">${Object.entries(voci).map(([v, n]) => `<button type="button" class="btn secondario mini" data-tv="ar" data-id="${k}" data-v="${v}" aria-pressed="${o[k] === v}">${n}</button>`).join('')}</div>`;
  const spunta = (n, k) => `<label class="tv-spunta"><input type="checkbox" data-ar="${k}"${o[k] ? ' checked' : ''}><span>${n}</span></label>`;
  const tinte = () => `<div class="tv-campo tv-colore"><span>${L('Colore', 'Color', 'Color')}</span><input type="color" data-ar="colore" value="${colore()}" aria-label="${L('Colore', 'Color', 'Color')}"><span class="tv-tinte">${[...new Set([...t.colori(), ...recenti])].slice(0, 8).map((c) => `<button type="button" data-tv="ar" data-id="colore" data-v="${c}" style="--c:${c}" aria-label="${c}"${c === colore() ? ' class="on"' : ''}></button>`).join('')}</span></div>`;
  const nota = (s) => `<p class="tv-nota">${s}</p>`, pezzo = (h) => `<div class="tv-pezzo">${h}</div>`, azione = (k, n, spenta) => `<button type="button" class="btn secondario mini" data-tv="ar-fai" data-v="${k}"${spenta ? ' disabled' : ''}>${n}</button>`;
  const forza = (k = 'forza') => corsa(L('Forza', 'Strength', 'Fuerza'), k, o[k] * 100, 1), morbido = (k = 'morbido') => corsa(L('Bordo morbido', 'Soft edge', 'Borde suave'), k, o[k] * 100);
  const titoli = { scegli: L('Selezione', 'Select', 'Selección'), ritaglia: L('Ritaglia', 'Crop', 'Recortar'), pennello: L('Pennello', 'Brush', 'Pincel'), gomma: L('Gomma', 'Eraser', 'Goma'), secchio: L('Secchiello', 'Fill', 'Cubo'), sfumatura: L('Sfumatura', 'Gradient', 'Degradado'), pipetta: L('Contagocce', 'Color picker', 'Cuentagotas'), timbro: L('Timbro', 'Clone stamp', 'Tampón'), cerotto: L('Cerotto', 'Healing', 'Tirita'), ritocco: L('Ritocco', 'Retouch', 'Retoque'), mano: L('Mano', 'Hand', 'Mano'), sposta: L('Sposta', 'Move', 'Mover') };
  function pannello() {
    if (ora === 'sposta' || ora === 'mano') return ''; const c = !!scelta.maschera(), foto = t.uno()?.tipo === 'immagine' && !t.uno().disegno;
    const sua = { pennello: () => `<div class="tv-pennelli">${Object.entries(NOMI.pennello).map(([k, n]) => `<button type="button" data-tv="ar" data-id="pennello" data-v="${k}" aria-pressed="${o.pennello === k}"><i data-campione="${k}"></i><span>${n}</span></button>`).join('')}</div>` + pezzo(tinte() + grande() + forza() + (PENNELLI[o.pennello].punta === 'dura' ? morbido() : '') + corsa(L('Mano ferma', 'Steady', 'Pulso firme'), 'stabile', o.stabile * 100)) + (foto ? pezzo(spunta(L('Dipingi dentro la foto', 'Paint inside the photo', 'Pinta dentro de la foto'), 'nella')) : ''),
      gomma: () => pezzo(fra('gomma', { via: L('Cancella', 'Erase', 'Borrar'), torna: L('Rimetti', 'Bring back', 'Recuperar') }) + (o.gomma === 'torna' ? nota(L('Ripassa su una foto per far tornare quello che avevi cancellato o scontornato.', 'Go over a photo to bring back what you erased or cut out.', 'Repasa una foto para recuperar lo que borraste o recortaste.')) : '') + grande() + morbido('gMorbido') + forza('gForza')),
      secchio: () => pezzo(tinte() + corsa(L('Tolleranza', 'Tolerance', 'Tolerancia'), 'tolleranza', o.tolleranza / 2.55, 0, 100) + forza() + spunta(L('Solo la zona toccata', 'Only the touched area', 'Solo la zona tocada'), 'vicini')),
      sfumatura: () => pezzo(tinte() + fra('sfuma', { niente: L('Svanisce', 'Fades out', 'Se desvanece'), secondo: L('Al tuo secondo colore', 'To your second color', 'A tu segundo color') }) + spunta(L('Rotonda', 'Round', 'Redonda'), 'tondo') + forza()),
      pipetta: () => pezzo(tinte()), timbro: () => pezzo(nota(posto ? L('Copia dal punto con la croce. Alt e un clic per cambiarlo.', 'Copies from the crosshair. Alt-click to move it.', 'Copia desde la cruz. Alt y clic para cambiarla.') : L('Alt e un clic sul punto da copiare, poi dipingi dove lo vuoi.', 'Alt-click the spot to copy, then paint where you want it.', 'Alt y clic en el punto a copiar, y pinta donde lo quieras.')) + grande() + morbido('tMorbido') + forza('tForza')),
      cerotto: () => pezzo(nota(L('Passa su un difetto: sparisce copiando quello che ha attorno.', 'Paint over a blemish: it disappears into its surroundings.', 'Pasa por un defecto: desaparece copiando lo de alrededor.')) + grande()), ritocco: () => pezzo(fra('ritocco', NOMI.ritocco)) + pezzo(grande() + forza('rForza')),
      ritaglia: () => pezzo(fra('rapporto', { libero: L('Libero', 'Free', 'Libre'), quadrato: '1:1', post: '4:5', storia: '9:16', largo: '16:9' }) + (taglio ? nota(`${Math.round(taglio.w)} × ${Math.round(taglio.h)} px`) : '') + `<div class="tv-fila"><button type="button" class="btn mini" data-tv="ar-fai" data-v="taglia">${L('Ritaglia il foglio', 'Crop the canvas', 'Recortar el lienzo')}</button>${azione('lascia', L('Lascia com’è', 'Leave as is', 'Dejar como está'))}</div>`),
      scegli: () => pezzo(fra('sceglie', { rettangolo: L('Rettangolo', 'Rectangle', 'Rectángulo'), ellisse: L('Ellisse', 'Ellipse', 'Elipse'), lazo: L('Lazo', 'Lasso', 'Lazo'), punti: L('A punti', 'Point by point', 'Por puntos'), bacchetta: L('Bacchetta', 'Magic wand', 'Varita') }) + (o.sceglie === 'bacchetta' ? corsa(L('Tolleranza', 'Tolerance', 'Tolerancia'), 'tolleranza', o.tolleranza / 2.55, 0, 100) + spunta(L('Solo la zona toccata', 'Only the touched area', 'Solo la zona tocada'), 'vicini') : '') + (o.sceglie === 'punti' ? nota(L('Un clic per angolo. Chiudi sul primo punto o con Invio.', 'Click each corner. Close on the first point or press Enter.', 'Un clic por esquina. Cierra en el primer punto o con Intro.')) : '') + nota(L('Maiusc aggiunge, Alt toglie.', 'Shift adds, Alt subtracts.', 'Mayús añade, Alt quita.'))) };
    return `<h2>${titoli[ora]}</h2>${sua[ora]()}` + (c || ora === 'scegli' ? pezzo(`<h3>${L('Zona scelta', 'Selected area', 'Zona elegida')}</h3><div class="tv-fila">${azione('riempi', L('Riempi di colore', 'Fill with color', 'Rellenar de color'), !c)}${azione('svuota', L('Cancella', 'Erase', 'Borrar'), !c)}${azione('copia', L('Su un livello suo', 'To its own layer', 'A su propia capa'), !c)}${azione('inverti', L('Inverti', 'Invert', 'Invertir'), !c)}${azione('allarga', L('Allarga', 'Grow', 'Ampliar'), !c)}${azione('stringi', L('Stringi', 'Shrink', 'Reducir'), !c)}${azione('ammorbidisci', L('Ammorbidisci', 'Feather', 'Suavizar'), !c)}${azione('tutto', L('Tutto', 'All', 'Todo'))}${azione('niente', L('Niente', 'None', 'Nada'), !c)}</div>`) : '');
  }
  const FAI = { taglia, lascia: () => prendi('sposta'), riempi, svuota, copia: () => suLivello(false), sposta: () => suLivello(true), inverti: () => { allineaScelta(); scelta.inverti(); }, allarga: () => scelta.cresci(Math.max(1, lato() * .004)), stringi: () => scelta.cresci(-Math.max(1, lato() * .004)), ammorbidisci: () => scelta.sfuma(Math.max(2, lato() * .01)), tutto: () => { allineaScelta(); scelta.tutto(); }, niente: () => scelta.niente() };
  function regola(k, v) {
    if (k === 'misura') o[MISURA[ora]] = daCorsa(Number(v)); else if (k === 'tolleranza') o.tolleranza = Math.round(v * 2.55); else if (typeof DI_CASA[k] === 'number') o[k] = Number(v) / 100; else if (typeof DI_CASA[k] === 'boolean') o[k] = !!v; else o[k] = String(v);
    if (k === 'rapporto') { inTaglio(); t.ridisegna(); } if (k === 'sceglie') { punti = abbozzo = null; sveglia(); } ricorda(); cerchio(); return k === 'misura' ? Math.max(1, Math.round(misura())) + ' px' : Math.round(v) + '%';
  }
  function tasto(k, ev) {
    const m = ev.metaKey || ev.ctrlKey, c = !!scelta.maschera();
    if (m) { const f = { d: c && (() => FAI.niente()), i: ev.shiftKey && c && FAI.inverti, j: c && (() => FAI[ev.shiftKey ? 'sposta' : 'copia']()), a: ora === 'scegli' && FAI.tutto }[k]; if (!f) return false; f(); sveglia(); t.proprieta(); return true; }
    if (k === 'escape') { if (vivo) { vivo = null; dito = null; t.ridisegna(); return true; } if (punti) { punti = abbozzo = null; sveglia(); return true; } if (ora === 'ritaglia') { prendi('sposta'); return true; } if (c) { scelta.niente(); sveglia(); t.proprieta(); return true; } if (ora !== 'sposta') { prendi('sposta'); return true; } return false; }
    if (k === 'enter') { if (punti) { chiudiPunti('nuova'); return true; } if (ora === 'ritaglia') { taglia(); return true; } return false; }
    if ((k === 'delete' || k === 'backspace') && c) { svuota(); return true; }
    if ((k === '[' || k === ']') && MISURA[ora]) { o[MISURA[ora]] = Math.min(.5, Math.max(.001, o[MISURA[ora]] * (k === ']' ? 1.15 : 1 / 1.15))); ricorda(); t.proprieta(); cerchio(); return true; }
    if (/^\d$/.test(k) && MISURA[ora] && ora !== 'cerotto') { o[FORZA[ora]] = k === '0' ? 1 : k / 10; ricorda(); t.proprieta(); return true; }
    if (k === 'x' && ora !== 'sposta') { o.colore = colore() === t.marca().sec ? t.marca().acc : t.marca().sec; ricorda(); t.proprieta(); return true; }
    const a = Object.entries(ARNESI).find(([, x]) => x === k)?.[0]; if (a) { prendi(a); return true; } return false;
  }
  return {
    ora: () => ora, prendi, giu, veste, pannello, sopra, sveglia, cerchio, regola, tasto, fondi, titoli, daScelta, svuota,
    vivo: (i) => (i === 'vivo' ? vivo?.colpo.esito : null), fai: (k) => { FAI[k]?.(); sveglia(); if (k !== 'taglia' && k !== 'lascia') t.proprieta(); }, scelta: () => scelta.maschera() && scelta.box(),
    campioni(dove) { for (const i of dove.querySelectorAll('[data-campione]')) i.replaceWith(campione(i.dataset.campione)); }, lascia() { if (vivo) { const v = vivo; if (v.chiudi) alza(v); else vivo = null; } punti = abbozzo = null; }, dimentica() { vivo = null; scelta.niente(); punti = abbozzo = taglio = posto = salto = ultimo = null; ora = 'sposta'; },
    penna: {
      parti: (x, y, f) => (dito === null && !vivo ? parti(x, y, f) : null), alza,
      annulla: () => { vivo = null; t.ridisegna(); }, tocca: (x, y) => { if (ora === 'secchio') secchio(x, y); else if (ora === 'pipetta') pesca(x, y); },
      stato: () => ({ arnese: ora, colore: colore(), pennello: o.pennello, misura: MISURA[ora] ? Math.round(aCorsa(o[MISURA[ora]])) : null, px: MISURA[ora] ? Math.max(1, misura()) : 0, forza: FORZA[ora] ? Math.round(o[FORZA[ora]] * 100) : null, ritocco: o.ritocco, morbido: ora === 'gomma' ? o.gMorbido : o.morbido }),
      imposta(k, v) {
        const n = Math.max(0, Math.min(100, Number(v))); if (k === 'colore' ? !/^#[0-9a-f]{6}$/.test(v) : k === 'pennello' ? !Object.hasOwn(PENNELLI, v) : k === 'ritocco' ? !Object.hasOwn(NOMI.ritocco, v) : !Number.isFinite(n)) return;
        if (k === 'misura' && MISURA[ora]) regola('misura', n); else if (k === 'forza' && FORZA[ora]) regola(FORZA[ora], Math.max(1, n)); else if (k === 'colore' || k === 'pennello' || k === 'ritocco') regola(k, v); else return; t.proprieta();
      },
    },
  };
}
