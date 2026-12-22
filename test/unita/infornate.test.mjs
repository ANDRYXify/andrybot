// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// CHI È NATO INSIEME E ARRIVA INSIEME (docs/SCUDO.md, «Nati insieme»).
//
// Gli attacchi come arrivano davvero: passo irregolare, nomi da persone, frasi
// sempre diverse. E le persone che somigliano a un attacco, che non si toccano.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('infornate-');
const { streamers } = await import('../../src/db.js');
const I = await import('../../src/features/infornate.js');
const S = await import('../../src/features/simulatore.js');
const ab = await import('../../src/features/antibot.js');
const inc = await import('../../src/features/incidenti.js');
const { testoAvviso } = await import('../../src/features/rapporto-attacco.js');
test.after(async () => { await ab.spegniScudo(); casa.pulisci(); });

const MIN = 60_000, GIORNO = 86_400_000;
const canale = (ch, antibot = {}) => {
  streamers.upsertApproved(ch, ch, '9' + ch.length + ch.charCodeAt(0));
  streamers.setEnabled(ch, true);
  streamers.setSettings(ch, { antibot: { attivo: true, avvisa: false, ...antibot } });
  return ch;
};
const voce = (i, creato, altro = {}) => ({ userId: 'u' + i, login: 'nome' + i, ts: i * 1000, profilo: { creato, foto: true, bio: true, tipo: '', ...altro } });
// Persone sparse in dieci anni, a passo fisso: nessuna vicina a un'altra.
const sparse = (n, da = 100) => Array.from({ length: n }, (_, i) => voce(da + i, -(40 + i * 37) * GIORNO, { bio: i % 3 === 0, foto: i % 2 === 0 }));

test('l\'infornata si riconosce in mezzo alle persone, e prende solo i suoi', () => {
  const bot = Array.from({ length: 12 }, (_, i) => voce(i, -9 * GIORNO + i * 20_000));
  // una persona nata lo stesso giorno dei bot, per conto suo
  const vicina = voce(99, -9 * GIORNO + 7 * 60 * MIN);
  const { nati } = I.esamina([...bot, vicina, ...sparse(40)]);
  assert.deepEqual([...nati].sort(), bot.map((b) => b.userId).sort());
});

test('un\'infornata larga un giorno si vede, ma ne servono di più', () => {
  const larghi = (n) => Array.from({ length: n }, (_, i) => voce(i, -9 * GIORNO + (i * 20 * 60 * MIN) / n));
  assert.equal(I.esamina(larghi(24)).nati.size, 24);
  assert.equal(I.esamina(larghi(6)).nati.size, 0, 'sei amici iscritti lo stesso giorno sono sei amici');
  assert.ok(I.sogliaNati(1000, I.FINESTRE[2], 9) > I.sogliaNati(50, I.FINESTRE[2], 9), 'in un gruppo grande il caso ne mette insieme di più');
});

test('chi si è iscritto per seguirti non conta, e nemmeno un affiliato', () => {
  const appena = Array.from({ length: 20 }, (_, i) => voce(i, i * 1000 - 5 * MIN));
  const e = I.esamina(appena);
  assert.equal(e.nati.size, 0);
  assert.equal(e.appena.size, 20);
  const affiliati = Array.from({ length: 12 }, (_, i) => voce(i, -9 * GIORNO + i * 1000, { tipo: 'affiliate' }));
  assert.equal(I.esamina(affiliati).nati.size, 0);
});

test('un gruppo tutto vuoto si nota, mezzo vuoto no', () => {
  assert.equal(I.troppiVuoti(40, 40, 0.6), true);
  assert.equal(I.troppiVuoti(26, 40, 0.6), false);
  assert.equal(I.troppiVuoti(12, 12, 0.6), false, 'in pochi non si può dire');
  assert.equal(I.troppiVuoti(38, 40, 0.9), false, 'su un canale dove è normale, è normale');
});

for (const nome of ['ondata-irregolare', 'ondata-piccola', 'ondata-nella-clip', 'account-comprati', 'goccia-a-goccia', 'odio-corto', 'odio-variato', 'clip-di-nuovi', 'classe', 'tormentone']) {
  test(`simulazione: ${nome}`, async () => {
    canale('simula', { rafficaQuanti: 10, rafficaSecondi: 30 });
    const m = await S.provaScenario(nome, { canale: 'simula' });
    assert.ok(m.passa, `${m.perche} ${m.sbagliati.join(', ')}`);
    assert.ok(m.chiamate <= 40, `le domande a Twitch vanno a gruppi: ${m.chiamate}`);
  });
}

