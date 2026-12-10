// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// SCRIVERCI DAL SITO (/contatti): il messaggio arriva solo con la prova di
// lavoro e un modo di rispondere, resta sul server anche se l'avviso non parte,
// e lo legge solo l'admin. Chi e' entrato viene riconosciuto dal server, non
// da quello che scrive nel modulo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-contatti-');
const { default: express } = await import('express');
const { ingressoDb } = await import('../../src/db.js');
const { azzeraTetti } = await import('../../src/features/ingresso.js');
const P = await import('../../src/features/ingresso-prova.js');
const C = await import('../../src/features/contatti.js');
const { montaContatti } = await import('../../src/web/rotte-contatti.js');

const CHIAVE = 'chiave-della-prova-per-i-contatti';
const avvisi = [];
let guasto = false;
let entrato = null;
const app = express();
app.use(express.json());
montaContatti(app, {
  wrap: (fn) => (req, res, next) => fn(req, res, next).catch(next),
  requireAdmin: (req, res, next) => (req.get('x-admin') === 'si' ? next() : res.status(403).json({ errore: 'admin' })),
  currentUser: () => entrato, store: ingressoDb, chiaveProva: CHIAVE, paginaContatti: '/dev/null',
  avvisaAdmin: async (m) => { if (guasto) throw new Error('telegram giu'); avvisi.push(m); }, baseUrl: 'https://socialbot.live',
});
const server = app.listen(0);
const base = `http://127.0.0.1:${server.address().port}`;
test.after(() => { server.close(); casa.pulisci(); });

const prova = (scopo = 'contatti') => { const s = P.creaSfida({ chiave: CHIAVE, scopo }); return { sfida: s.sfida, numero: P.risolvi(s.sfida, s.bit) }; };
const manda = (corpo, admin = false) => fetch(base + '/api/contatti', { method: 'POST', headers: { 'content-type': 'application/json', ...(admin ? { 'x-admin': 'si' } : {}) }, body: JSON.stringify(corpo) });
const leggi = (admin = true) => fetch(base + '/api/admin/contatti', { headers: admin ? { 'x-admin': 'si' } : {} });

test('senza la prova di lavoro, o con quella di un altro scopo, non arriva niente', async () => {
  azzeraTetti();
  assert.equal((await (await manda({ testo: 'ciao a tutti', contatti: { mail: 'a@b.it' } })).json()).codice, 'prova');
  assert.equal((await (await manda({ testo: 'ciao a tutti', contatti: { mail: 'a@b.it' }, ...prova('aiuto') })).json()).codice, 'prova');
  assert.equal(C.elenco().length, 0);
});

test('serve un testo e un modo di risponderti', async () => {
  azzeraTetti();
  assert.equal((await (await manda({ testo: 'ok', contatti: { mail: 'a@b.it' }, ...prova() })).json()).codice, 'testo');
  assert.equal((await (await manda({ testo: 'una domanda vera', contatti: { mail: 'non-una-mail' }, ...prova() })).json()).codice, 'contatti');
  assert.equal(C.elenco().length, 0);
});

test('un messaggio giusto resta sul server e avvisa l\'admin, con il tema e chi ha scritto', async () => {
  azzeraTetti();
  entrato = { login: 'canale-vero' };
  const r = await manda({ tema: 'sospeso', nome: 'Mario', conto: 'finto', testo: 'Il mio bot\n\n\n\nè fermo', lingua: 'es', contatti: { mail: 'mario@esempio.it' }, ...prova() });
  assert.equal(r.status, 200);
  const [m] = C.elenco();
  assert.equal(m.tema, 'sospeso');
  assert.equal(m.conto, 'canale-vero', 'il conto lo dice la sessione, non il modulo');
  assert.equal(m.testo, 'Il mio bot\n\nè fermo');
  assert.equal(m.lingua, 'es');
  assert.deepEqual(m.risposta, { mail: 'mario@esempio.it' });
  assert.equal(avvisi.length, 1);
  assert.match(avvisi[0].testo, /mario@esempio\.it/);
  assert.equal(avvisi[0].link, 'https://socialbot.live/');
  entrato = null;
});

test('se l\'avviso non parte il messaggio non si perde', async () => {
  azzeraTetti();
  guasto = true;
  const prima = C.elenco().length;
  assert.equal((await manda({ tema: 'boh', testo: 'avviso giù, messaggio su', contatti: { telegram: '@qualcuno' }, ...prova() })).status, 200);
  guasto = false;
  assert.equal(C.elenco().length, prima + 1);
  assert.equal(C.elenco()[0].tema, 'altro', 'un tema sconosciuto diventa «altro»');
});

test('li legge e li segna solo l\'admin', async () => {
  assert.equal((await leggi(false)).status, 403);
  const { voci } = await (await leggi()).json();
  assert.ok(voci.length >= 2);
  const id = voci[0].id;
  const segna = (admin, letto) => fetch(base + '/api/admin/contatti/letto', { method: 'POST', headers: { 'content-type': 'application/json', ...(admin ? { 'x-admin': 'si' } : {}) }, body: JSON.stringify({ id, letto }) });
  assert.equal((await segna(false, true)).status, 403);
  assert.equal((await segna(true, true)).status, 200);
  assert.equal(C.elenco().find((x) => x.id === id).letto, true);
  assert.equal((await segna(true, false)).status, 200);
  assert.equal(C.elenco().find((x) => x.id === id).letto, false);
});

test('chi insiste trova il tetto: cinque l\'ora dallo stesso indirizzo', async () => {
  azzeraTetti();
  const esiti = [];
  for (let i = 0; i < 6; i++) esiti.push((await manda({ testo: 'messaggio numero ' + i, contatti: { mail: 'x@y.it' }, ...prova() })).status);
  assert.deepEqual(esiti, [200, 200, 200, 200, 200, 429]);
});

test('se ne tengono gli ultimi MAX, i piu\' nuovi', () => {
  for (let i = 0; i < C.MAX + 5; i++) C.salva({ id: 'n' + i, ts: i, tema: 'altro', risposta: { mail: 'a@b.it' }, testo: 'x' + i, letto: false });
  const v = C.elenco();
  assert.equal(v.length, C.MAX);
  assert.equal(v[0].id, 'n' + (C.MAX + 4));
});
