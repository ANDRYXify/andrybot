// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUELLO CHE LO STREAMER SCRIVE DEVE ARRIVARE, e deve arrivare la cosa GIUSTA.
//
// Il difetto vecchio non aveva sintomi: al cervello andavano le prime sei voci
// in ordine di inserimento. Chi ne scriveva quaranta ne vedeva usare sempre le
// stesse sei, e il bot rispondeva lo stesso — solo con la roba sbagliata sotto
// gli occhi. Non c'era una pagina rotta da notare: c'era un campo che si
// compilava e non serviva a niente.
//
// Qui si misura la SCELTA, non il collegamento (di quello si occupa il cancello
// scripts/verifica-conoscenza.mjs): con quali voci il bot si trova in mano
// quando qualcuno scrive una certa cosa. Il modello è in docs/CONOSCENZA.md.

import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('andrybot-conoscenza-');
const { knowledge, memory, streamers, schedaPulita } = await import('../../src/db.js');
const { Brain } = await import('../../src/ai/brain.js');

const CANALE = 'canaleprova';
const cervello = new Brain({});

function scrivi(voci) {
  for (const v of knowledge.list(CANALE)) knowledge.remove(CANALE, v.id);
  for (const v of voci) knowledge.add(CANALE, { fonte: 'manuale', ...v });
}
const live = (acceso) => (acceso
  ? memory.setStreamContext(CANALE, 'In live su Fortnite')
  : memory.setStreamContext(CANALE, ''));

test.after(() => usaEGetta.pulisci());

test('con più di sei voci arriva quella che c’entra, non l’ultima scritta', () => {
  const riempitivo = Array.from({ length: 10 }, (_, i) => ({ domanda: `argomento numero ${i}`, risposta: `risposta ${i}` }));
  scrivi([{ domanda: 'che pc usi? setup configurazione', risposta: 'Un Ryzen 7 con una 4070' }, ...riempitivo]);
  // le dieci riempitive sono TUTTE più recenti: col vecchio ordinamento per data
  // la voce sul pc non entrava nemmeno fra le prime sei.
  const scelte = cervello._conoscenzaPertinente(CANALE, 'ma che pc usi per giocare?');
  assert.match(scelte[0], /Ryzen 7/, 'la voce pertinente deve essere la PRIMA, non una qualsiasi');
  assert.ok(!scelte.some((x) => /argomento numero/.test(x)), 'e le riempitive, che non c’entrano, restano fuori');
});

test('una voce fissata entra comunque, anche se non c’entra niente', () => {
  scrivi([
    { domanda: 'regolamento del torneo', risposta: 'Le iscrizioni si aprono il lunedì' },
    ...Array.from({ length: 8 }, (_, i) => ({ domanda: `cosa ${i}`, risposta: `valore ${i}` })),
  ]);
  const senza = cervello._conoscenzaPertinente(CANALE, 'che tempo fa da voi?');
  assert.ok(!senza.some((x) => /iscrizioni si aprono/.test(x)), 'senza fissarla non doveva entrare');

  const voce = knowledge.list(CANALE).find((v) => v.domanda.startsWith('regolamento'));
  knowledge.setAmbito(CANALE, voce.id, { fissata: true });
  const con = cervello._conoscenzaPertinente(CANALE, 'che tempo fa da voi?');
  assert.match(con[0], /iscrizioni si aprono/, 'una fissata sta in cima, sempre');
});

test('«solo in diretta» e «solo offline» si escludono davvero a vicenda', () => {
  scrivi([
    { domanda: 'codice sconto sponsor', risposta: 'Usa il codice ORA10', quando: 'live' },
    { domanda: 'quando torni in diretta', risposta: 'Domani sera alle 21', quando: 'offline' },
  ]);
  live(true);
  const inLive = cervello._conoscenzaPertinente(CANALE, 'codice sconto? quando torni?').join(' | ');
  assert.match(inLive, /ORA10/);
  assert.ok(!/Domani sera/.test(inLive), 'una voce «solo offline» non deve uscire mentre è in diretta');

  live(false);
  const spento = cervello._conoscenzaPertinente(CANALE, 'codice sconto? quando torni?').join(' | ');
  assert.match(spento, /Domani sera/);
  assert.ok(!/ORA10/.test(spento), 'una voce «solo in diretta» non deve uscire da spenti');
});

