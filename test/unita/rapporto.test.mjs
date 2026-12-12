// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL RAPPORTO DI FINE DIRETTA: la sessione in memoria (picco e media), la
// raccolta dal database nella finestra della diretta, il testo con le sole
// righe che hanno qualcosa da dire.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('andrybot-rapporto-');
const { db, streamers, memory, presenze: store } = await import('../../src/db.js');
const r = await import('../../src/features/rapporto.js');
process.on('exit', () => usaEGetta.pulisci());

const CH = 'canale';
const MIN = 60_000;
const T0 = Date.parse('2026-09-17T20:00:00Z');
streamers.upsertApproved(CH, 'Canale');

test('la sessione: apre, conta i giri, chiude con picco, media e durata; ripartito a meta\' riparte dalle presenze', () => {
  assert.equal(r.chiudi(CH), null, 'senza sessione niente rapporto');
  r.apri(CH, { ora: T0, inizio: T0 - 3 * MIN });
  r.osservaGiro(CH, { spettatori: 10, ora: T0 + 5 * MIN });
  r.osservaGiro(CH, { spettatori: 40, ora: T0 + 10 * MIN });
  r.osservaGiro(CH, { spettatori: 'boh', ora: T0 + 15 * MIN });
  const c = r.chiudi(CH, { ora: T0 + 120 * MIN });
  assert.equal(c.inizio, T0 - 3 * MIN); assert.equal(c.durataMs, 123 * MIN); assert.equal(c.picco, 40); assert.equal(c.media, 25); assert.equal(c.giri, 2);
  assert.equal(r.aperta(CH), false);
  store.setDiretta(CH, { corrente: 'd9', corrente_ts: T0 + 200 * MIN, precedente: '', ultimo_tick: T0 + 205 * MIN });
  r.osservaGiro(CH, { spettatori: 7, ora: T0 + 210 * MIN });
  const c2 = r.chiudi(CH, { ora: T0 + 260 * MIN });
  assert.equal(c2.inizio, T0 + 200 * MIN, 'l\'inizio lo ricordano le presenze');
  assert.equal(c2.picco, 7);
});

test('le categorie si contano nello stesso giro degli spettatori, e solo nei giri buoni', () => {
  r.apri(CH, { ora: T0, inizio: T0 });
  r.osservaGiro(CH, { spettatori: 10, categoria: 'Just Chatting', ora: T0 + MIN });
  r.osservaGiro(CH, { spettatori: 12, categoria: 'Minecraft', ora: T0 + 2 * MIN });
  r.osservaGiro(CH, { spettatori: 14, categoria: '  Minecraft ', ora: T0 + 3 * MIN });
  r.osservaGiro(CH, { spettatori: 'boh', categoria: 'Minecraft', ora: T0 + 4 * MIN });
  r.osservaGiro(CH, { spettatori: 9, categoria: '', ora: T0 + 5 * MIN });
  r.osservaGiro(CH, { spettatori: 9, categoria: '__proto__', ora: T0 + 6 * MIN });
  const c = r.chiudi(CH, { ora: T0 + 10 * MIN });
  assert.equal(c.giri, 5);
  assert.deepEqual(c.categorie, [{ nome: 'Minecraft', giri: 2 }, { nome: 'Just Chatting', giri: 1 }, { nome: '__proto__', giri: 1 }],
    'un giro senza spettatori validi non conta, uno senza categoria conta solo per gli spettatori, e un nome e\' solo un nome');
});

