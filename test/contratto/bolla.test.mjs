// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La bolla di sicurezza (docs/BOLLA.md): quello che ci entra, a bolla chiusa,
// sul disco e in memoria non si apre; il bot non lo perde e non lo sovrascrive.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('bolla-');
test.after(() => casa.pulisci());
const { bolle, contiDonazioni, contiSatispay, direttaDest, tokens, db } = await import('../../src/db.js');
const { attese } = await import('../../src/features/notifiche.js');
const { statoDi } = await import('../../src/features/donazioni-stripe.js');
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

test('la campanella la dice piano, e forte solo se ferma le donazioni', () => {
  const nel = (o) => attese('anna', o).map((a) => [a.tipo, !!a.calma]);
  assert.deepEqual(nel({ proponiBolla: true }), [['bolla-nuova', true]]);
  assert.deepEqual(nel(), [], 'detto «non mi interessa», non torna');
  bolle.crea('anna', { parola: 'una parola lunga' });
  assert.deepEqual(nel({ proponiBolla: true }), [], 'aperta non c\'è niente da dire');
  bolle.chiudi('anna');
  assert.deepEqual(nel(), [['bolla', true]], 'i pagamenti sono fuori: le donazioni vanno');
  bolle.apri('anna', { tipo: 'parola', segreto: 'una parola lunga' });
  bolle.extra('anna', true);
  bolle.chiudi('anna');
  assert.deepEqual(nel(), [['bolla-donazioni', false]]);
  assert.deepEqual(nel({ proprietario: false }), [], 'un moderatore non la può aprire');
  assert.equal(statoDi(contiDonazioni.get('anna')), 'chiusa', 'non «mai collegato»: rifarebbe la chiave per niente');
});

test('a bolla chiusa la destinazione si riconosce prima di partire', () => {
  assert.equal(direttaDest.elenco('anna').find((d) => d.id === 'd1').chiusa, true);
  bolle.apri('anna', { tipo: 'parola', segreto: 'una parola lunga' });
  assert.equal(direttaDest.elenco('anna').find((d) => d.id === 'd1').chiusa, undefined);
});

test('nessun riquadro all\'ingresso, e una diretta non perde un pezzo in silenzio', () => {
  const leggi = (f) => readFileSync(new URL('../../src/web/' + f, import.meta.url), 'utf8');
  const app = leggi('public/app.js'), srv = leggi('server.js');
  assert.doesNotMatch(app, /invitoBolla|stato\??\.bolla/);
  const avvio = srv.slice(srv.indexOf('async function destinazioniPer('), srv.indexOf("app.post('/api/diretta/riserva'"));
  assert.match(avvio, /if \(d\?\.chiusa\) chiuse\.push\(d\.nome\);\n\s*if \(!d\?\.chiave\) continue;/);
  assert.match(avvio, /if \(chiuse\.length && !destinazioni\.length\) throw new BollaChiusa\(\);/);
  assert.match(avvio, /await destinazioniPer\(login, scelte, f\);\n\s*if \(con\.errore\) return/);
  const live = app.slice(app.indexOf('async function avviaLive('));
  assert.match(live.slice(0, live.indexOf('studioDirettePerFormato()')), /bollaApriDaSola\([\s\S]*await studioPartoSenzaBolla\(riprendo\);\n\s*\} finally \{ STUDIO\.avvio = false; \}\n\s*if \(!vai\) return;/, 'prova ad aprirsi da sola, poi chiede, e tutto prima di scegliere dove andare');
});

