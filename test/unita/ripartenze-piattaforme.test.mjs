// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA LINEA CHE BALLA (docs/RAPPORTO.md, «Una cade e le altre no»). In onda su due
// piattaforme, una che cade e torna annunciava la diretta da capo a ogni
// riattacco, in ogni gruppo Telegram. Qui si contano gli avvisi arrivati davvero
// (Telegram finto, orologio finto), non le chiamate fra una funzione e l'altra.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('ripartenze-');
const { streamers, tgConf, tgDest, accessi, amici, carteLive, statoVivo } = await import('../../src/db.js');
const { BotManager } = await import('../../src/bot.js');
const rapporto = await import('../../src/features/rapporto.js');

const veri = { fetch: globalThis.fetch };
const avvisi = [], tolti = [];
let tiktok = 4, video = null, n = 0;
globalThis.fetch = async (url, o = {}) => {
  const u = String(url), ok = (d) => new Response(JSON.stringify(d), { status: 200 });
  if (u.includes('tiktok.com')) return ok({ data: { user: { status: tiktok, roomId: '9' } } });
  if (u.includes('youtube.com')) return new Response(`<feed><entry><yt:videoId>${video.id}</yt:videoId><title>${video.titolo}</title><published>2026-12-23T20:00:00Z</published></entry></feed>`, { status: 200 });
  const corpo = typeof o.body === 'string' ? JSON.parse(o.body) : Object.fromEntries(o.body || []);
  if (/\/send\w+$/.test(u)) { avvisi.push(corpo.text || corpo.caption); return ok({ ok: true, result: { message_id: ++n } }); }
  if (u.endsWith('/deleteMessage')) tolti.push(corpo.message_id);
  return ok({ ok: true, result: true });
};
mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: Date.UTC(2026, 11, 23, 20, 0) });
test.after(() => { mock.timers.reset(); globalThis.fetch = veri.fetch; casa.pulisci(); });
test.beforeEach(() => { avvisi.length = 0; tolti.length = 0; });

const respira = async () => { for (let i = 0; i < 12; i++) await new Promise((ok) => setImmediate(ok)); };
const passano = async (minuti) => { for (let i = 0; i < minuti * 2; i++) { mock.timers.tick(30_000); await respira(); } };

let quanti = 0;
function canale(impostazioni = {}) {
  const ch = `ballerina${++quanti}`;
  streamers.upsertApproved(ch, ch);
  accessi.set(ch, { modo: 'tutto' });
  streamers.setSettings(ch, impostazioni);
  tgConf.set(ch, { token: '1:finto', attivo: true });
  carteLive.set(ch, { attiva: false });   // solo testo: qui la locandina e' tempo perso
  tgDest.aggiungi({ channel: ch, chatId: '-100' + quanti, titolo: 'Gruppo', eventi: '', pin: 1 });
  return ch;
}
function accendi() {
  const b = Object.create(BotManager.prototype);
  b.helix = { getStream: async () => null, getChannelInfo: async () => null, dettagliClip: async () => [] };
  for (const m of ['_liveState', '_statoDiretta', '_sveglieAttivita', '_amiciSpenti', '_tiktokLive', '_tiktokUltima', '_ytDetto', '_ytId']) b[m] = new Map();
  Object.assign(b, { syncChannels: async () => {}, _dispatchEvent() {}, _scriviInOnda() {}, _reagisciAllaDiretta() {}, _storiaDellaDiretta() {}, _scalaVipDiretta() {} });
  return b;
}
// Un processo nuovo: la memoria e' vuota, e dell'attività resta quello che c'e' sul disco.
function riavvia(ch) {
  const dato = statoVivo.leggi(ch, 'attivita');
  rapporto.chiudi(ch);
  rapporto.ripristina(ch, dato);
  const b = accendi();
  b._svegliaAttivita(ch);
  return b;
}
const ora = () => new Date().toISOString();
const su = {
  twitch: async (b, ch) => { b._setLive(ch, true, { id: 'T' + Date.now(), started_at: ora(), title: 'Sera', user_id: '1' }); await respira(); },
  kick: async (b, ch) => { await b._setLive(ch, true, { inizio: Date.now(), titolo: 'Sera' }, 'evento', 'kick'); await respira(); },
};
const giu = async (b, ch, p) => { await b._setLive(ch, false, null, 'evento', p); await respira(); };
const conta = (p) => avvisi.filter((t) => new RegExp(p, 'i').test(t)).length;

test('in onda su due, una che balla: un avviso per piattaforma e niente tolto e rimesso', async () => {
  const ch = canale(), b = accendi();
  await su.twitch(b, ch); await su.kick(b, ch);
  assert.equal(avvisi.length, 2);
  for (let i = 0; i < 6; i++) {
    const p = i % 2 ? 'twitch' : 'kick';
    await giu(b, ch, p); await passano(1); await su[p](b, ch); await passano(3);
  }
  assert.equal(avvisi.length, 2, 'sei cadute, nessun avviso in piu\'');
  assert.deepEqual(tolti, [], 'e quello che c\'era e\' rimasto su per chi arriva');
  await passano(30);
  assert.deepEqual(tolti, [], 'nemmeno dopo: le attese delle cadute rientrate non suonano');
});

test('chi non torna in tempo e\' finito, e se torna dopo si annuncia; l\'altra piattaforma non si tocca', async () => {
  const ch = canale(), b = accendi();
  await su.twitch(b, ch);
  const [twitch] = tgDest.lista(ch).map((d) => d.msg_id);
  await su.kick(b, ch);
  await giu(b, ch, 'twitch'); await passano(9);
  assert.deepEqual(tolti, [], 'dieci minuti di attesa, di serie');
  await passano(2);
  assert.deepEqual(tolti.map(String), [String(twitch)], 'poi se ne va il suo, e solo il suo');
  await su.twitch(b, ch);
  assert.equal(avvisi.length, 3, 'una diretta nuova');
  await giu(b, ch, 'kick'); await passano(11);
  assert.equal(tolti.length, 2, 'e Kick, quando finisce, si porta via il suo');
  assert.ok(tgDest.lista(ch)[0].msg_id, 'non quello di Twitch, che e\' ancora in onda');
});

