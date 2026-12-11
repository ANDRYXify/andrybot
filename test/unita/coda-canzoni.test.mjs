// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// !CODA E !ANNULLA (songrequest.js). Spotify non toglie un brano dalla coda:
// la richiesta annullata si segna, le monete tornano subito, e la sentinella
// la salta quando suona — a meno che qualcun altro l'abbia chiesta di nuovo.
// Si toglie solo la propria.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-coda-');
const { streamers, spotifyTokens, points } = await import('../../src/db.js');
const spotify = await import('../../src/features/spotify.js');
const S = await import('../../src/features/songrequest.js');
const veroFetch = globalThis.fetch;
test.after(() => { globalThis.fetch = veroFetch; casa.pulisci(); });

const CH = 'canalecoda';
streamers.upsertApproved(CH, CH, '1');
streamers.setSettings(CH, { musica: { modo: 'monete', costo: 30, disambigua: false } });
spotify.salvaConfig(CH, 'app-prova', 'segreto');
spotifyTokens.set(CH, { access: 'tok', refresh: 'rin', scadenza: Date.now() + 3_600_000 });

const brano = (q) => ({ uri: 'spotify:track:' + q.toLowerCase().replace(/\W+/g, ''), name: q, artists: [{ name: 'Queen' }] });
const catalogo = new Map();
let coda = [];
let suona = null;
let salti = 0;
globalThis.fetch = async (url, opz = {}) => {
  const u = String(url);
  if (u.startsWith('https://api.spotify.com/v1/search')) { const b = brano(new URL(u).searchParams.get('q')); catalogo.set(b.uri, b); return new Response(JSON.stringify({ tracks: { items: [{ ...b, popularity: 90 }] } }), { status: 200 }); }
  if (u.startsWith('https://api.spotify.com/v1/me/player/queue') && (opz.method || 'GET') === 'POST') { coda.push(catalogo.get(new URL(u).searchParams.get('uri'))); return new Response(null, { status: 204 }); }
  if (u.startsWith('https://api.spotify.com/v1/me/player/queue')) return new Response(JSON.stringify({ currently_playing: suona, queue: coda }), { status: 200 });
  if (u.startsWith('https://api.spotify.com/v1/me/player/currently-playing')) return suona ? new Response(JSON.stringify({ is_playing: true, item: { ...suona, id: suona.uri.split(':').pop(), album: { images: [] }, duration_ms: 1000 }, progress_ms: 1 }), { status: 200 }) : new Response(null, { status: 204 });
  if (u.startsWith('https://api.spotify.com/v1/me/player/next')) { salti++; return new Response(null, { status: 204 }); }
  return new Response('{}', { status: 404 });
};
const msg = (user, text) => ({ channel: CH, user, display: user[0].toUpperCase() + user.slice(1), text, tags: {}, isMod: false, isSub: false, isBroadcaster: false });
const dice = async (user, text) => { const d = []; await S.trySongRequest(msg(user, text), (t) => d.push(t)); return d.join(' | '); };

test('!coda dice i prossimi brani e chi li ha chiesti', async () => {
  const { regala } = await import('../../src/features/economia.js');
  for (const u of ['mario', 'anna', 'luca']) regala(CH, u, 200, 'prova');
  assert.match(await dice('mario', '!sr Bohemian'), /In coda/);
  assert.match(await dice('anna', '!sr Flowers'), /In coda/);
  const c = await dice('luca', '!coda');
  assert.match(c, /1\. Bohemian — Queen \(Mario\) · 2\. Flowers — Queen \(Anna\)/);
});

test('!annulla toglie solo la propria, rende le monete, e la sentinella la salta quando suona', async () => {
  const prima = points.get(CH, 'mario');
  assert.match(await dice('luca', '!annulla'), /non hai canzoni in coda/, 'chi non ha chiesto niente non toglie niente');
  const a = await dice('mario', '!annulla');
  assert.match(a, /tolta: Bohemian/);
  assert.match(a, /Ti ho reso 30 monete/);
  assert.equal(points.get(CH, 'mario'), prima + 30);
  assert.doesNotMatch(await dice('luca', '!coda'), /Bohemian/, 'in !coda non si mostra piu\'');
  assert.match(await dice('luca', '!coda'), /Flowers/, 'quella di Anna si');
  // arriva il suo turno: la sentinella salta
  coda = coda.filter((t) => !t.uri.endsWith('bohemian'));
  suona = brano('Bohemian');
  assert.equal(await S.guardaAnnullate(CH), 'saltata');
  assert.equal(salti, 1);
  assert.equal(await S.guardaAnnullate(CH), 'niente', 'una volta sola');
});

test('se qualcun altro l\'ha chiesta di nuovo, non si salta', async () => {
  suona = null;
  assert.match(await dice('anna', '!sr Bohemian'), /In coda/);
  assert.match(await dice('anna', '!annulla'), /tolta: Bohemian/, 'Anna toglie la sua ultima');
  assert.match(await dice('mario', '!sr Bohemian'), /In coda/, 'e Mario la richiede');
  suona = brano('Bohemian');
  const salti0 = salti;
  assert.equal(await S.guardaAnnullate(CH), 'voluta');
  assert.equal(salti, salti0, 'la vuole qualcun altro: suona');
});

test('una canzone che sta gia\' suonando non si annulla', async () => {
  coda = [];
  suona = null;
  assert.match(await dice('luca', '!sr Another'), /In coda/);
  coda = [];
  suona = brano('Another');
  assert.match(await dice('luca', '!annulla'), /sta già suonando/);
});

test('dopo un riavvio la sentinella si riaccende dal database solo se resta qualcosa da saltare', async () => {
  suona = null;
  assert.equal(S.riprendiSentinella(CH), false, 'niente di annullato in attesa: resta spenta');
  assert.match(await dice('anna', '!sr Imagine'), /In coda/);
  assert.match(await dice('anna', '!annulla'), /tolta: Imagine/);
  assert.equal(S.riprendiSentinella(CH), true, 'l\'annullata e\' nel database: si riaccende');
  suona = brano('Imagine');
  assert.equal(await S.guardaAnnullate(CH), 'saltata');
  assert.equal(S.riprendiSentinella(CH), false, 'saltata: non c\'e\' piu\' niente da guardare');
});
