// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Anti-bot: protezione dai follow-bot e dai bot raid, sullo stile di Sery_Bot.
//
// Tre difese, in ordine di quanto sono "sicure" (cioè quanto poco rischiano di
// colpire una persona vera):
//
//  1. RAFFICA DI FOLLOW. Un attacco follow-bot è tanti follow in pochi secondi.
//     Non serve guardare chi sono uno per uno: basta contarli. Se in una
//     finestra breve ne arrivano troppi, è quasi certo un attacco. Di default
//     AVVISA soltanto (e può chiudere la chat ai soli follower), non banna: un
//     picco può capitare anche dopo una clip virale, e bannare 100 persone vere
//     sarebbe peggio dell'attacco.
//
//  2. NOMI DA BOT NOTI. Un elenco (che cresce nel tempo) di account-bot noti e
//     di pattern dei nomi tipici dei follow-bot promozionali. Chi corrisponde
//     viene bannato. I bot BUONI (Nightbot, StreamElements, Sery_Bot…) sono
//     sempre esenti, e lo streamer può aggiungere nomi suoi da esentare.
//
//  3. ACCOUNT SOSPETTO. Solo se richiesto (costa una chiamata a Twitch per
//     follower): account creato ieri, foto profilo di default, bio vuota, nome
//     da bot → punteggio di rischio. Sopra la soglia, si agisce.
//
// Regola d'oro: broadcaster, mod, VIP e chi già segue/parla NON vengono mai
// toccati, e in dubbio si AVVISA invece di bannare. Un falso positivo qui
// significa cacciare un fan vero: costa più dell'attacco.

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { makeLog } from '../logger.js';
import { streamers, statoVivo, memory, followerElenco } from '../db.js';
import { esamina, profiloDa } from './infornate.js';
import { linguaChat } from './lingua-canale.js';
import { punteggio as punteggia, inCentesimi, nomeGenerato, canaliInsieme, segnaGiudizio, erroriDi, GIUDIZI_CHIAVE, SOGLIA_SEGNALA } from './punteggio.js';
import * as rete from './rete.js';
import { Esecutore, verdetto, AZIONI, daFare, FERMATA, CANCELLATO } from './enforcement.js';
import { NOMI_MAX, nomeAccount } from '../web/impostazioni-moderazione.js';
import * as inc from './incidenti.js';
import { daToccare, dominante, appartiene } from './gruppi.js';
import * as LIV from './livelli.js';
import * as bon from './bonifica.js';
import * as rep from './reputazione.js';
import { config } from '../config.js';
import { diInerme } from './inerme.js';
import { nomeIn } from './comandi-registro.js';
import { giudicaVendita, senzaTravestimento } from './vendita.js';
import { DI_CASA } from './esordienti.js';

const log = makeLog('antibot');

export const ANTIBOT_DEFAULT = {
  attivo: false,               // acceso? (serve il permesso Twitch di moderazione)
  // 1. raffica di follow
  raffica: true,
  rafficaQuanti: 10,           // quanti follow…
  rafficaSecondi: 30,          // …in quanti secondi fanno scattare l'allarme
  rafficaBanna: false,         // bannare i follow della raffica (aggressivo: default no)
  // 2. nomi da bot
  nomiBot: true,
  azione: 'ban',               // 'ban' | 'timeout' | 'segnala'
  timeoutSec: 1209600,         // se azione=timeout: 14 giorni
  esenti: [],                  // nomi che NON vanno mai toccati (oltre ai bot buoni)
  extra: [],                   // nomi/pattern-bot in più, aggiunti dallo streamer
  listaAuto: true,             // usa la lista di bot noti aggiornata da sola
  presenze: true,              // guarda chi sta in molti canali nostri insieme (solo segnala)
  aVuoto: false,               // sola osservazione: decide e scrive tutto, non tocca nessuno
  modo: 'bilanciata',          // quanto presto salire di livello: prudente | bilanciata | aggressiva
  // 3. account sospetto (costa una chiamata a Twitch per follow)
  controllaAccount: false,
  soglia: 70,                  // punteggio 0-100 oltre il quale si agisce
  etaMinGiorni: 3,             // più giovane di così = sospetto
  // 4. account NUOVISSIMI in chat. La modalità "Restricted" di Twitch (messaggi
  // visibili solo ai mod) NON ha un'API: un bot non può attivarla. Qui facciamo
  // l'equivalente automatico più vicino: se chi scrive ha l'account da meno di
  // "chatMinOre" e non è sub/VIP/mod, non ha messo Bit e non è fra gli esenti,
  // il messaggio viene TRATTENUTO (eliminato) o solo SEGNALATO ai mod. Il follow
  // non conta: e' un clic, e i follow-bot lo fanno. L'uscita e' `!permetti`.
  chatNuovi: false,
  chatMinOre: 24,              // "appena creato" = più giovane di tante ore
  chatNuoviAzione: 'elimina',  // 'elimina' (trattieni) | 'segnala' (lascia, avvisa)
  avvisa: true,                // scrivere in chat quando si agisce
  // 5. assetto automatico: sotto attacco lo scudo si alza da solo e si riabbassa
  assettoAuto: true,           // alza serranda + Shield Mode durante un attacco
  bloccoSulNascere: true,      // ban in blocco dell'ondata quando è artificiale
  coroQuanti: 4,               // quante bocche diverse per lo stesso messaggio = coro
  coroAzione: 'timeout',       // oltre a togliere il messaggio: 'timeout' | 'ban' | 'cancella' (solo toglierlo)
  coroPausaSec: 600,
  guardaNascita: true,         // cerca chi e' nato insieme e arriva insieme (infornate.js)
  vegliaSpento: true,          // a scudo spento guarda lo stesso, e avvisa se c'e' un attacco
  quieteMin: 5,                // minuti di silenzio prima di scendere di un livello
  testoAlzato: '',             // le frasi in chat; vuote: quelle di serie ({motivo}, {quanti})
  testoPulizia: '',
  testoPassata: '',
  togliFollow: true,           // sui follow-bot certi usa il BLOCCO, che toglie il follow
  taciFollow: true,            // sotto attacco i follow non si festeggiano (docs/SCUDO.md)
  // 6. IL BOT DEI CONSIGLI (docs/SCUDO.md): chi vende viewer e follower in chat.
  // Acceso di serie, anche con lo scudo spento: e' preciso, ed e' quello che
  // uno streamer si aspetta senza configurare niente.
  vendita: true,
  venditaAzione: 'ban',        // sul certo: 'ban' | 'timeout' | 'cancella' | 'segnala' (il probabile si toglie e basta)
  venditaPausaSec: 600,        // la pausa, se l'azione e' 'timeout' (non i 14 giorni della quarantena)
  venditaTesto: '',            // la frase in chat; vuota: quella di serie ({nome}, {cosa})
  venditaAvvisa: true,         // dirlo in chat (suo: lavora anche a scudo spento)
  venditaInsiste: true,        // chi ci riprova entro un giorno dopo un probabile prende il castigo
  venditaServizi: [],          // i nomi di servizi in piu', dello streamer
};

// Bot NOTORIAMENTE buoni: non si toccano mai. In minuscolo.
//
// Sono anche gli unici bot di servizio del prodotto: le ore guardate e il muro
// delle emote ne avevano due liste loro, scritte a mano e diverse da questa.
// Adesso le leggono da qui (BOT_DI_SERVIZIO), e «e' un bot?» lo dice solo eBot.
const BUONI = new Set([
  'nightbot', 'streamelements', 'streamlabs', 'moobot', 'wizebot', 'fossabot',
  'sery_bot', 'soundalerts', 'buttsbot', 'pretzelrocks', 'commanderroot',
  'own3d', 'tangiabot', 'kofistreambot', 'blerp', 'lattemotte', 'streamstickers',
  'creatisbot', 'phantombot', 'deepbot', 'coebot', 'botisimo', 'stay_hydrated_bot',
  'botrixoficial', 'pokemoncommunitygame', 'frostytoolsdotcom', 'streamcaptainbot',
]);
export const BOT_DI_SERVIZIO = BUONI;

// Pattern dei nomi tipici dei follow-bot promozionali ("comprati follower").
// Alta precisione di proposito: meglio lasciarne passare qualcuno che bannare
// un fan vero. La lista cresce nel tempo, e lo streamer può aggiungerne.
const PATTERN_BOT = [
  /followers?[_.]?(4|for|pro|boost|now|fast)/i,
  /(buy|get|cheap|free)[_.]?(followers?|viewers?|prime)/i,
  /(streamboo|bigfollows|streamrise|hitfollow|followerclub|viewerlabs)/i,
  /\bbot(net|army|s4u|master)\b/i,
  /(viewers?|follows?)[_.]?(bot|store|shop|market)/i,
];

const norm = (s) => String(s || '').toLowerCase().trim();

// ── Lista di bot noti, aggiornata da sola ────────────────────────────────────
// La lista scritta a mano invecchia: i follow-bot cambiano di continuo. Qui la
// teniamo aggiornata da una fonte pubblica (la stessa che usano gli strumenti
// seri di anti-bot su Twitch), con una copia su disco così regge anche se la
// fonte è momentaneamente giù, e con l'elenco dei bot BUONI che vince sempre.
let listaEsterna = new Set();
let listaInfo = { conteggio: 0, aggiornata: 0 };
const FONTE = config.listaBotUrl || 'https://api.twitchinsights.net/v1/bots/all';
const FILE = () => join(config.dataDir, 'lista-bot.json');
const MAX = 300000;                                    // tetto: non ci mangiamo la RAM

export const statoListaBot = () => ({ ...listaInfo, fonte: FONTE });

export async function caricaListaBotDaDisco() {
  try {
    const j = JSON.parse(await readFile(FILE(), 'utf8'));
    if (Array.isArray(j.nomi)) {
      listaEsterna = new Set(j.nomi.filter((n) => !BUONI.has(n)));
      listaInfo = { conteggio: listaEsterna.size, aggiornata: j.ts || 0 };
      log.info(`lista bot: ${listaEsterna.size} nomi ripresi dal disco`);
    }
  } catch { /* prima volta: nessuna copia ancora */ }
}

export async function aggiornaListaBot() {
  try {
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), 20000);
    const r = await fetch(FONTE, { signal: ac.signal, headers: { 'User-Agent': 'SocialBot anti-bot' } }).finally(() => clearTimeout(to));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const arr = Array.isArray(j.bots) ? j.bots : (Array.isArray(j) ? j : []);
    const nuovi = new Set();
    for (const b of arr) {
      const n = norm(Array.isArray(b) ? b[0] : b);
      if (n && /^[a-z0-9_]{2,30}$/.test(n) && !BUONI.has(n)) { nuovi.add(n); if (nuovi.size >= MAX) break; }
    }
    if (nuovi.size < 100) throw new Error('lista sospettosamente corta, ignorata');
    listaEsterna = nuovi;
    listaInfo = { conteggio: nuovi.size, aggiornata: Date.now() };
    await writeFile(FILE(), JSON.stringify({ ts: listaInfo.aggiornata, nomi: [...nuovi] })).catch(() => {});
    log.info(`lista bot aggiornata: ${nuovi.size} nomi noti`);
    return nuovi.size;
  } catch (e) {
    log.warn('lista bot non aggiornata (tengo l\'ultima buona):', e?.message || e);
    return 0;
  }
}

// Un nome è da follow-bot? (esclusi i bot buoni e gli esentati dello streamer)
// La lista aggiornata e' di nomi di Twitch: su Kick quel nome puo' essere di
// un'altra persona, e non vale. La FORMA del nome (i bot promozionali) vale
// dappertutto: e' come e' fatto il nome, non chi lo porta.
export function nomeBot(login, cfg = {}, piattaforma = 'twitch') {
  const l = norm(login);
  if (!l) return false;
  if (BUONI.has(l)) return false;
  if (esente(cfg, l, piattaforma)) return false;
  if (inLista(cfg.extra, l, piattaforma)) return true;   // esatto, aggiunto dallo streamer
  if (piattaformaScudo(piattaforma) === 'twitch' && cfg.listaAuto !== false && listaEsterna.has(l)) return true;   // lista aggiornata
  return PATTERN_BOT.some((re) => re.test(l));
}

// Le due domande sul nome, separate: e' nella lista pubblica (e lo streamer
// la usa)? ha la forma dei bot promozionali? La lista dei follower le dice
// come motivi diversi, perche' per chi legge sono due cose diverse.
export const inListaBot = (login, cfg = {}) => cfg.listaAuto !== false && listaEsterna.has(norm(login));
export const nomePromozionale = (login) => PATTERN_BOT.some((re) => re.test(norm(login)));

// E' UN BOT? Per le cose che contano le PERSONE (monete, ore guardate, presenze)
// la domanda e' un fatto, non una scelta dello scudo: un bot di servizio, un bot
// della lista aggiornata, un nome da bot o uno della lista «Blocca sempre» non
// e' pubblico, anche se lo scudo non lo blocca. Lo streamer resta l'ultima
// parola solo per dire «questo NON e' un bot» (gli esentati).
export function eBot(login, cfg = {}) {
  const l = norm(login);
  if (!l) return false;
  if (BUONI.has(l)) return true;
  if ((cfg.esenti || []).map(norm).includes(l)) return false;
  if ((cfg.extra || []).map(norm).filter(Boolean).includes(l)) return true;
  return listaEsterna.has(l) || PATTERN_BOT.some((re) => re.test(l));
}
export const scudoDi = (channel) => ({ ...ANTIBOT_DEFAULT, ...(streamers.get(norm(channel))?.settings?.antibot || {}) });
export const ePersona = (channel, login) => !eBot(login, scudoDi(channel));

// UNA PERSONA E' (piattaforma, nome). Un «mario» su Twitch e un «mario» su Kick
// sono due persone: nelle liste dello streamer quello di Kick si scrive
// «kick:mario», e un nome senza prefisso e' di Twitch, come e' sempre stato.
// Cosi' «Blocca sempre» su Kick non tocca mai chi ha lo stesso nome su Twitch,
// e il contrario (docs/SCUDO.md, «Su Kick»).
export const piattaformaScudo = (p) => (p === 'kick' ? 'kick' : 'twitch');
export const chiavePersona = (piattaforma, login) => (piattaformaScudo(piattaforma) === 'kick' ? 'kick:' : '') + norm(login);
const inLista = (lista, login, piattaforma) => (lista || []).map(norm).filter(Boolean).includes(chiavePersona(piattaforma, login));
const esente = (cfg, login, piattaforma) => inLista(cfg.esenti, login, piattaforma);
// Le finestre che contano follow e cori: separate per piattaforma. Sono due
// popolazioni con ritmi loro, e i nomi si ripetono fra le due.
const finestraDi = (channel, piattaforma) => norm(channel) + (piattaformaScudo(piattaforma) === 'kick' ? '|kick' : '');

// La lista «Blocca sempre» e' dello streamer, e dice «sempre»: vale con lo
// scudo acceso anche quando l'elenco dei nomi da bot e' spento. Prima stava
// dentro nomeBot, e spegnendo quell'elenco si spegneva anche lei.
export function inBloccaSempre(login, cfg = {}, piattaforma = 'twitch') {
  const l = norm(login);
  if (!l || BUONI.has(l)) return false;
  if (esente(cfg, l, piattaforma)) return false;
  return inLista(cfg.extra, l, piattaforma);
}

