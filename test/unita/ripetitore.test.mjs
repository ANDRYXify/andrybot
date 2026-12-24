// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il ripetitore, provato da un cliente TURN scritto qui: pochi messaggi, ma
// quelli veri. Le promesse che contano sono due: due dispositivi dello stesso
// canale si parlano, e nient'altro e' raggiungibile.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { creaAmmessi, creaRipetitore, creaTaglio, segnoIp, leggiIndirizzo, leggiStun, scriviIndirizzo, scriviStun } from '../../src/ponte/ripetitore.js';
import { credenzialiTurn } from '../../src/features/studio-dispositivi.js';
import { segnoCanale } from '../../src/features/ponte.js';

const SEGRETO = 'una parola lunga', REGNO = 'socialbot.live';
const quattro = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
const UDP = Buffer.from([17, 0, 0, 0]);

const TUTTI = { passa: () => true };
function scena(limiti, ammessi = TUTTI) {
  const S = { t: 1_800_000_000_000 };
  S.r = creaRipetitore({ segreto: SEGRETO, ammessi, regno: REGNO, ora: () => S.t, limiti });
  let n = 0;
  S.cliente = (login = 'gattino', { ttlS, segreto = SEGRETO } = {}) => {
    const { username: nome, credential } = credenzialiTurn({ url: 'turn:x', segreto, ttlS }, login, S.t);
    const chiave = createHash('md5').update(`${nome}:${REGNO}:${credential}`).digest(), arrivati = [];
    const c = { chiave: 'u' + ++n, ip: '203.0.113.' + n, porta: 40_000 + n, manda: (b) => arrivati.push(Buffer.from(b)), arrivati, nome };
    let biglietto = '';
    c.scrivi = (b) => { S.r.ricevi(c, Buffer.from(b)); return arrivati.shift(); };
    c.chiedi = (tipo, attributi = [], { firma = chiave, id = randomBytes(12), chi = nome } = {}) => {
      const giro = () => leggiStun(c.scrivi(scriviStun(tipo, id, [...attributi, [0x06, Buffer.from(chi)], [0x14, Buffer.from(REGNO)], [0x15, Buffer.from(biglietto || 'x')]], firma)));
      let r = giro();
      if (codice(r) === 438) { biglietto = r.attr.get(0x15).toString(); r = giro(); }
      return r;
    };
    c.prendi = () => { const r = c.chiedi(0x003, [[0x19, UDP]]); c.io = leggiIndirizzo(r.attr.get(0x16), r.id); return r; };
    c.verso = (altro) => [[0x12, scriviIndirizzo(Buffer.from(altro.io.ip), altro.io.porta, c.id0)]];
    c.con = (tipo, altro, piu = []) => { const id = randomBytes(12); return c.chiedi(tipo, [[0x12, scriviIndirizzo(altro.ip, altro.porta, id)], ...piu], { id }); };
    return c;
  };
  return S;
}
const codice = (m) => { const e = m?.attr.get(0x09); return e ? e[2] * 100 + e[3] : 0; };
const pacco = (canale, dati) => { const b = Buffer.alloc(4 + dati.length); b.writeUInt16BE(canale); b.writeUInt16BE(dati.length, 2); dati.copy(b, 4); return b; };
const canale = (n) => { const b = Buffer.alloc(4); b.writeUInt16BE(n); return b; };
function coppia(S, a = 'gattino', b = a) {
  const x = S.cliente(a), y = S.cliente(b);
  x.prendi(); y.prendi(); x.con(0x008, y.io); y.con(0x008, x.io);
  return [x, y];
}

test('dice a chi e\' in lista il suo indirizzo, come uno STUN', () => {
  const S = scena(), c = S.cliente(), r = leggiStun(c.scrivi(scriviStun(0x001, randomBytes(12), [])));
  assert.equal(r.tipo, 0x101); assert.deepEqual([leggiIndirizzo(r.attr.get(0x20), r.id)].map((x) => [[...x.ip].join('.'), x.porta])[0], [c.ip, c.porta]);
  const id = randomBytes(12), sei = leggiIndirizzo(scriviIndirizzo('2001:db8::1:2', 5000, id), id);
  assert.equal(Buffer.from(sei.ip).toString('hex'), '20010db8000000000000000000010002'); assert.equal(sei.porta, 5000);
});

