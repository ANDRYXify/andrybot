// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import * as G from './grafica-modello.js';
import { adagia, conAltezza, disegna, esporta, impagina } from './grafica-disegno.js';
import { creaPitture } from './grafica-pittura.js';
import { ARNESI, creaStrumenti } from './grafica-strumenti.js';
import { MODELLI, daModello, inchiostro, marchio } from './grafica-modelli.js';
import { creaCasa } from './grafica-casa.js';
import { creaScontorno } from './grafica-persona.js';
import { creaMenu } from './studio-menu.js';

const S = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  modelli: S('<rect x="3" y="3" width="11" height="18" rx="1.5"/><path d="M17 6h4v12h-4"/>'), foto: S('<rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
  testo: S('<path d="M5 7V4h14v3M12 4v16M9 20h6"/>'), forme: S('<path d="M8 3l5 9H3z"/><circle cx="16.5" cy="16" r="4.8"/>'), fondo: S('<path d="M4 12 12 4l7 7-7.5 7.5a2 2 0 0 1-2.8 0L4 14z"/><path d="M4 13h14M20 15s1.8 2 1.8 3.4a1.8 1.8 0 0 1-3.6 0C18.2 17 20 15 20 15z"/>'),
  annulla: S('<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5.5 5.5 0 0 1 0 11h-3"/>'), rifai: S('<path d="m16 5 4 4-4 4"/><path d="M20 9H10a5.5 5.5 0 0 0 0 11h3"/>'), casa: S('<path d="m14 6-6 6 6 6"/>'),
  occhio: S('<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>'), chiuso: S('<path d="M4 9c2 2.5 4.7 4 8 4s6-1.5 8-4M12 13v4M6.5 12 5 15.5M17.5 12l1.5 3.5"/>'),
  fermo: S('<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), libero: S('<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'),
  sinistra: S('<path d="M4 3v18M8 7h12v4H8zM8 14h7v4H8z"/>'), centro: S('<path d="M12 3v18M5 7h14v4H5zM8 14h8v4H8z"/>'), destra: S('<path d="M20 3v18M4 7h12v4H4zM9 14h7v4H9z"/>'),
  alto: S('<path d="M3 4h18M7 8v12h4V8zM14 8v7h4V8z"/>'), mezzo: S('<path d="M3 12h18M7 5v14h4V5zM14 8v8h4V8z"/>'), basso: S('<path d="M3 20h18M7 4v12h4V4zM14 9v7h4V9z"/>'),
  sposta: S('<path d="m5 3 14 7.5-6.2 1.8L10 19z"/>'), scegli: S('<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M11 4h2M11 20h2M4 11v2M20 11v2"/>'), ritaglia: S('<path d="M6 2v16h16M2 6h16v16"/>'),
  pennello: S('<path d="M20.5 3.5c-3 1.2-7.4 5-9.6 8.3l2.3 2.3c3.3-2.2 7.1-6.6 8.3-9.6z"/><path d="M10.5 13c-2.6-.6-4.4.8-4.7 3-.2 1.7-1 2.7-2.8 3.2 3.6 1.7 8.6.8 8.9-3.4"/>'), gomma: S('<path d="m9 20-5.3-5.3a1.6 1.6 0 0 1 0-2.3L12.4 4a1.6 1.6 0 0 1 2.3 0l5.3 5.3a1.6 1.6 0 0 1 0 2.3L11.5 20zM8.3 8.2l7.5 7.5M9 20h12"/>'),
  secchio: S('<path d="m10.5 3.5 8 8-7 7a2 2 0 0 1-2.8 0l-5-5a2 2 0 0 1 0-2.8zM7 7 5 5M3.5 12.5h14.6M20.3 15.5s1.7 2 1.7 3.3a1.7 1.7 0 0 1-3.4 0c0-1.3 1.7-3.3 1.7-3.3z"/>'), sfumatura: S('<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 5v14M10 5v14M12.5 8v2M12.5 14v2M15.5 11v2M18 8v1M18 15v1"/>'), pipetta: S('<path d="m13 7 4 4M14.5 5.5l1.7-1.7a2.3 2.3 0 0 1 3.4 0l.6.6a2.3 2.3 0 0 1 0 3.4L18.5 9.500zM14.2 8.2 5 17.400V19h1.600l9.2-9.2"/>'),
  timbro: S('<path d="M9.5 14c.8-2-1.7-4-1.7-7a4.2 4.2 0 0 1 8.4 0c0 3-2.5 5-1.7 7H18a2 2 0 0 1 2 2v1.500H4V16a2 2 0 0 1 2-2zM5 21h14"/>'), cerotto: S('<rect x="1.8" y="8" width="20.4" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m8.8 9.2 6 6M9.2 14.800l5.6-5.6"/>'), ritocco: S('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.500v2.300M12 19.200v2.300M2.5 12h2.300M19.2 12h2.300M5.3 5.300l1.6 1.600M17.1 17.100l1.6 1.600M18.7 5.300l-1.6 1.600M6.9 17.100l-1.6 1.6"/>'), mano: S('<path d="M7 12V6.500a1.5 1.5 0 0 1 3 0V11V4.500a1.5 1.5 0 0 1 3 0V11V5.500a1.5 1.5 0 0 1 3 0V12V8.500a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.500a6 6 0 0 1-4.7-2.300L4 14.500a1.6 1.6 0 0 1 2.4-2z"/>'),
  tsinistra: S('<path d="M4 6h16M4 11h10M4 16h13"/>'), tcentro: S('<path d="M4 6h16M7 11h10M5.5 16h13"/>'), tdestra: S('<path d="M4 6h16M10 11h10M7 16h13"/>'),
};
const CARATTERI = ['Anton', 'Archivo Black', 'Archivo', 'Permanent Marker', 'Instrument Serif', 'Zen Kaku Gothic New'];
const PESI = { Archivo: 1, 'Zen Kaku Gothic New': 1 };
const DI_CASA = { ombra: { x: 10, y: 10, sfoca: 0, colore: '#15110f', forza: 1 }, bordo: { sp: 10, colore: '#15110f' }, fondo: { colore: '#15110f', aria: .3, angoli: 0 } };
const vicini = (a, b) => Math.abs(a - b) < .5;

export function creaTavolo({ L, esc, toast, chi, canale, scegli, chiedi, scarica, dona, mela = false }) {
  const login = chi(), casa = creaCasa(login), menu = creaMenu({ esc }), scontorna = creaScontorno();
  const radice = Object.assign(document.createElement('div'), { className: 'tv' }), foto = new Map(), arrivano = new Map();
  const NOMI = {
    forma: { rettangolo: L('Rettangolo', 'Rectangle', 'Rectángulo'), cerchio: L('Cerchio', 'Circle', 'Círculo'), triangolo: L('Triangolo', 'Triangle', 'Triángulo'), stella: L('Stella', 'Star', 'Estrella'), scoppio: L('Scoppio', 'Burst', 'Estallido'), fumetto: L('Fumetto', 'Speech bubble', 'Bocadillo'), freccia: L('Freccia', 'Arrow', 'Flecha'), linea: L('Linea', 'Line', 'Línea'), biglietto: L('Biglietto', 'Ticket', 'Entrada'), pennellata: L('Pennellata', 'Brush stroke', 'Pincelada') },
    formato: { post: L('Post Instagram', 'Instagram post', 'Post de Instagram'), quadrato: L('Post quadrato', 'Square post', 'Post cuadrado'), storia: L('Storia e Reel', 'Story and Reel', 'Historia y Reel'), miniatura: L('Miniatura YouTube', 'YouTube thumbnail', 'Miniatura de YouTube'), schermata: L('Schermata live', 'Stream screen', 'Pantalla del directo'), copertina: L('Copertina Twitch', 'Twitch banner', 'Portada de Twitch'), pannello: L('Pannello Twitch', 'Twitch panel', 'Panel de Twitch'), discord: L('Banner Discord', 'Discord banner', 'Banner de Discord'), x: L('Copertina X', 'X header', 'Portada de X'), emote: 'Emote' },
    trama: { no: L('Liscio', 'Plain', 'Liso'), puntini: L('Puntini', 'Dots', 'Puntos'), righe: L('Righe', 'Stripes', 'Rayas'), raggi: L('Raggi', 'Rays', 'Rayos') },
    fusione: { normale: L('Normale', 'Normal', 'Normal'), moltiplica: L('Scurisce', 'Multiply', 'Oscurece'), schiarisce: L('Schiarisce', 'Screen', 'Aclara'), sovrappone: L('Contrasta', 'Overlay', 'Contrasta'), luce: L('Luce morbida', 'Soft light', 'Luz suave') },
    ritaglio: { no: L('Intera', 'Full', 'Entera'), cerchio: L('Cerchio', 'Circle', 'Círculo'), angoli: L('Angoli tondi', 'Rounded', 'Redondeada'), strappo: L('Strappata', 'Torn', 'Rasgada') },
  };
  let st = null, opera = null, scelti = [], attrezzo = 'modelli', vista = { z: 1, x: 0, y: 0, adatta: true }, scrive = null, inquadra = null, guide = [], filo = 0, salva = 0, appunti = null, spazio = false, marca = null, aperta = 0, sopra = false;
  const q = (s) => radice.querySelector(s), doc = () => st?.ora(), uno = () => (scelti.length === 1 ? G.prendi(doc(), scelti[0]) : null);
  const mostra = (d) => ({ ...d, livelli: d.livelli.map(conAltezza) });

  const pitture = creaPitture(), impronte = new Map(), fonte = (i) => (pitture.ha(i) ? pitture.mostra(i) : foto.get(i));
  const immagine = (i) => { if (i === 'vivo') return arnesi.vivo(i); if (pitture.ha(i)) return pitture.mostra(i); if (foto.has(i)) return foto.get(i); if (!arrivano.has(i)) arrivano.set(i, porta(i)); return null; };
  async function porta(i) {
    let b = null;
    try { const f = i === 'faccia' ? marca?.volto : await casa.prendi(i); b = f && await createImageBitmap(f); } catch {}
    foto.set(i, b); arrivano.delete(i); if (st) ridisegna(); return b;
  }
  const conFoto = (d) => Promise.all([...new Set(d.livelli.flatMap((l) => (l.tipo === 'immagine' ? [l.scontorno || l.img] : [])))].map((i) => (foto.has(i) || pitture.ha(i) ? null : arrivano.get(i) || porta(i))));
  const conCaratteri = (d) => Promise.all([...new Set(d.livelli.filter((l) => l.tipo === 'testo').map((l) => `${l.corsivo ? 'italic ' : ''}${l.peso} 40px "${l.carattere}"`))].map((f) => document.fonts.load(f, 'Aàñ1').catch(() => {})));

  const spazza = () => { const vivi = new Set([...(st?.tutti() || []).flatMap((d) => d.livelli), ...(appunti || [])].flatMap((l) => [l.img, l.scontorno])); pitture.tieni(vivi); for (const k of impronte.keys()) if (!vivi.has(k)) impronte.delete(k); if (pitture.peso() > 384 * 1048576) { st.accorcia(Math.floor(st.tutti().length / 2)); if (st.tutti().length > 4) spazza(); testata(); } };
  async function perDisco(d) {
    for (const k of new Set(d.livelli.flatMap((l) => [l.img, l.scontorno]))) if (pitture.ha(k) && !impronte.has(k)) impronte.set(k, (await casa.disegno(await pitture.blob(k))).impronta);
    const di = (i) => impronte.get(i) || i; return { ...d, livelli: d.livelli.map((l) => (l.tipo === 'immagine' ? { ...l, img: di(l.img), scontorno: l.scontorno && di(l.scontorno) } : l)) };
  }
  const arnesi = creaStrumenti({ pitture, L, toast, doc, uno, fonte, immagine, ridisegna, metti, spazza, fai, seleziona, proprieta, tutto, adattaVista, finisciTesto, alFoglio: (ev) => alFoglio(ev), nomeDi: (l) => nomeDi(l), marca: () => marca, colori: () => colori(), vista: () => vista, porta: (x, y) => { vista = { ...vista, x, y, adatta: false }; ridisegna(); }, scena: () => q('.tv-scena'), formiche: () => q('.tv-formiche'), cerchio: () => q('.tv-cerchio'), sopraScena: () => sopra, segna: () => segnaArnese(), senzaInquadra: () => { inquadra = null; }, troppi: () => troppi() });
  const troppi = () => toast(L(`Il foglio tiene al massimo ${G.MISURE.livelli} livelli.`, `A canvas holds up to ${G.MISURE.livelli} layers.`, `El lienzo admite hasta ${G.MISURE.livelli} capas.`), 'errore');
  function segnaArnese() { const k = arnesi.ora(); for (const b of radice.querySelectorAll('[data-tv="arnese"]')) b.setAttribute('aria-pressed', String(b.dataset.id === k)); q('.tv-scena')?.setAttribute('data-arnese', k); }

  async function prepara() {
    if (marca) return marca;
    let volto = null; const c = canale();
    try { const r = await fetch(c.faccia); if (r.ok) volto = await r.blob(); } catch {}
    marca = { ...marchio({ ...c, faccia: !!volto }), volto, chi: { nome: c.nome, accento: c.accento, secondo: c.secondo, faccia: !!volto } };
    await Promise.all([porta('faccia'), ...CARATTERI.map((f) => document.fonts.load(`400 40px "${f}"`, 'Aàñ1').catch(() => {}))]);
    return marca;
  }
  const colori = () => [...new Set([marca.acc, marca.sec, marca.nero, marca.carta, '#ffffff'])];

  function miniatura(d, W, H) {
    const k = Math.min(W / d.w, H / d.h) * Math.min(2, devicePixelRatio || 1), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(d.w * k)); c.height = Math.max(1, Math.round(d.h * k)); c.style.width = c.width / Math.min(2, devicePixelRatio || 1) + 'px';
    disegna(c.getContext('2d'), mostra(d), { k, immagine }); return c;
  }

  async function mostraCasa() {
    await chiudiOpera(); const giro = ++aperta; await prepara();
    const tutte = await casa.tutte().catch(() => []); if (giro !== aperta) return;
    st = opera = null; radice.className = 'tv tv-in-casa';
    radice.innerHTML = `<div class="tv-casa">
      <section class="tv-comincia"><div class="tv-riga"><h2>${L('Comincia da un modello', 'Start from a template', 'Empieza con una plantilla')}</h2>
        <button type="button" class="btn mini" data-tv="vuota" aria-haspopup="menu">${L('Tela vuota', 'Blank canvas', 'Lienzo vacío')}</button><button type="button" class="btn secondario mini" data-tv="apri-file">${L('Apri un file', 'Open a file', 'Abrir un archivo')}</button></div>
        <div class="tv-modelli">${MODELLI.map((m) => `<button type="button" data-tv="modello" data-id="${m.id}"><span class="tv-foto"></span><strong>${esc(L(...m.nome))}</strong><small>${esc(NOMI.formato[m.formato])}</small></button>`).join('')}</div></section>
      <section class="tv-mie"${tutte.length ? '' : ' hidden'}><h2>${L('Le tue grafiche', 'Your graphics', 'Tus gráficas')}</h2><div class="tv-modelli">${tutte.map((o) => `<div class="tv-opera"><button type="button" data-tv="riapri" data-id="${esc(o.id)}"><span class="tv-foto"></span><strong>${esc(o.doc.nome || L('Senza nome', 'Untitled', 'Sin nombre'))}</strong><small>${o.doc.w} × ${o.doc.h}</small></button><button type="button" class="tv-altro" data-tv="opera-menu" data-id="${esc(o.id)}" aria-haspopup="menu" aria-label="${L('Altro', 'More', 'Más')}">⋯</button></div>`).join('')}</div></section>
      <p class="tv-dona">${L('È gratis, tutto. Se ti torna utile e ti va', 'It’s all free. If you find it useful and feel like it', 'Es todo gratis. Si te resulta útil y te apetece')} <button type="button" class="tv-link" data-tv="dona">${L('dona ora', 'donate now', 'dona ahora')}</button>.</p></div>`;
    for (const b of radice.querySelectorAll('[data-tv="modello"]')) b.querySelector('.tv-foto').append(miniatura(daModello(b.dataset.id, marca.chi, L), 210, 170));
    for (const o of tutte) if (o.mini) { const f = radice.querySelector(`[data-tv="riapri"][data-id="${CSS.escape(o.id)}"] .tv-foto`), i = new Image(), u = URL.createObjectURL(o.mini); i.alt = ''; i.onload = i.onerror = () => URL.revokeObjectURL(u); i.src = u; f.append(i); }
  }

  async function congela(d) {
    if (!marca.volto || !d.livelli.some((l) => l.img === 'faccia')) return d;
    const { impronta } = await casa.metti(marca.volto); foto.set(impronta, foto.get('faccia'));
    return { ...d, livelli: d.livelli.map((l) => (l.img === 'faccia' ? { ...l, img: impronta } : l)) };
  }
  async function apri(o) {
    aperta++; await prepara(); await Promise.all([conCaratteri(o.doc), conFoto(o.doc)]);
    opera = { id: o.id }; st = G.creaStoria(mostra(o.doc)); scelti = []; scrive = inquadra = null; vista.adatta = true; arnesi.dimentica(); spazza();
    monta(); adattaVista(); tutto();
  }
  const nuova = async (d) => { const o = { id: G.nuovoId(), doc: await congela(d) }; await apri(o); salvaPresto(); };

  function monta() {
    radice.className = 'tv tv-aperto';
    const strumenti = [['modelli', L('Modelli', 'Templates', 'Plantillas')], ['foto', L('Foto', 'Photos', 'Fotos')], ['testo', L('Testo', 'Text', 'Texto')], ['forme', L('Forme', 'Shapes', 'Formas')], ['fondo', L('Sfondo', 'Background', 'Fondo')]];
    radice.innerHTML = `<header class="tv-testa">
        <button type="button" class="tv-tasto" data-tv="casa">${ICO.casa}<span>${L('Le grafiche', 'Graphics', 'Gráficas')}</span></button>
        <input type="text" class="tv-nome" maxlength="80" aria-label="${L('Nome della grafica', 'Graphic name', 'Nombre de la gráfica')}">
        <button type="button" class="tv-tasto" data-tv="formato" aria-haspopup="menu"></button>
        <span class="tv-vuoto"></span>
        <button type="button" class="tv-tasto" data-tv="annulla" title="${mela ? '⌘Z' : 'Ctrl+Z'}" aria-label="${L('Annulla', 'Undo', 'Deshacer')}">${ICO.annulla}</button><button type="button" class="tv-tasto" data-tv="rifai" title="${mela ? '⇧⌘Z' : 'Ctrl+Y'}" aria-label="${L('Rifai', 'Redo', 'Rehacer')}">${ICO.rifai}</button>
        <button type="button" class="tv-tasto tv-zoom" data-tv="zoom" aria-haspopup="menu"></button>
        <button type="button" class="btn mini" data-tv="esporta" aria-haspopup="menu">${L('Scarica', 'Download', 'Descargar')}</button></header>
      <div class="tv-corpo"><nav class="tv-attrezzi" aria-label="${L('Strumenti', 'Tools', 'Herramientas')}">${strumenti.map(([k, n]) => `<button type="button" data-tv="attrezzo" data-id="${k}" aria-pressed="false">${ICO[k]}<span>${n}</span></button>`).join('')}<div class="tv-arnesi" role="group" aria-label="${L('Disegno e ritocco', 'Drawing and retouching', 'Dibujo y retoque')}">${Object.entries(ARNESI).map(([k, t]) => `<button type="button" data-tv="arnese" data-id="${k}" aria-pressed="${k === arnesi.ora()}" title="${arnesi.titoli[k]} (${t.toUpperCase()})" aria-label="${arnesi.titoli[k]}">${ICO[k]}</button>`).join('')}</div></nav>
      <aside class="tv-cassetto"></aside>
      <div class="tv-scena" tabindex="0" role="application" aria-label="${L('Il foglio', 'The canvas', 'El lienzo')}"><div class="tv-foglio"><canvas></canvas></div><canvas class="tv-formiche"></canvas><div class="tv-sopra"></div><i class="tv-cerchio" hidden></i></div>
      <aside class="tv-lato"><div class="tv-prop"></div><section class="tv-livelli" aria-label="${L('Livelli', 'Layers', 'Capas')}"><h3>${L('Livelli', 'Layers', 'Capas')}</h3><ol></ol></section></aside></div>`;
    q('.tv-nome').value = doc().nome; guarda.observe(q('.tv-scena')); cassetto();
  }

  const box = () => q('.tv-scena').getBoundingClientRect();
  function adattaVista() {
    const s = q('.tv-scena'); if (!s?.clientWidth) return;
    const d = doc(); vista.z = Math.min((s.clientWidth - 72) / d.w, (s.clientHeight - 72) / d.h, 3); vista.x = (s.clientWidth - d.w * vista.z) / 2; vista.y = (s.clientHeight - d.h * vista.z) / 2; vista.adatta = true;
  }
  const guarda = new ResizeObserver(() => { if (!st || !q('.tv-scena')) return; if (vista.adatta) adattaVista(); ridisegna(); });
  function zoom(z, cx, cy) {
    const s = q('.tv-scena'); cx ??= s.clientWidth / 2; cy ??= s.clientHeight / 2; z = Math.min(16, Math.max(.05, z));
    vista = { z, x: cx - (cx - vista.x) * z / vista.z, y: cy - (cy - vista.y) * z / vista.z, adatta: false }; ridisegna();
  }
  const alFoglio = (ev) => { const b = box(); return [(ev.clientX - b.left - vista.x) / vista.z, (ev.clientY - b.top - vista.y) / vista.z]; };

  function ridisegna() { filo ||= requestAnimationFrame(() => { filo = 0; if (st && q('.tv-foglio')) dipingi(); }); }
  function dipingi() {
    const d = doc(), f = q('.tv-foglio'), c = f.firstChild, k = Math.min(vista.z * (devicePixelRatio || 1), 4096 / Math.max(d.w, d.h)), W = Math.max(1, Math.round(d.w * k)), H = Math.max(1, Math.round(d.h * k));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } else c.getContext('2d').clearRect(0, 0, W, H);
    f.style.cssText = `width:${d.w * vista.z}px;height:${d.h * vista.z}px;transform:translate(${vista.x}px,${vista.y}px)`; f.classList.toggle('vuoto', !d.fondo);
    disegna(c.getContext('2d'), arnesi.veste(d), { k, immagine, senza: scrive });
    q('[data-tv="zoom"]').textContent = Math.round(vista.z * 100) + '%'; cornice(); arnesi.sveglia(); arnesi.cerchio();
  }
  function cornice() {
    const s = q('.tv-sopra'), d = doc(), z = vista.z, scelte = d.livelli.filter((l) => scelti.includes(l.id)), l = scelte.length === 1 ? scelte[0] : null, riga = guide.map(([a, v]) => `<i class="tv-guida ${a}" style="${a === 'x' ? 'left' : 'top'}:${(a === 'x' ? vista.x : vista.y) + v * z}px"></i>`).join('');
    const quadro = (b, giro, dentro = '', classe = '') => `<div class="tv-scelta ${classe}" style="left:${vista.x + b.x * z}px;top:${vista.y + b.y * z}px;width:${b.w * z}px;height:${b.h * z}px;transform:rotate(${giro}deg)">${dentro}</div>`;
    const punta = (hx, hy) => `<b data-punta="${hx},${hy}" style="left:${(hx + 1) * 50}%;top:${(hy + 1) * 50}%;cursor:${['ew', 'nwse', 'ns', 'nesw'][Math.round(((Math.atan2(hy, hx) * 180 / Math.PI + (l?.giro || 0) + 360) % 180) / 45) % 4]}-resize"></b>`;
    const CANTI = [[-1, -1], [1, -1], [1, 1], [-1, 1]], LATI = l?.tipo === 'testo' || l?.forma === 'linea' ? [[-1, 0], [1, 0]] : [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let h = riga;
    if (arnesi.ora() !== 'sposta') h += (l && arnesi.ora() !== 'ritaglia' ? quadro({ x: l.x - l.w / 2, y: l.y - l.h / 2, w: l.w, h: l.h }, l.giro, '', 'tenue') : '') + arnesi.sopra();
    else if (l && scrive) h += quadro({ x: l.x - l.w / 2, y: l.y - l.h / 2, w: l.w, h: l.h }, l.giro);
    else if (l) h += quadro({ x: l.x - l.w / 2, y: l.y - l.h / 2, w: l.w, h: l.h }, l.giro, l.fermo ? '' : inquadra ? '' : (l.forma === 'linea' ? LATI : [...CANTI, ...LATI]).map(([a, b]) => punta(a, b)).join('') + '<b class="tv-giro" data-punta="giro"></b>', (l.fermo ? 'fermo' : '') + (inquadra ? ' inquadra' : ''));
    else if (scelte.length > 1) h += scelte.map((x) => quadro({ x: x.x - x.w / 2, y: x.y - x.h / 2, w: x.w, h: x.h }, x.giro, '', 'uno')).join('') + quadro(G.scatola(scelte), 0, CANTI.map(([a, b]) => punta(a, b)).join(''));
    const t = s.querySelector('textarea'); for (const e of [...s.children]) if (e !== t) e.remove(); s.insertAdjacentHTML('beforeend', h); if (t) piega(t);
  }

  function fai(d, gesto = null) { if (!st || d === doc()) return; st.metti(d, gesto); ridisegna(); testata(); livelli(); salvaPresto(); }
  const cambia = (fa, gesto) => fai({ ...doc(), livelli: G.cambia(doc(), scelti, fa).livelli.map((l) => (scelti.includes(l.id) ? conAltezza(l) : l)) }, gesto);
  function seleziona(ids) { scelti = ids.filter((i) => G.prendi(doc(), i)); if (inquadra && scelti[0] !== inquadra) inquadra = null; proprieta(); livelli(); ridisegna(); }
  function tutto() { testata(); proprieta(); livelli(); ridisegna(); }
  const voltaStoria = (cosa) => { finisciTesto(); st[cosa](); scelti = scelti.filter((i) => G.prendi(doc(), i)); q('.tv-nome').value = doc().nome; if (vista.adatta) adattaVista(); tutto(); salvaPresto(); };
  function testata() {
    const d = doc(), p = st.puo(), f = Object.entries(G.FORMATI).find(([, [w, h]]) => w === d.w && h === d.h);
    q('[data-tv="annulla"]').disabled = !p.annulla; q('[data-tv="rifai"]').disabled = !p.rifai;
    q('[data-tv="formato"]').innerHTML = `<span>${esc(f ? NOMI.formato[f[0]] : L('Su misura', 'Custom', 'A medida'))}</span><small>${d.w} × ${d.h}</small>`;
  }
  function salvaPresto() { clearTimeout(salva); salva = setTimeout(salvaOra, 700); }
  async function salvaOra() {
    clearTimeout(salva); salva = 0; if (!st || !opera) return; const id = opera.id;
    const ora = doc(), foglietto = miniatura(ora, 420, 340);
    try { const d = await perDisco(ora), mini = await new Promise((ok) => foglietto.toBlob(ok, 'image/webp', .85)); await casa.salva({ id, doc: d, mini }); } catch { toast(L('Non riesco a salvare: lo spazio su questo computer è finito.', 'Can’t save: this computer is out of space.', 'No puedo guardar: no queda espacio en este ordenador.'), 'errore'); }
  }
  async function chiudiOpera() { finisciTesto(); arnesi.lascia(); if (st && opera) { await salvaOra(); await casa.pulisci().catch(() => {}); } guarda.disconnect(); }

  const nomeDi = (l) => l.nome || (l.tipo === 'testo' ? l.testo.replace(/\s+/g, ' ').slice(0, 40) || L('Testo', 'Text', 'Texto') : l.tipo === 'forma' ? NOMI.forma[l.forma] : l.disegno ? L('Disegno', 'Drawing', 'Dibujo') : L('Foto', 'Photo', 'Foto'));
  function livelli() {
    const o = q('.tv-livelli ol'); if (!o) return;
    const html = [...doc().livelli].reverse().map((l) => `<li data-id="${l.id}" class="${scelti.includes(l.id) ? 'on' : ''}${l.visto ? '' : ' via'}"><button type="button" class="tv-liv" data-tv="livello" data-id="${l.id}" aria-pressed="${scelti.includes(l.id)}">${ICO[l.tipo === 'testo' ? 'testo' : l.tipo === 'forma' ? 'forme' : l.disegno ? 'pennello' : 'foto']}<span>${esc(nomeDi(l))}</span></button><button type="button" class="tv-ic${l.fermo ? ' si' : ''}" data-tv="fermo" data-id="${l.id}" aria-pressed="${l.fermo}" aria-label="${L('Blocca', 'Lock', 'Bloquear')}">${l.fermo ? ICO.fermo : ICO.libero}</button><button type="button" class="tv-ic${l.visto ? '' : ' si'}" data-tv="visto" data-id="${l.id}" aria-pressed="${!l.visto}" aria-label="${L('Nascondi', 'Hide', 'Ocultar')}">${l.visto ? ICO.occhio : ICO.chiuso}</button></li>`).join('');
    if (o.dataset.ora !== html) { const f = o.contains(document.activeElement) && document.activeElement.dataset; o.innerHTML = o.dataset.ora = html; if (f) o.querySelector(`[data-tv="${f.tv}"][data-id="${f.id}"]`)?.focus(); }
  }

  const leggi = (o, via) => via.split('.').reduce((x, k) => x?.[k], o);
  const scrivi = (o, via, v) => { const [a, ...r] = via.split('.'); return { ...o, [a]: r.length ? scrivi(o[a] || {}, r.join('.'), v) : v }; };
  const colore = (n, via, v) => `<div class="tv-campo tv-colore"><span>${n}</span><input type="color" data-via="${via}" value="${v}" aria-label="${n}"><span class="tv-tinte">${colori().map((c) => `<button type="button" data-tinta="${via}" data-v="${c}" style="--c:${c}" aria-label="${c}"${c === v ? ' class="on"' : ''}></button>`).join('')}</span></div>`;
  const scorri = (n, via, v, a, b, passo = 1, k = 1, u = '') => `<label class="tv-campo"><span>${n}</span><input type="range" data-via="${via}" data-k="${k}" data-u="${u}" min="${a}" max="${b}" step="${passo}" value="${Math.round(v * k * 100) / 100}"><output>${Math.round(v * k)}${u}</output></label>`;
  const scelta = (n, via, v, voci) => `<label class="tv-campo"><span>${n}</span><select data-via="${via}">${Object.entries(voci).map(([k, t]) => `<option value="${esc(k)}"${k === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const numero = (n, via, v) => `<label class="tv-num"><span>${n}</span><input type="number" data-via="${via}" value="${Math.round(v)}"></label>`;
  const acceso = (n, via, o, dentro = '') => `<div class="tv-pezzo"><label class="tv-spunta"><input type="checkbox" data-acc="${via}"${o ? ' checked' : ''}><span>${n}</span></label>${o ? dentro : ''}</div>`;
  const tasti = (voci) => `<div class="tv-tasti">${voci.map(([tv, v, ic, n, si]) => `<button type="button" data-tv="${tv}" data-v="${v}" title="${n}" aria-label="${n}"${si === undefined ? '' : ` aria-pressed="${!!si}"`}>${ic}</button>`).join('')}</div>`;
  const pezzo = (t, h) => `<div class="tv-pezzo">${t ? `<h3>${t}</h3>` : ''}${h}</div>`;
  const riempimento = (r, base) => colore(L('Colore', 'Color', 'Color'), base + '.a', r.a) + (r.b || r.trama !== 'no' ? colore(L('Secondo colore', 'Second color', 'Segundo color'), base + '.b', r.b || r.a) : `<button type="button" class="tv-link" data-tv="sfuma" data-v="${base}">${L('Aggiungi un secondo colore', 'Add a second color', 'Añadir un segundo color')}</button>`)
    + scelta(L('Trama', 'Pattern', 'Trama'), base + '.trama', r.trama, NOMI.trama) + (r.b || r.trama !== 'no' ? scorri(L('Verso', 'Angle', 'Ángulo'), base + '.verso', r.verso, 0, 360, 5, 1, '°') : '') + (r.trama !== 'no' ? scorri(L('Passo', 'Size', 'Tamaño'), base + '.passo', r.passo, 6, 160) : '');
  const ombraBordo = (l) => acceso(L('Contorno', 'Outline', 'Contorno'), 'bordo', l.bordo, l.bordo && colore(L('Colore', 'Color', 'Color'), 'bordo.colore', l.bordo.colore) + scorri(L('Spessore', 'Thickness', 'Grosor'), 'bordo.sp', l.bordo.sp, 1, 60))
    + acceso(L('Ombra', 'Shadow', 'Sombra'), 'ombra', l.ombra, l.ombra && colore(L('Colore', 'Color', 'Color'), 'ombra.colore', l.ombra.colore) + scorri(L('Di lato', 'Sideways', 'De lado'), 'ombra.x', l.ombra.x, -80, 80) + scorri(L('In giù', 'Down', 'Abajo'), 'ombra.y', l.ombra.y, -80, 80) + scorri(L('Sfocata', 'Blur', 'Difusa'), 'ombra.sfoca', l.ombra.sfoca, 0, 100) + scorri(L('Forza', 'Strength', 'Fuerza'), 'ombra.forza', l.ombra.forza, 0, 100, 1, 100, '%'));
  const posa = () => pezzo('', tasti([['allinea', 'sinistra', ICO.sinistra, L('A sinistra', 'Left', 'A la izquierda')], ['allinea', 'centro', ICO.centro, L('Al centro', 'Center', 'Al centro')], ['allinea', 'destra', ICO.destra, L('A destra', 'Right', 'A la derecha')], ['allinea', 'alto', ICO.alto, L('In alto', 'Top', 'Arriba')], ['allinea', 'mezzo', ICO.mezzo, L('A metà altezza', 'Middle', 'A media altura')], ['allinea', 'basso', ICO.basso, L('In basso', 'Bottom', 'Abajo')]]));

  function proprieta() {
    const p = q('.tv-prop'); if (!p) return;
    const l = uno(), d = doc(); let h = '';
    const suo = arnesi.pannello(); if (suo) { const su = p.scrollTop; p.innerHTML = suo; arnesi.campioni(p); p.scrollTop = su; return; }
    if (scelti.length > 1) h = `<h2>${L(`${scelti.length} livelli`, `${scelti.length} layers`, `${scelti.length} capas`)}</h2>` + posa() + pezzo('', `<div class="tv-fila"><button type="button" class="btn secondario mini" data-tv="gruppo">${G.prendi(d, scelti[0])?.gruppo ? L('Separa', 'Ungroup', 'Separar') : L('Unisci', 'Group', 'Agrupar')}</button>${scelti.length > 2 ? `<button type="button" class="btn secondario mini" data-tv="distribuisci" data-v="x">${L('Spazi uguali in largo', 'Even spacing across', 'Espacios iguales a lo ancho')}</button><button type="button" class="btn secondario mini" data-tv="distribuisci" data-v="y">${L('Spazi uguali in alto', 'Even spacing down', 'Espacios iguales a lo alto')}</button>` : ''}</div>`);
    else if (!l) h = `<h2>${L('Il foglio', 'The canvas', 'El lienzo')}</h2>` + pezzo('', `<div class="tv-due">${numero(L('Largo', 'Width', 'Ancho'), 'foglio.w', d.w)}${numero(L('Alto', 'Height', 'Alto'), 'foglio.h', d.h)}</div>`) + pezzo(L('Sfondo', 'Background', 'Fondo'), `<label class="tv-spunta"><input type="checkbox" data-acc="fondo-foglio"${d.fondo ? ' checked' : ''}><span>${L('Colorato', 'Filled', 'Con color')}</span></label>${d.fondo ? riempimento(d.fondo, 'foglio.fondo') : `<p class="tv-nota">${L('Trasparente: esce così anche nel PNG.', 'Transparent, in the PNG too.', 'Transparente, también en el PNG.')}</p>`}`);
    else {
      if (l.tipo === 'testo') h = `<h2>${L('Testo', 'Text', 'Texto')}</h2>` + pezzo('', scelta(L('Carattere', 'Font', 'Fuente'), 'carattere', l.carattere, Object.fromEntries([...new Set([...CARATTERI, l.carattere])].map((c) => [c, c]))) + (PESI[l.carattere] ? scelta(L('Peso', 'Weight', 'Grosor'), 'peso', l.peso, { 400: L('Normale', 'Regular', 'Normal'), 700: L('Grassetto', 'Bold', 'Negrita'), 900: L('Nero', 'Black', 'Negra') }) : '') + scorri(L('Grandezza', 'Size', 'Tamaño'), 'corpo', l.corpo, 10, 500) + colore(L('Colore', 'Color', 'Color'), 'colore', l.colore)
        + tasti([['testo-lato', 'sinistra', ICO.tsinistra, L('Testo a sinistra', 'Align left', 'Texto a la izquierda'), l.allinea === 'sinistra'], ['testo-lato', 'centro', ICO.tcentro, L('Testo al centro', 'Align center', 'Texto al centro'), l.allinea === 'centro'], ['testo-lato', 'destra', ICO.tdestra, L('Testo a destra', 'Align right', 'Texto a la derecha'), l.allinea === 'destra'], ['testo-si', 'maiuscolo', '<b>AA</b>', L('Tutto maiuscolo', 'All caps', 'Todo en mayúsculas'), l.maiuscolo], ['testo-si', 'corsivo', '<i>I</i>', L('Corsivo', 'Italic', 'Cursiva'), l.corsivo]])
        + scorri(L('Fra le righe', 'Line height', 'Entre líneas'), 'interlinea', l.interlinea, 70, 200, 1, 100, '%') + scorri(L('Fra le lettere', 'Letter spacing', 'Entre letras'), 'spazio', l.spazio, -10, 40, 1, 100, '%')) + acceso(L('Etichetta dietro', 'Label behind', 'Etiqueta detrás'), 'fondo', l.fondo, l.fondo && colore(L('Colore', 'Color', 'Color'), 'fondo.colore', l.fondo.colore) + scorri(L('Aria', 'Padding', 'Aire'), 'fondo.aria', l.fondo.aria, 0, 100, 1, 100, '%') + scorri(L('Angoli', 'Corners', 'Esquinas'), 'fondo.angoli', l.fondo.angoli, 0, 100, 1, 100, '%'));
      else if (l.tipo === 'forma') h = `<h2>${esc(NOMI.forma[l.forma])}</h2>` + pezzo('', scelta(L('Forma', 'Shape', 'Forma'), 'forma', l.forma, NOMI.forma) + (l.riempi ? riempimento(l.riempi, 'riempi') : '') + (['rettangolo', 'fumetto'].includes(l.forma) ? scorri(L('Angoli', 'Corners', 'Esquinas'), 'angoli', l.angoli, 0, 100, 1, 100, '%') : '') + (['stella', 'scoppio'].includes(l.forma) ? scorri(L('Punte', 'Points', 'Puntas'), 'punte', l.punte, 3, 30) : ''));
      else h = `<h2>${l.disegno ? L('Disegno', 'Drawing', 'Dibujo') : L('Foto', 'Photo', 'Foto')}</h2>` + pezzo('', `<div class="tv-fila">${l.scontorno && !l.dipinto ? '' : `<button type="button" class="btn mini" data-tv="scontorna"${opera.lavora ? ' disabled' : ''}>${opera.lavora ? L('Sto ritagliando…', 'Cutting out…', 'Recortando…') : L('Togli lo sfondo', 'Remove background', 'Quitar el fondo')}</button>`}${l.scontorno ? `<button type="button" class="btn ${l.dipinto ? 'secondario ' : ''}mini" data-tv="originale">${l.dipinto ? L('Torna alla foto intera', 'Back to the original', 'Volver a la foto original') : L('Rimetti lo sfondo', 'Restore background', 'Restaurar el fondo')}</button>` : ''}<button type="button" class="btn secondario mini" data-tv="inquadra" aria-pressed="${!!inquadra}">${inquadra ? L('Fatto', 'Done', 'Listo') : L('Inquadra', 'Reframe', 'Encuadrar')}</button><button type="button" class="btn secondario mini" data-tv="cambia-foto">${L('Cambia', 'Replace', 'Cambiar')}</button><button type="button" class="btn secondario mini" data-tv="testo-si" data-v="specchio" aria-pressed="${l.specchio}">${L('Specchia', 'Flip', 'Reflejar')}</button></div>`
        + scelta(L('Taglio', 'Crop', 'Recorte'), 'ritaglio', l.ritaglio, NOMI.ritaglio) + (l.ritaglio === 'angoli' ? scorri(L('Angoli', 'Corners', 'Esquinas'), 'angoli', l.angoli, 0, 100, 1, 100, '%') : '')) + pezzo(L('Ritocchi', 'Adjust', 'Retoques'), [['luce', L('Luce', 'Light', 'Luz')], ['contrasto', L('Contrasto', 'Contrast', 'Contraste')], ['colore', L('Colore', 'Color', 'Color')], ['calore', L('Calore', 'Warmth', 'Calidez')], ['sfoca', L('Sfoca', 'Blur', 'Desenfoque')]].map(([k, n]) => scorri(n, 'ritocchi.' + k, l.ritocchi[k], ...G.RITOCCHI[k])).join(''));
      h += ombraBordo(l) + posa() + pezzo('', `<div class="tv-due">${numero('X', 'x', l.x - l.w / 2)}${numero('Y', 'y', l.y - l.h / 2)}${numero(L('Largo', 'Width', 'Ancho'), 'w', l.w)}${l.tipo === 'testo' ? '' : numero(L('Alto', 'Height', 'Alto'), 'h', l.h)}${numero(L('Giro', 'Rotation', 'Giro'), 'giro', l.giro > 180 ? l.giro - 360 : l.giro)}</div>` + scorri(L('Opacità', 'Opacity', 'Opacidad'), 'opaco', l.opaco, 0, 100, 1, 100, '%') + scelta(L('Fusione', 'Blend', 'Fusión'), 'fusione', l.fusione, NOMI.fusione));
    }
    const su = p.scrollTop; p.innerHTML = h; p.scrollTop = su;
  }
  function cifre() {
    const l = uno(); if (!l || !q('.tv-prop')) return;
    for (const [via, v] of [['x', l.x - l.w / 2], ['y', l.y - l.h / 2], ['w', l.w], ['h', l.h], ['giro', l.giro > 180 ? l.giro - 360 : l.giro], ['corpo', l.corpo]]) { const e = q(`.tv-prop [data-via="${via}"]`); if (!e || e === document.activeElement) continue; e.value = Math.round(v); const o = e.nextElementSibling; if (o?.tagName === 'OUTPUT') o.textContent = Math.round(v); }
  }

  function cassetto() {
    const c = q('.tv-cassetto'); if (!c) return;
    for (const b of radice.querySelectorAll('[data-tv="attrezzo"]')) b.setAttribute('aria-pressed', String(b.dataset.id === attrezzo));
    c.hidden = !attrezzo; if (!attrezzo) return;
    if (attrezzo === 'modelli') { c.innerHTML = `<h2>${L('Modelli', 'Templates', 'Plantillas')}</h2><p class="tv-nota">${L('Prende il posto di quello che c’è. Con Annulla torna tutto.', 'Replaces what’s there. Undo brings it all back.', 'Ocupa el lugar de lo que hay. Con Deshacer vuelve todo.')}</p><div class="tv-griglia">${MODELLI.map((m) => `<button type="button" data-tv="metti-modello" data-id="${m.id}" aria-label="${esc(L(...m.nome))}"></button>`).join('')}</div>`; for (const b of c.querySelectorAll('[data-id]')) b.append(miniatura(daModello(b.dataset.id, marca.chi, L), 104, 130)); }
    if (attrezzo === 'foto') { c.innerHTML = `<h2>${L('Foto', 'Photos', 'Fotos')}</h2><button type="button" class="btn mini" data-tv="carica">${L('Aggiungi dal computer', 'Add from computer', 'Añadir del ordenador')}</button><p class="tv-nota">${L('Puoi anche trascinarle sul foglio o incollarle. Restano su questo computer.', 'You can also drag or paste them onto the canvas. They stay on this computer.', 'También puedes arrastrarlas al lienzo o pegarlas. Se quedan en este ordenador.')}</p><div class="tv-griglia tv-scatti"></div>`; riempiFoto(c.querySelector('.tv-scatti')); }
    if (attrezzo === 'testo') c.innerHTML = `<h2>${L('Testo', 'Text', 'Texto')}</h2><div class="tv-stili">${Object.entries(STILI()).map(([k, s]) => `<button type="button" data-tv="metti-testo" data-id="${k}" style="font-family:'${s.carattere}';font-weight:${s.peso || 400};${s.maiuscolo ? 'text-transform:uppercase;' : ''}${s.fondo ? `background:${s.fondo.colore};color:${s.colore};` : ''}${s.bordo ? `color:${s.colore};-webkit-text-stroke:5px ${s.bordo.colore};paint-order:stroke fill;` : ''}">${esc(s.testo)}</button>`).join('')}</div>`;
    if (attrezzo === 'forme') { c.innerHTML = `<h2>${L('Forme', 'Shapes', 'Formas')}</h2><div class="tv-griglia tv-forme">${G.FORME.map((f) => `<button type="button" data-tv="metti-forma" data-id="${f}" aria-label="${esc(NOMI.forma[f])}" title="${esc(NOMI.forma[f])}"></button>`).join('')}</div>`; for (const b of c.querySelectorAll('[data-id]')) b.append(miniatura(G.normalizza({ w: 200, h: 200, fondo: null, livelli: [{ ...formaNuova(b.dataset.id, 200, 200), x: 100, y: 100 }] }), 84, 84)); }
    if (attrezzo === 'fondo') { const f = [{ a: marca.acc }, { a: marca.buio }, { a: marca.carta }, { a: marca.acc, b: marca.buio }, { a: marca.acc, b: marca.buio, trama: 'puntini', passo: 30 }, { a: marca.sec, b: '#ffffff', trama: 'raggi', passo: 40 }, { a: marca.acc, b: marca.buio, trama: 'raggi', passo: 40 }, { a: marca.carta, b: marca.acc, trama: 'puntini', passo: 26 }, { a: marca.nero, b: marca.acc, trama: 'righe', passo: 46 }]; c.innerHTML = `<h2>${L('Sfondo', 'Background', 'Fondo')}</h2><div class="tv-griglia">${f.map((x, i) => `<button type="button" data-tv="metti-fondo" data-id="${i}" aria-label="${L('Sfondo', 'Background', 'Fondo')} ${i + 1}"></button>`).join('')}</div><button type="button" class="btn secondario mini" data-tv="fondo-via">${L('Nessuno sfondo', 'No background', 'Sin fondo')}</button><p class="tv-nota">${L('Colori e trame si cambiano a destra, senza niente di scelto.', 'Change colors and patterns on the right, with nothing selected.', 'Los colores y las tramas se cambian a la derecha, sin nada elegido.')}</p>`; c.querySelectorAll('[data-tv="metti-fondo"]').forEach((b, i) => { b._fondo = f[i]; b.append(miniatura(G.normalizza({ w: 540, h: 540, fondo: { ...f[i], passo: (f[i].passo || 24) }, livelli: [] }), 84, 84)); }); }
  }
  async function riempiFoto(dove) {
    const usati = await casa.foto().catch(() => []), mie = usati.sort((a, b) => b.quando - a.quando).slice(0, 60);
    if (marca.volto && !mie.some((v) => foto.get(v.impronta) === foto.get('faccia'))) mie.unshift({ impronta: 'faccia' });
    for (const v of mie) { const b = foto.get(v.impronta) || await porta(v.impronta); if (!b || !dove.isConnected) continue; const t = Object.assign(document.createElement('button'), { type: 'button' }); t.dataset.tv = 'metti-foto'; t.dataset.id = v.impronta; t.setAttribute('aria-label', v.nome || L('La tua foto del canale', 'Your channel picture', 'Tu foto del canal')); const c = document.createElement('canvas'), k = Math.max(168 / b.width, 168 / b.height); c.width = c.height = 168; c.getContext('2d').drawImage(b, (168 - b.width * k) / 2, (168 - b.height * k) / 2, b.width * k, b.height * k); t.append(c); dove.append(t); }
  }
  const STILI = () => ({
    titolo: { testo: L('Titolo', 'Title', 'Título'), carattere: 'Anton', corpo: .17, maiuscolo: true, colore: inchiostro(doc()?.fondo?.a || '#ffffff') },
    pieno: { testo: L('In evidenza', 'Highlight', 'Destacado'), carattere: 'Archivo Black', corpo: .08, colore: inchiostro(marca.sec), fondo: { colore: marca.sec, aria: .3, angoli: 0 } },
    fumetto: { testo: L('Boom!', 'Boom!', '¡Bum!'), carattere: 'Anton', corpo: .2, maiuscolo: true, colore: '#ffffff', bordo: { sp: .016, colore: marca.nero } },
    mano: { testo: L('scritto a mano', 'handwritten', 'a mano'), carattere: 'Permanent Marker', corpo: .075, colore: inchiostro(doc()?.fondo?.a || '#ffffff'), interlinea: 1.2 },
    serio: { testo: L('Con le grazie', 'With serifs', 'Con remates'), carattere: 'Instrument Serif', corpo: .12, colore: inchiostro(doc()?.fondo?.a || '#ffffff') },
    riga: { testo: L('Una riga di testo normale', 'A line of plain text', 'Una línea de texto normal'), carattere: 'Archivo', peso: 700, corpo: .045, colore: inchiostro(doc()?.fondo?.a || '#ffffff'), interlinea: 1.3 },
  });
  const formaNuova = (f, w, h) => { const m = Math.min(w, h), [a, b] = { linea: [.7, .02], freccia: [.6, .3], fumetto: [.7, .5], biglietto: [.7, .3], pennellata: [.8, .26] }[f] || [.62, .62]; return { tipo: 'forma', forma: f, x: w / 2, y: h / 2, w: m * a, h: m * b, riempi: { a: f === 'fumetto' ? '#ffffff' : ['scoppio', 'biglietto', 'stella'].includes(f) ? marca.sec : marca.acc }, angoli: f === 'fumetto' ? .8 : 0, punte: f === 'scoppio' ? 13 : 5, bordo: ['fumetto', 'scoppio', 'biglietto'].includes(f) ? { sp: m * .012, colore: marca.nero } : null }; };
  function metti(l) { const d = G.aggiungi(doc(), l); if (d === doc()) return toast(L(`Il foglio tiene al massimo ${G.MISURE.livelli} livelli.`, `A canvas holds up to ${G.MISURE.livelli} layers.`, `El lienzo admite hasta ${G.MISURE.livelli} capas.`), 'errore'); const n = d.livelli.at(-1); fai({ ...d, livelli: d.livelli.map((x) => (x === n ? conAltezza(x) : x)) }); seleziona([n.id]); q('.tv-scena').focus(); return n.id; }
  function mettiTesto(k) { const { corpo, bordo, ...s } = STILI()[k], d = doc(), m = Math.min(d.w, d.h); const l = G.normalizzaLivello({ interlinea: 1.08, peso: 400, ...s, tipo: 'testo', allinea: 'centro', x: d.w / 2, y: d.h / 2, w: d.w * .8, corpo: corpo * m, bordo: bordo && { ...bordo, sp: bordo.sp * m } }, d.w, d.h); const id = metti(adagia(l, 1)); if (id) scriviTesto(id, true); }
  async function mettiFoto(i, x, y) {
    const b = foto.get(i) || await porta(i); if (!b) return toast(L('Questa immagine non si apre.', 'This image won’t open.', 'Esta imagen no se abre.'), 'errore');
    if (i === 'faccia') { i = (await casa.metti(marca.volto)).impronta; foto.set(i, b); }
    const d = doc(), k = Math.min(d.w * .6 / b.width, d.h * .6 / b.height, 4); metti({ tipo: 'immagine', img: i, x: x ?? d.w / 2, y: y ?? d.h / 2, w: b.width * k, h: b.height * k });
  }
  async function accogli(file, x, y, alPosto = null) {
    for (const f of file) {
      if (!/^image\/(png|jpeg|webp|gif|avif)$/.test(f.type)) { toast(L('Qui vanno immagini PNG, JPG, WebP, GIF o AVIF.', 'Only PNG, JPG, WebP, GIF or AVIF images go here.', 'Aquí van imágenes PNG, JPG, WebP, GIF o AVIF.'), 'errore'); continue; }
      const { impronta } = await casa.metti(f), b = foto.get(impronta) || await porta(impronta);
      if (!b) { toast(L('Questa immagine non si apre.', 'This image won’t open.', 'Esta imagen no se abre.'), 'errore'); continue; }
      if (alPosto && G.prendi(doc(), alPosto)) { fai(G.cambia(doc(), alPosto, (l) => ({ img: impronta, scontorno: null, disegno: false, dipinto: false, ...G.ricorta({ ...l, taglio: { x: 0, y: 0, w: 1, h: 1 } }, b.width, b.height) }))); proprieta(); alPosto = null; } else await mettiFoto(impronta, x, y);
    }
    if (attrezzo === 'foto') cassetto();
  }
  const mettiFondo = (f) => { fai(G.normalizza({ ...doc(), fondo: f })); proprieta(); };

  function scriviTesto(id, tuttoScelto) {
    const l = G.prendi(doc(), id); if (!l || l.tipo !== 'testo' || l.fermo) return; finisciTesto(); scrive = id;
    const t = Object.assign(document.createElement('textarea'), { value: l.testo, spellcheck: false, maxLength: G.MISURE.testo }); t.setAttribute('aria-label', L('Testo', 'Text', 'Texto'));
    t.addEventListener('input', () => { fai({ ...doc(), livelli: G.cambia(doc(), id, { testo: t.value }).livelli.map((x) => (x.id === id ? conAltezza(x) : x)) }, 'scrive:' + id); });
    t.addEventListener('blur', () => setTimeout(() => { if (scrive === id && document.activeElement !== t && document.hasFocus()) finisciTesto(); }));
    q('.tv-sopra').append(t); piega(t); t.focus(); if (tuttoScelto) t.select(); else t.setSelectionRange(t.value.length, t.value.length); ridisegna();
  }
  function piega(t) {
    const l = G.prendi(doc(), scrive); if (!l) return; const z = vista.z, g = impagina(l), m = (l.corpo * .35 + (l.bordo?.sp || 0)) * z;
    Object.assign(t.style, { left: vista.x + (l.x - l.w / 2) * z - m + 'px', top: vista.y + (l.y - l.h / 2) * z - m + 'px', width: l.w * z + m * 2 + 'px', height: l.h * z + m * 2 + 'px', transform: `rotate(${l.giro}deg)`, padding: g.aria * z + m + 'px', font: `${l.corsivo ? 'italic ' : ''}${l.peso} ${l.corpo * z}px/${g.passo * z}px "${l.carattere}", Archivo, sans-serif`, letterSpacing: l.spazio * l.corpo * z + 'px', textAlign: { sinistra: 'left', centro: 'center', destra: 'right' }[l.allinea], textTransform: l.maiuscolo ? 'uppercase' : 'none', color: l.colore, caretColor: l.colore, background: l.fondo ? `linear-gradient(${l.fondo.colore} 0 0) content-box` : 'none', webkitTextStroke: l.bordo ? `${l.bordo.sp * 2 * z}px ${l.bordo.colore}` : '', paintOrder: 'stroke fill', opacity: l.opaco });
  }
  function finisciTesto() {
    if (!scrive) return; const id = scrive, l = G.prendi(doc(), id); scrive = null; q('.tv-sopra textarea')?.remove(); st.chiudi();
    if (l && !l.testo.trim()) { fai(G.togli(doc(), id)); seleziona([]); } else tutto();
  }

  async function togliSfondo(l) {
    const o = opera; o.lavora = true; proprieta();
    try {
      const k = l.scontorno || l.img, b = fonte(k) || await porta(k), fuori = b && await scontorna(b);
      if (!fuori) return toast(L('Non trovo una persona in questa foto.', 'I can’t find a person in this photo.', 'No encuentro a nadie en esta foto.'), 'errore');
      const { impronta } = await casa.metti(fuori); await porta(impronta);
      if (o === opera && G.prendi(doc(), l.id)) fai(G.cambia(doc(), l.id, l.disegno ? { img: impronta } : { scontorno: impronta, dipinto: false }));
    } catch { toast(L('Il ritaglio non è partito. Riprova.', 'The cut-out didn’t start. Try again.', 'El recorte no ha empezado. Prueba otra vez.'), 'errore'); } finally { o.lavora = false; if (o === opera) proprieta(); }
  }

  const originale = (l) => { fai(G.cambia(doc(), l.id, { scontorno: null, dipinto: false })); proprieta(); };
  const pulito = (s) => (s || 'grafica').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 60) || 'grafica';
  async function manda(come) {
    finisciTesto(); const d = doc(), nome = pulito(d.nome); await Promise.all([conCaratteri(d), conFoto(d)]);
    try {
      if (come === 'pacco') return scarica(await casa.pacco(await perDisco(d)), nome + '.socialbot');
      if (come === 'appunti') { await navigator.clipboard.write([new ClipboardItem({ 'image/png': esporta(d, { immagine }) })]); return toast(L('Copiata: incollala dove vuoi.', 'Copied: paste it anywhere.', 'Copiada: pégala donde quieras.')); }
      const jpg = come === 'jpg', k = come === 'doppio' ? 2 : 1; scarica(await esporta(d, { k, immagine, tipo: jpg ? 'image/jpeg' : 'image/png', trasparente: come === 'nudo' }), nome + (k > 1 ? '@2x' : '') + (jpg ? '.jpg' : '.png'));
    } catch { toast(L('Non sono riuscita a crearla. Riprova.', 'Couldn’t create it. Try again.', 'No he podido crearla. Prueba otra vez.'), 'errore'); }
  }
  const formati = (fa) => Object.entries(G.FORMATI).map(([k, [w, h]]) => ({ testo: `${NOMI.formato[k]}`, tasto: `${w} × ${h}`, acceso: st ? doc().w === w && doc().h === h : undefined, fai: () => fa(w, h) }));
  const cambiaFormato = (w, h) => { fai(mostra(G.adatta(doc(), w, h))); adattaVista(); tutto(); };
  const copiaQui = () => { const [d, ids] = G.copia(doc(), scelti, Math.min(doc().w, doc().h) * .03); fai(d); seleziona(ids); };
  const viaScelti = () => { fai(G.togli(doc(), scelti.filter((i) => !G.prendi(doc(), i).fermo))); seleziona(scelti); };
  const unisci = () => { const g = G.prendi(doc(), scelti[0])?.gruppo ? null : G.nuovoId(); cambia({ gruppo: g }); proprieta(); };
  const vociLivello = () => { const l = uno(), M = mela ? '⌘' : 'Ctrl+'; return [
    l?.tipo === 'testo' && { testo: L('Scrivi', 'Edit text', 'Escribir'), tasto: '↵', fai: () => scriviTesto(l.id) }, l?.tipo === 'immagine' && (l.scontorno && !l.dipinto ? { testo: L('Rimetti lo sfondo', 'Restore background', 'Restaurar el fondo'), fai: () => originale(l) } : { testo: L('Togli lo sfondo', 'Remove background', 'Quitar el fondo'), fai: () => togliSfondo(l) }), (scelti.length > 1 || l && !l.disegno && l.tipo !== 'immagine') && { testo: scelti.length > 1 ? L('Fondi in un disegno solo', 'Merge into one drawing', 'Fundir en un solo dibujo') : L('Trasforma in disegno', 'Turn into a drawing', 'Convertir en dibujo'), tasto: M + 'E', fai: () => arnesi.fondi(scelti) }, '-',
    { testo: L('Duplica', 'Duplicate', 'Duplicar'), tasto: M + 'D', fai: copiaQui }, { testo: L('Copia', 'Copy', 'Copiar'), tasto: M + 'C', fai: () => { appunti = scelti.map((i) => G.prendi(doc(), i)); } }, scelti.length > 1 && { testo: G.prendi(doc(), scelti[0]).gruppo ? L('Separa', 'Ungroup', 'Separar') : L('Unisci', 'Group', 'Agrupar'), tasto: M + 'G', fai: unisci }, '-',
    { testo: L('Davanti a tutto', 'Bring to front', 'Delante de todo'), fai: () => fai(G.ordina(doc(), scelti, 'cima')) }, { testo: L('Avanti di uno', 'Forward', 'Adelante'), tasto: M + ']', fai: () => fai(G.ordina(doc(), scelti, 'su')) }, { testo: L('Indietro di uno', 'Backward', 'Atrás'), tasto: M + '[', fai: () => fai(G.ordina(doc(), scelti, 'giu')) }, { testo: L('Dietro a tutto', 'Send to back', 'Detrás de todo'), fai: () => fai(G.ordina(doc(), scelti, 'fondo')) }, '-',
    l && { testo: L('Rinomina', 'Rename', 'Renombrar'), fai: () => rinomina(l) }, { testo: L('Elimina', 'Delete', 'Eliminar'), tasto: mela ? '⌫' : 'Canc', fai: viaScelti }]; };
  const rinomina = async (l) => { const n = await chiedi({ titolo: L('Nome del livello', 'Layer name', 'Nombre de la capa'), valore: nomeDi(l), max: 60, ok: L('Salva', 'Save', 'Guardar') }); if (n != null && st) fai(G.cambia(doc(), l.id, { nome: n })); };

  async function operaMenu(b) {
    const id = b.dataset.id; menu.apri({ da: b, voci: [
      { testo: L('Duplica', 'Duplicate', 'Duplicar'), fai: async () => { const o = await casa.leggi(id); await casa.salva({ ...o, id: G.nuovoId(), doc: { ...o.doc, nome: (o.doc.nome + ' 2').slice(0, 80) }, quando: Date.now() }); mostraCasa(); } },
      { testo: L('Salva come file', 'Save as file', 'Guardar como archivo'), fai: async () => { const o = await casa.leggi(id); scarica(await casa.pacco(o.doc), pulito(o.doc.nome) + '.socialbot'); } }, '-',
      { testo: L('Elimina', 'Delete', 'Eliminar'), fai: async () => { if (await scegli({ titolo: L('Elimino questa grafica?', 'Delete this graphic?', '¿Elimino esta gráfica?'), testo: L('Sparisce da questo computer e non torna.', 'It’s removed from this computer for good.', 'Desaparece de este ordenador y no vuelve.'), azioni: [{ id: 'si', testo: L('Elimina', 'Delete', 'Eliminar'), tono: 'pericolo' }, { id: 'no', testo: L('Tienila', 'Keep it', 'Conservarla'), tono: 'secondario' }], fuoco: 'no' }) === 'si') { await casa.togli(id); mostraCasa(); } } }] });
  }
  async function apriFile(f) {
    try { await apri(await casa.spacchetta(f)); } catch (e) { toast(e.message === 'troppo' ? L('Il file supera i 200 MB.', 'The file is over 200 MB.', 'El archivo supera los 200 MB.') : L('Non è un file di grafica di SocialBot.', 'That’s not a SocialBot graphic file.', 'No es un archivo de gráfica de SocialBot.'), 'errore'); }
  }
  const pesca = (accetta, molti, fa) => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: accetta, multiple: molti }); i.addEventListener('change', () => i.files.length && fa([...i.files])); i.click(); };
  const FOTO = 'image/png,image/jpeg,image/webp,image/gif,image/avif';

  radice.addEventListener('click', (ev) => {
    const tinta = ev.target.closest('[data-tinta]'); if (tinta) { applica(tinta.dataset.tinta, tinta.dataset.v); st.chiudi(); return proprieta(); }
    const b = ev.target.closest('[data-tv]'); if (!b) return; const { tv, id, v } = b.dataset;
    if (tv !== 'attrezzo' && st) finisciTesto();
    ({
      casa: mostraCasa, dona, modello: () => nuova(daModello(id, marca.chi, L)), riapri: async () => { const o = await casa.leggi(id); if (o) apri(o); }, 'opera-menu': () => operaMenu(b), 'apri-file': () => pesca('.socialbot', false, ([f]) => apriFile(f)),
      vuota: () => menu.apri({ da: b, voci: formati((w, h) => nuova(G.normalizza({ w, h, fondo: '#ffffff', livelli: [] }))) }),
      arnese: () => { arnesi.prendi(id); q('.tv-scena').focus(); }, ar: () => { arnesi.regola(id, v); proprieta(); }, 'ar-fai': () => arnesi.fai(v), originale: () => originale(uno()),
      annulla: () => voltaStoria('annulla'), rifai: () => voltaStoria('rifai'),
      formato: () => menu.apri({ da: b, titolo: L('Cambia formato', 'Change size', 'Cambiar formato'), voci: formati(cambiaFormato) }),
      zoom: () => menu.apri({ da: b, voci: [{ testo: L('Adatta alla finestra', 'Fit to window', 'Ajustar a la ventana'), tasto: mela ? '⌘0' : 'Ctrl+0', fai: () => { adattaVista(); ridisegna(); } }, ...[50, 100, 200, 400].map((n) => ({ testo: n + '%', fai: () => zoom(n / 100) }))] }),
      esporta: () => menu.apri({ da: b, voci: [{ testo: 'PNG', fai: () => manda('png') }, { testo: L('PNG senza sfondo', 'PNG without background', 'PNG sin fondo'), fai: () => manda('nudo') }, { testo: 'JPG', fai: () => manda('jpg') }, { testo: L('PNG grande il doppio', 'PNG at double size', 'PNG al doble de tamaño'), fai: () => manda('doppio') }, '-', { testo: L('Copia l’immagine', 'Copy image', 'Copiar la imagen'), fai: () => manda('appunti') }, { testo: L('File da riaprire qui', 'File to reopen here', 'Archivo para reabrir aquí'), tasto: '.socialbot', fai: () => manda('pacco') }] }),
      attrezzo: () => { attrezzo = attrezzo === id ? '' : id; cassetto(); if (id === 'fondo') seleziona([]); },
      'metti-modello': async () => { const d = await congela(daModello(id, marca.chi, L)); await conCaratteri(d); fai(mostra({ ...d, nome: doc().nome || d.nome })); adattaVista(); seleziona([]); },
      carica: () => pesca(FOTO, true, (f) => accogli(f)), 'metti-foto': () => mettiFoto(id), 'metti-testo': () => mettiTesto(id), 'metti-forma': () => metti(formaNuova(id, doc().w, doc().h)), 'metti-fondo': () => mettiFondo({ ...b._fondo, passo: (b._fondo.passo || 24) * Math.min(doc().w, doc().h) / 1080 }), 'fondo-via': () => mettiFondo(null),
      livello: () => seleziona(ev.shiftKey || ev.metaKey || ev.ctrlKey ? (scelti.includes(id) ? scelti.filter((x) => x !== id) : [...scelti, id]) : G.conGruppi(doc(), [id])),
      fermo: () => { fai(G.cambia(doc(), id, (l) => ({ fermo: !l.fermo }))); proprieta(); }, visto: () => fai(G.cambia(doc(), id, (l) => ({ visto: !l.visto }))),
      allinea: () => { fai(G.allineaA(doc(), scelti, v)); proprieta(); }, distribuisci: () => fai(G.distribuisci(doc(), scelti, v)), gruppo: unisci,
      'testo-lato': () => { cambia({ allinea: v }); proprieta(); }, 'testo-si': () => { cambia((l) => ({ [v]: !l[v] })); proprieta(); },
      sfuma: () => { applica(v + '.b', marca.sec === leggi(uno() || {}, 'riempi.a') ? marca.acc : marca.sec); proprieta(); },
      scontorna: () => togliSfondo(uno()), inquadra: () => { inquadra = inquadra ? null : uno().id; proprieta(); ridisegna(); }, 'cambia-foto': () => { const l = uno().id; pesca(FOTO, false, (f) => accogli(f, 0, 0, l)); },
    })[tv]?.();
  });
  function applica(via, v) {
    const [base, ...r] = via.split('.');
    if (base === 'foglio') {
      const d = doc(); if (r[0] !== 'fondo') { const n = Math.round(Number(v)); if (n >= G.MISURE.lato[0] && n <= G.MISURE.lato[1]) cambiaFormato(r[0] === 'w' ? n : d.w, r[0] === 'h' ? n : d.h); return; }
      return fai(G.normalizza({ ...d, fondo: scrivi(d.fondo, r.slice(1).join('.'), v) }), 'via:' + via);
    }
    cambia((l) => {
      if (via === 'x') return { x: Number(v) + l.w / 2 }; if (via === 'y') return { y: Number(v) + l.h / 2 };
      const n = { ...l, ...scrivi(l, via, v) }; if (via === 'carattere' && !PESI[v]) n.peso = 400;
      if (l.tipo === 'immagine' && (via === 'w' || via === 'h')) { const b = fonte(l.img); if (b && n.w > 0 && n.h > 0) Object.assign(n, G.ricorta({ ...n, w: Number(n.w), h: Number(n.h) }, b.width, b.height)); }
      return n;
    }, 'via:' + via);
  }
  radice.addEventListener('input', (ev) => {
    const e = ev.target; if (!st) return;
    if (e.dataset.ar) { if (e.type === 'checkbox') return; const dice = arnesi.regola(e.dataset.ar, e.value); if (e.type === 'range') e.nextElementSibling.textContent = dice; return; }
    if (e.classList.contains('tv-nome')) return fai({ ...doc(), nome: e.value }, 'nome');
    if (!e.dataset.via || e.type === 'number' || e.tagName === 'SELECT') return;
    const v = e.type === 'range' ? Number(e.value) / Number(e.dataset.k || 1) : e.value; applica(e.dataset.via, v);
    if (e.type === 'range') e.nextElementSibling.textContent = Math.round(e.value) + (e.dataset.u || '');
  });
  radice.addEventListener('change', async (ev) => {
    const e = ev.target; if (!st) return;
    if (e.dataset.ar) { if (e.type === 'checkbox') arnesi.regola(e.dataset.ar, e.checked); if (e.type !== 'range') proprieta(); return; }
    if (e.dataset.acc === 'fondo-foglio') return mettiFondo(e.checked ? '#ffffff' : null);
    if (e.dataset.acc) { const k = Math.min(doc().w, doc().h) / 1080, o = DI_CASA[e.dataset.acc]; cambia({ [e.dataset.acc]: e.checked ? { ...o, ...(o.x ? { x: o.x * k, y: o.y * k } : o.sp ? { sp: o.sp * k } : {}) } : null }); return proprieta(); }
    if (e.dataset.via && (e.type === 'number' || e.tagName === 'SELECT')) { if (e.value === '') return proprieta(); applica(e.dataset.via, e.value); if (e.dataset.via === 'carattere') { await conCaratteri(doc()); cambia({}); } proprieta(); }
    if (e.type === 'color') proprieta();
    st?.chiudi();
  });
  radice.addEventListener('dblclick', (ev) => {
    const liv = ev.target.closest('.tv-liv'); if (liv) return rinomina(G.prendi(doc(), liv.dataset.id));
    if (!ev.target.closest('.tv-scena') || ev.target.tagName === 'TEXTAREA' || arnesi.ora() !== 'sposta') return;
    const l = G.sotto(doc(), ...alFoglio(ev), 4 / vista.z); if (l?.tipo === 'testo') { seleziona([l.id]); scriviTesto(l.id); } else if (l?.tipo === 'immagine') { inquadra = l.id; seleziona([l.id]); }
  });
  radice.addEventListener('contextmenu', (ev) => {
    if (!st) return; const riga = ev.target.closest('.tv-livelli li'), dentro = ev.target.closest('.tv-scena'); if (!riga && !dentro || ev.target.tagName === 'TEXTAREA') return; ev.preventDefault(); if (dentro && arnesi.ora() !== 'sposta') return;
    const id = riga ? riga.dataset.id : G.sotto(doc(), ...alFoglio(ev), 4 / vista.z)?.id; if (id && !scelti.includes(id)) seleziona(G.conGruppi(doc(), [id]));
    const voci = id ? vociLivello() : [{ testo: L('Incolla', 'Paste', 'Pegar'), spenta: !appunti, fai: incolla }, { testo: L('Scegli tutto', 'Select all', 'Seleccionar todo'), fai: () => seleziona(doc().livelli.filter((l) => !l.fermo).map((l) => l.id)) }, { testo: L('Adatta alla finestra', 'Fit to window', 'Ajustar a la ventana'), fai: () => { adattaVista(); ridisegna(); } }];
    menu.apri({ x: ev.clientX, y: ev.clientY, casa: document.body, voci, ritrova: () => q('.tv-scena') });
  });

  function trascina(ev, muovi, fine) {
    const s = q('.tv-scena'), x0 = ev.clientX, y0 = ev.clientY; let vivo = false; s.setPointerCapture(ev.pointerId);
    const m = (e) => { if (!vivo && Math.hypot(e.clientX - x0, e.clientY - y0) < 3) return; vivo = true; muovi(e, (e.clientX - x0) / vista.z, (e.clientY - y0) / vista.z); };
    const via = (e) => { s.removeEventListener('pointermove', m); s.removeEventListener('pointerup', via); s.removeEventListener('pointercancel', via); guide = []; st?.chiudi(); fine?.(vivo, e); if (st) { cifre(); ridisegna(); } };
    s.addEventListener('pointermove', m); s.addEventListener('pointerup', via); s.addEventListener('pointercancel', via);
  }
  radice.addEventListener('pointerdown', (ev) => {
    if (!st || !ev.target.closest('.tv-scena') || ev.target.tagName === 'TEXTAREA') { const li = st && ev.button === 0 && ev.target.closest('.tv-liv'); if (li) riordina(ev, li); return; }
    ev.preventDefault(); finisciTesto(); q('.tv-scena').focus(); const s = q('.tv-scena');
    if (ev.button === 1 || spazio) { const { x, y } = vista; s.classList.add('mano'); return trascina(ev, (e, dx, dy) => { vista = { ...vista, x: x + dx * vista.z, y: y + dy * vista.z, adatta: false }; ridisegna(); }, () => s.classList.remove('mano')); }
    if (ev.button || arnesi.giu(ev, trascina)) return;
    const punta = ev.target.closest('[data-punta]')?.dataset.punta, d0 = doc(), [px, py] = alFoglio(ev), gesto = 'g' + ev.timeStamp;
    if (punta) return tiraPunta(ev, punta, d0, gesto);
    const colpito = inquadra ? G.prendi(d0, inquadra) : G.sotto(d0, px, py, 4 / vista.z);
    if (inquadra) {
      if (!G.dentro(colpito, px, py)) { inquadra = null; seleziona([]); return; }
      const b = fonte(colpito.img); return trascina(ev, (e, dx, dy) => fai(G.cambia(d0, colpito.id, (l) => G.inquadra(l, b.width, b.height, { dx, dy })), gesto));
    }
    if (!colpito) {
      const prima = ev.shiftKey ? scelti : []; if (!ev.shiftKey) seleziona([]);
      const r = document.createElement('i'); r.className = 'tv-rete'; let ids = prima;
      return trascina(ev, (e, dx, dy) => { if (!r.isConnected) s.append(r); const a = { x: Math.min(px, px + dx), y: Math.min(py, py + dy), w: Math.abs(dx), h: Math.abs(dy) }; Object.assign(r.style, { left: vista.x + a.x * vista.z + 'px', top: vista.y + a.y * vista.z + 'px', width: a.w * vista.z + 'px', height: a.h * vista.z + 'px' }); ids = d0.livelli.filter((l) => { const b = G.scatola([l]); return l.visto && !l.fermo && b.x < a.x + a.w && b.x + b.w > a.x && b.y < a.y + a.h && b.y + b.h > a.y && !(b.w >= d0.w * .92 && b.h >= d0.h * .92); }).map((l) => l.id); }, (vivo) => { r.remove(); if (vivo) seleziona(G.conGruppi(doc(), [...new Set([...prima, ...ids])])); });
    }
    const suoi = G.conGruppi(d0, [colpito.id]), gia = scelti.includes(colpito.id);
    if (ev.shiftKey) { seleziona(gia ? scelti.filter((i) => !suoi.includes(i)) : [...scelti, ...suoi]); if (gia) return; } else if (!gia) seleziona(suoi);
    let base = d0, mossi = scelti.filter((i) => !G.prendi(d0, i).fermo); if (ev.altKey) { [base, mossi] = G.copia(d0, mossi, 0); }
    const partenza = G.scatola(base.livelli.filter((l) => mossi.includes(l.id))), altri = base.livelli.filter((l) => l.visto && !mossi.includes(l.id)).map((l) => G.scatola([l]));
    trascina(ev, (e, dx, dy) => {
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      const c = e.metaKey || e.ctrlKey ? { dx: 0, dy: 0, guide: [] } : G.calamita({ ...partenza, x: partenza.x + dx, y: partenza.y + dy }, base, altri, 6 / vista.z);
      if (e.shiftKey) { if (!dx) c.dx = 0; if (!dy) c.dy = 0; } guide = c.guide; if (mossi !== scelti) scelti = mossi;
      fai(G.cambia(base, mossi, (l) => ({ x: l.x + dx + c.dx, y: l.y + dy + c.dy })), gesto); cifre();
    }, (vivo) => { if (!vivo && gia && !ev.shiftKey && scelti.length > suoi.length) seleziona(suoi); });
  });
  function tiraPunta(ev, punta, d0, gesto) {
    const ids = [...scelti], l0 = ids.length === 1 && G.prendi(d0, ids[0]);
    if (punta === 'giro') return trascina(ev, (e) => { fai(G.cambia(d0, l0.id, { giro: G.gira(l0, ...alFoglio(e), e.shiftKey ? 15 : 0) }), gesto); cifre(); });
    const h = punta.split(',').map(Number);
    if (!l0) {
      const b = G.scatola(d0.livelli.filter((l) => ids.includes(l.id))), ax = h[0] < 0 ? b.x + b.w : b.x, ay = h[1] < 0 ? b.y + b.h : b.y, diag = b.w * b.w + b.h * b.h;
      return trascina(ev, (e) => { const [x, y] = alFoglio(e), k = Math.max(.02, ((x - ax) * h[0] * b.w + (y - ay) * h[1] * b.h) / diag); fai({ ...d0, livelli: G.cambia(d0, ids, (l) => G.scalaDa(l, k, ax, ay)).livelli.map((l) => (ids.includes(l.id) ? conAltezza(l) : l)) }, gesto); });
    }
    trascina(ev, (e) => {
      const n = G.tira(l0, h, ...alFoglio(e), { libero: e.shiftKey && l0.tipo === 'forma', dalCentro: e.altKey }), b = l0.tipo === 'immagine' && fonte(l0.img); let m = n;
      if (l0.tipo === 'testo' && h[1]) { const k = n.w / l0.w; m = { ...G.scala(l0, k), x: n.x, y: n.y }; } else if (b && !(h[0] && h[1])) m = { ...n, ...G.ricorta({ ...l0, ...n }, b.width, b.height) };
      fai({ ...d0, livelli: G.cambia(d0, l0.id, m).livelli.map((l) => (l.id === l0.id ? conAltezza(l) : l)) }, gesto); cifre();
    });
  }
  function riordina(ev, b) {
    const li = b.closest('li'), ol = li.parentElement, id = b.dataset.id, y0 = ev.clientY; let vivo = false, posto = null;
    const m = (e) => { if (!vivo && Math.abs(e.clientY - y0) < 5) return; if (!vivo) { vivo = true; li.classList.add('va'); } const righe = [...ol.children].filter((x) => x !== li), i = righe.findIndex((x) => { const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }); posto = i < 0 ? righe.length : i; ol.insertBefore(li, righe[posto] || null); };
    const via = () => { removeEventListener('pointermove', m); removeEventListener('pointerup', via); if (!vivo) return; delete ol.dataset.ora; fai(G.sposta(doc(), id, doc().livelli.length - 1 - posto)); livelli(); };
    addEventListener('pointermove', m); addEventListener('pointerup', via);
  }
  radice.addEventListener('pointermove', (ev) => { if (!st) return; const c = !!ev.target.closest?.('.tv-scena'); if (c || sopra) { sopra = c; arnesi.cerchio(ev); if (arnesi.ora() === 'timbro' && c) cornice(); } });
  radice.addEventListener('pointerleave', () => { sopra = false; arnesi.cerchio(); });
  radice.addEventListener('wheel', (ev) => {
    if (!st || !ev.target.closest('.tv-scena')) return; ev.preventDefault(); const b = box();
    if (inquadra && !ev.ctrlKey && !ev.metaKey) { const l = G.prendi(doc(), inquadra), f = fonte(l.img); return fai(G.cambia(doc(), l.id, G.inquadra(l, f.width, f.height, { zoom: Math.exp(-ev.deltaY * .002) })), 'ruota'); }
    if (ev.ctrlKey || ev.metaKey) return zoom(vista.z * Math.exp(-ev.deltaY * (ev.deltaMode ? .05 : .01)), ev.clientX - b.left, ev.clientY - b.top);
    vista = { ...vista, x: vista.x - (ev.shiftKey ? ev.deltaY : ev.deltaX), y: vista.y - (ev.shiftKey ? 0 : ev.deltaY), adatta: false }; ridisegna();
  }, { passive: false });
  for (const t of ['dragover', 'drop']) radice.addEventListener(t, (ev) => {
    if (![...(ev.dataTransfer?.items || [])].some((x) => x.kind === 'file')) return; ev.preventDefault(); if (t !== 'drop') return;
    const f = [...ev.dataTransfer.files], pacco = f.find((x) => /\.socialbot$/i.test(x.name)); if (pacco) return apriFile(pacco);
    if (st) accogli(f, ...(ev.target.closest('.tv-scena') ? alFoglio(ev) : [])); else nuovaDa(f);
  });
  async function nuovaDa(f) { await nuova(G.normalizza({ w: 1080, h: 1350, fondo: '#ffffff', livelli: [] })); accogli(f); }
  function incolla() { if (!appunti) return; const v = { ...doc(), livelli: appunti }, [n] = G.copia(v, appunti.map((l) => l.id), Math.min(doc().w, doc().h) * .03), nuovi = n.livelli.slice(appunti.length).slice(0, G.MISURE.livelli - doc().livelli.length); fai({ ...doc(), livelli: [...doc().livelli, ...nuovi] }); seleziona(nuovi.map((l) => l.id)); }

  const qui = () => radice.isConnected && radice.getClientRects().length > 0, inCampo = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e?.tagName) && !/^(range|checkbox|color)$/.test(e.type);
  document.addEventListener('paste', (ev) => {
    if (!st || !qui() || inCampo(ev.target)) return; const f = [...(ev.clipboardData?.files || [])], t = ev.clipboardData?.getData('text/plain').trim();
    if (f.length) { ev.preventDefault(); accogli(f); } else if (appunti) incolla(); else if (t) { const d = doc(); metti(adagia(G.normalizzaLivello({ tipo: 'testo', testo: t, carattere: 'Archivo', peso: 700, corpo: Math.min(d.w, d.h) * .06, w: d.w * .8, x: d.w / 2, y: d.h / 2, allinea: 'centro', colore: inchiostro(d.fondo?.a || '#ffffff') }, d.w, d.h), 12)); }
  });
  const daZona = async (via) => { const p = arnesi.daScelta({ taglia: via }); if (!p) return; appunti = null; try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise((ok) => p.tela.toBlob(ok, 'image/png')) })]); } catch { toast(L('Non riesco a copiare negli appunti.', 'Can’t copy to the clipboard.', 'No puedo copiar al portapapeles.'), 'errore'); } };
  document.addEventListener('copy', (ev) => { if (st && qui() && !inCampo(ev.target) && arnesi.scelta()) { ev.preventDefault(); return daZona(false); } if (!st || !qui() || inCampo(ev.target) || !scelti.length) return; ev.preventDefault(); appunti = scelti.map((i) => G.prendi(doc(), i)); ev.clipboardData.setData('text/plain', ''); });
  document.addEventListener('cut', (ev) => { if (st && qui() && !inCampo(ev.target) && arnesi.scelta()) { ev.preventDefault(); return daZona(true); } if (!st || !qui() || inCampo(ev.target) || !scelti.length) return; ev.preventDefault(); appunti = scelti.map((i) => G.prendi(doc(), i)); viaScelti(); });
  document.addEventListener('keyup', (ev) => { if (ev.code === 'Space') { spazio = false; q('.tv-scena')?.classList.remove('presa'); } });
  document.addEventListener('keydown', (ev) => {
    if (!st || !qui() || document.querySelector('.bv-velo, .obs-menu')) return;
    const m = ev.metaKey || ev.ctrlKey, k = ev.key.toLowerCase(), fatto = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
    if (ev.target.tagName === 'TEXTAREA' && scrive) { if (k === 'escape' || m && k === 'enter') { fatto(); finisciTesto(); q('.tv-scena').focus(); } return; }
    if (inCampo(ev.target)) { if (k === 'enter' && ev.target.tagName === 'INPUT') { ev.target.blur(); q('.tv-scena').focus(); } return; }
    if ((m || ev.target.closest?.('.tv-scena, .tv-livelli, .tv-attrezzi') || ev.target === document.body) && (!m || k !== 'c' && k !== 'x' && k !== 'v') && arnesi.tasto(k, ev)) return fatto();
    if (m) {
      const c = { z: () => voltaStoria(ev.shiftKey ? 'rifai' : 'annulla'), y: () => voltaStoria('rifai'), d: () => scelti.length && copiaQui(), g: () => scelti.length > 1 && unisci(), a: () => seleziona(doc().livelli.filter((l) => !l.fermo && l.visto).map((l) => l.id)), 0: () => { adattaVista(); ridisegna(); }, '+': () => zoom(vista.z * 1.25), '=': () => zoom(vista.z * 1.25), '-': () => zoom(vista.z / 1.25), ']': () => fai(G.ordina(doc(), scelti, 'su')), '[': () => fai(G.ordina(doc(), scelti, 'giu')), s: () => { salvaOra(); toast(L('Salvata. Lo fa anche da sola.', 'Saved. It does that on its own too.', 'Guardada. También lo hace sola.')); }, e: () => (scelti.length > 1 || uno() && !uno().disegno && uno().tipo !== 'immagine' ? arnesi.fondi(scelti) : q('[data-tv="esporta"]').click()) }[k];
      if (c) { fatto(); c(); } return;
    }
    if (!ev.target.closest?.('.tv-scena, .tv-livelli') && ev.target !== document.body) return;
    const freccia = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if (freccia && scelti.length) { fatto(); const p = ev.shiftKey ? 10 : 1; cambia((l) => (l.fermo ? {} : { x: l.x + freccia[0] * p, y: l.y + freccia[1] * p }), 'freccia'); return cifre(); }
    if ((k === 'delete' || k === 'backspace') && scelti.length) { fatto(); return viaScelti(); }
    if (k === 'escape') { fatto(); if (inquadra) { inquadra = null; proprieta(); ridisegna(); } else seleziona([]); return; }
    if (ev.target.closest?.('.tv-livelli')) return;
    if (k === 'enter' && uno()?.tipo === 'testo') { fatto(); return scriviTesto(scelti[0]); }
    if (ev.code === 'Space') { fatto(); spazio = true; q('.tv-scena').classList.add('presa'); return; }
    if (k === 't') { fatto(); mettiTesto('titolo'); }
  }, true);
  addEventListener('pagehide', () => { if (st) salvaOra(); });

  return { monta(dove) { if (radice.parentElement !== dove) dove.replaceChildren(radice); if (!st && !radice.firstChild) mostraCasa(); else ridisegna(); }, lascia() { if (st) { finisciTesto(); arnesi.lascia(); salvaOra(); } }, prova: { arnesi, pitture, immagine, doc, casa, scelti: () => scelti, vista: () => vista } };
}
