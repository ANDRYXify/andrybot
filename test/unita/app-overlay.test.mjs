// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'OVERLAY DISEGNATO A PARTE (docs/DIRETTA.md, «L'overlay nell'app»): la meta'
// che gira nell'app, con finestre finte, e quella che gira nella pagina. Come
// esce davvero lo guarda app/prova.mjs, con Electron vero.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { ATTESE, MAX, creaOverlayNascosti, dentro, unisci } from '../../app/overlay-nascosto.js';
import { PAZIENZA_MS, creaOverlayFuori, creaPonte } from '../../src/web/public/js/studio-overlay-fuori.js';
import { RIACCENDI, creaLavoro } from '../../src/web/public/js/studio-overlay-lavoro.js';

const BUONO = 'https://socialbot.live/overlay/prova?key=k&studio=1';
const buono = (u) => { const x = new URL(u); return x.origin === 'https://socialbot.live' && /^\/overlay\/[^/]+$/.test(x.pathname); };
const quadro = (W, H, segno) => ({ getSize: () => ({ width: W, height: H }), toBitmap: () => segno, crop: (r) => ({ toBitmap: () => `${segno} ${r.x},${r.y} ${r.width}x${r.height}` }) });

function banco() {
  const finestre = [], arrivati = [];
  class BrowserWindow {
    constructor(o) {
      const wc = Object.assign(new EventEmitter(), { muta: false, passo: 0, setAudioMuted(x) { wc.muta = x; }, setFrameRate(x) { wc.passo = x; }, setWindowOpenHandler(f) { wc.apre = f; } });
      Object.assign(this, { o, webContents: wc, viva: true, caricate: [] });
      finestre.push(this);
    }
    loadURL(u) { this.caricate.push(u); this.webContents.emit('did-start-navigation', { isMainFrame: true, isSameDocument: false }); return Promise.resolve(); }
    isDestroyed() { return !this.viva; }
    destroy() { this.viva = false; }
  }
  class MessageChannelMain {
    constructor() { this.port1 = Object.assign(new EventEmitter(), { start() {}, close() { this.chiusa = true; }, postMessage: (x) => arrivati.push(x) }); this.port2 = {}; }
  }
  let porta = null;
  const pagina = Object.assign(new EventEmitter(), { id: 7, isDestroyed: () => false, postMessage: () => {} });
  const N = creaOverlayNascosti({ BrowserWindow: class extends BrowserWindow {}, MessageChannelMain: class extends MessageChannelMain { constructor() { super(); porta = this.port1; } }, buono, preferenze: { partition: 'persist:socialbot' }, ora: () => Date.now() });
  N.porta(pagina);
  const di = (che, k, altro) => porta.emit('message', { data: { che, k, ...altro } });
  return { N, pagina, finestre, arrivati, di, porta: () => porta, apri: (k = 'a', altro = {}) => { di('apri', k, { url: BUONO, W: 1920, H: 1080, scala: 1, fps: 60, ...altro }); return finestre.at(-1); } };
}
const arrivata = (f, stato = 200) => f.webContents.emit('did-navigate', {}, BUONO, stato);
const disegna = (f, r, segno, W = 1920, H = 1080) => f.webContents.emit('paint', {}, r, quadro(W, H, segno));
const R = (x, y, width, height) => ({ x, y, width, height });

test('due rettangoli fanno quello che li tiene tutti e due, e fuori dal quadro non si va', () => {
  assert.deepEqual(unisci(null, R(1, 2, 3, 4)), R(1, 2, 3, 4));
  assert.deepEqual(unisci(R(10, 10, 10, 10), R(0, 15, 5, 30)), R(0, 10, 20, 35));
  assert.deepEqual(dentro(R(-5, 1.4, 20, 10), 100, 50), R(0, 1, 15, 11));
  assert.deepEqual(dentro(R(90, 40, 50, 50), 100, 50), R(90, 40, 10, 10));
  assert.equal(dentro(R(100, 0, 10, 10), 100, 50), null);
});

