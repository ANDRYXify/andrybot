// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// «INTENDI IL MICROFONO?» dentro il bot intero: chi lo chiama, chi risponde
// «si'» senza richiamarlo, e l'interruttore.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('intesa-brain-');
const { Brain } = await import('../../src/ai/brain.js');
const { knowledge, modiDiChiedere } = await import('../../src/db.js');
test.after(() => usaEGetta.pulisci());

const nuovo = (channel, settings = {}) => {
  knowledge.add(channel, { domanda: 'che microfono usi?', risposta: 'Uso un Rode, preso usato.' });
  knowledge.add(channel, { domanda: 'che cuffie usi?', risposta: 'Le stesse da sei anni.' });
  const brain = new Brain({}), streamer = { login: channel, display: channel, settings: { iaLocale: false, ...settings } };
  const dice = async (user, text) => {
    const d = { channel, user, display: user, text, streamer, botLogin: 'socialbot' };
    brain._ultimaMenzioneCanale.clear();   // il freno fra due chiamate ha le sue prove
    const vuole = brain.shouldReply(d);
    return vuole ? brain.chatReply(d) : null;
  };
  return { brain, dice, channel };
};

test('chiede, capisce il si\' senza essere richiamato, e la volta dopo sa', async () => {
  const { dice } = nuovo('uno');
  assert.match(await dice('gina', '@socialbot cosa hai per la voce?'), /il microfono\?$/i);
  assert.equal(await dice('marco', 'sì'), null, 'il si\' di un altro non e\' per lui');
  assert.match(await dice('gina', 'sì'), /Rode/);
  assert.match(await dice('luca', '@socialbot cosa hai per la voce?'), /Rode/);
});

test('un no: non insiste e non risponde a caso', async () => {
  const { dice } = nuovo('due');
  await dice('gina', '@socialbot cosa hai per la voce?');
  const r = await dice('gina', 'no');
  assert.ok(r && !/Rode/.test(r));
  assert.match(await dice('marco', '@socialbot che microfono usi?'), /Rode/);
});

test('spento: non chiede mai', async () => {
  const { dice } = nuovo('tre', { chiediDubbio: false });
  assert.doesNotMatch(String(await dice('gina', '@socialbot cosa hai per la voce?')), /intendi|microfono/i);
});

test('a chi non parla con lui non chiede niente', async () => {
  const { dice } = nuovo('quattro', { permessi: { domande: 'si', saluti: 'si', discorsi: 'si', promemoria: 'si', battute: 'si' } });
  assert.doesNotMatch(String(await dice('gina', 'cosa hai per la voce?')), /intendi/i);
  assert.equal(modiDiChiedere.list('quattro').length, 0);
});