test('cadono tutte e due e torna solo una: quella che manca si chiude da sola, senza un avviso in piu\'', async () => {
  const ch = canale(), b = accendi();
  await su.twitch(b, ch);
  const twitch = tgDest.lista(ch)[0].msg_id;
  await su.kick(b, ch);
  await giu(b, ch, 'twitch'); await passano(3); await giu(b, ch, 'kick'); await passano(3); await su.kick(b, ch);
  assert.equal(avvisi.length, 2);
  await passano(12);
  assert.deepEqual(tolti.map(String), [String(twitch)]);
  assert.equal(avvisi.length, 2);
});

test('il bot si riavvia mentre una e\' caduta: la ritrova senza annunciarla', async () => {
  const ch = canale(), prima = accendi();
  await su.twitch(prima, ch); await su.kick(prima, ch);
  await giu(prima, ch, 'kick'); await passano(1);
  const b = riavvia(ch);
  b._setLive(ch, true, { id: 'T-dopo', started_at: ora(), title: 'Sera', user_id: '1' }, 'giro');
  await su.kick(b, ch);
  assert.equal(avvisi.length, 2);
  await giu(b, ch, 'twitch'); await passano(1); await su.twitch(b, ch);
  assert.equal(avvisi.length, 2, 'e Twitch, che dopo il riavvio e\' in onda, non riparte');
});

test('chi vuole un avviso a ogni ripartenza ce l\'ha, e quello di prima si toglie; chi non aspetta chiude subito', async () => {
  const ch = canale({ rapporto: { riannuncia: true } }), b = accendi();
  await su.kick(b, ch); await su.twitch(b, ch);
  const di = () => tgDest.lista(ch)[0].msg_id;
  const vecchio = di();
  await giu(b, ch, 'twitch'); await passano(1); await su.twitch(b, ch);
  assert.equal(avvisi.length, 3);
  assert.deepEqual(tolti.map(String), [String(vecchio)]);

  tolti.length = 0;
  const subito = canale({ rapporto: { quando: 'avvio' } });
  await su.kick(b, subito); await su.twitch(b, subito);
  await giu(b, subito, 'twitch');
  assert.equal(tolti.length, 1, 'rapporto all\'avvio: nessuna attesa');
});

test('gli amici: un errore di Twitch non e\' una fine, e chi balla si annuncia una volta', async () => {
  const ch = canale(), b = accendi();
  amici.aggiungi({ channel: ch, login: 'amica', display: 'Amica' });
  let vede = async () => ({ id: 'A1', title: 'Gioco', user_id: '7' });
  b.helix.getStream = (l) => (l === 'amica' ? vede() : null);
  const giro = async () => { await b._giroAmici(); await respira(); };
  await giro();
  assert.equal(conta('amica'), 1);
  vede = async () => { throw new Error('502'); };
  await giro(); await passano(20); await giro();
  vede = async () => null; await giro(); await passano(3); await giro();
  vede = async () => ({ id: 'A2', title: 'Gioco', user_id: '7' });
  await giro();
  assert.equal(conta('amica'), 1, 'errori e una caduta di tre minuti: ancora uno');
  assert.deepEqual(tolti, []);
  vede = async () => null; await giro(); await passano(11); await giro();
  assert.equal(tolti.length, 1, 'finita davvero: si toglie');
  vede = async () => ({ id: 'A3', title: 'Gioco', user_id: '7' });
  await giro();
  assert.equal(conta('amica'), 2);
});

test('TikTok che balla: un avviso solo, e una diretta di un\'altra ora si dice', async () => {
  const ch = canale({ tiktok: { attivo: true, username: 'ballerina' } }), b = accendi();
  for (const s of streamers.active()) if (s.login !== ch) streamers.setSettings(s.login, {});
  const giro = async (stato) => { tiktok = stato; await b._controllaTikTok(); await respira(); };
  await giro(4);
  await giro(2);
  assert.equal(avvisi.length, 1);
  for (let i = 0; i < 4; i++) { await giro(4); await passano(2); await giro(2); await passano(2); }
  assert.equal(avvisi.length, 1);
  assert.deepEqual(tolti, []);
  await giro(4); await passano(11); await giro(4);
  assert.equal(tolti.length, 1);
  await passano(200); await giro(2);
  assert.equal(avvisi.length, 2);
});

test('YouTube: una diretta che riparte e\' un video nuovo con lo stesso titolo, e si dice una volta', async () => {
  const ch = canale({ youtube: { attivo: true, canale: 'UC' + 'a'.repeat(22) } }), b = accendi();
  for (const s of streamers.active()) if (s.login !== ch) streamers.setSettings(s.login, {});
  const giro = async (id, titolo) => { video = { id, titolo }; await b._controllaPost(); await respira(); };
  await giro('aaaaaaaaaa1', 'Un video di ieri');
  assert.equal(avvisi.length, 0, 'il primo si segna e basta');
  await giro('aaaaaaaaaa2', 'Live di Natale');
  await passano(10); await giro('aaaaaaaaaa3', 'Live di Natale');
  await passano(10); await giro('aaaaaaaaaa4', 'Live di Natale');
  assert.equal(avvisi.length, 1);
  await passano(10); await giro('aaaaaaaaaa5', 'Il riassunto della live');
  assert.equal(avvisi.length, 2, 'un video vero si annuncia');
});