test('la finestra non si vede, non si sente, è chiusa come una pagina qualunque e ha la misura vera anche su uno schermo piccolo', () => {
  const b = banco(), f = b.apri('v', { W: 1080, H: 1920, scala: 1.5 });
  assert.deepEqual([f.o.show, f.o.width, f.o.height, f.o.minWidth, f.o.minHeight, f.o.enableLargerThanScreen, f.o.transparent], [false, 720, 1280, 720, 1280, true, true]);
  const p = f.o.webPreferences;
  assert.deepEqual([p.sandbox, p.contextIsolation, p.nodeIntegration, p.preload, p.partition, p.offscreen.deviceScaleFactor], [true, true, false, undefined, 'persist:socialbot', 1.5]);
  assert.equal(f.webContents.muta, true); assert.equal(f.webContents.passo, 60); assert.deepEqual(f.webContents.apre(), { action: 'deny' });
  b.di('passo', 'v', { fps: 30 }); assert.equal(f.webContents.passo, 30);
});

test('si aprono solo le pagine di overlay del nostro sito, e poche', () => {
  const b = banco();
  for (const url of ['https://altro.example/overlay/prova', 'https://socialbot.live/?demo=1', 'file:///etc/passwd', 'https://socialbot.live/overlay/prova/stream']) b.apri('x', { url });
  b.apri('x', { W: 99999 }); b.apri('x', { H: 0 });
  assert.equal(b.finestre.length, 0);
  assert.deepEqual(b.arrivati, Array(6).fill({ k: 'x', guasto: 'rifiutato' }));
  for (let i = 0; i <= MAX; i++) b.apri('k' + i);
  assert.equal(b.N.quante(), MAX);
  let fermata = false;
  b.finestre[0].webContents.emit('will-navigate', { url: 'https://altro.example/', preventDefault: () => { fermata = true; } });
  assert.ok(fermata);
});

test('un pezzo per volta: se la pagina è occupata i cambi si sommano, e parte l’ultimo aspetto', () => {
  const b = banco(), f = b.apri();
  arrivata(f);
  disegna(f, R(0, 0, 1920, 1080), 'uno');
  disegna(f, R(10, 10, 20, 20), 'due'); disegna(f, R(100, 40, 20, 20), 'tre');
  assert.deepEqual(b.arrivati, [{ k: 'a', W: 1920, H: 1080, x: 0, y: 0, w: 1920, h: 1080, punti: 'uno' }]);
  b.di('preso', 'a');
  assert.deepEqual(b.arrivati[1], { k: 'a', W: 1920, H: 1080, x: 10, y: 10, w: 110, h: 50, punti: 'tre 10,10 110x50' });
  b.di('preso', 'a');
  assert.equal(b.arrivati.length, 2, 'fermo l’overlay, non parte niente');
  b.di('tutto', 'a');
  assert.deepEqual([b.arrivati[2].w, b.arrivati[2].h, b.arrivati[2].punti], [1920, 1080, 'tre']);
});

test('una pagina d’errore non va mai in onda: si dice che manca, e si riprova sempre più piano', () => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try {
    const b = banco(), f = b.apri();
    disegna(f, R(0, 0, 1920, 1080), 'non ancora arrivata');
    arrivata(f, 502); disegna(f, R(0, 0, 1920, 1080), 'errore del server');
    assert.deepEqual(b.arrivati, [{ k: 'a', guasto: 'rete' }]);
    for (const s of [...ATTESE, ATTESE.at(-1)]) {
      const n = f.caricate.length;
      mock.timers.tick(s * 1000 - 1); assert.equal(f.caricate.length, n);
      mock.timers.tick(1); assert.equal(f.caricate.length, n + 1);
      f.webContents.emit('did-fail-load', {}, -106, 'ERR_INTERNET_DISCONNECTED', BUONO, true);
      disegna(f, R(0, 0, 1920, 1080), 'pagina bianca del browser');
    }
    assert.ok(b.arrivati.every((x) => x.guasto === 'rete'));
    mock.timers.tick(30_000); arrivata(f); disegna(f, R(0, 0, 1920, 1080), 'eccola');
    assert.equal(b.arrivati.at(-1).punti, 'eccola');
    // un pezzo di pagina che non si carica, o un caricamento interrotto, non è un guasto
    f.webContents.emit('did-fail-load', {}, -3, '', BUONO, true); f.webContents.emit('did-fail-load', {}, -106, '', BUONO, false);
    assert.equal(b.arrivati.at(-1).punti, 'eccola');
    b.di('preso', 'a'); f.webContents.emit('render-process-gone', {}, { reason: 'crashed' }); f.webContents.emit('did-fail-load', {}, -106, '', BUONO, true);
    assert.deepEqual(b.arrivati.at(-1), { k: 'a', guasto: 'caduta' });
    b.di('chiudi', 'a'); const n = f.caricate.length; mock.timers.tick(60_000);
    assert.deepEqual([f.viva, f.caricate.length, b.N.quante()], [false, n, 0], 'chiusa, non si riprova');
  } finally { mock.timers.reset(); }
});

