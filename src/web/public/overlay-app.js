// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

'use strict';

const parti = location.pathname.split('/').filter(Boolean);
const login = parti[1] || '';
const urlStream = '/overlay/' + encodeURIComponent(login) + '/stream' + location.search;
const urlGuaio = '/overlay/' + encodeURIComponent(login) + '/guaio' + location.search;
const urlTimerParti = '/overlay/' + encodeURIComponent(login) + '/timer/parti' + location.search;
const urlColpo = (via) => '/overlay/' + encodeURIComponent(login) + '/colpo/' + via + location.search;
const OSPITE = (function () {
  try {
    if (new URLSearchParams(location.search).get('studio') !== '1' || window.parent === window) return null;
    return window.parent.SB_STUDIO_OVERLAY || null;
  } catch (e) { return null; }
})();
if (OSPITE && window.SUONI_PRESET) {
  window.SUONI_PRESET = Object.assign({}, window.SUONI_PRESET, { suona: function (id, quanto) { return OSPITE.suonaPreset(window.frameElement, id, quanto); } });
}

const MIO = { mostra: { alert: true, chat: true, wf: true, ws: true, effetti: true }, xy: {}, stile: { alert: null, chat: null }, widget: {} };
const SPENTI_DI_SERIE = ['invito'];
const mostra = (k) => (MIO.mostra[k] === undefined ? SPENTI_DI_SERIE.indexOf(k) < 0 : MIO.mostra[k] !== false);

const mono = () => performance.timeOrigin + performance.now();
const OROLOGIO = { campioni: [] };
function campioneOra(oraServer) {
  const n = Number(oraServer);
  if (!Number.isFinite(n) || n <= 0) return;
  const t = mono();
  const c = OROLOGIO.campioni;
  c.push({ t, s: n - t });
  while (c.length && t - c[0].t > 120000) c.shift();
  if (c.length > 64) c.splice(0, c.length - 64);
}
function scartoOra() {
  const c = OROLOGIO.campioni;
  if (!c.length) return Date.now() - mono();
  let m = -Infinity;
  for (const x of c) if (x.s > m) m = x.s;
  return m;
}
function adesso() { return mono() + scartoOra(); }
function oraScena() { return Math.floor(adesso() / 1000) * 1000; }

const VISTI = {};
function chiaveDi(d) {
  switch (d.tipo) {
    case 'timer': case 'pubblicita': case 'treno': case 'tempi': case 'goal': case 'boss': case 'bit': case 'subathon': return d.tipo;
    case 'widget': return 'widget:' + d.id;
    case 'contatore': return 'cont:' + String(d.comando || '').toLowerCase();
    case 'penitenza': return 'pen:' + d.id;
    default: return '';
  }
}
function segnaVisto(d) {
  const k = chiaveDi(d);
  const n = Number(d.seq);
  if (k && Number.isFinite(n) && n > (VISTI[k] || 0)) VISTI[k] = n;
}
function vale(k, t) {
  const n = Number(t && t.seq);
  return !Number.isFinite(n) || (VISTI[k] || 0) <= n;
}

const muroBox = document.getElementById('muro');
const palco = document.getElementById('palco');
const palcoLibero = document.getElementById('palco-libero');
const palcoSchermo = document.getElementById('palco-schermo');
const etichette = document.getElementById('etichette');
const invitoBox = document.getElementById('invito');
const testi = document.getElementById('testi');
const walkonBox = document.getElementById('walkon');
const penBox = document.getElementById('penitenze');
const alertBox = document.getElementById('alert');
const chatBox = document.getElementById('chatlive');

const codaVisiva = [];
let occupato = false;
let colpoInCorso = '';
const colpiMostrati = new Set();

function idColpo(ev) { return ev && ev.attacco && ev.attacco.id ? String(ev.attacco.id) : ''; }
function colpoVisto(id) {
  try { fetch(urlColpo(encodeURIComponent(id) + '/visto'), { method: 'POST' }).catch(function () {  }); } catch (e) {  }
}
function colpoNuovo(ev) {
  const id = idColpo(ev);
  if (!id) return true;
  if (colpiMostrati.has(id)) { colpoVisto(id); return false; }
  return id !== colpoInCorso && !codaVisiva.some(function (x) { return idColpo(x) === id; });
}
const eColpo = (d) => !!(d && d.attacco);
const ISTANZA = (function () { try { const b = new Uint8Array(8); crypto.getRandomValues(b); return Array.from(b, function (x) { return x.toString(16).padStart(2, '0'); }).join(''); } catch (e) { return String(Date.now()); } })();
function prontoPerColpi() {
  return mostra('pew') && obsAttivo && document.visibilityState !== 'hidden';
}
let obsAttivo = true;
function dichiaraColpi() {
  try {
    fetch(urlColpo('pronto'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pronto: prontoPerColpi(), istanza: ISTANZA }) }).catch(function () {  });
  } catch (e) {  }
}
window.addEventListener('obsSourceActiveChanged', function (e) { obsAttivo = !(e && e.detail && e.detail.active === false); dichiaraColpi(); });
document.addEventListener('visibilitychange', dichiaraColpi);
setInterval(dichiaraColpi, 20000);

function mostraProssimo() {
  if (occupato) return;
  const ev = codaVisiva.shift();
  if (!ev) return;
  occupato = true;
  colpoInCorso = idColpo(ev);
  try {
    if (ev.tipo === 'immagine') mostraImmagine(ev);
    else if (ev.tipo === 'video') mostraVideo(ev);
    else if (ev.tipo === 'disegno') mostraDisegno(ev);
    else if (ev.tipo === 'lancio') mostraLancio(ev);
    else finito();
  } catch (e) {
    guaio('effetto-rotto', String(e && e.message || e));
    finito();
  }
}

function finito() {
  occupato = false;
  colpoInCorso = '';

  setTimeout(mostraProssimo, 120);
}

const TETTO_MEDIA_MS = 31000;

function reggiFinoAllaFine(el, dove, chiudi, msDichiarati) {
  let timer = setTimeout(chiudi, msDichiarati);
  el.addEventListener('loadedmetadata', function () {
    const reale = Number(el.duration);
    if (!Number.isFinite(reale) || reale <= 0) return;
    const ms = Math.min(reale * 1000 + 900, TETTO_MEDIA_MS);
    if (ms > msDichiarati) {
      guaio(dove + '-durata', 'dura ' + Math.round(reale * 1000) + 'ms ma ne erano dichiarati ' + msDichiarati + ': lo lascio finire');
      clearTimeout(timer);
      timer = setTimeout(chiudi, ms);
    }
  });
  return function () { clearTimeout(timer); };
}

function durataMs(ev, fallback) {
  const n = Number(ev.durata);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function volume01(ev) {
  return window.SUONI_PRESET ? window.SUONI_PRESET.volume(ev.volume) : 1;
}

const tiraXY = (v, f) => Math.round((50 * (f - 1) - v * f) * 100) / 100;

function posaEffetti() { posizionaContenitore(palco, MIO.xy.effetti, 'centro'); }

const aSchermo = (ev) => ev.schermo === 'riempi' || ev.schermo === 'intero';

function firmaAttacco(ev) {
  const a = ev.attacco, p = ev.posizione;
  if (!a || !p || !p.centro || !a.chi) return;
  const el = document.createElement('div');
  el.className = 'attacco-firma';
  el.textContent = a.chi;
  el.style.left = p.x + '%'; el.style.top = p.y + '%';
  palcoLibero.appendChild(el);
  requestAnimationFrame(() => el.classList.add('dentro'));
  setTimeout(() => { el.classList.remove('dentro'); setTimeout(() => el.remove(), 400); }, Math.max(1500, durataMs(ev, 4000)));
}

function metti(el, ev) {
  if (aSchermo(ev)) { el.classList.add(ev.schermo); palcoSchermo.appendChild(el); return; }
  const libero = !!(ev.posizione && ev.posizione.x != null);
  (libero ? palcoLibero : palco).appendChild(el);
  if (libero) {
    firmaAttacco(ev);
    const id = idColpo(ev);
    if (id) { colpiMostrati.add(id); colpoVisto(id); }
    return;
  }
  posaEffetti();
  if (el.tagName === 'IMG' || el.tagName === 'VIDEO') el.addEventListener(el.tagName === 'IMG' ? 'load' : 'loadedmetadata', posaEffetti, { once: true });
}

function togliEffetto(el) { const suo = el.parentNode === palco; el.remove(); if (suo) posaEffetti(); }

function posizionaEffetto(el, pos) {
  if (!pos || pos.x == null) return;
  el.classList.add('libero');
  el.style.left = pos.x + '%'; el.style.top = pos.y + '%';

  const f = (Number(pos.s) || 100) / 100;
  if (!pos.centro) {
    el.style.setProperty('--fx-ax', tiraXY(pos.x, f) + '%');
    el.style.setProperty('--fx-ay', tiraXY(pos.y, f) + '%');
  }
  el.style.setProperty('--fx-s', f);
  el.style.setProperty('--fx-r', (Number(pos.r) || 0) + 'deg');
}

const inAscolto = new Set();

const _guaiDetti = {};
function guaio(dove, perche, misure) {
  const chiave = dove + '|' + String(perche || '');
  const ora = Date.now();
  if (_guaiDetti[chiave] && ora - _guaiDetti[chiave] < 60000) return;
  _guaiDetti[chiave] = ora;
  try {
    fetch(urlGuaio, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ dove: dove, perche: String(perche || '') }, misure || {})),
    }).catch(function () {  });
  } catch (e) {  }
}

let audioLibero = false;
function segnaLibero() { audioLibero = true; }
['pointerdown', 'keydown', 'touchstart'].forEach(function (e) {
  document.addEventListener(e, segnaLibero, { once: true, capture: true });
});

function avvia(el, dove) {
  if (OSPITE) OSPITE.media(window.frameElement, el);
  return el.play().catch(function (e) {
    if (!e || e.name !== 'NotAllowedError') {
      guaio(dove, (e && e.name ? e.name : 'errore') + ': ' + (e && e.message ? e.message : ''));
      return;
    }
    el.muted = true;
    return el.play().then(function () {
      guaio(dove + '-muto', 'il browser non da\' il permesso di partire con l\'audio: e\' partito muto. In OBS il permesso c\'e\'; in una scheda serve un clic sulla pagina.');
    }).catch(function (e2) {
      guaio(dove, 'nemmeno muto: ' + (e2 && e2.name ? e2.name : 'errore'));
    });
  });
}

function suonaUrl(url, vol, dove) {
  if (!url) return;
  if (OSPITE) { OSPITE.suonaUrl(window.frameElement, url, vol); return; }
  var a;
  try { a = new Audio(url); } catch (e) { return guaio(dove, 'audio non creato: ' + (e && e.message)); }
  a.volume = vol;
  inAscolto.add(a);
  var molla = function () { inAscolto.delete(a); };
  a.addEventListener('ended', molla);
  a.addEventListener('error', function () {
    molla();
    var c = a.error && a.error.code;
    guaio(dove, 'il file non si apre (codice ' + c + '): ' + url.split('?')[0]);
  });
  a.play().catch(function (e) {
    molla();
    if (e && e.name === 'NotAllowedError') {
      guaio(dove, audioLibero
        ? 'il browser ha rifiutato di suonare anche dopo un gesto sulla pagina'
        : 'il browser non da\' il permesso di suonare finche\' nessuno tocca la pagina. In OBS il permesso c\'e\'; in una scheda serve un clic.');
      return;
    }
    guaio(dove, (e && e.name ? e.name : 'errore') + ': ' + (e && e.message ? e.message : ''));
  });
}

function suonaAbbinato(ev) {
  if (!ev || !ev.suonoUrl) return;
  suonaUrl(ev.suonoUrl, volume01(ev), 'suono-abbinato');
}

function mostraImmagine(ev) {
  const img = document.createElement('img');
  img.className = 'effetto';
  img.src = ev.url;
  posizionaEffetto(img, ev.posizione);
  metti(img, ev);
  suonaAbbinato(ev);
  requestAnimationFrame(() => img.classList.add('dentro'));
  etichettaVolatile(ev.comando, durataMs(ev, 5000));
  setTimeout(() => {
    img.classList.remove('dentro');
    setTimeout(() => { togliEffetto(img); finito(); }, 320);
  }, durataMs(ev, 5000));
}

function mostraVideo(ev) {

  if (ev.chroma && ev.chroma.colore) return mostraVideoChroma(ev);
  const v = document.createElement('video');
  v.className = 'effetto';
  v.src = ev.url;
  v.autoplay = true;
  v.playsInline = true;
  v.volume = volume01(ev);
  posizionaEffetto(v, ev.posizione);
  metti(v, ev);
  suonaAbbinato(ev);
  requestAnimationFrame(() => v.classList.add('dentro'));
  etichettaVolatile(ev.comando, 1800);

  let chiuso = false;
  let fermaTimer = null;
  const chiudi = () => {
    if (chiuso) return;
    chiuso = true;
    if (fermaTimer) fermaTimer();
    v.classList.remove('dentro');
    setTimeout(() => { try { v.pause(); } catch (e) {} togliEffetto(v); finito(); }, 320);
  };
  v.addEventListener('ended', chiudi);
  v.addEventListener('error', function () { guaio('video', 'il file non si apre: ' + String(v.src || '').split('?')[0]); chiudi(); });
  fermaTimer = reggiFinoAllaFine(v, 'video', chiudi, durataMs(ev, 8000) + 600);
  avvia(v, 'video');
}

let giroDisegno = 0;

function mostraLancio(ev) {
  if (!window.SB_LANCI || !ev.lancio) { finito(); return; }
  etichettaVolatile(ev.comando, 1800);
  let liberato = false;
  const libera = () => { if (liberato) return; liberato = true; clearTimeout(riserva); finito(); };
  const riserva = setTimeout(libera, durataMs(ev, 1500) + 4000);
  window.SB_LANCI.lancia(palcoLibero, ev, {
    suona: (url) => suonaUrl(url, volume01(ev), 'suono-lancio'),
    colpito: () => {
      firmaAttacco(ev);
      const id = idColpo(ev);
      if (id) { colpiMostrati.add(id); colpoVisto(id); }
    },
    libera,
    guaio: (m) => guaio('lancio', m),
  });
}

function mostraDisegno(ev) {
  if (!window.SB_DISEGNATI || !ev.disegno) { finito(); return; }
  const immagini = Array.isArray(ev.immagini) ? ev.immagini : [];
  (immagini.length ? window.SB_DISEGNATI.risorse(immagini) : Promise.resolve([])).catch(() => []).then((sp) => {
    if (immagini.length && sp.length < immagini.length) guaio('disegno', (immagini.length - sp.length) + ' immagini non arrivate: il disegno usa quelle arrivate, o quello di serie se non ne e\' arrivata nessuna');
    const tela = document.createElement('canvas');
    tela.className = 'disegnato';
    palcoSchermo.appendChild(tela);
    suonaAbbinato(ev);
    if (ev.suonoPreset && window.SUONI_PRESET) { try { window.SUONI_PRESET.suona(ev.suonoPreset, ev.volume); } catch (e) {  } }
    const ms = durataMs(ev, 5000);
    etichettaVolatile(ev.comando, Math.min(ms, 5000));
    let chiuso = false, ferma = null;
    const chiudi = () => {
      if (chiuso) return;
      chiuso = true;
      clearTimeout(scadenza);
      if (ferma) ferma();
      tela.remove();
      finito();
    };
    const scadenza = setTimeout(chiudi, ms + 2000);
    ferma = window.SB_DISEGNATI.anima(tela, ev.disegno, (Date.now() ^ Math.imul(++giroDisegno, 2654435761)) >>> 0, chiudi, sp);
  });
}