test('la raccolta legge la finestra giusta: chat, eventi, presenze, clip, donazioni', () => {
  const da = T0, a = T0 + 60 * MIN;
  memory.logMessage(CH, 'marco', 'Marco', 'ciao', false, da + MIN);
  memory.logMessage(CH, 'marco', 'Marco', 'ancora', false, da + 2 * MIN);
  memory.logMessage(CH, 'giada', 'Giada', 'ehi', false, da + 3 * MIN);
  memory.logMessage(CH, 'fuori', 'Fuori', 'prima', false, da - 10 * MIN);
  memory.logMessage(CH, '[evento]', '', 'channel.follow {"user_login":"x"}', true, da + 4 * MIN);
  memory.logMessage(CH, '[evento]', '', 'channel.follow {"user_login":"y"}', true, da + 5 * MIN);
  // tre abbonamenti regalati su Twitch: arrivano uno per uno, piu' la raffica
  // che li annuncia; su Kick arriva solo la raffica
  for (let i = 0; i < 3; i++) memory.logMessage(CH, '[evento]', '', 'channel.subscribe {"is_gift":true}', true, da + 6 * MIN);
  memory.logMessage(CH, '[evento]', '', 'channel.subscription.gift {"total":3}', true, da + 7 * MIN);
  memory.logMessage(CH, '[evento]', '', 'channel.subscription.gift {"total":2,"piattaforma":"kick"}', true, da + 7 * MIN);
  memory.logMessage(CH, '[evento]', '', 'channel.raid {"viewers":35}', true, da + 8 * MIN);
  memory.logMessage(CH, '[evento]', '', 'channel.follow {"user_login":"tardi"}', true, a + MIN);
  db.prepare('INSERT INTO clips (channel, clip_id, url, reason, ts) VALUES (?,?,?,?,?)').run(CH, 'c1', 'u', 'hype', da + 9 * MIN);
  db.prepare('INSERT INTO clips (channel, clip_id, url, reason, ts) VALUES (?,?,?,?,?)').run(CH, 'c0', 'u', 'hype', da - MIN);
  db.prepare("INSERT INTO donazioni (id, login, fonte, stato, importo, valuta, nome, messaggio, created_at, pagata_at) VALUES (?,?,?,?,?,?,?,?,?,?)").run('stripe:1', CH, 'stripe', 'pagata', 500, 'EUR', 'a', '', da, da + 10 * MIN);
  db.prepare("INSERT INTO donazioni (id, login, fonte, stato, importo, valuta, nome, messaggio, created_at, pagata_at) VALUES (?,?,?,?,?,?,?,?,?,?)").run('stripe:2', CH, 'stripe', 'pagata', 1000, 'EUR', 'b', '', da, da + 11 * MIN);
  db.prepare("INSERT INTO donazioni (id, login, fonte, stato, importo, valuta, nome, messaggio, created_at, pagata_at) VALUES (?,?,?,?,?,?,?,?,?,?)").run('stripe:3', CH, 'stripe', 'attesa', 7000, 'EUR', 'c', '', da, 0);
  store.setDiretta(CH, { corrente: 'd1', corrente_ts: da, precedente: '', ultimo_tick: a });
  store.set(CH, 'marco', { dirette: 5, serie: 5, record: 5, ultima: 'd1', ultima_ts: da + 10 * MIN, prima_ts: da - 30 * 86_400_000 });
  store.set(CH, 'giada', { dirette: 1, serie: 1, record: 1, ultima: 'd1', ultima_ts: da + 10 * MIN, prima_ts: da + 3 * MIN });
  store.set(CH, 'assente', { dirette: 2, serie: 0, record: 2, ultima: 'd0', ultima_ts: da - 86_400_000, prima_ts: da - 86_400_000 });
  const d = r.raccogli(CH, { inizio: da, fine: a });
  assert.equal(d.messaggi, 3); assert.equal(d.persone, 2);
  assert.deepEqual(d.top, [{ user: 'Marco', n: 2 }, { user: 'Giada', n: 1 }]);
  assert.equal(d.follow, 2, 'il follow fuori finestra non conta');
  assert.equal(d.sub, 5, 'tre regalati su Twitch contati una volta, due su Kick'); assert.equal(d.regali, 5);
  assert.equal(d.raid, 1); assert.equal(d.raidSpettatori, 35);
  assert.equal(d.presenti, 2); assert.equal(d.primeVolte, 1);
  assert.equal(d.clip, 1);
  assert.equal(d.donazioni, 2); assert.equal(d.donazioniCent, 1500);
  assert.deepEqual(d.clipElenco, [{ id: 'c1', url: 'u', motivo: 'hype', ts: da + 9 * MIN }],
    'la clip fuori finestra non entra, e l\'id viene con lei: senza, il titolo non si potrebbe nemmeno chiedere');
  const t = r.testo({ durataMs: 134 * MIN, picco: 48, media: 31, giri: 20, ...d });
  assert.equal(t, [
    '<b>È arrivato un raid, con 35 persone al seguito.</b>',
    'Sei stato in onda 2h 14m, e in chat sono passate 2 persone.',
    'Spettatori: picco 48, in media 31',
    'Chat: 3 messaggi da 2 persone',
    'Più attivi: Marco (2), Giada (1)',
    'Nuovi follower: 2 · Sub: 5 (5 regalati) · Raid: 1 (35 spettatori)',
    'Presenti: 2, di cui 1 alla prima volta',
    'Clip: 1 · Donazioni: 2 (15,00 €)',
    '<a href="u">hype</a>',
  ].join('\n'));
  const vuoto = r.testo({ durataMs: 5 * MIN, giri: 0, messaggi: 0, persone: 0, top: [], follow: 0, sub: 0, regali: 0, raid: 0 });
  assert.equal(vuoto, '<b>Diretta tranquilla.</b>\nSei stato in onda 5m, e in chat sono passate 0 persone.\nChat: 0 messaggi da 0 persone\nNuovi follower: 0 · Sub: 0', 'senza spettatori misurati e senza extra, niente righe vuote');
  assert.equal(r.testo({ durataMs: 0, top: [{ user: '<b>x', n: 1 }] }).includes('&lt;b&gt;x'), true, 'il nome non rompe l\'HTML di Telegram');
});