test('quello che gli utenti hanno detto in chat non torna mai in bocca al bot', () => {
  scrivi([{ domanda: 'una cosa detta in chat', risposta: 'testo di un utente', fonte: 'chat' }]);
  assert.deepEqual(cervello._conoscenzaPertinente(CANALE, 'una cosa detta in chat'), []);
  assert.equal(cervello._cercaConoscenza(CANALE, 'una cosa detta in chat'), null);
});

test('la scorciatoia scatta sulla pertinenza vera, non perché una voce è fissata', () => {
  scrivi([
    { domanda: 'orari delle dirette', risposta: 'Quasi ogni sera dalle 21', fissata: true },
    { domanda: 'che pc usi', risposta: 'Un Ryzen 7 con una 4070' },
  ]);
  live(false);
  assert.match(cervello._cercaConoscenza(CANALE, 'che pc usi?') || '', /Ryzen/);
  assert.equal(cervello._cercaConoscenza(CANALE, 'ciao come butta oggi'), null,
    'una fissata non è la risposta a qualunque domanda');
});

test('senza un messaggio a cui agganciarsi restano le fissate e le più recenti', () => {
  scrivi([
    { domanda: 'la cosa importante', risposta: 'questa la deve sapere sempre', fissata: true },
    ...Array.from({ length: 8 }, (_, i) => ({ domanda: `tema ${i}`, risposta: `nota ${i}` })),
  ]);
  const scelte = cervello._conoscenzaPertinente(CANALE, '');
  assert.equal(scelte.length, 6);
  assert.match(scelte[0], /la deve sapere sempre/);
});

test('la scheda tiene solo i campi che esistono, e li ripulisce', () => {
  const pulita = schedaPulita({ chi: '  Andrea,   27 anni ', dove: 'instagram.com/x', inventato: 'via', evita: '   ' });
  assert.deepEqual(pulita, { chi: 'Andrea, 27 anni', dove: 'instagram.com/x' });
});

test('le frasi scritte a mano sono le prime dello stile', () => {
  streamers.request(CANALE, CANALE, '1');
  streamers.setSettings(CANALE, { frasi: ['GG raga, si vola!', 'chi non segue paga da bere'] });
  cervello._stileCache.delete(CANALE);
  const stile = cervello._stileStreamer(CANALE);
  assert.equal(stile[0], 'GG raga, si vola!',
    'sono l’unica parte dello stile che ha SCELTO: vengono prima di quello che ha detto per caso');
});

// ---------------------------------------------------------------------------
// LE PAROLE CHE NON DEVONO USCIRE.
//
// «Cosa non dire mai di te» è una richiesta al modello: vale se il modello la
// capisce. Le parole da bloccare sono un'altra cosa — il cognome, la via, il
// nome della scuola — e lì non si può sperare: o non escono mai, o sono uscite.
// Il controllo sta nell'unico punto da cui passa tutto quello che il bot dice.

const { checkMessage, checkRisposta } = await import('../../src/features/moderation.js');
const { schedaDalProfilo, uniScheda } = await import('../../src/ai/pretrain.js');

test('una parola da non far uscire blocca la risposta, anche scritta diversa', () => {
  const imp = { maiDire: ['Taliento', 'via Mazzini'] };
  assert.equal(checkRisposta('Il mio cognome è Taliento', imp).ok, false);
  assert.equal(checkRisposta('sono TALIENTO, piacere', imp).ok, false);
  assert.equal(checkRisposta('abito in Via Mazzìni da anni', imp).ok, false,
    'accenti e maiuscole non devono servire ad aggirarla');
  assert.equal(checkRisposta('Ciao, come va oggi?', imp).ok, true);
});

test('il motivo del blocco non contiene la parola: finisce nei log', () => {
  const esito = checkRisposta('sono Taliento', { maiDire: ['Taliento'] });
  assert.equal(esito.ok, false);
  assert.ok(!/taliento/i.test(esito.reason), `il motivo la ripete: «${esito.reason}»`);
});

test('quelle parole non moderano nessuno: valgono solo su quello che dice il bot', () => {
  const imp = { maiDire: ['Taliento'] };
  assert.equal(checkMessage('ciao Taliento!', imp).ok, true,
    'un utente che scrive il cognome dello streamer non ha fatto niente di male');
  assert.equal(checkRisposta('ciao Taliento!', imp).ok, false);
});