function mostraVideoChroma(ev) {
  const v = document.createElement('video');
  v.src = ev.url; v.autoplay = true; v.playsInline = true; v.volume = volume01(ev);
  const canvas = document.createElement('canvas');
  canvas.className = 'effetto';
  posizionaEffetto(canvas, ev.posizione);
  metti(canvas, ev);
  suonaAbbinato(ev);
  requestAnimationFrame(() => canvas.classList.add('dentro'));
  etichettaVolatile(ev.comando, 1800);
  let chiuso = false;
  const fermaScontorno = window.SB_SCONTORNO.scontorna(v, ev.chroma, canvas, { misurata: () => { if (canvas.parentNode === palco) posaEffetti(); } });
  let fermaTimer = null;
  const chiudi = () => {
    if (chiuso) return; chiuso = true;
    if (fermaTimer) fermaTimer();
    fermaScontorno();
    canvas.classList.remove('dentro');
    setTimeout(() => { try { v.pause(); } catch (e) {} togliEffetto(canvas); finito(); }, 320);
  };
  v.addEventListener('ended', chiudi);
  v.addEventListener('error', function () { guaio('video', 'il file non si apre: ' + String(v.src || '').split('?')[0]); chiudi(); });
  fermaTimer = reggiFinoAllaFine(v, 'video', chiudi, durataMs(ev, 8000) + 600);
  avvia(v, 'video');
}

function suona(ev) {
  suonaUrl(ev.url, volume01(ev), 'suono-effetto');
  etichettaVolatile(ev.comando, 1600);
}

function suonaPreset(ev) {
  try { window.SUONI_PRESET && window.SUONI_PRESET.suona(ev.preset, ev.volume); } catch (e) {  }
  etichettaVolatile(ev.comando, 1600, false);
}

function scrittaAccesa() { return mostra('scritta') && !!MIO.scritta && MIO.scritta.attivo !== false; }

function vestiScritta(el) {
  const st = (MIO.scritta && MIO.scritta.stile) || {};
  el.className = 'ovl-widget ovl-scritta dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna') + (el._dentro ? ' dentro' : '');
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null, '--font': fontDi(st) || null,
  });
}

function posaScritte() { posizionaContenitore(testi, MIO.xy.scritta, 'centro'); }

function mostraTesto(ev) {
  const t = String(ev.testo || '').slice(0, 400);
  if (!t || !scrittaAccesa()) return;
  const durata = durataMs(ev, 5000);
  lasciaPosto(testi, TESTI_MAX);
  const el = document.createElement('div');
  const corpo = document.createElement('div');
  corpo.className = 'scritta-corpo';
  corpo.textContent = t;
  el.appendChild(corpo);
  testi.appendChild(el);
  vestiScritta(el);
  posaScritte();
  requestAnimationFrame(() => { el._dentro = true; el.classList.add('dentro'); });
  setTimeout(() => {
    el._dentro = false;
    el.classList.remove('dentro');
    setTimeout(() => { el.remove(); posaScritte(); }, 320);
  }, durata);
}

function ridisegnaScritte() {
  if (!scrittaAccesa()) { testi.textContent = ''; return; }
  testi.querySelectorAll('.ovl-scritta').forEach(vestiScritta);
  posaScritte();
}

function walkonAcceso() { return mostra('walkon') && !!MIO.walkon && MIO.walkon.attivo !== false; }

function vestiWalkon(el) {
  const st = (MIO.walkon && MIO.walkon.stile) || {};
  el.className = 'ovl-widget ovl-walkon dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna') + (el._dentro ? ' dentro' : '');
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null, '--font': fontDi(st) || null,
  });
}

function posaWalkon() { posizionaContenitore(walkonBox, MIO.xy.walkon, 'basso-centro'); }

let walkonChiudi = null;
function mostraWalkon(ev) {
  if (!walkonBox || !walkonAcceso()) return;
  if (walkonChiudi) walkonChiudi(true);
  const m = ev.media || {};
  const vol = volume01(ev);
  const el = document.createElement('div');
  let medium = null, fermaScontorno = null, fermaTimer = null, chiuso = false;
  if (m.tipo === 'immagine' && m.url) {
    medium = document.createElement('img');
    medium.src = m.url; medium.alt = '';
  } else if (m.tipo === 'video' && m.url) {
    const v = document.createElement('video');
    v.src = m.url; v.autoplay = true; v.playsInline = true; v.volume = vol;
    if (m.chroma && m.chroma.colore && window.SB_SCONTORNO) {
      medium = document.createElement('canvas');
      fermaScontorno = window.SB_SCONTORNO.scontorna(v, m.chroma, medium, { misurata: posaWalkon });
    } else medium = v;
    v.addEventListener('error', function () { guaio('walkon-video', 'il file non si apre: ' + String(m.url).split('?')[0]); });
    avvia(v, 'walkon-video');
    medium._video = v;
  } else if (m.tipo === 'audio' && m.url) {
    suonaUrl(m.url, vol, 'walkon-audio');
  }
  if (medium) { medium.className = 'wo-media'; el.appendChild(medium); }
  if (m.suonoUrl) suonaUrl(m.suonoUrl, vol, 'walkon-suono');
  const sotto = document.createElement('div');
  sotto.className = 'wo-sotto';
  if (MIO.walkon.nome !== false && ev.nome) { const n = document.createElement('div'); n.className = 'wo-nome'; n.textContent = String(ev.nome).slice(0, 40); sotto.appendChild(n); }
  if (ev.testo) { const t = document.createElement('div'); t.className = 'wo-riga'; t.textContent = String(ev.testo).slice(0, 200); sotto.appendChild(t); }
  if (sotto.childNodes.length) el.appendChild(sotto);
  walkonBox.textContent = '';
  walkonBox.appendChild(el);
  vestiWalkon(el);
  posaWalkon();
  if (medium && medium.tagName === 'IMG') medium.addEventListener('load', posaWalkon, { once: true });
  requestAnimationFrame(() => { el._dentro = true; el.classList.add('dentro'); });
  const chiudi = (subito) => {
    if (chiuso) return; chiuso = true;
    if (walkonChiudi === chiudi) walkonChiudi = null;
    if (fermaTimer) fermaTimer();
    if (fermaScontorno) fermaScontorno();
    const v = medium && medium._video;
    el._dentro = false; el.classList.remove('dentro');
    setTimeout(() => { try { if (v) v.pause(); } catch (e) {} el.remove(); }, subito ? 0 : 320);
  };
  walkonChiudi = chiudi;
  const v = medium && medium._video;
  if (v) v.addEventListener('ended', () => chiudi());
  const t = setTimeout(chiudi, v ? Math.min(Number(ev.tetto) || TETTO_MEDIA_MS, TETTO_MEDIA_MS) : durataMs(ev, 6000));
  fermaTimer = () => clearTimeout(t);
}

function ridisegnaWalkon() {
  if (!walkonBox) return;
  if (!walkonAcceso()) { if (walkonChiudi) walkonChiudi(true); walkonBox.textContent = ''; return; }
  walkonBox.querySelectorAll('.ovl-walkon').forEach(vestiWalkon);
  posaWalkon();
}

let bossScena = null;
const BOSS_DANNI_MAX = 4;
const bossBox = document.getElementById('boss');

function bossAcceso() { return mostra('boss') && !!MIO.boss && MIO.boss.attivo !== false; }

function vestiBoss(carta) {
  const cfg = MIO.boss || {};
  const st = cfg.stile || {};
  carta.className = 'ovl-widget ovl-boss dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna') + (carta._stato ? ' ' + carta._stato : '');
  vestiElemento(carta, cfg, 'nessuna', 'boss');
}

function bossVita(vita) {
  const s = bossScena;
  if (!s) return;
  const v = Math.max(0, Math.min(s.vitaMax, Number(vita) || 0));
  s.carta.querySelector('.boss-barra').style.setProperty('--q', (v / s.vitaMax).toFixed(4));
  s.carta.querySelector('.boss-conto').textContent = v + ' / ' + s.vitaMax;
}

function bossVia() {
  if (bossBox) bossBox.textContent = '';
  bossScena = null;
}

function boss(ev) {
  if (!bossBox) return;
  if (ev.azione === 'arriva') {
    bossVia();
    if (!bossAcceso()) return;
    const carta = document.createElement('div');
    carta.innerHTML = '<div class="boss-corpo"><div class="boss-testa"><strong class="boss-nome"></strong><span class="boss-conto"></span></div>'
      + '<div class="boss-barra"><div class="boss-scia"></div><div class="boss-vita"></div></div>'
      + '<div class="boss-tempo"></div><div class="boss-fine"></div></div><div class="boss-danni"></div>';
    carta.querySelector('.boss-nome').textContent = String(ev.nome || '').slice(0, 80);
    const durata = Math.max(1, Number(ev.durata) || 90);
    const barraTempo = carta.querySelector('.boss-tempo');
    barraTempo.style.animationDuration = durata + 's';
    const trascorso = Math.max(0, Math.min(durata, Number(ev.trascorso) || 0));
    if (trascorso) barraTempo.style.animationDelay = '-' + trascorso + 's';
    bossBox.appendChild(carta);
    bossScena = { carta, vitaMax: Math.max(1, Number(ev.vitaMax) || 1), fine: Number(ev.fine) > 0 ? Number(ev.fine) : adesso() + (durata - trascorso) * 1000 };
    bossVita(ev.vita);
    vestiBoss(carta);
    return;
  }
  if (!bossScena) return;
  const { carta } = bossScena;
  if (ev.azione === 'colpo') {
    bossVita(ev.vita);
    carta.classList.remove('boss-colpito');
    void carta.offsetWidth;
    carta.classList.add('boss-colpito');
    const d = document.createElement('span');
    d.className = 'boss-danno';
    d.textContent = '\u2212' + Math.max(0, Number(ev.danno) || 0) + ' ' + String(ev.chi || '').slice(0, 25);
    const danni = carta.querySelector('.boss-danni');
    danni.prepend(d);
    while (danni.children.length > BOSS_DANNI_MAX) danni.lastElementChild.remove();
    setTimeout(() => d.remove(), 1200);
    return;
  }
  if (ev.azione === 'fine') {
    bossScena = null;
    carta.querySelector('.boss-tempo').style.animationPlayState = 'paused';
    carta.querySelector('.boss-fine').textContent = ev.vinto ? 'K.O.!' : 'FUGA!';
    carta._stato = ev.vinto ? 'boss-ko' : 'boss-fuga';
    carta.classList.add(carta._stato);
    try { window.SUONI_PRESET && window.SUONI_PRESET.suona(ev.vinto ? 'tada' : 'whoosh', ev.vinto ? 80 : 50); } catch (e) {  }
    setTimeout(() => { carta._stato += ' boss-via'; carta.classList.add('boss-via'); }, 2400);
    setTimeout(() => carta.remove(), 3100);
  }
}

const FINE_PERSA_MS = 15000;
const PEN_ANNULLATA_MS = 5000;

function riconciliaBoss(b) {
  if (!b) { if (bossScena) bossVia(); return; }
  if (!bossScena) {
    const durata = Math.max(1, Number(b.durata) || 90);
    boss({ azione: 'arriva', nome: b.nome, vita: b.vita, vitaMax: b.vitaMax, durata, fine: b.fine, trascorso: durata - Math.max(0, (Number(b.fine) - adesso()) / 1000) });
    return;
  }
  bossVita(b.vita);
}

function riconciliaPenitenze(lista, t) {
  if (!Array.isArray(lista)) return;
  const vive = {};
  for (const p of lista) if (p && p.id != null) vive[p.id] = p;
  for (const id of Object.keys(penCard)) {
    const card = penCard[id];
    if (vive[id] || card._finita || !vale('pen:' + id, t) || card._scadenza - adesso() <= PEN_ANNULLATA_MS) continue;
    clearInterval(card._orologio);
    card.remove();
    delete penCard[id];
  }
  for (const p of Object.values(vive)) {
    if (!vale('pen:' + p.id, t)) continue;
    if (!penCard[p.id]) penStart({ ...p, azione: 'start' });
    const num = penCard[p.id] && penCard[p.id].querySelector('.pen-num');
    if (num && p.count != null) num.textContent = String(p.count);
  }
}

const ARENA_FINE_PERSA_MS = 45000;

function scadonoDaSoli() {
  const ora = adesso();
  const d = ARENA.d;
  const persa = d && ((ARENA.finitaA && ora - ARENA.finitaA > ARENA_FINE_PERSA_MS)
    || (d.fase === 'iscrizioni' && d.fine && ora - d.fine > ARENA_FINE_PERSA_MS));
  if (persa) arena({ azione: 'nessuna' });
  if (bossScena && bossScena.fine && ora > bossScena.fine + FINE_PERSA_MS) bossVia();
  for (const id of Object.keys(penCard)) {
    const card = penCard[id];
    if (card._finita || !card._scadenza || ora <= card._scadenza + FINE_PERSA_MS) continue;
    clearInterval(card._orologio);
    card.remove();
    delete penCard[id];
  }
}

function ridisegnaBoss() {
  const carta = bossBox && bossBox.querySelector('.ovl-boss');
  if (!carta) return;
  if (!bossAcceso()) { bossVia(); return; }
  vestiBoss(carta);
}

const arenaBox = document.getElementById('arena');
const ARENA = { d: null, s: null, scarto: 0, carta: null, tela: null, veste: null, giro: 0, info: new Map(), vista: new Map(), bersagli: new Map(), avvio: null, lampi: [] };
const ARENA_PASSI_FOTOGRAMMA = 90;
const ARENA_AVVIO_MS = 450;

function arenaAcceso() { return mostra('arena') && !!MIO.arena && MIO.arena.attivo !== false; }

const oraArena = () => Date.now() - ARENA.scarto;

function vestiArena(carta) {
  const cfg = MIO.arena || {};
  const st = cfg.stile || {};
  carta.className = 'ovl-widget ovl-arena dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna') + (carta._via ? ' arena-via' : '');
  vestiElemento(carta, cfg, 'nessuna', 'arena');
  const cs = getComputedStyle(carta);
  ARENA.veste = { font: cs.fontFamily, testo: cs.color, accento: (cs.getPropertyValue('--acc') || '').trim() || '#f72fa7',
    nomi: cfg.nomi !== false, coloreChat: cfg.coloreChat !== false, bordo: cfg.bordo !== false };
}

function cartaArena() {
  if (ARENA.carta && ARENA.carta.isConnected && !ARENA.carta._via) return ARENA.carta;
  const carta = document.createElement('div');
  const tela = document.createElement('canvas');
  carta.appendChild(tela);
  arenaBox.appendChild(carta);
  ARENA.carta = carta;
  ARENA.tela = tela;
  vestiArena(carta);
  return carta;
}

function togliArena() {
  if (ARENA.carta) ARENA.carta.remove();
  ARENA.carta = null;
  ARENA.tela = null;
}

function arenaVia() {
  const carta = ARENA.carta;
  ARENA.carta = null;
  ARENA.tela = null;
  if (!carta) return;
  carta._via = true;
  carta.classList.add('arena-via');
  setTimeout(() => carta.remove(), 450);
}

function passoArena() {
  const d = ARENA.d;
  return Math.max(0, Math.floor((oraArena() - d.t0) * window.SB_ARENA.PASSO / 1000));
}

function arenaAnteprima() {
  const d = ARENA.d;
  if (!d || !window.SB_ARENA) return;
  const s = window.SB_ARENA.nuova('anteprima', d.lista.map((id) => ({ id })), d.regole);
  const T = window.SB_ARENA_TELA;
  ARENA.bersagli = new Map(s.corpi.map((c) => [c.id, T ? T.posaIscrizioni(c, s.regole.raggio) : { x: c.x, y: c.y }]));
  for (const [id, b] of ARENA.bersagli) if (!ARENA.vista.has(id)) ARENA.vista.set(id, { x: b.x, y: b.y });
}

