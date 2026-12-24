// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La parola del ponte e la strada del video. La parola la inventa il bot e la
// legge il ponte: se i due non si capissero, i telefoni da fuori resterebbero
// fuori senza un errore da nessuna parte.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cartellaUsaEGetta } from '../aiuto.mjs';
import { creaPortinaio, LIMITI_PORTINAIO, parolaPonte, ponteDaUsare } from '../../src/features/ponte.js';
import { creaSalotto, credenzialiTurn } from '../../src/features/studio-dispositivi.js';
import { sorveglia } from '../../src/ponte/avvio.js';
import { creaAmmessi, creaRipetitore, leggiStun, scriviStun } from '../../src/ponte/ripetitore.js';
import { strada } from '../../src/web/public/js/studio-remoti.js';
import { normalizza } from '../../src/web/public/js/studio-modello.js';

const CASA = 'https://socialbot.live';
const { dir, pulisci } = cartellaUsaEGetta('ponte-');
after(pulisci);
const cartella = (nome) => { const d = join(dir, nome); mkdirSync(d); return d; };

test('la parola nasce una volta, resta quella, e cambia se cambia il sito', () => {
  const dove = cartella('parola'), prima = parolaPonte(dove, 'socialbot.live');
  assert.ok(prima.length >= 40, 'lunga abbastanza da non indovinarla');
  assert.equal(parolaPonte(dove, 'socialbot.live'), prima);
  assert.deepEqual(JSON.parse(readFileSync(join(dove, 'ponte'), 'utf8')), { segreto: prima, regno: 'socialbot.live' });
  assert.deepEqual(readdirSync(dove), ['ponte'], 'niente mezze copie in giro');
  assert.notEqual(parolaPonte(dove, 'altro.live'), prima);
});

test('un file rovinato si rifà, e senza cartella non c\'è ponte', () => {
  const dove = cartella('rovinato');
  for (const guasto of ['', '{', '{"segreto":"corta","regno":"socialbot.live"}', 'null']) {
    writeFileSync(join(dove, 'ponte'), guasto);
    assert.ok(parolaPonte(dove, 'socialbot.live').length >= 40, JSON.stringify(guasto));
  }
  assert.equal(parolaPonte('', 'socialbot.live'), '');
  assert.equal(ponteDaUsare({ ponteCartella: '', baseUrl: CASA }), null);
});

test('una cartella dove non si scrive non ferma il bot: resta senza ponte', (t) => {
  const zitto = t.mock.method(console, 'warn', () => {});
  assert.equal(ponteDaUsare({ ponteCartella: join(cartella('manca'), 'non', 'esiste'), baseUrl: CASA }), null);
  assert.equal(zitto.mock.callCount(), 1, 'e lo dice nel registro');
});

test('chi ha già il suo coturn usa quello', () => {
  const dove = cartella('coturn'), suo = { url: 'turn:turn.esempio.it:3478', segreto: 'la-sua' };
  assert.deepEqual(ponteDaUsare({ turnUrl: suo.url, turnSegreto: suo.segreto, ponteCartella: dove, baseUrl: CASA }), suo);
  assert.deepEqual(readdirSync(dove), [], 'e la nostra parola non nasce');
});

test('i permessi firmati dal bot li riconosce il ponte, che legge solo la parola', () => {
  const dove = cartella('giro'), da = ponteDaUsare({ ponteCartella: dove, baseUrl: CASA }), ora = Date.now();
  const { urls, username, credential } = credenzialiTurn(da, 'Gattino', ora);
  assert.deepEqual(urls, ['turn:socialbot.live:3478?transport=udp', 'turn:socialbot.live:3478?transport=tcp'], 'prima UDP, poi TCP');

  const { segreto, regno } = JSON.parse(readFileSync(join(dove, 'ponte'), 'utf8')), ammessi = creaAmmessi({ segreto, ora: () => ora }), ponte = creaRipetitore({ segreto, ammessi, regno, ora: () => ora });
  da.portinaio.entra('gattino', 'regia', '::ffff:203.0.113.7');
  ammessi.metti(JSON.parse(readFileSync(join(dove, 'ammessi'), 'utf8')));
  const arrivati = [], c = { chiave: 'u1', ip: '203.0.113.7', porta: 40000, manda: (b) => arrivati.push(Buffer.from(b)) };
  const chiedi = (firma) => {
    const giro = (biglietto) => { ponte.ricevi(c, Buffer.from(scriviStun(0x003, randomBytes(12), [[0x19, Buffer.from([17, 0, 0, 0])], ...(biglietto ? [[0x06, Buffer.from(username)], [0x14, Buffer.from(regno)], [0x15, biglietto]] : [])], biglietto ? firma : undefined))); return leggiStun(arrivati.shift()); };
    return giro(giro().attr.get(0x15));
  };
  const chiave = (parola) => createHash('md5').update(`${username}:${regno}:${parola}`).digest();
  assert.ok(chiedi(chiave('sbagliata')).attr.has(0x09), 'con un permesso inventato non si entra');
  assert.ok(chiedi(chiave(credential)).attr.has(0x16), 'con quello del bot si\'');
});

