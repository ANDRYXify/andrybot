// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL RICHIAMO DELLE PAROLE VIETATE, una volta ogni trenta secondi per chat.
// Fuori da Twitch il gestore dei messaggi nasce a ogni messaggio (bot.js,
// messaggioEsterno): il tempo dell'ultimo richiamo tenuto dentro al gestore
// ripartiva ogni volta, e su Kick e YouTube il richiamo usciva a ogni parola.
// La chat e' il canale su una piattaforma: Twitch e Kick dello stesso canale
// sono due chat, e ognuna ha il suo richiamo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('richiamo-');
const { streamers } = await import('../../src/db.js');
const { createMessageHandler } = await import('../../src/features/handler.js');
test.after(() => casa.pulisci());

const CANALE = 'richiamato';
streamers.upsertApproved(CANALE, 'Richiamato', '1');
streamers.setSettings(CANALE, { paroleVietate: ['brutta'] });

const detti = [];
// come messaggioEsterno: un gestore nuovo per ogni messaggio
const gestore = () => createMessageHandler({ chat: { say: (_c, t) => detti.push(t) }, botLogin: CANALE });
const msg = (piattaforma, user) => ({ channel: CANALE, user, display: user, text: 'che parola brutta', piattaforma });

test('su Kick, con un gestore nuovo a ogni messaggio, il richiamo esce una volta ogni trenta secondi', async () => {
  await gestore()(msg('kick', 'uno'));
  await gestore()(msg('kick', 'due'));
  await gestore()(msg('kick', 'tre'));
  assert.equal(detti.length, 1);
  assert.match(detti[0], /^@uno /, 'il richiamo e\' per chi ha scritto');
});

test('Twitch e Kick dello stesso canale sono due chat: ognuna ha il suo richiamo', async () => {
  const prima = detti.length;
  await gestore()(msg(undefined, 'quattro'));
  await gestore()(msg('youtube', 'cinque'));
  await gestore()(msg('youtube', 'sei'));
  const nuovi = detti.slice(prima);
  assert.equal(nuovi.length, 2);
  assert.match(nuovi[0], /^@quattro /);
  assert.match(nuovi[1], /^@cinque /);
});

// Il richiamo viene dal frasario (frasario/moderazione.js): la lingua della
// chat, le frasi proprie dello streamer, o spento — come ogni frase del bot.
const { MOMENTI } = await import('../../src/features/frasario/index.js');
const nuovoCanale = (nome, settings) => {
  streamers.upsertApproved(nome, nome, '1');
  streamers.setSettings(nome, { paroleVietate: ['brutta'], ...settings });
  const detto = [];
  const g = () => createMessageHandler({ chat: { say: (_c, t) => detto.push(t) }, botLogin: nome });
  return { detto, scrive: (user) => g()({ channel: nome, user, display: user, text: 'che parola brutta', piattaforma: 'kick' }) };
};
const tutte = (l) => Object.values(MOMENTI.richiamo.frasi[l]).flat();

test('una chat in inglese viene richiamata in inglese', async () => {
  const c = nuovoCanale('inglese', { linguaTwitch: 'en' });
  await c.scrive('bob');
  assert.equal(c.detto.length, 1);
  assert.ok(tutte('en').some((f) => c.detto[0].startsWith(f.replace('{nome}', 'bob').split('{')[0].trim())), c.detto[0]);
});

test('le frasi proprie dello streamer prendono il posto di quelle di serie, col nome al posto di {nome}', async () => {
  const c = nuovoCanale('frase-propria', { voce: { momenti: { richiamo: { modo: 'sue', frasi: ['ehi {nome}, niente parolacce'] } } } });
  await c.scrive('ana');
  assert.deepEqual(c.detto, ['ehi ana, niente parolacce']);
});

test('con il richiamo spento il bot tace, e al messaggio non risponde comunque', async () => {
  const c = nuovoCanale('zitto', { voce: { momenti: { richiamo: { modo: 'spento' } } } });
  await c.scrive('carlo');
  assert.deepEqual(c.detto, []);
});
