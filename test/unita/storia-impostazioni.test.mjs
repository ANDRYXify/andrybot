// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA STORIA DELLE IMPOSTAZIONI (features/storia-impostazioni.js): torna a
// com'era solo per le chiavi di quel salvataggio, i segreti non viaggiano nel
// tempo, e il ritorno si annulla allo stesso modo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-storia-imp-');
const S = await import('../../src/features/storia-impostazioni.js');
test.after(() => casa.pulisci());

test('le differenze: solo le chiavi cambiate, col valore di prima, e senza segreti', () => {
  const prima = { tono: 'serio', frasi: ['a'], overlayKey: 'vecchia', youtube: { canale: 'x', apiKey: 'K1' }, fisso: 1 };
  const dopo = { tono: 'amichevole', frasi: ['a'], overlayKey: 'nuova', youtube: { canale: 'y', apiKey: 'K2' }, fisso: 1, nuovo: true };
  const d = S.differenze(prima, dopo);
  assert.deepEqual(Object.keys(d).sort(), ['nuovo', 'tono', 'youtube']);
  assert.deepEqual(d.tono, { c: true, v: 'serio' });
  assert.deepEqual(d.nuovo, { c: false });
  assert.deepEqual(d.youtube.v, { canale: 'x' }, 'la chiave dell\'API non si scrive nella storia');
  assert.ok(!JSON.stringify(d).includes('vecchia') && !JSON.stringify(d).includes('K1'));
  assert.deepEqual(S.differenze(prima, { ...prima, youtube: { canale: 'x', apiKey: 'K9' } }), {}, 'cambiare solo un segreto non e\' una voce');
});

test('tornare a com\'era rimette solo quelle chiavi, coi segreti di adesso', () => {
  const login = 'storia1';
  const v0 = { tono: 'serio', youtube: { canale: 'x', apiKey: 'K1' }, linguaTwitch: 'it' };
  const v1 = { tono: 'amichevole', youtube: { canale: 'y', apiKey: 'K1' }, linguaTwitch: 'it', frasi: ['ciao'] };
  const voce = S.annota(login, v0, v1, { chi: 'mario', ora: 1_000_000 });
  // intanto il bot scrive da se' e lo streamer ruota la chiave
  const adesso = { ...v1, linguaTwitch: 'en', youtube: { canale: 'y', apiKey: 'K2' } };
  const indietro = S.comeEra(adesso, voce);
  assert.equal(indietro.tono, 'serio');
  assert.equal('frasi' in indietro, false, 'una chiave che prima non c\'era sparisce');
  assert.deepEqual(indietro.youtube, { canale: 'x', apiKey: 'K2' }, 'il canale torna, la chiave resta quella di adesso');
  assert.equal(indietro.linguaTwitch, 'en', 'quello che il salvataggio non aveva toccato resta com\'e\'');
});

test('salvataggi ravvicinati della stessa persona fanno una voce sola, che torna a prima di tutti', () => {
  const login = 'storia2';
  S.annota(login, { a: 1 }, { a: 2 }, { chi: 'x', ora: 10_000 });
  S.annota(login, { a: 2 }, { a: 3, b: 1 }, { chi: 'x', ora: 20_000 });
  const [v] = S.elenco(login);
  assert.equal(S.elenco(login).length, 1);
  assert.deepEqual(S.comeEra({ a: 3, b: 1 }, v), { a: 1 });
  S.annota(login, { a: 3 }, { a: 4 }, { chi: 'x', ora: 20_000 + S.UNISCI_MS + 1 });
  S.annota(login, { a: 4 }, { a: 5 }, { chi: 'altro', ora: 20_000 + S.UNISCI_MS + 2 });
  assert.equal(S.elenco(login).length, 3, 'dopo un minuto, o da un\'altra persona, e\' una voce nuova');
});

test('la vista del pannello non porta valori; la storia tiene le ultime MAX', () => {
  const login = 'storia3';
  for (let i = 0; i < S.MAX + 4; i++) S.annota(login, { n: i }, { n: i + 1, segreto: 'niente' }, { chi: 'x', ora: i * (S.UNISCI_MS + 1) });
  const v = S.vista(login);
  assert.equal(v.length, S.MAX);
  assert.deepEqual(Object.keys(v[0]).sort(), ['chi', 'chiavi', 'come', 'id', 'ts']);
});

test('dal file esportato alle impostazioni', () => {
  assert.deepEqual(S.daFile({ formato: 1, dati: { streamers: [{ login: 'a', settings: '{"tono":"serio"}' }] } }), { tono: 'serio' });
  assert.deepEqual(S.daFile({ tono: 'serio' }), { tono: 'serio' });
  assert.equal(S.daFile({ formato: 1, dati: {} }), null);
  assert.equal(S.daFile('testo'), null);
});

test('anche una voce che portasse un segreto intero (una voce vecchia, scritta a mano) non lo rimette', () => {
  const voce = { prima: { overlayKey: { c: true, v: 'trapelata' }, apiKey: { c: false }, tono: { c: true, v: 'serio' } } };
  const indietro = S.comeEra({ overlayKey: 'nuova', apiKey: 'chiave-di-adesso', tono: 'allegro' }, voce);
  assert.equal(indietro.overlayKey, 'nuova');
  assert.equal(indietro.apiKey, 'chiave-di-adesso', 'e non la toglie nemmeno');
  assert.equal(indietro.tono, 'serio');
});