// Le rotte vere, con un app che tiene solo i gestori.
const { montaBolla } = await import('../../src/web/rotte-bolla.js');
function rotte({ live = false } = {}) {
  const tutte = new Map(), casa = { settings: {} };
  const app = Object.fromEntries(['get', 'post', 'delete'].map((m) => [m, (via, ...f) => tutte.set(m + ' ' + via, f.at(-1))]));
  montaBolla(app, { wrap: (f) => f, requireOwner: () => {}, currentUser: () => ({ login: 'dina' }), identitaDi: () => 'dina', passkeys: { byLogin: () => [] }, inOnda: () => live,
    streamers: { get: () => casa, setSettings: (_l, s) => { casa.settings = s; } } });
  return async (via, body = {}) => {
    let stato = 200, dati = null;
    await tutte.get(via)({ body }, { set() {}, status(n) { stato = n; return this; }, json(d) { dati = d; } });
    return { stato, dati };
  };
}
const dispositivo = (n) => ({ id: 'dispositivo-prova-' + n, segreto: crypto.randomBytes(32).toString('base64url'), nome: 'Chrome su Windows' });

test('il dispositivo la apre da solo: la sua serratura, e solo la sua', async () => {
  const via = rotte(), mio = dispositivo(1);
  bolle.crea('dina', { parola: 'una parola lunga' });
  bolle.chiudi('dina');
  assert.equal((await via('post /api/bolla/dispositivo', { dispositivo: mio })).stato, 423, 'a bolla chiusa non se ne aggiungono');
  bolle.apri('dina', { tipo: 'parola', segreto: 'una parola lunga' });
  const messo = await via('post /api/bolla/dispositivo', { dispositivo: mio });
  assert.deepEqual(messo.dati.dispositivi.map((d) => [d.id, d.nome]), [[mio.id, mio.nome]]);
  assert.ok(!JSON.stringify(messo.dati).includes(mio.segreto), 'il segreto non torna indietro');
  assert.ok(!db.prepare('SELECT serrature FROM bolle WHERE login=?').get('dina').serrature.includes(mio.segreto));
  await via('post /api/bolla/chiudi');
  assert.equal((await via('post /api/bolla/apri', { dispositivo: { ...mio, segreto: dispositivo(1).segreto } })).dati.codice, 'sbagliato');
  assert.equal((await via('post /api/bolla/apri', { dispositivo: mio })).dati.aperta, true);
  await via('delete /api/bolla/dispositivo', { id: mio.id });
  await via('post /api/bolla/chiudi');
  for (let i = 0; i < 8; i++) assert.equal((await via('post /api/bolla/apri', { dispositivo: mio })).stato, 409, 'un dispositivo tolto non apre');
  assert.equal((await via('post /api/bolla/apri', { parola: 'una parola lunga' })).dati.aperta, true, 'e i suoi tentativi non chiudono fuori la persona');
});

test('i dispositivi sono al massimo dieci: esce il più vecchio', async () => {
  const via = rotte();
  let ultimo;
  for (let i = 1; i <= 12; i++) ultimo = await via('post /api/bolla/dispositivo', { dispositivo: dispositivo(100 + i) });
  assert.equal(ultimo.dati.dispositivi.length, 10);
  assert.ok(ultimo.dati.dispositivi.some((d) => d.id.endsWith('112')) && !ultimo.dati.dispositivi.some((d) => d.id.endsWith('101')));
  assert.equal(bolle.di('dina').serrature.filter((s) => s.t !== 'dispositivo').length, 2, 'parola e riserva restano');
});

test('chiusa apposta in piena live, resta chiusa fino alla fine; a fine live si richiude se lo chiedi', async () => {
  const fuori = rotte(), live = rotte({ live: true });
  assert.equal((await fuori('post /api/bolla/chiudi')).dati.apposta, false, 'fuori dalla live non conta: la prossima la apre');
  bolle.apri('dina', { tipo: 'parola', segreto: 'una parola lunga' });
  assert.equal((await live('post /api/bolla/chiudi')).dati.apposta, true);
  bolle.fineLive('dina', false);
  assert.equal((await live('get /api/bolla')).dati.apposta, false, 'vale solo per quella live');
  bolle.apri('dina', { tipo: 'parola', segreto: 'una parola lunga' });
  bolle.fineLive('dina', false);
  assert.equal(bolle.aperta('dina'), true, 'di serie resta aperta');
  assert.equal((await live('post /api/bolla/fine', { si: true })).dati.fine, true);
  bolle.fineLive('dina', true);
  assert.equal(bolle.aperta('dina'), false);
});