test('due dispositivi dello stesso canale si parlano, prima a lettere e poi sul filo', () => {
  const S = scena(), [a, b] = coppia(S), id = randomBytes(12);
  a.scrivi(scriviStun(0x016, id, [[0x12, scriviIndirizzo(b.io.ip, b.io.porta, id)], [0x13, Buffer.from('ciao')]]));
  const m = leggiStun(b.arrivati.shift());
  assert.equal(m.tipo, 0x017); assert.equal(m.attr.get(0x13).toString(), 'ciao'); assert.equal(leggiIndirizzo(m.attr.get(0x12), m.id).porta, a.io.porta);
  assert.equal(a.con(0x009, b.io, [[0x0c, canale(0x4001)]]).tipo, 0x109); assert.equal(b.con(0x009, a.io, [[0x0c, canale(0x4abc)]]).tipo, 0x109);
  a.scrivi(pacco(0x4001, Buffer.from('un fotogramma')));
  assert.deepEqual(b.arrivati.shift(), pacco(0x4abc, Buffer.from('un fotogramma')), 'arriva sul canale di chi riceve, con dentro le stesse cose');
  b.scrivi(pacco(0x4abc, Buffer.from('ok'))); assert.deepEqual(a.arrivati.shift(), pacco(0x4001, Buffer.from('ok')));
});

test('da un canale all\'altro non passa niente, e fuori non si va', () => {
  const S = scena(), [a, b] = coppia(S, 'gattino', 'altrocanale');
  a.con(0x009, b.io, [[0x0c, canale(0x4001)]]); b.con(0x009, a.io, [[0x0c, canale(0x4001)]]);
  a.scrivi(pacco(0x4001, Buffer.from('spio'))); assert.equal(b.arrivati.length, 0);
  for (const [ip, porta] of [['10.0.0.5', 8090], ['127.0.0.1', 22], ['8.8.8.8', 53], ['169.254.169.254', 80], ['192.0.2.1', 80]]) {
    assert.equal(codice(a.con(0x008, { ip, porta })), 403, ip + ': il permesso'); assert.equal(codice(a.con(0x009, { ip, porta }, [[0x0c, canale(0x4002)]])), 403, ip + ': il canale');
    const id = randomBytes(12); a.scrivi(scriviStun(0x016, id, [[0x12, scriviIndirizzo(ip, porta, id)], [0x13, Buffer.from('x')]]));
  }
  assert.equal(a.arrivati.length + b.arrivati.length, 0);
});

test('senza la parola del sito non si entra', () => {
  const S = scena(), falso = S.cliente('gattino', { segreto: 'un\'altra' }), scaduto = S.cliente('gattino', { ttlS: -10 }), buono = S.cliente();
  const nudo = leggiStun(buono.scrivi(scriviStun(0x003, randomBytes(12), [[0x19, UDP]])));
  assert.equal(codice(nudo), 401); assert.equal(nudo.attr.get(0x14).toString(), REGNO); assert.ok(nudo.attr.get(0x15).length > 10);
  assert.equal(codice(falso.chiedi(0x003, [[0x19, UDP]])), 401); assert.equal(codice(scaduto.chiedi(0x003, [[0x19, UDP]])), 401);
  assert.equal(codice(buono.chiedi(0x003, [[0x19, UDP]], { chi: '9999999999:altro' })), 401, 'il nome e\' dentro la firma');
  assert.deepEqual(S.r.stato(), { prese: 0, canali: 0 });
});

test('un messaggio ritoccato per strada non vale, e un biglietto non serve ad altri', () => {
  const S = scena(), a = S.cliente(), b = S.cliente(); a.prendi();
  const id = randomBytes(12), primo = leggiStun(a.scrivi(scriviStun(0x004, id, []))), n = primo.attr.get(0x15);
  const { username, credential } = credenzialiTurn({ url: 'turn:x', segreto: SEGRETO }, 'gattino', S.t), chiave = createHash('md5').update(`${username}:${REGNO}:${credential}`).digest();
  const buono = scriviStun(0x004, id, [[0x0d, quattro(600)], [0x06, Buffer.from(username)], [0x14, Buffer.from(REGNO)], [0x15, n]], chiave);
  const storto = Buffer.from(buono); storto[27] ^= 1;
  assert.equal(codice(leggiStun(a.scrivi(storto))), 401); assert.equal(codice(leggiStun(b.scrivi(buono))), 438); assert.equal(leggiStun(a.scrivi(buono)).tipo, 0x104);
  const oltre = Buffer.concat([buono, Buffer.from([0, 0x0d, 0, 4, 0, 0, 0, 0])]); oltre.writeUInt16BE(oltre.length - 20, 2);
  assert.equal(leggiStun(a.scrivi(oltre)).attr.get(0x0d).readUInt32BE(0), 600, 'quel che sta dopo la firma non conta');
});