// Quanto è "nuovo di zecca e vuoto" un account? Ritorna { rischio, motivi }.
// u = oggetto utente Helix (created_at, profile_image_url, description, login).
// Il giudizio su un account. I punti li fa il motore in punteggio.js, che è una
// funzione pura e non sa niente di Twitch: qui si raccolgono i fatti e glieli
// si passano. Il numero esce anche in centesimi perché le impostazioni salvate
// degli streamer parlano quella lingua («soglia: 70»).
//
// `forte` è la cosa che conta più del numero: dice se fra i punti c'è almeno un
// fatto che una persona non può produrre — il nome riconosciuto o la presenza
// in molti canali insieme. Senza, il giudizio può far GUARDARE e non può far
// agire, per quanto sia alto. Il perché sta in docs/PUNTEGGIO.md, col conto di
// quanto prende uno spettatore nuovo e timido.
export function valutaAccount(u, cfg = {}, extra = {}) {
  if (!u) return { rischio: 0, motivi: [], punti: 0, forte: false };
  const login = norm(u.login);
  const g = punteggia({
    utente: u,
    nomeNoto: !!(login && cfg.listaAuto !== false && listaEsterna.has(login)),
    nomePattern: nomeBot(login, cfg) && !listaEsterna.has(login),
    nomeGenerato: nomeGenerato(login),
    canaliInsieme: extra.canaliInsieme ?? canaliInsieme(login),
    sconto: extra.sconto ?? rep.di(extra.canale || '', login).sconto,
    reteCanali: extra.reteCanali ?? rete.quantiLoSegnalano(login),
    maiScritto: !!extra.maiScritto,
    nonSegue: !!extra.nonSegue,
    ondataIngressi: !!extra.ondataIngressi,
  });
  return { rischio: inCentesimi(g.punti), motivi: g.motivi, punti: g.punti, forte: g.forte, famiglie: g.famiglie };
}

// ── Rilevatore di raffiche, per canale ──────────────────────────────────────
// Solo timestamp in memoria, potati da soli: niente su chi ha seguito.
const raffiche = new Map();          // channel → fino a quando siamo "in allarme"
// La data di nascita di un account non cambia mai: la si chiede una volta e la
// si tiene. Chiave = userId. Potato quando è troppo grande.
const nascita = new Map();           // userId → { creato: ms|0 }
// A chi l'avviso del trattenimento e' gia' stato detto: una volta per persona.
// Ripeterlo a ogni messaggio e' spam per la chat e gogna per chi scrive.
const avvisati = new Map();          // channel → Set(userId)
// A chi il bot dei consigli ha gia' tolto un messaggio, e quando.
const dubbi = new Map();             // 'finestra|login' → ts
const INSISTE_MS = 24 * 3600_000;
const giornate = new Map();          // finestra → i follow dell'ultimo giorno, col profilo quando si sa
const esordi = new Map();            // finestra → chi ha scritto qui per la prima volta da poco
const GIORNATA_MS = 24 * 3600 * 1000, GIORNATA_MAX = 1000;
const ESORDI_MS = 10 * 60 * 1000, ESORDI_MAX = 500;
const INSIEME_MS = 60 * 1000;        // scrivere per la prima volta «insieme»: entro un minuto
const AVVISATI_MAX = 5000;
function primoAvviso(channel, userId) {
  let v = avvisati.get(channel);
  if (!v) { v = new Set(); avvisati.set(channel, v); }
  if (v.has(userId)) return false;
  if (v.size >= AVVISATI_MAX) v.delete(v.values().next().value);
  v.add(userId);
  return true;
}
// Quanti nomi puo' tenere ciascuna lista dello streamer, «Blocca sempre»
// (extra) e «Non toccare mai» (esenti): il tetto e' quello del salvataggio, non
// una copia. Si aggiunge un nome solo da qui, che sia il pannello, «Da
// rivedere» o !permetti: prima due strade accettavano fino a 2000 nomi e il
// salvataggio dopo li tagliava a 200 senza dirlo.
export const ESENTI_MAX = NOMI_MAX;
const NOME_TWITCH = /^[a-z0-9_]{2,30}$/;
// Un nome si legge con la regola del salvataggio: uno che il salvataggio
// scarterebbe non entra nemmeno qui, invece di sparire alla prossima volta.
export function conNome(lista, nome) {
  const l = (Array.isArray(lista) ? lista : []).map(nomeAccount).filter(Boolean);
  const n = nomeAccount(nome);
  if (!n) return { lista: l, valido: false, piena: false, nuovo: false };
  if (l.includes(n)) return { lista: l, valido: true, piena: false, nuovo: false };
  if (l.length >= ESENTI_MAX) return { lista: l, valido: true, piena: true, nuovo: false };
  return { lista: [...l, n], valido: true, piena: false, nuovo: true };
}

function aggiungi(mappa, chiave, voce, dura, massimo) {
  const voci = (mappa.get(chiave) || []).filter((v) => voce.ts - v.ts < dura && v.userId !== voce.userId);
  voci.push(voce);
  if (voci.length > massimo) voci.splice(0, voci.length - massimo);
  mappa.set(chiave, voci);
  return voci;
}

// Quanti follower senza foto e senza bio ha di solito questo canale. Senza una
// lista abbastanza lunga si suppone che siano tanti: serve a non sbagliare.
function vuotiNormali(channel) {
  try {
    const { su, quanti } = followerElenco.vuoti(norm(channel));
    if (su >= 200) return Math.min(0.9, Math.max(0.3, quanti / su));
  } catch (e) { /* un database di prova senza l'elenco */ }
  return 0.6;
}

export const inRaffica = (channel) => (raffiche.get(channel) || 0) > Date.now();

// Solo per il simulatore e le prove: lo scudo tiene le sue finestre in memoria
// e due attacchi giocati di fila nello stesso processo si mescolerebbero.
export function azzeraStati() {
  raffiche.clear(); nascita.clear(); raidRecenti.clear(); avvisati.clear();
  finestreLunghe.clear(); cori.clear(); ondate.clear(); ritmi.clear(); giornate.clear(); esordi.clear();
  for (const [, a] of assetti) { if (a.timer) clearTimeout(a.timer); }
  assetti.clear();
}

// ── Registro degli interventi (la "certezza") ────────────────────────────────
// Lo scudo non deve solo agire: deve LASCIARE TRACCIA. Ogni intervento (ban,
// timeout, raffica, trattenuta in chat, segnalazione, raid) finisce qui con
// l'esito REALE su Twitch (andato o fallito). Lo streamer lo rivede dalla sua
// console, risolve le segnalazioni e all'occorrenza annulla. Persistito su
// disco, con un tetto per canale così non cresce all'infinito.
const AZIONI_ESECUTORE = new Set(['blocca', 'ban', 'timeout', 'cancella', 'limita']);
const DA_RACCONTARE = new Set(['assetto', 'raffica', 'blocco', 'coro', 'presenza', 'segnala', 'raid']);

const REG_MAX = 500;
const registriMem = new Map();          // channel → [voce, …] (le recenti in coda)
let regSeq = 0;
let regDaSalvare = false;
let regTimer = null;
const REG_FILE = () => join(config.dataDir, 'registro-antibot.json');

function nuovoId() { return Date.now().toString(36) + '-' + (regSeq++).toString(36); }

// Registra un intervento. azione: quelle dell'esecutore (AZIONI in
// enforcement.js) piu' segnala, raffica, blocco, bonifica, assetto, raid,
// chat-segnala, permesso e sbanna. esito: fatto|fallito|avviso|in-attesa|a-vuoto.
// stato: aperto (da rivedere) | chiuso | risolto. Il pannello da' un nome a
// ciascuno (scudoAzioneTesto, scudoEsito), e test/unita/livelli.test.mjs
// controlla che non ne manchi nessuno.
export function registra(channel, dati) {
  const ch = norm(channel);
  // Si scrive solo per un canale che c'e'. Un lavoro ancora in volo (una
  // chiamata a Twitch, una bonifica) puo' tornare dopo che l'account e' stato
  // cancellato: la sua riga riaprirebbe il registro di chi se n'e' andato.
  if (!ch || !streamers.get(ch)) return null;
  const arr = registriMem.get(ch) || [];
  // L'INCIDENTE della riga: quello aperto adesso, o quello che chi registra
  // dice (l'esecutore lo sa, e una riga che arriva un attimo dopo la chiusura
  // e' ancora di quell'attacco). Senza, il rapporto di un attacco non sapeva
  // quali righe del registro erano sue.
  // Una riga FUORI dall'attacco (`fuoriAttacco`): quello che lo streamer fa a
  // mano dalla lista dei follower non e' una mossa della difesa, e contato
  // nell'attacco aperto ne gonfierebbe il rapporto.
  let incidente = dati.fuoriAttacco ? '' : String(dati.incidente || '');
  if (!incidente && !dati.fuoriAttacco) { try { incidente = inc.aperto(ch)?.id || ''; } catch (e) { incidente = ''; } }
  const voce = {
    id: nuovoId(), ts: Date.now(),
    login: norm(dati.login) || '', userId: dati.userId || '',
    ...(dati.piattaforma === 'kick' ? { piattaforma: 'kick' } : {}),
    azione: dati.azione || 'segnala', motivo: String(dati.motivo || ''),
    esito: dati.esito || 'fatto', stato: dati.stato || 'chiuso', ris: null,
    ...(incidente ? { incidente } : {}),
  };
  arr.push(voce);
  if (arr.length > REG_MAX) arr.splice(0, arr.length - REG_MAX);
  registriMem.set(ch, arr);
  programmaSalvataggioReg();

  // La lista dei follower sa subito chi e' stato bloccato o sbloccato, da
  // chiunque (lo scudo in un attacco, la bonifica, la lista stessa). Un
  // bloccato non segue piu': lasciarlo fra i follower vorrebbe dire offrirlo a
  // un «togli il follow» che, sbloccandolo, gli riaprirebbe la porta.
  try {
    // e' la lista di Twitch: una riga di Kick ha un id di Kick, che li' e' un altro
    if (voce.userId && voce.esito === 'fatto' && voce.piattaforma !== 'kick') {
      if (voce.azione === 'blocca') followerElenco.segnaStato(ch, voce.userId, 'bloccato', voce.ts, { uscito: true });
      else if (voce.azione === 'sblocca') followerElenco.sbloccato(ch, voce.userId, voce.ts);
    }
  } catch (e) { /* la lista dei follower non c'e' (un database di prova): niente da segnare */ }

  // L'incidente si riempie da qui, che e' l'unico punto da cui passa tutto.
  // Le AZIONI si contano e basta: quattrocento righe «bloccato» in una timeline
  // non raccontano niente, un numero si'. Gli eventi salienti invece si
  // raccontano, perche' sono quelli che rispondono a «cos'e' successo e quando».
  try {
    if (dati.fuoriAttacco) { /* fuori dall'attacco: non si conta e non si racconta */ }
    else if (AZIONI_ESECUTORE.has(voce.azione)) inc.segnaAzione(ch, { azione: voce.azione, esito: voce.esito });
    else if (DA_RACCONTARE.has(voce.azione)) inc.racconta(ch, `${voce.azione}: ${voce.motivo}`.slice(0, 200));
  } catch (e) {  }
  return voce;
}

export function registro(channel, { limite = 100 } = {}) {
  const arr = registriMem.get(norm(channel)) || [];
  return arr.slice(-limite).reverse();
}

// Le righe di un attacco: quelle che portano il suo id.
export function registroDi(channel, incidente) {
  const id = String(incidente || '');
  if (!id) return [];
  return (registriMem.get(norm(channel)) || []).filter((v) => v.incidente === id);
}

// Per la cancellazione dell'account: il registro e' in un file per tutti.
export function dimenticaRegistro(channel) {
  const ch = norm(channel);
  if (!registriMem.delete(ch)) return false;
  regDaSalvare = true;
  salvaRegistro().catch(() => {});
  return true;
}

export function segnalazioniAperte(channel) {
  return (registriMem.get(norm(channel)) || []).filter((v) => v.stato === 'aperto').reverse();
}

// Lo streamer chiude una segnalazione: 'ignora' (era ok), 'permetti' (esenta),
// 'ban'/'timeout' (l'ha già gestita il chiamante). Qui si segna solo l'esito.
export function risolviSegnalazione(channel, id, esito) {
  const arr = registriMem.get(norm(channel)) || [];
  const v = arr.find((x) => x.id === id && x.stato === 'aperto');
  if (!v) return null;
  v.stato = 'risolto';
  v.ris = { esito: String(esito || 'ignora'), ts: Date.now() };
  programmaSalvataggioReg();
  return v;
}

export function sintesiRegistro(channel) {
  const arr = registriMem.get(norm(channel)) || [];
  const ora = Date.now(), g = 86400000;
  const perAzione = {};
  let oggi = 0, settimana = 0, aperte = 0;
  for (const v of arr) {
    perAzione[v.azione] = (perAzione[v.azione] || 0) + 1;
    if (ora - v.ts < g) oggi++;
    if (ora - v.ts < 7 * g) settimana++;
    if (v.stato === 'aperto') aperte++;
  }
  return { totale: arr.length, oggi, settimana, aperte, perAzione };
}

function programmaSalvataggioReg() {
  regDaSalvare = true;
  if (regTimer) return;
  regTimer = setTimeout(salvaRegistro, 4000);
  if (regTimer.unref) regTimer.unref();
}

export async function salvaRegistro() {
  regTimer = null;
  if (!regDaSalvare) return;
  regDaSalvare = false;
  const obj = {};
  for (const [ch, arr] of registriMem) obj[ch] = arr;
  await writeFile(REG_FILE(), JSON.stringify(obj)).catch((e) => log.warn('registro non salvato su disco:', e?.message || e));
}

export async function caricaRegistroDaDisco() {
  try {
    const j = JSON.parse(await readFile(REG_FILE(), 'utf8'));
    for (const ch of Object.keys(j || {})) {
      if (!Array.isArray(j[ch])) continue;
      // Difesa da file corrotto/manomesso: teniamo solo voci ben formate, così
      // sintesiRegistro/registro non esplodono su una riga null o senza campi.
      const buoni = j[ch].filter((v) => v && typeof v === 'object' && v.id && v.azione);
      registriMem.set(norm(ch), buoni.slice(-REG_MAX));
    }
    log.info(`registro anti-bot: ripreso per ${registriMem.size} canali`);
  } catch (e) { /* prima volta: nessun file */ }
}

// ── Assetto del canale: un livello solo, che sale e scende da sé ────────────
// Prima ogni difesa aveva il suo interruttore e il suo timer, e lo streamer
// doveva capirli uno per uno per essere protetto. Ora c'è UN livello per canale:
// sale quando arriva evidenza, e scende da solo dopo un periodo di quiete.
// Tutte le difese leggono quello. Un fatto, un posto dove è scritto.
// I sei livelli stanno in livelli.js, insieme a cosa cambia a ogni scalino.
// Qui restano i due nomi che il resto del mondo usa per parlarne.
export const ASSETTO = { CALMA: 'calma', SOSPETTO: 'allerta', ATTACCO: 'attacco', SERRATA: 'serrata' };
export const { LIVELLI, MODI, assettoDi, punteggioAttacco, livelloDa } = LIV;

// «Almeno attacco» invece di «esattamente attacco»: con sei livelli il
// confronto secco lascerebbe fuori la serrata, che è più grave — e una difesa
// che si spegne quando le cose peggiorano è il peggior difetto possibile.
export const almeno = (channel, quale) => LIV.almeno(assetto(channel).livello, quale);

// Il motivo, scritto una volta sola a partire dai segnali. Ricomporlo a mano in
// ogni punto vorrebbe dire tenere la stessa frase in cinque posti.
function motivoDa(s = {}, punti = 0) {
  const pezzi = [];
  if (s.follow) pezzi.push(`${s.follow} follow (soglia ${s.soglia})`);
  if (s.artificiale) pezzi.push('cadenza da macchina');
  if (s.gruppo) pezzi.push('nomi dalla stessa fabbrica');
  if (s.nati) pezzi.push(`${s.nati} account nati insieme`);
  if (s.facce) pezzi.push(`${s.facce} account nati insieme che scrivono`);
  if (s.vuoti) pezzi.push('quasi tutti senza foto e senza bio');
  if (s.frazioneNuovi) pezzi.push('account di pochi minuti che scrivono insieme');
  if (s.coro) pezzi.push(`stesso messaggio da ${s.coroBocche} account`);
  if (s.ondaLenta) pezzi.push('gocciolamento su dieci minuti');
  return `${punti}/100 · ${pezzi.join(' · ') || 'movimento sospetto'}`;
}