test('ogni risposta esce da un punto solo, e lì il controllo c’è', async () => {
  const b = new Brain({});
  b._rispostaGrezza = async () => 'Mi chiamo Andrea Taliento';
  const bloccata = await b.chatReply({ channel: CANALE, streamer: { settings: { maiDire: ['Taliento'] } } });
  assert.equal(bloccata, null, 'passa da chatReply: se non passasse da _finalizza, uscirebbe');

  b._rispostaGrezza = async () => 'Stasera si gioca alle 21';
  const passa = await b.chatReply({ channel: CANALE, streamer: { settings: { maiDire: ['Taliento'] } } });
  // non uguaglianza secca: passando di qui l'anima ogni tanto ci attacca una
  // firma («✨», un tormentone). È voluto, e una prova che lo ignora è una prova
  // che passa quasi sempre — cioè la peggiore specie.
  assert.match(passa || '', /^Stasera si gioca alle 21/);
});

// ---------------------------------------------------------------------------
// LA SCHEDA PRECOMPILATA. Senza, nasce vuota per tutti e non arriva mai al bot:
// i dati per riempirne tre campi il pre-addestramento li scarica già.

test('la scheda si riempie da quello che il bot ha già letto del profilo', () => {
  assert.deepEqual(
    schedaDalProfilo({ bio: '  Andrea,   gioco da sempre ', programmazione: 'ogni sera dalle 21', paginaLink: 'https://socialbot.live/u/x' }),
    { chi: 'Andrea, gioco da sempre', orari: 'ogni sera dalle 21', dove: 'https://socialbot.live/u/x' });
});

test('senza pagina link restano i social, e solo quelli veri', () => {
  const r = schedaDalProfilo({ socials: { instagram: 'https://instagram.com/x', tiktok: 'https://tiktok.com/@x', rotto: 'non-un-url' } });
  assert.equal(r.dove, 'https://instagram.com/x · https://tiktok.com/@x');
});

test('se manca la bio del sito si ripiega su quella di Twitch', () => {
  assert.equal(schedaDalProfilo({ bioTwitch: 'Gioco e rido' }).chi, 'Gioco e rido');
  assert.equal(schedaDalProfilo({ bio: 'quella del sito', bioTwitch: 'quella di Twitch' }).chi, 'quella del sito');
});

test('quello che ha scritto lui non si tocca: si riempiono solo i vuoti', () => {
  const { scheda, messi } = uniScheda(
    { chi: 'quello che ho scritto io', evita: 'il cognome' },
    { chi: 'quello del sito', orari: 'ogni sera' });
  assert.equal(scheda.chi, 'quello che ho scritto io');
  assert.equal(scheda.orari, 'ogni sera');
  assert.equal(scheda.evita, 'il cognome');
  assert.deepEqual(messi, ['orari'], 'deve dire quali ha riempito, per non far credere di aver riscritto tutto');
});

// ---------------------------------------------------------------------------
// LA SUA PAGINA LINK, LETTA VIVA.
//
// Su /u/<login> lo streamer ha già scritto chi è, i suoi indirizzi e — nei
// blocchi FAQ — domande e risposte fatte da lui. Prima il bot ne vedeva solo i
// link, e li vedeva come li aveva trovati il pre-addestramento: una fotografia
// vecchia di settimane, mentre la pagina lui la cambia di continuo.

const { linkPage } = await import('../../src/db.js');

test('la pagina link diventa conoscenza, FAQ comprese', () => {
  linkPage.salva(CANALE, {
    headline: 'Andry', tagline: 'gioco e costruisco',
    blocchi: [
      { tipo: 'faq', voci: [{ d: 'Quanto dura la live?', r: 'Tre ore scarse, poi crollo' }] },
      { tipo: 'link', label: 'Twitch', url: 'https://twitch.tv/andryxify', sotto: 'la diretta' },
      { tipo: 'titolo', testo: 'Il mio pc' },
      { tipo: 'testo', testo: 'Ryzen 7 e una 4070' },
      { tipo: 'separatore' },
    ],
  });
  const b = new Brain({});
  const voci = b._vociDallaPagina(CANALE);
  const trova = (d) => voci.find((v) => v.domanda.includes(d));
  assert.equal(trova('Quanto dura la live?').risposta, 'Tre ore scarse, poi crollo');
  assert.match(trova('Twitch').risposta, /twitch\.tv\/andryxify/);
  assert.equal(trova('Il mio pc').risposta, 'Ryzen 7 e una 4070');
  assert.match(trova('chi è').risposta, /Andry — gioco e costruisco/);
  assert.ok(voci.every((v) => v.id === null && v.fonte === 'pagina'),
    'non sono righe del database: non si cancellano dalla dashboard, si cambiano sulla pagina');
});

