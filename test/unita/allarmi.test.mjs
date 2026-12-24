// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// GLI AVVISI CHE NON PARTIVANO: la copia del backup fuori dal server (firma
// AWS V4, provata sugli esempi pubblicati da AWS), gli allarmi all'amministratore
// detti una volta all'inizio e una alla fine, l'annuncio di una diretta che il
// bot spento non aveva visto, e Telegram che ritenta come Discord.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-allarmi-');
const { recapiti, tgConf, tgDest, dirette } = await import('../../src/db.js');
const fuori = await import('../../src/backup-fuori.js');
const allarmi = await import('../../src/allarmi.js');
const { erroreTelegram, dopoErrore } = await import('../../src/features/recapiti.js');
const { BotManager } = await import('../../src/bot.js');
const veroFetch = globalThis.fetch;
test.after(() => { globalThis.fetch = veroFetch; casa.pulisci(); });

// ── la firma: gli esempi di AWS, non un nostro calcolo ─────────────────────
test('ROSSA: la firma V4 coincide con gli esempi pubblicati da AWS', () => {
  const S = 'wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY';
  assert.equal(fuori.chiaveDiFirma(S, '20120215', 'us-east-1', 'iam').toString('hex'), 'f4780e2d9f65fa895f9c67b32ce1baf0b0d8a43505a000a1a9e090d414db404d');
  assert.equal(fuori.chiaveDiFirma(S, '20150830', 'us-east-1', 'iam').toString('hex'), 'c4afb1cc5771d871763a393e44b703571b55cc28424d1a5e86da6ed3c154a4b9');
  const h = fuori.firma({ metodo: 'GET', host: 'iam.amazonaws.com', percorso: '/', query: 'Action=ListUsers&Version=2010-05-08',
    header: { 'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8' }, chiave: 'AKIDEXAMPLE', segreto: S, regione: 'us-east-1', servizio: 'iam', ora: new Date('2015-08-30T12:36:00Z') });
  assert.match(h.authorization, /Signature=5d672d79c15b13162d9279b0855cfba6789a8edb4c82c400e06b5924a6f2b5d7$/);
});

test('la copia fuori manda la busta cosi\' com\'e\', firmata, e senza configurazione non manda niente', async () => {
  assert.equal(fuori.confDaAmbiente({}), null);
  assert.equal(fuori.confDaAmbiente({ BACKUP_FUORI_URL: 'http://non-sicuro', BACKUP_FUORI_CHIAVE: 'k', BACKUP_FUORI_SEGRETO: 's' }), null, 'solo https');
  const conf = fuori.confDaAmbiente({ BACKUP_FUORI_URL: 'https://fsn1.your-objectstorage.com/copie/', BACKUP_FUORI_CHIAVE: 'K', BACKUP_FUORI_SEGRETO: 'S', BACKUP_FUORI_REGIONE: 'fsn1' });
  const visti = [];
  const fetchFn = async (u, o) => { visti.push({ u: String(u), o }); return { ok: true, status: 200 }; };
  const busta = Buffer.from('busta cifrata');
  const r = await fuori.mandaFuori(conf, 'andrybot-2026.db.cif', busta, { ora: new Date('2026-12-10T00:00:00Z'), fetchFn });
  assert.deepEqual(r, { ok: true, nome: 'andrybot-2026.db.cif' });
  assert.equal(visti[0].u, 'https://fsn1.your-objectstorage.com/copie/andrybot-2026.db.cif');
  assert.equal(visti[0].o.method, 'PUT');
  assert.equal(visti[0].o.body, busta, 'esce la busta, non un\'altra cosa');
  assert.match(visti[0].o.headers.authorization, /^AWS4-HMAC-SHA256 Credential=K\/20261210\/fsn1\/s3\/aws4_request, SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/);
  const no = await fuori.mandaFuori(conf, 'x', busta, { fetchFn: async () => ({ ok: false, status: 403 }) });
  assert.deepEqual(no, { ok: false, errore: 'lo spazio esterno ha risposto 403' });
  assert.deepEqual(await fuori.mandaFuori(null, 'x', busta, { fetchFn }), { ok: false, errore: 'non configurata' });
});

