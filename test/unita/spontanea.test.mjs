// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// SE E COSA DIRE: la decisione e' una funzione senza dadi dentro, e qui si
// prova.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scegliMomento, intervalloDose, registra, elenco, ultimoNoto, vietato, riposaOra, FLOOR_MS, FLOOR_DOMANDA_MS, PROMO_MIN_MS, DOSE_MAX, REGISTRO_MAX, INTERVALLO_MAX_MS } from '../../src/features/spontanea.js';

const ORA = 1_760_000_000_000;
const M = 60_000;
const flusso = { tipo: 'flusso', dati: {}, spunto: '' };
const domanda = { tipo: 'domanda', dati: { user: 'bruno', testo: 'che pc?' }, spunto: 'x' };
const base = { ora: ORA, dose: 0.5, live: true, soloLive: false, momenti: [flusso], ultimaSpontanea: 0, ultimaPromo: 0, ultimoTipo: '', promoAccesa: true, battutaPronta: false };

test('l\'intervallo dalla dose e\' il ritmo medio della vecchia moneta, dichiarato', () => {
  assert.equal(intervalloDose(0.5), 15 * M, 'a 50%: una probabilita\' di 0,2 ogni tre minuti fa una riga ogni quindici');
  assert.equal(intervalloDose(0.25), 30 * M);
  assert.equal(intervalloDose(0.1), 75 * M);
  assert.equal(intervalloDose(0.05), 150 * M);
  assert.equal(intervalloDose(0.01), INTERVALLO_MAX_MS, 'con un tetto a tre ore');
  assert.equal(intervalloDose(0), Infinity);
  assert.equal(intervalloDose(undefined), Infinity, '«non impostata» vale zero, come dice il cursore');
  assert.equal(intervalloDose(5), intervalloDose(DOSE_MAX), 'oltre il massimo del cursore non si va');
});

test('a dose zero tace, anche con un momento buono', () => {
  assert.equal(scegliMomento({ ...base, dose: 0, momenti: [domanda] }).tipo, null);
});

test('«solo mentre sono in diretta» vale solo con la spunta', () => {
  assert.equal(scegliMomento({ ...base, live: false, soloLive: true, momenti: [domanda] }).tipo, null);
  assert.equal(scegliMomento({ ...base, live: false, soloLive: false, momenti: [domanda] }).tipo, 'domanda');
});

test('senza momenti non parla: il tempo passato da solo non e\' un motivo', () => {
  assert.deepEqual(scegliMomento({ ...base, momenti: [] }), { tipo: null, perche: 'nessun momento' });
});

test('una domanda rimasta sola passa davanti a tutto e aspetta solo due minuti', () => {
  const s = scegliMomento({ ...base, momenti: [flusso, { tipo: 'hype', dati: {}, spunto: '' }, domanda], ultimaSpontanea: ORA - FLOOR_DOMANDA_MS });
  assert.equal(s.tipo, 'domanda');
  assert.equal(s.momento.dati.user, 'bruno');
  assert.equal(scegliMomento({ ...base, momenti: [domanda], ultimaSpontanea: ORA - FLOOR_DOMANDA_MS + 1 }).tipo, null);
});

test('esplosione e rilancio non aspettano l\'intervallo della dose, ma il pavimento dei sei minuti si\'', () => {
  const hype = { tipo: 'hype', dati: {}, spunto: '' };
  assert.equal(scegliMomento({ ...base, dose: 0.01, momenti: [hype], ultimaSpontanea: ORA - FLOOR_MS }).tipo, 'hype');
  assert.equal(scegliMomento({ ...base, dose: 0.01, momenti: [hype], ultimaSpontanea: ORA - FLOOR_MS + 1 }).tipo, null);
  assert.equal(scegliMomento({ ...base, momenti: [{ tipo: 'rilancio', dati: {}, spunto: '' }, hype] }).tipo, 'hype', 'l\'esplosione conta piu\' del silenzio');
});

const flussoA = (ritmo) => ({ ...flusso, dati: { ritmo } });