test('quello che c’è sulla pagina risponde in chat, e senza ripassare da niente', () => {
  const b = new Brain({});
  scrivi([{ domanda: 'tutt’altro argomento', risposta: 'niente a che vedere' }]);
  live(false);
  assert.match(b._cercaConoscenza(CANALE, 'quanto dura la live di solito?') || '', /Tre ore scarse/);

  linkPage.salva(CANALE, { headline: 'Andry', blocchi: [{ tipo: 'faq', voci: [{ d: 'Quanto dura la live?', r: 'Due ore, non di più' }] }] });
  b._paginaCache.delete(CANALE);
  assert.match(b._cercaConoscenza(CANALE, 'quanto dura la live di solito?') || '',
    /Due ore/, 'cambiata la pagina, cambia quello che il bot sa');
});

test('una pagina spenta non parla', () => {
  linkPage.salva(CANALE, { headline: 'Andry', attiva: false, blocchi: [{ tipo: 'faq', voci: [{ d: 'Domanda', r: 'Risposta' }] }] });
  const b = new Brain({});
  assert.deepEqual(b._vociDallaPagina(CANALE), []);
});

// IL CONTESTO CHE ARRIVA AL CERVELLO E' QUELLO DEL MOMENTO (src/ai/brain.js).

test('a una domanda arrivano solo le voci che c’entrano, più le fissate', () => {
  scrivi([
    { domanda: 'regola del canale', risposta: 'niente spoiler', fissata: true },
    { domanda: 'che pc usi', risposta: 'Ryzen 7 e una 4070' },
    { domanda: 'orari delle dirette', risposta: 'ogni sera alle 21' },
    { domanda: 'codice sconto', risposta: 'ANDRY10' },
  ]);
  const scelte = cervello._conoscenzaPertinente(CANALE, 'ma che pc usi?').join(' | ');
  assert.match(scelte, /Ryzen 7/);
  assert.match(scelte, /niente spoiler/, 'la fissata entra sempre');
  assert.ok(!/ogni sera alle 21|ANDRY10/.test(scelte), `voci che non c'entrano nel contesto: ${scelte}`);
});

const CHAT = 'canalechat';
const riga = (testo, minutiFa, { bot = false, chi = 'lucia' } = {}) =>
  memory.logMessage(CHAT, bot ? 'bot' : chi, bot ? 'Bot' : chi, testo, bot, Date.now() - minutiFa * 60_000);

test('il discorso in corso comincia dopo l’ultima pausa lunga, e non va oltre la mezz’ora', () => {
  riga('di cosa parlavamo stamattina', 50);
  riga('il boss del secondo livello', 22);
  riga('stasera si prova il boss finale', 4);
  riga('dici che ce la fa?', 1, { chi: 'marco' });
  const storia = cervello._storiaRecente(CHAT, 'bot secondo te ce la fa?').map((x) => x.testo);
  assert.deepEqual(storia, ['stasera si prova il boss finale', 'dici che ce la fa?'],
    'le righe prima di una pausa di dieci minuti, o di mezz’ora fa, sono un altro discorso');
});

test('la riga a cui si risponde sta sempre in testa, anche se è uscita dalle ultime o se c’è già', () => {
  riga('consiglio: prendi lo scudo prima del ponte', 3, { bot: true });
  for (let i = 0; i < 10; i++) riga(`riga di chat numero ${i}`, 2 - i / 10, { chi: `utente${i}` });
  const padre = { testo: 'consiglio: prendi lo scudo prima del ponte', io: true };
  const storia = cervello._storiaRecente(CHAT, 'sì ma dove lo trovo?', { padre });
  assert.equal(storia.length, 8);
  assert.deepEqual(storia[0], { nome: 'io', testo: padre.testo, io: true }, 'la riga a cui si risponde è in testa');
  const ancora = cervello._storiaRecente(CHAT, 'ok', { padre: { testo: 'riga di chat numero 9', io: false } });
  assert.equal(ancora.filter((x) => x.testo === 'riga di chat numero 9').length, 1, 'se c’è già non entra due volte');
  assert.equal(ancora[0].testo, 'riga di chat numero 9', 'e anche se c’è già, sta in testa: il cervello prende quella come la riga a cui ci si riferisce');
  assert.equal(ancora.length, 8);
});
