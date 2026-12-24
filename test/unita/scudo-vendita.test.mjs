// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL BOT DEI CONSIGLI NELLO SCUDO (docs/SCUDO.md, «Il bot dei consigli»).
//
// Il caso vero: un bot scrive in chat che vende viewer e follower, e non
// succede niente — scudo e antispam spenti di serie, e comunque l'antispam
// guarda la forma. Qui si prova la strada intera, con un Twitch finto: di
// serie, a scudo spento, il certo e' bannato e il messaggio tolto, il
// probabile tolto senza castigo; l'interruttore, l'azione e la frase sono
// dello streamer; gli esenti restano esenti; in chat si dice solo quello che
// e' successo davvero.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('scudo-vendita-');
const { streamers, memory } = await import('../../src/db.js');
const ab = await import('../../src/features/antibot.js');
const esordienti = await import('../../src/features/esordienti.js');
test.after(async () => { await ab.spegniScudo(); casa.pulisci(); });

const SPAM = 'Wanna become famous? Buy followers, primes and viewers on dogehype (.) com';
const MEZZO = 'compra follower e viewer, scrivimi su discord';

function canale(ch, antibot) {
  streamers.upsertApproved(ch, ch, '1' + ch.length);
  streamers.setEnabled(ch, true);
  streamers.setSettings(ch, antibot ? { antibot } : {});
}
function scudo() {
  const chiamate = [], detti = [];
  const helix = {
    deleteMessage: async (c, id) => { chiamate.push(['cancella', id]); return { ok: true }; },
    timeoutUser: async (c, uid, sec) => { chiamate.push([sec ? 'pausa' : 'ban', uid, sec]); return { ok: true }; },
    getUserByLogin: async (login) => ({ login, created_at: '2015-01-01T00:00:00Z' }),
  };
  return { io: new ab.AntiBot({ helix, say: (_c, t) => detti.push(t) }), chiamate, detti };
}
let n = 0;
const msg = (ch, text, extra = {}) => ({ channel: ch, user: 'spammone', userId: 'u7', id: 'm' + (++n), text, ...extra });
const aspetta = async (f) => { for (let i = 0; i < 100 && !f(); i++) await new Promise((r) => setTimeout(r, 10)); return f(); };

test('di serie, a scudo spento: il certo si banna e si toglie, e lo si dice', async () => {
  const ch = 'vend1';
  canale(ch);
  assert.equal(ab.ANTIBOT_DEFAULT.attivo, false, 'lo scudo e\' spento di serie: e\' il caso del canale vero');
  const { io, chiamate, detti } = scudo();
  const m = msg(ch, SPAM);
  assert.equal(await io.controllaChat(m), true, 'il messaggio non va oltre');
  assert.ok(await aspetta(() => chiamate.length >= 2));
  assert.deepEqual(chiamate, [['cancella', m.id], ['ban', 'u7', 0]]);
  assert.deepEqual(detti, ['🛡️ @spammone: niente vendita di viewer e follower qui (bannato).']);
});

test('il probabile si toglie senza castigo; la chat vera passa', async () => {
  const ch = 'vend2';
  canale(ch);
  const { io, chiamate, detti } = scudo();
  const m = msg(ch, MEZZO);
  assert.equal(await io.controllaChat(m), true);
  assert.deepEqual(chiamate, [['cancella', m.id]], 'nessun ban, nessuna pausa');
  assert.deepEqual(detti, ['🛡️ @spammone: niente vendita di viewer e follower qui (messaggio tolto).']);
  assert.equal(await io.controllaChat(msg(ch, 'come faccio a crescere di follower?', { user: 'fan', userId: 'f1' })), false);
  assert.equal(chiamate.length, 1);
});

test('il primo messaggio nel canale fa del probabile un certo', async () => {
  const ch = 'vend3';
  canale(ch);
  const { io, chiamate } = scudo();
  assert.equal(await io.controllaChat(msg(ch, MEZZO, { isFirst: true })), true);
  assert.ok(chiamate.some((c) => c[0] === 'ban'));
});

test('due messaggi dello stesso bot: si tolgono tutti e due', async () => {
  const ch = 'vend4';
  canale(ch);
  const { io, chiamate } = scudo();
  const a = msg(ch, MEZZO), b = msg(ch, MEZZO + '!!');
  await io.controllaChat(a);
  await io.controllaChat(b);
  assert.deepEqual(chiamate.filter((c) => c[0] === 'cancella').map((c) => c[1]), [a.id, b.id]);
});

