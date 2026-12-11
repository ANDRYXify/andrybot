// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// GLI ACQUISTI DEL NEGOZIO RIMASTI A META' DA UN RIAVVIO: le monete tornano e
// lo si dice in chat quando il canale torna, nella sua lingua, come per il
// blackjack e l'arena.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-negozio-riavvio-');
const { streamers } = await import('../../src/db.js');
const negozio = await import('../../src/features/negozio.js');
test.after(() => casa.pulisci());

test('la frase, nelle tre lingue e con la moneta del canale', () => {
  streamers.upsertApproved('bottega', 'Bottega', '1');
  const r = { channel: 'bottega', user: 'mario', nome: 'Tazza', prezzo: 1500 };
  assert.match(negozio.testoRimborso(r, 'it'), /^🛒 @mario, il bot si è riavviato mentre compravi «Tazza»: 1[.\s ]?500 monete sono tornate a te\.$/);
  assert.match(negozio.testoRimborso(r, 'en'), /coins are back with you/);
  assert.match(negozio.testoRimborso(r, 'es'), /monedas han vuelto a ti/);
  streamers.setSettings('bottega', { nomeMonete: 'gettoni', formaMonete: 'mp' });
  assert.match(negozio.testoRimborso(r, 'it'), /gettoni sono tornati a te\.$/, 'la moneta col suo nome, e il verbo accordato');
  assert.match(negozio.testoRimborso(r, 'en'), /gettoni are back/);
});

test('il bot li tiene da parte e li dice quando il canale torna in chat', () => {
  const B = readFileSync(new URL('../../src/bot.js', import.meta.url), 'utf8');
  assert.match(B, /for \(const r of negozio\.rimborsaSospesi\(\)\) \{[\s\S]*?this\._negozioRese\.get\(r\.channel\)\.push\(r\);/);
  assert.match(B, /for \(const r of this\._negozioRese\.get\(login\) \|\| \[\]\) this\.say\(login, negozio\.testoRimborso\(r, linguaChat\(login\)\)\);\n\s*this\._negozioRese\.delete\(login\);/);
});