const elenco = (dove) => JSON.parse(readFileSync(join(dove, 'ammessi'), 'utf8'));
const quanti = (dove, t) => Object.values(elenco(dove)).flatMap((x) => Object.values(x)).filter((s) => s > t).length;

test('il portinaio: dentro finché si è collegati, fuori due minuti dopo, e subito se si viene tolti', () => {
  const dove = cartella('portinaio'), S = { t: 1_800_000_000 }, P = creaPortinaio({ cartella: dove, segreto: 'x'.repeat(40), ora: () => S.t * 1000 });
  P.entra('Dora', 'regia', '203.0.113.7'); P.entra('dora', 'tel', '198.51.100.9'); P.entra('dora', 'tel', '2001:db8::1'); P.entra('dora', 'tel', undefined);
  assert.equal(quanti(dove, S.t), 2, 'l\'IPv6 dal ponte non passa');
  assert.doesNotMatch(readFileSync(join(dove, 'ammessi'), 'utf8'), /203|198|dora/i, 'niente indirizzi né nomi');
  for (let i = 0; i < 20; i++) { S.t += 25; P.resta('dora', 'regia'); }
  assert.equal(quanti(dove, S.t), 1, 'resta chi è collegato');
  assert.equal(P.entra('dora', 'regia', '203.0.113.7'), 0, 'chi è già in lista non aspetta');
  P.esce('dora', 'regia');
  assert.equal(quanti(dove, S.t), 0);
  assert.equal(P.entra('dora', 'nuovo', '203.0.113.1'), LIMITI_PORTINAIO.prontoMs, 'chi arriva aspetta che il ponte legga'); P.esce('dora', 'nuovo');
  for (let i = 1; i <= 9; i++) P.entra('dora', 'tel', `203.0.113.${i}`);
  assert.equal(quanti(dove, S.t), LIMITI_PORTINAIO.indirizzi, 'un dispositivo non apre a mezzo mondo');
  const dopo = creaPortinaio({ cartella: dove, segreto: 'x'.repeat(40), ora: () => S.t * 1000 });
  dopo.entra('marta', 'regia', '203.0.113.50');
  assert.equal(quanti(dove, S.t), LIMITI_PORTINAIO.indirizzi + 1, 'il bot riparte e chi era dentro resta');
  dopo.esce('dora', 'tel');
  assert.equal(quanti(dove, S.t), 1, 'ma si può ancora buttare fuori');
});

test('la rete vista da fuori la dice il dispositivo, ma solo da autenticato, e tolto lui esce', () => {
  const dove = cartella('daFuori'), da = ponteDaUsare({ ponteCartella: dove, baseUrl: CASA }), carte = new Map();
  const S = creaSalotto({ turn: da, archivio: { elenco: () => [...carte.values()], trova: (l, id) => carte.get(id), salva: (l, r) => carte.set(r.id, r), togli: (l, id) => carte.delete(id), visto() {}, aggiorna() {} } });
  const { id } = S.entra({ login: 'dora', nome: 'x' }), cand = (ip, tipo) => ({ tipo: 'ice', dati: { s: '1', c: { candidate: `candidate:1 1 udp 5 ${ip} 5000 typ ${tipo} raddr 10.0.0.2 rport 1` } } });
  S.apriRegia('dora', { id: 'r', scrivi() {}, fuori: true });
  assert.equal(S.dalDispositivo('dora', id, cand('198.51.100.1', 'srflx')).ok, false);
  assert.throws(() => elenco(dove), 'chi non è collegato non apre niente');
  S.apriDispositivo('dora', id, () => {});
  S.dalDispositivo('dora', id, cand('198.51.100.1', 'srflx')); S.dalDispositivo('dora', id, cand('192.168.1.5', 'host'));
  assert.equal(quanti(dove, 0), 1);
  S.togli('dora', id);
  assert.equal(quanti(dove, 0), 0);
});