// Che razza di attacco e'. Si legge da come l'ha descritto chi ha dato
// l'allarme: e' l'unico che lo sa, e riscriverlo da capo altrove vorrebbe dire
// tenere la stessa cosa in due posti.
//
// Prima si leggeva dal TESTO del motivo, e «onda lenta» non c'era mai: il
// motivo dice «gocciolamento su dieci minuti», e il gocciolamento finiva fra le
// ondate di follow. Adesso si legge dai SEGNALI, che sono la stessa cosa da cui
// nasce il motivo; il testo resta solo per chi non ne ha.
export function tipoDi(motivo = '', segnali = null) {
  const sg = segnali && typeof segnali === 'object' ? segnali : null;
  if (sg) {
    if (sg.coro) return 'coro';
    if (sg.facce || sg.frazioneNuovi) return 'facce-nuove';
    if (sg.ondaLenta) return 'onda-lenta';
    if (sg.follow) return 'ondata-follow';
  }
  const m = String(motivo).toLowerCase();
  if (m.includes('stesso messaggio')) return 'coro';
  if (m.includes('gocciolamento') || m.includes('onda lenta')) return 'onda-lenta';
  if (m.includes('follow')) return 'ondata-follow';
  return 'ignoto';
}
export const RAID_GRANDE = 50;           // da qui un raid si scrive nel registro
const assetti = new Map();               // channel -> { livello, da, motivo, ripristino, timer }

// La SERRANDA e' l'unica cosa dell'assetto che deve sopravvivere a un riavvio,
// e non per riprendere l'allarme: per DISFARLO. Quando lo scudo si alza, il bot
// accende su Twitch la chat ai soli follower, la modalita' lenta e lo Shield
// Mode, e si segna in `ripristino` quali ha acceso LUI. Quel foglietto stava in
// memoria: se il processo moriva a scudo alzato, il bot al riavvio tornava in
// pace — ma il canale restava chiuso, e non era rimasto nessuno a riaprirlo. Lo
// streamer se lo trovava cosi' finche' non se ne accorgeva da solo.
const CHIAVE_SERRANDA = 'serranda';

function segnaSerranda(ch, a) {
  try {
    const rip = a?.ripristino || {};
    if (rip.follower || rip.lenta || rip.shield) statoVivo.scrivi(ch, CHIAVE_SERRANDA, { ripristino: rip, da: a.da || Date.now() });
    else statoVivo.togli(ch, CHIAVE_SERRANDA);
  } catch (e) {  }
}

export function assetto(channel) {
  const a = assetti.get(norm(channel));
  if (!a) return { livello: LIV.LIVELLI[0], numero: 0, punti: 0, motivo: '', da: 0 };
  return { livello: a.livello, numero: LIV.N[a.livello] ?? 0, punti: a.punti || 0, motivo: a.motivo, da: a.da, segnali: a.segnali || {} };
}

// SOTTO ATTACCO IL FOLLOW NON SI FESTEGGIA (docs/SCUDO.md). Lo decide il
// livello (`taciFollow` in livelli.js), e due scelte dello streamer: la levetta
// (accesa di serie) e la sola osservazione, in cui lo scudo non cambia niente
// sul canale e scrive soltanto che l'avrebbe fatto. Lo chiede il bot per ogni
// follow di Twitch, DOPO averlo fatto vedere allo scudo: cosi' anche il follow
// che fa scattare l'attacco e' gia' dentro.
// Quando e' successo secondo Twitch. Una notizia vecchia (un riaggancio che la
// ripete) vale come arrivata adesso.
function oraDi(quando) {
  const t = Date.parse(quando || ''), adesso = Date.now();
  return Math.abs(adesso - t) < LUNGA_MS ? t : adesso;
}

export function taciFollow(channel, cfg = scudoDi(channel)) {
  if (!cfg?.attivo || cfg.taciFollow === false || cfg.aVuoto === true) return false;
  return assettoDi(assetto(channel).livello).taciFollow === true;
}

// Un follow taciuto si conta nell'incidente: e' l'unico posto in cui resta, e
// il conto dice allo streamer quanta festa gli e' stata risparmiata.
export function contaTaciuto(channel) {
  try { inc.segnaTaciuto(norm(channel)); } catch (e) {  }
}

// ── Ritmo abituale del canale ───────────────────────────────────────────────
// Una soglia sola non può valere per un canale da dieci spettatori e per uno da
// cinquemila: su quello grande dieci follow in mezzo minuto sono un martedì
// qualunque, su quello piccolo sono un attacco. Teniamo quindi il ritmo
// ABITUALE di ciascun canale — media esponenziale dell'intervallo fra follow —
// e la soglia diventa uno scostamento da lì invece di un numero calato dall'alto.
//
// Il ritmo si aggiorna SOLO in tempo di pace: se lo aggiornassimo anche durante
// un attacco, l'attacco insegnerebbe al canale che quella è la normalità.
const ritmi = new Map();                 // channel → { medio, visti, ultimo }
const RITMO_MIN_STORIA = 30;             // sotto questo si usa il valore dichiarato
// E NON BASTA IL NUMERO: serve che quei trenta follow siano stati raccolti in
// un tempo lungo. Trenta follow in due minuti non sono «il ritmo abituale del
// canale», sono un episodio — e se l'episodio è un gocciolamento di bot, il
// canale impara che quella è la sua normalità e la soglia si alza fino a
// coprire l'attacco. Misurato sullo scenario dell'onda lenta: la soglia
// passava da quaranta a settecentocinquanta, e centocinquanta follow finti
// passavano indisturbati. Il ritmo si impara in pace E con calma.
const RITMO_MIN_ORE = 6;

// Il ritmo e' una cosa IMPARATA, e ci vogliono trenta follow per impararla.
// In memoria non ci arrivava mai: fra una pubblicazione e l'altra un canale
// piccolo trenta follow non li fa, quindi la soglia adattiva restava per sempre
// quella dichiarata e tutto il ragionamento sul "ritmo abituale" non entrava
// mai in funzione. Adesso quello che il canale ha imparato resta. L'ultimo
// istante NON si salva: l'intervallo a cavallo di un riavvio non vuol dire
// niente, e il primo follow dopo riparte senza contribuire alla media.
const CHIAVE_RITMO = 'ritmo';
const SALVA_RITMO_MS = 60_000;           // si riscrive al piu' una volta al minuto per canale
const RITMO_VECCHIO_MS = 90 * 24 * 60 * 60 * 1000;
let _ritmiPresi = false;

function ritmiPronti() {
  if (_ritmiPresi) return;
  _ritmiPresi = true;
  try {
    for (const r of statoVivo.tutti(CHIAVE_RITMO, RITMO_VECCHIO_MS)) {
      const medio = Number(r.dato?.medio) || 0;
      if (medio > 0) ritmi.set(norm(r.channel), { medio, visti: Number(r.dato?.visti) || 0, ultimo: 0, salvato: 0, da: Number(r.dato?.da) || 0 });
    }
  } catch (e) {  }
}

function segnaRitmo(channel, ora) {
  ritmiPronti();
  const r = ritmi.get(channel) || { medio: 0, visti: 0, ultimo: 0, salvato: 0, da: ora };
  if (!r.da) r.da = ora;
  if (r.ultimo) {
    const dt = Math.min(600000, ora - r.ultimo);
    r.medio = r.medio ? r.medio * 0.88 + dt * 0.12 : dt;
    r.visti++;
  }
  r.ultimo = ora;
  ritmi.set(channel, r);
  if (r.medio && ora - (r.salvato || 0) > SALVA_RITMO_MS) {
    r.salvato = ora;
    try { statoVivo.scrivi(channel, CHIAVE_RITMO, { medio: r.medio, visti: r.visti, da: r.da }); } catch (e) {  }
  }
  return r;
}

// Quanti follow, in questa finestra, sono davvero anomali per QUESTO canale.
export function sogliaRaffica(channel, cfg = {}, ora) {
  const base = Math.max(3, Number(cfg.rafficaQuanti ?? 10));
  const w = Number(cfg.rafficaSecondi ?? 30) * 1000;
  ritmiPronti();
  const r = ritmi.get(norm(channel));
  if (!r || r.visti < RITMO_MIN_STORIA || !r.medio || !ritmoMaturo(r, ora)) return base;
  const normale = w / r.medio;                       // follow attesi nella finestra
  return Math.max(base, Math.ceil(normale * 4));
}

// ── L'onda lenta ────────────────────────────────────────────────────────────
// La finestra breve vede il picco: duecento follow in cinque secondi. Non vede
// il gocciolamento: un follow ogni quattro secondi per dieci minuti sono
// centocinquanta follow finti che passano indisturbati. Serve una seconda
// finestra, lunga, confrontata anch'essa col ritmo abituale.
const LUNGA_MS = 10 * 60 * 1000;
const finestreLunghe = new Map();        // channel → [ts, …]

// Il ritmo vale se e' stato imparato con calma: tanti follow, ma anche tanto
// tempo. Sennò e' la fotografia di un momento, non l'abitudine di un canale.
// Si misura sul tempo DEGLI EVENTI, come tutto il resto: l'orologio di adesso e
// l'istante in cui è cominciato l'apprendimento devono essere la stessa scala,
// sennò il confronto non vuol dire niente.
const ritmoMaturo = (r, ora) => !!r?.da && ((Number.isFinite(ora) ? ora : Date.now()) - r.da) >= RITMO_MIN_ORE * 3600000;

function segnaLunga(channel, ora, userId = '', login = '') {
  const arr = (finestreLunghe.get(channel) || []).filter((v) => ora - v.ts < LUNGA_MS);
  arr.push({ ts: ora, userId, login });
  finestreLunghe.set(channel, arr);
  const r = ritmi.get(channel);
  const attesi = (r && r.visti >= RITMO_MIN_STORIA && r.medio && ritmoMaturo(r, ora)) ? LUNGA_MS / r.medio : 0;
  const soglia = Math.max(40, Math.ceil(attesi * 5));
  return { quanti: arr.length, onda: arr.length >= soglia, soglia, voci: arr };
}

// ── Il coro ─────────────────────────────────────────────────────────────────
// È questo il segno dell'hate-raid, e finora mancava del tutto: non conta chi
// scrive né da quanto esiste, conta che LO STESSO messaggio esca da molte bocche
// diverse in pochi secondi. La ricerca sul fenomeno usa proprio la somiglianza
// del contenuto come rilevatore primario.
//
// La firma normalizza via accenti, link, punteggiatura e spazi: gli attacchi
// variano quei dettagli apposta. I messaggi corti non entrano — "lol", "W",
// una emote scritta da venti persone insieme è una chat viva, non un attacco.
const cori = new Map();                  // channel → Map(firma → { primo, chi:Set })
// Quanto dev'essere lungo un messaggio per entrare nel confronto. Quattordici
// caratteri erano troppo pochi: «io stavo per morire» ne fa diciannove ed è una
// frase che venti persone scrivono insieme senza essere un attacco. Misurato
// sugli scenari, con quella soglia una chat viva perdeva sette persone su
// trenta. Un messaggio d'attacco tipico — «seguimi sul mio canale trovi tutti i
// regali nel profilo» — ne fa cinquantacinque.
const CORO_MIN_LUNGHEZZA = 30;
const CORO_MIN_PAROLE = 5;
const CORO_MS = 30000;
// Quanto dura il contesto di un raid vero. Twitch ci dice quando arriva gente
// da un altro canale: in quel momento molte bocche che dicono la stessa cosa
// sono un saluto, non un coro. Non è una libera uscita — chi scrive spam viene
// preso lo stesso — è che per gridare «attacco» servono più bocche.
const RAID_CONTESTO_MS = 10 * 60 * 1000;
const raidRecenti = new Map();           // channel → fino a quando

export function firmaMessaggio(testo) {
  const t = senzaTravestimento(testo)
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (t.length < CORO_MIN_LUNGHEZZA) return '';
  if (t.split(' ').filter(Boolean).length < CORO_MIN_PAROLE) return '';
  return t.slice(0, 140);
}

// Due frasi sono la stessa anche se una ha una coda a caso: contano le parole
// in comune, non l'uguaglianza.
const parole = (firma) => new Set(firma.split(' '));
function simili(a, b) {
  let insieme = 0;
  for (const x of a) if (b.has(x)) insieme++;
  return insieme >= CORO_MIN_PAROLE && insieme / Math.min(a.size, b.size) >= 0.75;
}
const frasiVicine = (channel, ora) => {
  let m = cori.get(channel);
  if (!m) { m = new Map(); cori.set(channel, m); }
  for (const [k, v] of m) if (ora - v.primo > CORO_MS) m.delete(k);
  if (m.size > 400) m.delete(m.keys().next().value);
  return m;
};

// `chi`: { login, userId, id, noto, casa }. `noto` e' chi qui aveva gia' scritto,
// `casa` lo streamer, i mod, i VIP e gli abbonati. Una frase che gira fra loro e'
// un tormentone: il coro e' fatto di estranei.
function segnaCoro(channel, testo, chi, cfg, quando) {
  const f = firmaMessaggio(testo);
  if (!f) return { coro: false, quanti: 0 };
  const ora = Number.isFinite(quando) ? Number(quando) : Date.now();
  const m = frasiVicine(channel, ora);
  const p = parole(f);
  const v = m.get(f) || [...m.values()].find((x) => simili(x.parole, p)) || { primo: ora, chi: new Set(), quando: [], parole: p, noti: new Set(), voci: [] };
  if (![...m.values()].includes(v)) m.set(f, v);
  const login = norm(chi.login);
  if (chi.casa) v.casa = true;
  if (chi.casa || (chi.noto && !v.chi.has(login))) { v.noti.add(login); return { coro: false, quanti: v.chi.size, testo: f }; }
  if (!v.chi.has(login)) v.quando.push(ora);
  v.chi.add(login);
  v.voci.push({ login, userId: chi.userId, id: chi.id });
  const quanti = Number(cfg.coroQuanti ?? 4);
  if (v.chi.size < quanti) return { coro: false, quanti: v.chi.size, testo: f };
  if (v.casa || (v.noti.size >= 2 && v.noti.size >= v.chi.size / 4)) return { coro: false, quanti: v.chi.size, testo: f, tormentone: true };
  // Sotto un raid vero e' normale che trenta persone scrivano la stessa cosa: la
  // scrivono apposta, tutte insieme. Li' si guarda la cadenza, e il giudizio si
  // rifa' quando le bocche raddoppiano.
  if ((raidRecenti.get(channel) || 0) > ora) {
    if (v.giudizio === undefined || v.chi.size >= (v.prossimoEsame || 0)) {
      v.giudizio = ondataArtificiale(v.quando.map((t, i) => ({ ts: t, login: 'x' + i })), cfg).certo;
      v.prossimoEsame = v.chi.size * 2;
    }
    if (!v.giudizio) return { coro: false, quanti: v.chi.size, testo: f, raid: true };
  }
  const voci = v.voci.splice(0);
  return { coro: true, quanti: v.chi.size, testo: f, voci };
}

// ── Chi c'era nell'ondata ───────────────────────────────────────────────────
// Per fermare un follow-bot SUL NASCERE non basta bannare i follow che arrivano
// dopo l'allarme: i primi — quelli che l'allarme lo hanno fatto scattare — sono
// già passati. Teniamo quindi chi ha seguito nella finestra, per la sola durata
// della finestra, così quando scatta l'attacco possiamo prenderli tutti,
// compresi quelli di partenza. Nomi e id spariscono appena la finestra scorre.
const ondate = new Map();                // channel → [{ ts, userId, login }]

function segnaOndata(channel, ora, userId, login, wMs) {
  const arr = (ondate.get(channel) || []).filter((v) => ora - v.ts < wMs);
  arr.push({ ts: ora, userId, login });
  ondate.set(channel, arr);
  return arr;
}

