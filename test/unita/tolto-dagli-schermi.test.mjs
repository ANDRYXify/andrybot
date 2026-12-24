// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUELLO CHE ESCE DALLA CHAT ESCE DA TUTTI GLI SCHERMI (docs/SCUDO.md, «Tolto
// dalla chat, tolto dagli schermi»). Il caso vero: lo scudo banna un bot in un
// secondo, e i suoi messaggi restano sull'overlay, davanti a chi guarda, col suo
// nome come «ultimo follower».
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('tolto-schermi-');
const { streamers } = await import('../../src/db.js');
const { AlertsEngine } = await import('../../src/features/alerts.js');
const { EffectsEngine } = await import('../../src/features/effects.js');
const { creaChatColpi, rigaDi } = await import('../../src/features/colpi-chat.js');
const { Momenti } = await import('../../src/features/momenti.js');
const { BotManager } = await import('../../src/bot.js');
const { tolto, riguarda } = await import('../../src/features/tolto.js');
const { daEvento } = await import('../../src/kick/messaggio.js');
const { daRimozione, canaliDi } = await import('../../src/youtube/messaggio.js');
const K = await import('../../src/kick/api.js');
const { SCOPE, SCOPE_MOD } = await import('../../src/kick/auth.js');
test.after(() => casa.pulisci());

const pagina = { window: {} };
vm.runInNewContext(readFileSync(new URL('../../src/web/public/flusso.js', import.meta.url), 'utf8'), pagina);
const delleP = pagina.window.SB_FLUSSO.tolta;

let n = 0;
function canale(impostazioni = {}) {
  const ch = 'tolto' + (++n);
  streamers.upsertApproved(ch, ch);
  streamers.setSettings(ch, { chatOverlay: { attivo: true, attesa: 'no' }, overlayWidget: { ultimoFollower: { attivo: true } }, ...impostazioni });
  return ch;
}
// Un overlay collegato davvero al motore: quello che scrive il server, riletto.
function overlay(effetti, ch) {
  const o = { visti: [], write(r) { const m = /^data: (.*)\n\n$/s.exec(r); if (m) o.visti.push(JSON.parse(m[1])); }, end() {} };
  effetti.addClient(ch, o);
  o.di = (tipo) => o.visti.filter((x) => x.tipo === tipo);
  return o;
}
const scena = () => { const effetti = new EffectsEngine(); return { effetti, alert: new AlertsEngine({ effects: effetti }) }; };
const riga = (x = {}) => ({ user: 'spammone', display: 'Spammone', userId: '7', id: 'm1', text: 'ciao', tags: {}, ...x });
const segno = (x) => ({ da: x.piattaforma, mid: x.mid, chi: x.chi, uid: x.uid });

test('la notizia si forma solo se dice cosa o chi, e la regola delle pagine e\' la stessa del server', () => {
  assert.equal(tolto({ tipo: 'cancellato' }), null, 'senza id toglierebbe tutto');
  assert.equal(tolto({ tipo: 'ban', user: ' ' }), null);
  assert.equal(tolto({ tipo: 'boh', user: 'x' }), null);
  assert.equal(tolto({ tipo: 'vuota' }).cosa, 'vuota');
  const righe = [
    { mid: 'a', chi: 'marta', uid: '1' }, { da: 'twitch', mid: 'b', chi: 'spammone', uid: '7' }, { da: 'kick', mid: 'c', chi: 'spammone', uid: '7' },
    { mid: '', chi: '', uid: '' }, { da: 'kick', mid: 'd', chi: 'nome_diverso', uid: '9' }, {},
  ];
  const casi = [
    [{ tipo: 'cancellato', id: 'b' }, [1]],
    [{ tipo: 'ban', user: 'Spammone' }, [1]],
    [{ tipo: 'timeout', userId: 7, durata: 60 }, [1]],
    [{ tipo: 'ban', piattaforma: 'kick', userId: '9' }, [4]],
    [{ tipo: 'vuota' }, [0, 1, 3, 5]],
    [{ tipo: 'vuota', piattaforma: 'kick' }, [2, 4]],
  ];
  for (const [ev, attese] of casi) {
    const t = tolto(ev);
    for (const [nome, regola] of [['server', riguarda], ['pagine', delleP]]) {
      assert.deepEqual(righe.map((r, i) => (regola(t, r) ? i : -1)).filter((i) => i >= 0), attese, nome + ' ' + JSON.stringify(ev));
    }
  }
});

