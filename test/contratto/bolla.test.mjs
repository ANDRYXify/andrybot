// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La bolla di sicurezza (docs/BOLLA.md): quello che ci entra, a bolla chiusa,
// sul disco e in memoria non si apre; il bot non lo perde e non lo sovrascrive.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('bolla-');
test.after(() => casa.pulisci());
const { bolle, contiDonazioni, contiSatispay, direttaDest, tokens, db } = await import('../../src/db.js');
const { cifra, decifra } = await import('../../src/segreti.js');
const { eSigillato } = await import('../../src/bolla.js');

const grezza = (tabella, login) => db.prepare(`SELECT chiave FROM ${tabella} WHERE login=?`).get(login).chiave;
const busta = (tabella, login, riga = login) => decifra(grezza(tabella, login), { tabella, colonna: 'chiave', riga });

test('dentro la bolla: la chiave della diretta; fuori: le chiavi dei pagamenti finché non si sceglie', () => {
  direttaDest.salva('anna', { id: 'd1', nome: 'YouTube', server: 'rtmp://x', chiave: 'chiave-diretta' });
  contiDonazioni.set('anna', { chiave: 'rk_live_123', pronto: true });
  const riserva = bolle.crea('anna', { parola: 'una parola lunga' });
  assert.match(riserva, /^[A-Z0-9]{4}(-[A-Z0-9]{4}){4}$/);
  assert.ok(eSigillato(busta('diretta_dest', 'anna', 'anna/d1')), 'la chiave della diretta è sigillata');
  assert.ok(!eSigillato(busta('conti_donazioni', 'anna')), 'i pagamenti restano solo nella busta');
  bolle.extra('anna', true);
  assert.ok(eSigillato(busta('conti_donazioni', 'anna')), 'scelto l’extra, entrano anche loro');
  assert.equal(contiDonazioni.get('anna').chiave, 'rk_live_123', 'aperta si legge');
});

test('a bolla chiusa i dati non si leggono e il bot non li sovrascrive', () => {
  bolle.chiudi('anna');
  const prima = grezza('conti_donazioni', 'anna');
  const c = contiDonazioni.get('anna');
  assert.equal(c.chiave, '');
  assert.equal(c.chiusa, true);
  assert.equal(c.pronto, 0, 'chiusa conta come non pronta: nessuno la usa a vuoto');
  contiDonazioni.set('anna', { nota: 'controllo di routine' });
  assert.equal(grezza('conti_donazioni', 'anna'), prima, 'la busta resta intatta');
  assert.equal(db.prepare('SELECT pronto FROM conti_donazioni WHERE login=?').get('anna').pronto, 1, 'e non si perde lo stato vero');
  assert.throws(() => contiDonazioni.set('anna', { chiave: 'rk_nuova' }), { codice: 'bolla-chiusa' }, 'una chiave nuova non finisce fuori dalla bolla di nascosto');
  direttaDest.salva('anna', { id: 'd1', nome: 'Rinominata', server: 'rtmp://x' });
  assert.equal(direttaDest.conChiave('anna', 'd1').chiave, '');
});

test('si apre solo col segreto giusto, con ognuna delle serrature', () => {
  assert.equal(bolle.apri('anna', { tipo: 'parola', segreto: 'parola sbagliata' }), false);
  assert.equal(bolle.aperta('anna'), false);
  assert.equal(bolle.apri('anna', { tipo: 'parola', segreto: 'una parola lunga' }), true);
  assert.equal(contiDonazioni.get('anna').chiave, 'rk_live_123');
  assert.equal(direttaDest.conChiave('anna', 'd1').chiave, 'chiave-diretta', 'rinominarla a bolla chiusa non ha perso la chiave');
  const prf = crypto.randomBytes(32).toString('base64url');
  bolle.serrature('anna', { aggiungi: { tipo: 'passkey', segreto: prf, id: 'cred-1' } });
  const codice = bolle.nuovaRiserva('anna');
  bolle.chiudi('anna');
  assert.equal(bolle.apri('anna', { tipo: 'passkey', segreto: prf, id: 'cred-2' }), false, 'la passkey vale per la sua serratura');
  assert.equal(bolle.apri('anna', { tipo: 'passkey', segreto: crypto.randomBytes(32).toString('base64url'), id: 'cred-1' }), false);
  assert.equal(bolle.apri('anna', { tipo: 'passkey', segreto: prf, id: 'cred-1' }), true);
  bolle.chiudi('anna');
  assert.equal(bolle.apri('anna', { tipo: 'riserva', segreto: codice.toLowerCase().replace(/-/g, ' ') }), true, 'il codice si scrive come viene');
});

test('un valore sigillato spostato su un\'altra riga non si apre, anche con la busta rifatta per quella riga', () => {
  direttaDest.salva('anna', { id: 'd2', nome: 'Twitch', server: 'rtmp://y', chiave: 'altra' });
  const interno = busta('diretta_dest', 'anna', 'anna/d1');
  const dove2 = { tabella: 'diretta_dest', colonna: 'chiave', riga: 'anna/d2' };
  db.prepare('UPDATE diretta_dest SET chiave=? WHERE login=? AND id=?').run(cifra(interno, dove2), 'anna', 'd2');
  assert.throws(() => direttaDest.conChiave('anna', 'd2'), /fuori posto/);
  direttaDest.togli('anna', 'd2');
});

test('i token per la chat non entrano mai nella bolla', () => {
  tokens.save('streamer', 'anna', { accessToken: 'a', refreshToken: 'r', scopes: [], expiresAt: 0 });
  bolle.chiudi('anna');
  assert.equal(tokens.get('streamer', 'anna').accessToken, 'a', 'Lia e il bot lavorano anche a bolla chiusa');
});

test('togliendola i dati tornano solo nella busta', () => {
  assert.throws(() => bolle.togli('anna'), { codice: 'bolla-chiusa' }, 'chiusa non si può togliere: si perderebbero i dati');
  bolle.apri('anna', { tipo: 'parola', segreto: 'una parola lunga' });
  bolle.togli('anna');
  assert.equal(bolle.di('anna'), null);
  assert.ok(!eSigillato(busta('conti_donazioni', 'anna')));
  assert.equal(contiDonazioni.get('anna').chiave, 'rk_live_123');
});
