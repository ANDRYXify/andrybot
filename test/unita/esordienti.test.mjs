// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// CHI E' APPENA ARRIVATO IN CHAT (features/esordienti.js). Lo leggono lo scudo e
// l'overlay: chi e' di casa non deve passarci mai, chi e' nuovo ci resta finche'
// e' nuovo davvero, e un riavvio non trasforma nessuno in uno sconosciuto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { segna, scorda, _azzera, NUOVO_MS, DI_CASA } from '../../src/features/esordienti.js';

const m = (x = {}) => ({ channel: 'casa', user: 'nuovino', text: 'ciao', id: 'a', ...x });
test.beforeEach(() => _azzera());

test('su Twitch nuovo e\' chi scrive la prima volta, e le sue righe restano insieme', () => {
  assert.deepEqual(segna(m({ isFirst: true, text: 'uno', id: '1' })), { nuovo: true, prima: [] });
  assert.deepEqual(segna(m({ text: 'due', id: '2' })), { nuovo: true, prima: [{ testo: 'uno', id: '1' }] });
  assert.equal(segna(m({ user: 'NUOVINO', text: 'tre', id: '3' })).prima.length, 2, 'le maiuscole non lo sdoppiano');
  assert.equal(segna(m({ user: 'habitue' })).nuovo, false, 'chi non e\' alla prima riga e\' di casa');
  assert.equal(segna(m({ channel: 'altra' })).nuovo, false, 'il canale accanto non c\'entra');
});

test('dopo dieci righe, o dopo un giorno, non e\' piu\' uno sconosciuto', () => {
  const t0 = 1_000_000;
  segna(m({ isFirst: true }), { ora: t0 });
  for (let i = 1; i < DI_CASA; i++) assert.equal(segna(m(), { ora: t0 + i }).nuovo, true, 'riga ' + (i + 1));
  assert.equal(segna(m(), { ora: t0 + 60 }).nuovo, false);
  segna(m({ user: 'altro', isFirst: true }), { ora: t0 });
  assert.equal(segna(m({ user: 'altro' }), { ora: t0 + NUOVO_MS + 1 }).nuovo, false);
});

test('mod, VIP, abbonati, streamer e il bot non sono mai nuovi', () => {
  for (const chi of ['isMod', 'isVip', 'isSub', 'isBroadcaster', 'isSelf']) assert.equal(segna(m({ user: chi, isFirst: true, [chi]: true })).nuovo, false, chi);
  segna(m({ isFirst: true }));
  assert.equal(segna(m({ isVip: true })).nuovo, false, 'un VIP appena dato vale subito');
  assert.equal(segna(m()).nuovo, false, 'e resta');
});

test('fuori da Twitch lo dice la memoria della chat, chiesta una volta sola a persona', () => {
  let chieste = 0;
  const scriveva = (_c, u) => { chieste++; return u === 'vecchio'; };
  const k = (x) => segna(m({ piattaforma: 'kick', ...x }), { scriveva });
  assert.equal(k({}).nuovo, true);
  assert.equal(k({}).nuovo, true);
  for (let i = 0; i < 4; i++) assert.equal(k({ user: 'vecchio' }).nuovo, false);
  assert.equal(chieste, 2);
  assert.equal(segna(m()).nuovo, false, 'lo stesso nome su Twitch e\' un\'altra persona');
});

test('bannato: se torna, per Twitch ha gia\' scritto', () => {
  segna(m({ isFirst: true }));
  scorda('CASA', 'twitch', 'Nuovino');
  assert.equal(segna(m()).nuovo, false);
});

test('senza nome o senza canale non si segna niente', () => {
  for (const x of [{ user: '' }, { channel: '' }]) assert.deepEqual(segna(m({ isFirst: true, ...x })), { nuovo: false, prima: [] });
});