test('ogni riga porta il suo segno, a schermo e nello Studio, e la notizia la ritrova', () => {
  const { effetti, alert } = scena(), ch = canale(), o = overlay(effetti, ch);
  for (const f of ['onChat', 'onChatRaw']) alert[f](ch, riga());
  alert.onChat(ch, riga({ user: 'marta', display: 'Marta', userId: '1', id: 'm2' }));
  alert.onTolto(ch, tolto({ tipo: 'ban', user: 'spammone' }));
  const t = o.di('chat_tolta')[0];
  assert.equal(delleP(t, segno(o.di('chat')[0])), true);
  assert.equal(delleP(t, segno(o.di('chat')[1])), false, 'Marta resta');
  assert.equal(delleP(t, segno(o.di('chat_raw')[0])), true);
});

test('chi e\' nuovo aspetta: tolto in quei secondi, a schermo non ci arriva mai', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { effetti, alert } = scena(), ch = canale({ chatOverlay: { attivo: true } }), o = overlay(effetti, ch);
  const nuovo = { esordio: { nuovo: true, prima: [] } };
  alert.onChat(ch, riga(nuovo));
  alert.onChat(ch, riga({ user: 'timida', display: 'Timida', userId: '3', id: 'm3', ...nuovo }));
  alert.onChat(ch, riga({ user: 'marta', userId: '1', id: 'm2', esordio: { nuovo: false, prima: [] } }));
  assert.deepEqual(o.di('chat').map((x) => x.mid), ['m2'], 'chi e\' di casa compare subito');
  t.mock.timers.tick(2900);
  alert.onTolto(ch, tolto({ tipo: 'cancellato', id: 'm1' }));
  t.mock.timers.tick(200);
  assert.deepEqual(o.di('chat').map((x) => x.mid), ['m2', 'm3']);
  t.mock.timers.tick(60_000);
  assert.equal(o.di('chat').length, 2, 'il messaggio tolto non torna');
});

test('l\'attesa la sceglie lo streamer: tutti, nessuno, quanti secondi; lui non aspetta mai', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { effetti, alert } = scena();
  const quando = (chatOverlay, msg) => {
    const ch = canale({ chatOverlay: { attivo: true, ...chatOverlay } }), o = overlay(effetti, ch);
    alert.onChat(ch, riga(msg));
    for (let s = 0; s <= 20; s++) { if (o.di('chat').length) return s; t.mock.timers.tick(1000); }
    return -1;
  };
  const nuovo = { esordio: { nuovo: true, prima: [] } };
  assert.equal(quando({}, nuovo), 3);
  assert.equal(quando({}, {}), 0);
  assert.equal(quando({ attesa: 'tutti', attesaSec: 6 }, {}), 6);
  assert.equal(quando({ attesa: 'no' }, nuovo), 0);
  assert.equal(quando({ attesa: 'tutti', attesaSec: 99 }, {}), 15);
  assert.equal(quando({ attesa: 'tutti' }, { isBroadcaster: true }), 0);
});

