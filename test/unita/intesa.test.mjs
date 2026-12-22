// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// «INTENDI IL MICROFONO?» (src/ai/intesa.js): quando si risponde, quando si
// chiede, quando si tace, e cosa resta della risposta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('intesa-');
const { Intesa, domanda, leggiRisposta, fiducia, ATTESA_MS } = await import('../../src/ai/intesa.js');
const { firma, argomentoDi } = await import('../../src/ai/attinenza.js');
const { modiDiChiedere: modi, db } = await import('../../src/db.js');
test.after(() => usaEGetta.pulisci());

const V = (domanda, risposta = `risposta a ${domanda}`) => ({ domanda, risposta });
const mic = V('che microfono usi?'), cuffie = V('che cuffie usi?'), pc = V('che pc usi? / setup'), live = V('quando vai in live?'), torneo = V('regolamento del torneo');
const VOCI = [mic, cuffie, pc, live, torneo];
let n = 0;
const nuova = (o = {}) => { let t = 1e6; const canale = `canale${++n}`; return { i: new Intesa({ modi, orologio: () => t }), canale, avanti: (ms) => { t += ms; }, chiede: (testo, extra = {}) => null, ...o }; };
const pesa = (x, testo, extra = {}, chi = 'gina') => x.i.pesa(x.canale, chi, testo, VOCI, { puoChiedere: true, ...extra });

test('se la cosa e\' nominata risponde e basta, non chiede conferma', () => {
  const x = nuova();
  for (const [t, voce] of [['che microfono usi?', mic], ['mic?', mic], ['cuffie?', cuffie], ['quando sei in live?', live], ['cosa usi per la voce?', mic]]) {
    const d = pesa(x, t);
    assert.equal(d.fai, 'rispondi', t); assert.equal(d.voce, voce, t);
  }
});

test('chiede quando la cosa e\' detta per quello a cui serve, storpiata, o era nella riga di prima', () => {
  for (const [t, voce, prima] of [['cosa hai per la voce?', mic], ['che cufie hai?', cuffie], ['che modello è?', mic, ['ma quel microfono è una bomba']], ['quale usi?', cuffie, ['belle le cuffie', 'vero']]]) {
    const d = pesa(nuova(), t, { prima });
    assert.equal(d.fai, 'chiedi', t); assert.deepEqual(d.opzioni.map((o) => o.voce), [voce], t);
  }
});

test('non chiede a chi parla d\'altro, nemmeno se la parola c\'e\'', () => {
  for (const t of ['il microfono non si sente!', 'hai rotto il microfono?', 'quanto costa il microfono?', 'hai vinto il torneo?', 'la tua voce è bellissima', 'che bella voce che hai', 'ciao a tutti',
    'come stai?', 'che gioco è?', 'cosa mangi stasera?', 'che ne pensi?', 'non usi le cuffie?', 'cosa?', 'quale?', '', '?', 'perché parli così?', 'che faccia hai fatto']) {
    assert.equal(pesa(nuova(), t).fai, 'niente', t);
  }
  assert.equal(pesa(nuova(), 'che modello è?', { prima: ['il microfono', 'e le cuffie', 'e il pc'] }).fai, 'niente', 'tre cose possibili sono troppe per chiederne una');
});

test('nessuno parla con lui: non chiede mai', () => {
  assert.equal(pesa(nuova(), 'cosa hai per la voce?', { puoChiedere: false }).fai, 'niente');
});

test('le frasi: tre lingue, mai due uguali di fila, niente segnaposto rimasti', () => {
  for (const l of ['it', 'en', 'es']) {
    for (const o of [[{ voce: mic }], [{ voce: mic }, { voce: live }]]) {
      const f = [0, 1, 2, 3].map((g) => domanda(o, l, g));
      f.forEach((t, i) => { assert.ok(!/[{}]/.test(t), t); assert.ok(t.endsWith('?'), t); if (i) assert.notEqual(t, f[i - 1]); });
    }
  }
  assert.equal(domanda([{ voce: mic }]), 'Intendi il microfono?');
  assert.equal(domanda([{ voce: torneo }]), 'Intendi «regolamento del torneo»?');
});

test('capisce il si\', il no, la scelta e la correzione', () => {
  for (const t of ['sì', 'si', 'siii', 'esatto', 'sì grazie', 'quello', 'yes', 'claro', '@bot sì', '👍']) assert.equal(leggiRisposta(t, [mic])?.voce, mic, t);
  for (const t of ['no', 'nooo', 'nah', 'non quello', '👎']) assert.deepEqual(leggiRisposta(t, [mic], VOCI), { no: true }, t);
  assert.deepEqual(leggiRisposta('no, le cuffie', [mic], VOCI), { voce: cuffie, no: true });
  assert.equal(leggiRisposta('le cuffie', [mic, cuffie], VOCI).voce, cuffie);
  assert.equal(leggiRisposta('la seconda', [mic, cuffie], VOCI).voce, cuffie);
  assert.equal(leggiRisposta('sì', [mic, cuffie], VOCI), null, 'fra due cose un si\' non dice quale');
  for (const t of ['ahahah', 'siamo in tanti stasera', 'nota di colore', 'sicuro che piove', '']) assert.equal(leggiRisposta(t, [mic], VOCI), null, t);
});