test('una presa scade, si rinnova, e una diretta lunga non cade quando scade il nome', () => {
  const S = scena(), a = S.cliente('gattino', { ttlS: 3600 }), b = S.cliente(); a.prendi(); b.prendi(); a.con(0x008, b.io); b.con(0x008, a.io); a.con(0x009, b.io, [[0x0c, canale(0x4001)]]);
  S.t += 290_000; a.scrivi(pacco(0x4001, Buffer.from('1'))); assert.equal(b.arrivati.splice(0).length, 1);
  S.t += 20_000; a.scrivi(pacco(0x4001, Buffer.from('2'))); assert.equal(b.arrivati.length, 0, 'il permesso dura cinque minuti');
  for (let i = 0; i < 14; i++) { assert.equal(a.chiedi(0x004, [[0x0d, quattro(600)]]).tipo, 0x104, 'giro ' + i); b.chiedi(0x004, [[0x0d, quattro(600)]]); S.t += 500_000; }
  S.t += 700_000; assert.equal(codice(a.chiedi(0x004, [])), 401, 'finita la presa, il nome scaduto non ne apre un\'altra'); S.r.pulisci();
  assert.deepEqual(S.r.stato(), { prese: 0, canali: 0 });
});

test('chi chiude libera il posto; la stessa richiesta due volte da\' la stessa risposta', () => {
  const S = scena({ perCanale: 2 }), a = S.cliente(), id = randomBytes(12);
  const uno = a.chiedi(0x003, [[0x19, UDP]], { id }), due = a.chiedi(0x003, [[0x19, UDP]], { id });
  assert.deepEqual(leggiIndirizzo(uno.attr.get(0x16), id), leggiIndirizzo(due.attr.get(0x16), id)); assert.equal(codice(a.chiedi(0x003, [[0x19, UDP]])), 437);
  const b = S.cliente(), c = S.cliente(), d = S.cliente('altro'); assert.equal(b.prendi().tipo, 0x103); assert.equal(codice(c.chiedi(0x003, [[0x19, UDP]])), 486); assert.equal(d.prendi().tipo, 0x103, 'il tetto e\' per canale');
  assert.equal(a.chiedi(0x004, [[0x0d, quattro(0)]]).attr.get(0x0d).readUInt32BE(0), 0); assert.equal(c.prendi().tipo, 0x103);
  S.r.via(b); S.r.via(b); assert.deepEqual(S.r.stato(), { prese: 2, canali: 2 });
});

test('un canale pieno libera il posto di chi se n\'e\' andato senza salutare, mai di chi sta trasmettendo', () => {
  const S = scena({ perCanale: 3 }), [a, b] = coppia(S), perso = S.cliente(), nuovo = S.cliente();
  const manda = () => { const id = randomBytes(12); b.arrivati.length = 0; a.scrivi(scriviStun(0x016, id, [[0x12, scriviIndirizzo(b.io.ip, b.io.porta, id)], [0x13, Buffer.from('video')]])); return b.arrivati.length; };
  assert.equal(perso.prendi().tipo, 0x103);
  assert.equal(codice(nuovo.chiedi(0x003, [[0x19, UDP]])), 486, 'appena presi sono tutti vivi');
  S.t += 31_000; assert.equal(manda(), 1);
  assert.equal(nuovo.prendi().tipo, 0x103, 'il posto fermo si libera');
  assert.equal(codice(perso.chiedi(0x004, [[0x0d, quattro(600)]])), 437, 'era quello');
  assert.equal(manda(), 1, 'e il video continua');
  assert.equal(codice(S.cliente().chiedi(0x003, [[0x19, UDP]])), 486);
});

test('un canale solo non si prende la banda di tutti', () => {
  const S = scena({ byteCanale: 10_000 }), [a, b] = coppia(S); a.con(0x009, b.io, [[0x0c, canale(0x4001)]]); b.con(0x009, a.io, [[0x0c, canale(0x4001)]]);
  const giro = (n) => { for (let i = 0; i < n; i++) a.scrivi(pacco(0x4001, Buffer.alloc(1000))); return b.arrivati.splice(0).length; };
  assert.equal(giro(20), 10); S.t += 500; assert.equal(giro(20), 5); S.t += 60_000; assert.equal(giro(20), 10);
});

test('nemmeno tutti insieme si prendono la banda del sito', () => {
  const S = scena({ byteCanale: 10_000, byteTutti: 15_000 }), coppie = ['uno', 'due'].map((l) => coppia(S, l));
  for (const [a, b] of coppie) { a.con(0x009, b.io, [[0x0c, canale(0x4001)]]); b.con(0x009, a.io, [[0x0c, canale(0x4001)]]); }
  const passati = coppie.map(([a, b]) => { for (let i = 0; i < 20; i++) a.scrivi(pacco(0x4001, Buffer.alloc(1000))); return b.arrivati.splice(0).length; });
  assert.deepEqual(passati, [10, 5]);
});

