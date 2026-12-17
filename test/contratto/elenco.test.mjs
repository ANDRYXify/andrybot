// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'elenco di chi segui (docs/ELENCO.md): senza accesso nessun nome, con
// l'accesso solo chi segui e ha il servizio acceso, il token ritirato sempre.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as elenco from '../../src/features/elenco.js';
import { montaElenco } from '../../src/web/rotte-elenco.js';

test('legge tutte le pagine dei seguiti e si ferma al cursore vuoto', async () => {
  const pagine = [
    { data: [{ broadcaster_login: 'Anna', broadcaster_name: 'Anna' }], pagination: { cursor: 'c1' } },
    { data: [{ broadcaster_login: 'bruno', broadcaster_name: 'Bruno' }], pagination: {} },
  ];
  const chieste = [];
  const s = await elenco.leggiSeguiti('42', async (q) => { chieste.push(q); return pagine[chieste.length - 1]; });
  assert.deepEqual(s, [{ login: 'anna', nome: 'Anna' }, { login: 'bruno', nome: 'Bruno' }]);
  assert.equal(chieste[1].after, 'c1');
  assert.equal(chieste[0].user_id, '42');
});

test('incrocio: solo chi esiste, ha il servizio acceso e non si e\' tolto; senza doppioni, in ordine', () => {
  const seguiti = [{ login: 'zeta', nome: 'Zeta' }, { login: 'anna', nome: 'Anna' }, { login: 'anna', nome: 'Anna' },
    { login: 'spento', nome: 'Spento' }, { login: 'tolto', nome: 'Tolto' }, { login: 'fuori', nome: 'Fuori' }];
  const settings = { tolto: elenco.conVisibile({}, 'pew', false) };
  const v = elenco.incrocia(seguiti, 'pew', {
    esiste: (l) => l !== 'fuori', settingsDi: (l) => settings[l], attivo: (s, l) => s === 'pew' && l !== 'spento',
  });
  assert.deepEqual(v.map((x) => x.login), ['anna', 'zeta']);
});

test('l\'interruttore: acceso di partenza, si spegne e si riaccende per servizio', () => {
  assert.equal(elenco.visibile({}, 'pew'), true);
  const via = elenco.conVisibile({ altro: 1 }, 'pew', false);
  assert.equal(elenco.visibile(via, 'pew'), false);
  assert.equal(elenco.visibile(via, 'telegram'), true);
  assert.equal(via.altro, 1);
  assert.equal(elenco.visibile(elenco.conVisibile(via, 'pew', true), 'pew'), true);
});

test('le liste scadono da sole', () => {
  let t = 0;
  const l = elenco.creaListe({ ora: () => t });
  const k = l.metti({ login: 'x', seguiti: [] });
  assert.ok(l.chi(k));
  t = elenco.DURATA_MS;
  assert.equal(l.chi(k), null);
});

function finta({ seguiti = [{ broadcaster_login: 'anna', broadcaster_name: 'Anna' }, { broadcaster_login: 'bruno', broadcaster_name: 'Bruno' }], permessi = [elenco.PERMESSO], scambio } = {}) {
  const rotte = {};
  const app = { get: (p, ...h) => { rotte['GET ' + p] = h.at(-1); }, post: (p, ...h) => { rotte['POST ' + p] = h.at(-1); } };
  const ritirati = [];
  const settings = { anna: {}, bruno: {} };
  const giro = montaElenco(app, {
    config: { baseUrl: 'https://socialbot.live', pewHost: 'pew.socialbot.live', telegramHost: 'telegram.socialbot.live', twitchClientId: 'id' },
    auth: {
      authUrl: (sc, st) => `https://id.twitch.tv/authorize?scope=${sc.join(' ')}&state=${st}`,
      exchangeCode: scambio || (async () => ({ accessToken: 'tok' })),
      validate: async () => ({ userId: '7', login: 'io', scopes: permessi }),
    },
    helix: { _request: async () => ({ data: seguiti, pagination: {} }) },
    ritira: async (p, t) => { ritirati.push(t); },
    streamers: { get: (l) => (settings[l] ? { settings: settings[l] } : null), setSettings: (l, s) => { settings[l] = s; } },
    eLoginNostro: () => true, attivo: (s, l) => l !== 'bruno', extRateOk: () => true,
    requireOwner: null, currentUser: () => ({ login: 'anna' }), notFound: (res) => res.status(404).send('404'), log: { warn() {} },
  });
  const chiama = async (metodo, via, { host = 'socialbot.live', params = {}, query = {}, session = {}, headers = {}, body } = {}) => {
    const r = { stato: 200, via: '', html: '', json: null };
    const res = {
      status(n) { r.stato = n; return this; }, set() { return this; }, type() { return this; },
      send(h) { r.html = h; }, json(o) { r.json = o; }, redirect(u) { r.via = u; },
    };
    const req = { hostname: host, params, query, session, body, ip: '1.2.3.4', get: (h) => headers[h.toLowerCase()] };
    await rotte[`${metodo} ${via}`](req, res);
    return r;
  };
  return { giro, chiama, ritirati, settings };
}