test('a discorso che scorre si aspetta l\'intervallo della dose: meno se la chat corre, di piu\' se e\' lenta', () => {
  const int = intervalloDose(0.5);
  const dopo = (quota, ritmo) => scegliMomento({ ...base, momenti: [flussoA(ritmo)], ultimaSpontanea: ORA - int * quota }).tipo;
  assert.equal(dopo(0.75, 10), 'iniziativa', 'dieci righe al minuto: basta il 75%');
  assert.equal(dopo(0.75, 1), null, 'una riga al minuto: il 75% non basta');
  assert.equal(dopo(1.24, 1), null);
  assert.equal(dopo(1.25, 1), 'iniziativa', 'serve il 125%');
  assert.equal(dopo(0.74, 500), null, 'e sotto il 75% non si scende, per quanto corra');
});

test('si va a turno, mai due di fila dello stesso genere, e la promo solo in diretta e ogni tre quarti d\'ora', () => {
  const pronto = { ...base, ultimaSpontanea: 0, battutaPronta: true };
  const giro = (o, n = 6) => { const out = []; let ultimoTipo = ''; for (let i = 0; i < n; i++) { ultimoTipo = scegliMomento({ ...pronto, ...o, ultimoTipo }).tipo; out.push(ultimoTipo); } return out.join(' '); };
  assert.equal(giro({}), 'iniziativa battuta promo iniziativa battuta promo');
  assert.equal(giro({ live: false }, 4), 'iniziativa battuta iniziativa battuta', 'a canale spento niente promo');
  assert.equal(giro({ promoAccesa: false }, 4), 'iniziativa battuta iniziativa battuta');
  assert.equal(giro({ ultimaPromo: ORA - PROMO_MIN_MS + 1 }, 4), 'iniziativa battuta iniziativa battuta', 'riposa tre quarti d\'ora');
  assert.equal(giro({ ultimaPromo: ORA - PROMO_MIN_MS }, 3), 'iniziativa battuta promo');
  assert.equal(giro({ battutaPronta: false, promoAccesa: false }, 2), 'iniziativa iniziativa', 'se c\'e\' una scelta sola, quella');
});

test('il cursore e\' una quota della chat: se gli altri scrivono poco, non parla da solo', () => {
  const hype = { tipo: 'hype', dati: {}, spunto: '' };
  for (const m of [flusso, hype, { tipo: 'rilancio', dati: {}, spunto: '' }]) for (const [dose, serve] of [[0.05, 20], [0.1, 10], [0.5, 2]]) {
    assert.equal(scegliMomento({ ...base, dose, momenti: [m], righe: serve - 1 }).tipo, null, `${m.tipo} a ${dose} con ${serve - 1} righe`);
    assert.notEqual(scegliMomento({ ...base, dose, momenti: [m], righe: serve }).tipo, null, `${m.tipo} a ${dose} con ${serve} righe`);
  }
  assert.equal(scegliMomento({ ...base, dose: 0.05, momenti: [domanda], righe: 1 }).tipo, 'domanda', 'chi aspetta una risposta non aspetta la chat');
});

test('il registro tiene le ultime trenta, dalla piu\' recente, e non mischia i canali', () => {
  const m = new Map();
  for (let i = 0; i < 40; i++) registra(m, 'Uno', { ts: ORA + i, tipo: 'promo', testo: 'r' + i });
  registra(m, 'due', { ts: ORA, tipo: 'battuta', testo: 'x' });
  const uno = elenco(m, 'uno');
  assert.equal(uno.length, REGISTRO_MAX);
  assert.equal(uno[0].testo, 'r39');
  assert.equal(elenco(m, 'due').length, 1);
  assert.deepEqual(elenco(m, 'tre'), []);
});

