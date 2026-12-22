// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA VOCE DOPO UN RIAVVIO: un gestore nuovo sullo stesso database deve sapere
// quello che sapeva quello di prima.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('andrybot-voce-');
const { statoVivo, memory } = await import('../../src/db.js');
const { MemoriaVoce, pulita, riposato, daRiposato, CHIAVE } = await import('../../src/features/memoria-voce.js');
const { BotManager } = await import('../../src/bot.js');
const { Brain } = await import('../../src/ai/brain.js');
const { aTurno, importaTurno } = await import('../../src/ai/turno.js');
process.on('exit', () => usaEGetta.pulisci());

const C = 'voce-prova';
const MIN = 60_000;
const nuovo = () => { const b = new BotManager({ brain: new Brain({}) }); b.brain ||= new Brain({}); b.units.set(C, {}); return b; };

test('un riavvio non cancella riposi, registro e motivi', () => {
  const ora = Date.now();
  const a = nuovo();
  a._ultimaSpontanea.set(C, ora - 40 * MIN);
  a._ultimaPromo.set(C, ora - 10 * MIN);
  a._ultimaSua.set(C, ora - 50 * MIN);
  a._ultimoTipo.set(C, 'battuta');
  a._spontanee.set(C, [{ ts: ora - 40 * MIN, tipo: 'battuta', testo: 'eccone una' }]);
  a.brain._ultimaRisposta.set(C, ora - 5 * MIN);
  a.brain._segnaScelta(C, { parla: false, tipo: 'saluto', perche: 'poco' });
  a._salvaVoce();

  const b = nuovo();
  assert.deepEqual(b.spontanee(C), [], 'prima di ricordare non sa niente');
  b._ricordaVoce();
  assert.equal(b.spontanee(C)[0].testo, 'eccone una');
  assert.deepEqual(b.scelte(C).map((s) => [s.tipo, s.perche]), [['saluto', 'poco']]);
  assert.equal(b.brain._ultimaRisposta.get(C), ora - 5 * MIN);
  assert.equal(b._ultimaSua.get(C), ora - 50 * MIN);
  assert.equal(b._ultimoTipo.get(C), 'battuta');
  assert.equal(riposato(b._ultimaSpontanea.get(C), Date.now()), 40);
  assert.equal(riposato(b._ultimaPromo.get(C), Date.now()), 10);
});

test('il tempo a bot spento non fa credito', () => {
  const m = new MemoriaVoce();
  m.scrivi(C, pulita({ riposi: { spontanea: 3 } }));
  const riacceso = Date.now() + 5 * 60 * MIN;
  assert.equal(riposato(daRiposato(m.leggi()[C].riposi.spontanea, riacceso), riacceso), 3, 'cinque ore dopo ha riposato ancora tre minuti');
});

test('niente nomi di chi scrive sul disco, e un dato rovinato non ferma il bot', () => {
  const b = nuovo();
  b.brain.segnaConversazione(C, 'spettatore_segreto');
  b._salvaVoce();
  assert.doesNotMatch(JSON.stringify(statoVivo.leggi(C, CHIAVE)), /spettatore_segreto/);
  for (const rotto of [null, 'x', { riposi: 'no', dette: 7, scelte: [null], risposta: 'ieri' }, { risposta: Date.now() + 1e9, riposi: { promo: -4 } }]) {
    assert.deepEqual(pulita(rotto), { risposta: 0, sua: 0, riposi: {}, tipo: '', dette: [], scelte: [], autonomia: {} });
  }
});

test('si scrive solo quello che cambia', () => {
  const m = new MemoriaVoce();
  const s = pulita({ tipo: 'promo' });
  assert.equal(m.scrivi(C, s), true);
  assert.equal(m.scrivi(C, s), false);
});

test('svuotare toglie tutto, e non fa parlare il bot per questo', () => {
  const b = nuovo();
  b._ricordaVoce();
  b.scordaVoce(C);
  assert.deepEqual([b.spontanee(C), b.scelte(C), statoVivo.leggi(C, CHIAVE)], [[], [], null]);
  assert.ok(Date.now() - b._ultimaSpontanea.get(C) < 5000 && Date.now() - b.brain._ultimaRisposta.get(C) < 5000);
});

test('le frasi riprendono il turno da dove erano', () => {
  const frasi = ['riavvio-a', 'riavvio-b', 'riavvio-c'];
  assert.equal(aTurno(frasi), 'riavvio-a');
  new MemoriaVoce().scriviTurno();
  importaTurno([]);
  new MemoriaVoce().leggi();
  assert.equal(aTurno(frasi), 'riavvio-b');
});

test('le righe degli altri si contano senza comandi, senza il bot e senza gli eventi', () => {
  const ch = 'righe-prova', da = Date.now() - 1000;
  for (const [u, t, bot] of [['a', 'ciao', false], ['b', '!punti', false], [ch, 'eccomi', true], ['[evento]', 'raid', true], ['c', 'bella', false]]) memory.logMessage(ch, u, u, t, bot);
  assert.equal(memory.righeDopo(ch, da), 2);
  assert.equal(memory.righeDopo(ch, da, 1), 1);
  assert.equal(memory.righeDopo(ch, Date.now() + 1000), 0);
});
