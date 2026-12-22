// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I PERMESSI: osserva, chiede, impara. Tutto con l'orologio in mano.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Autonomia, AREE, areaDi, permessiDi, normPermessi, doseDa, fiduciaDa, impara } from '../../src/ai/autonomia.js';
import { righeFraDue } from '../../src/ai/convenienza.js';
import { scegliMomento } from '../../src/features/spontanea.js';

const G = 86_400_000, M = 60_000, T = 1_760_000_000_000, C = 'canale';
const tutti = (v) => Object.fromEntries(AREE.map((a) => [a, v]));
const OSSERVA = { permessi: tutti('osserva') };

test('chi aveva il cursore non si trova niente di cambiato', () => {
  assert.deepEqual(permessiDi({ spontaneita: 0.05 }), tutti('si'));
  assert.deepEqual(permessiDi({ spontaneita: 0 }), tutti('no'), 'lo zero era una scelta: non gli si chiede niente');
  assert.deepEqual(permessiDi({ spontaneita: 0.2, proattivo: false }), { ...tutti('no'), domande: 'si', saluti: 'si' });
  assert.deepEqual(permessiDi({ spontaneita: 0.2, promoSocial: false, battuteAuto: false }), { ...tutti('si'), promemoria: 'no', battute: 'no' });
  for (const dose of [0.02, 0.05, 0.2, 0.5]) assert.equal(righeFraDue(new Autonomia().dose(C, 'domande', { spontaneita: dose })), righeFraDue(dose), `a ${dose} parla quanto prima`);
});

test('un canale nuovo osserva, e un permesso storto non diventa un si\'', () => {
  assert.deepEqual(permessiDi({}), tutti('osserva'));
  assert.deepEqual(normPermessi({ domande: 'si', saluti: 'boh', altro: 'si' }), { ...tutti('osserva'), domande: 'si' });
  assert.deepEqual(normPermessi(null), tutti('osserva'));
});

test('ogni cosa che sa dire ha la sua area', () => {
  for (const t of ['sa', 'nonsa', 'filo', 'saluto', 'emozione', 'domanda', 'hype', 'rilancio', 'iniziativa', 'battuta', 'promo']) assert.ok(AREE.includes(areaDi(t)), t);
  assert.equal(areaDi('boss'), '', 'i giochi automatici hanno i loro comandi');
});

const viste = (a, area, n, da) => { for (let i = 0; i < n; i++) a.vede(C, area, da + i * 1000); };

test('chiede quando ne ha viste abbastanza, una cosa alla volta', () => {
  const a = new Autonomia();
  viste(a, 'domande', 9, T);
  assert.equal(a.daChiedere(C, OSSERVA, T + 8 * G), null, 'nove sono poche');
  a.vede(C, 'domande', T + G);
  assert.equal(a.daChiedere(C, OSSERVA, T + 6 * G), null, 'e una settimana ci vuole');
  viste(a, 'battute', 30, T);
  assert.deepEqual(a.daChiedere(C, OSSERVA, T + 7 * G), { area: 'domande', volte: 10, giorni: 7 });
  const permessi = a.risponde(C, OSSERVA, 'domande', 'si', T + 7 * G);
  assert.deepEqual(permessi, { ...tutti('osserva'), domande: 'si' });
  assert.equal(a.daChiedere(C, { permessi }, T + 13 * G), null, 'la seconda richiesta aspetta una settimana');
  assert.equal(a.daChiedere(C, { permessi }, T + 14 * G).area, 'battute');
});

test('«non ancora» vuol dire fra un mese, «no» vuol dire no', () => {
  const a = new Autonomia();
  viste(a, 'saluti', 30, T);
  const dopo = a.risponde(C, OSSERVA, 'saluti', 'dopo', T + 7 * G);
  assert.equal(dopo.saluti, 'osserva');
  viste(a, 'saluti', 30, T + 8 * G);
  assert.equal(a.daChiedere(C, { permessi: dopo }, T + 30 * G), null);
  assert.equal(a.daChiedere(C, { permessi: dopo }, T + 38 * G).area, 'saluti');
  const no = a.risponde(C, OSSERVA, 'saluti', 'no', T + 38 * G);
  viste(a, 'saluti', 50, T + 39 * G);
  assert.equal(a.daChiedere(C, { permessi: no }, T + 400 * G), null);
  assert.equal(a.risponde(C, OSSERVA, 'soldi', 'si'), null, 'e non si da\' un permesso che non esiste');
});