test('si spegne dalle impostazioni, e di serie e\' acceso', () => {
  const QUANDO = { quando: 'attivita', pausaMin: 10, minimoMin: 2, riannuncia: false };
  assert.deepEqual(r.cfg(CH), { telegram: true, mail: false, ...QUANDO });
  streamers.setSettings(CH, { rapporto: { attivo: false } });
  assert.equal(r.cfg(CH).telegram, false, 'il nome della prima versione spegne Telegram');
  streamers.setSettings(CH, { rapporto: { telegram: true, mail: true } });
  assert.deepEqual(r.cfg(CH), { telegram: true, mail: true, ...QUANDO });
  assert.equal(r.durata(59 * MIN + 29_000), '59m'); assert.equal(r.durata(3 * 3600_000 + 5 * MIN), '3h 05m');
});

test('lo store: il rapporto si salva, si elenca, si segna letto e inviato; l\'indirizzo vale solo confermato', async () => {
  const { rapporti, postaStreamer } = await import('../../src/db.js');
  const id = rapporti.salva(CH, { inizio: T0, fine: T0 + 60 * MIN, dati: { durataMs: 60 * MIN, messaggi: 3, top: [{ user: 'a', n: 1 }] } });
  assert.ok(id > 0);
  assert.equal(rapporti.nuovi(CH), 1);
  const e = rapporti.elenco(CH);
  assert.equal(e.length, 1); assert.equal(e[0].dati.messaggi, 3); assert.equal(e[0].letto, false); assert.equal(e[0].inviato, '');
  rapporti.segnaInviato(id, 'telegram'); rapporti.segnaInviato(id, 'mail'); rapporti.segnaInviato(id, 'mail');
  assert.equal(rapporti.elenco(CH)[0].inviato, 'telegram,mail');
  rapporti.segnaLetti(CH);
  assert.equal(rapporti.nuovi(CH), 0); assert.equal(rapporti.elenco(CH)[0].letto, true);
  assert.equal(postaStreamer.get(CH), null);
  postaStreamer.proponi(CH, ' Io@Esempio.IT ', 'calco1', T0 + 86_400_000);
  let p = postaStreamer.get(CH);
  assert.equal(p.email, 'io@esempio.it'); assert.equal(p.confermata, 0);
  assert.equal(postaStreamer.conferma('calco-sbagliato', T0), null);
  assert.equal(postaStreamer.conferma('calco1', T0 + 2 * 86_400_000), null, 'scaduto');
  p = postaStreamer.conferma('calco1', T0 + 3600_000);
  assert.equal(p.confermata, 1); assert.equal(p.impronta, '', 'il calco si consuma');
  assert.equal(postaStreamer.conferma('calco1', T0 + 3600_000), null, 'una volta sola');
  postaStreamer.togli(CH);
  assert.equal(postaStreamer.get(CH), null);
});

