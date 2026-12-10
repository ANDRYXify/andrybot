// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA TRACCIA DI QUELLO CHE IL BOT FA PER CONTO DEGLI SPETTATORI: il comando
// scritto per qualcuno lascia una riga con chi, cosa aveva scritto, il comando
// e cosa e' successo; anche quando il comando di suo non dice niente (la
// conferma del bot) e quando lo prende un gioco.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-per-conto-');
const { streamers, commands } = await import('../../src/db.js');
const perConto = await import('../../src/features/per-conto.js');
const { BotManager } = await import('../../src/bot.js');
test.after(() => casa.pulisci());

const CANALE = 'traccia';
streamers.upsertApproved(CANALE, 'Traccia', '1');
commands.set(CANALE, 'discord', 'il discord è discord.gg/x');

const bot = Object.create(BotManager.prototype);   // come test/contratto/agente.test.mjs: la strada dei comandi, senza connessioni
const msg = { channel: CANALE, user: 'mario', display: 'Mario', text: 'mi dai il link del discord?', piattaforma: 'kick', tags: {} };

test('un comando con la sua frase lascia la frase', async () => {
  const detti = [];
  await bot._comandoPerConto(CANALE, msg, '!discord', (t) => detti.push(t));
  const [v] = perConto.elenco(CANALE);
  assert.equal(v.comando, '!discord');
  assert.equal(v.chi, 'mario');
  assert.equal(v.nome, 'Mario');
  assert.equal(v.piattaforma, 'kick');
  assert.equal(v.richiesta, 'mi dai il link del discord?');
  assert.deepEqual(detti, ['il discord è discord.gg/x']);
  assert.equal(v.detto, 'il discord è discord.gg/x');
});

test('un comando muto lascia la conferma del bot', async () => {
  const detti = [];
  await bot._comandoPerConto(CANALE, msg, '!nessunocosi', (t) => detti.push(t));
  const [v] = perConto.elenco(CANALE);
  assert.equal(v.comando, '!nessunocosi');
  assert.equal(detti.length, 1);
  assert.equal(v.detto, detti[0], 'quello che ha detto il bot, esattamente');
});

test('un testo che non e\' un comando non lascia niente; se ne tengono gli ultimi MAX', async () => {
  const prima = perConto.elenco(CANALE).length;
  await bot._comandoPerConto(CANALE, msg, 'ciao', () => {});
  assert.equal(perConto.elenco(CANALE).length, prima);
  for (let i = 0; i < perConto.MAX + 3; i++) perConto.registra(CANALE, { chi: 'x', comando: '!c' + i });
  const v = perConto.elenco(CANALE);
  assert.equal(v.length, perConto.MAX);
  assert.equal(v[0].comando, '!c' + (perConto.MAX + 2));
});