test('finché lo streamer non lo accende, il ponte non fa entrare nessuno e non dà permessi', () => {
  const dove = cartella('scelta'), da = ponteDaUsare({ ponteCartella: dove, baseUrl: CASA }), carte = new Map();
  const S = creaSalotto({ turn: da, archivio: { elenco: () => [...carte.values()], trova: (l, id) => carte.get(id), salva: (l, r) => carte.set(r.id, r), togli: (l, id) => carte.delete(id), visto() {}, aggiorna() {} } });
  const { id } = S.entra({ login: 'dora', nome: 'x' }), srflx = { tipo: 'ice', dati: { s: '1', c: { candidate: 'candidate:1 1 udp 5 198.51.100.1 5000 typ srflx raddr 10.0.0.2 rport 1' } } };
  const quantiOra = () => { try { return quanti(dove, 0); } catch { return 0; } };
  S.apriRegia('dora', { id: 'r', scrivi() {} }); S.daQui('dora', 'regia', '203.0.113.7');
  S.apriDispositivo('dora', id, () => {}); S.daQui('dora', id, '203.0.113.8'); S.dalDispositivo('dora', id, srflx); S.ancoraQui('dora', id);
  assert.equal(quantiOra(), 0, 'spento: la porta resta chiusa');
  const spento = S.ice('dora');
  assert.deepEqual([spento.turn, spento.ponte, spento.iceServers.length], [false, true, 1], 'il telefono sa che si può accendere, e basta');
  S.statoRegia('dora', 'r', { live: true });
  assert.equal(quantiOra(), 0, 'andare in diretta non lo accende');
  S.statoRegia('dora', 'r', { live: true, fuori: true });
  assert.equal(quantiOra(), 2, 'acceso, entra chi era già collegato');
  assert.equal(S.ice('dora').iceServers.length, 2);
  assert.equal(S.ice('altri').iceServers.length, 1, 'e vale solo per il suo canale');
  S.statoRegia('dora', 'r', { live: true, fuori: false });
  assert.equal(quantiOra(), 0, 'spento di nuovo, escono subito tutti');
  S.apriRegia('dora', { id: 'r', scrivi() {}, fuori: true });
  assert.equal(quantiOra(), 1, 'dopo un buco della regia i dispositivi rientrano');
  S.chiudiRegia('dora', 'r');
  assert.equal(S.ice('dora').turn, false, 'a Studio chiuso non si danno permessi');
});

test('la porta è aperta solo finché c\'è qualcuno, e con la lista rovinata si chiude', async () => {
  const dove = cartella('porta'), aspetta = async (f) => { for (let i = 0; i < 100 && !f(); i++) await new Promise((r) => setTimeout(r, 20)); return f(); };
  const g = sorveglia({ cartella: dove, porta: 0, indirizzo: '127.0.0.1', ogni: 10 });
  try {
    await new Promise((r) => setTimeout(r, 60)); assert.equal(g.aperto(), false, 'niente parola, niente porta');
    const da = ponteDaUsare({ ponteCartella: dove, baseUrl: CASA });
    await new Promise((r) => setTimeout(r, 60)); assert.equal(g.aperto(), false, 'nessuno in lista');
    da.portinaio.entra('dora', 'regia', '203.0.113.7'); assert.ok(await aspetta(g.aperto));
    da.portinaio.esce('dora', 'regia'); assert.ok(await aspetta(() => !g.aperto()));
    da.portinaio.entra('dora', 'regia', '203.0.113.7'); assert.ok(await aspetta(g.aperto));
    writeFileSync(join(dove, 'ammessi'), '{rotta'); assert.ok(await aspetta(() => !g.aperto()));
  } finally { await g.chiudi(); }
});

test('la strada del video si legge dalla coppia scelta', () => {
  const via = (a, b) => strada({ localCandidateId: 'a', remoteCandidateId: 'b' }, (id) => ({ a, b })[id] && { candidateType: { a, b }[id] });
  assert.equal(via('host', 'host'), 'casa');
  assert.equal(via('srflx', 'host'), 'diretta');
  assert.equal(via('host', 'prflx'), 'diretta');
  assert.equal(via('relay', 'relay'), 'ponte');
  assert.equal(via('prflx', 'relay'), 'ponte', 'basta un capo');
  assert.equal(via('host', undefined), 'diretta', 'quello che non si sa non si inventa');
});

test('la spunta del ponte è accesa di serie e si ricorda spenta', () => {
  assert.equal(normalizza({}).scelte.ponte, false);
  assert.equal(normalizza({ scelte: { ponte: true } }).scelte.ponte, true);
  assert.equal(normalizza({ scelte: { ponte: 'si' } }).scelte.ponte, false);
});