test('i canali si normalizzano, e la versione mail ha le stesse voci nel guscio del prodotto', () => {
  const QUANDO = { quando: 'attivita', pausaMin: 10, minimoMin: 2, riannuncia: false };
  assert.deepEqual(r.normalizza({ attivo: false }), { telegram: false, mail: false, ...QUANDO }, 'il nome della prima versione vale ancora');
  assert.deepEqual(r.normalizza({ telegram: true, mail: 'si' }), { telegram: true, mail: false, ...QUANDO });
  assert.deepEqual(r.normalizza(undefined), { telegram: true, mail: false, ...QUANDO });
  assert.deepEqual(r.normalizza({ quando: 'avvio', pausaMin: 500, minimoMin: -3, riannuncia: true }), { telegram: true, mail: false, quando: 'avvio', pausaMin: 60, minimoMin: 0, riannuncia: true }, 'i minuti stanno nei loro limiti');
  assert.deepEqual(r.normalizza({ quando: 'boh', pausaMin: 'x', minimoMin: 7.4 }), { telegram: true, mail: false, ...QUANDO, minimoMin: 7 });
  const d = { durataMs: 134 * MIN, fine: Date.UTC(2026, 8, 15, 20, 30), picco: 48, media: 31, giri: 20, messaggi: 3, persone: 2, top: [{ user: 'Marco', n: 2 }], follow: 2, sub: 4, regali: 4, raid: 1, raidSpettatori: 35, presenti: 2, primeVolte: 1, clip: 1, donazioni: 2, donazioniCent: 1500, clipElenco: [{ url: 'https://clips.twitch.tv/Uno', motivo: 'il salto', ts: Date.UTC(2026, 8, 15, 19, 5) }] };
  const h = r.html(d, { display: 'Canale' });
  for (const pezzo of ['È arrivato un raid, con 35 persone al seguito.', 'Com’è andata martedì sera', 'Marco', '4 (4 regalati)', '1 (35 persone)', '2 (1 nuovo)', '2 · 15,00 €', 'per il canale Canale', 'scheda Dirette', 'La clip della diretta', 'https://clips.twitch.tv/Uno', 'il salto', '#dirette']) {
    assert.ok(h.includes(pezzo), `manca «${pezzo}»`);
  }
  assert.ok(!/<script/i.test(h));
});

test('la mail apre con la cosa che salta all\'occhio, e la scelta non e\' un dado', () => {
  // La stessa serata da' sempre la stessa riga; serate diverse ne danno di
  // diverse, in un ordine deciso: il record viene prima del raid, il raid prima
  // delle donazioni, e in fondo resta «serata tranquilla».
  const base = { durataMs: 60 * MIN, persone: 1, messaggi: 1, follow: 0, sub: 0, raid: 0, donazioniCent: 0, primeVolte: 0 };
  assert.equal(r.apertura({ ...base, piccoRecord: true, picco: 61, raid: 1, raidSpettatori: 9 }), 'Mai visti tanti insieme: 61 spettatori nello stesso momento.');
  assert.equal(r.apertura({ ...base, raid: 1, raidSpettatori: 9, donazioniCent: 900 }), 'È arrivato un raid, con 9 persone al seguito.');
  assert.equal(r.apertura({ ...base, raid: 2, raidSpettatori: 12 }), 'Sono arrivati 2 raid, 12 persone in tutto.');
  assert.equal(r.apertura({ ...base, donazioniCent: 900 }), 'Qualcuno ha voluto ringraziare: 9,00 € in donazioni.');
  assert.equal(r.apertura({ ...base, primeVolte: 3 }), '3 facce nuove in chat, mai viste prima.');
  assert.equal(r.apertura({ ...base, follow: 10 }), '10 persone hanno premuto segui mentre eri in onda.');
  assert.equal(r.apertura({ ...base, sub: 1 }), 'Un abbonamento nuovo, stasera.');
  assert.equal(r.apertura({ ...base, messaggi: 200 }), 'La chat non si è fermata un attimo.');
  assert.equal(r.apertura({ ...base, messaggi: 0 }), 'Diretta tranquilla.');
  assert.equal(r.oggetto({ ...base, messaggi: 0 }), r.apertura({ ...base, messaggi: 0 }), 'ed e\' anche l\'oggetto: e\' la riga che decide se la mail si apre');
  assert.equal(r.cornice({ ...base, persone: 1, durataMs: 90 * MIN }), 'Sei stato in onda 1h 30m, e in chat sono passate una persona.');
  assert.equal(r.quandoParlato(Date.UTC(2026, 8, 15, 20, 30)), 'martedì sera');
  assert.equal(r.quandoParlato(Date.UTC(2026, 8, 15, 8, 30)), 'martedì mattina');
  assert.equal(r.quandoParlato(0), '');
});