test('a chi non e\' entrato si risponde poco: il ponte non rovescia traffico su nessuno', () => {
  const S = scena({ sconosciuti: 5 }), a = S.cliente(), b = S.cliente();
  const quante = (c, tipo) => { let n = 0; for (let i = 0; i < 30; i++) if (c.scrivi(scriviStun(tipo, randomBytes(12), []))) n++; return n; };
  assert.equal(quante(a, 0x001) + quante(a, 0x003), 5); assert.equal(quante(b, 0x003), 5, 'ognuno il suo conto');
  S.t += 1000; assert.equal(a.prendi().tipo, 0x103); for (let i = 0; i < 40; i++) assert.equal(a.chiedi(0x004, []).tipo, 0x104, 'chi e\' dentro non ha questo tetto');
});

test('per chi non e\' entrato nel sito il ponte non c\'e\': nessuna risposta, nemmeno un no', () => {
  const orologio = { t: 1_800_000_000 }, A = creaAmmessi({ segreto: SEGRETO, ora: () => orologio.t * 1000 }), S = scena(undefined, A);
  const [dentro, fuori, altro] = [S.cliente(), S.cliente(), S.cliente('altrocanale')], gatto = segnoCanale(SEGRETO, 'gattino');
  const prova = (c) => { const n = [scriviStun(0x001, randomBytes(12), []), scriviStun(0x003, randomBytes(12), [[0x19, UDP]]), pacco(0x4001, Buffer.from('x')), Buffer.from('GET / HTTP/1.1')]; for (const b of n) S.r.ricevi(c, b); return c.arrivati.splice(0).length; };
  assert.equal(prova(dentro), 0, 'lista vuota: nessuno');
  for (const guasta of [null, [], 'x', 7, { [segnoIp(SEGRETO, dentro.ip)]: null }, { [segnoIp(SEGRETO, dentro.ip)]: { [gatto]: 'sempre' } }, { [dentro.ip]: { [gatto]: 9e9 } }]) { A.metti(guasta); assert.equal(prova(dentro), 0, JSON.stringify(guasta)); assert.equal(A.qualcuno() && A.passa(dentro.ip), false); }
  const vale = (...cc) => A.metti(Object.fromEntries(cc.map((c) => [segnoIp(SEGRETO, c.ip), { [gatto]: orologio.t + 120 }])));
  vale(dentro);
  assert.equal(prova(fuori), 0); assert.equal(prova(dentro), 2); assert.equal(dentro.prendi().tipo, 0x103); assert.ok(A.passa('::ffff:' + dentro.ip));
  vale(dentro, altro);
  assert.equal(codice(altro.chiedi(0x003, [[0x19, UDP]])), 401, 'l\'indirizzo vale solo per il suo canale');
  assert.equal(S.r.stato().prese, 1);
  vale(altro); S.r.pulisci();
  assert.equal(S.r.stato().prese, 0, 'chi viene tolto perde anche il posto che aveva'); assert.equal(prova(dentro), 0);
  vale(dentro); orologio.t += 121;
  assert.equal(prova(dentro), 0, 'il permesso scade da solo'); assert.equal(A.qualcuno(), false);
});

test('robaccia: non risponde e non cade', () => {
  const S = scena(), a = S.cliente(); a.prendi();
  const veri = [scriviStun(0x003, randomBytes(12), [[0x19, UDP]]), pacco(0x4001, Buffer.from('x')), scriviStun(0x016, randomBytes(12), [[0x12, Buffer.alloc(3)], [0x13, Buffer.alloc(9)]])];
  let seme = 7; const caso = (n) => (seme = (seme * 48271) % 2147483647) % n;
  for (let i = 0; i < 4000; i++) { const b = Buffer.from(veri[i % 3]); for (let k = 0; k < 1 + caso(4); k++) b[caso(b.length)] = caso(256); S.r.ricevi(a, b.subarray(0, caso(b.length + 1))); }
  assert.equal(S.r.stato().prese, 1);
});

test('su TCP i messaggi si tagliano dove finiscono, comunque arrivino', () => {
  const uno = scriviStun(0x001, randomBytes(12), [[0x06, Buffer.from('abcde')]]), due = pacco(0x4001, Buffer.from('ciao!')), tutto = Buffer.concat([uno, due, Buffer.alloc(3), uno]);
  for (const passo of [1, 3, 7, 50, 1000]) {
    const arrivati = [], taglia = creaTaglio((b) => arrivati.push(b));
    for (let i = 0; i < tutto.length; i += passo) assert.equal(taglia(tutto.subarray(i, i + passo)), true);
    assert.deepEqual(arrivati, [uno, due, uno], 'a pezzi da ' + passo);
  }
  assert.equal(creaTaglio(() => {})(Buffer.from('GET / HTTP/1.1\r\n')), true, 'una G sembra un canale: si aspetta il resto'); assert.equal(creaTaglio(() => {})(Buffer.from([0xff, 1, 2, 3])), false);
});
