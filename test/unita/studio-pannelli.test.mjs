// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import { avanzamento, daQuanto, durata, nascosti, raggruppa } from '../../src/web/public/js/studio-pannelli.js';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const { pulisci } = cartellaUsaEGetta('studio-pannelli');
test.after(pulisci);
const { memory, registroDonazioni, streamers } = await import('../../src/db.js');
const A = await import('../../src/features/attivita.js');
const { AlertsEngine } = await import('../../src/features/alerts.js');
const it = (a) => a;
const riga = (canale, tipo, d) => memory.logMessage(canale, '[evento]', '', `${tipo} ${JSON.stringify(d)}`, true);

test('una raffica di follow è una riga sola, e non si mangia il resto', () => {
  const v = (min, cosa, chi) => ({ id: chi, ts: 1e12 - min * 60000, cosa, chi });
  const r = raggruppa([v(0, 'follow', 'a'), v(1, 'follow', 'b'), v(2, 'follow', 'c'), v(2, 'raid', 'd'), v(3, 'follow', 'e'), v(9, 'follow', 'f'), v(9, 'boh', 'g')]);
  assert.deepEqual(r.map((x) => [x.cosa, x.chi, x.altri]), [['follow', 'a', 2], ['raid', 'd', 0], ['follow', 'e', 0], ['follow', 'f', 0]]);
  assert.deepEqual(raggruppa([v(0, 'raid', 'd'), v(1, 'follow', 'a')], ['at:raid']).map((x) => x.chi), ['a']);
  assert.deepEqual(raggruppa(null), []);
});

test('un obiettivo parte da dove sei, e non passa mai il cento per cento', () => {
  assert.deepEqual(avanzamento({ id: 'g1', partenza: 380, obiettivo: 500 }, { g1: 32 }), { ora: 412, meta: 500, parte: 412 / 500, fatto: false });
  assert.deepEqual(avanzamento({ id: 'g1', obiettivo: 10 }, { g1: 25 }), { ora: 25, meta: 10, parte: 1, fatto: true });
  assert.equal(avanzamento({ id: 'x' }, null).parte, 0);
});

test('i tempi si leggono, e una scelta rovinata non rompe niente', () => {
  assert.deepEqual([0, 5, 65, 3000].map((m) => daQuanto(m * 60000, it)), ['ora', '5 min', '1 h', '2 g']);
  assert.equal(durata(5400000), '1:30');
  assert.deepEqual(nascosti(['at:raid', 'at:raid', '<b>', 7, 'nu:bit']), ['at:raid', 'nu:bit']);
  assert.deepEqual(nascosti('x'), []);
});

test('un abbonamento regalato si legge una volta, col nome di chi lo fa', () => {
  assert.equal(A.voceDa('channel.subscribe', { is_gift: true, user_name: 'chi riceve' }), null);
  assert.deepEqual(A.voceDa('channel.subscription.gift', { total: 5, user_name: 'Tommy' }), { cosa: 'regalo', chi: 'Tommy', quanto: 5 });
  assert.equal(A.voceDa('channel.cheer', { is_anonymous: true, user_name: 'x', bits: 100 }).chi, '');
  assert.equal(A.voceDa('channel.raid', { from_broadcaster_user_name: 'Nott', viewers: 23 }).quanto, 23);
  assert.equal(A.voceDa('channel.hype_train.begin', {}), null);
});

test('l’attività è solo del suo canale, e le donazioni solo di chi possiede il canale', () => {
  riga('uno', 'channel.follow', { user_name: 'Giada' }); riga('due', 'channel.follow', { user_name: 'Altrui' });
  registroDonazioni.segna('kofi:uno:1', { login: 'uno', fonte: 'kofi', importo: 500, valuta: 'EUR', nome: 'Sere', messaggio: 'ciao' });
  assert.deepEqual(A.elenco('uno').map((v) => v.chi), ['Giada']);
  assert.deepEqual(A.elenco('uno', { donazioni: true }).map((v) => [v.cosa, v.quanto]).sort(), [['dono', 5], ['follow', 0]]);
  const suo = A.elenco('due')[0].id;
  assert.equal(A.evento('uno', suo), null, 'l’id di un altro canale non apre niente');
  assert.equal(A.evento('due', suo).dati.user_name, 'Altrui');
  for (const x of ['', 'e', 'e1;drop', 'd1', null]) assert.equal(A.evento('uno', x), null);
});

test('rimandare un avviso lo fa rivedere senza ricontare', () => {
  streamers.request('uno', 'Uno', '1');
  const partiti = [], al = new AlertsEngine({ effects: { emit: (ch, p) => partiti.push(p) } });
  const sett = { alerts: { attivo: true, follow: { attivo: true, testo: '{user} qui' } }, overlayGoals: [{ id: 'g1', attivo: true, tipo: 'follower', obiettivo: 10 }] };
  streamers.setSettings('uno', sett);
  assert.equal(al.rimanda('uno', 'channel.follow', { user_name: 'Giada', user_login: 'giada' }), true);
  assert.deepEqual(partiti.map((p) => [p.tipo, p.testo]), [['alert', 'Giada qui']]);
  assert.equal(streamers.get('uno').settings.overlayStato, undefined, 'obiettivi e ultimo follower restano com’erano');
  streamers.setSettings('uno', { ...sett, alerts: { ...sett.alerts, follow: { attivo: false } } });
  assert.equal(al.rimanda('uno', 'channel.follow', { user_name: 'Giada' }), false);
});