test('le clip si possono riaprire: link nella mail, link su Telegram, indirizzo per esteso nel testo', () => {
  const d = { durataMs: 60 * MIN, picco: 3, media: 2, giri: 4, messaggi: 5, persone: 2, follow: 0, sub: 0, raid: 0,
    clip: 2, clipElenco: [{ url: 'https://clips.twitch.tv/Uno', motivo: 'il salto', ts: Date.UTC(2026, 8, 15, 19, 5) }, { url: 'https://clips.twitch.tv/Due', motivo: '', ts: Date.UTC(2026, 8, 15, 19, 40) }] };
  const t = r.testo(d);
  assert.ok(t.includes('<a href="https://clips.twitch.tv/Uno">il salto</a>'), 'su Telegram il titolo e\' il link');
  assert.ok(t.includes('<a href="https://clips.twitch.tv/Due">Clip della diretta</a>'), 'e una clip senza motivo ha comunque un nome');
  const p = r.testoPiano(d);
  assert.ok(!/<[a-z]/i.test(p), 'nel testo semplice non restano segni');
  assert.ok(p.includes('il salto: https://clips.twitch.tv/Uno'), 'e l\'indirizzo si legge per esteso');
  const h = r.html(d, {});
  assert.ok(h.includes('Le clip della diretta (2)') && h.includes('clips.twitch.tv'), 'nella mail sono due, con il loro nome');
});

// UN RIAVVIO NON CANCELLA LA SERATA.
//
// La diretta in corso stava SOLO nella memoria del processo, e si apriva solo
// sulla TRANSIZIONE spento→acceso. Bastava quindi una pubblicazione a diretta
// iniziata: il bot ripartiva, vedeva il canale gia' acceso, e — per non gridare
// «è live!» due volte — usciva prima di aprire la serata. Da li' in poi, mentre
// eri in onda, la scheda dei numeri diceva zero minuti e zero picco; e quando la
// diretta finiva non c'era niente da chiudere, quindi quella sera non lasciava
// nessun rapporto e spariva anche dal conto delle dirette.
//
// Aprire non e' annunciare. Qui si prova che aprire due volte non ricomincia, e
// che l'inizio non lo decide la nostra memoria.
test('riaprire la stessa diretta non azzera quello che ha gia\' visto', () => {
  const ch = 'ripresa-uno';
  const t0 = 1_700_000_000_000;
  r.apri(ch, { ora: t0 + 60_000, inizio: t0 });
  r.osservaGiro(ch, { spettatori: 120, ora: t0 + 300_000 });
  r.osservaGiro(ch, { spettatori: 80, ora: t0 + 600_000 });
  assert.equal(r.inCorso(ch, { ora: t0 + 600_000 }).picco, 120);

  // il bot riparte: rivede la stessa diretta, con lo stesso inizio
  r.apri(ch, { ora: t0 + 700_000, inizio: t0 });
  const c = r.inCorso(ch, { ora: t0 + 700_000 });
  assert.equal(c.picco, 120, 'il picco di stasera e\' di stasera: un secondo rilevamento non lo azzera');
  assert.equal(c.inizio, t0);
  assert.equal(c.durataMs, 700_000, 'e i minuti si contano da quando e\' cominciata, non da adesso');
});

test('una diretta diversa e\' una diretta diversa, e riparte da zero', () => {
  const ch = 'ripresa-due';
  const t0 = 1_700_000_000_000;
  r.apri(ch, { ora: t0, inizio: t0 });
  r.osservaGiro(ch, { spettatori: 300, ora: t0 + 60_000 });
  const domani = t0 + 86_400_000;
  r.apri(ch, { ora: domani, inizio: domani });
  const c = r.inCorso(ch, { ora: domani + 60_000 });
  assert.equal(c.picco, 0, 'il picco di ieri non e\' il picco di stasera');
  assert.equal(c.inizio, domani);
});

test('senza un inizio da fuori non si comincia da adesso, si chiede in giro', () => {
  const ch = 'ripresa-tre';
  const t0 = 1_700_000_000_000;
  store.setDiretta(ch, { corrente: 'abc', corrente_ts: t0 });
  const s = r.apri(ch, { ora: t0 + 3_600_000 });
  assert.equal(s.inizio, t0, 'l\'inizio lo sanno le presenze, che lo scrivono sul disco');
  assert.equal(r.inCorso(ch, { ora: t0 + 3_600_000 }).durataMs, 3_600_000);
});