test('quando la pagina della diretta se ne va le finestre si chiudono; una cornice che naviga non c’entra', () => {
  const b = banco(), f = b.apri();
  b.pagina.emit('did-start-navigation', { isMainFrame: false, isSameDocument: false }); b.pagina.emit('did-start-navigation', { isMainFrame: true, isSameDocument: true });
  assert.equal(b.N.quante(), 1);
  b.pagina.emit('did-start-navigation', { isMainFrame: true, isSameDocument: false });
  assert.deepEqual([b.N.quante(), f.viva, b.porta().chiusa], [0, false, true]);
  const c = banco(); const g = c.apri(); c.N.porta(c.pagina);
  assert.equal(g.viva, false, 'una pagina, una porta: chiederne un’altra chiude quello di prima');
  c.apri(); c.pagina.emit('destroyed'); assert.equal(c.N.quante(), 0);
  const d = banco(); d.apri(); d.N.chiudiTutto(); assert.equal(d.N.quante(), 0);
  // la porta di prima, chiudendosi in ritardo, non porta via quella nuova
  const e = banco(); e.apri(); const prima = e.porta(); e.N.porta(e.pagina); e.apri(); prima.emit('close'); assert.equal(e.N.quante(), 1);
  e.porta().emit('close'); assert.equal(e.N.quante(), 0, 'chi disegnava si è fermato: le finestre non restano aperte per nessuno');
});

// ── il lavoratore: riceve i punti, li da' alla scheda video, passa il quadro ─
function officina({ accese = () => true } = {}) {
  const pagina = [], app = [], tele = [];
  const di = creaLavoro((x) => pagina.push(x), (W, H, persa) => { const x = accese(tele.length) ? { W, H, persa, quadro: (p) => `quadro ${p.punti}`, chiudi() { x.chiusa = true; } } : null; tele.push(x); return x; });
  const porta = { postMessage: (x) => app.push(x) };
  di({ che: 'porta', porta });
  return { pagina, app, tele, di, arriva: (x) => porta.onmessage({ data: { k: 'a', W: 1920, H: 1080, x: 0, y: 0, w: 5, h: 5, punti: 'p', ...x } }) };
}
const APRI = { che: 'apri', k: 'a', url: BUONO, W: 1920, H: 1080, scala: 1, fps: 30 };

test('il lavoratore passa la richiesta all’app e alla pagina dà il quadro pronto', () => {
  const l = officina(); l.di(APRI); assert.deepEqual(l.app, [APRI]);
  l.arriva(); assert.deepEqual(l.pagina, [{ k: 'a', quadro: 'quadro p' }]);
  l.di({ che: 'preso', k: 'a' }); l.di({ che: 'preso', k: 'mai aperto' }); assert.deepEqual(l.app.slice(1), [{ che: 'preso', k: 'a' }]);
  l.arriva({ guasto: 'caduta' }); assert.deepEqual(l.pagina.at(-1), { k: 'a', guasto: 'caduta' }, 'si dice, e si aspetta che torni');
  l.arriva({ punti: 'q' }); assert.equal(l.pagina.at(-1).quadro, 'quadro q');
  l.di({ che: 'chiudi', k: 'a' }); assert.deepEqual([l.app.at(-1).che, l.tele[0].chiusa], ['chiudi', true]);
  const n = l.pagina.length; l.arriva(); assert.equal(l.pagina.length, n, 'chiuso, quel che arriva in ritardo si butta');
});

test('una misura sbagliata non si stira, e senza scheda video non si apre nessuna finestra', () => {
  for (const [x, perche] of [[{ W: 1279, H: 1023 }, 'misura'], [{ guasto: 'rifiutato' }, 'rifiutato']]) {
    const l = officina(); l.di(APRI); l.arriva(x);
    assert.deepEqual(l.pagina, [{ k: 'a', guasto: perche, basta: true }]); assert.equal(l.app.at(-1).che, 'chiudi');
  }
  const l = officina({ accese: () => false }); l.di(APRI);
  assert.deepEqual([l.pagina, l.app.map((x) => x.che)], [[{ k: 'a', guasto: 'scheda', basta: true }], ['chiudi']]);
});