// LA RAFFICA DOPO IL RIAVVIO.
//
// I riposi stanno in memoria. A un riavvio ripartono da zero, e zero vuol dire
// «l'ultima volta e' stata nel 1970»: al primo giro ogni riposo risulta finito e
// il bot parla subito. Una volta non se ne accorge nessuno; un processo che si
// riavvia spesso diventa una raffica di battute a caso, senza che niente nella
// regola sia rotto. Qui si tiene ferma la cura: non sapere vuol dire «adesso».
test('un riposo che non c\'e\' in memoria vale dall\'avvio, non dal 1970', () => {
  const nato = 1_000_000;
  const vuota = new Map();
  assert.equal(ultimoNoto(vuota, 'andryx', nato), nato, 'senza memoria si parte dall\'avvio');
  const piena = new Map([['andryx', 1_500_000]]);
  assert.equal(ultimoNoto(piena, 'andryx', nato), 1_500_000, 'con la memoria vince la memoria');
  assert.equal(ultimoNoto(piena, 'ANDRYX', nato), 1_500_000, 'il nome del canale non e\' sensibile alle maiuscole');
  assert.equal(ultimoNoto(null, 'andryx', nato), nato, 'e senza nemmeno la mappa non si torna al 1970');
});

test('appena avviato non parla: il riposo comincia dall\'avvio', () => {
  const nato = 2_000_000;
  const momenti = [{ tipo: 'flusso', spunto: 'la chat scorre' }];
  const subito = scegliMomento({
    ora: nato + 1000, dose: 0.5, live: true, soloLive: false, momenti,
    ultimaSpontanea: ultimoNoto(new Map(), 'andryx', nato),
    battutaPronta: true,
  });
  assert.equal(subito.tipo, null, 'un secondo dopo l\'avvio non deve uscire niente');

  // e col conto vecchio (zero) invece usciva subito: e' il difetto che c'era
  const vecchio = scegliMomento({
    ora: nato + 1000, dose: 0.5, live: true, soloLive: false, momenti,
    ultimaSpontanea: 0, battutaPronta: true,
  });
  assert.notEqual(vecchio.tipo, null, 'con lo zero parlava subito: e\' quello che faceva la raffica');
});

// IL CREDITO CHE SI SPENDE TUTTO INSIEME.
//
// A chat ferma il giro esce prima ancora di decidere, quindi i riposi restavano
// fermi. Ogni ora di silenzio diventava un gettone, e appena la chat riprendeva
// il gettone si spendeva subito: da fuori «si bloccano a diretta spenta e
// tornano tutte insieme quando si accende».
test('parlare vietato: a dose zero e a canale spento, quando e\' chiesta la diretta', () => {
  assert.equal(vietato({ dose: 0, live: true, soloLive: false }), 'dose a zero');
  assert.equal(vietato({ dose: 0.3, live: false, soloLive: true }), 'non in diretta');
  assert.equal(vietato({ dose: 0.3, live: false, soloLive: false }), '', 'senza «solo in diretta» a canale spento si puo\' parlare');
  assert.equal(vietato({ dose: 0.3, live: true, soloLive: true }), '');
  assert.equal(vietato({}), 'dose a zero');
});

test('un riposo e\' un orologio: quando non si poteva parlare va avanti con l\'ora', () => {
  const a = new Map([['andryx', 100]]);
  const b = new Map();
  riposaOra([a, b, null], 'ANDRYX', 5_000);
  assert.equal(a.get('andryx'), 5_000, 'l\'orologio si sposta in avanti');
  assert.equal(b.get('andryx'), 5_000, 'anche quello che non aveva ancora niente');
});

test('dopo un\'ora di chat ferma non esce niente al primo messaggio', () => {
  const momenti = [{ tipo: 'flusso', dati: {}, spunto: '' }];
  const ORA2 = ORA + 60 * M;
  // com'era: il riposo fermo a un'ora fa → parla all'istante
  assert.notEqual(scegliMomento({ ...base, ora: ORA2, momenti, ultimaSpontanea: ORA }).tipo, null);
  // com'e': l'orologio e' andato avanti mentre la chat era ferma
  const fermi = new Map();
  riposaOra([fermi], 'andryx', ORA2);
  assert.equal(scegliMomento({ ...base, ora: ORA2, momenti, ultimaSpontanea: ultimoNoto(fermi, 'andryx', 0) }).tipo, null,
    'l\'intervallo si misura sul tempo in cui c\'era qualcosa da dire');
  // e dopo un intervallo pieno di chat viva, parla
  assert.notEqual(scegliMomento({ ...base, ora: ORA2 + 20 * M, momenti, ultimaSpontanea: ultimoNoto(fermi, 'andryx', 0) }).tipo, null);
});
