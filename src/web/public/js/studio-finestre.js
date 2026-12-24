// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const EVENTI = ['click', 'dblclick', 'contextmenu', 'input', 'change', 'keydown', 'paste', 'dragover', 'drop'];
const NOME = 'sb-pannello-';
const SOLO_QUI = /^(obs-trascina|con-salva|con-nav|menu-aperto|app-sezioni|ga-.*)$/;

export function creaFinestre({ doc = document, vista = window, radice, titolo, chiusa }) {
  const aperte = new Map();
  let uscita = false, occhio = null;

  function ovunque() {
    const P = Document.prototype, documenti = () => [...aperte.values()].map((a) => a.D);
    doc.getElementById = (id) => { let e = P.getElementById.call(doc, id); if (!e) for (const D of documenti()) if ((e = D.getElementById(id))) break; return e; };
    doc.querySelector = (s) => { let e = P.querySelector.call(doc, s); if (!e) for (const D of documenti()) if ((e = D.querySelector(s))) break; return e; };
    doc.querySelectorAll = (s) => { const qui = P.querySelectorAll.call(doc, s), la = documenti().flatMap((D) => [...D.querySelectorAll(s)]); return la.length ? [...qui, ...la] : qui; };
    const fuoco = Object.getOwnPropertyDescriptor(P, 'activeElement').get;
    Object.defineProperty(doc, 'activeElement', { configurable: true, get: () => documenti().find((D) => D.hasFocus())?.activeElement || fuoco.call(doc) });
  }
  function dovunqueNo() { for (const k of ['getElementById', 'querySelector', 'querySelectorAll', 'activeElement']) delete doc[k]; }

  function rimanda(ev) {
    const casa = radice(); if (!casa) return;
    const copia = new ev.constructor(ev.type, ev);
    Object.defineProperty(copia, 'target', { value: ev.target });
    casa.dispatchEvent(copia);
    if (copia.defaultPrevented) ev.preventDefault();
    if (ev.type !== 'dragover') setTimeout(() => { if (doc.querySelector('dialog[open], .mdl-chiedi')) vista.focus(); }, 80);
  }
  function vesti(D) {
    const da = doc.documentElement, a = D.documentElement;
    for (const { name } of [...a.attributes]) if (!da.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of da.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    const classi = [...new Set([...[...doc.body.classList].filter((c) => !SOLO_QUI.test(c)), 'studio-obs', 'obs-fuori-corpo'])].join(' ');
    if (D.body.className !== classi) D.body.className = classi;
  }

  function apri(d, sezione, { x, y, w, h }) {
    if (aperte.has(d)) { aperte.get(d).f.focus(); return true; }
    const f = vista.open('about:blank', NOME + d, `popup,width=${w},height=${h},left=${x},top=${y}`);
    if (!f) return false;
    const D = f.document;
    D.head.replaceChildren(...[...doc.querySelectorAll('link[rel="stylesheet"], style')].map((s) => { const c = D.importNode(s, true); if (s.href) c.href = s.href; return c; }));
    D.title = titolo(d);
    vesti(D);
    const casa = D.createElement('main'); casa.className = 'obs-fuori';
    D.body.replaceChildren(casa); casa.append(sezione);
    casa.style.visibility = 'hidden';
    const stili = [...D.head.querySelectorAll('link')].map((l) => l.sheet || new Promise((ok) => { l.onload = l.onerror = ok; }));
    Promise.race([Promise.all(stili), new Promise((ok) => { setTimeout(ok, 1500); })]).then(() => { casa.style.visibility = ''; });
    for (const t of EVENTI) D.addEventListener(t, rimanda);
    if (!aperte.size) { ovunque(); occhio = new MutationObserver(() => { for (const a of aperte.values()) vesti(a.D); }); occhio.observe(doc.documentElement, { attributes: true }); occhio.observe(doc.body, { attributes: true, attributeFilter: ['class'] }); }
    aperte.set(d, { f, D, sezione });
    f.addEventListener('pagehide', () => torna(d));
    return true;
  }
  function torna(d) {
    const a = aperte.get(d); if (!a) return;
    aperte.delete(d);
    doc.adoptNode(a.sezione);
    if (!aperte.size) { dovunqueNo(); occhio?.disconnect(); occhio = null; }
    if (!uscita) chiusa(d, a.sezione);
  }
  function chiudi(d) { const a = aperte.get(d); if (!a) return; torna(d); a.f.close(); }
  vista.addEventListener('pagehide', () => { uscita = true; for (const a of [...aperte.values()]) a.f.close(); });

  return {
    apri, chiudi, ha: (d) => aperte.has(d), nome: (d) => NOME + d,
    misure: () => [...aperte].map(([d, { f }]) => [d, { x: f.screenX, y: f.screenY, w: f.innerWidth, h: f.innerHeight }]),
    mostra: (d) => aperte.get(d)?.f.focus(),
    viva: () => [...aperte.values()].map((a) => a.f).find((f) => f.navigator.userActivation?.isActive),
  };
}