function arenaBattaglia(ev) {
  const A = window.SB_ARENA;
  const lista = (ev.combattenti || []).map((c) => String(c.id));
  for (const c of ev.combattenti || []) ARENA.info.set(String(c.id), c);
  ARENA.d = { fase: 'battaglia', seme: String(ev.seme), t0: Number(ev.t0) || 0, regole: A.regole(ev.regole), lista };
  ARENA.s = A.nuova(ARENA.d.seme, lista.map((id) => ({ id, oggetti: ARENA.info.get(id)?.oggetti || [] })), ARENA.d.regole);
  ARENA.avvio = new Map();
  for (const c of ARENA.s.corpi) {
    const v = ARENA.vista.get(c.id);
    if (v) ARENA.avvio.set(c.id, { dx: v.x - c.x, dy: v.y - c.y });
  }
  ARENA.lampi.length = 0;
}

function arenaVittoria(ev) {
  if (!ARENA.d || !ARENA.s) return;
  window.SB_ARENA.corri(ARENA.s, Infinity);
  ARENA.d.fase = 'vittoria';
  ARENA.d.esito = ev.esito || null;
}

function arena(ev) {
  if (!window.SB_ARENA) return;
  const a = ev.azione;
  if (a === 'nessuna' && !ARENA.d && !ARENA.carta) return;
  if (a === 'fine' || a === 'annullata' || a === 'nessuna') {
    ARENA.finitaA = 0;
    ARENA.d = null; ARENA.s = null; ARENA.vista.clear(); ARENA.bersagli.clear(); ARENA.info.clear(); ARENA.lampi.length = 0;
    arenaVia();
    return;
  }
  if (Number.isFinite(Number(ev.ora))) { ARENA.scarto = Date.now() - Number(ev.ora); campioneOra(ev.ora); }
  if (a === 'iscrizioni' || a === 'battaglia' || a === 'stato') ARENA.finitaA = 0;
  if (a === 'iscrizioni' || (a === 'stato' && ev.fase === 'iscrizioni')) {
    ARENA.info = new Map();
    ARENA.vista.clear();
    ARENA.s = null;
    const lista = [];
    for (const c of ev.combattenti || []) { lista.push(String(c.id)); ARENA.info.set(String(c.id), c); }
    ARENA.d = { fase: 'iscrizioni', righe: Array.isArray(ev.righe) ? ev.righe : [], aperta: Number(ev.aperta) || Number(ev.ora) || 0,
      fine: Number(ev.fineIscrizioni) || 0, regole: window.SB_ARENA.regole(ev.regole), lista };
    arenaAnteprima();
  } else if (a === 'entra') {
    const c = ev.combattente;
    if (!ARENA.d || ARENA.d.fase !== 'iscrizioni' || !c) return;
    const id = String(c.id);
    if (!ARENA.info.has(id)) ARENA.d.lista.push(id);
    ARENA.info.set(id, c);
    arenaAnteprima();
  } else if (a === 'battaglia') {
    arenaBattaglia(ev);
  } else if (a === 'vittoria') {
    arenaVittoria(ev);
  } else if (a === 'stato' && (ev.fase === 'battaglia' || ev.fase === 'vittoria')) {
    ARENA.info = new Map();
    arenaBattaglia(ev);
    ARENA.avvio = null;
    if (ev.fase === 'vittoria') arenaVittoria(ev);
    else window.SB_ARENA.corri(ARENA.s, passoArena());
  }
  arenaGira();
}

function arenaGira() {
  if (ARENA.giro || !ARENA.d) return;
  ARENA.giro = requestAnimationFrame(arenaFotogramma);
}

function misuraTelaArena(tela) {
  const w = tela.offsetWidth || 1;
  const b = tela.getBoundingClientRect();
  const scala = b.width > 0 ? b.width / w : 1;
  const W = Math.max(50, Math.min(4000, Math.round(w * scala * (window.devicePixelRatio || 1))));
  const T = window.SB_ARENA_TELA;
  const H = Math.round(W * T.TH / T.TW);
  if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
}

function lampiArena(eventi, ora) {
  for (const e of eventi) {
    if (e.tipo === 'colpo') ARENA.lampi.push({ tipo: 'colpo', x: e.x, y: e.y, da: ora, dura: 320 });
    else if (e.tipo === 'eliminato') {
      const c = ARENA.s.corpi.find((x) => x.id === e.chi);
      if (c) ARENA.lampi.push({ tipo: 'eliminato', x: c.x, y: c.y, r: ARENA.s.regole.raggio, colore: (ARENA.info.get(e.chi) || {}).colore || '', da: ora, dura: 650 });
    }
  }
}

function arenaFotogramma() {
  ARENA.giro = 0;
  const d = ARENA.d;
  const A = window.SB_ARENA, T = window.SB_ARENA_TELA;
  if (!d || !A || !T) return;
  if (!arenaAcceso()) { togliArena(); return; }
  cartaArena();
  const tela = ARENA.tela;
  misuraTelaArena(tela);
  const ora = oraArena();
  let sc = null;
  let ancora = true;
  if (d.fase === 'iscrizioni') {
    const R = d.regole;
    const corpi = [];
    for (const id of d.lista) {
      const b = ARENA.bersagli.get(id);
      const v = ARENA.vista.get(id);
      if (!b || !v) continue;
      v.x += (b.x - v.x) * 0.18;
      v.y += (b.y - v.y) * 0.18;
      const c = ARENA.info.get(id) || {};
      corpi.push({ id, x: v.x, y: v.y, r: R.raggio, vita: 1, max: 1, oggetti: [], uccisioni: 0, corona: false, nome: c.nome || id, colore: c.colore || '', emote: c.emote || null });
    }
    const durata = Math.max(1, d.fine - d.aperta);
    sc = { corpi, righe: d.righe, tempo: (d.fine - ora) / durata };
  } else if (ARENA.s) {
    const s = ARENA.s;
    const obiettivo = passoArena();
    const vicino = obiettivo - s.passo <= ARENA_PASSI_FOTOGRAMMA;
    const fino = Math.min(obiettivo, s.passo + ARENA_PASSI_FOTOGRAMMA);
    while (!s.fine && s.passo < fino) {
      const eventi = A.passo(s);
      if (vicino && eventi.length) lampiArena(eventi, ora);
    }
    if (s.fine && !ARENA.finitaA) ARENA.finitaA = adesso();
    const q = s.fine || s.passo < obiettivo ? 1 : Math.max(0, Math.min(1, (ora - d.t0) * A.PASSO / 1000 - s.passo));
    sc = T.scenaDi(s, ARENA.info, q);
    const trascorso = ora - d.t0;
    if (ARENA.avvio && trascorso < ARENA_AVVIO_MS) {
      const k = 1 - Math.max(0, trascorso) / ARENA_AVVIO_MS;
      for (const c of sc.corpi) { const o = ARENA.avvio.get(c.id); if (o) { c.x += o.dx * k; c.y += o.dy * k; } }
    }
    ARENA.lampi = ARENA.lampi.filter((l) => ora - l.da < l.dura);
    sc.lampi = ARENA.lampi.map((l) => ({ ...l, t: (ora - l.da) / l.dura }));
    if (d.fase === 'vittoria' && d.esito) {
      const w = ARENA.info.get(String(d.esito.vincitore)) || {};
      const r = (d.esito.classifica || []).find((x) => x.id === d.esito.vincitore) || {};
      sc.vincitore = { nome: w.nome || d.esito.vincitore, colore: w.colore || '', emote: w.emote || null, uccisioni: r.uccisioni || 0,
        corona: d.esito.corona != null && d.esito.corona === d.esito.vincitore, motto: d.esito.motto || '' };
      ancora = ARENA.lampi.length > 0;
    }
  }
  T.disegna(tela, sc, ARENA.veste, arenaGira);
  if (ancora) ARENA.giro = requestAnimationFrame(arenaFotogramma);
}

function ridisegnaArena() {
  if (!ARENA.d) return;
  if (!arenaAcceso()) { togliArena(); return; }
  if (ARENA.carta) vestiArena(ARENA.carta);
  arenaGira();
}

const penCard = {};

function penitenza(ev) {
  if (ev.azione === 'start') penStart(ev);
  else if (ev.azione === 'hit') penHit(ev);
  else if (ev.azione === 'end') penEnd(ev);
}

function penPosa() { posizionaContenitore(penBox, MIO.xy.pen, penBox._angolo || 'alto-destra'); }

function penStart(ev) {
  penBox._angolo = ev.posizione || 'alto-destra';
  if (ev.colore) penBox.style.setProperty('--pen-colore', ev.colore);
  const parola = String(ev.valore || '').toUpperCase();
  const eti = ev.modo === 'solo' ? 'dì solo' : 'vietata';
  const card = document.createElement('div');
  card.className = 'pen-card';
  card.innerHTML = '<span class="pen-parola"><small>' + eti + '</small>' + escHtml(parola) + '</span><span class="pen-num">0</span><span class="pen-tempo"></span>';
  penBox.appendChild(card);
  penCard[ev.id] = card;
  const scadenza = Number(ev.fine) > adesso() ? Number(ev.fine) : adesso() + Math.max(0.5, Number(ev.durata) || 2) * 60000;
  card._scadenza = scadenza;
  const tempo = card.querySelector('.pen-tempo');
  const batti = () => { tempo.textContent = oreMinSec(scadenza - oraScena()); };
  batti();
  card._orologio = setInterval(batti, 1000);
  penPosa();
  requestAnimationFrame(() => card.classList.add('dentro'));
}

function penHit(ev) {
  const card = penCard[ev.id];
  if (!card) return;
  const num = card.querySelector('.pen-num');
  if (num) num.textContent = String(ev.count);
  card.classList.remove('colpito');
  void card.offsetWidth;
  card.classList.add('colpito');
  const piu = document.createElement('div');
  piu.className = 'pen-piu';
  piu.textContent = '+' + (ev.inc || 1);
  card.appendChild(piu);
  setTimeout(() => piu.remove(), 1000);
  penPosa();
}

function penEnd(ev) {
  const card = penCard[ev.id];
  if (!card) return;
  const esito = ev.count > 0
    ? 'PENITENZA: ' + escHtml(String(ev.penitenza || '')) + (ev.count > 1 ? ' ×' + ev.count : '')
    : 'Salvo!';
  clearInterval(card._orologio);
  card._finita = true;
  card.innerHTML = '<span class="pen-esito">' + esito + '</span>';
  penPosa();
  setTimeout(() => {
    card.classList.remove('dentro');
    setTimeout(() => { card.remove(); delete penCard[ev.id]; }, 400);
  }, ev.count > 0 ? 6000 : 2500);
}

const VERSO = /[\u202A-\u202E\u2066-\u2069]/g;
function senzaVerso(s) { return String(s).replace(VERSO, ''); }