// ── È un'ondata artificiale o è andata bene una clip? ───────────────────────
// Questa è la domanda che decide se si bannano cento account o no, e sbagliarla
// costa: bannare cento fan veri è peggio dell'attacco. Non si tira a indovinare,
// si misura — e senza chiamare Twitch, perché durante un'ondata ogni chiamata
// per follow amplificherebbe l'attacco.
//
// 1. LA CADENZA. Le persone arrivano a caso: gli intervalli fra un follow e
//    l'altro hanno una dispersione grande quanto la media (è un processo di
//    Poisson, coefficiente di variazione ≈ 1). Una macchina arriva a passo
//    regolare, e il coefficiente crolla. Sotto 0,45 non sono persone.
// 2. I NOMI. Se una fetta dell'ondata è già riconosciuta come bot dai pattern o
//    dalla lista pubblica, il resto dell'ondata viene dallo stesso posto.
//
// Basta uno dei due per avere la certezza che serve. Se non c'è nessuno dei due
// l'ondata sembra genuina: si alza la serranda e si avvisa, ma non si banna.
// Quanti follow servono per poter rispondere. Non e' un numero scelto a
// sentimento: il coefficiente di variazione di pochi campioni balla, e qui un
// falso positivo blocca dei fan veri. Misurato su ondate di gente vera
// (intervalli esponenziali, ventimila giri per punto): con 6 follow l'8,2%
// delle ondate genuine veniva giudicata «macchina», con 10 l'1,3%, con 15 lo
// 0,14%. Le macchine restano riconosciute al 100% anche con quindici campioni
// e passo irregolare del 40%, quindi aspettare non costa niente in vista.
const CAMPIONI_MIN = 15;

export function ondataArtificiale(arr, cfg = {}) {
  const n = arr.length;
  // «non lo so ancora» e' una risposta diversa da «no», e chi chiama deve
  // poterle distinguere: sulla prima si richiede, sulla seconda si smette.
  if (n < CAMPIONI_MIN) return { certo: false, basta: false, motivo: `ancora pochi follow per dirlo (${n} su ${CAMPIONI_MIN})` };

  // IN ORDINE, PRIMA DI GUARDARE. Gli eventi non arrivano sempre nell'ordine in
  // cui sono successi — una riconnessione, una coda che si svuota, due
  // sottoscrizioni che consegnano insieme — e adesso che misuriamo sull'istante
  // dell'evento e non su quello in cui ci arriva, due righe fuori posto danno
  // intervalli NEGATIVI. La media crolla sotto zero e il giudizio dice
  // qualunque cosa. Chi legge deve poter contare sull'ordine, quindi se lo
  // mette da sé: costa un ordinamento su poche decine di voci.
  const messi = [...arr].sort((a, b) => a.ts - b.ts);
  const dt = [];
  for (let k = 1; k < n; k++) dt.push(messi[k].ts - messi[k - 1].ts);
  const media = dt.reduce((a, b) => a + b, 0) / dt.length;

  // QUANDO LA VELOCITA' RISPONDE DA SOLA. La dispersione relativa dice qualcosa
  // solo se gli intervalli sono misurabili: con intervalli dell'ordine del
  // millisecondo l'orologio li arrotonda a 0 e 1, e una fila di 0 e 1 ha la
  // stessa dispersione di un arrivo casuale — cioe' l'ondata PIU' veloce di
  // tutte era anche l'unica che passava per «gente vera». Piu' l'attacco
  // correva, meno lo scudo lo vedeva.
  //
  // Li' non serve guardare la forma, basta la velocita': quindici follow a meno
  // di cinque millisecondi l'uno dall'altro sono quindici follow in settanta
  // millisecondi. Un canale enorme fa una decina di follow al secondo nei suoi
  // momenti migliori: venti volte piu' lento di cosi'.
  const ISTANTE_MS = 5;
  if (media <= ISTANTE_MS) {
    return { certo: true, basta: true, motivo: `${n} follow a meno di ${ISTANTE_MS}ms l'uno dall'altro (media ${media.toFixed(1)}ms)` };
  }

  const varia = dt.reduce((a, b) => a + (b - media) ** 2, 0) / dt.length;
  const cv = Math.sqrt(varia) / media;
  if (cv < 0.45) {
    return { certo: true, basta: true, motivo: `cadenza da macchina (un follow ogni ${Math.round(media)}ms, dispersione ${cv.toFixed(2)})` };
  }

  const noti = messi.filter((v) => nomeBot(v.login, cfg)).length;
  if (noti / n >= 0.3) {
    return { certo: true, basta: true, motivo: `${noti} nomi su ${n} già noti come follow-bot` };
  }
  return { certo: false, basta: true, motivo: `cadenza irregolare (${cv.toFixed(2)}), nomi puliti: sembra gente vera` };
}

// ── Chi esegue sta altrove ──────────────────────────────────────────────────
// La coda, il ritmo, la riprova, il registro e la coda dei falliti stanno in
// enforcement.js. Qui si DECIDE e basta: si producono verdetti e si consegnano.
// C'e' un solo scudo per processo, quindi la console puo' chiedere lo stato
// dell'esecutore anche da una funzione di modulo.
let esecutore = null;

// Le viste dello scudo che arrivano al pannello sono SEMPRE di un canale: senza
// canale non tornano niente, cosi' non si puo' mostrare a uno streamer la fila,
// i nomi o i motivi di un altro nemmeno dimenticandosi un parametro.
export function codaBan(channel) {
  const s = channel ? esecutore?.stato(channel) : null;
  return { in_attesa: s ? s.inCoda : 0, in_sospeso: s ? s.inSospeso : 0 };
}

export const statoEsecutore = (canale) => (canale ? esecutore?.stato(canale) || null : null);
export const azioniFallite = ({ limite = 100, canale } = {}) => (canale ? esecutore?.fallitiInSospeso({ limite, canale }) || [] : []);
export const riprovaFallite = (ch) => esecutore?.riprovaFalliti(ch) || 0;

// Quanto sbaglia lo scudo, misurato sui suoi stessi giudizi: chi era stato
// segnato come «probabile macchina» e poi si e' messo a parlare in chat era una
// persona. Il conto si fa guardando la memoria della chat che c'e' gia': non
// serve etichettare niente a mano, e non serve intercettare niente nel percorso
// dei messaggi. Sta fuori dalla classe perche' non ha bisogno di nessuno stato:
// legge quello che e' scritto, come registro() e sintesiRegistro().
// ── La bonifica di un incidente ─────────────────────────────────────────────
// Si lavora sui giudizi che l'incidente ha già scritto mentre succedeva, non
// sull'orologio: «prendi l'intervallo e cancella tutto» ripulisce in un colpo e
// si porta via i fan veri arrivati in quei minuti.
//
// Sta fuori dalla classe come erroriScudo: le serve l'esecutore, che è uno per
// processo, e nessuno stato suo.
export async function bonifica(incidente, giudizi, conferma, { canale } = {}) {
  const r = bon.rapporto(incidente);
  if (!r) return { ok: false, codice: 'non-trovato', motivo: 'incidente non trovato' };
  if (canale && norm(canale) !== r.canale) return { ok: false, codice: 'non-trovato', motivo: 'non è un tuo incidente' };
  if (!esecutore) return { ok: false, codice: 'scudo-spento', motivo: 'scudo non attivo' };
  const buona = bon.confermaValida(incidente, giudizi, conferma);
  if (!buona.ok) return { ok: false, ...buona };

  const cfg = { ...ANTIBOT_DEFAULT, ...(streamers.get(r.canale)?.settings?.antibot || {}) };
  // Ognuno sulla SUA piattaforma: in un attacco su un canale con Twitch e Kick
  // ci sono persone di tutte e due, e su Kick il blocco non c'e' (il ban si').
  const verdetti = bon.verdettiPer(incidente, giudizi, { aVuoto: cfg.aVuoto === true })
    .filter((v) => !BUONI.has(norm(v.login)) && !esente(cfg, v.login, v.piattaforma))
    .map((v) => verdetto({ ...v, azione: v.piattaforma === 'kick' || cfg.togliFollow === false ? AZIONI.BAN : AZIONI.BLOCCA }));

  registra(r.canale, { azione: 'bonifica', motivo: `${verdetti.length} account tolti dopo ${r.incidente}`, esito: 'in-attesa' });
  log.warn(`#${r.canale} bonifica ${r.incidente}: ${verdetti.length} account in fila`);
  for (const v of verdetti) {
    esecutore.esegui(v).then((x) => {
      // Nella rete condivisa entra solo quello che è andato a buon fine
      // davvero: non un doppione, non una prova a vuoto, non un fallimento.
      if (v.piattaforma !== 'kick' && x?.ok && !x.aVuoto && !x.doppione && !x.saltato) { try { rete.segnala(r.canale, v.login, 'ondata'); } catch (e) {  } }
    }).catch(() => {});
  }
  return { ok: true, quanti: verdetti.length, risparmiati: r.quanti.legittimo };
}

export function erroriScudo(channel) {
  const ch = norm(channel);
  let elenco = [];
  try { elenco = statoVivo.leggi(ch, GIUDIZI_CHIAVE) || []; } catch (e) { elenco = []; }
  return erroriDi(elenco, (login, da) => !!memory.haScrittoDopo?.(ch, login, da));
}

// ── Spegnersi ───────────────────────────────────────────────────────────────
// Lo scudo e' uno per processo (test/contratto/scudo-uno.test.mjs lo tiene), ma
// le prove ne accendono quanti ne servono: spegnere vuol dire spegnerli tutti.
// Si ferma ogni fila (quello che non era ancora arrivato a Twitch diventa in
// sospeso), si fermano gli orologi dello scudo, e si scrive su disco quello che
// aspettava di esserlo: registro, incidenti, rete. Il bot che si spegne passa
// da qui, e cosi' ogni prova alla fine: lo stesso percorso, provato ogni volta.
const accesi = new Set();
export async function spegniScudo(opzioni) {
  const tutti = [...accesi];
  await Promise.all(tutti.map((s) => s.ferma(opzioni)));
  for (const a of assetti.values()) { clearTimeout(a.timer); a.timer = null; }
  await Promise.all([salvaRegistro(), inc.salva(), rete.salva()].map((p) => Promise.resolve(p).catch(() => {})));
}

export class AntiBot {
  constructor({ helix, kick, alert, say, chatSettings, followFermi, attaccoFinito } = {}) {
    this.helix = helix;
    this.kick = kick;                    // chi modera su Kick (kick/api.js, moderatoreKick)
    // (channel, {tipo, livello, motivo, incidente, testo}): lo scudo e' salito, o
    // e' arrivato un raid grande. Il bot decide se e dove avvisare lo streamer
    // (_avvisoScudo), secondo le sue scelte (facolt.).
    this.alert = alert;
    // (channel, idIncidente): l'attacco e' finito, se ne fa il rapporto (facolt.).
    this.attaccoFinito = attaccoFinito;
    // (channel): i follow si sono appena fermati. Il bot lo dice alle scene,
    // che buttano gli alert dei follow ancora in fila (facolt.).
    this.followFermi = followFermi;
    this.say = say;                      // (channel, testo, piattaforma): dove e' successo
    this.chatSettings = chatSettings;    // (channel, {followersOnly}) se il bot sa farlo (facolt.)
    // Chi decide non esegue: l'esecutore e' un altro modulo, e l'unica cosa che
    // sa di noi e' dove scrivere quello che ha fatto.
    this.esecutore = new Esecutore({ helix, kick, annota: (ch, riga) => registra(ch, riga) });
    esecutore = this.esecutore;
    this.esecutore.caricaFalliti({ esiste: (ch) => !!streamers.get(ch) }).catch(() => {});
    this._pulizia = new Map();           // canale|piattaforma → quando si e' detto che si sta pulendo
    this._esami = new Map();             // chiave → { inCorso, timer }: le domande sui profili
    this._riapri = setTimeout(() => { this._riapriSerrande().catch(() => {}); }, 4000);
    this._riapri.unref?.();
    accesi.add(this);
  }

  // Fermare questo scudo: niente piu' riaperture in programma, e la fila si
  // ferma come dice enforcement.js (ferma). Chi spegne il processo usa
  // spegniScudo, qui sotto la classe.
  ferma(opzioni) {
    accesi.delete(this);
    clearTimeout(this._riapri);
    for (const e of this._esami.values()) clearTimeout(e.timer);
    this._esami.clear();
    return this.esecutore.ferma(opzioni);
  }

  // Il canale sta girando a vuoto? Allora i verdetti si scrivono e non si
  // eseguono: e' il modo di tarare le soglie senza che il collaudo sia la
  // diretta di qualcuno.
  _aVuoto(cfg) { return cfg?.aVuoto === true; }

  // All'avvio: nessun allarme si riprende — il bot non ha nessuna prova che
  // l'attacco sia ancora in corso, e tornare in pace e' giusto. Ma quello che
  // aveva chiuso va riaperto, se no resta chiuso per sempre. La riga si toglie
  // solo se la riapertura e' andata: se Twitch non risponde, si riprova al
  // riavvio dopo invece di dimenticarsene.
  async _riapriSerrande() {
    let righe = [];
    try { righe = statoVivo.tutti(CHIAVE_SERRANDA); } catch (e) { return; }
    for (const r of righe) {
      const ch = norm(r.channel);
      const rip = r.dato?.ripristino || {};
      let tutto = true;
      for (const x of ['shield', 'lenta', 'follower']) if (rip[x] && !await this._riapriPezzo(ch, rip, x)) tutto = false;
      if (!tutto) { log.warn(`#${ch} serranda non riaperta del tutto: si riprova al prossimo avvio`); continue; }
      try { statoVivo.togli(ch, CHIAVE_SERRANDA); } catch (e) {  }
      log.info(`#${ch} serranda riaperta dopo un riavvio`);
      registra(ch, { azione: 'assetto', motivo: 'riapertura dopo un riavvio', esito: 'fatto' });
    }
  }

  // La configurazione dello streamer, più quello che l'assetto impone ADESSO.
  // L'aggiunta vive in memoria e non tocca le impostazioni salvate: se il
  // processo cadesse a metà attacco, il canale non resterebbe in assetto per
  // sempre — al riavvio è di nuovo in pace, per costruzione. Quello che il bot
  // ha chiuso SU TWITCH è un'altra cosa e non torna indietro da solo: vedi la
  // serranda, che si riapre all'avvio.
  cfg(channel) {
    const base = { ...ANTIBOT_DEFAULT, ...(streamers.get(channel)?.settings?.antibot || {}) };
    const liv = assetto(channel).livello;
    if (liv === ASSETTO.CALMA || base.assettoAuto === false) return base;
    const a = assettoDi(liv);
    return {
      ...base,
      nomiBot: a.guardaNomi ? true : base.nomiBot,
      presenze: a.guardaPresenze ? true : base.presenze,
      // Da «difesa» in su i messaggi degli account appena nati si trattengono;
      // a «allerta» si segnalano soltanto, che è la differenza fra guardare e
      // mettere le mani addosso. L'assetto STRINGE e non allarga: se il
      // trattenimento l'aveva acceso lo streamer, sotto «difesa» resta la sua
      // scelta; se lo accende l'assetto, sotto «difesa» segnala.
      chatNuovi: a.segnalaNuovi ? true : base.chatNuovi,
      chatNuoviAzione: a.trattieniNuovi ? 'elimina' : (base.chatNuovi ? base.chatNuoviAzione : 'segnala'),
      chatMinOre: Math.max(Number(base.chatMinOre || 24), a.oreMinime),
      // NON si accende controllaAccount: una chiamata a Twitch per ogni follow,
      // proprio mentre ne arrivano centinaia, amplificherebbe l'attacco invece
      // di fermarlo. Sotto ondata i follow si giudicano in aggregato.
    };
  }