test('la scheda video si resetta: si riaccende e si chiede tutto; se non torna si smette', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const secondi = (n) => { for (let i = 0; i < n; i++) mock.timers.tick(1000); };
  try {
    const l = officina({ accese: (n) => n !== 1 }); l.di(APRI); l.tele[0].persa();
    assert.deepEqual(l.pagina, [{ k: 'a', guasto: 'scheda' }]); l.arriva(); assert.equal(l.pagina.length, 1);
    secondi(1); assert.equal(l.tele.length, 2); assert.equal(l.app.length, 1);
    secondi(2); assert.equal(l.app.at(-1).che, 'tutto'); l.arriva(); assert.equal(l.pagina.at(-1).quadro, 'quadro p');
    const m = officina({ accese: (n) => n === 0 }); m.di(APRI); m.tele[0].persa(); secondi(30);
    assert.equal(m.tele.length, 1 + RIACCENDI); assert.deepEqual([m.pagina.at(-1), m.app.at(-1).che], [{ k: 'a', guasto: 'scheda', basta: true }, 'chiudi']);
    const c = officina({ accese: (n) => n === 0 }); c.di(APRI); c.tele[0].persa(); c.di({ che: 'chiudi', k: 'a' }); secondi(30);
    assert.equal(c.tele.length, 1, 'chiuso, non si riaccende');
  } finally { mock.timers.reset(); }
});

// ── la pagina ────────────────────────────────────────────────────────────
function lato() {
  const detti = [], fatti = [];
  let quando = null, t = 1000, svegliate = 0;
  const ponte = { apri: (k, dati, f) => { detti.push(['apri', dati]); quando = f; }, preso: () => detti.push(['preso']), passo: (k, n) => detti.push(['passo', n]), chiudi: () => detti.push(['chiudi']) };
  const foto = { apri: (u) => fatti.push('apri ' + u), tic: () => fatti.push('tic'), disegna: () => { fatti.push('foto'); return true; }, vivo: () => true, cornice: () => 'cornice', suona: false, stato: () => ({ pronta: true, ms: 20 }), chiudi: () => fatti.push('chiudi') };
  const o = creaOverlayFuori({ ponte, k: 'a|o', foto, W: 1920, H: 1080, fps: 30, sveglia: () => { svegliate++; }, ora: () => t });
  const disegnati = [], c = { drawImage: (x) => disegnati.push(x.nome) };
  const quadro = (nome) => ({ nome, close() { this.chiuso = true; } });
  return { o, foto, detti, fatti, disegnati, c, quadro, passa: (ms) => { t += ms; }, arriva: (x) => quando({ k: 'a|o', ...x }), svegliate: () => svegliate };
}
globalThis.location ||= { href: 'https://socialbot.live/' };

test('col disegno a parte non si fotografa più; la fotografia parte solo se l’altro tarda', () => {
  const l = lato(); l.o.apri('/overlay/prova?key=k');
  assert.equal(l.detti.at(-1)[1].url, 'https://socialbot.live/overlay/prova?key=k');
  l.o.tic(); l.passa(PAZIENZA_MS - 1); l.o.tic();
  assert.deepEqual(l.fatti, ['apri /overlay/prova?key=k'], 'nei primi istanti si aspetta');
  l.passa(1); l.o.tic(); assert.equal(l.fatti.at(-1), 'tic');
  const uno = l.quadro('uno'), due = l.quadro('due');
  l.arriva({ quadro: uno }); const n = l.fatti.length;
  l.o.tic(); l.o.disegna(l.c, 0, 0, 1, 1);
  assert.equal(l.fatti.length, n); assert.deepEqual(l.disegnati, ['uno']); assert.deepEqual(l.detti.at(-1), ['preso']);
  assert.equal(l.o.stato().fuori, true); assert.equal(l.o.vivo(), false, 'disegnato, finché non cambia si riposa');
  l.arriva({ quadro: due }); assert.deepEqual([l.o.vivo(), uno.chiuso], [true, true]); assert.equal(l.svegliate(), 2);
  l.o.passo(30); l.o.passo(60); assert.deepEqual(l.detti.at(-1), ['passo', 60]);
  l.o.suona = true; assert.equal(l.foto.suona, true); assert.equal(l.o.cornice(), 'cornice', 'i suoni restano della cornice');
  l.o.chiudi(); assert.deepEqual([due.chiuso, l.detti.at(-1), l.fatti.at(-1)], [true, ['chiudi'], 'chiudi']);
  const tardi = l.quadro('tardi'); l.arriva({ quadro: tardi }); assert.equal(tardi.chiuso, true, 'la memoria della scheda video si libera');
});