function escHtml(s) {
  return senzaVerso(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const codaAlert = [];
let alertOccupato = false;
const ALERT_ICO = {
  follow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  sub: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 15.09 8.26 22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
  cheer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m13 2-3 7h5l-3 7"/><circle cx="12" cy="12" r="9"/></svg>',
  kicks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 7.5v9"/><path d="m15 7.5-5.5 4.5 5.5 4.5"/></svg>',
  raid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
  donazione: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h15v7a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M7 4v1M11 3v2M15 4v1"/></svg>',
};

const FONT = { sistema: 'var(--font-sistema)', rotondo: 'var(--font-rotondo)', condensato: 'var(--font-condensato)', mono: 'var(--font-mono)', serif: 'var(--font-serif)', manga: 'var(--font-manga)' };

const _gfont = new Set();
function caricaFontGoogle(nome) {
  const n = String(nome || '').trim();
  if (!n) return null;
  if (!_gfont.has(n.toLowerCase())) {
    _gfont.add(n.toLowerCase());
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(n).replace(/%20/g, '+') + '&display=swap';
    document.head.appendChild(l);
  }
  return "'" + n + "', var(--font-sistema)";
}
const _mieiFont = new Set();
function montaFontMio(nome, url) {
  if (!nome || !url || _mieiFont.has(nome)) return;
  _mieiFont.add(nome);
  const st = document.createElement('style');
  st.textContent = '@font-face{font-family:"' + nome + '";src:url("' + url + '");font-display:swap}';
  document.head.appendChild(st);
}
const fontDi = (st) => {
  const f = String((st || {}).font || '');
  if (f.startsWith('mio:')) return '"' + f.slice(4) + '", var(--font-sistema)';
  return st && st.googleFont ? caricaFontGoogle(st.googleFont) : (FONT[f] || null);
};

function applicaVars(el, vars) { for (const k in vars) { if (vars[k] != null && vars[k] !== '') el.style.setProperty(k, String(vars[k])); else el.style.removeProperty(k); } }

function trasformaXY(xy) {
  const s = (Number(xy.s) || 100) / 100, r = Number(xy.r) || 0;
  return 'translate(' + tiraXY(xy.x, s) + '%,' + tiraXY(xy.y, s) + '%) scale(' + s + ') rotate(' + r + 'deg)';
}

function posizionaContenitore(el, xy, corner) {
  if (xy && xy.x != null) {
    el.className = '';
    if (window.SB_RIQUADRO.e(xy)) { window.SB_RIQUADRO.posa(el, xy, { chat: el === chatBox || el === muroBox }); return; }
    window.SB_RIQUADRO.togli(el);
    el.style.left = xy.x + '%'; el.style.top = xy.y + '%';
    el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.width = 'max-content';
    el.style.transform = trasformaXY(xy);
  } else {
    window.SB_RIQUADRO.togli(el);
    el.className = corner;
    el.style.left = el.style.top = el.style.right = el.style.bottom = el.style.width = el.style.transform = '';
  }
}

const FOLLOW_VECCHIO_MS = 90000;
function alert(ev) { if (!mostra('alert')) return; ev._arrivo = Date.now(); codaAlert.push(ev); mostraAlertProssimo(); }

function fermaFollow() {
  for (let i = codaAlert.length - 1; i >= 0; i--) if (codaAlert[i].scudo === true) codaAlert.splice(i, 1);
  for (let i = codaVisiva.length - 1; i >= 0; i--) if (codaVisiva[i].scudo === true) codaVisiva.splice(i, 1);
}

function prossimoAlert() {
  const ora = Date.now();
  while (codaAlert.length) {
    const ev = codaAlert.shift();
    if (ev.kind === 'follow' && ora - (ev._arrivo || ora) > FOLLOW_VECCHIO_MS) continue;
    return ev;
  }
  return null;
}

function liberaAlert() { alertOccupato = false; setTimeout(mostraAlertProssimo, 250); }

const _AX = {
  forma: ['carta', 'pillola', 'squadrata', 'taglio', 'insegna', 'esagono', 'nastro', 'fumetto'],
  materia: ['piatta', 'sfumata', 'vetro', 'carta', 'neon', 'crt', 'griglia'],
  cornice: ['linea', 'nessuna', 'spessa', 'angoli', 'barra'],
  comp: ['colonna', 'riga', 'riga-inv', 'sovrapposta'],
};
function classiIdentita(st, corniceDef) {
  const p = (k, v, d) => 'forma' === k || 'materia' === k || 'cornice' === k
    ? k + '-' + (_AX[k].indexOf(v) >= 0 ? v : d) : '';
  st = st || {};
  return [p('forma', st.forma, 'carta'), p('materia', st.materia, 'piatta'),
    p('cornice', st.cornice, corniceDef || 'linea')].join(' ');
}
function classeComp(st) {
  const v = (st || {}).composizione;
  return 'comp-' + (_AX.comp.indexOf(v) >= 0 ? v : 'colonna');
}

function mostraAlertProssimo() {
  if (alertOccupato) return;
  const ev = prossimoAlert();
  if (!ev) return;
  alertOccupato = true;
  try { disegnaAlert(ev); } catch (e) {
    guaio('alert-rotto', String(e && e.message || e));
    alertBox.querySelectorAll('.alert-card:not(.dentro)').forEach((c) => c.remove());
    liberaAlert();
  }
}

function disegnaAlert(ev) {

  const st = MIO.stile.alert || ev.stile || {};
  const card = document.createElement('div');
  if (ev.chi) card.dataset.chi = ev.chi;
  card.className = 'alert-card anim-' + (st.animazione || 'slide') + (st.glow ? ' glow' : '') + (st.icona === false ? ' senza-ico' : '')
    + (st.evidenziaNome === false ? ' senza-evid' : '') + ' maiusc-' + (st.maiuscolo || 'no')
    + ' ' + classiIdentita(st) + ' ' + classeComp(st);
  applicaVars(card, {
    '--acc': ev.colore, '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null,
    '--fg': st.testo, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null,
    '--bordo-px': st.bordoSpessore != null ? st.bordoSpessore + 'px' : null,
    '--size': st.dimTesto != null ? st.dimTesto + 'px' : null, '--font': fontDi(st) || null,
    '--dim-ico': (st.dimIcona != null ? st.dimIcona : 46) + 'px',
    '--peso': String(st.peso || '700'),
    '--spaz': (Number(st.spaziatura) || 0) + 'px',
    '--ombra-testo': st.ombraTesto === false ? 'none' : '0 2px 10px rgba(0,0,0,.45)',
  });
  const testoHtml = escHtml(ev.testo || '').replace(/^(\S+)/, '<b><bdi>$1</bdi></b>');

  let mediaHtml = '';
  if (ev.mediaUrl) {
    mediaHtml = ev.mediaTipo === 'video'
      ? '<video class="alert-media" src="' + escHtml(ev.mediaUrl) + '" autoplay playsinline></video>'
      : '<img class="alert-media" src="' + escHtml(ev.mediaUrl) + '">';
  }
  const libro = window.ICONE_OVL;
  const icoScelta = ev.icona === '' ? ''
    : (ev.iconaUrl ? '<img src="' + escHtml(ev.iconaUrl) + '" alt="">'
      : (libro && ev.icona ? libro.svg(ev.icona) : (ALERT_ICO[ev.kind] || ALERT_ICO.follow)));
  card.innerHTML = mediaHtml + '<div class="alert-ico">' + icoScelta + '</div><div class="alert-testo">' + testoHtml + '</div>';
  alertBox.appendChild(card);
  posizionaContenitore(alertBox, MIO.xy.alert || ev.xy, ev.posizione || 'alto-centro');
  const vol01 = volume01(ev);
  const vid = card.querySelector('video.alert-media'); if (vid) { try { vid.volume = vol01; } catch (e) {  } }
  requestAnimationFrame(() => card.classList.add('dentro'));

  try {
    if (ev.suonoUrl) suonaUrl(ev.suonoUrl, vol01, 'suono-alert');
    else if (ev.suono && window.SUONI_PRESET) window.SUONI_PRESET.suona(ev.suono, ev.volume);
  } catch (e) {  }
  const durata = Math.max(2000, Number(ev.durata) || 6000);
  const via = setTimeout(() => {
    card.togliSubito = null;
    card.classList.remove('dentro');
    setTimeout(() => { card.remove(); liberaAlert(); }, 450);
  }, durata);
  card.togliSubito = () => { clearTimeout(via); card.remove(); liberaAlert(); };
}

let EMOTE = {};
let _emoteRiprova = null;
async function caricaEmote() {
  clearTimeout(_emoteRiprova);
  let intera = false;
  try {
    const r = await fetch('/overlay/' + encodeURIComponent(login) + '/emotes' + location.search);
    if (r.ok) {
      const m = await r.json();
      intera = r.headers.get('X-Emote-Intera') !== '0';
      if (m && typeof m === 'object') EMOTE = intera ? m : { ...EMOTE, ...m };
    }
  } catch (e) {  }
  if (!intera) _emoteRiprova = setTimeout(caricaEmote, 60 * 1000);
}

let BADGE = {};
let _badgeRiprova = null;
async function caricaBadge() {
  clearTimeout(_badgeRiprova);
  let presi = false;
  try {
    const r = await fetch('/overlay/' + encodeURIComponent(login) + '/badges' + location.search);
    if (r.ok) { const m = await r.json(); if (m && typeof m === 'object') { BADGE = m; presi = true; } }
  } catch (e) {  }
  if (!presi) _badgeRiprova = setTimeout(caricaBadge, 60 * 1000);
}

function aggiungiStemmi(riga, ev) {
  const img = (src, alt) => {
    if (!src) return;
    const i = document.createElement('img');
    i.className = 'chat-badge'; i.alt = ''; i.decoding = 'async';
    i.referrerPolicy = 'no-referrer';
    i.title = alt || '';
    i.addEventListener('error', () => { i.remove(); }, { once: true });
    i.src = src;
    riga.appendChild(i);
  };
  if (ev.badges) for (const b of String(ev.badges).split(',')) { const u = BADGE[b.trim()]; if (u) img(u, b); }
  if (Array.isArray(ev.stemmiKick)) for (const t of ev.stemmiKick) { if (STEMMA_KICK[t]) disegna(riga, STEMMA_KICK[t], 'chat-badge chat-stemma stemma-' + t); }
  if (ev.badge7tv) img(ev.badge7tv, '7tv');
}

const STEMMA_KICK = {
  broadcaster: [['path', { d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z' }], ['path', { d: 'M19 10v2a7 7 0 0 1-14 0v-2' }], ['line', { x1: '12', y1: '19', x2: '12', y2: '22' }]],
  moderator: [['polyline', { points: '14.5 17.5 3 6 3 3 6 3 17.5 14.5' }], ['line', { x1: '13', y1: '19', x2: '19', y2: '13' }], ['line', { x1: '16', y1: '16', x2: '20', y2: '20' }], ['line', { x1: '19', y1: '21', x2: '21', y2: '19' }]],
  vip: [['path', { d: 'M6 3h12l4 6-10 13L2 9z' }], ['path', { d: 'M2 9h20' }], ['path', { d: 'M11 3 8 9l4 13 4-13-3-6' }]],
  og: [['path', { d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z' }]],
  founder: [['path', { d: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z' }], ['line', { x1: '4', y1: '22', x2: '4', y2: '15' }]],
  subscriber: [['polygon', { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' }]],
  sub_gifter: [['rect', { x: '3', y: '8', width: '18', height: '4', rx: '1' }], ['path', { d: 'M12 8v13' }], ['path', { d: 'M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7' }], ['path', { d: 'M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5' }]],
  verified: [['circle', { cx: '12', cy: '12', r: '10' }], ['path', { d: 'm9 12 2 2 4-4' }]],
};

function emoteUrl(mappa, nome) {
  return mappa && Object.prototype.hasOwnProperty.call(mappa, nome) && typeof mappa[nome] === 'string' ? mappa[nome] : '';
}

function testoConEmote(riga, testo, extra) {
  const pezzi = String(testo || '').split(/(\s+)/);
  for (const p of pezzi) {

    const url = p && (emoteUrl(EMOTE, p) || emoteUrl(extra, p));
    if (url) {
      const img = document.createElement('img');
      img.className = 'emote';
      img.alt = '';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.title = p;
      img.addEventListener('error', () => { img.replaceWith(document.createTextNode(p)); }, { once: true });
      img.src = url;
      riga.appendChild(img);
    } else if (p) {
      riga.appendChild(document.createTextNode(p));
    }
  }
}

const SEGNO_DA = {
  twitch: [['rect', { width: '20', height: '15', x: '2', y: '7', rx: '2' }], ['polyline', { points: '17 2 12 7 7 2' }]],
  kick: [['path', { d: 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z' }]],
};
const SVGNS = 'http://www.w3.org/2000/svg';

const CORONA = [['path', { d: 'M3 18h18l-1.2-9.6-4.3 3.2L12 5.4l-3.5 6.2-4.3-3.2z' }]];

function disegna(riga, pezzi, classe) {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('class', classe);
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '2');
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  for (const [tag, attr] of pezzi) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attr) e.setAttribute(k, attr[k]);
    s.appendChild(e);
  }
  riga.appendChild(s);
}

function segnaOrigine(riga, da) {
  const pezzi = SEGNO_DA[da];
  if (pezzi) disegna(riga, pezzi, 'chat-da');
}

const chatPosa = { xy: null, posizione: 'basso-sinistra', stile: null };

function posaChat(st) {
  posizionaContenitore(chatBox, MIO.xy.chat || chatPosa.xy, chatPosa.posizione);
  if (st.larghezza && !chatBox.classList.contains('riquadro')) chatBox.style.maxWidth = st.larghezza + 'vw';
}

function vestiRigaChat(riga, st) {
  const tieni = ['dentro', 'uscita'].filter((c) => riga.classList.contains(c));
  riga.className = 'chat-riga dim-' + (st.dim || 'media') + ' anim-' + (st.animazione || 'slide') + (st.ombra !== false ? ' ombra' : '') + (st.grassettoUser !== false ? ' user-bold' : '')
    + ' maiusc-' + (st.maiuscolo || 'no') + ' ' + classiIdentita(st, 'nessuna');
  for (const c of tieni) riga.classList.add(c);
  applicaVars(riga, { '--peso': String(st.peso || '700'), '--spaz': (Number(st.spaziatura) || 0) + 'px',
    '--ombra-testo': st.ombraTesto === true ? '0 2px 8px rgba(0,0,0,.6)' : 'none' });
  applicaVars(riga, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null,
    '--fg': st.testo, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null, '--font': fontDi(st) || null,
  });
}

function ridisegnaChat() {
  if (!mostra('chat')) { chatBox.textContent = ''; return; }
  for (const r of [...chatBox.querySelectorAll('.chat-riga')]) if (!mostra('chat:' + (r.dataset.da || 'twitch'))) r.remove();
  if (!chatBox.children.length) return;
  const st = MIO.stile.chat || chatPosa.stile || {};
  posaChat(st);
  chatBox.querySelectorAll('.chat-riga').forEach((r) => vestiRigaChat(r, st));
  if (chatBox.classList.contains('riquadro')) window.SB_RIQUADRO.ritaglia(chatBox);
}

function chat(ev) {
  if (!mostra('chat')) return;
  const da = String(ev.piattaforma || 'twitch').toLowerCase();
  if (!mostra('chat:' + da)) return;
  const st = MIO.stile.chat || ev.stile || {};
  chatPosa.xy = ev.xy || null;
  chatPosa.posizione = ev.posizione || 'basso-sinistra';
  chatPosa.stile = ev.stile || null;
  posaChat(st);
  const destra = !ev.xy && /destra/.test(ev.posizione || '');
  const riga = document.createElement('div');
  Object.assign(riga.dataset, { da, mid: ev.mid || '', chi: ev.chi || '', uid: ev.uid || '' });
  vestiRigaChat(riga, st);
  if (destra) riga.style.transform = 'translateX(10px)';
  if (st.segnaDaDove) segnaOrigine(riga, da);
  aggiungiStemmi(riga, ev);
  if (ev.corona) disegna(riga, CORONA, 'chat-corona');
  const u = document.createElement('span');
  u.className = 'chat-user';
  u.textContent = senzaVerso(ev.user || '');

  const cu = (st.username && st.username !== 'twitch') ? st.username : ev.colore;
  if (cu) u.style.color = cu;
  riga.appendChild(u);
  testoConEmote(riga, senzaVerso(ev.testo || ''), ev.emotiTwitch);
  chatBox.appendChild(riga);
  requestAnimationFrame(() => { riga.style.transform = ''; riga.classList.add('dentro'); });
  const max = Math.max(1, Number(ev.max) || 8);
  while (chatBox.children.length > max) chatBox.firstChild.remove();
  if (chatBox.classList.contains('riquadro')) window.SB_RIQUADRO.ritaglia(chatBox);
  const fade = Math.max(0, Number(ev.fadeSec) || 0);
  if (fade > 0) setTimeout(() => {
    riga.classList.add('uscita');
    setTimeout(() => riga.remove(), 400);
  }, fade * 1000);
}

function chatTolta(ev) {
  for (const riga of [...chatBox.children]) if (window.SB_FLUSSO.tolta(ev, riga.dataset)) riga.remove();
  if (ev.cosa !== 'ban' || !ev.chi) return;
  for (let i = codaAlert.length - 1; i >= 0; i--) if (codaAlert[i].chi === ev.chi) codaAlert.splice(i, 1);
  for (const card of [...alertBox.children]) if (card.dataset.chi === ev.chi) card.togliSubito?.();
}

const WIDGET_ICO = {
  ultimoFollower: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  ultimoSub: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 15.09 8.26 22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
};
const wboxes = {};
document.querySelectorAll('.wbox').forEach((b) => { wboxes[b.dataset.ang] = b; });
const widgetEl = {};

function widget(id, cfg, valore) {
  cfg = cfg || {};

  if (!cfg.attivo) { if (widgetEl[id]) { widgetEl[id].remove(); delete widgetEl[id]; } return; }
  const ang = cfg.posizione || 'basso-destra';
  let el = widgetEl[id];
  if (!el) {
    el = document.createElement('div');
    el.className = 'ovl-widget';
    el.innerHTML = '<span class="w-ico"></span><span class="w-testo"></span>';
    widgetEl[id] = el;
  }
  posa(wboxes[ang] || wboxes['basso-destra'], el);
  const st = cfg.stile || {};
  el.className = 'ovl-widget dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna');
  applicaVars(el, { '--dim-ico': (st.dimIcona != null ? st.dimIcona : 20) + 'px' });
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null, '--font': fontDi(st) || null,
  });
  const libroW = window.ICONE_OVL;
  el.querySelector('.w-ico').innerHTML = st.icona === '' ? ''
    : (cfg.iconaUrl ? '<img src="' + escHtml(cfg.iconaUrl) + '" alt="">'
      : (libroW && st.icona ? libroW.svg(st.icona) : (WIDGET_ICO[id] || '')));
  const tpl = cfg.testo || '{nome}';
  el.querySelector('.w-testo').innerHTML = escHtml(tpl).replace(/\{nome\}/g, '<b>' + escHtml(valore || '—') + '</b>');
  posaElemento(el, id === 'ultimoSub' ? 'ws' : 'wf', cfg);
}

function etichettaAccesa() { return mostra('etichetta') && !!MIO.etichetta && MIO.etichetta.attivo !== false; }

function vestiEtichetta(el) {
  const st = (MIO.etichetta && MIO.etichetta.stile) || {};
  el.className = 'ovl-widget ovl-etichetta dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna') + (el._dentro ? ' dentro' : '');
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null, '--font': fontDi(st) || null,
  });
}

function posaEtichette() { posizionaContenitore(etichette, MIO.xy.etichetta, 'basso-centro'); }

const ETICHETTE_MAX = 4;
const TESTI_MAX = 3;
function lasciaPosto(box, max) {
  const vivi = [...box.children].filter((n) => !n._via);
  for (const n of vivi.slice(0, Math.max(0, vivi.length - max + 1))) {
    n._via = true;
    n._dentro = false;
    n.classList.remove('dentro');
    setTimeout(() => n.remove(), 300);
  }
}

function etichettaVolatile(comando, durata, conPrefisso = true) {
  if (!comando || !etichettaAccesa()) return;
  lasciaPosto(etichette, ETICHETTE_MAX);
  const el = document.createElement('div');
  el.textContent = (conPrefisso ? '!' : '') + comando;
  etichette.appendChild(el);
  vestiEtichetta(el);
  posaEtichette();
  requestAnimationFrame(() => { el._dentro = true; el.classList.add('dentro'); });
  setTimeout(() => {
    el._dentro = false;
    el.classList.remove('dentro');
    setTimeout(() => { el.remove(); posaEtichette(); }, 300);
  }, Math.max(800, durata));
}

function invitoAcceso() { return mostra('invito') && !!MIO.invito && MIO.invito.attivo !== false && MIO.invito.acceso === true && !!MIO.invito.testo; }

function vestiInvito(el) {
  const st = (MIO.invito && MIO.invito.stile) || {};
  el.className = 'ovl-widget ovl-invito dentro dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna');
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null, '--font': fontDi(st) || null,
  });
}

function posaInvito() { posizionaContenitore(invitoBox, MIO.xy.invito, 'basso-centro'); }

function disegnaInvito() {
  if (!invitoBox) return;
  if (!invitoAcceso()) { invitoBox.textContent = ''; return; }
  let el = invitoBox.querySelector('.ovl-invito');
  if (!el) { el = document.createElement('div'); invitoBox.appendChild(el); }
  el.textContent = MIO.invito.testo;
  vestiInvito(el);
  posaInvito();
}

function ridisegnaEtichette() {
  if (!etichettaAccesa()) { etichette.textContent = ''; return; }
  etichette.querySelectorAll('.ovl-etichetta').forEach(vestiEtichetta);
  posaEtichette();
}

const MURO = { chiave: '', combo: null, coda: null, aperte: new Map(), esplosioni: [], esplode: false, giro: 0, trenoFino: 0 };

function muroAcceso() { return mostra('muro') && !!MIO.muro && MIO.muro.attivo === true; }

function posaMuro() {
  const xy = MIO.xy.muro;
  posizionaContenitore(muroBox, window.SB_RIQUADRO.e(xy) ? xy : null, 'schermo');
}

function areaMuro() { return { w: muroBox.clientWidth || window.innerWidth, h: muroBox.clientHeight || window.innerHeight }; }

function trenoInCorso() { const t = MIO.trenoStato; const ora = adesso(); return MURO.trenoFino > ora || !!(t && !t.finito && Number(t.scade) > ora); }
function arcobalenoOra() { const a = MIO.muro && MIO.muro.arcobaleno; return a === 'sempre' || (a === 'treno' && trenoInCorso()); }

function vesteMuro() { return { ombra: MIO.muro.ombra !== false, arcobaleno: arcobalenoOra() }; }

function lanciaEmote(e) {
  const q = MURO.coda;
  window.SB_MURO.lancia(muroBox, e, MIO.muro, vesteMuro(), () => {
    if (MURO.coda !== q || !q) return;
    const dopo = q.esce(Date.now());
    if (dopo && muroAcceso()) lanciaEmote(dopo);
  });
}

function entraEmote(e, ora) {
  if (!MURO.coda) return;
  if (MURO.coda.entra(e, ora).parti) lanciaEmote(e);
}

function apriCombo(e, n) {
  const c = MIO.muro;
  const area = areaMuro();
  const s = window.SB_MURO.lato(area, { ...c, varia: 0 }, Math.random);
  const kmax = Math.max(1, Math.min((Number(c.combo.massimo) || 300) / 100, (0.9 * Math.min(area.w, area.h)) / s));
  const m = (s * kmax) / 2;
  const x = m + Math.random() * Math.max(0, area.w - 2 * m);
  const y = m + Math.random() * Math.max(0, area.h - 2 * m);
  const el = window.SB_MURO.nodo(e, s, vesteMuro());
  el.classList.add('muro-combo');
  el.style.transform = 'translate(' + (x - s / 2) + 'px,' + (y - s / 2) + 'px) scale(0)';
  const conta = document.createElement('b');
  conta.className = 'muro-conta';
  conta.style.fontSize = Math.round(s * 0.34) + 'px';
  if (c.combo.contatore === false) conta.hidden = true;
  el.appendChild(conta);
  muroBox.appendChild(el);
  MURO.aperte.set(e.nome, { el, conta, s, x, y, kmax, soglia: MURO.combo.soglia, n: 0 });
  requestAnimationFrame(() => cresciCombo(e.nome, n));
}

function cresciCombo(nome, n) {
  const v = MURO.aperte.get(nome);
  if (!v) return;
  v.n = Math.max(v.n, n);
  const cc = (MIO.muro && MIO.muro.combo) || {};
  const k = Math.min(v.kmax, window.SB_MURO.crescita(v.n, v.soglia, v.kmax, (Number(cc.passo) || 12) / 100));
  v.conta.textContent = '\u00d7' + v.n;
  v.el.style.transform = 'translate(' + (v.x - v.s / 2) + 'px,' + (v.y - v.s / 2) + 'px) scale(' + k + ')';
  v.el.classList.remove('batte');
  void v.el.offsetWidth;
  v.el.classList.add('batte');
}

function chiudiCombo(x) {
  const v = MURO.aperte.get(x.nome);
  MURO.aperte.delete(x.nome);
  if (v) { v.el.classList.add('scoppia'); setTimeout(() => v.el.remove(), 260); }
  const c = MIO.muro;
  esplodi(c.combo.figura, [x], Math.min(c.esplosioni.quante, Math.max(8, x.n)));
}

function scadonoCombo() {
  if (!MURO.combo) return;
  for (const x of MURO.combo.scadute(Date.now())) chiudiCombo(x);
}

function preparaMuro() {
  posaMuro();
  const c = MIO.muro;
  muroBox.style.opacity = muroAcceso() && Number(c.opacita) < 100 ? String(Math.max(10, Number(c.opacita) || 100) / 100) : '';
  const chiave = muroAcceso() ? JSON.stringify([c.maxSchermo, c.coda, c.combo]) : '';
  if (chiave === MURO.chiave) return;
  MURO.chiave = chiave;
  for (const v of MURO.aperte.values()) v.el.remove();
  MURO.aperte.clear();
  MURO.coda = chiave ? window.SB_MURO.coda({ maxSchermo: c.maxSchermo, coda: c.coda }) : null;
  MURO.combo = chiave && c.combo && c.combo.attivo !== false ? window.SB_MURO.combo(c.combo) : null;
  if (!chiave) { muroBox.textContent = ''; MURO.esplosioni.length = 0; }
  clearInterval(MURO.giro);
  MURO.giro = MURO.combo ? setInterval(scadonoCombo, 250) : 0;
}

function muroChat(d) {
  if (!muroAcceso()) return;
  const c = MIO.muro;
  const lista = window.SB_MURO.emoteDi(d.testo, { twitch: d.emotiTwitch || {}, canale: EMOTE },
    { fonti: c.fonti, esclusi: c.esclusiEmote, doppioni: c.doppioni, perMessaggio: c.perMessaggio });
  const ora = Date.now();
  const contate = new Set();
  for (const e of lista) {
    if (MURO.combo) {
      if (contate.has(e.nome)) { if (MURO.aperte.has(e.nome)) continue; entraEmote(e, ora); continue; }
      contate.add(e.nome);
      const r = MURO.combo.passo(e, String(d.chi || ''), ora);
      for (const x of r.chiuse) chiudiCombo(x);
      if (r.azione === 'apri') { apriCombo(e, r.n); continue; }
      if (r.azione === 'cresci') { cresciCombo(e.nome, r.n); continue; }
      if (r.azione === 'niente') continue;
    }
    entraEmote(e, ora);
  }
}

function esplodi(figura, pool, n) {
  if (!muroAcceso() || !pool.length || MURO.esplosioni.length >= 3) return;
  MURO.esplosioni.push({ figura, pool, n });
  if (!MURO.esplode) prossimaEsplosione();
}

function prossimaEsplosione() {
  const job = MURO.esplosioni.shift();
  if (!job || !muroAcceso()) { MURO.esplode = false; return; }
  MURO.esplode = true;
  const fine = window.SB_MURO.esplosione(muroBox, job.figura, job.pool, job.n, MIO.muro, vesteMuro());
  setTimeout(prossimaEsplosione, Math.max(600, fine * 0.8));
}

function casuali(mappa, n) {
  const nomi = Object.keys(mappa || {});
  const out = [];
  while (out.length < n && nomi.length) {
    const k = nomi.splice(Math.floor(Math.random() * nomi.length), 1)[0];
    if (typeof mappa[k] === 'string') out.push({ nome: k, url: mappa[k] });
  }
  return out;
}

function poolMuro(d) {
  const c = MIO.muro;
  let pool = [];
  if (Array.isArray(d.parole) && d.parole.length) {
    pool = window.SB_MURO.emoteDi(d.parole.join(' '), { twitch: d.emotiTwitch || {}, canale: EMOTE },
      { fonti: c.fonti, esclusi: c.esclusiEmote, doppioni: true, perMessaggio: 20 });
  }
  if (!pool.length && Array.isArray(d.emoti)) {
    pool = d.emoti.filter((e) => e && /^https:\/\/cdn\.7tv\.app\/emote\/[A-Za-z0-9]+\/2x\.webp$/.test(String(e.url)))
      .map((e) => ({ nome: String(e.nome), url: e.url }));
  }
  if (!pool.length) pool = casuali(EMOTE, 8);
  if (!pool.length) pool = window.SB_MURO.ESEMPI.map((url, i) => ({ nome: 'e' + i, url }));
  return pool;
}

function muroEsplodi(d) {
  if (!muroAcceso()) return;
  esplodi(d.figura, poolMuro(d), MIO.muro.esplosioni.quante);
}

function muroBoss(d) {
  if (!muroAcceso() || !d || d.azione !== 'fine' || !d.vinto) return;
  const ev = MIO.muro.eventi && MIO.muro.eventi.boss;
  if (ev && ev.attivo !== false) esplodi(ev.figura, poolMuro({}), MIO.muro.esplosioni.quante);
}

function ricevi(m) {
  let dati;
  try { dati = JSON.parse(m.data); } catch (e) { return; }
  if (!dati || !dati.tipo) return;
  if (dati.tipo === 'battito') { campioneOra(dati.ora); return; }
  segnaVisto(dati);
  if (dati.da === 'consolify' && !mostra('consolify')) return;

    if (dati.tipo === 'audio') { if (mostra(eColpo(dati) ? 'pew' : 'effetti')) suona(dati); }
    else if (dati.tipo === 'preset') { if (mostra(eColpo(dati) ? 'pew' : 'effetti')) suonaPreset(dati); }
    else if (dati.tipo === 'penitenza') { if (mostra('pen')) penitenza(dati); }
    else if (dati.tipo === 'alert') alert(dati);
    else if (dati.tipo === 'scudo') { if (dati.followFermi) fermaFollow(); }
    else if (dati.tipo === 'chat') chat(dati);
    else if (dati.tipo === 'chat_tolta') chatTolta(dati);
    else if (dati.tipo === 'muro') muroChat(dati);
    else if (dati.tipo === 'muro-esplodi') muroEsplodi(dati);
    else if (dati.tipo === 'muro-treno') MURO.trenoFino = Number(dati.per) > 0 ? adesso() + Number(dati.per) : 0;
    else if (dati.tipo === 'widget') { WIDGET_VALORE[dati.id] = dati.valore; if (mostra(dati.id === 'ultimoSub' ? 'ws' : 'wf')) widget(dati.id, (MIO.widget && MIO.widget[dati.id]) || dati.cfg, dati.valore); }
    else if (dati.tipo === 'goal') { MIO.goals = Array.isArray(dati.goals) ? dati.goals : MIO.goals; MIO.goalConti = dati.conti || {}; goal(MIO.goals, MIO.goalConti); }
    else if (dati.tipo === 'timer') { const f = Number(dati.fine); if (Number.isFinite(f)) MIO.timerFine = f; MIO.timerPausa = pausaDi(dati.pausa); disegnaTimer(); }
    else if (dati.tipo === 'subathon') { MIO.sbVista = dati.vista || null; disegnaSubathon(); saleSubathon(Number(dati.sale) || 0); disegnaSubregole(); }
    else if (dati.tipo === 'pubblicita') { MIO.pubblStato = { prossima: Number(dati.prossima) || 0, pausaFino: Number(dati.pausaFino) || 0 }; disegnaPubblicita(); }
    else if (dati.tipo === 'treno') { MIO.trenoStato = dati.treno || null; disegnaTreno(); }
    else if (dati.tipo === 'tempi') { MIO.tempiElenco = Array.isArray(dati.elenco) ? dati.elenco : []; disegnaTempi(); }
    else if (dati.tipo === 'bit') { if (Array.isArray(dati.righe)) MIO.bitRighe = dati.righe; disegnaBit(); }
    else if (dati.tipo === 'tema') caricaTema();
    else if (dati.tipo === 'testo') mostraTesto(dati);
    else if (dati.tipo === 'walkon') mostraWalkon(dati);
    else if (dati.tipo === 'boss') { boss(dati); muroBoss(dati); }
    else if (dati.tipo === 'arena') arena(dati);
    else if (dati.tipo === 'contatore') contatore(dati);
    else if (dati.tipo === 'immagine' || dati.tipo === 'video' || dati.tipo === 'disegno' || dati.tipo === 'lancio') { if (mostra(eColpo(dati) ? 'pew' : 'effetti') && colpoNuovo(dati)) { codaVisiva.push(dati); mostraProssimo(); } }
}

function connetti() {
  window.SB_FLUSSO.apri(urlStream, {
    silenzio: 75000,
    suMessaggio: ricevi,
    suAperto: () => caricaTema(),
    suCaduta: () => guaio('flusso-caduto', 'il flusso si e\' interrotto, riprovo'),
    suRitorno: (n, fermoMs) => { caricaTema(); guaio('flusso-tornato', (n ? 'dopo ' + n + ' tentativi' : 'al primo colpo') + ', senza segnale per ' + Math.round((fermoMs || 0) / 1000) + ' s', { fermoMs: fermoMs || 0 }); },
  });
}

const CONT_BASE = 40;

function fontStackCont(f) {
  const m = window.FONT_CONT || {};
  return m[f] || m.system || 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
}
const contatoriVisti = {};
const WIDGET_VALORE = {};

function riconciliaContatori(lista, t) {
  if (Array.isArray(lista)) {
    for (const k of Object.keys(contatoriVisti)) if (vale('cont:' + k, t)) delete contatoriVisti[k];
    for (const d of lista) {
      const k = d && d.comando ? String(d.comando).toLowerCase() : '';
      if (k && vale('cont:' + k, t)) contatoriVisti[k] = d;
    }
    document.querySelectorAll('.contatore-widget').forEach((el) => {
      const cmd = String(el.dataset.el || '').replace(/^cont:/, '');
      if (!contatoriVisti[cmd]) el.remove();
    });
  }
  for (const d of Object.values(contatoriVisti)) contatore(d);
}

function contatore(d) {
  if (d && d.comando) contatoriVisti[String(d.comando).toLowerCase()] = d;
  const id = 'cont-' + String(d.comando || '').replace(/[^a-z0-9_]/gi, '').slice(0, 30);
  let el = document.getElementById(id);
  const cmd = String(d.comando || '').toLowerCase();
  if (!d.mostra || !mostra('cont') || !mostra('cont:' + cmd)) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = id; el.dataset.el = 'cont:' + cmd; el.className = 'contatore-widget ovl-widget forma-carta materia-piatta cornice-nessuna'; document.body.appendChild(el); applicaOrdine(); }
  el.textContent = String(d.testo || '');
  const mio = (MIO.xy || {})['cont:' + cmd] || null;
  const x = mio ? Number(mio.x) : (isFinite(Number(d.x)) ? Number(d.x) : 6);
  const y = mio ? Number(mio.y) : (isFinite(Number(d.y)) ? Number(d.y) : 84);
  const r = Number(mio ? mio.r : d.r) || 0;
  el.style.setProperty('--fg', d.colore || '#ffffff');
  if (d.sfondo) el.style.setProperty('--bg', d.sfondo);
  el.style.color = d.colore || '#ffffff';
  const corpo = mio ? (CONT_BASE * (Number(mio.s) || 100)) / 100 : (Number(d.dim) || CONT_BASE);
  el.style.fontSize = Math.max(8, Math.min(200, Math.round(corpo))) + 'px';
  el.style.fontWeight = d.grassetto ? '800' : '500';
  el.style.fontFamily = fontStackCont(d.font);
  if (mio && window.SB_RIQUADRO.e(mio)) { window.SB_RIQUADRO.posa(el, mio, {}); return; }
  window.SB_RIQUADRO.togli(el);
  el.style.left = x + '%';
  el.style.top = y + '%';
  el.style.transform = 'translate(-' + x + '%,-' + y + '%)' + (r ? ' rotate(' + r + 'deg)' : '');
}

const GOAL_ETICHETTA = { follower: 'follower', sub: 'sub', bit: 'bit', euro: 'euro' };
const numGoal = (tipo, n) => (tipo === 'euro' ? String(Math.round(n * 100) / 100).replace('.', ',') + ' €' : String(n));

const goalEl = {};

function unGoal(cfg, valore) {
  const id = cfg.id;
  let el = goalEl[id];
  if (!cfg.attivo || !mostra('goal') || !mostra('goal:' + id)) { if (el) { el.remove(); delete goalEl[id]; } return; }
  if (!el) {
    el = document.createElement('div');
    el.innerHTML = '<div class="g-testa"><span class="g-tit"></span><span class="g-num"></span></div>'
      + '<div class="g-barra"><i></i></div>';
    goalEl[id] = el;
  }
  posa(wboxes[cfg.posizione] || wboxes['alto-sinistra'] || document.body, el);
  const st = cfg.stile || {};
  el.className = 'ovl-widget ovl-goal dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna');
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null, '--font': fontDi(st) || null,
  });
  const meta = Math.max(1, Number(cfg.obiettivo) || 100);
  const ora = Math.max(0, (Number(cfg.partenza) || 0) + (Number(valore) || 0));
  el.querySelector('.g-tit').textContent = cfg.titolo || GOAL_ETICHETTA[cfg.tipo] || '';
  el.querySelector('.g-num').textContent = numGoal(cfg.tipo, ora) + ' / ' + numGoal(cfg.tipo, meta);
  el.querySelector('.g-barra i').style.setProperty('--q', Math.min(1, (ora / meta) || 0).toFixed(4));
  el.classList.toggle('pieno', ora >= meta);
  posaElemento(el, 'goal:' + id, cfg);
}