  // ── Quanto è grave, adesso ────────────────────────────────────────────────
  // Un punteggio continuo invece di tre interruttori: «nove follow quando la
  // soglia è dieci» e «zero follow» non sono la stessa cosa, e col booleano lo
  // diventavano. Da qui esce il livello, e dal livello cosa fa lo scudo.
  async _valuta(channel, nuovi, cfg, piattaforma = 'twitch') {
    const ch = norm(channel);
    const a = assetti.get(ch);
    const segnali = { ...(a?.segnali || {}), ...nuovi };
    const punti = punteggioAttacco(segnali);
    const modo = MODI[cfg.modo] ? cfg.modo : LIV.MODO_PREDEFINITO;
    const livello = livelloDa(punti, modo);
    if (a) { a.segnali = segnali; a.punti = punti; }
    if (LIV.N[livello] > LIV.N[assetto(ch).livello]) {
      await this._alza(ch, livello, motivoDa(segnali, punti), cfg, { segnali, punti, piattaforma });
    } else if (a) {
      this._rimanda(ch);          // il pericolo c'è ancora: si rimanda il rientro
      if (this._entra(a, piattaforma, ch, cfg) || a.daRifare) await this._leve(ch, a, cfg);
    }
    return { punti, livello };
  }

  // ── Il livello sale ────────────────────────────────────────────────────────
  async _alza(channel, livello, motivo, cfg, extra = {}) {
    const ch = norm(channel);
    const prima = assetti.get(ch);
    const daLivello = prima?.livello || ASSETTO.CALMA;
    // Non si scende mai passando di qui: alzare è un gesto, abbassare è il
    // tempo che passa. Un allarme più lieve mentre ce n'è uno grave in corso
    // rimanda il rientro, non lo anticipa.
    const p = piattaformaScudo(extra.piattaforma);
    if (prima && LIV.N[prima.livello] > LIV.N[livello]) {
      this._rimanda(ch);
      if (this._entra(prima, p, ch, cfg)) await this._leve(ch, prima, cfg);
      return;
    }
    const salita = !prima || prima.livello !== livello;
    const a = prima || { livello: ASSETTO.CALMA, da: Date.now(), ripristino: {}, timer: null };
    a.livello = livello;
    a.motivo = motivo;
    if (salita) a.da = Date.now();
    assetti.set(ch, a);
    this._rimanda(ch);
    const entrata = this._entra(a, p, ch, cfg);
    if (!salita) {
      if (entrata) await this._leve(ch, a, cfg);
      return;
    }

    log.warn(`#${ch} assetto → ${livello.toUpperCase()}: ${motivo}`);
    // L'incidente nasce qui: un attacco e' una cosa sola, non trecento righe.
    // Si apre alla prima salita, e se ne era appena chiuso uno si riapre quello
    // — un'ondata che riprende non e' un attacco nuovo.
    let incId = '';
    try {
      const i = inc.apri(ch, { tipo: tipoDi(motivo, extra.segnali), motivo, livello });
      incId = i?.id || '';
      inc.segnaLivello(ch, livello);
      inc.segnaPicco(ch, { livello, punti: extra.punti, segnali: extra.segnali });
    } catch (e) {  }
    registra(ch, { azione: 'assetto', motivo: `${livello}: ${motivo}`, esito: 'avviso' });
    const dev = assettoDi(livello);
    // L'AVVISO allo streamer: lo raccoglie il bot (_avvisoScudo) e decide lui
    // dove mandarlo e se, secondo le scelte dello streamer. Qui si dice cosa e'
    // successo, con i dati per dirlo bene.
    this.alert?.(ch, { tipo: 'antibot', livello, daLivello, motivo, incidente: incId, spento: cfg.spento === true, testo: dev.serranda ? 'Sotto attacco: scudo alzato' : `Livello ${livello}` });
    if (extra.punti !== undefined) a.punti = extra.punti;
    if (extra.segnali) a.segnali = extra.segnali;

    // I FOLLOW SI FERMANO qui, nell'istante in cui si sale: da adesso il bot
    // non li festeggia (`taciFollow`), e quelli gia' in fila nelle scene si
    // buttano. Non dipende da `assettoAuto`: quella e' la serranda su Twitch,
    // questa e' una cosa nostra. In sola osservazione si scrive e basta.
    if (dev.taciFollow && !assettoDi(daLivello).taciFollow && cfg.taciFollow !== false) {
      if (this._aVuoto(cfg)) registra(ch, { azione: 'assetto', motivo: `${livello}: niente alert dei follow`, esito: 'a-vuoto' });
      else {
        try { inc.racconta(ch, 'i follow non si festeggiano finché dura'); } catch (e) {  }
        try { this.followFermi?.(ch); } catch (e) { log.debug(`#${ch} follow fermi:`, e?.message || e); }
      }
    }

    await this._leve(ch, a, cfg);
  }

  // DA DOVE ARRIVA L'ATTACCO. Il livello del canale e' uno, ma le leve sono della
  // piattaforma: un'ondata di follow su Kick non chiude la chat di Twitch.
  // Si segna ogni piattaforma che ha portato un segnale; torna true la prima
  // volta che una entra, perche' le sue leve vanno mosse adesso.
  _entra(a, piattaforma, ch = '', cfg = {}) {
    const p = piattaformaScudo(piattaforma);
    // Lo streamer accende lo scudo ad attacco cominciato: le leve si muovono ora.
    const acceso = a.spento === true && !cfg.spento;
    a.spento = cfg.spento === true;
    if (acceso) return true;
    if (!(a.piattaforme instanceof Set)) a.piattaforme = new Set();
    if (a.piattaforme.has(p)) return false;
    a.piattaforme.add(p);
    if (a.piattaforme.size > 1 && ch) { try { inc.racconta(ch, `l'attacco arriva anche da ${p === 'kick' ? 'Kick' : 'Twitch'}`); } catch (e) {  } }
    return true;
  }

  // LE LEVE DEL LIVELLO, su ogni piattaforma attaccata. Su Twitch la chat lenta
  // e la serranda (solo follower, Shield Mode). Kick non ha le modalita' della
  // chat nell'API pubblica: li' lo scudo lavora persona per persona (ban,
  // pausa, messaggi tolti) e lo dice in chat, se lo streamer vuole.
  async _leve(ch, a, cfg) {
    if (cfg.assettoAuto === false) return;
    const dev = assettoDi(a.livello);
    const suTwitch = a.piattaforme?.has('twitch');
    const suKick = a.piattaforme?.has('kick');

    // In sola osservazione lo scudo scrive cosa farebbe e non tocca la chat:
    // nemmeno le modalita', che valgono per tutti quelli che scrivono.
    if (this._aVuoto(cfg)) {
      const farebbe = suTwitch ? [dev.chatLenta ? `chat lenta ${dev.chatLenta}s` : '', dev.serranda ? 'soli follower e Shield Mode' : ''].filter(Boolean).join(', ') : '';
      if (farebbe) registra(ch, { azione: 'assetto', motivo: `${a.livello}: ${farebbe}`, esito: 'a-vuoto' });
      return;
    }

    if (suKick && dev.serranda && !a.avvisatoKick) { a.avvisatoKick = true; this._dice(ch, 'alzato', cfg, 'kick', a); }
    if (!suTwitch) return;

    // Ogni scalino accende quello che gli tocca, e niente di più. La chat lenta
    // arriva a «difesa», la serranda solo ad «attacco». Ogni pezzo si segna solo
    // se l'ha alzato LUI: quello che lo streamer aveva già acceso per conto suo
    // resta com'era, e se lo scudo lo stringe poi lo rimette alla sua misura.
    const rip = a.ripristino || {};
    a.ripristino = rip;
    if (dev.chatLenta && rip.prima === undefined) rip.prima = await this.helix?.leggiChat?.(ch).catch(() => null) ?? null;
    const prima = rip.prima || {};
    const mancati = [];
    const alza = async (nome, chiave, leva) => {
      if (rip[chiave]) return;
      const r = await leva()?.catch(() => null);
      if (r?.ok) rip[chiave] = true;
      else mancati.push({ nome, permesso: r?.motivo === 'permesso mancante' });
    };
    if (dev.chatLenta && !(prima.slow_mode && prima.slow_mode_wait_time >= dev.chatLenta)) {
      await alza('la chat lenta', 'lenta', () => this.helix?.chatLenta?.(ch, true, dev.chatLenta));
    }
    if (dev.serranda) {
      if (!(prima.follower_mode && prima.follower_mode_duration >= dev.followerDaMinuti)) {
        await alza('la chat ai soli follower', 'follower', () => this.helix?.chatSoloFollower?.(ch, true, dev.followerDaMinuti));
      }
      if (!rip.shield && await this.helix?.shieldAcceso?.(ch) !== true) {
        await alza('lo Shield Mode', 'shield', () => this.helix?.shieldMode?.(ch, true));
      }
      if (!a.detto) { a.detto = true; this._dice(ch, rip.follower || prima.follower_mode ? 'alzato' : 'alzato-aperto', cfg, 'twitch', a); }
    }
    // Una leva che non si è mossa si dice, e se è stato un inciampo di Twitch si
    // riprova al prossimo segnale. Prima restava solo nei log del server.
    a.daRifare = mancati.some((m) => !m.permesso);
    const senza = mancati.filter((m) => m.permesso).map((m) => m.nome);
    if (senza.length && !a.dettoPermessi) {
      a.dettoPermessi = true;
      registra(ch, { azione: 'assetto', motivo: `non ho potuto usare ${senza.join(' e ')}: manca il permesso di Twitch`, esito: 'fallito' });
    }
    assetti.set(ch, a);
    segnaSerranda(ch, a);
  }

  // Riapre quello che aveva chiuso lui, e lo rimette come l'aveva lo streamer.
  async _riapriPezzo(ch, rip, pezzo) {
    const p = rip.prima || {};
    let r;
    if (pezzo === 'shield') r = await this.helix?.shieldMode?.(ch, false).catch(() => null);
    else if (pezzo === 'lenta') r = await this.helix?.chatLenta?.(ch, !!p.slow_mode, p.slow_mode_wait_time || 10).catch(() => null);
    else r = await this.helix?.chatSoloFollower?.(ch, !!p.follower_mode, p.follower_mode_duration || 0).catch(() => null);
    if (r?.ok) rip[pezzo] = false;
    return !!r?.ok;
  }

  // Le frasi dello scudo in chat, nella lingua del canale o come le ha scritte lo
  // streamer. Dicono cosa succede, non il punteggio.
  _dice(ch, quale, cfg, p, { segnali = {}, quanti = 0 } = {}) {
    if (!cfg.avvisa) return;
    const l = { it: 0, en: 1, es: 2 }[linguaChat(ch)] ?? 0;
    const inChat = segnali.coro || segnali.facce || segnali.frazioneNuovi;
    const motivo = (inChat ? ['messaggi in serie', 'mass-produced messages', 'mensajes en serie'] : ['ondata di follow finti', 'a wave of fake follows', 'oleada de follows falsos'])[l];
    const sua = { alzato: cfg.testoAlzato, 'alzato-aperto': cfg.testoAlzato, pulizia: cfg.testoPulizia, passata: cfg.testoPassata, 'passata-chiusa': cfg.testoPassata }[quale];
    const diSerie = {
      alzato: p === 'kick' ? ['🛡️ Scudo alzato: {motivo}. Li fermo uno per uno.', '🛡️ Shield up: {motivo}. Stopping them one by one.', '🛡️ Escudo arriba: {motivo}. Los paro uno a uno.']
        : ['🛡️ Scudo alzato: {motivo}. Per un po’ scrive solo chi segue già.', '🛡️ Shield up: {motivo}. For a while only existing followers can write.', '🛡️ Escudo arriba: {motivo}. Por un rato solo escribe quien ya sigue.'],
      'alzato-aperto': ['🛡️ Scudo alzato: {motivo}. Ci penso io.', '🛡️ Shield up: {motivo}. I’m on it.', '🛡️ Escudo arriba: {motivo}. Me encargo yo.'],
      pulizia: ['🛡️ Stanno arrivando account finti: li sto togliendo.', '🛡️ Fake accounts are coming in: I’m removing them.', '🛡️ Están llegando cuentas falsas: las estoy quitando.'],
      passata: ['🛡️ Passata, la chat è di nuovo aperta a tutti.', '🛡️ All clear, chat is open to everyone again.', '🛡️ Ya pasó, el chat vuelve a estar abierto a todos.'],
      'passata-chiusa': ['🛡️ Passata.', '🛡️ All clear.', '🛡️ Ya pasó.'],
    }[quale][l];
    const testo = (String(sua || '').trim() || diSerie).replace(/\{motivo\}/g, motivo).replace(/\{quanti\}/g, String(quanti || ''));
    this.say?.(ch, testo.slice(0, 400), p);
  }

  _rimanda(ch) {
    const a = assetti.get(ch);
    if (!a) return;
    if (a.timer) clearTimeout(a.timer);
    a.timer = setTimeout(() => { this._abbassa(ch).catch(() => {}); }, Math.max(1, Number(this.cfg(ch).quieteMin) || 5) * 60_000);
    if (a.timer.unref) a.timer.unref();
  }

  // ── E scende, rimettendo a posto solo ciò che aveva mosso ──────────────────
  // SI SALE IN FRETTA E SI SCENDE PIANO, che è la forma giusta per una difesa:
  // alzare un livello di troppo per qualche minuto costa poco, restare indietro
  // durante un'ondata costa molto. Quindi dopo la quiete si scende di UN
  // gradino, e se la quiete continua si continua a scendere.
  async _abbassa(channel) {
    const ch = norm(channel);
    const a = assetti.get(ch);
    if (!a) return;
    const sotto = LIVELLI[Math.max(0, (LIV.N[a.livello] ?? 0) - 1)];
    if (sotto !== ASSETTO.CALMA) {
      a.livello = sotto;
      a.segnali = {};
      a.punti = 0;
      try { inc.segnaLivello(ch, sotto); } catch (e) {  }
      log.info(`#${ch} assetto → ${sotto.toUpperCase()} (si scende un gradino)`);
      registra(ch, { azione: 'assetto', motivo: `rientro a ${sotto}`, esito: 'fatto' });
      // Quello che il livello nuovo non prevede più si spegne subito: restare
      // chiusi «per sicurezza» a livello basso è il modo di lasciare un canale
      // strozzato senza che nessuno se ne accorga.
      const dev = assettoDi(sotto);
      const rip = a.ripristino || {};
      if (rip.follower && !dev.serranda && await this._riapriPezzo(ch, rip, 'follower') && !rip.prima?.follower_mode) a.riaperta = true;
      if (rip.shield && !dev.shieldMode) await this._riapriPezzo(ch, rip, 'shield');
      if (rip.lenta && !dev.chatLenta) await this._riapriPezzo(ch, rip, 'lenta');
      a.ripristino = rip;
      segnaSerranda(ch, a);
      this._rimanda(ch);
      return;
    }
    if (a.timer) clearTimeout(a.timer);
    assetti.delete(ch);
    try { statoVivo.togli(ch, CHIAVE_SERRANDA); } catch (e) {  }
    const rip = a.ripristino || {};
    for (const x of ['shield', 'lenta', 'follower']) if (rip[x]) await this._riapriPezzo(ch, rip, x);
    const durata = Math.round((Date.now() - a.da) / 1000);
    log.info(`#${ch} assetto → calma dopo ${durata}s`);
    registra(ch, { azione: 'assetto', motivo: `rientro in calma dopo ${durata}s`, esito: 'fatto' });
    let finito = null;
    try { inc.segnaLivello(ch, ASSETTO.CALMA); finito = inc.chiudi(ch, `rientro in calma dopo ${durata}s`); } catch (e) {  }
    // L'attacco e' finito: il bot ne fa il rapporto (_attaccoFinito), se lo
    // streamer lo vuole e se e' stato abbastanza grave da meritarlo.
    if (finito) { try { this.attaccoFinito?.(ch, finito.id); } catch (e) { log.debug(`#${ch} rapporto dell'attacco:`, e?.message || e); } }
    // Chi ha detto «scudo alzato» dice che è passata, dove l'aveva detto.
    const c = this.cfg(ch);
    if (a.detto) this._dice(ch, a.riaperta ? 'passata' : 'passata-chiusa', c, 'twitch');
    if (a.avvisatoKick) this._dice(ch, 'passata-chiusa', c, 'kick');
  }