test('un inizio impossibile non passa: nel futuro non si e\' cominciato niente', () => {
  const ch = 'ripresa-quattro';
  const t0 = 1_700_000_000_000;
  const s = r.apri(ch, { ora: t0, inizio: t0 + 86_400_000 });
  assert.equal(s.inizio, t0, 'una diretta cominciata domani darebbe una durata negativa');
});

// COSA C'E' DENTRO QUELLA CLIP.
//
// Di nostro sappiamo solo PERCHE' l'abbiamo fatta: «modulo», «momento hype».
// Quella parola finiva dov'e' il titolo, e nel rapporto si leggeva «modulo» sette
// volte di fila senza sapere cosa si stesse per riaprire. Il titolo, la durata e
// l'anteprima sono di Twitch, che le fa nascere dopo: si chiedono, e si uniscono.
test('il titolo arriva da Twitch, il motivo scende a nota', () => {
  const elenco = [
    { id: 'aaa', url: 'https://clips.twitch.tv/aaa', motivo: 'modulo', ts: 10 },
    { id: 'bbb', url: 'https://clips.twitch.tv/bbb', motivo: 'momento hype: chat', ts: 20 },
  ];
  const uniti = r.unisciClip(elenco, [
    { id: 'aaa', titolo: 'Il salto impossibile', durata: 31.5, anteprima: 'https://x/%{width}x%{height}.jpg' },
  ]);
  assert.equal(r.nomeClip(uniti[0]), 'Il salto impossibile');
  assert.equal(r.notaClip(uniti[0]), '32s · modulo', 'il motivo resta, ma accanto');
  assert.equal(uniti[0].anteprima, 'https://x/480x272.jpg', 'l\'anteprima va chiesta di una misura vera');
  assert.equal(uniti[0].url, elenco[0].url, 'e il resto non si tocca');

  // quella che Twitch non ci ha raccontato resta com'era: un nome brutto e'
  // meglio di nessun nome, ma solo quando non c'e' il nome vero.
  assert.equal(r.nomeClip(uniti[1]), 'momento hype: chat');
  assert.equal(r.notaClip(uniti[1]), '', 'senza titolo il motivo fa da nome, e non si ripete anche sotto');
});

test('se Twitch non risponde, l\'elenco resta quello che era', () => {
  const elenco = [{ id: 'aaa', url: 'https://clips.twitch.tv/aaa', motivo: 'modulo', ts: 10 }];
  for (const niente of [[], null, undefined, 'boh', [{ titolo: 'senza id' }]]) {
    assert.deepEqual(r.unisciClip(elenco, niente), elenco);
  }
  assert.deepEqual(r.unisciClip(null, []), []);
  assert.equal(r.nomeClip(null), 'Clip della diretta', 'e una clip senza niente ha comunque un nome');
});

// I BIT DELLA SERATA, E IL CHEER SENZA NOME.
//
// Twitch tiene la classifica del mese; noi teniamo il conto di STASERA, che e'
// l'unica cosa che il rapporto puo' dire senza andarsela a chiedere. Il caso
// che conta e' il cheer anonimo: i suoi Bit sono arrivati davvero e vanno
// contati, ma un nome non ce l'ha. Metterci «Anonymous», o peggio il nome di
// chi ha cheerato prima, vorrebbe dire scrivere nel rapporto una cosa falsa.
test('i Bit della serata si sommano, e il primo e\' chi ne ha messi di piu\'', () => {
  const ch = 'bit-serata';
  streamers.upsertApproved(ch, 'Bit');
  const da = T0 + 400 * MIN, a = da + 60 * MIN;
  const cheer = (q, chi, quando, anonimo = false) => memory.logMessage(ch, '[evento]', '',
    `channel.cheer ${JSON.stringify({ bits: q, user_name: chi, is_anonymous: anonimo })}`, true, quando);
  cheer(500, 'Ludo', da + MIN);
  cheer(1200, 'Giada', da + 2 * MIN);
  cheer(300, 'Ludo', da + 3 * MIN);
  cheer(900, null, da + 4 * MIN, true);
  cheer(5000, 'Tardi', a + 10 * MIN);
  const d = r.raccogli(ch, { inizio: da, fine: a });
  assert.equal(d.bit, 2900, 'i Bit di fuori finestra non sono di stasera, quelli anonimi si');
  assert.equal(d.bitChi, 'Giada');
  assert.equal(d.bitChiQuanti, 1200);

  const t = r.testo({ durataMs: 60 * MIN, messaggi: 0, persone: 0, top: [], ...d });
  assert.ok(t.includes('Bit: 2.900 (più di tutti Giada, 1.200)'), t);
  assert.ok(r.html({ durataMs: 60 * MIN, ...d }, {}).includes('2.900'), 'e la stessa cosa si legge nella mail');
});