test('il bannato lascia il posto di ultimo follower a quello di prima; una pausa no', () => {
  const { effetti, alert } = scena(), ch = canale(), o = overlay(effetti, ch);
  const follow = (nome) => alert.onEvent({ channel: ch, type: 'channel.follow', data: { user_name: nome, user_login: nome.toLowerCase() } });
  const ultimo = () => o.di('widget').at(-1).valore;
  follow('Marta'); follow('Spammone');
  assert.equal(ultimo(), 'Spammone');
  alert.onTolto(ch, tolto({ tipo: 'timeout', user: 'spammone', durata: 60 }));
  alert.onTolto(ch, tolto({ tipo: 'cancellato', id: 'm1', user: 'spammone' }));
  assert.equal(ultimo(), 'Spammone');
  alert.onTolto(ch, tolto({ tipo: 'ban', user: 'spammone' }));
  assert.equal(ultimo(), 'Marta');
  assert.equal(streamers.get(ch).settings.overlayStato.ultimoFollower, 'Marta', 'e resta scritto');
  alert.onTolto(ch, tolto({ tipo: 'ban', user: 'marta' }));
  assert.equal(ultimo(), '', 'senza nessuno prima, il posto resta vuoto');
  const vecchio = canale({ overlayStato: { ultimoFollower: 'Spammone', goals: { g1: 3 } } }), ov = overlay(effetti, vecchio);
  alert.onTolto(vecchio, tolto({ tipo: 'ban', user: 'spammone' }));
  assert.equal(ov.di('widget').at(-1).valore, '', 'vale anche per un nome scritto prima dell\'elenco');
  assert.deepEqual(streamers.get(vecchio).settings.overlayStato.goals, { g1: 3 }, 'il resto dello stato non si tocca');
});

test('l\'avviso di un follow porta il nome d\'accesso, per toglierlo dalla fila se arriva il ban', () => {
  const { effetti, alert } = scena(), ch = canale({ alerts: { attivo: true, follow: { attivo: true } } }), o = overlay(effetti, ch);
  alert.onEvent({ channel: ch, type: 'channel.follow', data: { user_name: 'Spammone', user_login: 'spammone' } });
  assert.equal(o.di('alert')[0].chi, 'spammone');
});

test('un overlay che perde la linea sa al ritorno cosa e\' stato tolto intanto, e non per sempre', () => {
  const { effetti, alert } = scena(), ch = canale();
  alert.onTolto(ch, tolto({ tipo: 'ban', user: 'spammone' }));
  assert.equal(overlay(effetti, ch).di('chat_tolta').length, 1);
  effetti.emitDuraturo(ch, { tipo: 'chat_tolta', cosa: 'vuota' }, { ora: Date.now() - 11 * 60_000 });
  assert.equal(overlay(effetti, ch).di('chat_tolta').length, 1, 'dopo dieci minuti non si racconta piu\'');
});

test('la pagina Pew: via dalle righe tenute e da chi la sta guardando', () => {
  const chat = creaChatColpi(), visti = [];
  chat.apri('casa', { write: (r) => visti.push(JSON.parse(r.slice(6))) });
  chat.messaggio('casa', rigaDi(riga())); chat.messaggio('casa', rigaDi(riga({ user: 'marta', id: 'm2' })));
  chat.togli('casa', tolto({ tipo: 'ban', user: 'spammone' }));
  assert.deepEqual(chat.ultime('casa').map((r) => r.id), ['m2'], 'chi arriva adesso non la vede');
  assert.equal(visti.at(-1).tipo, 'chat_tolta');
});

test('il bot non riprende quello che e\' stato tolto', () => {
  const mo = new Momenti(), t0 = Date.now() - 80_000;
  mo.osserva('casa', { ts: t0, user: 'spammone', testo: 'qualcuno sa come si compra una casa?', id: 'm1' });
  assert.equal(mo._stato('casa').domande.size, 1);
  mo.togli('casa', tolto({ tipo: 'cancellato', id: 'm1' }));
  assert.equal(mo._stato('casa').domande.size, 0);
  assert.equal(mo._stato('casa').righe.length, 0);
});