  // ── Il blocco sul nascere ─────────────────────────────────────────────────
  // Prende TUTTA l'ondata, compresi quelli arrivati prima dell'allarme, e la
  // consegna all'esecutore. Qui non si chiama Twitch: si decide, e si scrive
  // cosa si e' deciso.
  // `provati`: di questi si sa uno per uno che sono finti, e il gruppo dei nomi
  // non serve a sceglierli.
  async _blocca(channel, voci, motivo, cfg, p = 'twitch', { provati = false } = {}) {
    const ch = norm(channel);
    const puliti = voci.filter((v) => v.userId && norm(v.login) && !BUONI.has(norm(v.login)) && !esente(cfg, v.login, p));

    // CHI È ARRIVATO INSIEME, E CHI C'ERA PER CASO. Il giudizio sulla cadenza
    // vale sull'insieme e non dice niente sul singolo: dentro la finestra ci
    // sono anche le persone capitate in mezzo, e prima ci finivano tutte.
    // Se i nomi mostrano una fabbrica sola, si tocca quella e basta.
    // CHI È DI CASA NON SI TOCCA, nemmeno se il suo nome somiglia alla fabbrica.
    // Tutto il resto dello scudo guarda solo indizi contro; questa è l'unica
    // cosa che sottrae, e serve proprio qui — dentro un'ondata, dove il giudizio
    // è sull'insieme e un abitué sfortunato di nome non avrebbe scampo.
    const fid = rep.diMolti(ch, puliti.map((v) => v.login));
    const diCasa = [];
    const restanti = [];
    for (const v of puliti) ((fid.get(norm(v.login))?.sconto || 0) >= rep.DI_CASA ? diCasa : restanti).push(v);
    if (diCasa.length) {
      log.info(`#${ch} ${diCasa.length} lasciati stare: scrivono qui da tempo`);
      try {
        inc.racconta(ch, `${diCasa.length} account lasciati stare: scrivono in questo canale da tempo`);
        for (const v of diCasa) inc.coinvolto(ch, v.login, inc.GIUDIZI.LEGITTIMO, 0, v.userId, p);
      } catch (e) {  }
    }

    const { voci: bersagli, gruppo, risparmiati } = provati ? { voci: restanti, gruppo: null, risparmiati: 0 } : daToccare(restanti);
    if (gruppo) { const a = assetti.get(ch); if (a) a.gruppo = gruppo; }
    if (gruppo && risparmiati) {
      log.info(`#${ch} gruppo riconosciuto: ${gruppo.motivo} — ${risparmiati} lasciati stare`);
      try {
        inc.racconta(ch, `gruppo riconosciuto: ${gruppo.motivo}; ${risparmiati} account fuori dal gruppo non toccati`);
        for (const v of restanti) if (!gruppo.dentro.has(norm(v.login))) inc.coinvolto(ch, v.login, inc.GIUDIZI.SOSPETTO, 0, v.userId);
      } catch (e) {  }
    }
    const verdetti = bersagli
      .map((v) => verdetto({
        canale: ch, login: v.login, userId: v.userId, piattaforma: p,
        // Sui follow il blocco, non il ban: e' l'unica azione che toglie il
        // follow finto dalla lista, e il numero gonfiato e' il danno vero.
        // Su Kick il blocco non c'e' (ne' togliere un follower): li' il ban.
        azione: p === 'kick' || cfg.togliFollow === false ? AZIONI.BAN : AZIONI.BLOCCA,
        motivi: [v.motivo || 'ondata follow-bot'], origine: 'ondata',
        incidente: inc.aperto(ch)?.id || '',
        confidenza: 0.95, aVuoto: this._aVuoto(cfg),
      }));
    if (!verdetti.length) return 0;

    // UNA SOLA STRADA. Consegnare gli stessi verdetti due volte — una in blocco
    // e una uno per uno per sapere com'e' andata — li farebbe scartare come
    // doppioni, e un doppione risponde «ok» senza aver bloccato nessuno: nella
    // rete finirebbero nomi che non sono stati toccati.
    const n = verdetti.length;
    // «Solo segnalare» vale anche qui: si scrive chi sono e decide lo streamer.
    if (cfg.azione === 'segnala') {
      for (const v of bersagli) { try { inc.coinvolto(ch, v.login, inc.GIUDIZI.CERTO, 0, v.userId, p); } catch (e) {  } }
      registra(ch, { azione: 'segnala', piattaforma: p, motivo: `${n} account finti riconosciuti (${motivo}): li trovi negli attacchi`, esito: 'avviso' });
      return 0;
    }
    log.warn(`#${ch} blocco sul nascere: ${n} account in fila (${motivo})`);
    if (n > 1) registra(ch, { azione: 'blocco', piattaforma: p, motivo: `${n} account dell'ondata${p === 'kick' ? ' su Kick' : ''} → ${p === 'kick' ? 'ban' : 'blocco'} (${motivo})`, esito: 'in-attesa' });
    // Una volta per ondata, non una per account: cinquecento follow finti non
    // devono diventare cinquecento righe del bot.
    const detto = `${ch}|${p}`;
    if (!this._aVuoto(cfg) && Date.now() - (this._pulizia.get(detto) || 0) > ESORDI_MS) {
      this._pulizia.set(detto, Date.now());
      this._dice(ch, 'pulizia', cfg, p, { quanti: n });
    }
    const presi = new Set(verdetti.map((v) => v.userId));
    for (const v of giornate.get(finestraDi(ch, p)) || []) if (presi.has(v.userId)) v.fermato = this._aVuoto(cfg) ? 'a-vuoto' : 'fatto';
    for (const v of verdetti) {
      try { inc.coinvolto(ch, v.login, inc.GIUDIZI.CERTO, v.punti, v.userId, p); } catch (e) {  }
      this.esecutore.esegui(v).then((r) => {
        // Nella rete entra solo quello che e' andato a buon fine DAVVERO: non
        // un doppione, non una prova a vuoto, non un tentativo fallito. E solo
        // di Twitch: la rete e' fatta di nomi di Twitch.
        if (p === 'twitch' && r?.ok && !r.aVuoto && !r.doppione && !r.saltato) { try { rete.segnala(ch, v.login, 'ondata'); } catch (e) {  } }
      }).catch(() => {});
    }
    return n;
  }

  // ── Decidere ──────────────────────────────────────────────────────────────
  // Qui si sceglie COSA va fatto e si scrive il perché. Non si chiama Twitch:
  // il verdetto va all'esecutore, che ha la coda, il ritmo, la riprova e la
  // coda dei falliti. Sono due mestieri, e adesso stanno in due posti.
  async _agisci(channel, userId, login, motivo, cfg, origine = 'chat', extra = {}) {
    const ch = norm(channel);
    const p = piattaformaScudo(extra.piattaforma);
    if (cfg.azione === 'segnala') {
      // Decidere di non fare niente è una decisione, e va scritta come le
      // altre: sennò «il bot non ha fatto niente» e «il bot non se n'è
      // accorto» si leggono uguali.
      log.warn(`#${ch} bot segnalato: @${login} (${motivo})`);
      if (cfg.avvisa) this.say?.(ch, `⚠️ Possibile bot: @${login} (${motivo})`, p);
      registra(ch, { login, userId, piattaforma: p, azione: 'segnala', motivo, esito: 'in-attesa', stato: 'aperto' });
      return { ok: true, saltato: true };
    }

    // Sui FOLLOW il ban non basta, e per anni gli scudi hanno sbagliato proprio
    // qui: un account bannato RESTA follower, e il numero gonfiato è il danno.
    // In chat invece l'azione giusta è il ban: lì è moderazione, non pulizia
    // della lista.
    // Su Kick il blocco non c'e': un follow si ferma col ban.
    let azione;
    if (origine === 'follow' && cfg.togliFollow !== false && p === 'twitch') azione = AZIONI.BLOCCA;
    else if (cfg.azione === 'timeout') azione = AZIONI.TIMEOUT;
    else azione = AZIONI.BAN;

    try { inc.coinvolto(ch, login, inc.GIUDIZI.CERTO, extra.punti || 0, userId, p); } catch (e) {  }
    return this.esecutore.esegui(verdetto({
      canale: ch, login, userId, azione, piattaforma: p,
      motivi: [motivo], origine, incidente: inc.aperto(ch)?.id || '',
      durata: azione === AZIONI.TIMEOUT ? Number(cfg.timeoutSec || 1209600) : 0,
      punti: extra.punti || 0, confidenza: extra.confidenza ?? 0.9,
      aVuoto: this._aVuoto(cfg),
    }));
  }

  // Evento follow (channel.follow v2): user_id, user_login, user_name. Anche di
  // Kick (bot.js, eventoEsterno), con `piattaforma: 'kick'`: lo stesso giudizio,
  // sulle finestre di Kick, e le azioni sulla moderazione di Kick.
  // ── Nati insieme (docs/SCUDO.md) ───────────────────────────────────────────
  // Il profilo si chiede a gruppi di cento, mai uno per uno: un'ondata da mille
  // costa dieci domande. Si aspetta che ce ne sia un gruppo che valga la domanda,
  // e chi avanza passa col timer.
  _guardaProfili(channel, p, cfg, mappa, giudica, { fretta = false } = {}) {
    if (p !== 'twitch' || cfg.guardaNascita === false || !this.helix?.profiliPerId) return null;
    const chiave = `${mappa === esordi ? 'chat' : 'follow'}|${channel}`;
    if (!this._esami.has(chiave)) this._esami.set(chiave, {});
    const e = this._esami.get(chiave);
    const daVedere = () => (mappa.get(channel) || []).filter((v) => v.profilo === undefined);
    e.esegui = async () => {
      clearTimeout(e.timer);
      e.timer = null;
      if (e.inCorso) return e.inCorso;
      e.inCorso = (async () => {
        for (let voci = daVedere(); voci.length; voci = daVedere()) {
          const gruppo = voci.slice(0, 100);
          const r = await this.helix.profiliPerId(gruppo.map((v) => v.userId)).catch(() => null);
          if (!r?.ok) break;                       // Twitch non risponde: si riprova al prossimo giro
          const perId = new Map(r.utenti.map((u) => [String(u.id), profiloDa(u)]));
          for (const v of gruppo) v.profilo = perId.get(String(v.userId)) || null;
        }
        await giudica();
      })().finally(() => { e.inCorso = null; });
      return e.inCorso;
    };
    const mancano = daVedere().length;
    const noti = (mappa.get(channel) || []).length - mancano;
    if (mancano >= Math.max(5, noti / 4)) return e.esegui();
    if (mancano && !e.timer) {
      e.timer = setTimeout(() => { e.esegui().catch(() => {}); }, fretta ? 1500 : LUNGA_MS / 2);
      e.timer.unref?.();
    }
    return null;
  }

  // Le domande rimaste in attesa, subito. Serve a chi non puo' aspettare i timer
  // (il simulatore, che gioca due ore in un istante).
  async finisciEsami() {
    for (const e of [...this._esami.values()]) if (e.timer || e.inCorso) await e.esegui?.();
  }

  async _giudicaFollow(channel, p, cfg) {
    const fin = finestraDi(channel, p);
    const voci = giornate.get(fin) || [];
    const ora = voci.at(-1)?.ts || 0;
    const ultimi = voci.filter((v) => ora - v.ts < LUNGA_MS);
    const adesso = esamina(ultimi, { vuotiNormali: vuotiNormali(channel) });
    const nati = new Set([...adesso.nati, ...esamina(voci, { minimo: 8 }).nati]);
    const soglia = sogliaRaffica(fin, cfg, ora);
    const raffica = ultimi.filter((v) => ora - v.ts < Number(cfg.rafficaSecondi ?? 30) * 1000).length;
    const segnali = {};
    const recenti = ultimi.filter((v) => nati.has(v.userId)).length;
    if (recenti) segnali.nati = recenti;
    const sottoRaid = (raidRecenti.get(channel) || 0) > ora;
    if (cfg.raffica && raffica >= soglia && adesso.vuoti.troppi && !sottoRaid) segnali.vuoti = true;
    if (Object.keys(segnali).length) {
      await this._valuta(channel, { follow: raffica, soglia, ...segnali }, cfg, p);
      if (segnali.vuoti && !nati.size) for (const v of ultimi) { try { inc.coinvolto(channel, v.login, inc.GIUDIZI.SOSPETTO, 0, v.userId, p); } catch (e) {  } }
    }
    const nuovi = voci.filter((v) => nati.has(v.userId) && v.fermato !== (this._aVuoto(cfg) ? 'a-vuoto' : 'fatto'));
    if (!nuovi.length || cfg.bloccoSulNascere === false) return;
    for (const v of nuovi) v.fermato = this._aVuoto(cfg) ? 'a-vuoto' : 'fatto';
    await this._blocca(channel, nuovi.map((v) => ({ ...v, motivo: 'nato insieme ad altri, e arrivato con loro' })), `${nati.size} account nati insieme`, cfg, p, { provati: true });
  }

  // Chi scrive qui per la prima volta. Uno e' un benvenuto; molti nello stesso
  // minuto, nati insieme, sono un raid d'odio, qualunque cosa scrivano.
  async _esordio(msg, login, cfg, p, ora) {
    const channel = msg.channel, fin = finestraDi(channel, p);
    aggiungi(esordi, fin, { ts: ora, userId: String(msg.userId), login, id: msg.id }, ESORDI_MS, ESORDI_MAX);
    await this._guardaProfili(channel, p, cfg, esordi, () => this._giudicaEsordi(channel, p, cfg), { fretta: true });
    return !cfg.spento && (esordi.get(fin) || []).some((v) => v.userId === String(msg.userId) && v.fermato);
  }

  async _giudicaEsordi(channel, p, cfg) {
    const voci = esordi.get(finestraDi(channel, p)) || [];
    for (const v of voci) if (v.profilo) nascita.set(v.userId, { creato: v.profilo.creato });
    const ora = voci.at(-1)?.ts || 0;
    const insieme = voci.filter((v) => ora - v.ts < INSIEME_MS);
    const { nati, appena } = esamina(voci);
    const segnali = {};
    if (nati.size) segnali.facce = nati.size;
    if (insieme.filter((v) => appena.has(v.userId)).length >= 5) segnali.frazioneNuovi = 1;
    if (Object.keys(segnali).length) await this._valuta(channel, segnali, cfg, p);
    const esito = this._aVuoto(cfg) || cfg.azione === 'segnala' ? 'scritto' : 'fatto';
    const nuovi = voci.filter((v) => nati.has(v.userId) && v.fermato !== esito);
    if (!nuovi.length) return;
    registra(channel, { azione: 'blocco', piattaforma: p, motivo: `${nuovi.length} account nati insieme che scrivono insieme`, esito: this._aVuoto(cfg) ? 'a-vuoto' : 'in-attesa' });
    for (const v of nuovi) {
      v.fermato = esito;
      if (BUONI.has(v.login) || esente(cfg, v.login, p)) continue;
      if (esito === 'scritto') { try { inc.coinvolto(channel, v.login, inc.GIUDIZI.CERTO, 0, v.userId, p); } catch (e) {  } continue; }
      this._agisci(channel, v.userId, v.login, 'nato insieme ad altri che scrivono con lui', cfg, 'chat', { piattaforma: p }).catch(() => {});
    }
  }