test('il dubbio si perdona una volta: chi ci riprova entro un giorno si ferma', async () => {
  canale('ins1');
  const ORA = Date.UTC(2026, 0, 1, 20), GIORNO = 24 * 3600_000;
  let s = scudo();
  await s.io.controllaChat(msg('ins1', MEZZO, { ts: ORA }));
  assert.deepEqual(s.chiamate.map((c) => c[0]), ['cancella']);
  await s.io.controllaChat(msg('ins1', MEZZO + '!', { ts: ORA + 60_000 }));
  assert.ok(await aspetta(() => s.chiamate.length >= 3));
  assert.deepEqual(s.chiamate[2], ['pausa', 'u7', 600], 'chi e\' di casa al massimo in pausa, mai bannato');

  s = scudo();
  await s.io.controllaChat(msg('ins1', MEZZO, { user: 'lento', userId: 'u8', ts: ORA }));
  await s.io.controllaChat(msg('ins1', MEZZO, { user: 'lento', userId: 'u8', ts: ORA + GIORNO + 1 }));
  assert.deepEqual(s.chiamate.map((c) => c[0]), ['cancella', 'cancella'], 'il giorno dopo si riparte');

  canale('ins2', { venditaInsiste: false });
  s = scudo();
  for (let i = 0; i < 3; i++) await s.io.controllaChat(msg('ins2', MEZZO + i, { ts: ORA + i * 60_000 }));
  assert.deepEqual([...new Set(s.chiamate.map((c) => c[0]))], ['cancella'], 'lo decide lo streamer');
});

test('su Kick chi torna ogni sera con una riga sola non diventa di casa', async () => {
  canale('ins3');
  const riga = 'Cheap viewers on u.to/abCd', kick = [];
  const mani = { deleteMessage: async (c, id) => { kick.push(['cancella', id]); return { ok: true }; }, timeoutUser: async (c, u, sec) => { kick.push([sec ? 'pausa' : 'ban', u]); return { ok: true }; } };
  const io = new ab.AntiBot({ helix: mani, kick: mani, say: () => {} });
  const manda = async (user, userId, righe) => {
    for (let i = 0; i < righe; i++) memory.logMessage('ins3', user, user, 'riga ' + i);
    kick.length = 0;
    await io.controllaChat(msg('ins3', riga, { piattaforma: 'kick', user, userId, esordio: { nuovo: false, prima: [] } }));
    await new Promise((r) => setTimeout(r, 60));
    return kick.map((c) => c[0]);
  };
  assert.deepEqual(await manda('tornato', '71', 3), ['cancella', 'ban']);
  assert.deepEqual(await manda('affezionato', '72', 10), ['cancella'], 'dieci righe sono una persona di casa');
});

test('l\'azione e la frase sono dello streamer', async () => {
  canale('vend5', { venditaAzione: 'timeout', venditaPausaSec: 300, timeoutSec: 1209600, venditaTesto: 'fuori di qui {nome} ({cosa})' });
  let s = scudo();
  await s.io.controllaChat(msg('vend5', SPAM));
  assert.ok(await aspetta(() => s.chiamate.length >= 2));
  assert.deepEqual(s.chiamate.slice(1), [['pausa', 'u7', 300]]);
  assert.deepEqual(s.detti, ['fuori di qui spammone (in pausa)']);

  canale('vend6', { venditaAzione: 'cancella' });
  s = scudo();
  await s.io.controllaChat(msg('vend6', SPAM));
  assert.deepEqual(s.chiamate.map((c) => c[0]), ['cancella'], 'solo togliere, anche sul certo');

  canale('vend7', { venditaAzione: 'segnala', avvisa: false });
  s = scudo();
  assert.equal(await s.io.controllaChat(msg('vend7', SPAM)), false, 'segnalato, lasciato passare');
  assert.deepEqual(s.chiamate, []);
  assert.match(s.detti[0], /@spammone sembra un bot che vende viewer e follower/);
  assert.equal(await s.io.controllaChat(msg('vend7', MEZZO, { user: 'altro', userId: 'u8' })), false, 'e il probabile non e\' piu\' duro del certo');
  assert.deepEqual(s.chiamate, []);

  canale('vend8', { venditaAvvisa: false });
  s = scudo();
  await s.io.controllaChat(msg('vend8', SPAM));
  assert.ok(await aspetta(() => s.chiamate.length >= 2));
  assert.deepEqual(s.detti, [], 'avviso spento: si agisce in silenzio');

  // l'avviso dello scudo e' nella sua scheda, spenta a scudo spento: non
  // decide per questa difesa, che ha il suo
  canale('vend8b', { avvisa: false });
  s = scudo();
  await s.io.controllaChat(msg('vend8b', SPAM));
  assert.ok(await aspetta(() => s.detti.length === 1));

  canale('vend8c', { venditaServizi: ['growpanda'] });
  s = scudo();
  assert.equal(await s.io.controllaChat(msg('vend8c', 'cheap followers on g r o w p a n d a')), true, 'i nomi dello streamer valgono come quelli noti');
  assert.ok(await aspetta(() => s.chiamate.some((c) => c[0] === 'ban')));
});