function goal(lista, conti) {
  const vivi = new Set();
  for (const g of (Array.isArray(lista) ? lista : [])) { vivi.add(g.id); unGoal(g, (conti || {})[g.id]); }
  for (const id of Object.keys(goalEl)) if (!vivi.has(id)) { goalEl[id].remove(); delete goalEl[id]; }
}

const cartelloEl = {};

function unCartello(cfg) {
  const id = cfg && cfg.id;
  let el = cartelloEl[id];
  const via = () => { if (el) { el.remove(); delete cartelloEl[id]; } };
  if (!id || cfg.attivo === false || !mostra('cart') || !mostra('cart:' + id)) return via();
  const immagine = cfg.tipo === 'immagine';
  if (immagine && !cfg.url) return via();
  if (!immagine && !String(cfg.testo || '').trim()) return via();
  if (!el) { el = document.createElement('div'); cartelloEl[id] = el; }
  posa(wboxes[cfg.posizione] || wboxes['basso-sinistra'] || document.body, el);
  const st = cfg.stile || {};
  el.className = 'ovl-widget ovl-cartello ' + (immagine ? 'ca-immagine' : 'ca-scritta')
    + ' dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna')
    + ' all-' + (cfg.allinea || 'sinistra');
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null,
    '--font': fontDi(st) || null,
  });
  const largo = Number(cfg.larghezza) > 0 && !el.classList.contains('riquadro');
  el.style.maxWidth = largo ? Number(cfg.larghezza) + 'vw' : '';
  if (immagine) {
    let img = el.querySelector('img');
    if (!img) { el.textContent = ''; img = document.createElement('img'); img.alt = ''; el.appendChild(img); }
    if (img.getAttribute('src') !== cfg.url) img.setAttribute('src', cfg.url);
  } else {
    if (el.querySelector('img')) el.textContent = '';
    if (el.textContent !== cfg.testo) el.textContent = cfg.testo || '';
  }
  posaElemento(el, 'cart:' + id, cfg);
}

