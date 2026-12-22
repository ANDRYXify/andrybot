// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// DALL'OSSERVARE AL PARLARE, attraverso il bot vero: stessa chat, stesso cervello,
// cambia solo il permesso.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('andrybot-autonomia-');
const { streamers, memory } = await import('../../src/db.js');
const { BotManager } = await import('../../src/bot.js');
const { Brain } = await import('../../src/ai/brain.js');
const { AREE } = await import('../../src/ai/autonomia.js');
process.on('exit', () => usaEGetta.pulisci());

const C = 'permessi-prova', ORA_FA = 60 * 60_000;
const tutti = (v) => Object.fromEntries(AREE.map((a) => [a, v]));
streamers.upsertApproved(C, C);
for (let i = 0; i < 40; i++) memory.logMessage(C, 'u' + (i % 4), 'u', 'riga numero ' + i, false);

const bot = (permessi) => {
  streamers.setSettings(C, { permessi });
  const b = new BotManager({});
  b.brain = new Brain({});
  b.brain._nato = b._nato = Date.now() - ORA_FA;
  b.units.set(C, {});
  return b;
};
const chiede = (b) => b.brain.shouldReply({ channel: C, botLogin: C, user: 'u1', text: 'a che gioco stai giocando?', streamer: streamers.get(C), isSelf: false });

test('chi osserva non parla ma conta, chi ha il permesso parla, chi ha «mai» nemmeno conta', () => {
  const osserva = bot(tutti('osserva'));
  assert.equal(chiede(osserva), false);
  assert.equal(osserva.brain.autonomia.memoria(C).viste.domande.n, 1);
  assert.equal(osserva.scelte(C)[0].perche, 'osserva');
  chiede(osserva);
  assert.equal(osserva.brain.autonomia.memoria(C).viste.domande.n, 1, 'la seconda subito dopo non l\'avrebbe detta: non si conta');
  assert.equal(chiede(bot({ ...tutti('no'), domande: 'si' })), true);
  const mai = bot(tutti('no'));
  assert.equal(chiede(mai), false);
  assert.deepEqual(mai.brain.autonomia.memoria(C).viste, {});
});

test('i momenti: con un permesso solo dice solo quello', () => {
  for (const [permessi, attesi] of [[tutti('osserva'), []], [{ ...tutti('no'), battute: 'si' }, ['battuta']], [{ ...tutti('osserva'), discorsi: 'si' }, ['iniziativa']]]) {
    const b = bot(permessi), detti = [];
    b._eseguiMomento = (login, s, { tipo }) => detti.push(tipo);
    b._momenti.vedi = () => [{ tipo: 'flusso', dati: { ritmo: 10 } }];
    b._nato = Date.now() - 24 * ORA_FA;
    b._valutaMomenti();
    assert.deepEqual(detti, attesi, JSON.stringify(permessi));
    if (!attesi.length) assert.equal(Object.values(b.brain.autonomia.memoria(C).viste).reduce((n, v) => n + v.n, 0), 1, 'e quello che avrebbe detto lo conta');
  }
});

test('una riga non richiesta aspetta la reazione, una risposta a chi lo chiama no', () => {
  const b = bot({ ...tutti('no'), domande: 'si' });
  chiede(b); b.brain.segnaConversazione(C, 'u1');
  const prima = b.brain.autonomia.fiducia(C, 'domande', streamers.get(C).settings);
  b._reazione(C, { text: 'ahahah grande', user: 'u2', isSelf: false });
  assert.ok(b.brain.autonomia.fiducia(C, 'domande', {}) > prima);
  const dopo = b.brain.autonomia.fiducia(C, 'domande', {});
  b.brain.shouldReply({ channel: C, botLogin: C, user: 'u3', text: 'bot come stai?', streamer: streamers.get(C), isSelf: false });
  b.brain.segnaConversazione(C, 'u3');
  b._reazione(C, { text: 'ahahah', user: 'u2', isSelf: false });
  assert.equal(b.brain.autonomia.fiducia(C, 'domande', {}), dopo);
});

test('«bot zitto» dello streamer ferma tutto quello che parte da solo', () => {
  const b = bot(tutti('si'));
  b._reazione(C, { text: 'bot zitto', user: C, isSelf: true });
  assert.equal(chiede(b), false);
  const detti = []; b._eseguiMomento = (...a) => detti.push(a); b._momenti.vedi = () => [{ tipo: 'flusso', dati: { ritmo: 10 } }]; b._nato = Date.now() - 24 * ORA_FA;
  b._valutaMomenti();
  assert.deepEqual(detti, []);
});