test('spento dallo streamer, non tocca niente', async () => {
  canale('vend9', { vendita: false });
  const { io, chiamate, detti } = scudo();
  assert.equal(await io.controllaChat(msg('vend9', SPAM)), false);
  assert.deepEqual([chiamate, detti], [[], []]);
});

test('a vuoto, a scudo acceso: si decide e si scrive, ma non si tocca nessuno e non si dice niente', async () => {
  canale('vend10', { attivo: true, aVuoto: true });
  let s = scudo();
  await s.io.controllaChat(msg('vend10', SPAM));
  await new Promise((r) => setTimeout(r, 50));
  assert.deepEqual([s.chiamate, s.detti], [[], []]);
  // a scudo spento la sola osservazione e' un comando spento nel pannello: non
  // conta, e la difesa fa il suo
  canale('vend10b', { attivo: false, aVuoto: true });
  s = scudo();
  await s.io.controllaChat(msg('vend10b', SPAM));
  assert.ok(await aspetta(() => s.chiamate.length >= 2));
});

test('gli esenti restano esenti', async () => {
  canale('vend11', { esenti: ['amico'] });
  const { io, chiamate } = scudo();
  for (const extra of [{ isMod: true }, { isVip: true }, { isSub: true }, { isBroadcaster: true }, { bits: 100 }, { user: 'amico' }, { user: 'nightbot' }])
    assert.equal(await io.controllaChat(msg('vend11', SPAM, extra)), false, JSON.stringify(extra));
  assert.deepEqual(chiamate, []);
});

test('su Kick: con le mani di Kick, mai con quelle di Twitch', async () => {
  canale('vend12');
  const twitch = [], kick = [];
  const spia = (dove) => ({
    deleteMessage: async (c, id) => { dove.push(['cancella', id]); return { ok: true }; },
    timeoutUser: async (c, uid, sec) => { dove.push([sec ? 'pausa' : 'ban', uid]); return { ok: true }; },
  });
  const io = new ab.AntiBot({ helix: spia(twitch), kick: spia(kick), say: () => {} });
  const m = msg('vend12', SPAM, { piattaforma: 'kick', userId: '4242' });
  assert.equal(await io.controllaChat(m), true);
  assert.ok(await aspetta(() => kick.length >= 2));
  assert.deepEqual([kick, twitch], [[['cancella', m.id], ['ban', '4242']], []]);
});

// Il caso vero: un bot appena arrivato, quattro messaggi in fila, il nome del
// servizio nel secondo e la disdetta nel terzo (features/esordienti.js).
const A_RATE = ['Yo legend, hope your day is going great. Keep being the GOAT 🐐', '@andryxify Make your stream fire with "Bot Liva com" @3496ba',
  'With our AI service, your chat stays online 24/7. To stop receiving messages, simply type **!noads**.'];
async function aRate(ch, io, extra = {}, testi = A_RATE) {
  const righe = testi.map((t, i) => msg(ch, t, { isFirst: i === 0, ...extra })), fermate = [];
  for (const m of righe) { m.esordio = esordienti.segna(m, { scriveva: () => false }); fermate.push(await io.controllaChat(m)); }
  return { righe, fermate };
}

