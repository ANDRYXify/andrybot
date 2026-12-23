// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL GUSCIO DELL'APP PER IL COMPUTER (app/, docs/DIRETTA.md). La prova intera
// la fa app/prova.mjs coi sistemi veri; qui quello che non deve cambiare.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { abbina } from '../../app/abbina.js';
import { creaDirettaQui } from '../../app/diretta-qui.js';

const leggi = (f) => readFileSync(new URL('../../app/' + f, import.meta.url), 'utf8');
const L = (it) => it;

test('la porta della pagina: cinque cose, e nessuna dà chiavi, file o processi', () => {
  const p = leggi('ponte.cjs');
  const porta = p.slice(p.indexOf("exposeInMainWorld('socialbotApp'"), p.indexOf('} else {'));
  assert.deepEqual([...porta.matchAll(/^ {4}(\w+):/gm)].map((m) => m[1]), ['versione', 'diretto', 'usaDiretto', 'diretta', 'racconta']);
  const m = leggi('principale.js');
  for (const x of ['contextIsolation: true', 'sandbox: true', 'nodeIntegration: false']) assert.ok(m.includes(x), x);
  for (const r of m.matchAll(/ipcMain\.handle\('([^']+)', \((e[^)]*)\) => (.*)/g)) assert.ok(/daPannello\(e\)|daNoi\(e\)|\{$/.test(r[3]), r[1] + ' non guarda chi chiama');
  assert.match(m, /const SITO = \(!app\.isPackaged && process\.env\.SB_SITO\) \|\| 'https:\/\/socialbot\.live';/, 'l\'app distribuita parla solo col sito vero');
});

test('chi pubblica offre solo pacchetti di questo progetto', () => {
  const { versione, scarichi } = JSON.parse(leggi('../src/app-pubblicata.json'));
  for (const [k, u] of Object.entries(scarichi)) {
    assert.ok(['windows', 'macos'].includes(k));
    assert.ok(u.startsWith(`https://github.com/ANDRYXify/andrybot/releases/download/app-v${versione}/`), u);
  }
});

test('l\'abbinamento: conta solo la risposta con lo stato giusto, e il segreto parte solo allo scambio', async () => {
  let via; const spedite = [];
  const a = abbina({ sito: 'https://sito.test', nome: 'PC', sistema: 'windows', L, apri: (u) => { via = new URL(u); }, manda: async (u, o) => { spedite.push([u, JSON.parse(o.body)]); return { ok: true, json: async () => ({ canale: 'c', gettone: 'g' }) }; } });
  while (!via) await new Promise((ok) => setTimeout(ok, 5));
  const q = via.searchParams, base = `http://127.0.0.1:${q.get('porta')}/`;
  assert.equal((await fetch(base + '?codice=x&stato=altro')).status, 404);
  assert.equal(spedite.length, 0);
  assert.equal((await fetch(base + '?' + new URLSearchParams({ codice: 'buono', stato: q.get('stato') }))).status, 200);
  assert.equal((await a.esito).gettone, 'g');
  const [u, corpo] = spedite[0];
  assert.equal(u, 'https://sito.test/api/app/scambia');
  assert.equal(crypto.createHash('sha256').update(corpo.verificatore).digest('base64url'), q.get('sfida'));
  assert.ok(!via.href.includes(corpo.verificatore));
  const b = abbina({ sito: 'https://sito.test', L, apri: (x) => { via = new URL(x); }, manda: fetch, attesaMs: 60 });
  await assert.rejects(b.esito, { codice: 'tempo' });
});

test('la diretta da qui: senza AAC non chiede nemmeno le chiavi, e le chiavi non tornano alla pagina', async () => {
  let chieste = 0, data = null;
  const tramite = { stato: () => ({ live: false }), attiva: () => false, avvia: (_s, x) => { data = x; return { ok: true, turno: 't', margineMs: 3000 }; }, chiudiTutto() {} };
  const qui = creaDirettaQui({ creaTramite: () => tramite, creaUscita: () => {}, normalizzaMargine: () => 3000, L, chiavi: async () => { chieste++; return { stato: 200, dati: { destinazioni: [{ id: 'twitch', nome: 'Twitch', url: 'rtmp://a/b/live_segreta' }], chiuse: [] } }; } });
  const corpo = (audio) => JSON.stringify({ formato: 'o', destinazioni: ['twitch'], video: { codec: 'avc1', config: 'AQ==' }, audio: { codec: audio, config: 'EZA=', frequenza: 48000, canali: 2 }, kbps: 6000 });
  assert.equal((await qui.chiama('/api/diretta/avvio', corpo('opus'))).dati.motivo, 'audio');
  assert.equal(chieste, 0);
  const r = await qui.chiama('/api/diretta/avvio', corpo('aac'));
  assert.equal(data.destinazioni[0].url, 'rtmp://a/b/live_segreta');
  assert.ok(!JSON.stringify(r).includes('segreta'));
  assert.equal((await qui.chiama('/api/streamer/me')).stato, 404);
  assert.equal((await qui.chiama('/api/diretta/avvio', '{rotto')).stato, 400);
});