  async _coro(msg, login, cfg, p, ora) {
    const channel = msg.channel, fin = finestraDi(channel, p);
    const testo = msg.text || msg.message || '';
    if (!firmaMessaggio(testo)) return false;
    // «Prima volta» lo dice Twitch; dove non lo dice, la memoria della chat. Chi e'
    // appena arrivato resta un estraneo anche alla seconda riga.
    const appenaArrivato = (esordi.get(fin) || []).some((v) => v.login === login);
    const noto = !appenaArrivato && msg.isFirst !== true && !inc.precedenti(channel, [login]).get(login)?.colpito
      && (msg.isFirst === false || memory.haScrittoDopo(channel, login, 0));
    const c = segnaCoro(fin, testo, { login, userId: msg.userId, id: msg.id, noto }, cfg, ora);
    if (!c.coro) return false;
    const motivo = `stesso messaggio da ${c.quanti} account diversi in mezzo minuto${p === 'kick' ? ' su Kick' : ''}`;
    await this._valuta(channel, { coro: true, coroBocche: c.quanti }, cfg, p);
    // Quando il coro si riconosce sono gia' passati i primi messaggi: si tolgono
    // anche quelli.
    const fatti = c.voci.map((v) => {
      try { inc.coinvolto(channel, v.login, inc.GIUDIZI.CERTO, 0, v.userId, p); } catch (e) {  }
      const base = {
        canale: channel, login: v.login, userId: v.userId, piattaforma: p, messaggio: v.id, motivi: [motivo], origine: 'coro',
        incidente: inc.aperto(channel)?.id || '', confidenza: 0.9, aVuoto: this._aVuoto(cfg),
      };
      const tolto = this.esecutore.esegui(verdetto({ ...base, azione: AZIONI.CANCELLA })).then((r) => {
        if (p === 'twitch' && r?.ok && !r.aVuoto && !r.doppione) { try { rete.segnala(channel, v.login, 'coro'); } catch (e) {  } }
      }).catch(() => {});
      if (cfg.azione !== 'segnala' && (cfg.coroAzione === 'timeout' || cfg.coroAzione === 'ban')) {
        this.esecutore.esegui(verdetto({ ...base, azione: cfg.coroAzione === 'ban' ? AZIONI.BAN : AZIONI.TIMEOUT, durata: cfg.coroAzione === 'ban' ? 0 : Number(cfg.coroPausaSec) || 600 })).catch(() => {});
      }
      return tolto;
    });
    await fatti.at(-1);
    return true;
  }

  // A scudo spento si guarda lo stesso, senza toccare niente e senza parlare in
  // chat: se arriva un attacco lo streamer lo viene a sapere, e puo' accenderlo.
  _cfgVeglia(channel) {
    const cfg = this.cfg(channel);
    if (cfg.attivo) return cfg;
    return cfg.vegliaSpento === false ? null : { ...cfg, aVuoto: true, avvisa: false, spento: true };
  }

  async onFollow(ev) {
    const channel = norm(ev.channel);
    const cfg = this._cfgVeglia(channel);
    if (!cfg) return;
    const d = ev.data || {};
    const p = piattaformaScudo(ev.piattaforma || d.piattaforma);
    const fin = finestraDi(channel, p);
    const login = norm(d.user_login || d.user_name);
    const userId = d.user_id;
    if (!login || !userId) return;
    // Ogni follow arrivato durante un attacco entra nella sua curva, anche chi
    // poi lo scudo lascia stare: il grafico conta quanti sono arrivati, non
    // quanti ne abbiamo giudicati.
    // L'ora e' quella di Twitch, non di quando la notizia arriva a noi: la rete
    // sparpaglia gli arrivi, e la cadenza va letta su quelli veri.
    const ora = Number.isFinite(ev.ts) ? Number(ev.ts) : oraDi(d.followed_at);
    try { inc.segnaFollow(channel, ora); } catch (e) {  }
    if (BUONI.has(login) || esente(cfg, login, p)) return;

    // L'ISTANTE DELL'EVENTO, non quello in cui ci arriva. Twitch ci manda
    // quando è successo; se il bot è indietro di due secondi — una riconnessione,
    // una coda piena — misurare sull'ora di adesso schiaccia tutti gli eventi
    // insieme e la cadenza risulta piu' regolare di com'era. E' anche quello che
    // permette di rigiocare un attacco: il simulatore consegna gli eventi col
    // loro tempo dentro.
    // `|| Date.now()` qui sarebbe sbagliato: lo zero è un istante come un altro
    // e verrebbe scambiato per «non me l'hanno detto», mettendo in fila un
    // tempo assoluto insieme a quelli relativi. Basta un valore fuori scala
    // dentro la finestra e la cadenza misurata non vuol più dire niente.
    const eraAttacco = LIV.almeno(assetto(channel).livello, ASSETTO.ATTACCO);
    if (!eraAttacco) segnaRitmo(fin, ora);      // la normalità si impara in pace, non sotto attacco
    const wMs = Number(cfg.rafficaSecondi ?? 30) * 1000;
    const arr = segnaOndata(fin, ora, userId, login, wMs);
    const lunga = segnaLunga(fin, ora, userId, login);
    aggiungi(giornate, fin, { ts: ora, userId: String(userId), login }, GIORNATA_MS, GIORNATA_MAX);

    if (cfg.raffica) {
      const soglia = sogliaRaffica(fin, cfg, ora);
      // I SEGNALI, non le decisioni. Ogni follow aggiorna quello che si sa del
      // canale in questo momento; a decidere quanto è grave — e quindi cosa
      // fare — è una funzione sola, che pesa tutto insieme. Prima ogni
      // rilevatore alzava l'allarme per conto suo, e nove follow su una soglia
      // di dieci valevano quanto zero follow.
      const segnali = { follow: arr.length, soglia };

      if (arr.length >= soglia && !eraAttacco) {
        const g = ondataArtificiale(arr, cfg);
        segnali.artificiale = !!g.certo;
        const giaDetta = (raffiche.get(channel) || 0) > ora;
        raffiche.set(channel, ora + 120000);
        // Prima si valuta, poi si scrive: la valutazione apre l'attacco, e la
        // raffica che l'ha fatto scattare entra cosi' nel suo racconto. Scritta
        // prima, restava fuori dall'unico attacco che raccontava.
        await this._valuta(channel, segnali, cfg, p);
        if (!giaDetta || g.certo) registra(channel, { azione: 'raffica', piattaforma: p, motivo: `${arr.length} follow ${p === 'kick' ? 'su Kick ' : ''}in ${cfg.rafficaSecondi}s (soglia ${soglia}) · ${g.motivo}`, esito: 'avviso' });
        const a = assetti.get(channel);
        // undefined = «non lo so ancora»: si torna a chiedere al prossimo
        // follow, invece di aspettare il venticinquesimo con un «no» che non
        // era un no.
        if (a) a.artificiale = g.basta ? g.certo : undefined;
        if (g.certo && cfg.bloccoSulNascere !== false && LIV.almeno(assetto(channel).livello, ASSETTO.ATTACCO)) {
          await this._blocca(channel, arr.map((v) => ({ ...v, motivo: 'ondata follow-bot' })), g.motivo, cfg, p);
        }
      } else if (lunga.onda && !eraAttacco) {
        // IL GOCCIOLAMENTO. Un follow ogni quattro secondi per dieci minuti non
        // ha nessuna cadenza da macchina — è troppo lento — e finora alzava solo
        // il sospetto, cioè non faceva niente: centocinquanta follow finti
        // passavano indisturbati. Ma se i nomi vengono tutti dalla stessa
        // fabbrica, la fabbrica c'è lo stesso, e si vede senza guardare l'orologio.
        const g = dominante(lunga.voci);
        segnali.ondaLenta = true;
        segnali.gruppo = !!g;
        await this._valuta(channel, segnali, cfg, p);
        if (g && LIV.almeno(assetto(channel).livello, ASSETTO.ATTACCO)) {
          const a2 = assetti.get(channel);
          if (a2) { a2.artificiale = true; a2.motivoArt = g.motivo; }
          if (cfg.bloccoSulNascere !== false) {
            await this._blocca(channel, lunga.voci.map((v) => ({ ...v, motivo: 'ondata lenta: ' + g.motivo })), g.motivo, cfg, p);
          }
        }
      } else if (arr.length >= Math.ceil(soglia / 2) && !eraAttacco) {
        // Sotto la soglia ma non tranquillo: qui prima non succedeva niente, e
        // il livello «osservo» esiste apposta — guardare di più non costa a
        // nessuno.
        await this._valuta(channel, segnali, cfg, p);
      }
    }

    await this._guardaProfili(channel, p, cfg, giornate, () => this._giudicaFollow(channel, p, cfg), { fretta: arr.length >= sogliaRaffica(fin, cfg, ora) / 2 });
    if (cfg.spento) return;

    // nome già noto come bot: si agisce sempre, attacco o non attacco
    if (inBloccaSempre(login, cfg, p)) return this._agisci(channel, userId, login, 'nella lista «Blocca sempre»', cfg, 'follow', { piattaforma: p });
    if (cfg.nomiBot && nomeBot(login, cfg, p)) return this._agisci(channel, userId, login, 'nome da bot', cfg, 'follow', { piattaforma: p });

    // Attacco in corso e ondata giudicata artificiale: ogni follow che arriva
    // adesso viene dallo stesso posto e va in coda senza altre domande.
    // Il giudizio si rifà ogni venticinque follow: un'ondata può cambiare faccia.
    const a = assetti.get(channel);
    if (a && LIV.almeno(a.livello, ASSETTO.ATTACCO) && cfg.bloccoSulNascere !== false) {
      const prima = a.artificiale;
      if (a.artificiale === undefined || arr.length % 25 === 0) {
        const g = ondataArtificiale(arr, cfg);
        a.artificiale = g.basta ? g.certo : undefined;
        if (g.certo && !a.motivoArt) { a.motivoArt = g.motivo; }
      }
      if (a.artificiale) {
        // LA PRIMA VOLTA CHE CI SI CONVINCE si riprende TUTTA l'ondata, non solo
        // il follow di adesso. All'inizio il giudizio puo' essere «non lo so
        // ancora» — servono quindici follow per rispondere senza rischiare di
        // togliere il follow a dei fan veri — e in quel frattempo ne passano
        // altri. Sono quelli che hanno fatto scattare l'allarme: lasciarli fuori
        // vorrebbe dire ripulire tutto tranne l'inizio dell'attacco.
        // Uno per volta non si raggruppa niente, ma si può chiedere se somiglia
        // a quelli di prima: chi non viene dalla stessa fabbrica resta fuori,
        // ed è segnato come sospetto invece che tolto.
        if (prima === true && a.gruppo && !appartiene(login, a.gruppo)) {
          try { inc.coinvolto(channel, login, inc.GIUDIZI.SOSPETTO, 0, userId, p); } catch (e) {  }
          return;
        }
        const voci = prima === true
          ? [{ ts: ora, userId, login, motivo: 'follow durante ondata artificiale' }]
          : arr.map((v) => ({ ...v, motivo: 'ondata follow-bot' }));
        await this._blocca(channel, voci, a.motivoArt || 'ondata artificiale', cfg, p);
        return;
      }
    }

    // Chi e' arrivato durante l'attacco ma non ha nessun segnale contro resta
    // scritto come LEGITTIMO. Dentro un'ondata ci finisce anche gente vera, ed
    // e' quella che non si deve toccare dopo, quando si ripulisce.
    // Basta che ci sia un incidente aperto, non che si sia arrivati alla
    // serranda: chi passa di lì mentre il canale è in allarme va registrato lo
    // stesso, ed è proprio la gente che arriva ai livelli bassi quella che non
    // si dovrà toccare quando si ripulisce.
    if (a && LIV.N[a.livello] > 0) {
      try { inc.coinvolto(channel, login, a.artificiale ? inc.GIUDIZI.SOSPETTO : inc.GIUDIZI.LEGITTIMO, 0, userId, p); } catch (e) {  }
    }

    // vecchio interruttore: bannare i follow dell'ondata anche senza certezza
    if (cfg.raffica && cfg.rafficaBanna && inRaffica(channel)) {
      return this._agisci(channel, userId, login, 'follow durante ondata', cfg, 'follow', { piattaforma: p });
    }

    // 3. account sospetto (una chiamata a Twitch). NON durante una raffica: lì
    // l'attacco è già gestito in aggregato, e fare una chiamata Helix per OGNI
    // follow di un'ondata amplificherebbe l'attacco in centinaia di richieste.
    // Solo su Twitch: Kick non dice quando e' nato un account, e chiedere a
    // Twitch il profilo di un nome di Kick vorrebbe dire giudicare un altro.
    if (p === 'twitch' && cfg.controllaAccount && this.helix?.getUserByLogin && !inRaffica(channel)) {
      const u = await this.helix.getUserByLogin(login).catch(() => null);
      const { rischio, motivi, forte } = valutaAccount(u, cfg, { canale: channel });
      // Il numero da solo non basta mai: senza un fatto che una persona non può
      // produrre si segnala e ci si ferma li'. Un account nuovo, spoglio, che
      // guarda e non scrive e' la descrizione di uno spettatore appena
      // arrivato, ed e' esattamente chi non si puo' permettere di perdere.
      if (rischio < Number(cfg.soglia || 70)) return;
      if (!forte) {
        registra(channel, { login, userId, azione: 'segnala', motivo: `punteggio ${rischio}: ${motivi.join(', ')}`, esito: 'in-attesa', stato: 'aperto' });
        return;
      }
      return this._agisci(channel, userId, login, motivi.join(', '), cfg, 'follow');
    }
  }

  // Controllo leggero sui messaggi in chat: un nome da bot noto viene fermato
  // anche se scrive (hate-raid). Ritorna true se ha agito (il chiamante ferma lì).
  async controllaChat(msg) {
    const channel = msg.channel;
    let cfg = this.cfg(channel);
    const ora = Number.isFinite(msg.ts) ? Number(msg.ts) : Date.now();
    if (msg.isBroadcaster || msg.isMod || msg.isVip || msg.isSub) {
      // Non si toccano, ma si ascoltano: una frase che parte da loro e' un gioco
      // della chat, e chi la ripete non e' un coro.
      if (cfg.attivo) segnaCoro(finestraDi(channel, msg.piattaforma), msg.text || msg.message, { login: msg.user || msg.username, casa: true }, cfg, ora);
      return false;
    }
    // il bot dei consigli: ha il suo interruttore, e lavora anche a scudo spento
    if (cfg.vendita !== false && await this._vendita(msg, cfg)) return true;
    cfg = this._cfgVeglia(channel);
    if (!cfg) return false;
    // Un messaggio con Bit e' pagato: e' un fatto che un bot non produce, e
    // cancellarlo vorrebbe dire cancellare soldi. Non lo tocca nessuna delle tre
    // difese, nemmeno il coro: un treno di cheer tutti uguali e' una festa.
    if (Number(msg.bits) > 0) return false;
    const login = norm(msg.user || msg.username);
    // Su Kick: le stesse difese, sulle persone di Kick e con la moderazione di
    // Kick. Non la trattenuta degli account appena nati, piu' sotto: Kick non
    // dice quando e' nato un account.
    const p = piattaformaScudo(msg.piattaforma);
    if (!login || BUONI.has(login) || esente(cfg, login, p)) return false;

    // Chi scrive qui per la prima volta si guarda insieme agli altri esordienti.
    if (p === 'twitch' && msg.isFirst === true && msg.userId && await this._esordio(msg, login, cfg, p, ora)) return true;
    if (cfg.spento) { await this._coro(msg, login, cfg, p, ora); return false; }

    // Le tre difese in chat sono cose diverse e stanno su tre interruttori
    // diversi. Prima erano tutte dietro a `nomiBot`: chi spegneva l'elenco dei
    // nomi — che e' una difesa contro i follow-bot promozionali — si portava
    // via anche il CORO, che e' la firma dell'hate-raid, e la trattenuta degli
    // account appena nati. Spegneva una cosa e ne perdeva tre, e nessuno glielo
    // diceva.
    if (inBloccaSempre(login, cfg, p)) { await this._agisci(channel, msg.userId, login, 'nella lista «Blocca sempre»', cfg, 'chat', { piattaforma: p }); return true; }
    if (cfg.nomiBot && nomeBot(login, cfg, p)) { await this._agisci(channel, msg.userId, login, 'nome da bot in chat', cfg, 'chat', { piattaforma: p }); return true; }

    // Il coro: lo stesso messaggio da molte bocche diverse in pochi secondi.
    // È la firma dell'hate-raid, e non dipende dal nome né da quanto è vecchio
    // l'account: solo da quello che esce dalle bocche, e che siano estranei.
    if (await this._coro(msg, login, cfg, p, ora)) return true;

    // account nuovissimo che scrive: l'equivalente automatico del "Restricted".
    if (p === 'twitch' && cfg.chatNuovi && this.helix?.getUserByLogin && msg.userId) {
      let creato = nascita.get(msg.userId)?.creato;
      if (creato === undefined) {
        // Si ricorda un FATTO (la data di nascita, che non cambia mai), non un
        // tentativo. Se Twitch non risponde — rete storta, 500, token scaduto —
        // ricordarsi «non l'ho potuto controllare» vorrebbe dire non
        // controllarlo mai piu': un inciampo di un secondo diventerebbe un buco
        // permanente nello scudo, proprio per l'account che stava scrivendo.
        let u = null, chiesto = true;
        try { u = await this.helix.getUserByLogin(login); }
        catch { chiesto = false; }
        creato = u?.created_at ? new Date(u.created_at).getTime() : 0;
        if (chiesto) {
          nascita.set(msg.userId, { creato });
          if (nascita.size > 8000) { let n = 0; for (const k of nascita.keys()) { nascita.delete(k); if (++n >= 3000) break; } }
        }
      }
      const ore = creato ? (ora - creato) / 3600000 : 99999;
      if (ore < Number(cfg.chatMinOre || 24)) {
        if (cfg.chatNuoviAzione === 'segnala') {
          log.warn(`#${channel} account nuovissimo in chat: @${login} (${Math.floor(ore)}h)`);
          if (cfg.avvisa && primoAvviso(channel, msg.userId)) this.say?.(channel, `👀 @${login} ha un account nuovo di zecca (${Math.floor(ore)}h): occhio, mod.`);
          registra(channel, { login, userId: msg.userId, azione: 'chat-segnala', motivo: `account di ${Math.floor(ore)}h che scrive`, esito: 'in-attesa', stato: 'aperto' });
          return false;                       // lasciato in chat, solo segnalato
        }
        log.info(`#${channel} messaggio trattenuto: @${login} (account di ${Math.floor(ore)}h)`);
        // L'avviso dice a chi scrive cosa succede, e ai mod COME farlo scrivere,
        // col nome che il comando ha in questo canale. Una volta per persona.
        if (cfg.avvisa && !this._aVuoto(cfg) && primoAvviso(channel, msg.userId)) {
          this.say?.(channel, `🛡️ @${login}, il tuo messaggio aspetta un mod: l'account è nuovo. Mod, se va bene: !${nomeIn(channel, 'permetti')} ${login}`);
        }
        // «Limita» e non «cancella»: il messaggio non passa, ma la persona
        // resta in chat e un mod la fa scrivere con `!permetti`. È la
        // differenza fra trattenere e punire, e va scritta anche nel registro.
        await this.esecutore.esegui(verdetto({
          canale: channel, login, userId: msg.userId, azione: AZIONI.LIMITA,
          messaggio: msg.id, motivi: [`account di ${Math.floor(ore)}h`], origine: 'chat-nuovi',
          confidenza: 0.6, aVuoto: this._aVuoto(cfg),
        }));
        return true;                          // trattenuto: il messaggio si ferma qui
      }
    }
    return false;
  }