test('un cheer anonimo porta i suoi Bit e non porta un nome', () => {
  const ch = 'bit-anonimo';
  streamers.upsertApproved(ch, 'Bit');
  const da = T0 + 600 * MIN, a = da + 60 * MIN;
  memory.logMessage(ch, '[evento]', '', 'channel.cheer {"bits":2000,"user_name":null,"is_anonymous":true}', true, da + MIN);
  const d = r.raccogli(ch, { inizio: da, fine: a });
  assert.equal(d.bit, 2000);
  assert.equal(d.bitChi, '', 'chi non si e\' firmato non si firma da solo');
  assert.equal(d.bitChiQuanti, 0);
  const t = r.testo({ durataMs: 60 * MIN, messaggi: 0, persone: 0, top: [], ...d });
  assert.ok(t.includes('Bit: 2.000'), t);
  assert.ok(!/più di tutti/.test(t), 'senza un nome la parentesi non si apre nemmeno');
  assert.ok(!/null|undefined|anonym/i.test(t), 'e non si ripiega su una parola tecnica');
  assert.equal(r.apertura({ ...d, durataMs: 60 * MIN, messaggi: 1, persone: 1 }), '2.000 Bit stasera.',
    'una serata da 2000 Bit apre con quelli, anche se non c\'e\' nessuno da nominare');
});

test('con un nome, la riga d\'apertura dei Bit lo dice; sotto i mille resta un dettaglio', () => {
  const base = { durataMs: 60 * MIN, persone: 1, messaggi: 1, follow: 0, sub: 0, raid: 0, donazioniCent: 0, primeVolte: 0 };
  assert.equal(r.apertura({ ...base, bit: 4500, bitChi: 'Giada', bitChiQuanti: 3000 }),
    '4.500 Bit stasera, e Giada ne ha messi 3.000.');
  assert.equal(r.apertura({ ...base, messaggi: 0, bit: 900, bitChi: 'Giada', bitChiQuanti: 900 }), 'Diretta tranquilla.',
    'novecento Bit sono una bella cosa, non IL fatto della serata');
  assert.equal(r.apertura({ ...base, bit: 4500, bitChi: 'Giada', bitChiQuanti: 3000, raid: 1, raidSpettatori: 9 }),
    'È arrivato un raid, con 9 persone al seguito.', 'e un raid resta piu\' notevole');
});

// A ATTIVITA' FINITA (docs/RAPPORTO.md): chi chiude e riapre dentro l'attesa fa
// un'attività sola, con le pause scritte e fuori dalla durata.
const ALTRO = 'attivo';
streamers.upsertApproved(ALTRO, 'Attivo');

