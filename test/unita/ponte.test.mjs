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
import { parolaPonte, ponteDaUsare } from '../../src/features/ponte.js';
import { credenzialiTurn } from '../../src/features/studio-dispositivi.js';
import { creaRipetitore, leggiStun, scriviStun } from '../../src/ponte/ripetitore.js';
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

  const { segreto, regno } = JSON.parse(readFileSync(join(dove, 'ponte'), 'utf8')), ponte = creaRipetitore({ segreto, regno, ora: () => ora });
  const arrivati = [], c = { chiave: 'u1', ip: '203.0.113.7', porta: 40000, manda: (b) => arrivati.push(Buffer.from(b)) };
  const chiedi = (firma) => {
    const giro = (biglietto) => { ponte.ricevi(c, Buffer.from(scriviStun(0x003, randomBytes(12), [[0x19, Buffer.from([17, 0, 0, 0])], ...(biglietto ? [[0x06, Buffer.from(username)], [0x14, Buffer.from(regno)], [0x15, biglietto]] : [])], biglietto ? firma : undefined))); return leggiStun(arrivati.shift()); };
    return giro(giro().attr.get(0x15));
  };
  const chiave = (parola) => createHash('md5').update(`${username}:${regno}:${parola}`).digest();
  assert.ok(chiedi(chiave('sbagliata')).attr.has(0x09), 'con un permesso inventato non si entra');
  assert.ok(chiedi(chiave(credential)).attr.has(0x16), 'con quello del bot si\'');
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
  assert.equal(normalizza({}).scelte.ponte, true);
  assert.equal(normalizza({ scelte: { ponte: false } }).scelte.ponte, false);
  assert.equal(normalizza({ scelte: { ponte: 'no' } }).scelte.ponte, true);
});