const profilo = (id, creato) => ({ id: String(id), login: 'n' + id, created_at: new Date(creato).toISOString(), profile_image_url: 'user-default-pictures', description: '' });
function helix(altro = {}) {
  const f = { blocchi: [], ban: [], mosse: [], tolti: [] };
  return { f, ...{
    profiliPerId: async (ids) => ({ ok: true, utenti: ids.map((id) => profilo(id, Date.now() - 9 * GIORNO + Number(id) * 1000)) }),
    bloccaUtente: async (_c, id) => { f.blocchi.push(id); return { ok: true }; },
    timeoutUser: async (_c, id, s) => { f.ban.push([id, s]); return { ok: true }; },
    deleteMessage: async (_c, id) => { f.tolti.push(id); return { ok: true }; },
    chatSoloFollower: async (_c, su, min) => { f.mosse.push(['follower', su, min]); return { ok: true }; },
    chatLenta: async (_c, su, s) => { f.mosse.push(['lenta', su, s]); return { ok: true }; },
    shieldMode: async (_c, su) => { f.mosse.push(['shield', su]); return { ok: true }; },
    getUserByLogin: async () => null,
  }, ...altro };
}
const ondata = async (scudo, ch, n = 12) => {
  const ora = Date.now();
  const passi = [0, 900, 1100, 3900, 4000, 6500, 7700, 7900, 11000, 12800, 13000, 17000];
  for (let i = 0; i < n; i++) await scudo.onFollow({ channel: ch, ts: ora - 20_000 + passi[i % 12] + i, data: { user_id: String(i + 1), user_login: 'n' + (i + 1) } });
  await scudo.finisciEsami();
};

test('a scudo spento guarda, avvisa e non tocca niente', async () => {
  const ch = canale('spento', { attivo: false });
  const h = helix(), avvisi = [], detti = [];
  const scudo = new ab.AntiBot({ helix: h, alert: (_c, a) => avvisi.push(a), say: (_c, t) => detti.push(t) });
  await ondata(scudo, ch);
  await new Promise((r) => setTimeout(r, 400));
  assert.deepEqual(h.f, { blocchi: [], ban: [], mosse: [], tolti: [] });
  assert.deepEqual(detti, []);
  assert.equal(ab.taciFollow(ch), false, 'e gli alert dei follow restano');
  assert.ok(avvisi.some((a) => a.spento === true));
  assert.match(testoAvviso(avvisi.at(-1)), /lo scudo è spento/);
  assert.ok(inc.aperto(ch), 'l\'attacco si vede fra gli attacchi');
  // lo streamer lo accende a metà: le leve si muovono e l'ondata si pulisce
  streamers.setSettings(ch, { antibot: { attivo: true, avvisa: true } });
  await scudo.onFollow({ channel: ch, ts: Date.now(), data: { user_id: '40', user_login: 'n40' } });
  await scudo.finisciEsami();
  assert.ok(h.f.mosse.some(([x, su]) => x === 'follower' && su), 'la chat si chiude adesso');
  await scudo.ferma({ conserva: false });

  const zitto = canale('spentissimo', { attivo: false, vegliaSpento: false });
  await ondata(new ab.AntiBot({ helix: helix() }), zitto);
  assert.equal(inc.aperto(zitto), null, 'e se non vuole nemmeno quello, niente');
});

test('«solo segnalare» vale anche per le ondate', async () => {
  const ch = canale('segnala', { azione: 'segnala' });
  const h = helix();
  const scudo = new ab.AntiBot({ helix: h });
  await ondata(scudo, ch);
  await new Promise((r) => setTimeout(r, 300));
  assert.deepEqual([h.f.blocchi, h.f.ban], [[], []]);
  assert.ok(Object.keys(inc.aperto(ch).coinvolti).length >= 12, 'ma chi erano resta scritto');
  await scudo.ferma({ conserva: false });
});