// ── gli allarmi: una volta all'inizio, una alla fine ───────────────────────
test('ROSSA: un guasto si dice una volta quando comincia e una quando finisce', async () => {
  const detti = [];
  const avvisa = async (m) => { detti.push(m.oggetto); };
  assert.equal(await allarmi.allarme('prova-guasto', { oggetto: 'si rompe', testo: 'x' }, { avvisa }), true);
  assert.equal(await allarmi.allarme('prova-guasto', { oggetto: 'si rompe', testo: 'x' }, { avvisa }), false, 'il secondo giro col guasto ancora aperto tace');
  assert.ok(allarmi.aperto('prova-guasto'));
  assert.equal(await allarmi.rientro('prova-guasto', { oggetto: 'tornato', testo: 'y' }, { avvisa }), true);
  assert.equal(await allarmi.rientro('prova-guasto', { oggetto: 'tornato', testo: 'y' }, { avvisa }), false);
  assert.deepEqual(detti, ['⚠️ SocialBot: si rompe', '✅ SocialBot: tornato']);
});

test('l\'esito dell\'aggiornamento diventa allarme quando serve, e uno per giro', () => {
  const T = Date.parse('2026-12-10T12:00:00Z');
  const g = allarmi.giudicaAggiornamento({ esito: 'tornato indietro', quando: T, motivo: 'il collaudo e\' rosso' }, T);
  assert.equal(g.apri.chiave, 'aggiorna-' + T, 'ogni giro tornato indietro e\' un allarme suo');
  assert.match(g.apri.testo, /collaudo/);
  // dice chi l'ha lanciato e quale versione: un giro a mano non e' «automatico»
  assert.match(allarmi.giudicaAggiornamento({ esito: 'tornato indietro', quando: T, come: 'a mano', bot: { da: 'ccd5088', a: 'aad58236ebd7' } }, T).apri.testo, /^L'aggiornamento lanciato a mano \(bot aad5823\) è tornato indietro/);
  assert.match(allarmi.giudicaAggiornamento({ esito: 'fermo', quando: T, come: 'da solo', bot: { da: '', a: '' } }, T).apri.testo, /^L'aggiornamento automatico è fermo/);
  assert.equal(allarmi.giudicaAggiornamento({ esito: 'aspetta una diretta', quando: T }, T + 3600_000).apri, null, 'aspettare un po\' e\' normale');
  assert.equal(allarmi.giudicaAggiornamento({ esito: 'aspetta una diretta', quando: T }, T + allarmi.ATTESA_MAX_MS + 1).apri.chiave, 'aggiorna-attesa', 'aspettare per sempre no');
  assert.equal(allarmi.giudicaAggiornamento({ esito: 'aggiornato', quando: T }, T).chiudi, 'aggiorna-attesa', 'e quando arriva, l\'attesa rientra');
  assert.deepEqual(allarmi.giudicaAggiornamento(null, T), { apri: null, chiudi: null });
  // ogni giro riscrive «quando»: l'attesa si conta dal primo rinvio
  assert.equal(allarmi.giudicaAggiornamento({ esito: 'aspetta una diretta', quando: T + allarmi.ATTESA_MAX_MS, rimandatoDa: T }, T + allarmi.ATTESA_MAX_MS + 1).apri.chiave, 'aggiorna-attesa', 'un giro appena fatto non azzera l\'attesa');
  assert.equal(allarmi.giudicaAggiornamento({ esito: 'aspetta una diretta', quando: T + allarmi.ATTESA_MAX_MS, rimandatoDa: T + 3600_000 }, T + allarmi.ATTESA_MAX_MS + 1).apri, null);
});

// ── Telegram: cosa si ritenta e cosa no ────────────────────────────────────
test('ROSSA: un errore di rete si ritenta, un bot cacciato no, «retry after» aspetta quanto chiede', () => {
  const rec = { tentativi: 0, ts: 1000 };
  assert.ok(dopoErrore(rec, erroreTelegram({ errore: 'Telegram non risponde (timeout)' }), 1000).prossimo, 'la rete torna');
  assert.equal(dopoErrore(rec, erroreTelegram({ errore: 'Forbidden: bot was kicked from the group chat' }), 1000).perso, true, 'un bot cacciato resta cacciato');
  assert.equal(dopoErrore(rec, erroreTelegram({ errore: 'Bad Request: chat not found' }), 1000).perso, true);
  assert.ok(dopoErrore(rec, erroreTelegram({ errore: 'Too Many Requests: retry after 90' }), 1000).prossimo >= 1000 + 90_000, 'si aspetta almeno quello che Telegram chiede');
});

test('ROSSA: un avviso Telegram non arrivato si ritenta e, arrivato, si segna', async () => {
  const CH = 'canaletg';
  tgConf.set(CH, { token: '123:finto', attivo: true });
  const dest = tgDest.aggiungi({ channel: CH, chatId: '-100', titolo: 'Gruppo', eventi: '' });
  const t = tgDest.get(CH, dest?.id ?? dest);
  const persi = [];
  const finto = { _avvisaPerso: (...a) => persi.push(a) };
  finto._dopoErroreTelegram = BotManager.prototype._dopoErroreTelegram.bind(finto);
  const ora = Date.now();
  const rec = recapiti.nuovo({ channel: CH, trasporto: 'telegram', destId: t.id, streamer: CH, piattaforma: 'twitch', diretta: 'd1', dati: { testo: 'In diretta!' }, ora });
  finto._dopoErroreTelegram(rec, { ok: false, errore: 'errore di rete' }, t, ora);
  assert.equal(recapiti.get(rec.id).stato, 'attesa', 'non e\' perso: si ritenta');
  const mandati = [];
  globalThis.fetch = async (url, o) => { mandati.push(JSON.parse(o.body)); return new Response(JSON.stringify({ ok: true, result: { message_id: 55 } }), { status: 200 }); };
  try {
    const ok = await BotManager.prototype._consegnaTelegram.call(finto, recapiti.get(rec.id), t, tgConf.get(CH));
    assert.equal(ok, true);
  } finally { globalThis.fetch = veroFetch; }
  assert.equal(mandati[0].text, 'In diretta!', 'si rimanda lo stesso testo');
  assert.equal(recapiti.get(rec.id).stato, 'mandato');
  assert.equal(recapiti.get(rec.id).msg_id, '55');

  const rec2 = recapiti.nuovo({ channel: CH, trasporto: 'telegram', destId: t.id, streamer: CH, piattaforma: 'twitch', diretta: 'd2', dati: { testo: 'x' }, ora });
  finto._dopoErroreTelegram(rec2, { ok: false, errore: 'Forbidden: bot was kicked from the group chat' }, t, ora);
  assert.equal(recapiti.get(rec2.id).stato, 'perso');
  assert.equal(persi.length, 1, 'e chi l\'aveva mandato lo viene a sapere');
});

// ── la diretta cominciata a bot spento ─────────────────────────────────────
test('ROSSA: il primo sguardo a una diretta gia\' in corso la annuncia, ma solo se non era gia\' annunciata', async () => {
  const chiamate = [];
  const finto = {
    _statoDiretta: new Map(), _liveState: new Map(),
    _scriviInOnda() {}, syncChannels: async () => {}, _dispatchEvent() { chiamate.push('evento'); },
    _annunciaTwitch: async (ch, data, opz) => { chiamate.push(['annuncia', ch, opz]); return {}; },
    _storiaDellaDiretta: async () => { chiamate.push('storia'); },
    _reagisciAllaDiretta() {}, _setLiveAltrove() {}, _inOndaAltrove: () => [], _attivitaRiparte: () => false,
  };
  BotManager.prototype._setLive.call(finto, 'ripartito', true, { started_at: new Date().toISOString(), id: 's1' }, 'giro');
  assert.deepEqual(chiamate, [['annuncia', 'ripartito', { soloConId: true }]], 'l\'avviso si', 'ma niente eventi, alert o storia rifatti');

  // la regola del «soloConId»: senza l'id della diretta non si sa se era gia' annunciata, e si tace
  let annunciate = 0;
  const conHelix = (stream) => ({ helix: { getStream: async () => stream, getChannelInfo: async () => null }, annunciaDiretta: async () => { annunciate++; return { inviati: 1 }; } });
  const senzaId = await BotManager.prototype._annunciaTwitch.call(conHelix({ title: 'x', user_id: '1' }), 'ripartito', null, { soloConId: true });
  assert.equal(senzaId.senzaId, true);
  assert.equal(annunciate, 0);
  await BotManager.prototype._annunciaTwitch.call(conHelix({ title: 'x', user_id: '1', id: 's1' }), 'ripartito', null, { soloConId: true });
  assert.equal(annunciate, 1, 'con l\'id si passa ad annunciaDiretta, che sa se era gia\' stata annunciata (dirette.gia)');
  dirette.segna('ripartito', 'twitch', 's1');
  assert.equal(dirette.gia('ripartito', 'twitch', 's1'), true);
});
