// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/web/public/js/tunnel.js';

const cassetto = () => { const m = new Map(); return { m, leggi: async (k) => m.get(k) || null, metti: async (k, v) => { m.set(k, v); return true; }, togli: async (k) => m.delete(k) }; };
const coppia = async ({ segreto = T.segretoNuovo(), via = 'qr', passkey = '', ora } = {}) => {
  const telefono = T.tunnelTelefono({ deposito: cassetto(), canale: 'Dora', id: 'abc' }), regia = T.tunnelRegia({ deposito: cassetto(), canale: 'dora', ...(ora ? { ora } : {}) });
  await telefono.impara({ segreto, via, passkey });
  return { telefono, regia, segreto };
};
const offri = async (t, sdp = 'offerta', s = 's1') => ({ s, sdp, t: await t.segna({ s, sdp }) });

test('il QR li fa riconoscere, e il segreto si usa una volta', async () => {
  const { telefono, regia, segreto } = await coppia();
  await regia.aspetta(segreto);
  const o = await offri(telefono), g = await regia.guarda('abc', o);
  assert.equal(g.esito, 'si');
  const t = await regia.segna('abc', g.chiave, { s: 's1', offerta: 'offerta', sdp: 'risposta' });
  assert.equal(await telefono.guarda({ s: 's1', offerta: 'offerta', sdp: 'risposta', t }), 'si');
  assert.equal(await telefono.guarda({ s: 's1', offerta: 'offerta', sdp: 'altra', t }), 'no');
  assert.equal(await telefono.guarda({ s: 's1', offerta: 'vecchia', sdp: 'risposta', t }), 'no', 'la risposta vale per la sua offerta');
  assert.equal(await telefono.guarda({ s: 's2', offerta: 'offerta', sdp: 'risposta', t }), 'no');
  const altro = T.tunnelTelefono({ deposito: cassetto(), canale: 'dora', id: 'xyz' });
  await altro.impara({ segreto, via: 'qr' });
  assert.equal((await regia.guarda('xyz', await offri(altro))).esito, 'ignoto', 'lo stesso QR non ne fa entrare due');
});

test('chi e\' stato confermato non puo\' tornare indietro: senza firma, o con una sbagliata, non passa', async () => {
  const { telefono, regia, segreto } = await coppia();
  await regia.aspetta(segreto);
  const o = await offri(telefono);
  await regia.guarda('abc', o);
  assert.equal((await regia.guarda('abc', { s: 's1', sdp: 'offerta' })).esito, 'no');
  assert.equal((await regia.guarda('abc', { ...o, sdp: 'cambiata' })).esito, 'no');
  assert.equal((await regia.guarda('abc', { ...o, t: { ...o.t, f: '!!' } })).esito, 'no');
  assert.equal(await telefono.guarda({ s: 's1', offerta: 'offerta', sdp: 'risposta' }), 'no');
  assert.equal((await regia.guarda('abc', o)).esito, 'si');
  await regia.scorda('abc');
  assert.equal((await regia.guarda('abc', { s: 's1', sdp: 'offerta' })).esito, 'senza');
});

test('una firma presa da una parte non vale da un\'altra: verso, canale, dispositivo', async () => {
  const { telefono, regia, segreto } = await coppia();
  const o = await offri(telefono);
  assert.equal(await telefono.guarda({ s: 's1', offerta: '', sdp: 'offerta', t: o.t }), 'no');
  for (const [canale, id] of [['marta', 'abc'], ['dora', 'altro']]) {
    const r = T.tunnelRegia({ deposito: cassetto(), canale });
    await r.aspetta(segreto);
    assert.equal((await r.guarda(id, o)).esito, 'ignoto');
  }
  await regia.aspetta(segreto, 'altro');
  assert.equal((await regia.guarda('abc', o)).esito, 'ignoto', 'il QR di conferma e\' per un telefono solo');
});

test('un QR vecchio non vale piu\'', async () => {
  let t = 0;
  const { telefono, regia, segreto } = await coppia({ ora: () => t });
  await regia.aspetta(segreto);
  t = T.SEGRETO_MS;
  assert.equal((await regia.guarda('abc', await offri(telefono))).esito, 'ignoto');
});

test('la passkey: confermata una volta sul computer, i prossimi telefoni entrano da soli', async () => {
  const segreto = new Uint8Array(32).fill(9);
  const { telefono, regia } = await coppia({ segreto, via: 'passkey', passkey: 'cred' });
  const prima = await regia.guarda('abc', await offri(telefono));
  assert.deepEqual([prima.esito, prima.passkey], ['ignoto', 'cred']);
  await regia.impara('cred', segreto);
  assert.equal((await regia.guarda('abc', await offri(telefono))).via, 'passkey');
  const due = T.tunnelTelefono({ deposito: cassetto(), canale: 'dora', id: 'due' });
  await due.impara({ segreto, via: 'passkey', passkey: 'cred' });
  assert.equal((await regia.guarda('due', await offri(due))).esito, 'si');
});

test('le chiavi non si possono leggere, nemmeno da chi entra nella pagina', async () => {
  const d = cassetto(), v = await T.ricorda(d, { canale: 'dora', id: 'abc', segreto: T.segretoNuovo(), via: 'qr' });
  await assert.rejects(crypto.subtle.exportKey('raw', v.chiave));
  await assert.rejects(crypto.subtle.exportKey('raw', await T.madreDa(T.segretoNuovo())));
  assert.ok(T.segretoBuono(T.segretoNuovo()) && !T.segretoBuono('corto') && !T.segretoBuono(null));
});