test('un\'ondata si dice in chat una volta, non una per account', async () => {
  const ch = canale('parla', { avvisa: true, testoPulizia: 'via {quanti} finti' });
  const detti = [];
  const scudo = new ab.AntiBot({ helix: helix(), say: (_c, t) => detti.push(t) });
  await ondata(scudo, ch, 60);
  assert.equal(detti.filter((t) => /^via \d+ finti$/.test(t)).length, 1, detti.join(' | '));
  assert.ok(detti.length <= 2, detti.join(' | '));
  await scudo.ferma({ conserva: false });
});

test('la chat torna come l\'aveva lo streamer', async () => {
  const ch = canale('sue');
  const h = helix({ leggiChat: async () => ({ follower_mode: true, follower_mode_duration: 5, slow_mode: true, slow_mode_wait_time: 30 }), shieldAcceso: async () => true });
  const scudo = new ab.AntiBot({ helix: h });
  await scudo._alza(ch, 'attacco', 'prova', scudo.cfg(ch));
  assert.deepEqual(h.f.mosse, [['follower', true, 10]], 'stringe solo quello che era più largo');
  for (let i = 0; i < 6; i++) await scudo._abbassa(ch);
  assert.deepEqual(h.f.mosse.at(-1), ['follower', true, 5], 'e lo rimette alla sua misura');
  assert.equal(h.f.mosse.length, 2);
});

test('una leva senza permesso si scrive nel registro', async () => {
  const ch = canale('senzamani');
  const no = async () => ({ ok: false, motivo: 'permesso mancante' });
  const scudo = new ab.AntiBot({ helix: helix({ chatSoloFollower: no, shieldMode: no }) });
  await scudo._alza(ch, 'attacco', 'prova', scudo.cfg(ch));
  const riga = ab.registro(ch).find((v) => v.esito === 'fallito');
  assert.match(riga?.motivo || '', /la chat ai soli follower e lo Shield Mode.*permesso/);
});

const frase = 'domani sera tutti qui per la gran finale del torneo';
const scrive = (ch, i, altro = {}) => ({ channel: ch, user: 'chi' + i, userId: 'c' + i, id: 'm' + i, text: frase, isFirst: true, ...altro });

test('una frase partita da un mod non è un coro, nemmeno se la ripetono dieci sconosciuti', async () => {
  const ch = canale('gioco');
  const h = helix({ profiliPerId: async () => ({ ok: true, utenti: [] }) });
  const scudo = new ab.AntiBot({ helix: h });
  await scudo.controllaChat(scrive(ch, 0, { isMod: true, isFirst: false }));
  for (let i = 1; i <= 10; i++) assert.equal(await scudo.controllaChat(scrive(ch, i)), false);
  assert.deepEqual(h.f.tolti, []);
});

test('chi ripete la frase in coro viene fermato come ha scelto lo streamer', async () => {
  for (const [coroAzione, atteso] of [['timeout', 120], ['ban', 0], ['cancella', null]]) {
    const ch = canale('coro' + coroAzione, { coroAzione, coroPausaSec: 120 });
    const h = helix({ profiliPerId: async () => ({ ok: true, utenti: [] }) });
    const scudo = new ab.AntiBot({ helix: h });
    for (let i = 0; i < 4; i++) await scudo.controllaChat(scrive(ch, i));
    await new Promise((r) => setTimeout(r, 1500));
    assert.equal(h.f.tolti.length, 4, coroAzione);
    assert.deepEqual([...new Set(h.f.ban.map(([, s]) => s))], atteso === null ? [] : [atteso]);
    await scudo.ferma({ conserva: false });
  }
});

test('anche da spento sa che è arrivato un raid vero, e non avvisa per niente', async () => {
  const vuoti = { profiliPerId: async (ids) => ({ ok: true, utenti: ids.map((id) => profilo(id, Date.now() - (60 + Number(id) * 31) * GIORNO)) }) };
  for (const raid of [true, false]) {
    const ch = canale('raid' + raid, { attivo: false });
    const avvisi = [];
    const scudo = new ab.AntiBot({ helix: helix(vuoti), alert: (_c, a) => avvisi.push(a.livello) });
    if (raid) scudo.onRaid({ channel: ch, data: { viewers: 80, from_login: 'lucia' } });
    await ondata(scudo, ch, 60);
    assert.equal(avvisi.includes('attacco'), !raid, `raid ${raid}: ${avvisi}`);
  }
});