function cartelli(lista) {
  const vivi = new Set();
  for (const c of (Array.isArray(lista) ? lista : [])) { vivi.add(c.id); unCartello(c); }
  for (const id of Object.keys(cartelloEl)) if (!vivi.has(id)) { cartelloEl[id].remove(); delete cartelloEl[id]; }
}

function posa(box, el) {
  if (box && el.parentNode !== box) box.appendChild(el);
}

const musicaEl = {};
let musicaVista = { stato: 'ignoto', suona: false };
let musicaVuoti = 0;
let musicaLetta = 0;
let musicaChiesta = 0;
let musicaInVolo = false;

const MUSICA_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';

function applicaOrdine() {
  const nodi = [...document.querySelectorAll('[data-el]')];
  const ordine = window.SB_RIQUADRO.ordine(nodi.map((n) => n.dataset.el), MIO.ordine);
  for (const n of nodi) n.style.zIndex = String(1 + ordine.indexOf(n.dataset.el));
}

function posaElemento(el, chiave, cfg) {
  el.dataset.el = chiave;
  posaDove(el, chiave, cfg);
  applicaOrdine();
}

function posaDove(el, chiave, cfg) {
  const xy = (MIO.xy && MIO.xy[chiave]) || (cfg && cfg.xy);
  if (xy && xy.x != null) {
    el.style.position = 'fixed';
    if (window.SB_RIQUADRO.e(xy)) { window.SB_RIQUADRO.posa(el, xy, {}); return; }
    window.SB_RIQUADRO.togli(el);
    el.style.left = xy.x + '%'; el.style.top = xy.y + '%';
    el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.width = 'max-content';
    el.style.transform = trasformaXY(xy);
  } else {
    window.SB_RIQUADRO.togli(el);
    el.style.position = ''; el.style.left = ''; el.style.top = '';
    el.style.right = ''; el.style.bottom = ''; el.style.width = '';
    el.style.transform = '';
  }
}

function vestiElemento(el, cfg, corniceDef, chiave) {
  const st = cfg.stile || {};
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null,
    '--font': fontDi(st) || null, '--dim-ico': (st.dimIcona != null ? st.dimIcona : 20) + 'px',
  });
  posaElemento(el, chiave, cfg);
}

function togliMusica() {
  const el = musicaEl.n;
  if (!el) return;
  const cfg = MIO.musica;
  const via = () => { el.remove(); if (musicaEl.n === el) musicaEl.n = null; musicaEl.uscita = 0; musicaEl.tinta = ''; musicaEl.chi = ''; };
  if (!cfg || cfg.entrata === 'niente' || fermiIMotori()) return via();
  if (musicaEl.uscita) return;
  el.classList.remove('dentro');
  el.classList.add('esce');
  musicaEl.uscita = setTimeout(via, 880);
}

function rientra(reg, el) {
  if (!reg.uscita) return;
  clearTimeout(reg.uscita);
  reg.uscita = 0;
  el.classList.remove('esce');
  el.classList.add('dentro');
}

function restaMusica(el) { rientra(musicaEl, el); }

const tinteNote = new Map();
function tintaDaCopertina(url, poi) {
  if (!url) return;
  const gia = tinteNote.get(url);
  if (gia) return poi(gia[0], gia[1]);
  if (musicaEl.tinta === url) return;
  musicaEl.tinta = url;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const n = 24;
      const c = document.createElement('canvas');
      c.width = n; c.height = n;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data;
      const spicchi = new Array(12).fill(null).map(() => ({ r: 0, g: 0, b: 0, peso: 0 }));
      for (let k = 0; k < d.length; k += 4) {
        const r = d[k], g = d[k + 1], b = d[k + 2];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        if (mx < 40 || mn > 225 || mx - mn < 22) continue;
        const sp = spicchi[Math.min(11, Math.floor(tonalita(r, g, b) / 30))];
        const peso = (mx - mn) / 255;
        sp.peso += peso; sp.r += r * peso; sp.g += g * peso; sp.b += b * peso;
      }
      const forti = spicchi.filter((sp) => sp.peso > 0).sort((a, b) => b.peso - a.peso);
      if (!forti.length) return;
      const tinta = (sp) => vivace(sp.r / sp.peso, sp.g / sp.peso, sp.b / sp.peso);
      const uno = tinta(forti[0]), due = forti[1] ? tinta(forti[1]) : uno;
      if (tinteNote.size > 200) tinteNote.clear();
      tinteNote.set(url, [uno, due]);
      poi(uno, due);
    } catch (e) {  }
  };
  img.src = url;
}

function tonalita(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0;
  const R = r / 255, G = g / 255, B = b / 255, D = d / 255;
  let h = mx === r ? ((G - B) / D) % 6 : mx === g ? (B - R) / D + 2 : (R - G) / D + 4;
  h *= 60;
  return h < 0 ? h + 360 : h;
}

function vivace(r, g, b) {
  const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255;
  const l = (mx + mn) / 2, d = mx - mn;
  const h = tonalita(r, g, b);
  const sat = Math.min(1, (d ? d / (1 - Math.abs(2 * l - 1)) : 0) * 1.35 + 0.28);
  const luce = Math.min(0.7, Math.max(0.5, l));
  return 'hsl(' + Math.round(h) + ' ' + Math.round(sat * 100) + '% ' + Math.round(luce * 100) + '%)';
}

function disegnaMusica() {
  const cfg = MIO.musica;
  if (!cfg || !cfg.attivo || !mostra('musica')) return togliMusica();
  const d = musicaVista;
  const scaduta = musicaFinitaDa() > 15000;
  const stato = scaduta ? 'niente' : ((d && d.stato) || 'niente');
  if (stato === 'ignoto') return;
  if (stato === 'niente' && musicaEl.n && musicaVuoti < 2 && !scaduta) return;
  const fermo = stato !== 'suona';
  if (fermo && cfg.quandoFermo !== 'resta') return togliMusica();
  const vivo = stato === 'suona' || stato === 'pausa';

  let el = musicaEl.n;
  const nato = !el;
  if (!el) {
    el = document.createElement('div');
    el.innerHTML = '<span class="m-sfondo"></span><span class="m-velo"></span>'
      + '<span class="m-cover"><span class="m-anello"><svg viewBox="0 0 40 40"><circle class="m-an-via" cx="20" cy="20" r="18"/>'
      + '<circle class="m-an-ora" cx="20" cy="20" r="18"/></svg></span><span class="m-disco"></span></span>'
      + '<span class="m-corpo"><span class="m-riga"><span class="m-scorri"></span></span>'
      + '<span class="m-riga m-riga2"><span class="m-scorri2"></span></span>'
      + '<span class="m-sotto"><span class="m-barra"><i></i></span><span class="m-tempi"></span></span></span>'
      + '<span class="m-onde"><i></i><i></i><i></i><i></i></span>';
    musicaEl.n = el;
  }
  posa(wboxes[cfg.posizione] || wboxes['basso-sinistra'] || document.body, el);
  restaMusica(el);

  const st = cfg.stile || {};
  el.className = 'ovl-widget ovl-musica dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna')
    + ' verso-' + cfg.verso + ' righe-' + cfg.righe
    + ' cover-' + cfg.cover + ' barra-' + cfg.barra + (cfg.ritmo !== 'no' ? ' con-onde' : '')
    + ' sfondo-' + cfg.sfondo + ' ritmo-' + cfg.ritmo
    + ' corpo-' + (cfg.corpo || 'normale') + ' tema-' + (cfg.tema || 'nessuno')
    + (vivo && d.suona ? ' suona' : ' in-pausa') + (vivo ? '' : ' fermo')
    + ' entra-' + cfg.entrata + (cfg.barra !== 'sotto' && cfg.tempi === 'no' ? ' senza-sotto' : '')
    + (el.classList.contains('dentro') ? ' dentro' : '');
  if (Number(cfg.larghezza) > 0) el.style.setProperty('--m-testo', Number(cfg.larghezza) + 'em');
  else el.style.removeProperty('--m-testo');
  if (window.PLAYER_VARS) window.PLAYER_VARS.applica(el, cfg);
  if (nato) { void el.offsetWidth; requestAnimationFrame(() => el.classList.add('dentro')); }

  const disco = el.querySelector('.m-disco');
  const sfondo = el.querySelector('.m-sfondo');
  const foto = d.copertinaGrande || d.copertina;
  if (cfg.cover !== 'no' && foto) disco.style.backgroundImage = 'url("' + foto.replace(/"/g, '') + '")';
  else disco.style.backgroundImage = '';
  if (cfg.sfondo === 'copertina' && foto) sfondo.style.backgroundImage = 'url("' + foto.replace(/"/g, '') + '")';
  else sfondo.style.backgroundImage = '';
  if (window.PLAYER_VARS && window.PLAYER_VARS.video) window.PLAYER_VARS.video(el, cfg, cfg.videoUrl || '');

  if ((cfg.daCopertina || cfg.sfondo === 'colori') && d.copertina) {
    tintaDaCopertina(d.copertina, (uno, due) => {
      if (!musicaEl.n) return;
      if (cfg.daCopertina) musicaEl.n.style.setProperty('--acc', uno);
      musicaEl.n.style.setProperty('--acc2', due);
    });
    el.classList.toggle('tinta-viva', !!cfg.daCopertina);
  } else {
    el.classList.remove('tinta-viva');
    el.style.setProperty('--acc', st.accento || '#f72fa7');
    el.style.setProperty('--acc2', st.accento || '#f72fa7');
  }

  const scrivi = (dove, tpl) => {
    dove.innerHTML = escHtml(tpl || '')
      .replace(/\{titolo\}/g, '<b>' + escHtml(vivo ? (d.nome || '') : '—') + '</b>')
      .replace(/\{artista\}/g, escHtml(vivo ? (d.artisti || '') : ''))
      .replace(/\{album\}/g, escHtml(vivo ? (d.album || '') : ''));
  };
  scrivi(el.querySelector('.m-scorri'), cfg.testo || '{titolo} — {artista}');
  scrivi(el.querySelector('.m-scorri2'), cfg.testo2 || '{artista}');

  battitoDelBrano(el, cfg, d);

  const chi = (d.nome || '') + '|' + (d.artisti || '');
  if (chi !== musicaEl.chi) {
    const primo = musicaEl.chi === undefined || musicaEl.chi === '';
    musicaEl.chi = chi;
    if (cfg.cambio && !primo && !fermiIMotori()) {
      el.classList.remove('cambia'); void el.offsetWidth; el.classList.add('cambia');
    }
  }
  vestiElemento(el, cfg, 'nessuna', 'musica');
  misuraScorrimento(el, cfg);
  avanzaBarra();
}

const energiaDi = (d) => {
  const e = Number(d && d.energia);
  return e >= 0 && e <= 1 ? e : 0.5;
};