test('un si\' insegna: la volta dopo risponde subito, a chiunque', () => {
  const x = nuova();
  assert.equal(pesa(x, 'cosa hai per la voce?').fai, 'chiedi');
  assert.ok(x.i.attende(x.canale, 'Gina', 'sì', VOCI)); assert.ok(!x.i.attende(x.canale, 'marco', 'sì', VOCI), 'il si\' di un altro non vale');
  assert.equal(x.i.chiude(x.canale, 'gina', 'sì', VOCI).voce, mic);
  assert.equal(x.i.chiude(x.canale, 'gina', 'sì', VOCI), null, 'si chiude una volta sola');
  const d = pesa(x, 'raga cosa ha per la voce', {}, 'marco');
  assert.equal(d.fai, 'rispondi'); assert.equal(d.voce, mic);
});

test('un no insegna uguale, e non richiede subito; il microfono chiamato per nome risponde sempre', () => {
  const x = nuova();
  pesa(x, 'cosa hai per la voce?');
  assert.deepEqual(x.i.chiude(x.canale, 'gina', 'no', VOCI), { no: true });
  assert.equal(pesa(x, 'cosa hai per la voce?', {}, 'marco').fai, 'niente');
  assert.equal(pesa(x, 'che cufie hai?').fai, 'niente', 'a chi ha appena detto no non si richiede');
  assert.equal(pesa(x, 'che microfono usi?').fai, 'rispondi');
  modi.segna(x.canale, firma('che microfono usi?'), argomentoDi(mic.domanda), false);
  assert.equal(pesa(x, 'che microfono usi?').voce, mic, 'chi la chiama per nome ha ragione comunque');
  modi.segna(x.canale, firma('cosa hai per la voce?'), argomentoDi(mic.domanda), true);
  assert.equal(pesa(x, 'cosa hai per la voce?', {}, 'luca').fai, 'chiedi', 'un si\' e un no: di nuovo in dubbio');
});

test('ha risposto la cosa sbagliata e lo correggono: impara quella giusta', () => {
  const x = nuova(), t = 'cosa usi per la voce?';
  assert.equal(pesa(x, t).voce, mic);
  x.i.detto(x.canale, 'gina', t, mic);
  assert.ok(!x.i.attende(x.canale, 'gina', 'grazie, sì', VOCI)); assert.ok(!x.i.attende(x.canale, 'gina', 'no dai', VOCI));
  assert.equal(x.i.chiude(x.canale, 'gina', 'no, intendevo le cuffie', VOCI).voce, cuffie);
  assert.equal(pesa(x, t, {}, 'marco').voce, cuffie);
});

test('non sapeva, e la persona si spiega: impara da li\'', () => {
  const x = nuova(), t = 'che aggeggio hai davanti?';
  assert.equal(pesa(x, t).fai, 'niente'); x.i.detto(x.canale, 'gina', t);
  assert.equal(x.i.chiude(x.canale, 'gina', 'intendevo il microfono', VOCI).voce, mic);
  assert.equal(pesa(x, t, {}, 'marco').voce, mic);
});

test('dopo due minuti un si\' parla d\'altro', () => {
  const x = nuova();
  pesa(x, 'cosa hai per la voce?'); x.avanti(ATTESA_MS + 1);
  assert.ok(!x.i.attende(x.canale, 'gina', 'sì', VOCI)); assert.equal(x.i.chiude(x.canale, 'gina', 'sì', VOCI), null);
});

test('«che modello è?» vale per quel discorso: non diventa un modo di dire', () => {
  const x = nuova();
  pesa(x, 'che modello è?', { prima: ['bello il microfono'] });
  assert.equal(x.i.chiude(x.canale, 'gina', 'sì', VOCI).voce, mic);
  assert.equal(pesa(x, 'che modello è?', {}, 'marco').fai, 'niente');
});

test('fra i canali passa solo quello che tre hanno confermato, e solo per le cose che hanno tutti', () => {
  const f = firma('che coso hai li?'), insegna = (c, v) => modi.segna(c, f, argomentoDi(v.domanda), true);
  const x = nuova();
  insegna('uno', mic); insegna('due', mic); insegna('uno', mic);
  assert.equal(pesa(x, 'che coso hai li?').fai, 'niente', 'due canali non bastano, nemmeno se insistono');
  insegna('tre', mic);
  assert.equal(pesa(x, 'che coso hai li?').voce, mic);
  const g = firma('che storia e\' quella?');
  for (const c of ['uno', 'due', 'tre', 'quattro']) modi.segna(c, g, argomentoDi(torneo.domanda), true);
  assert.equal(pesa(nuova(), 'che storia e\' quella?').fai, 'niente', 'il torneo e\' di quel canale');
  modi.segna(x.canale, f, argomentoDi(mic.domanda), false);
  assert.equal(pesa(x, 'che coso hai li?').fai, 'niente', 'quello che dice il canale vince sugli altri');
});

test('non resta chi l\'ha scritto, ne\' indirizzi, menzioni o numeri', () => {
  const x = nuova();
  pesa(x, 'cosa hai per la voce?', {}, 'NomeSegreto'); x.i.chiude(x.canale, 'nomesegreto', 'sì', VOCI);
  const tutto = JSON.stringify(db.prepare('SELECT * FROM modi_chiesti').all()).toLowerCase();
  assert.ok(!tutto.includes('nomesegreto'));
  assert.equal(firma('@marco che aggeggio 3331234567 https://sito.it/x hai?'), firma('che aggeggio hai?'));
  assert.equal(firma('ciao a tutti'), '');
});

test('il conto della fiducia', () => {
  assert.equal(fiducia({}), null); assert.equal(fiducia({ si: 1, no: 1 }), 0.5);
  assert.ok(fiducia({ si: 1 }) > 0.5 && fiducia({ si: 9 }) > fiducia({ si: 1 }) && fiducia({ no: 1 }) < 0.5);
});