test('senza accesso la pagina spiega il servizio e non nomina nessuno', async () => {
  const f = finta();
  const r = await f.chiama('GET', '/elenco/:servizio', { host: 'pew.socialbot.live', params: { servizio: 'pew' } });
  assert.equal(r.stato, 200);
  assert.match(r.html, /Pewpewify/);
  assert.match(r.html, /\/elenco\/pew\/accedi/);
  assert.doesNotMatch(r.html, /Anna|Bruno/);
});

test('su un sottodominio vale solo il suo servizio', async () => {
  const f = finta();
  const r = await f.chiama('GET', '/elenco/:servizio', { host: 'pew.socialbot.live', params: { servizio: 'telegram' } });
  assert.equal(r.stato, 404);
});

test('il giro completo dal sottodominio: ponte, elenco incrociato, token ritirato', async () => {
  const f = finta();
  const sub = {};
  const a = await f.chiama('GET', '/elenco/:servizio/accedi', { host: 'pew.socialbot.live', params: { servizio: 'pew' }, session: sub });
  const segno = new URL(a.via).searchParams.get('segno');
  assert.ok(sub.elencoSegno?.segno === segno);
  const sito = {};
  const b = await f.chiama('GET', '/elenco/:servizio/accedi', { params: { servizio: 'pew' }, query: { segno }, session: sito });
  assert.match(b.via, /scope=user:read:follows/);
  const state = new URL(b.via).searchParams.get('state');
  let via = '';
  const res = { redirect(u) { via = u; } };
  assert.equal(await f.giro.ritorno({ session: sito, query: { state, code: 'c' } }, res), true);
  assert.deepEqual(f.ritirati, ['tok']);
  const biglietto = new URL(via).searchParams.get('b');
  assert.match(via, /^https:\/\/pew\.socialbot\.live\/elenco\/pew\/entra/);
  await f.chiama('GET', '/elenco/:servizio/entra', { host: 'pew.socialbot.live', params: { servizio: 'pew' }, query: { b: biglietto }, session: sub });
  assert.ok(sub.elenco);
  const p = await f.chiama('GET', '/elenco/:servizio', { host: 'pew.socialbot.live', params: { servizio: 'pew' }, session: sub });
  assert.match(p.html, /Anna/);
  assert.match(p.html, /https:\/\/pew\.socialbot\.live\/anna/);
  assert.doesNotMatch(p.html, /Bruno/);
  f.settings.anna = elenco.conVisibile({}, 'pew', false);
  const q = await f.chiama('GET', '/elenco/:servizio', { host: 'pew.socialbot.live', params: { servizio: 'pew' }, session: sub });
  assert.doesNotMatch(q.html, /Anna/);
});

test('senza il permesso dei seguiti niente lista; il token si ritira anche se qualcosa va storto', async () => {
  const f = finta({ permessi: [] });
  const s = {};
  const b = await f.chiama('GET', '/elenco/:servizio/accedi', { params: { servizio: 'pew' }, session: s });
  const state = new URL(b.via).searchParams.get('state');
  await f.giro.ritorno({ session: s, query: { state, code: 'c' } }, { redirect() {} });
  assert.equal(s.elenco, undefined);
  assert.deepEqual(f.ritirati, ['tok']);
});

test('il biglietto senza il segno di chi e\' partito non vale', async () => {
  const f = finta();
  const s = {};
  const b = await f.chiama('GET', '/elenco/:servizio/accedi', { params: { servizio: 'pew' }, query: { segno: 'a'.repeat(32) }, session: s });
  const state = new URL(b.via).searchParams.get('state');
  let via = '';
  await f.giro.ritorno({ session: s, query: { state, code: 'c' } }, { redirect(u) { via = u; } });
  const altro = { elencoSegno: { segno: 'b'.repeat(32), servizio: 'pew', ts: Date.now() } };
  await f.chiama('GET', '/elenco/:servizio/entra', { host: 'pew.socialbot.live', params: { servizio: 'pew' }, query: { b: new URL(via).searchParams.get('b') }, session: altro });
  assert.equal(altro.elenco, undefined);
});

test('da un altro sito non si esce', async () => {
  const f = finta();
  const s = { elenco: 'k' };
  await f.chiama('GET', '/elenco/:servizio/esci', { params: { servizio: 'pew' }, session: s, headers: { 'sec-fetch-site': 'cross-site' } });
  assert.equal(s.elenco, 'k');
  await f.chiama('GET', '/elenco/:servizio/esci', { params: { servizio: 'pew' }, session: s, headers: { 'sec-fetch-site': 'same-origin' } });
  assert.equal(s.elenco, undefined);
});

test('il pannello spegne e riaccende un elenco', async () => {
  const f = finta();
  await f.chiama('POST', '/api/elenchi', { body: { servizio: 'pew', visibile: false } });
  assert.equal(elenco.visibile(f.settings.anna, 'pew'), false);
  const r = await f.chiama('GET', '/api/elenchi');
  assert.equal(r.json.voci.find((v) => v.servizio === 'pew').visibile, false);
  const no = await f.chiama('POST', '/api/elenchi', { body: { servizio: 'boh', visibile: true } });
  assert.equal(no.stato, 400);
});
