// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// UN MODO SOLO DI APRIRE UN FLUSSO, e un battito che si vede.
//
// Un EventSource nudo muore per sempre al primo 502 di un riavvio dietro il
// proxy (misurato: scripts/verifica-flusso.mjs). Percio' nessuna pagina apre un
// EventSource per conto suo: passa da flusso.js, che riapre, rilegge, e sente
// il battito. E il battito del server agli overlay e' un evento, perche' un
// commento SSE la pagina non lo vede.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '../..');
const PUB = join(RAD, 'src/web/public');
const leggi = (f) => readFileSync(join(RAD, f), 'utf8');

const casa = cartellaUsaEGetta('andrybot-flusso-');
const { EffectsEngine } = await import('../../src/features/effects.js');
test.after(() => casa.pulisci());

test('il battito agli overlay e\' un evento con un tipo, al tracking un commento', () => {
  const e = new EffectsEngine();
  const ovl = [], trk = [];
  e.addClient('canale', { write: (s) => ovl.push(s) });
  e.addTrkClient('canale', { write: (s) => trk.push(s) });
  const prima = Date.now();
  e.ping();
  assert.equal(ovl.length, 1);
  assert.match(ovl[0], /^data: \{[^\n]*\}\n\n$/, 'l\'overlay riceve un evento che puo\' riconoscere');
  const b = JSON.parse(ovl[0].slice(6));
  assert.equal(b.tipo, 'battito');
  assert.ok(b.ora >= prima && b.ora <= Date.now(), 'con l\'ora del server: l\'orologio di tutti i conti in scena');
  assert.deepEqual(trk, [': ping\n\n'], 'il tracking riceve il commento di sempre');
  e.ping();
  assert.equal(ovl.length, 2, 'un battito per chiamata, non di piu\'');
});

test('ogni pagina che apre un flusso carica flusso.js prima della sua app', () => {
  for (const [pagina, app] of [['overlay.html', 'overlay-app.js'], ['tracking-play.html', 'tracking-play.js'],
    ['tracking-overlay.html', 'tracking-overlay.js'], ['tracking-detector.html', 'tracking-overlay.js'], ['index.html', 'app.js']]) {
    const h = leggi('src/web/public/' + pagina);
    const iFlusso = h.search(/<script src="\/?flusso\.js"/);
    const iApp = h.search(new RegExp('<script src="/?' + app.replace('.', '\\.') + '"'));
    assert.ok(iFlusso >= 0, `${pagina} carica flusso.js`);
    assert.ok(iApp >= 0, `${pagina} carica ${app}`);
    assert.ok(iFlusso < iApp, `${pagina}: flusso.js viene prima di ${app}`);
  }
});

test('nessuna pagina apre un EventSource per conto suo', () => {
  for (const f of readdirSync(PUB).filter((n) => n.endsWith('.js') && n !== 'flusso.js')) {
    const s = readFileSync(join(PUB, f), 'utf8');
    assert.ok(!/new EventSource\(/.test(s), `${f} apre un EventSource nudo: al primo 502 morirebbe per sempre`);
  }
  assert.ok(/new EventSource\(url\)/.test(leggi('src/web/public/flusso.js')), 'flusso.js e\' l\'unico a farlo');
});

test('l\'overlay ignora il battito, riapre da solo e al ritorno rilegge il tema', () => {
  const o = leggi('src/web/public/overlay-app.js');
  assert.ok(/if \(dati\.tipo === 'battito'\) \{ campioneOra\(dati\.ora\); return; \}/.test(o), 'il battito non e\' un evento da mostrare: porta solo l\'ora del server');
  assert.ok(/suAperto: \(\) => caricaTema\(\),/.test(o), 'il tema si legge a ogni apertura riuscita, anche la prima dopo dei tentativi falliti');
  assert.ok(/SB_FLUSSO\.apri\(urlStream,\s*\{[^}]*silenzio:\s*75000/.test(o), 'il flusso dell\'overlay ha un silenzio ammesso');
  assert.ok(/suRitorno: \(n, fermoMs\) => \{ caricaTema\(\);/.test(o), 'al ritorno rilegge il tema');
  assert.ok(/guaio\('flusso-tornato'[^\n]*\{ fermoMs: fermoMs \|\| 0 \}\)/.test(o), 'e racconta quanto e\' rimasto senza segnale, come numero');
  assert.ok(/suCaduta: \(\) => guaio\('flusso-caduto'/.test(o), 'una caduta si racconta al server');
});

test('il ponte della regia manda un battito visibile e la pagina lo aspetta', () => {
  const s = leggi('src/web/server.js');
  assert.ok(/const battito = setInterval\([^\n]*'data: \{"tipo":"battito"\}\\n\\n'[^\n]*, 15000\);/.test(s), 'il server manda un evento ogni 15 s');
  const a = leggi('src/web/public/app.js');
  assert.ok(/SB_FLUSSO\.apri\('\/api\/streamer\/regia\/ponte',\s*\{\s*silenzio:\s*75000/.test(a), 'il pannello aspetta il battito');
  assert.ok(/d\.tipo !== 'regia' \|\| !d\.passo\) return/.test(a), 'e ignora quello che non e\' un passo di regia');
});

test('una caduta che torna da sola e\' un avviso; un buco da un minuto e\' un errore', async () => {
  const { livelloGuaio, FERMO_GRAVE_MS } = await import('../../src/features/effects.js');
  assert.equal(livelloGuaio('flusso-caduto'), 'warn', 'la caduta da sola non dice ancora niente');
  assert.equal(livelloGuaio('flusso-tornato', 3000), 'warn', 'tre secondi di rete ballerina non degradano il sistema');
  assert.equal(livelloGuaio('flusso-tornato'), 'warn', 'un overlay vecchio che non misura il buco vale come buco corto');
  assert.equal(livelloGuaio('flusso-tornato', FERMO_GRAVE_MS), 'error', 'un minuto senza segnale e\' un errore');
  assert.equal(livelloGuaio('video', 0), 'error', 'gli altri guai restano errori');
  const s = leggi('src/web/server.js');
  assert.match(s, /logOverlay\[effectsMod\.livelloGuaio\(dove, fermoMs\)\]/, 'il server sceglie il livello da li\'');
});

test('al ritorno il flusso dice quanti tentativi e quanto e\' rimasto senza segnale', async () => {
  const { runInNewContext } = await import('node:vm');
  let adesso = 0;
  const timer = [], sorgenti = [];
  class FintoES { constructor(url) { this.url = url; this.readyState = 0; sorgenti.push(this); } close() { this.readyState = 2; } }
  const finestra = {};
  runInNewContext(leggi('src/web/public/flusso.js'), {
    window: finestra, EventSource: FintoES, performance: { now: () => adesso },
    setTimeout: (f, ms) => { timer.push({ f, quando: adesso + ms }); return timer.length; },
    clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {}, Promise,
  });
  const ritorni = [];
  finestra.SB_FLUSSO.apri('/flusso', { suRitorno: (n, ms) => ritorni.push([n, ms]) });
  const avanti = (ms) => { adesso += ms; for (const t of timer.splice(0)) if (t.quando <= adesso) t.f(); else timer.push(t); };
  sorgenti.at(-1).onopen();
  adesso = 10_000;
  sorgenti.at(-1).onerror();
  avanti(1000);
  sorgenti.at(-1).onerror();
  avanti(2000);
  sorgenti.at(-1).onopen();
  assert.deepEqual(ritorni, [[2, 3000]], 'due tentativi, tre secondi senza segnale');
});