function battitoDelBrano(el, cfg, d) {
  el.style.setProperty('--energia', energiaDi(d).toFixed(3));
  if (cfg.ritmo === 'no' || !d || !d.bpm || !d.suona) {
    el.style.removeProperty('--battito');
    el.style.removeProperty('--battito-fase');
    el.style.removeProperty('--battito-forza');
    return;
  }
  const dur = 60 / Math.max(40, Math.min(220, d.bpm));
  const passato = ((Number(d.ms) || 0) + (Date.now() - musicaLetta)) / 1000;
  el.style.setProperty('--battito', dur.toFixed(4) + 's');
  el.style.setProperty('--battito-fase', '-' + (passato % dur).toFixed(4) + 's');
  el.style.setProperty('--battito-forza', String(0.6 + energiaDi(d) * 0.8));
}

const _scorri = { osserva: null, fra: 0, fuori: -1, el: null };

function quantoEsce(el) {
  let fuori = 0;
  for (const r of el.querySelectorAll('.m-riga')) {
    const dentro = r.firstElementChild;
    if (dentro) fuori = Math.max(fuori, Math.ceil(dentro.scrollWidth - r.clientWidth));
  }
  return fuori;
}

function applicaScorrimento(el, cfg) {
  if (!el.isConnected || musicaEl.n !== el) return;
  if (!cfg.scorre || fermiIMotori()) {
    if (_scorri.fuori !== 0) { el.classList.remove('scorre'); el.style.removeProperty('--m-fuori'); _scorri.fuori = 0; }
    return;
  }
  const prima = el.classList.contains('scorre');
  if (prima) el.classList.remove('scorre');
  const fuori = quantoEsce(el);
  if (fuori === _scorri.fuori) { if (prima) el.classList.add('scorre'); return; }
  _scorri.fuori = fuori;
  if (fuori > 4) {
    el.style.setProperty('--m-fuori', fuori + 'px');
    el.style.setProperty('--m-durata', Math.max(6, fuori / 26) + 's');
    el.classList.add('scorre');
  } else {
    el.style.removeProperty('--m-fuori');
  }
}

function misuraScorrimento(el, cfg) {
  const rifai = () => applicaScorrimento(el, cfg);
  const frena = () => { clearTimeout(_scorri.fra); _scorri.fra = setTimeout(rifai, 90); };

  if (_scorri.el !== el) { _scorri.el = el; _scorri.fuori = -1; }
  requestAnimationFrame(rifai);

  if (document.fonts && document.fonts.status !== 'loaded') {
    document.fonts.ready.then(() => { _scorri.fuori = -1; rifai(); }).catch(() => {});
  }
  for (const img of el.querySelectorAll('img')) {
    if (!img.complete) img.addEventListener('load', frena, { once: true });
  }
  if (window.ResizeObserver) {
    if (_scorri.osserva) _scorri.osserva.disconnect();
    const ro = new ResizeObserver(frena);
    for (const r of el.querySelectorAll('.m-riga')) { ro.observe(r); if (r.firstElementChild) ro.observe(r.firstElementChild); }
    _scorri.osserva = ro;
  }
}

const fermiIMotori = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function avanzaBarra() {
  const el = musicaEl.n;
  if (!el) return;
  const d = musicaVista;
  const cfg = MIO.musica || {};
  const passato = (d && d.suona) ? (Date.now() - musicaLetta) : 0;
  const ms = d && d.durata ? Math.min(d.durata, (Number(d.ms) || 0) + passato) : 0;
  const q = d && d.durata ? Math.max(0, Math.min(1, ms / d.durata)) : 0;

  const i = el.querySelector('.m-barra i');
  if (i) i.style.setProperty('--q', Math.max(0, Math.min(1, q)).toFixed(4));
  const an = el.querySelector('.m-an-ora');
  if (an) { const giro = 2 * Math.PI * 18; an.style.strokeDasharray = giro; an.style.strokeDashoffset = giro * (1 - q); }

  const t = el.querySelector('.m-tempi');
  if (t) t.textContent = !d || !d.durata || cfg.tempi === 'no' ? ''
    : cfg.tempi === 'trascorso' ? orologio(ms)
      : cfg.tempi === 'restante' ? '-' + orologio(d.durata - ms)
        : orologio(ms) + ' / ' + orologio(d.durata);
}

function orologio(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(t / 60) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60);
}

async function chiediMusica() {
  if (musicaInVolo) return;
  musicaInVolo = true;
  musicaChiesta = Date.now();
  const ferma = typeof AbortController === 'function' ? new AbortController() : null;
  const tempo = setTimeout(function () { if (ferma) ferma.abort(); }, 8000);
  try {
    const r = await fetch('/overlay/' + encodeURIComponent(login) + '/musica' + location.search, ferma ? { signal: ferma.signal } : undefined);
    if (r.ok) {
      const d = await r.json();
      if (d && d.stato !== 'ignoto') {
        if (d.stato === 'niente') musicaVuoti++; else musicaVuoti = 0;
        musicaVista = d;
        musicaLetta = Date.now();
      }
    }
  } catch (e) { }
  finally {
    clearTimeout(tempo);
    musicaInVolo = false;
  }
  disegnaMusica();
}

function musicaFinitaDa() {
  const d = musicaVista;
  if (!d || !d.suona || !Number(d.durata)) return -Infinity;
  return (Number(d.ms) || 0) + (Date.now() - musicaLetta) - Number(d.durata);
}

const timerEl = {};

function pausaDi(p) { return p && Number(p.resta) > 0 ? { resta: Number(p.resta) } : null; }

function disegnaTimer() {
  const cfg = MIO.timer;
  const fine = Number(MIO.timerFine) || 0;
  const pausa = MIO.timerPausa || null;
  const manca = pausa ? pausa.resta : fine - oraScena();
  const finito = manca <= 0;
  if (!cfg || !cfg.attivo || !mostra('timer') || (!fine && !pausa) || (finito && cfg.aFine === 'sparisce')) return togliTimer();
  let el = timerEl.n;
  const nato = !el;
  if (!el) {
    el = document.createElement('div');
    el.innerHTML = '<span class="t-tit"></span><span class="t-num"></span>';
    timerEl.n = el;
  }
  rientra(timerEl, el);
  posa(wboxes[cfg.posizione] || wboxes['alto-destra'] || document.body, el);
  el.className = 'ovl-widget ovl-timer dim-' + ((cfg.stile || {}).dim || 'media') + ' ' + classiIdentita(cfg.stile, 'nessuna')
    + (finito ? ' finito' : '') + (pausa ? ' in-pausa' : '') + (el.classList.contains('dentro') ? ' dentro' : '');
  el.querySelector('.t-tit').textContent = finito ? '' : (cfg.titolo || '');
  el.querySelector('.t-num').textContent = finito ? (cfg.testoFine || '') : oreMinSec(manca);
  vestiElemento(el, cfg, 'nessuna', 'timer');
  if (nato) requestAnimationFrame(() => el.classList.add('dentro'));
}

function togliTimer() {
  const el = timerEl.n;
  if (!el) return;
  const via = () => { el.remove(); if (timerEl.n === el) timerEl.n = null; timerEl.uscita = 0; };
  if (fermiIMotori()) return via();
  if (timerEl.uscita) return;
  el.classList.remove('dentro');
  el.classList.add('esce');
  timerEl.uscita = setTimeout(via, 520);
}

const sbEl = {};

function sbInCorsa() {
  const v = MIO.sbVista;
  return !!window.SB_SUBATHON && !!v && v.accesa === true && (window.SB_SUBATHON.inPausa(v) || (Number(v.fine) || 0) > oraScena());
}

function subathonAcceso() {
  const c = MIO.subathon;
  return mostra('subathon') && !!c && c.attivo !== false && sbInCorsa();
}

function disegnaSubathon() {
  const cfg = MIO.subathon;
  if (!subathonAcceso()) return togliSubathon();
  let el = sbEl.n;
  const nato = !el;
  if (!el) { el = document.createElement('div'); sbEl.n = el; }
  rientra(sbEl, el);
  posa(wboxes[cfg.posizione] || wboxes['alto-sinistra'] || document.body, el);
  const st = cfg.stile || {};
  el.className = 'ovl-widget ovl-subathon dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna') + (el.classList.contains('dentro') ? ' dentro' : '');
  window.SB_SUBATHON.disegna(el, cfg, MIO.sbVista, { ora: oraScena(), lingua: cfg.lingua });
  vestiElemento(el, cfg, 'nessuna', 'subathon');
  if (nato) requestAnimationFrame(() => el.classList.add('dentro'));
}

function saleSubathon(ms) {
  if (!(ms > 0) || !sbEl.n || !MIO.subathon || (MIO.subathon.pezzi || {}).sale === false || fermiIMotori()) return;
  window.SB_SUBATHON.sale(sbEl.n, ms);
}

function togliSubathon() {
  const el = sbEl.n;
  if (!el) return;
  const via = () => { el.remove(); if (sbEl.n === el) sbEl.n = null; sbEl.uscita = 0; };
  if (fermiIMotori()) return via();
  if (sbEl.uscita) return;
  el.classList.remove('dentro');
  el.classList.add('esce');
  sbEl.uscita = setTimeout(via, 520);
}

const sbrEl = {};

function subregoleAccese() {
  const c = MIO.subregole;
  return mostra('subregole') && !!c && c.attivo !== false && sbInCorsa() && Array.isArray(c.righe) && c.righe.length > 0;
}

function disegnaSubregole() {
  const cfg = MIO.subregole;
  if (!subregoleAccese()) {
    const el = sbrEl.n;
    if (el) { el.remove(); sbrEl.n = null; }
    return;
  }
  let el = sbrEl.n;
  if (!el) { el = document.createElement('div'); sbrEl.n = el; }
  posa(wboxes[cfg.posizione] || wboxes['basso-destra'] || document.body, el);
  const st = cfg.stile || {};
  el.className = 'ovl-widget ovl-subregole dentro dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna');
  window.SB_SUBATHON.disegnaRegole(el, cfg, cfg.righe, { lingua: cfg.lingua });
  vestiElemento(el, cfg, 'nessuna', 'subregole');
}

const pubblEl = {};

function disegnaPubblicita() {
  const cfg = MIO.pubbl;
  const st = MIO.pubblStato || {};
  const ora = oraScena();
  const pausaFino = Number(st.pausaFino) || 0;
  const prossima = Number(st.prossima) || 0;
  let titolo = '';
  let manca = 0;
  let inPausa = false;
  if (cfg && pausaFino > ora) {
    if (cfg.pausa !== false) { titolo = cfg.titoloPausa || ''; manca = pausaFino - ora; inPausa = true; }
  } else if (cfg && prossima > ora && (!cfg.mostraDa || prossima - ora <= cfg.mostraDa * 60000)) {
    titolo = cfg.titolo || ''; manca = prossima - ora;
  }
  if (!cfg || !cfg.attivo || !mostra('pubblicita') || !manca) return togliPubblicita();
  let el = pubblEl.n;
  const nato = !el;
  if (!el) {
    el = document.createElement('div');
    el.innerHTML = '<span class="t-tit"></span><span class="t-num"></span>';
    pubblEl.n = el;
  }
  rientra(pubblEl, el);
  posa(wboxes[cfg.posizione] || wboxes['alto-destra'] || document.body, el);
  el.className = 'ovl-widget ovl-timer ovl-pubblicita dim-' + ((cfg.stile || {}).dim || 'media') + ' ' + classiIdentita(cfg.stile, 'nessuna')
    + (inPausa ? ' in-pausa' : '') + (el.classList.contains('dentro') ? ' dentro' : '');
  el.querySelector('.t-tit').textContent = titolo;
  el.querySelector('.t-num').textContent = oreMinSec(manca);
  vestiElemento(el, cfg, 'nessuna', 'pubblicita');
  if (nato) requestAnimationFrame(() => el.classList.add('dentro'));
}

function togliPubblicita() {
  const el = pubblEl.n;
  if (!el) return;
  const via = () => { el.remove(); if (pubblEl.n === el) pubblEl.n = null; pubblEl.uscita = 0; };
  if (fermiIMotori()) return via();
  if (pubblEl.uscita) return;
  el.classList.remove('dentro');
  el.classList.add('esce');
  pubblEl.uscita = setTimeout(via, 520);
}

const tempiEl = { righe: {} };

function disegnaTempi() {
  const cfg = MIO.tempi;
  const ora = oraScena();
  const elenco = (Array.isArray(MIO.tempiElenco) ? MIO.tempiElenco : []).filter(function (t) { return t && t.chiave && Number(t.fino) > ora; })
    .sort(function (a, b) { return Number(a.fino) - Number(b.fino); });
  if (!cfg || !cfg.attivo || !mostra('tempi') || !elenco.length) return togliTempi();
  let el = tempiEl.n;
  const nato = !el;
  if (!el) {
    el = document.createElement('div');
    tempiEl.n = el;
    tempiEl.righe = {};
  }
  rientra(tempiEl, el);
  posa(wboxes[cfg.posizione] || wboxes['alto-destra'] || document.body, el);
  const st = cfg.stile || {};
  el.className = 'ovl-widget ovl-tempi dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna')
    + (el.classList.contains('dentro') ? ' dentro' : '');
  const quanti = elenco.slice(0, Math.max(1, Math.min(5, Number(cfg.quanti) || 3)));
  const viste = {};
  quanti.forEach(function (t, i) {
    viste[t.chiave] = true;
    let r = tempiEl.righe[t.chiave];
    if (!r) {
      r = document.createElement('div');
      r.className = 'tp-riga';
      r.innerHTML = '<div class="tp-testa"><span class="tp-tit"></span><span class="tp-tempo"></span></div>'
        + '<div class="tp-barra"><i></i></div><div class="tp-chi"></div>';
      tempiEl.righe[t.chiave] = r;
    }
    r.classList.remove('esce');
    if (el.children[i] !== r) el.insertBefore(r, el.children[i] || null);
    r.querySelector('.tp-tit').textContent = String(t.titolo || '');
    r.querySelector('.tp-tempo').textContent = oreMinSec(Number(t.fino) - ora);
    const tutto = Math.max(1, Number(t.fino) - (Number(t.da) || ora));
    r.querySelector('.tp-barra').hidden = cfg.barra === false;
    r.querySelector('.tp-barra i').style.setProperty('--q', Math.max(0, Math.min(1, (Number(t.fino) - ora) / tutto)).toFixed(4));
    const chi = Array.isArray(t.chi) ? t.chi : [];
    r.querySelector('.tp-chi').textContent = cfg.mostraChi === false || !chi.length ? ''
      : chi.slice(-2).reverse().join(', ') + (chi.length > 2 ? ' +' + (chi.length - 2) : '');
  });
  Object.keys(tempiEl.righe).forEach(function (k) {
    if (viste[k]) return;
    const r = tempiEl.righe[k];
    delete tempiEl.righe[k];
    if (fermiIMotori()) { r.remove(); return; }
    r.classList.add('esce');
    setTimeout(function () { r.remove(); }, 450);
  });
  vestiElemento(el, cfg, 'nessuna', 'tempi');
  if (nato) requestAnimationFrame(() => el.classList.add('dentro'));
}

function togliTempi() {
  const el = tempiEl.n;
  if (!el) return;
  const via = () => { el.remove(); if (tempiEl.n === el) { tempiEl.n = null; tempiEl.righe = {}; } tempiEl.uscita = 0; };
  if (fermiIMotori()) return via();
  if (tempiEl.uscita) return;
  el.classList.remove('dentro');
  el.classList.add('esce');
  tempiEl.uscita = setTimeout(via, 520);
}

const trenoEl = {};
const TRENO_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="12" rx="2"/><path d="M4 9h16"/><path d="M8 19l-2 2"/><path d="M16 19l2 2"/><circle cx="8.5" cy="18" r="1.5"/><circle cx="15.5" cy="18" r="1.5"/></svg>';

