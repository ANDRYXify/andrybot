// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import { cosaCambia, kickDiverso, leggi, recenti, tagDi, vaChiesto, LIMITI } from '../../src/web/public/js/studio-canale.js';
import { normalizza } from '../../src/web/public/js/studio-modello.js';

const REGIA = {
  permessi: { broadcast: true }, canale: { title: 'Ranked  fino a tardi', gameName: 'VALORANT', tags: ['Italiano', 'chill'] },
  piattaforme: { twitch: { collegato: true }, kick: { collegato: true, canale: true, titolo: 'Ranked fino a tardi', azione: '/auth/kick' } },
};

test('si manda solo quello che è cambiato davvero', () => {
  const ora = leggi(REGIA), uguale = { titolo: ' Ranked fino a tardi ', categoria: 'VALORANT', tag: ['Italiano', 'chill'] };
  assert.equal(cosaCambia(ora, uguale), null);
  assert.deepEqual(cosaCambia(ora, { ...uguale, titolo: 'Si chiacchiera' }), { titolo: 'Si chiacchiera' });
  assert.deepEqual(cosaCambia(ora, { ...uguale, categoria: 'Just Chatting', tag: [] }), { giocoNome: 'Just Chatting', tags: [] });
  assert.equal(cosaCambia(ora, { ...uguale, titolo: '   ' }), null, 'un titolo vuoto non parte: le piattaforme non lo vogliono');
});

test('i tag sono di Twitch: chi sta solo su Kick non li manda', () => {
  const soloKick = leggi({ ...REGIA, piattaforme: { twitch: { collegato: false }, kick: REGIA.piattaforme.kick } });
  assert.deepEqual(soloKick.dove.map((d) => d.id), ['kick']);
  assert.equal(cosaCambia(soloKick, { titolo: soloKick.titolo, categoria: soloKick.categoria, tag: ['nuovo'] }), null);
  assert.deepEqual(tagDi('italiano, #Chill , italiano, due parole,'), ['italiano', 'Chill', 'dueparole']);
  assert.equal(tagDi(Array.from({ length: 30 }, (_, i) => 't' + i)).length, LIMITI.tag);
});

test('prima di andare live si chiede solo quando ha senso', () => {
  const ora = leggi(REGIA), si = { chiedi: true, dest: ['twitch'], ora, fresco: false };
  assert.equal(vaChiesto(si), true);
  assert.equal(vaChiesto({ ...si, chiedi: false }), false, 'l\'ha spento lui');
  assert.equal(vaChiesto({ ...si, fresco: true }), false, 'l\'ha appena cambiato');
  assert.equal(vaChiesto({ ...si, dest: ['abc123'] }), false, 'va altrove, dove titolo e categoria non arrivano');
  assert.equal(vaChiesto({ ...si, ora: null }), false, 'se non si leggono, si parte lo stesso');
  assert.equal(vaChiesto({ ...si, ora: leggi({ ...REGIA, permessi: {}, piattaforme: { twitch: { collegato: true } } }) }), false, 'senza permesso non c\'è niente da confermare');
});

test('un titolo diverso su Kick si vede, uno uguale no', () => {
  assert.equal(kickDiverso(leggi(REGIA)), '');
  const k = leggi({ ...REGIA, piattaforme: { ...REGIA.piattaforme, kick: { ...REGIA.piattaforme.kick, titolo: 'Vecchio' } } });
  assert.equal(kickDiverso(k), 'Vecchio');
});

test('i recenti e la scelta di chiedere stanno col documento dello Studio, puliti', () => {
  const v = (t, c) => ({ titolo: t, categoria: c });
  assert.deepEqual(recenti([v('A', 'x'), v('a', 'X'), v('', 'x'), v('B', '')]).map((x) => x.titolo), ['A', 'B']);
  assert.equal(recenti(Array.from({ length: 20 }, (_, i) => v('T' + i, ''))).length, LIMITI.recenti);
  const s = normalizza({ scelte: { titoli: [v('A', 'x'), null, 4], chiediCanale: false } }).scelte;
  assert.deepEqual([s.titoli.length, s.chiediCanale], [1, false]);
  assert.deepEqual([normalizza(null).scelte.titoli, normalizza(null).scelte.chiediCanale], [[], true]);
});