test('Kick racconta bandi e pause; i messaggi tolti da noi li raccontiamo noi', async () => {
  const p = (expires_at) => ({ banned_user: { user_id: 9, username: 'Spammone' }, moderator: { user_id: 1, username: 'mod' }, metadata: { created_at: '2026-12-23T20:00:00Z', expires_at } });
  const ban = daEvento('moderation.banned', p(null), { canale: 'casa' }), pausa = daEvento('moderation.banned', p('2026-12-23T20:10:00Z'), { canale: 'casa' });
  assert.deepEqual([ban.tipo, ban.cosa, ban.utente, ban.utenteId], ['tolto', 'ban', 'Spammone', '9']);
  assert.deepEqual([pausa.cosa, pausa.durata], ['timeout', 600]);
  assert.ok(K.EVENTI.some((e) => e.name === 'moderation.banned'), 'e a quell\'evento ci si iscrive');

  const ch = canale(), io = Object.create(BotManager.prototype), visti = [];
  io.alerts = { onTolto: (l, t) => visti.push([l, t.piattaforma, t.cosa, t.uid]) };
  await io.eventoEsterno({ ...ban, channel: ch });
  assert.deepEqual(visti, [[ch, 'kick', 'ban', '9']]);

  const detti = [];
  K.quandoToglie((c, ev) => detti.push([c, ev.tipo, ev.id]));
  const senza = await K.moderatoreKick.deleteMessage(ch, 'abc');
  assert.equal(senza.ok, false);
  assert.deepEqual(detti, [], 'un messaggio che Kick non ha tolto non si toglie dagli schermi');
  K.salvaToken(ch, { accessToken: 'tok', refreshToken: '', scopes: [...SCOPE, ...SCOPE_MOD], expiresAt: Date.now() + 3_600_000 }, '123');
  const vera = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, status: 200, headers: new Headers(), text: async () => '{}', json: async () => ({}) });
  try {
    assert.equal((await K.moderatoreKick.deleteMessage(ch, 'abc')).ok, true);
    await K.moderatoreKick.timeoutUser(ch, '9', 60);
  } finally { globalThis.fetch = vera; }
  assert.deepEqual(detti.map((d) => d.slice(0, 2)), [[ch, 'cancellato'], [ch, 'timeout']], 'quelli tolti si\'');
  K.quandoToglie(null);
});

test('YouTube: la lapide di un messaggio e chi viene bandito', () => {
  assert.deepEqual(daRimozione({ id: 'y1', snippet: { type: 'tombstone' } }), { piattaforma: 'youtube', tipo: 'cancellato', id: 'y1' });
  const b = (x) => daRimozione({ id: 'z', snippet: { type: 'userBannedEvent', userBannedDetails: { bannedUserDetails: { channelId: 'UC1' }, ...x } } });
  assert.deepEqual(b({ banType: 'permanent' }), { piattaforma: 'youtube', tipo: 'ban', userId: 'UC1', durata: 0 });
  assert.deepEqual(b({ banType: 'temporary', banDurationSeconds: '300' }), { piattaforma: 'youtube', tipo: 'timeout', userId: 'UC1', durata: 300 });
  assert.equal(daRimozione({ id: 'x', snippet: { type: 'textMessageEvent' } }), null);
  assert.deepEqual(canaliDi([{ snippet: { type: 'userBannedEvent' }, authorDetails: { channelId: 'MOD' } }]), [], 'il mod che ha agito non costa una richiesta');
});

test('dalla chat di Twitch a tutti gli schermi, anche se uno e\' rotto', () => {
  const io = Object.create(BotManager.prototype), dove = [];
  io.alerts = { onTolto: () => { throw new Error('rotto'); } };
  io.colpiChat = { togli: () => dove.push('pew') };
  io._momenti = { togli: () => dove.push('momenti') };
  io.toltoDallaChat('casa', { channel: 'casa', user: 'spammone', tipo: 'ban', durata: 0 });
  io.toltoDallaChat('casa', { tipo: 'cancellato' });
  assert.deepEqual(dove, ['pew', 'momenti']);
});