function disegnaTreno() {
  const cfg = MIO.treno;
  const t = MIO.trenoStato;
  const ora = oraScena();
  if (!cfg || !cfg.attivo || !mostra('treno') || !t || !(Number(t.scade) > ora)) return togliTreno();
  let el = trenoEl.n;
  const nato = !el;
  if (!el) {
    el = document.createElement('div');
    el.innerHTML = '<div class="tr-testa"><span class="tr-ico">' + TRENO_ICO + '</span>'
      + '<span class="tr-tit"></span><span class="tr-liv"></span></div>'
      + '<div class="tr-barra"><i></i></div>'
      + '<div class="tr-pie"><span class="tr-chi"></span><span class="tr-tempo"></span></div>';
    trenoEl.n = el;
  }
  rientra(trenoEl, el);
  posa(wboxes[cfg.posizione] || wboxes['alto-destra'] || document.body, el);
  const st = cfg.stile || {};
  const finito = !!t.finito;
  el.className = 'ovl-widget ovl-treno dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna')
    + (finito ? ' finito' : '') + (t.condiviso ? ' condiviso' : '')
    + (t.tipo && t.tipo !== 'normale' ? ' t-' + t.tipo.replace(/_/g, '-') : '')
    + (el.classList.contains('dentro') ? ' dentro' : '');
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null,
    '--font': fontDi(st) || null, '--dim-ico': (st.dimIcona != null ? st.dimIcona : 20) + 'px',
  });
  const meta = Math.max(1, Number(t.meta) || 1);
  const quanto = Math.max(0, Number(t.quanto) || 0);
  el.querySelector('.tr-tit').textContent = cfg.titolo || '';
  el.querySelector('.tr-liv').textContent = 'liv. ' + (Number(t.livello) || 1)
    + (cfg.mostraRecord && Number(t.record) > 0 ? ' / rec. ' + t.record : '');
  el.querySelector('.tr-barra i').style.setProperty('--q', (finito ? 1 : Math.min(1, quanto / meta)).toFixed(4));
  const chi = (cfg.mostraChi && Array.isArray(t.chi) && t.chi.length) ? t.chi[0].nome : '';
  el.querySelector('.tr-chi').textContent = chi;
  el.querySelector('.tr-tempo').textContent = finito ? '' : oreMinSec(t.scade - ora);
  posaElemento(el, 'treno', cfg);
  if (nato) requestAnimationFrame(() => el.classList.add('dentro'));
}

const bitEl = {};
const BIT_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4v-7H4z"/><path d="M10 20h4V6h-4z"/><path d="M16 20h4v-10h-4z"/></svg>';

let bitInVolo = false;
let bitChiesta = 0;
async function chiediBit() {
  if (bitInVolo) return;
  bitInVolo = true;
  bitChiesta = Date.now();
  try {
    const r = await fetch('/overlay/' + encodeURIComponent(login) + '/bit' + location.search);
    if (r.ok) {
      const d = await r.json();
      if (Array.isArray(d && d.righe) && vale('bit', d)) MIO.bitRighe = d.righe;
    }
  } catch (e) { /* niente: resta quello che c'era */ }
  bitInVolo = false;
  disegnaBit();
}

function disegnaBit() {
  const cfg = MIO.bit;
  const righe = Array.isArray(MIO.bitRighe) ? MIO.bitRighe : null;
  if (!cfg || !cfg.attivo || !mostra('bit') || !righe || !righe.length) return togliBit();
  let el = bitEl.n;
  const nato = !el;
  if (!el) {
    el = document.createElement('div');
    el.innerHTML = '<div class="bt-testa"><span class="bt-ico">' + BIT_ICO + '</span><span class="bt-tit"></span></div><ol class="bt-righe"></ol>';
    bitEl.n = el;
  }
  rientra(bitEl, el);
  posa(wboxes[cfg.posizione] || wboxes['alto-sinistra'] || document.body, el);
  const st = cfg.stile || {};
  el.className = 'ovl-widget ovl-bit dim-' + (st.dim || 'media') + ' ' + classiIdentita(st, 'nessuna')
    + (el.classList.contains('dentro') ? ' dentro' : '');
  applicaVars(el, {
    '--bg': st.sfondo, '--op': st.opacita != null ? st.opacita + '%' : null, '--fg': st.testo,
    '--acc': st.accento, '--radius': st.bordoRaggio != null ? st.bordoRaggio + 'px' : null,
    '--font': fontDi(st) || null, '--dim-ico': (st.dimIcona != null ? st.dimIcona : 20) + 'px',
  });
  el.querySelector('.bt-tit').textContent = cfg.titolo || '';
  const quante = Math.max(1, Math.min(10, Number(cfg.quanti) || 3));
  const ol = el.querySelector('.bt-righe');
  ol.textContent = '';
  for (const r of righe.slice(0, quante)) {
    const li = document.createElement('li');
    const p = document.createElement('span'); p.className = 'bt-posto'; p.textContent = r.posto;
    const n = document.createElement('span'); n.className = 'bt-nome'; n.textContent = r.nome || '';
    li.appendChild(p); li.appendChild(n);
    if (cfg.mostraBit !== false) {
      const q = document.createElement('span'); q.className = 'bt-quanti'; q.textContent = migliaiaBit(r.bit);
      li.appendChild(q);
    }
    ol.appendChild(li);
  }
  posaElemento(el, 'bit', cfg);
  if (nato) requestAnimationFrame(() => el.classList.add('dentro'));
}

function togliBit() {
  const el = bitEl.n;
  if (!el) return;
  const via = () => { el.remove(); if (bitEl.n === el) bitEl.n = null; bitEl.uscita = 0; };
  if (fermiIMotori()) return via();
  if (bitEl.uscita) return;
  el.classList.remove('dentro');
  el.classList.add('esce');
  bitEl.uscita = setTimeout(via, 520);
}

const migliaiaBit = (n) => String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function togliTreno() {
  const el = trenoEl.n;
  if (!el) return;
  const via = () => { el.remove(); if (trenoEl.n === el) trenoEl.n = null; trenoEl.uscita = 0; };
  if (fermiIMotori()) return via();
  if (trenoEl.uscita) return;
  el.classList.remove('dentro');
  el.classList.add('esce');
  trenoEl.uscita = setTimeout(via, 520);
}

function oreMinSec(ms) {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const o = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  const dd = (n) => (n < 10 ? '0' : '') + n;
  return (o ? o + ':' + dd(m) : String(m)) + ':' + dd(s);
}

function giro() {
  if (MIO.timer && MIO.timer.attivo && mostra('timer')) disegnaTimer();
  if (MIO.subathon && mostra('subathon')) disegnaSubathon();
  if (MIO.subregole && mostra('subregole')) disegnaSubregole();
  if (MIO.pubbl && MIO.pubbl.attivo) disegnaPubblicita();
  if (MIO.treno && MIO.treno.attivo && mostra('treno')) disegnaTreno();
  if (MIO.tempi && MIO.tempi.attivo) disegnaTempi();
  scadonoDaSoli();
  if (MIO.bit && MIO.bit.attivo && mostra('bit') && Date.now() - bitChiesta > 5 * 60 * 1000) chiediBit();
  const vivo = MIO.musica && MIO.musica.attivo && mostra('musica');
  if (!vivo) return;
  avanzaBarra();
  const daChiesta = Date.now() - musicaChiesta;
  if (daChiesta > 5000 || (musicaFinitaDa() > 1000 && daChiesta > 1500)) chiediMusica();
}

function giroSecondo() {
  try { giro(); } catch (e) { guaio('giro-rotto', String(e && e.message || e)); }
  const resto = ((adesso() % 1000) + 1000) % 1000;
  let dopo = (1500 - resto) % 1000 || 1000;
  if (dopo < 50) dopo += 1000;
  setTimeout(giroSecondo, dopo);
}
setTimeout(giroSecondo, 0);

let temaApplicato = false;

function applicaTema(t) {
  if (t && t.ora) campioneOra(t.ora);
  MIO.mostra = (t && t.mostra) ? t.mostra : MIO.mostra;
  if (!mostra('alert')) codaAlert.length = 0;
  for (let i = codaVisiva.length - 1; i >= 0; i--) if (!mostra(eColpo(codaVisiva[i]) ? 'pew' : 'effetti')) codaVisiva.splice(i, 1);
  dichiaraColpi();
  MIO.ordine = (t && Array.isArray(t.ordine)) ? t.ordine : [];
  MIO.xy = (t && t.xy) ? t.xy : {};

  MIO.stile = { alert: (t && t.alertStile) || null, chat: (t && t.chatStile) || null };
  for (const f of (t.fontPersonali || [])) montaFontMio(f.nome, f.url);
  try { document.getElementById('css-utente').textContent = String(t.css || '').slice(0, 8000); } catch (e) {  }
  const w = t.widget || {};
  MIO.widget = w;
  const stato = t.stato || {};

  for (const [id, k] of [['ultimoFollower', 'wf'], ['ultimoSub', 'ws']]) {
    if (vale('widget:' + id, t)) WIDGET_VALORE[id] = stato[id];
    widget(id, mostra(k) ? w[id] : { attivo: false }, WIDGET_VALORE[id]);
  }
  ridisegnaChat();
  if (vale('goal', t)) { MIO.goals = Array.isArray(t.goals) ? t.goals : []; MIO.goalConti = t.conti || stato.goals || {}; }
  goal(MIO.goals || [], MIO.goalConti || {});
  MIO.cartelli = Array.isArray(t.cartelli) ? t.cartelli : [];
  cartelli(MIO.cartelli);

  MIO.musica = t.musica || null;
  MIO.timer = t.timer || null;
  if (vale('timer', t)) MIO.timerFine = Number(stato.timer && stato.timer.fine) || 0;
  if (vale('timer', t)) MIO.timerPausa = pausaDi(stato.timer && stato.timer.pausa);
  const apertura = !temaApplicato;
  temaApplicato = true;
  if (apertura && MIO.timer && MIO.timer.attivo && MIO.timer.partiDaSolo && mostra('timer') && !MIO.timerPausa && MIO.timerFine <= adesso()) {
    fetch(urlTimerParti, { method: 'POST' })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.fine) { MIO.timerFine = d.fine; disegnaTimer(); } })
      .catch(function (e) { guaio('timer-da-solo', String(e && e.message || e)); });
  }
  disegnaTimer();
  MIO.pubbl = t.pubblicita || null;
  if (vale('pubblicita', t)) MIO.pubblStato = (MIO.pubbl && MIO.pubbl.stato) || { prossima: 0, pausaFino: 0 };
  disegnaPubblicita();
  MIO.treno = t.treno || null;
  if (vale('treno', t)) MIO.trenoStato = (stato.treno && typeof stato.treno === 'object') ? stato.treno : null;
  disegnaTreno();
  MIO.tempi = t.tempi || null;
  if (vale('tempi', t)) MIO.tempiElenco = (MIO.tempi && Array.isArray(MIO.tempi.elenco)) ? MIO.tempi.elenco : [];
  disegnaTempi();
  MIO.boss = t.boss || null;
  ridisegnaBoss();
  if ('boss' in stato && vale('boss', t)) riconciliaBoss(stato.boss);
  if ('penitenze' in stato) riconciliaPenitenze(stato.penitenze, t);
  riconciliaContatori(Array.isArray(t.contatori) ? t.contatori : null, t);
  MIO.arena = t.arena || null;
  ridisegnaArena();
  MIO.scritta = t.scritta || null;
  ridisegnaScritte();
  MIO.etichetta = t.etichetta || null;
  ridisegnaEtichette();
  MIO.walkon = t.walkon || null;
  ridisegnaWalkon();
  MIO.invito = t.invito || null;
  disegnaInvito();
  MIO.subathon = t.subathon || null;
  if (vale('subathon', t)) MIO.sbVista = (t.subathon && t.subathon.vista) || null;
  disegnaSubathon();
  MIO.subregole = t.subregole || null;
  disegnaSubregole();
  MIO.muro = t.muro || null;
  preparaMuro();
  posaEffetti();
  MIO.bit = t.bit || null;
  if (MIO.bit && MIO.bit.attivo && mostra('bit')) chiediBit(); else { disegnaBit(); }
  if (MIO.musica && MIO.musica.attivo && mostra('musica')) chiediMusica(); else togliMusica();
  applicaOrdine();
}

const TEMA_PASSI = [1000, 2000, 4000, 8000, 15000];
const temaLettura = { inVolo: false, ancora: false, riprova: 0, passo: 0 };
async function caricaTema() {
  const l = temaLettura;
  if (l.inVolo) { l.ancora = true; return; }
  l.inVolo = true;
  clearTimeout(l.riprova);
  let preso = null;
  try {
    const r = await fetch('/overlay/' + encodeURIComponent(login) + '/tema' + location.search);
    if (r.ok) preso = await r.json();
  } catch (e) {  }
  l.inVolo = false;
  if (preso) {
    l.passo = 0;
    try { applicaTema(preso); } catch (e) { guaio('tema-rotto', String(e && e.message || e)); }
  }
  if (l.ancora) { l.ancora = false; caricaTema(); return; }
  if (!preso) l.riprova = setTimeout(caricaTema, TEMA_PASSI[Math.min(l.passo++, TEMA_PASSI.length - 1)]);
}

function avviaProva() {
  const lg = String(new URLSearchParams(location.search).get('lang') || '').slice(0, 2);
  const T = (it, en, es) => (lg === 'en' ? en : lg === 'es' ? es : it);
  const ora = Date.now();
  applicaTema({
    ora, css: '', widget: {}, goals: [], conti: {}, mostra: {}, xy: {}, alertStile: null, chatStile: null,
    timer: { attivo: true, titolo: T('Si parte fra', 'Starting in', 'Empezamos en'), aFine: 'resta', posizione: 'alto-destra', xy: null, stile: {} },
    stato: { timer: { fine: ora + 9 * 60000 } },
    contatori: [{ tipo: 'contatore', comando: 'morti', mostra: true, testo: T('Morti: 3', 'Deaths: 3', 'Muertes: 3'), x: 4, y: 90, r: 0, colore: '#ffffff', sfondo: 'rgba(0,0,0,.55)', dim: 40, grassetto: true, font: 'system' }],
  });
  const manda = (d) => ricevi({ data: JSON.stringify(d) });
  const nomi = ['Anna', 'Bruno', 'Carla', 'Dario'];
  const colori = ['#ff7ad9', '#7ad7ff', '#ffd27a', '#9dff7a'];
  const frasi = [T('ciao a tutti!', 'hi everyone!', '¡hola a todos!'), T('che partita', 'what a game', 'qué partida'), T('forza!', 'come on!', '¡vamos!'), 'GG'];
  let giro = 0;
  const passo = () => {
    const n = nomi[giro % nomi.length];
    if (giro % 3 === 0) manda(giro % 2 ? { tipo: 'alert', kind: 'follow', testo: T(n + ' ti segue', n + ' is following you', n + ' te sigue'), durata: 5000 } : { tipo: 'alert', kind: 'sub', testo: T(n + ' si è abbonata', n + ' subscribed', n + ' se suscribió'), durata: 5000 });
    manda({ tipo: 'chat', user: n.toLowerCase(), testo: frasi[giro % frasi.length], piattaforma: 'twitch', colore: colori[giro % colori.length], posizione: 'basso-sinistra', max: 6 });
    giro++;
  };
  if (new URLSearchParams(location.search).get('eventi') === '0') return;
  passo();
  setInterval(passo, 4000);
}

if (login === 'prova.socialbot') avviaProva();
else if (login) {
  window.SB_VERSIONE?.registra({ inUso: () => occupato || alertOccupato || codaVisiva.length > 0 || codaAlert.length > 0 });
  connetti();
  caricaTema();
  caricaEmote();
  setInterval(caricaEmote, 10 * 60 * 1000);
  caricaBadge();
  setInterval(caricaBadge, 30 * 60 * 1000);
}