test('spento tutto, l\'attività aspetta; una ripartenza prima dello scadere e\' la stessa, con la pausa scritta', () => {
  streamers.setSettings(ALTRO, { rapporto: { pausaMin: 10 } });
  r.apri(ALTRO, { ora: T0, inizio: T0 });
  r.osservaGiro(ALTRO, { spettatori: 20, ora: T0 + 5 * MIN });
  const id = r.idAttivita(ALTRO);
  r.chiudiPiattaforma(ALTRO, 'twitch', { ora: T0 + 30 * MIN });
  assert.equal(r.sospendi(ALTRO, { ora: T0 + 30 * MIN }), true);
  assert.equal(r.inCorso(ALTRO), null, 'in pausa non c\'e\' niente in onda');
  assert.equal(r.scadenza(ALTRO), T0 + 40 * MIN);
  assert.equal(r.scaduta(ALTRO, T0 + 39 * MIN), false);
  assert.equal(r.scaduta(ALTRO, T0 + 40 * MIN), true);
  r.apri(ALTRO, { ora: T0 + 34 * MIN, inizio: T0 + 34 * MIN });
  assert.equal(r.inPausa(ALTRO), false);
  assert.equal(r.idAttivita(ALTRO), id, 'la stessa attività, non una nuova');
  r.osservaGiro(ALTRO, { spettatori: 50, ora: T0 + 40 * MIN });
  r.chiudiPiattaforma(ALTRO, 'twitch', { ora: T0 + 60 * MIN });
  r.sospendi(ALTRO, { ora: T0 + 60 * MIN });
  const c = r.chiudi(ALTRO, { ora: T0 + 70 * MIN });
  assert.equal(c.fine, T0 + 60 * MIN, 'la fine e\' l\'ultima volta in onda, non lo scadere');
  assert.equal(c.durataMs, 56 * MIN, 'la pausa di 4 minuti non e\' tempo in onda');
  assert.deepEqual(c.pause, [{ da: T0 + 30 * MIN, a: T0 + 34 * MIN }]);
  assert.equal(c.picco, 50);
  assert.equal(c.piattaforme[0].durataMs, 56 * MIN);
  assert.equal(r.riprese(c), 2);
  assert.match(r.cornice({ ...c, persone: 3 }), /Sei stato in onda 56m, in 2 riprese, e in chat/);
  assert.match(r.testo({ ...c, persone: 3 }), /\nPausa: 4m\n/);
  assert.equal(r.pauseDette({ pause: [{ da: 0, a: 40_000 }, { da: 0, a: 4 * MIN }, { da: 0, a: 61 * MIN }] }), '40s, 4m e 1h 01m');
  assert.equal(db.prepare("SELECT COUNT(*) n FROM stato_vivo WHERE channel=? AND chiave='attivita'").get(ALTRO).n, 0, 'chiusa, sul disco non resta niente');
});

test('in modalità «a ogni avvio» non si aspetta', () => {
  streamers.setSettings(ALTRO, { rapporto: { quando: 'avvio' } });
  r.apri(ALTRO, { ora: T0, inizio: T0 });
  r.chiudiPiattaforma(ALTRO, 'twitch', { ora: T0 + 10 * MIN });
  r.sospendi(ALTRO, { ora: T0 + 10 * MIN });
  assert.equal(r.scaduta(ALTRO, T0 + 10 * MIN), true);
  r.chiudi(ALTRO);
});

test('un riavvio non perde l\'attività: in pausa riparte la sua attesa, in onda la riprende il primo giro', async () => {
  streamers.setSettings(ALTRO, { rapporto: { pausaMin: 15 } });
  r.apri(ALTRO, { ora: T0, inizio: T0 });
  r.osservaGiro(ALTRO, { spettatori: 30, ora: T0 + 5 * MIN });
  r.chiudiPiattaforma(ALTRO, 'twitch', { ora: T0 + 20 * MIN });
  r.sospendi(ALTRO, { ora: T0 + 20 * MIN });
  // un processo nuovo: la memoria e' vuota, il disco no
  const dopo = await import('../../src/features/rapporto.js?riavvio=1');
  assert.ok(dopo.ripristinaTutte().includes(ALTRO), 'rimessa in piedi dal disco');
  assert.equal(dopo.inPausa(ALTRO), true);
  assert.equal(dopo.scadenza(ALTRO), T0 + 35 * MIN, 'la pausa vera tiene la sua attesa');
  const c = dopo.chiudi(ALTRO, { ora: T0 + 40 * MIN });
  assert.equal(c.picco, 30); assert.equal(c.durataMs, 20 * MIN);

  // in onda al riavvio: l'ultima volta vista e' una pausa del bot, non dello streamer
  streamers.setSettings(ALTRO, { rapporto: { pausaMin: 2 } });
  dopo.apri(ALTRO, { ora: T0, inizio: T0 });
  dopo.osservaGiro(ALTRO, { spettatori: 12, ora: T0 + 5 * MIN });
  const terzo = await import('../../src/features/rapporto.js?riavvio=2');
  terzo.ripristinaTutte();
  assert.equal(terzo.scadenza(ALTRO), T0 + 15 * MIN, 'dopo un riavvio si aspetta almeno due giri');
  terzo.apri(ALTRO, { ora: T0 + 7 * MIN, inizio: T0 });
  terzo.osservaGiro(ALTRO, { spettatori: 15, ora: T0 + 10 * MIN });
  const c2 = terzo.chiudi(ALTRO, { ora: T0 + 30 * MIN });
  assert.deepEqual(c2.pause, [], 'il buco del riavvio non e\' una pausa');
  assert.equal(c2.durataMs, 30 * MIN); assert.equal(c2.picco, 15);
  dopo.chiudi(ALTRO);
});