test('la pubblicita\' a rate si ferma al secondo messaggio; chi e\' di casa puo\' scriverla uguale', async () => {
  canale('vend13');
  const { io, chiamate, detti } = scudo();
  const { fermate } = await aRate('vend13', io);
  assert.deepEqual(fermate, [false, true, true]);
  assert.ok(await aspetta(() => chiamate.some((c) => c[0] === 'ban')));
  assert.equal(detti[0], '🛡️ @spammone: niente pubblicità di bot qui (bannato).');
  const casa2 = scudo();
  for (const t of A_RATE) assert.equal(await casa2.io.controllaChat(msg('vend13', t, { user: 'habitue', userId: 'h1' })), false);
  assert.deepEqual(casa2.chiamate, []);
});

test('una frase che da sola sarebbe solo sospetta, dopo le altre e\' certa', async () => {
  const testi = ['hey there', 'our new bot keeps your viewers talking', 'type !unsub to opt out'];
  canale('vend16'); canale('vend17');
  const sola = scudo(), insieme = scudo();
  await aRate('vend17', sola.io, {}, [testi[2]]);
  assert.ok(await aspetta(() => sola.chiamate.length));
  await aRate('vend16', insieme.io, {}, testi);
  assert.ok(await aspetta(() => insieme.chiamate.some((c) => c[0] === 'ban')));
  assert.ok(!sola.chiamate.some((c) => c[0] === 'ban'), 'da sola si toglie e basta');
});

test('se si toglie soltanto, vanno via anche le sue righe di prima; col ban di Twitch ci pensa Twitch', async () => {
  canale('vend14', { venditaAzione: 'cancella' });
  let s = scudo();
  const { righe } = await aRate('vend14', s.io);
  const tolti = () => [...new Set(s.chiamate.filter((c) => c[0] === 'cancella').map((c) => c[1]))].sort();
  assert.ok(await aspetta(() => tolti().length >= 3));
  assert.deepEqual(tolti(), righe.map((m) => m.id).sort(), 'anche il saluto, che da solo era innocuo');
  assert.ok(!s.chiamate.some((c) => c[0] === 'ban'));
  canale('vend15');
  s = scudo();
  const altre = (await aRate('vend15', s.io)).righe;
  assert.ok(await aspetta(() => s.chiamate.some((c) => c[0] === 'ban')));
  assert.ok(!tolti().includes(altre[0].id));
});

// CHI OFFRE PUBBLICO PARLANDO COME UNA PERSONA: niente «compra», niente sito
// scritto storto. Conta che offra lui, a te, del pubblico.
const { giudicaVendita: legge } = await import('../../src/features/vendita.js');
const livello = (t, primo = true) => legge(t, { primo }).livello;

test('l\'offerta in prima persona: certa da chi e\' appena arrivato, probabile da chi c\'era', () => {
  for (const t of ['Vuoi più spettatori su Kick? Ti porto 100 viewer reali a 5 euro', 'Get real Kick viewers fast, dm me on telegram @growkick',
    'Offriamo servizi di crescita: follower, viewer e chat attiva. Contattaci su Discord', 'ciao, ti faccio crescere il canale con spettatori veri, pacchetti da 10€, scrivimi su instagram',
    'te traigo 50 espectadores reales por 5€', 'we can get you 50 live viewers for $10', 'visualizzazioni e follower per il tuo canale, offerta su stream-boost . it']) {
    assert.equal(livello(t), 'certo', t);
    assert.equal(livello(t, false), t.includes('. it') ? 'certo' : 'probabile', `da chi c'era gia': ${t}`);
  }
  assert.equal(livello('Hi, I can boost your stream with live viewers and chatters, interested?'), 'probabile', 'senza prezzo ne\' contatto nessun castigo');
});

test('chi parla di viewer, li porta con un raid o li critica non vende niente', () => {
  for (const t of ['ti porto 30 viewer in raid tra poco', 'vi porto i miei follower con un raid, 5 euro che ridete', 'real viewers know the lore', 'i get more viewers when i play horror',
    'mi ha offerto 100 viewer a 5 euro, che tristezza', 'per 10€ ti danno 100 follower finti, assurdo', 'ti aiuto a crescere, metti i follower goal', 'we can get you the boss, more viewers more damage',
    'that stream . it was full of viewers', 'i can help you with the setup, add me on discord', 'ma le visualizzazioni a pagamento le hai mai comprate?', 'odio chi compra i viewer']) {
    assert.equal(livello(t), '', t); assert.equal(livello(t, false), '', t);
  }
});
