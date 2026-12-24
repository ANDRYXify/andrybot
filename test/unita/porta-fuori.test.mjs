// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PORTA VERSO GLI INDIRIZZI SCRITTI DA ALTRI: mai dentro la nostra rete, in
// nessuna delle forme in cui si puo' scrivere, e nemmeno se il nome cambia
// risposta fra il controllo e la connessione o se il sito rimanda verso l'interno.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import zlib from 'node:zlib';
import { apri, indirizzoLetto } from '../../src/features/porta-fuori.js';
import { ipPubblico } from '../../src/features/diretta-destinazioni.js';

const chieste = [];
const server = http.createServer((q, r) => {
  chieste.push(`${q.method} ${q.headers.host} ${q.url}`);
  if (q.url === '/va') return r.end('ciao');
  if (q.url === '/dentro') return r.writeHead(302, { location: 'http://10.0.0.5/' }).end();
  if (q.url === '/dentro-nome') return r.writeHead(302, { location: `http://interno.prova:${porta}/va` }).end();
  if (q.url === '/giro') return r.writeHead(302, { location: '/giro' }).end();
  if (q.url === '/bomba') return r.writeHead(200, { 'content-encoding': 'gzip' }).end(zlib.gzipSync(Buffer.alloc(5_000_000, 97)));
  if (q.url === '/fermo') return;
  if (q.url === '/no') return r.writeHead(404).end('manca');
  let c = ''; q.on('data', (p) => { c += p; }).on('end', () => r.end(c));
});
const porta = await new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server.address().port)));
test.after(() => { server.closeAllConnections(); server.close(); });

// Il nostro server di prova fa da «fuori»: 127.0.0.1 passa per pubblico, il resto si giudica come sempre.
const pubblico = (ip) => ip === '127.0.0.1' || ipPubblico(ip);
const NOMI = { 'fuori.prova': ['127.0.0.1'], 'interno.prova': ['10.0.0.5'], 'misto.prova': ['127.0.0.1', '10.0.0.5'] };
const risolvi = (nome, o, fine) => (NOMI[nome] ? fine(null, NOMI[nome].map((address) => ({ address, family: net.isIP(address) }))) : fine(Object.assign(new Error('no'), { code: 'ENOTFOUND' })));
const vai = (via, o = {}, nome = 'fuori.prova') => apri(`http://${nome}:${porta}${via}`, { pubblico, risolvi, tempo: 1500, ...o });

test('gli indirizzi interni non passano, comunque siano scritti', async () => {
  for (const u of ['http://127.0.0.1/', 'http://2130706433/', 'http://0x7f.1/', 'http://017700000001/', 'http://10.1.2.3/', 'http://172.20.0.2:8091/', 'http://192.168.1.1/',
    'http://169.254.169.254/latest/', 'http://100.64.0.1/', 'http://0.0.0.0/', 'http://224.0.0.1/', 'http://[::1]/', 'http://[::]/', 'http://[::ffff:127.0.0.1]/', 'http://[::ffff:7f00:1]/',
    'http://[fd00::1]/', 'http://[fe80::1]/', 'http://[ff02::1]/', 'http://[64:ff9b::7f00:1]/', 'http://localhost/', 'http://localhost./', 'http://brain:8091/', 'http://a.internal/',
    'file:///etc/passwd', 'gopher://x.y/', 'ftp://a.b/', 'non un indirizzo', '']) {
    assert.throws(() => indirizzoLetto(u), undefined, u);
    await assert.rejects(apri(u), undefined, u);
  }
  assert.equal(indirizzoLetto('https://socialbot.live/feed').hostname, 'socialbot.live');
  assert.ok(indirizzoLetto('http://1.1.1.1/'));
});

test('il nome si giudica mentre ci si collega: un indirizzo interno fra le risposte basta', async () => {
  chieste.length = 0;
  await assert.rejects(vai('/va', {}, 'interno.prova'), /interno/);
  await assert.rejects(vai('/va', {}, 'misto.prova'), /interno/);
  await assert.rejects(vai('/va', {}, 'manca.prova'), /non risolto/);
  assert.deepEqual(chieste, [], 'e nessuna connessione e\' partita');
  assert.equal((await vai('/va')).testo, 'ciao');
  // il nome che cambia risposta: la prima fuori, la seconda dentro. Si chiede una volta sola.
  let n = 0;
  const ballerino = (nome, o, fine) => fine(null, [{ address: n++ ? '10.0.0.5' : '127.0.0.1', family: 4 }]);
  assert.equal((await vai('/va', { risolvi: ballerino })).testo, 'ciao');
  assert.equal(n, 1);
});

test('i rimandi si giudicano da capo e hanno un tetto', async () => {
  await assert.rejects(vai('/dentro'), /interno/);
  await assert.rejects(vai('/dentro-nome'), /interno/);
  await assert.rejects(vai('/giro'), /reindirizzamento/);
  await assert.rejects(vai('/giro', { rimandi: 0 }), /reindirizzamento/);
});

test('peso e tempo hanno un tetto, anche se il sito manda un archivio che si gonfia', async () => {
  assert.equal((await vai('/bomba', { max: 1000 })).testo.length, 1000);
  await assert.rejects(vai('/bomba', { max: 1000, tronca: false }), /troppo grande/);
  await assert.rejects(vai('/fermo', { tempo: 200 }), /troppo lento/);
});

test('manda e legge come serve ai webhook: corpo, nome del sito, stato', async () => {
  chieste.length = 0;
  const r = await vai('/eco', { metodo: 'POST', corpo: JSON.stringify({ è: 1 }) });
  assert.deepEqual([r.stato, JSON.parse(r.testo)], [200, { è: 1 }]);
  assert.deepEqual(chieste, [`POST fuori.prova:${porta} /eco`]);
  const k = await vai('/no');
  assert.deepEqual([k.stato, k.testo], [404, 'manca']);
});
