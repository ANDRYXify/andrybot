// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PROVA GENERALE (features/prova-generale.js) e il suo posto in «cosa
// manca»: riesce solo con l'overlay aperto E il bot in chat, una riuscita resta,
// e smette di essere chiesta dopo la prova o dopo la prima diretta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-prova-generale-');
const P = await import('../../src/features/prova-generale.js');
const { AVVISI, AVVISI_ID } = await import('../../src/features/cosa-manca.js');
test.after(() => casa.pulisci());

test('riesce solo con tutte e due; cosa manca, nell\'ordine in cui si sistema', () => {
  assert.deepEqual(P.esito({ overlay: true, chat: true }), { overlay: true, chat: true, ok: true, mancano: [] });
  assert.deepEqual(P.esito({ overlay: false, chat: true }).mancano, ['overlay']);
  assert.deepEqual(P.esito({ overlay: false, chat: false }).mancano, ['overlay', 'chat']);
  assert.equal(P.esito({ overlay: true }).ok, false);
});

test('una prova riuscita resta riuscita anche se la dopo va male', () => {
  assert.equal(P.fatta('canale1'), false);
  P.segna('canale1', P.esito({ overlay: true, chat: true }), 1000);
  assert.equal(P.fatta('canale1'), true);
  const dopo = P.segna('canale1', P.esito({ overlay: false, chat: true }), 2000);
  assert.equal(dopo.ok, true);
  assert.equal(dopo.overlay, false, 'ma l\'ultima prova dice com\'e\' andata lei');
  assert.equal(dopo.riuscita, 1000);
});

test('in «cosa manca» viene dopo l\'overlay, e la accende solo un fatto noto', () => {
  assert.ok(AVVISI_ID.indexOf('prova') === AVVISI_ID.indexOf('overlay') + 1);
  const a = AVVISI.find((x) => x.id === 'prova');
  assert.equal(a.manca({ provaFatta: false }), true);
  assert.equal(a.manca({ provaFatta: true }), false);
  assert.equal(a.manca({}), false, 'un fatto non letto non accende niente');
});

test('la frase della prova c\'e\' nelle tre lingue', () => {
  for (const l of ['it', 'en', 'es']) assert.ok(P.FRASE[l]?.length > 20, l);
});
