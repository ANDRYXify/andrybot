// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Le richieste al computer (schermo, audio di un programma) vanno una alla volta:
// l'app tiene pronta una risposta sola. Su un Mac la prima cattura dell'audio
// apre la domanda del sistema, e se nessuno risponde non torna piu' niente: chi
// aspetta non deve restare fermo per sempre.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { creaFila } from '../../src/web/public/js/studio-modello.js';

const giri = async (n = 12) => { for (let i = 0; i < n; i++) await Promise.resolve(); };
const mai = () => new Promise(() => {});
const porta = () => { let ok, no; const p = new Promise((a, b) => { ok = a; no = b; }); return { p, ok, no }; };

test('una alla volta, in ordine, e ognuno riceve la sua risposta', async () => {
  const fila = creaFila(), a = porta(), detto = [];
  const uno = fila(() => { detto.push('uno'); return a.p; }), due = fila(async () => { detto.push('due'); return 2; });
  await giri(); assert.deepEqual(detto, ['uno'], 'il secondo aspetta il primo');
  a.ok(1); assert.deepEqual(await Promise.all([uno, due]), [1, 2]); assert.deepEqual(detto, ['uno', 'due']);
});

test('uno che va male non ferma gli altri, nemmeno se sbaglia subito', async () => {
  const fila = creaFila(), male = fila(async () => { throw new Error('no'); }), peggio = fila(() => { throw new Error('subito'); });
  await assert.rejects(male, /no/); await assert.rejects(peggio, /subito/);
  assert.equal(await fila(async () => 'ok'), 'ok');
});

test('se il computer non risponde si smette di aspettare, e tocca al prossimo', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const tardi = [], fila = creaFila({ attesa: 1000, tardi: (x) => tardi.push(x) }), lento = porta(); let partito = false;
    const primo = fila(() => lento.p), esito = primo.then(() => 'bene', (e) => e.message), dopo = fila(async () => { partito = true; return 'io'; });
    await giri(); mock.timers.tick(999); await giri(); assert.equal(partito, false);
    mock.timers.tick(1); await giri();
    assert.equal(await esito, 'attesa'); assert.equal(await dopo, 'io');
    lento.ok('schermo'); await giri(); assert.deepEqual(tardi, ['schermo'], 'quel che arriva tardi si chiude: nessuno lo guarda');
  } finally { mock.timers.reset(); }
});

test('chi sta scegliendo con calma non viene interrotto, ma non tiene fermi gli altri', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const tardi = [], fila = creaFila({ attesa: 1000, tardi: (x) => tardi.push(x) }), mano = porta();
    const scelta = fila(() => mano.p, true), dopo = fila(async () => 'io');
    await giri(); mock.timers.tick(1000); assert.equal(await dopo, 'io');
    mano.ok('finestra'); assert.equal(await scelta, 'finestra'); assert.deepEqual(tardi, []);
  } finally { mock.timers.reset(); }
});

test('l\'attesa si conta da quando tocca a te, non da quando ti metti in fila', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const fila = creaFila({ attesa: 1000 }), a = porta(), b = porta();
    const uno = fila(() => a.p), due = fila(() => b.p);
    await giri(); mock.timers.tick(900); a.ok(1); await uno; await giri();
    mock.timers.tick(900); await giri(); b.ok(2); assert.equal(await due, 2);
  } finally { mock.timers.reset(); }
});

test('due richieste mute di fila: la terza passa lo stesso', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const fila = creaFila({ attesa: 1000 }), mute = [fila(mai), fila(mai)].map((p) => p.catch((e) => e.message)), terza = fila(async () => 3);
    for (let i = 0; i < 2; i++) { await giri(); mock.timers.tick(1000); await giri(); }
    assert.deepEqual(await Promise.all(mute), ['attesa', 'attesa']); assert.equal(await terza, 3);
  } finally { mock.timers.reset(); }
});