test('se di là qualcosa cade la fotografia torna subito, e quando riparte si smette di nuovo', () => {
  const l = lato(); l.o.apri('/overlay/prova'); l.arriva({ quadro: l.quadro('uno') });
  l.arriva({ guasto: 'caduta' }); l.o.tic(); l.o.disegna(l.c, 0, 0, 1, 1);
  assert.deepEqual(l.fatti.slice(-2), ['tic', 'foto']); assert.deepEqual([l.o.stato().fuori, l.o.stato().perche], [false, 'caduta']);
  l.arriva({ quadro: l.quadro('due') }); assert.equal(l.o.stato().fuori, true);
  l.arriva({ guasto: 'misura', basta: true }); assert.deepEqual(l.detti.at(-1), ['chiudi']); l.o.tic(); assert.equal(l.fatti.at(-1), 'tic');
  const n = l.detti.length; l.o.apri('/overlay/altra'); assert.equal(l.detti.length, n, 'finita lì: resta la fotografia'); assert.equal(l.fatti.at(-1), 'apri /overlay/altra');
});

test('la porta arriva una volta sola, dalla nostra finestra, passa al lavoratore, e ognuno sente le sue risposte', async () => {
  const ascolta = new Set(), finestra = { addEventListener: (_e, f) => ascolta.add(f), removeEventListener: (_e, f) => ascolta.delete(f) };
  const mandati = [], nati = [], port = {}; let chieste = 0;
  const nasce = () => { const L = { postMessage: (x, t) => mandati.push([x.che, x.k, t?.length || 0]), terminate() { L.finito = true; } }; nati.push(L); return L; };
  const giro = () => new Promise((ok) => setTimeout(ok, 0));
  const p = creaPonte(() => { chieste++; }, { finestra, attesaMs: 60, creaLavoro: nasce }), sentite = [];
  p.apri('a', { url: 'u' }, (x) => sentite.push(['a', x])); p.apri('b', { url: 'v' }, (x) => sentite.push(['b', x]));
  const dai = (e) => { for (const f of [...ascolta]) f(e); };
  dai({ source: 'altra', data: { sb: 'overlay-porta' }, ports: [port] }); dai({ source: finestra, data: { sb: 'altro' }, ports: [port] }); dai({ source: finestra, data: { sb: 'overlay-porta' }, ports: [] });
  await giro(); assert.deepEqual(mandati, []);
  dai({ source: finestra, data: { sb: 'overlay-porta' }, ports: [port] }); await giro();
  assert.equal(chieste, 1); assert.deepEqual(mandati, [['porta', undefined, 1], ['apri', 'a', 0], ['apri', 'b', 0]]);
  const orfano = { close() { this.chiuso = true; } };
  nati[0].onmessage({ data: { k: 'b', n: 1 } }); nati[0].onmessage({ data: { k: 'c', quadro: orfano } });
  assert.deepEqual([sentite, orfano.chiuso], [[['b', { k: 'b', n: 1 }]], true]);
  p.chiudi('b'); p.preso('b'); await giro(); assert.deepEqual(mandati.at(-1), ['chiudi', 'b', 0]);
  nati[0].onerror(); assert.deepEqual([sentite.at(-1), nati[0].finito], [['a', { k: 'a', guasto: 'lavoro', basta: true }], true]);
  // se la porta non arriva si smette, e chi aspettava lo sa
  const q = creaPonte(() => {}, { finestra, attesaMs: 5, creaLavoro: nasce }); let detto = null;
  q.apri('z', {}, (x) => { detto = x; }); await new Promise((ok) => setTimeout(ok, 30));
  assert.deepEqual([detto, ascolta.size, nati[1].finito], [{ k: 'z', guasto: 'porta', basta: true }, 0, true]);
});
