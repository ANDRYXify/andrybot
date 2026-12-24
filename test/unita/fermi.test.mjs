// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUELLO CHE E' FERMO SI DICE: l'elenco (features/fermi.js), la campanella, e lo
// spam che il bot riconosce su Kick senza poterlo togliere (features/inerme.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';
import { fermi, superate, difeseAccese, LASCIABILI } from '../../src/features/fermi.js';

const casa = cartellaUsaEGetta('andrybot-fermi-');
const { streamers, notificheDb } = await import('../../src/db.js');
const { BotManager } = await import('../../src/bot.js');
const { AntiBot } = await import('../../src/features/antibot.js');
const { rispondi } = await import('../../src/features/cosa-manca.js');
const notifiche = await import('../../src/features/notifiche.js');
const K = await import('../../src/kick/api.js');
const { SCOPE, SCOPE_MOD } = await import('../../src/kick/auth.js');
process.on('exit', () => casa.pulisci());

const SANO = { twitch: true, permessiOk: true, chatScollegata: false, difese: true, twitchModera: true, kick: true, kickModera: true, kickScrive: true, youtubeChat: true, youtubePermesso: true };
const ids = (f, r) => fermi(f, r).map((x) => x.id);

test('se tutto lavora non si dice niente, e quello che non si sa non accende niente', () => {
  assert.deepEqual(ids(SANO), []);
  assert.deepEqual(ids({}), []);
  assert.deepEqual(ids({ ...SANO, kickModera: undefined, kickScrive: undefined, twitchModera: undefined }), []);
});

test('ogni cosa ferma si accende per la sua ragione', () => {
  assert.deepEqual(ids({ ...SANO, kickModera: false }), ['difesa-kick']);
  assert.deepEqual(ids({ ...SANO, kickModera: false, kick: false }), [], 'senza Kick collegato non manca niente');
  assert.deepEqual(ids({ ...SANO, kickModera: false, difese: false }), [], 'le difese le ha spente lo streamer');
  assert.deepEqual(ids({ ...SANO, twitchModera: false }), ['difesa-twitch']);
  assert.deepEqual(ids({ ...SANO, permessiOk: false, twitchModera: false }), ['permessi'], 'mancano tutti: si dice una volta sola');
  assert.deepEqual(ids({ ...SANO, twitch: false, permessiOk: false, twitchModera: false }), [], 'un canale nato su Kick non ha i permessi di Twitch');
  assert.deepEqual(ids({ ...SANO, chatScollegata: true, kickScrive: false, youtubePermesso: false }), ['chat', 'kick-voce', 'youtube-chat']);
});

test('la difesa da chi vende visualizzazioni e\' accesa di serie, e conta', () => {
  assert.equal(difeseAccese({}), true);
  assert.equal(difeseAccese({ antibot: { vendita: false } }), false);
  assert.equal(difeseAccese({ antibot: { vendita: false }, antispam: { attivo: true } }), true);
});

test('«va bene cosi\'» vale per le difese, non per un bot fuori dalla chat; e scade quando la cosa si sistema', () => {
  const r = rispondi({}, 'difesa-kick', 'mai');
  assert.deepEqual(r, { 'difesa-kick': { mai: true } });
  assert.deepEqual(ids({ ...SANO, kickModera: false }, r), []);
  assert.equal(rispondi({}, 'chat', 'mai'), null);
  assert.deepEqual(ids({ ...SANO, chatScollegata: true }, { chat: { mai: true } }), ['chat']);
  assert.deepEqual(superate({ ...SANO, kickModera: false }, r), []);
  assert.deepEqual(superate(SANO, r), ['difesa-kick'], 'permesso dato: se si perde di nuovo, lo si ridice');
  assert.ok(LASCIABILI.every((id) => id.startsWith('difesa-')));
});

test('nella campanella viene per prima, e solo dal proprietario', () => {
  const f = fermi({ ...SANO, kickModera: false });
  assert.deepEqual(notifiche.attese('tizia', { permesso: { area: 'saluti' }, fermi: f })[0], { tipo: 'fermo', quante: 1, id: 'difesa-kick', lascia: true });
  assert.deepEqual(notifiche.attese('tizia', { proprietario: false, fermi: f }).filter((a) => a.tipo === 'fermo'), []);
});

// Il giro vero di un messaggio, su un canale con Kick collegato senza moderazione.
const TOK = (scopes) => ({ accessToken: 't', refreshToken: '', scopes, expiresAt: Date.now() + 3_600_000 });
const canale = (nome, settings = {}, scopes = SCOPE) => { streamers.upsertApproved(nome, nome, '1'); streamers.setSettings(nome, settings); K.salvaToken(nome, TOK(scopes), '9'); return nome; };
const bot = () => {
  const b = Object.create(BotManager.prototype);
  b.helix = null; b._kickVisto = new Map(); b.passati = [];
  b.antibot = new AntiBot({ kick: K.moderatoreKick, say() {} });
  b._elaboraMessaggio = (l, m) => b.passati.push(m.text);
  return b;
};
let n = 0;
const scrive = (b, ch, text, chi = 'venditore' + (++n)) => b._gestisciMessaggio(ch, { channel: ch, piattaforma: 'kick', id: 'm' + (++n), user: chi, display: chi, userId: String(1000 + n), text }, () => {}, () => {});
const dette = (ch) => notificheDb.elenco(ch).filter((r) => r.gruppo === 'antispamkick');
const VENDE = 'Cheap viewers and followers on streamboo .com ( remove the space ) @bella';

test('senza il permesso di Kick: chi vende viewer si riconosce, il bot non gli risponde, e lo streamer lo sa', async () => {
  const b = bot(), ch = canale('kick.fermo');
  await scrive(b, ch, VENDE);
  assert.deepEqual(b.passati, [], 'il bot non ci risponde');
  const [r] = dette(ch);
  assert.ok(r, 'e lo streamer lo sa');
  assert.match(r.titolo, /Su Kick lo spam passa/);
  assert.equal(r.vai, '/auth/kick?mod=1', 'col tasto che rimedia');
  await scrive(b, ch, VENDE);
  assert.equal(dette(ch).length, 1, 'una riga, non una per messaggio');
  await scrive(b, ch, 'ciao a tutti, come va la partita?');
  assert.deepEqual(b.passati, ['ciao a tutti, come va la partita?'], 'gli altri passano come sempre');
});

test('anche l\'antispam acceso lo dice, e chi ha scelto «va bene cosi\'» non riceve niente', async () => {
  const b = bot(), ch = canale('kick.link', { antispam: { attivo: true, link: true, linkTier: 'sub' } });
  await scrive(b, ch, 'guardate qui https://esempio.biz');
  assert.equal(dette(ch).length, 1);
  assert.deepEqual(b.passati, []);
  const zitto = canale('kick.zitto', { avvisi: { 'difesa-kick': { mai: true } } });
  await scrive(b, zitto, VENDE);
  assert.equal(dette(zitto).length, 0);
});

test('col permesso, ma Kick dice di no: si dice con le parole giuste', async () => {
  const ch = canale('kick.rifiuta', {}, [...SCOPE, ...SCOPE_MOD]), b = bot();
  const no = async () => ({ ok: false, motivo: 'errore Kick' });
  b.antibot = new AntiBot({ kick: { deleteMessage: no, timeoutUser: no, banUser: no }, say() {} });
  await scrive(b, ch, VENDE);
  const [r] = dette(ch);
  assert.match(r?.titolo || '', /Kick non mi ha fatto togliere/);
});