  // ── il bot dei consigli (docs/SCUDO.md) ───────────────────────────────────
  // Il certo prende l'azione dello streamer (di serie il ban, che su Twitch
  // toglie anche i suoi messaggi); il probabile la stessa senza castigo: si
  // toglie e si dice, e se lo streamer vuole solo la segnalazione si segnala
  // (mai piu' duro del certo). In chat si dice solo quello che e' successo.
  // Ha i suoi comandi (azione, pausa, avviso, frase, nomi) perche' lavora anche
  // a scudo spento, quando quelli dello scudo nel pannello sono spenti; la
  // sola osservazione dello scudo vale solo a scudo acceso, dove si vede.
  _leggeVendita(msg, cfg) {
    if (Number(msg.bits) > 0) return null;
    const login = norm(msg.user || msg.username), p = piattaformaScudo(msg.piattaforma);
    if (!login || BUONI.has(login) || esente(cfg, login, p)) return null;
    // Chi e' nuovo si legge intero: un bot spezza l'annuncio in quattro messaggi,
    // e nessuno dei quattro, da solo, e' una pubblicita' (features/esordienti.js).
    const { nuovo, prima } = msg.esordio || { nuovo: !!msg.isFirst, prima: [] };
    const leggi = (primo) => giudicaVendita(msg.text || msg.message || '', { primo, servizi: cfg.venditaServizi, prima: prima.map((r) => r.testo) });
    let g = leggi(true), primo = nuovo;
    if (!g.livello) return null;
    // Kick non dice chi e' alla prima riga, e chi vende torna ogni sera: la riga
    // di ieri non basta a farne uno di casa, dieci si'. La memoria della chat si
    // interroga solo qui, su una riga gia' sospetta.
    if (!primo && p === 'kick') primo = memory.storiaDi(norm(msg.channel), login).quanti < DI_CASA;
    if (!primo) g = leggi(false);
    return g.livello ? { login, p, prima, primo, g } : null;
  }
  // Dove il permesso di moderare manca (Kick), lo scudo non tocca nessuno, ma
  // chi vende visualizzazioni lo riconosce lo stesso: lo streamer deve sapere
  // che e' passato e perche'. true: e' spam, e il bot non ci risponde.
  vendeERestaLi(msg) {
    const cfg = this.cfg(msg.channel);
    if (cfg.vendita === false || msg.isBroadcaster || msg.isMod || msg.isVip || msg.isSub || !this._leggeVendita(msg, cfg)) return false;
    diInerme(msg.channel, msg.piattaforma, 'permesso mancante');
    return true;
  }
  async _vendita(msg, cfg) {
    const letto = this._leggeVendita(msg, cfg);
    if (!letto) return false;
    const { login, p, prima, primo, g } = letto;
    const viewer = g.tipo === 'viewer';
    const channel = msg.channel;
    // Il dubbio si perdona una volta. Chi ci riprova entro un giorno prende
    // l'azione del certo; se non e' un nuovo arrivato, al massimo una pausa.
    const chi = finestraDi(channel, p) + '|' + login, ora = Number.isFinite(msg.ts) ? Number(msg.ts) : Date.now();
    const insiste = cfg.venditaInsiste !== false && g.livello !== 'certo' && ora - (dubbi.get(chi) ?? -Infinity) < INSISTE_MS;
    const certo = g.livello === 'certo' || insiste;
    let scelta = String(cfg.venditaAzione || 'ban');
    if (insiste && scelta === 'ban' && !primo) scelta = 'timeout';
    const motivi = [viewer ? 'vende viewer e follower' : 'pubblicità da bot', ...g.motivi, ...(insiste ? ['ci riprova'] : [])];
    log.warn(`#${channel} bot dei consigli${p === 'kick' ? ' su Kick' : ''}: @${login} (${g.livello}, ${g.punti}: ${g.motivi.join(', ')})`);
    if (scelta === 'segnala') {
      registra(channel, { login, userId: msg.userId, azione: 'chat-segnala', motivo: motivi.join(', '), esito: 'in-attesa', stato: 'aperto' });
      if (cfg.venditaAvvisa !== false) this.say?.(channel, `👀 @${login} sembra un bot che ${viewer ? 'vende viewer e follower' : 'fa pubblicità'}: occhio, mod.`);
      return false;
    }
    dubbi.delete(chi); dubbi.set(chi, ora);
    if (dubbi.size > 4000) { let n = 800; for (const k of dubbi.keys()) { dubbi.delete(k); if (--n <= 0) break; } }
    const base = { canale: channel, login, userId: msg.userId, piattaforma: p, messaggio: msg.id, motivi, origine: 'vendita', confidenza: certo ? 0.95 : 0.7, aVuoto: !!cfg.attivo && this._aVuoto(cfg) };
    const tolto = await this.esecutore.esegui(verdetto({ ...base, azione: AZIONI.CANCELLA }));
    // Le sue righe di prima vanno via con lui. Su Twitch ci pensa il castigo.
    if (certo && !(p === 'twitch' && (scelta === 'ban' || scelta === 'timeout'))) {
      for (const r of prima) if (r.id) await this.esecutore.esegui(verdetto({ ...base, messaggio: r.id, azione: AZIONI.CANCELLA }));
    }
    let castigo = null;
    if (certo && (scelta === 'ban' || scelta === 'timeout')) {
      castigo = await this.esecutore.esegui(verdetto({ ...base, azione: scelta === 'ban' ? AZIONI.BAN : AZIONI.TIMEOUT, durata: scelta === 'timeout' ? Number(cfg.venditaPausaSec) || 600 : 0 }));
    }
    const fatto = castigo?.ok ? (scelta === 'ban' ? 'bannato' : 'in pausa') : tolto?.ok ? 'messaggio tolto' : '';
    if (tolto?.ok === false && !fatto && ![FERMATA, CANCELLATO].includes(tolto.motivo)) diInerme(channel, p, tolto.motivo || castigo?.motivo || '');
    if (fatto && cfg.venditaAvvisa !== false && !tolto?.aVuoto) {
      const testo = String(cfg.venditaTesto || '').trim() || `🛡️ @{nome}: niente ${viewer ? 'vendita di viewer e follower' : 'pubblicità di bot'} qui ({cosa}).`;
      this.say?.(channel, testo.replace(/\{nome\}/g, login).replace(/\{cosa\}/g, fatto).slice(0, 400));
    }
    return true;
  }

  // ── !permetti: l'uscita dal trattenimento ─────────────────────────────────
  //
  // Un mod o lo streamer lo scrive, e la persona va negli ESENTI: la stessa
  // lista del «permetti» della console, quindi da quel momento scrive sempre,
  // e lo streamer la ritrova nel pannello se vuole toglierla. Il nome arriva
  // gia' tradotto dal vaglio dei comandi (che risponde lui a chi non e' mod).
  async tryComando(msg, say) {
    const testo = String(msg?.text || '').trim();
    if (!/^!permetti(\s|$)/i.test(testo)) return false;
    if (!(msg.isMod || msg.isBroadcaster)) return true;
    const ch = norm(msg.channel);
    if (!this.cfg(ch).attivo) return false;
    const nome = nomeIn(ch, 'permetti');
    const chi = norm(String(testo.split(/\s+/)[1] || '').replace(/^@/, ''));
    if (!NOME_TWITCH.test(chi)) { say(`🛡️ Si usa così: !${nome} nome`); return true; }
    // detto in chat su Kick, parla di una persona di Kick
    const p = piattaformaScudo(msg.piattaforma);
    const s = streamers.get(ch);
    const ab = { ...(s?.settings?.antibot || {}) };
    const r = conNome(ab.esenti, chiavePersona(p, chi));
    if (r.piena) {
      say(`🛡️ La lista di chi può sempre scrivere è piena (${ESENTI_MAX}): togline qualcuno dal pannello, nello Scudo.`);
      return true;
    }
    if (r.nuovo) streamers.setSettings(ch, { ...(s?.settings || {}), antibot: { ...ab, esenti: r.lista } });
    registra(ch, { login: chi, piattaforma: p, azione: 'permesso', motivo: `fatto scrivere da @${norm(msg.user)}`, esito: 'fatto' });
    say(`✓ @${chi} ora può scrivere.`);
    return true;
  }

  // ── Il giro delle presenze ────────────────────────────────────────────────
  //
  // Il lurker-bot non si incontra mai nel percorso dei messaggi, perche' non
  // scrive: e' tutto il suo mestiere. Lo si incontra QUI, guardando chi c'e' in
  // chat — la lista che chiediamo gia' ogni cinque minuti per contare le ore
  // guardate. Zero chiamate nuove per il segnale, una sola per i profili.
  //
  // Si guarda solo chi sta in almeno tre canali nostri nello stesso momento e
  // non ha mai scritto qui. Sono pochi, e sono gli unici per cui il segnale
  // forte puo' esserci.
  //
  // L'azione predefinita e' SEGNALARE, sempre. Un lurker silenzioso non fa
  // danno mentre lo si guarda, e il costo di sbagliare e' una persona vera
  // cacciata dal canale. Chi vuole che agisca lo accende lui.
  async giroPresenze(channel, presenti = []) {
    const ch = norm(channel);
    const cfg = this.cfg(ch);
    if (!cfg.attivo || cfg.presenze === false || !this.helix?.getUsersByLogin) return { guardati: 0, segnalati: 0 };
    const candidati = [];
    for (const p of presenti) {
      const l = norm(p);
      if (!l || BUONI.has(l) || (cfg.esenti || []).map(norm).includes(l)) continue;
      if (canaliInsieme(l) < 3) continue;
      if (memory.haScrittoDopo?.(ch, l, 0)) continue;      // qui ha parlato: e' una persona
      candidati.push(l);
      if (candidati.length >= 100) break;                  // un batch per giro, non di piu'
    }
    if (!candidati.length) return { guardati: 0, segnalati: 0 };

    const utenti = await this.helix.getUsersByLogin(candidati).catch(() => []);
    let segnalati = 0;
    let elenco = [];
    try { elenco = statoVivo.leggi(ch, GIUDIZI_CHIAVE) || []; } catch (e) { elenco = []; }
    // La fiducia di tutti in un colpo solo. Qui nessuno ha mai scritto, quindi
    // il credito è zero per definizione: quello che serve leggere è il DEBITO,
    // cioè se lo scudo ha già fermato quel nome in questo canale. Chiedendola
    // uno alla volta sarebbero cento letture per ogni giro di censimento.
    const fid = rep.diMolti(ch, candidati);
    for (const u of utenti) {
      const g = valutaAccount(u, cfg, { maiScritto: true, canale: ch, sconto: fid.get(norm(u.login))?.sconto ?? 0 });
      if (!g.punti || g.punti < SOGLIA_SEGNALA) continue;
      segnalati++;
      elenco = segnaGiudizio(elenco, { login: norm(u.login), punti: g.punti, agito: false });
      registra(ch, {
        login: norm(u.login), userId: u.id, azione: 'presenza',
        motivo: `${g.punti} punti · ${g.motivi.join(', ')}`,
        esito: 'in-attesa', stato: 'aperto',
      });
    }
    if (segnalati) { try { statoVivo.scrivi(ch, GIUDIZI_CHIAVE, elenco); } catch (e) {  } }
    if (segnalati) log.info(`#${ch} giro presenze: ${segnalati} segnalati su ${candidati.length} guardati`);
    return { guardati: candidati.length, segnalati };
  }

  // Evento raid: un raid enorme da un account minuscolo/nuovo è un classico
  // hate-raid. Qui ci limitiamo ad avvisare: bannare un raid vero sarebbe grave.
  onRaid(ev) {
    const channel = norm(ev.channel);
    const cfg = this._cfgVeglia(channel);
    if (!cfg) return;
    const n = Number(ev.data?.viewers || 0);
    // IL CONTESTO. Twitch ci dice che è arrivata gente da un altro canale: da
    // qui in poi, per dieci minuti, molte bocche che dicono la stessa cosa sono
    // un saluto e non un coro. Non è una libera uscita — chi fa spam viene preso
    // lo stesso, e un account malevolo resta malevolo dentro a un raid — è che
    // per gridare «attacco» servono più bocche.
    const quando = Number.isFinite(ev.ts) ? Number(ev.ts) : Date.now();
    raidRecenti.set(channel, quando + RAID_CONTESTO_MS);
    const da = norm(ev.data?.from_login || ev.data?.from_name);
    try { inc.racconta(channel, `raid da ${n}: sensibilità del coro abbassata per dieci minuti`); inc.segnaRaid(channel, { da, quanti: n }); } catch (e) {  }
    // Un raid grande si SCRIVE sempre: e' un fatto che lo scudo deve poter
    // rileggere. Prima si scriveva solo con «Avvisa in chat» acceso, e chi
    // l'aveva spento non ne trovava traccia. L'avviso allo streamer non
    // dipende da quella levetta (che e' la chat): lo decide il bot con le sue
    // scelte (_avvisoScudo, «anche per i raid»).
    if (n >= RAID_GRANDE && !cfg.spento) {
      registra(channel, { login: da, azione: 'raid', motivo: `raid da ${n} spettatori`, esito: 'avviso' });
      this.alert?.(channel, { tipo: 'raid', quanti: n, da, testo: `Raid da ${n}: controlla che sia genuino` });
    }
  }
}
