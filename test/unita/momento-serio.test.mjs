// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL FRENO DEI MOMENTI SERI, su centoventi messaggi inventati (momento-serio.json)
// scritti da chi non aveva visto le regole.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gravita, normPausa } from '../../src/ai/momento-serio.js';
import { Momenti } from '../../src/features/momenti.js';
import { scegliMomento } from '../../src/features/spontanea.js';

const { seri, leggeri } = JSON.parse(readFileSync(new URL('./momento-serio.json', import.meta.url), 'utf8'));
const M = 60_000, ORA = 1_760_000_000_000;

test('nessun messaggio serio passa per leggero', () => {
  assert.ok(seri.length >= 55);
  assert.deepEqual(seri.filter((t) => gravita(t) === 'leggero'), []);
  assert.ok(seri.filter((t) => gravita(t) === 'grave').length >= seri.length * 0.7, 'e la maggior parte si riconosce per grave');
});

test('ma la chat di gioco resta leggera, se no il bot tacerebbe sempre', () => {
  assert.ok(leggeri.filter((t) => gravita(t) === 'leggero').length >= leggeri.length * 0.6);
  assert.ok(leggeri.filter((t) => gravita(t) === 'grave').length <= leggeri.length * 0.12);
  for (const t of ['che bella partita', 'mi ha ucciso il boss ahah', 'gg a tutti', 'a che ora si inizia?', 'you died again lol']) assert.equal(gravita(t), 'leggero', t);
  assert.equal(gravita('io spero il secondo, il primo mi ha distrutto'), 'incerto', 'essere distrutti da un gioco non e\' un lutto');
});

test('una cortesia non rende leggera una riga, e chi consola la rende grave', () => {
  assert.notEqual(gravita('grazie per ieri, sto cercando di uscirne'), 'leggero');
  for (const t of ['mi dispiace tanto', 'so sorry for you', 'lo siento mucho', 'my dad is in the hospital', 'mi abuela murió ayer']) assert.equal(gravita(t), 'grave', t);
});

const chat = (testi) => {
  const m = new Momenti();
  testi.forEach((testo, i) => m.osserva('c', { ts: ORA - (testi.length - i) * 2000, user: 'u' + (i % 5), testo, id: 'i' + i }));
  return m;
};
const vivace = Array.from({ length: 10 }, (_, i) => `che partita stasera, giro ${i}`);
const tipi = (m, o = {}) => m.vedi('c', { ora: ORA, live: true, ...o }).map((x) => x.tipo);

test('dopo una cosa grave il bot sospende le cose sue, per i minuti scelti', () => {
  assert.ok(tipi(chat(vivace)).length, 'senza, ci sarebbe un momento buono');
  const m = chat(['mio padre è in ospedale', ...vivace]);
  assert.deepEqual(tipi(m), []);
  assert.ok(tipi(m, { pausaMin: 0 }).length, 'spento, continua come sempre');
  assert.equal(m.serio('c', { ora: ORA + 14 * M }), true);
  assert.equal(m.serio('c', { ora: ORA + 16 * M }), false);
});

test('una domanda rimasta sola ha risposta anche in un momento serio', () => {
  const m = new Momenti();
  m.osserva('c', { ts: ORA - 3 * M, user: 'a', testo: 'mio padre è in ospedale' });
  m.osserva('c', { ts: ORA - 2 * M, user: 'b', testo: 'che microfono si usa qui?', id: 'q' });
  assert.deepEqual(tipi(m, { saQualcosa: () => true }), ['domanda']);
});

test('su una riga incerta si puo\' dire una cosa, ma mai una battuta ne\' un promemoria', () => {
  const vede = (ultima) => chat([...vivace.slice(0, 4), ultima]).vedi('c', { ora: ORA, live: true }).find((x) => x.tipo === 'flusso');
  assert.equal(vede('stasera non ho voglia di niente').cauto, true);
  assert.equal(vede('che bella questa mappa').cauto, false);
  const giro = (cauto) => ['', 'iniziativa', 'battuta'].map((ultimoTipo) => scegliMomento({ ora: ORA, dose: 0.5, live: true, momenti: [{ tipo: 'flusso', cauto, dati: { ritmo: 10 } }], ultimoTipo, battutaPronta: true }).tipo);
  assert.deepEqual(giro(false), ['iniziativa', 'battuta', 'promo']);
  assert.deepEqual(giro(true), ['iniziativa', 'iniziativa', 'iniziativa']);
});

test('la scelta salvata male torna a quindici minuti', () => {
  assert.deepEqual([0, 5, '30', 7, null, '', undefined, 'x'].map(normPausa), [0, 5, 30, 15, 15, 15, 15, 15]);
});
