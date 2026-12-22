// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL RAPPORTO DI FINE DIRETTA, DA FUORI: si salva sempre e poi parte verso i
// canali scelti; la scheda Dirette lo mostra e regola i canali; l'indirizzo
// mail vale solo confermato; il manuale, la vetrina e la privacy lo dicono.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { MANUALI } from '../../src/web/manuali.js';
import { FUNZIONI_VETRINA } from '../../src/web/vetrina-vista.js';
import { sezioneManuale } from '../aiuto.mjs';
const RAD = join(dirname(fileURLToPath(import.meta.url)), '../..');
const leggi = (p) => readFileSync(join(RAD, p), 'utf8');
const BOT = leggi('src/bot.js');
const APP = leggi('src/web/public/app.js');
const SRV = leggi('src/web/server.js');

test('il bot: apre all\'online, misura a ogni giro, chiude, salva sempre e poi manda dove serve', () => {
  const live = BOT.slice(BOT.indexOf("_setLive(login, isLive, data, fonte = 'evento', piattaforma = 'twitch') {"), BOT.indexOf('_rapportoDiretta(login) {'));
  assert.ok(live.includes("rapporto.apri(ch, { inizio: Date.parse(data?.started_at) || 0, piattaforma: 'twitch' });"));
  // LA SERATA E' DEL CANALE: si chiude con l'ultima piattaforma in onda, non con Twitch
  assert.ok(live.includes("rapporto.chiudiPiattaforma(ch, 'twitch');\n      if (this._inOndaAltrove(ch).length) this._chiudiAvvisi(ch);\n      else this._attivitaFerma(ch);"), 'Twitch finita con Kick ancora in onda non chiude l\'attività');
  const altrove = BOT.slice(BOT.indexOf('  async _setLiveAltrove('), BOT.indexOf('  async _giroKick('));
  assert.ok(altrove.includes('rapporto.apri(ch, { inizio: da, piattaforma });') && altrove.includes('if (stato.live) rapporto.apri(ch, { inizio, piattaforma });'), 'Kick apre la sua parte della serata, anche dopo un riavvio');
  assert.ok(altrove.includes('rapporto.chiudiPiattaforma(ch, piattaforma);') && altrove.includes('if (this.inOnda(ch)) await this._chiudiAvvisiAltrove(ch, piattaforma);\n    else await this._attivitaFerma(ch);'), 'e la chiude, e l\'attività finisce solo se non resta nessuno in onda');
  // gli spettatori di Kick dal suo giro, passando dalla vista di Kick (una sola,
  // la aggiorna anche l'evento dei metadati, che pero' il numero non lo porta)
  assert.ok(BOT.includes('if (c.live) this._vistaKick(login, { spettatori: c.spettatori });'), 'gli spettatori di Kick dal suo giro');
  assert.ok(BOT.includes("if (nuovo.spettatori !== undefined) rapporto.osservaGiro(login, { piattaforma: 'kick', spettatori: nuovo.spettatori, categoria: v.categoria || '' });"), 'un giro al rapporto solo col numero');
  // «in onda» e' lo stato vero del canale: un messaggio da Kick a canale spento non e' in diretta
  assert.ok(!BOT.includes("msg.piattaforma !== 'twitch' ? true"), 'niente piu\' «fuori da Twitch e\' sempre in diretta»');
  assert.equal((BOT.match(/msg\.piattaforma === 'youtube' \? true : this\.inOnda\(login\)/g) || []).length, 2, 'presenze e negozio chiedono lo stato vero; YouTube e\' in diretta per costruzione');
  assert.ok(BOT.includes('inDiretta(login) { return this.inOnda(login); }'), 'chi chiede da fuori (la vetrina) sente tutte le piattaforme');
  // Chiedere i titoli delle clip a Twitch ha reso il rapporto una cosa che
  // aspetta: percio' parte e si lascia andare, e un errore suo non puo' fermare
  // il resto di quello che succede quando una diretta finisce.
  const fine = BOT.slice(BOT.indexOf('  async _fineAttivita(ch) {'), BOT.indexOf('  async _chiudiAvvisiSpenti(ch) {'));
  assert.ok(fine.includes('const scritto = this._rapportoDiretta(ch);') && /\} catch \(e\) \{ log\.error\(`fine attività/.test(fine),
    'il rapporto parte a attività finita, e se qualcosa va storto non trascina giu\' il resto');
  assert.match(BOT, /\} catch \(e\) \{ log\.debug\(`#\$\{login\} rapporto:`, e\?\.message \|\| e\); return false; \}/, 'il rapporto stesso non lancia');
  assert.ok(BOT.includes('rapporto.osservaGiro(login, { spettatori: stream.viewer_count, categoria: stream.game_name });'), 'gli spettatori e la categoria dallo stesso giro delle ore');
  const f = BOT.slice(BOT.indexOf('_rapportoDiretta(login) {'), BOT.indexOf('_reagisciAllaDiretta(login, isLive) {'));
  assert.ok(f.includes('const id = rapporti.salva(login, { inizio: chiuso.inizio, fine: chiuso.fine, dati });'), 'il rapporto resta, sempre');
  assert.ok(f.includes("if (c.telegram && conf?.token && conf.owner_tg_id && (conf.dm_modo || 'me') !== 'off') {"), 'Telegram solo verso la chat privata collegata e accesa');
  assert.ok(f.includes("if (c.mail && pst?.confermata && pst.email && posta.attiva()) {"), 'la mail solo a un indirizzo confermato, con la posta attiva');
  assert.ok(f.includes(".then(() => rapporti.segnaInviato(id, 'telegram'))") && f.includes(".then(() => rapporti.segnaInviato(id, 'mail'))"));
});

test('il server: la scheda ha le sue porte, l\'indirizzo si conferma da una mail e il codice non si conserva', () => {
  for (const r of ["app.get('/api/streamer/rapporti', requireLogin,", "app.post('/api/streamer/rapporti/letti', requireLogin,", "app.post('/api/streamer/posta', requireOwner,", "app.delete('/api/streamer/posta', requireOwner,", "app.get('/posta/conferma', wrap("]) {
    assert.ok(SRV.includes(r), r);
  }
  const conf = SRV.slice(SRV.indexOf("app.post('/api/streamer/posta', requireOwner,"), SRV.indexOf("app.delete('/api/streamer/posta'"));
  assert.ok(conf.includes("const impronta = crypto.createHash('sha256').update(codice).digest('hex');"), 'si conserva il calco, non il codice');
  assert.ok(conf.includes('if (!posta.riposoConferma(login)) return res.status(429)'), 'una richiesta ogni dieci minuti');
  assert.ok(conf.includes('postaStreamer.togli(login);') && conf.includes('return res.status(502)'), 'se la mail non parte, l\'indirizzo non resta appeso');
  assert.ok(SRV.includes("if (b.rapporto !== undefined) out.rapporto = rapporto.normalizza(b.rapporto);"));
  assert.ok(SRV.includes('rapportiNuovi: rapporti.nuovi(user.login),'), 'il pannello sa quanti rapporti non ha ancora aperto');
  assert.ok(leggi('scripts/verifica-porte.mjs').includes("['GET /posta/conferma',") && leggi('src/web/vetrina.js').includes("'/posta/conferma',"));
});

test('il pannello: la scheda Dirette, il puntino, i canali; l\'interruttore non sta piu\' nella carta Telegram', () => {
  assert.ok(APP.includes("['dirette', 'Dirette'],") && APP.includes("return pannello('dirette', `"));
  for (const id of ['lista-rapporti', 'chk-rap-telegram', 'chk-rap-mail', 'inp-posta', 'btn-posta-conferma']) assert.ok(APP.includes(`id="${id}"`), `manca #${id}`);
  assert.ok(APP.includes('id="btn-posta-togli"'));
  assert.match(APP, /const nuovoDi = \(id\) => [\s\S]{0,600}?: id === 'dirette' && stato\?\.rapportiNuovi > 0\s+\? `<span class="voce-nuovo" role="img" aria-label=/, 'il puntino ha un nome, per chi non lo vede');
  assert.ok(APP.includes("<span>${esc(voceDelMenu(id))}</span>${nuovoDi(id)}"), 'e sta dopo il nome della scheda: messo fra icona e nome spostava la voce rispetto alle altre');
  assert.equal((APP.match(/\$\{nuovoDi\(id\)\}/g) || []).length, 1, 'il puntino sta nel menu, che e\' uno solo');
  assert.ok(/if \(id === 'dirette'\) (\{ )?caricaDirette\(\);/.test(APP));
  assert.ok(APP.includes("api('/api/streamer/rapporti/letti', { method: 'POST', body: {} })"), 'aprire la scheda segna letti');
  assert.ok(!APP.includes('chk-tg-rapporto'), 'un posto solo per scegliere dove ricevere il rapporto');
  assert.ok(APP.includes("'/api/streamer/rapporti': {"), 'la demo ha i suoi rapporti');
  assert.ok(leggi('src/web/public/style.css').includes('.voce-nuovo {') && leggi('src/web/public/style.css').includes('.rap-carta {'));
});

test('il manuale, la vetrina, la privacy e le novita\' lo raccontano', () => {
  const testo = JSON.stringify(MANUALI);
  const sez = sezioneManuale(MANUALI, 'dirette');
  assert.ok(testo.length && /rapporto/i.test(sez) && /picco/.test(sez) && /Telegram/.test(sez) && /mail/.test(sez), 'il manuale spiega il rapporto e i canali, nella sezione della scheda');
  const voci = FUNZIONI_VETRINA.flatMap((g) => g.voci);
  assert.ok(voci.some((v) => v.scheda === 'dirette' && v.t[0] === 'Il rapporto di ogni diretta'));
  const privacy = leggi('src/web/public/privacy.html');
  assert.ok(privacy.includes('Indirizzo e-mail dello streamer') && privacy.includes('rapporti delle dirette'));
  const novita = leggi('NOVITA.md');
  assert.ok(novita.includes('nella scheda «Dirette»') && novita.includes('su Telegram in privato o via mail'));
  assert.ok(leggi('.env.example').includes('MAIL_DOMINIO=') && leggi('docs/POSTA.md').includes('porta 25'));
});

test('gli inviti li decide il server, e si fanno una volta sola', () => {
  // Una scelta tenuta nel browser ricompare sull'altro computer e sul telefono:
  // chi ha gia' detto no se la ritroverebbe davanti. Percio' la decisione sta in
  // un posto solo, e la risposta resta con lo streamer dovunque entri. E stanno
  // in un elenco, non uno per uno: due copie della stessa cosa sono due posti
  // dove sbagliarla.
  const srv = leggi('src/web/server.js');
  const reg = srv.slice(srv.indexOf('const INVITI = ['), srv.indexOf('const INVITI_ID'));
  assert.match(reg, /\['posta',/, 'l\'invito a lasciare l\'indirizzo');
  assert.match(reg, /\['vetrina',/, 'e quello a comparire fra le dirette sulla home');
  assert.match(reg, /!posta\.attiva\(\)/, 'niente invito alla posta se la posta e\' spenta');
  assert.match(reg, /s\?\.settings\?\.invitoPosta/, 'chi aveva gia\' risposto quando l\'invito era uno solo non lo rivede');
  assert.match(reg, /postaStreamer\.get\(user\.login\)\?\.email/, 'ne\' chi un indirizzo ce l\'ha gia\'');
  assert.match(reg, /vetrinaLive !== true/, 'e chi compare gia\' in vetrina non se lo sente chiedere');

  const chi = srv.slice(srv.indexOf('function invitiAperti('), srv.indexOf('function invitiAperti(') + 600);
  assert.match(chi, /if \(!isOwner\(req\)\) return \[\];/, 'un moderatore non sceglie per il proprietario');
  assert.match(chi, /s\?\.status !== 'approved'/, 'e non si chiede niente prima dell\'attivazione');
  assert.match(chi, /!visti\[id\]/, 'chi ha gia\' risposto non lo rivede');

  const porta = srv.slice(srv.indexOf("app.post('/api/streamer/invito/:id'"), srv.indexOf("app.delete('/api/streamer/posta'"));
  assert.match(porta, /requireOwner/, 'la porta ha il suo guardiano');
  assert.match(porta, /INVITI_ID\.includes\(id\)/, 'e l\'id si controlla: da qui non si scrivono chiavi qualunque');
  assert.match(porta, /invitiVisti/, 'la risposta si scrive fra le impostazioni dello streamer');

  const app = leggi('src/web/public/app.js');
  const f = app.slice(app.indexOf('function invito()'), app.indexOf('function esitoPostaDaIndirizzo() {'));
  assert.match(f, /\(stato\?\.inviti \|\| \[\]\)/, 'il pannello non decide: guarda cosa gli ha detto il server');
  assert.match(f, /dialog\[open\]/, 'una finestra sola alla volta: aspetta che si chiuda quella delle novita\'');
  assert.match(f, /stato\.inviti = \[\];/, 'e ne fa una per accesso, non una fila di domande');
  assert.match(f, /addEventListener\('close'[\s\S]{0,200}\/api\/streamer\/invito\//, 'la risposta si segna comunque sia andata, si\' o no');
  const reg2 = app.slice(app.indexOf('const INVITI = {'), app.indexOf('function invito()'));
  assert.match(reg2, /\/api\/streamer\/posta'/, 'il si\' alla posta passa dalla porta di sempre, quella che manda la conferma');
  assert.match(reg2, /vetrinaLive: true/, 'e il si\' alla vetrina accende l\'interruttore');
});

test('le clip della serata si riaprono: nella carta della scheda, non solo nella mail', () => {
  const app = leggi('src/web/public/app.js');
  assert.match(app, /\$\{clipRapporto\(d\.clipElenco\)\}/, 'la carta le mostra');
  const f = app.slice(app.indexOf('function clipRapporto('), app.indexOf('function canaliRapportoHtml('));
  assert.match(f, /filter\(\(c\) => c\?\.url\)/, 'solo quelle che hanno davvero un indirizzo');
  assert.match(f, /target="_blank" rel="noopener"/, 'si aprono di fianco, non al posto del pannello');
  assert.ok(!/rap-clip/.test(leggi('src/web/public/style.css')) === false, 'e hanno il loro stile');
});

test('il codice di verifica: in fondo a ogni mail, e visibile solo da dentro il pannello', () => {
  // Il senso della cosa e' tutto qui: chi imita una nostra mail non sa cosa
  // scrivere nel riquadro in fondo, perche' per saperlo dovrebbe entrare nel
  // pannello dello streamer. Percio' il codice non deve uscire da nessun'altra
  // parte, e ogni mail che parte deve portarlo.
  const srv = leggi('src/web/server.js');
  const porta = srv.slice(srv.indexOf("app.get('/api/streamer/codici-posta'"), srv.indexOf("app.get('/api/streamer/codici-posta'") + 260);
  assert.match(porta, /requireOwner/, 'solo il proprietario');
  assert.match(porta, /posta\.codiciDelMese\(currentUser\(req\)\.login\)/, 'e solo i suoi: il canale viene da chi e\' entrato');
  assert.equal(srv.split('codiciDelMese(').length - 1, 1, 'una porta sola li mostra');
  assert.ok(!leggi('src/web/vetrina.js').includes('codici-posta'), 'non e\' una porta pubblica');

  // ogni mail che parte porta il codice
  assert.match(srv, /posta\.mailConferma\(\{ display, link, codice: posta\.codiceDi\(login\) \}\)/, 'la conferma');
  const bot = leggi('src/bot.js');
  assert.match(bot, /const codice = posta\.codiceDi\(login\);/, 'e il rapporto');
  assert.match(bot, /testo: rapporto\.testoPiano\(dati, \{ codice \}\), html: rapporto\.html\(dati, \{ display, codice \}\)/);

  // non si conserva: si ricava dal segreto del server
  const pst = leggi('src/features/posta.js');
  assert.match(pst, /segno\('codice-posta', `\$\{String\(channel \|\| ''\)\.toLowerCase\(\)\}\|\$\{settimanaDi\(ora\)\}`\)/,
    'per canale e per settimana, dal segreto del server');
  assert.ok(!/INSERT INTO|CREATE TABLE/.test(pst), 'niente da conservare, quindi niente da rubare');

  const app = leggi('src/web/public/app.js');
  assert.ok(app.includes('id="codici-posta"'), 'la carta c\'e\' nella scheda del tuo account');
  assert.match(app, /caricaCodiciPosta\(\);/, 'e si carica con la scheda');
});

test('il nome del mittente si vede nell\'elenco della posta', () => {
  const pst = leggi('src/features/posta.js');
  assert.match(pst, /export function nomeMittente\(\) \{ return env\('MAIL_NOME'\) \|\| 'SocialBot'; \}/);
  assert.match(pst, /componi\(\{ da: mittenteIntestazione\(\)/, 'il From porta il nome');
  assert.match(pst, /consegna\(\{ a, da, messaggio/, 'la busta porta il solo indirizzo');
});

// APRIRE NON E' ANNUNCIARE, e per un po' l'ha deciso la stessa riga.
//
// Al primo rilevamento — il bot che riparte a diretta gia' accesa — si usciva
// prima di aprire la serata, per non gridare «è live!» una seconda volta. Ma la
// serata resta aperta lo stesso: il risultato era che una pubblicazione fatta a
// diretta iniziata faceva dire alla scheda dei numeri zero minuti e zero picco,
// e quando quella diretta finiva non c'era niente da chiudere — nessun rapporto,
// e la serata spariva anche dal conto delle dirette.
test('un riavvio a diretta accesa non fa sparire la serata', () => {
  const live = BOT.slice(BOT.indexOf("_setLive(login, isLive, data, fonte = 'evento', piattaforma = 'twitch') {"), BOT.indexOf('_rapportoDiretta(login) {'));
  const apre = live.indexOf('rapporto.apri(ch,');
  const esce = live.indexOf('if (prev === undefined) {');
  assert.ok(apre > 0 && esce > 0, 'le due righe devono esserci tutte e due');
  assert.ok(apre < esce,
    'la contabilita\' della diretta va fatta PRIMA dell\'uscita al primo rilevamento: dopo, un riavvio a diretta accesa la perde');
  const primo = live.slice(esce, live.indexOf('\n    }', esce));
  assert.match(primo, /this\._annunciaTwitch\(ch, data, \{ soloConId: true \}\)/,
    'al primo sguardo si annuncia solo una diretta riconoscibile per id: quella gia\' annunciata (dirette.gia) non si grida due volte');
  assert.match(primo, /return;$/, 'e poi si esce: alert, eventi e storia non ripartono');
  const annuncia = live.indexOf('this._annunciaTwitch(ch, data).catch');
  assert.ok(annuncia > esce, 'l\'annuncio normale resta dopo: e\' quello della transizione vera');
});

// IL NOME DI UNA CLIP, DETTO UGUALE IN TRE POSTI.
//
// Il rapporto lo leggono in tre: il pannello, la mail, Telegram. Il nome di una
// clip era il MOTIVO per cui l'avevamo fatta — «modulo» — cioe' una parola
// nostra dove uno si aspetta di leggere cosa c'e' dentro. Adesso il nome e' il
// titolo di Twitch, e il motivo e' una nota. Tre posti sono tre modi di
// divergere: qui si tiene ferma la precedenza in tutti e tre.
test('il nome di una clip e\' il titolo, e il motivo scende a nota — dappertutto', () => {
  const RAP = leggi('src/features/rapporto.js');
  assert.match(RAP, /export const nomeClip = \(c\) => String\(c\?\.titolo \|\| ''\)\.trim\(\) \|\| String\(c\?\.motivo/,
    'prima il titolo, e solo se manca il motivo');
  assert.ok(!/cartaLinkHtml\(\{ titolo: c\.motivo/.test(RAP), 'la mail non deve piu\' intitolare col motivo');
  assert.match(RAP, /cartaLinkHtml\(\{ titolo: nomeClip\(c\)/, 'la mail passa dalla regola');
  assert.match(RAP, /esc\(nomeClip\(c\)\)\}<\/a>/, 'e Telegram pure');
  // il pannello ha il suo, perche' gira nel browser: la precedenza dev'essere
  // la stessa, e se qualcuno la gira da una parte sola questo diventa rosso.
  const clipPan = APP.slice(APP.indexOf('function clipRapporto('), APP.indexOf('function canaliRapportoHtml('));
  assert.match(clipPan, /titolo \|\| c\.motivo \|\|/, 'nel pannello il titolo deve venire prima del motivo');
  assert.match(clipPan, /c\.anteprima/, 'e l\'anteprima, che e\' il motivo per cui una riga sembra una clip');
});

test('i titoli si chiedono a Twitch, e non possono impedire al rapporto di salvarsi', () => {
  const f = BOT.slice(BOT.indexOf('async _rapportoDiretta(login) {'));
  assert.match(f, /this\.helix\.dettagliClip\(ids\)/, 'i titoli non sono roba che possiamo dedurre: sono di Twitch');
  assert.match(f, /rapporto\.unisciClip\(/, 'e si uniscono con la regola pura');
  const prima = f.indexOf('dettagliClip');
  const salva = f.indexOf('rapporti.salva');
  assert.ok(prima > 0 && salva > prima, 'si chiedono PRIMA di salvare: il rapporto si scrive una volta sola');
  const blocco = f.slice(f.indexOf('try {', f.indexOf("COSA C'ERA DENTRO")), salva);
  assert.match(blocco, /catch \(e\)/, 'ma dentro un try: se Twitch non risponde, il rapporto si salva lo stesso');
  const HELIX = leggi('src/twitch/helix.js');
  assert.match(HELIX, /async dettagliClip\(ids\)/);
  assert.match(HELIX, /\.slice\(0, 100\)/, 'cento per volta, non una chiamata per clip');
});

test('la clip fatta dalla Regia si registra come le altre, col suo motivo', () => {
  // «Crea clip» faceva la clip su Twitch e basta: non finiva in «Ultime clip»,
  // né nel rapporto della serata, né nelle statistiche, che leggono tutte lo
  // stesso registro delle clip automatiche e dei Moduli.
  const rotta = SRV.slice(SRV.indexOf("app.post('/api/streamer/regia/clip'"), SRV.indexOf("app.post('/api/streamer/regia/marker'"));
  assert.match(rotta, /clips\.log\(login, clip\.id \|\| '', clip\.url, 'dalla Regia'\)/, 'la clip entra nel registro');
  assert.ok(rotta.indexOf('clips.log(') > rotta.indexOf('if (!clip)'), 'solo se Twitch l\'ha fatta davvero');
  const man = sezioneManuale(MANUALI, 'clip');
  assert.match(man, /«dalla Regia»/, 'il manuale elenca il motivo');
});
