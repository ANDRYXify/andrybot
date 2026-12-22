// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// VALE LA PENA PARLARE? Le proprieta' del conto, provate su tutta la griglia e
// non su qualche esempio: e' da loro che dipende che il dado non serva piu'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { valeLaPena, tipoDi, normMotivi, righeFraDue, TIPI, MOTIVI, VOGLIE } from '../../src/ai/convenienza.js';
import { aTurno } from '../../src/ai/turno.js';

const MIN = 60_000;
const DOSI = Array.from({ length: 51 }, (_, i) => i / 100);
const ATTESE = Array.from({ length: 121 }, (_, i) => i * MIN);
const griglia = [];
for (const tipo of Object.keys(TIPI)) for (const amico of [false, true]) for (const v of Object.keys(VOGLIE)) for (const turni of [1, 4]) griglia.push({ tipo, amico, turni, motivi: Object.fromEntries(MOTIVI.map((k) => [k, v])) });
const primoMinuto = (o) => ATTESE.findIndex((daUltimaMs) => valeLaPena({ ...o, daUltimaMs }).parla);

test('stessa situazione, stessa scelta', () => {
  for (const g of griglia) for (const dose of [0.05, 0.3, 0.5]) {
    const una = valeLaPena({ ...g, dose, daUltimaMs: 10 * MIN });
    for (let i = 0; i < 20; i++) assert.deepEqual(valeLaPena({ ...g, dose, daUltimaMs: 10 * MIN }), una);
  }
});

test('alzare il cursore o aspettare di piu\' non toglie mai una risposta', () => {
  for (const g of griglia) {
    for (const daUltimaMs of ATTESE) {
      let prima = false;
      for (const dose of DOSI) { const { parla } = valeLaPena({ ...g, dose, daUltimaMs }); assert.ok(parla || !prima, `${g.tipo}: a ${dose} smette di parlare`); prima = parla; }
    }
    for (const dose of DOSI) {
      let prima = false;
      for (const daUltimaMs of ATTESE) { const { parla } = valeLaPena({ ...g, dose, daUltimaMs }); assert.ok(parla || !prima, `${g.tipo}: aspettando smette di parlare`); prima = parla; }
    }
  }
});

test('la percentuale e\' una quota della chat', () => {
  assert.deepEqual([0.01, 0.05, 0.1, 0.25, 0.5].map(righeFraDue), [80, 20, 10, 4, 2]);
  for (let i = 1; i < DOSI.length; i++) assert.ok(righeFraDue(DOSI[i]) <= righeFraDue(DOSI[i - 1]));
  for (const dose of [0.05, 0.25, 0.5]) {
    const con = (righe) => valeLaPena({ tipo: 'sa', dose, righe });
    assert.deepEqual(con(righeFraDue(dose) - 1), { parla: false, tipo: 'sa', perche: 'vuota' });
    assert.equal(con(righeFraDue(dose)).parla, true);
  }
  assert.equal(valeLaPena({ tipo: 'filo', dose: 0.05, turni: 1, righe: 1 }).parla, true, 'con chi sta parlando con lui non si conta');
});

test('a zero tace sempre, e «mai» vale con qualunque cursore', () => {
  for (const g of griglia) for (const daUltimaMs of ATTESE) assert.equal(valeLaPena({ ...g, dose: 0, daUltimaMs }).parla, false);
  for (const [tipo, { motivo }] of Object.entries(TIPI)) assert.deepEqual(valeLaPena({ tipo, dose: 0.5, motivi: { [motivo]: 'mai' }, amico: true }), { parla: false, tipo, perche: 'mai' });
});

test('i tempi scritti nel manuale e in docs/AUTONOMIA.md sono quelli veri', () => {
  const tempi = (tipo) => [0.05, 0.2, 0.5].map((dose) => primoMinuto({ tipo, dose }));
  assert.deepEqual(tempi('sa'), [16, 7, 0]);
  assert.deepEqual(tempi('nonsa'), [-1, -1, 14]);
  assert.deepEqual(tempi('saluto'), [-1, -1, 5]);
  assert.deepEqual(tempi('emozione'), [-1, -1, 14]);
});

test('un botta e risposta va avanti, ma finisce', () => {
  const quante = (dose) => { let n = 0; while (n < 50 && valeLaPena({ tipo: 'filo', dose, turni: n + 1, daUltimaMs: 0 }).parla) n++; return n; };
  assert.ok(quante(0.05) >= 2 && quante(0.5) > quante(0.05) && quante(0.5) < 10, `${quante(0.05)} e ${quante(0.5)}`);
});

test('dice perche\' tace: fra un po\', o proprio no', () => {
  assert.equal(valeLaPena({ tipo: 'sa', dose: 0.05, daUltimaMs: MIN }).perche, 'presto');
  assert.equal(valeLaPena({ tipo: 'nonsa', dose: 0.05, daUltimaMs: MIN }).perche, 'poco');
});

test('ogni riga ha il suo tipo, e una chiacchiera non ne ha', () => {
  const sa = (t) => t.includes('microfono');
  const T = (t, o) => tipoDi(t, { sa, ...o });
  assert.equal(T('che microfono usi?'), 'sa');
  assert.equal(T('a che gioco stai giocando'), 'sa', 'il gioco lo sa sempre, anche senza punto interrogativo');
  assert.equal(T('secondo voi domani piove?'), 'nonsa');
  assert.equal(T('buonasera a tutti'), 'saluto');
  assert.equal(T('oggi mi sento uno straccio'), 'emozione');
  for (const t of ['che bella giornata oggi', 'ho visto il video su youtube', 'il link di ieri era rotto', 'gg', '']) assert.equal(T(t), null, t);
  assert.equal(T('ma io dicevo un\'altra cosa', { filo: true }), 'filo');
  assert.equal(T('ok', { filo: true }), null, 'un ok secco chiude il discorso');
});

test('la conoscenza si interroga solo davanti a una domanda', () => {
  let volte = 0;
  for (const t of ['bella questa', 'buongiorno', 'mi sento bene']) tipoDi(t, { sa: () => { volte++; return true; } });
  assert.equal(volte, 0);
});

test('i motivi salvati a mano non passano storti', () => {
  assert.deepEqual(normMotivi({ domande: 'mai', saluti: 'constructor', altro: 'mai' }), { domande: 'mai', filo: 'normale', saluti: 'normale', emozioni: 'normale' });
  assert.deepEqual(normMotivi(null), normMotivi({}));
});

test('a turno: ogni frase esce una volta prima che una si ripeta', () => {
  const frasi = ['turno-a', 'turno-b', 'turno-c'];
  for (let g = 0; g < 4; g++) assert.deepEqual(new Set(frasi.map(() => aTurno(frasi))), new Set(frasi));
  assert.equal(aTurno([]), undefined);
});

test('nessun dado dove si decide se e cosa dire', () => {
  for (const f of ['ai/brain.js', 'ai/convenienza.js', 'ai/turno.js', 'ai/persona.js', 'ai/genere.js', 'features/spontanea.js', 'features/momenti.js']) {
    assert.doesNotMatch(readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8'), /Math\.random/, f);
  }
});