test('impara da come la prendono: sale se piace, cala piano se nessuno risponde, di colpo se dicono zitto', () => {
  const dopo = (reagisci) => { const a = new Autonomia(); a.detto(C, 'saluti', OSSERVA, T); reagisci(a); return a.fiducia(C, 'saluti', OSSERVA); };
  const piace = dopo((a) => a.reazione(C, { testo: 'grazie bot', aChi: 'bot' }, T + 5000));
  const ride = dopo((a) => a.reazione(C, { testo: 'ahahah' }, T + 5000));
  const niente = dopo((a) => a.scade(C, T + 3 * M));
  const zitto = dopo((a) => a.reazione(C, { testo: 'bot stai zitto', aChi: 'bot' }, T + 5000));
  assert.ok(piace > 0.5 && ride === piace && niente < 0.5 && zitto < niente - 0.1, JSON.stringify({ piace, ride, niente, zitto }));
  assert.equal(dopo((a) => a.reazione(C, { testo: 'ahahah', aChi: 'altri' }, T + 5000)), 0.5, 'chi ride con un altro non c\'entra');
  assert.equal(dopo((a) => a.reazione(C, { testo: 'che bella mappa' }, T + 5000)), 0.5, 'una riga qualunque non e\' un giudizio');
});

test('la fiducia resta fra 0 e 1, e la dose fra 2 e 50%', () => {
  for (const esito of ['piace', 'niente', 'zitto']) { let f = 0.5; for (let i = 0; i < 1000; i++) f = impara(f, esito); assert.ok(f >= 0 && f <= 1); }
  assert.deepEqual([0, 0.5, 1].map((f) => Math.round(doseDa(f) * 100)), [2, 10, 50]);
  for (const d of [0.02, 0.1, 0.5]) assert.ok(Math.abs(doseDa(fiduciaDa(d)) - d) < 1e-9);
});

test('«zitto» detto da chi comanda lo ferma mezz\'ora, detto da uno qualunque no', () => {
  const a = new Autonomia();
  a.reazione(C, { testo: 'bot zitto' }, T);
  assert.equal(a.zitto(C, T + M), false);
  a.reazione(C, { testo: 'bot zitto', comanda: true }, T);
  assert.equal(a.zitto(C, T + 29 * M), true);
  assert.equal(a.zitto(C, T + 31 * M), false);
  a.reazione(C, { testo: 'marco stai zitto', aChi: 'altri', comanda: true }, T + G);
  assert.equal(a.zitto(C, T + G + M), false, 'era per Marco');
});

test('fra i canali viaggia solo la media, e solo quando sono almeno tre', () => {
  const a = new Autonomia();
  const esperto = (ch, f) => a.ricorda(ch, { fiducia: { saluti: f }, prove: { saluti: 20 } });
  esperto('uno', 0.8); esperto('due', 0.8);
  assert.equal(a.fiducia('nuovo', 'saluti', {}), 0.5);
  esperto('tre', 0.5);
  assert.ok(Math.abs(a.fiducia('nuovo', 'saluti', {}) - 0.7) < 1e-9);
  assert.equal(a.fiducia('uno', 'saluti', {}), 0.8, 'chi ha la sua tiene la sua');
  a.ricorda('poche', { fiducia: { saluti: 0 }, prove: { saluti: 3 } });
  assert.ok(Math.abs(a.fiducia('nuovo', 'saluti', {}) - 0.7) < 1e-9, 'tre prove non insegnano niente a nessuno');
});

test('quello che va su disco torna uguale, e non contiene righe', () => {
  const a = new Autonomia();
  viste(a, 'discorsi', 4, T); a.ritocca(C, 'domande', 1, OSSERVA); a.risponde(C, OSSERVA, 'battute', 'dopo', T);
  const d = JSON.parse(JSON.stringify(a.memoria(C)));
  const b = new Autonomia(); b.ricorda(C, d);
  assert.deepEqual(JSON.parse(JSON.stringify(b.memoria(C))), d);
  assert.deepEqual(Object.keys(d).sort(), ['fiducia', 'prove', 'rimandate', 'risposto', 'viste']);
  for (const rotto of [null, 'x', { fiducia: { saluti: 9 }, viste: { saluti: { n: -1 } }, risposto: 'ieri' }]) { b.ricorda('r', rotto); assert.equal(b.fiducia('r', 'saluti', {}), 0.5); }
});

test('si dice solo quello che ha il permesso: una dose a zero non passa', () => {
  const flusso = { tipo: 'flusso', dati: { ritmo: 10 } };
  const giro = (dosi, ultimoTipo = '') => scegliMomento({ ora: T, dosi, live: true, momenti: [flusso], ultimoTipo, battutaPronta: true }).tipo;
  assert.equal(giro({ iniziativa: 0, battuta: 0.5, promo: 0 }), 'battuta');
  assert.equal(giro({ iniziativa: 0, battuta: 0, promo: 0.5 }), 'promo');
  assert.equal(giro({ iniziativa: 0, battuta: 0, promo: 0 }), null);
  const domanda = { tipo: 'domanda', dati: {} };
  assert.equal(scegliMomento({ ora: T, dosi: { domanda: 0, iniziativa: 0.5 }, live: true, momenti: [domanda] }).tipo, null);
});
