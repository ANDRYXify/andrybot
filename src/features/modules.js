// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// ModulesEngine: il motore dei "Moduli", le automazioni componibili
// QUANDO → SE → ALLORA che ogni streamer costruisce dalla dashboard.
//
// Filosofia: LIBERTÀ TOTALE ma SICUREZZA su un server condiviso. I moduli
// sono DATI (JSON nel DB), MAI codice: qui non si esegue nulla di arbitrario
// scritto dallo streamer. Le uniche "azioni" possibili sono quelle previste
// (messaggio, effetto, contatore, webhook, attesa, testo overlay, timeout) e
// il webhook è protetto da una guardia anti-SSRF (vedi fetchWebhook).
//
// Le variabili nei testi ($user, $uptime, $count(...), ...) sono sostituite
// con un semplice replace: NIENTE eval, niente template engine.
import dns from 'node:dns';
import net from 'node:net';
import http from 'node:http';
import https from 'node:https';
import { modules as modulesDb, counters, memory, streamers, clips, quotes, watchtime, points, commands as comandiDb } from '../db.js';
import * as arriviRegola from './arrivi-regola.js';
import { avviaVoce } from './giro-giochi.js';
import * as economia from './economia.js';
import { risolviCategoria } from './categoria.js';
import * as presenze from './presenze.js';
import { canaleHa } from './accesso.js';
import * as spotify from './spotify.js';
import { comeSiChiama } from './bit.js';
import { makeLog } from '../logger.js';
import { leggiDurata, DURATA_DI_SERIE } from './modalita-chat.js';
import { aggiornaSchermo } from './contatori.js';
import { aChiPuo, eStaff } from './risposte.js';
import { piattaformaDi } from '../identita.js';
import * as prossime from './prossime.js';
import * as formati from './preferenze.js';
import { preferenzeDi } from './preferenze.js';
import { nomeMoneta } from './moneta.js';

// Le parole che alcune variabili pescano: nella lingua della chat del canale,
// come tutto quello che il bot scrive (docs/PREFERENZE.md).
const PAROLE_VARIABILI = {
  it: { moneta: ['testa', 'croce'], sino: ['sì', 'no'], anni: ' anni',
    colori: ['rosso', 'blu', 'verde', 'giallo', 'viola', 'arancione', 'rosa', 'nero', 'celeste', 'turchese', 'fucsia', 'oro'],
    animali: ['gatto', 'cane', 'panda', 'drago', 'lama', 'bradipo', 'procione', 'capibara', 'pinguino', 'koala', 'volpe', 'riccio'] },
  en: { moneta: ['heads', 'tails'], sino: ['yes', 'no'], anni: ' years old',
    colori: ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'black', 'sky blue', 'turquoise', 'fuchsia', 'gold'],
    animali: ['cat', 'dog', 'panda', 'dragon', 'llama', 'sloth', 'raccoon', 'capybara', 'penguin', 'koala', 'fox', 'hedgehog'] },
  es: { moneta: ['cara', 'cruz'], sino: ['sí', 'no'], anni: ' años',
    colori: ['rojo', 'azul', 'verde', 'amarillo', 'morado', 'naranja', 'rosa', 'negro', 'celeste', 'turquesa', 'fucsia', 'dorado'],
    animali: ['gato', 'perro', 'panda', 'dragón', 'llama', 'perezoso', 'mapache', 'capibara', 'pingüino', 'koala', 'zorro', 'erizo'] },
};

const log = makeLog('moduli');

const MAX_AZIONI = 8;              // azioni eseguite al massimo per modulo
const MAX_CATENA = 3;              // moduli in fila con «Esegui un comando», compreso il primo
const MAX_TESTO = 400;             // troncatura dei messaggi
const MAX_ATTESA_S = 30;           // secondi massimi per l'azione "attendi"
const TESTO_MIN_MS = 500;          // quanto resta a schermo, al minimo, un "overlayTesto"
const TESTO_MAX_MS = 30_000;       // e al massimo
const CACHE_STREAM_MS = 30_000;    // cache dello stato live per canale
const WEBHOOK_TIMEOUT_MS = 5000;   // timeout della chiamata webhook
const WEBHOOK_MAX_BYTES = 10 * 1024; // lettura massima della risposta webhook
const TIMER_TICK_MS = 30_000;      // ogni quanto il timer controlla i moduli
const PAUSA_FRA_TIMER_MS = 7_000;  // respiro fra due timer scaduti nello stesso giro
const MAX_CODA_TIMER = 50;         // tetto alla fila d'attesa dei timer
const MAX_PUNTI_AZIONE = 1_000_000; // tetto su quanto un'azione puo' muovere in una volta

// I LIMITI DELLE AZIONI che si scrivono a mano: il pannello li legge da qui
// (arrivano con l'elenco dei moduli) e il server rifiuta quello che li supera.
// Un numero solo, cosi' il campo non promette piu' di quello che il motore fa.
export const LIMITI_AZIONI = Object.freeze({ attesaS: MAX_ATTESA_S, testoMinMs: TESTO_MIN_MS, testoMaxMs: TESTO_MAX_MS });

// Un login su cui si possono muovere monete. Esclude i segnaposto di sistema
// (che iniziano con '[') e qualunque cosa non somigli a un nome utente: un
// destinatario preso da $touser arriva da chi scrive in chat, quindi va guardato.
function loginBuono(x) {
  const u = String(x || '').trim().replace(/^@/, '').toLowerCase();
  return /^[a-z0-9_]{2,30}$/.test(u) ? u : '';
}


// Scala dei ruoli (tier): tutti < sub < vip < mod.
const TIER_SCALA = { tutti: 0, sub: 1, vip: 2, mod: 3 };

// Mappa dei tipi evento Twitch → nome breve usato nei moduli.
const MAPPA_EVENTI = {
  'channel.follow': 'follow',
  'channel.subscribe': 'subscribe',
  'channel.raid': 'raid',
  'channel.cheer': 'cheer',
  // i Kicks di Kick: un evento loro, non un cheer (i Kicks non sono Bit)
  'kicks.gifted': 'kicks',
  'channel.channel_points_custom_reward_redemption.add': 'redemption',
  // la fine del tempo di un premio a punti canale che dura (premi-tempo.js):
  // $premio e $user sono il premio e chi l'ha riscattato per ultimo
  'premio.tempo.fine': 'finetempo',
  'stream.online': 'online',
  'stream.offline': 'offline',
  // Gesti/espressioni dalla webcam (overlay tracking, libreria Human): un gesto
  // della mano o un'emozione del volto può far scattare un Modulo.
  'tracking.gesture': 'gesto',
};

// QUANTI. Certi eventi portano un numero, e quel numero e' la scala del gesto:
// i Bit di un cheer, gli spettatori di una raid, i mesi di un abbonamento.
// Senza guardarlo, un Bit e cinquemila Bit ottengono la stessa identica cosa, e
// chi alza la posta non compra niente di piu'.
//
// La mappa dice QUALI inneschi hanno una scala. Un innesco che non c'e' (un
// comando, un timer) non ha un quanto da misurare: la soglia non si applica,
// invece di rifiutare a vuoto. Dentro gli eventi che ce l'hanno, un valore che
// non arriva vale ZERO e la soglia lo ferma: sbagliare da questa parte fa
// perdere un effetto, sbagliare dall'altra lo regala a chi non ha messo nulla.
const QUANTITA_EVENTO = { cheer: 'bits', kicks: 'kicks', raid: 'viewers', subscribe: 'mesi' };

export function quantitaEvento(evento, vars) {
  const chiave = QUANTITA_EVENTO[String(evento || '')];
  if (!chiave) return null;
  const n = Number(vars?.[chiave]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s || '').toLowerCase();

// Un utente è VIP se ha il badge 'vip/' o il tag vip=1 (come negli Effetti).
function isVip(msg) {
  const badges = msg?.tags?.badges || '';
  return badges.includes('vip/') || msg?.tags?.vip === '1';
}

// Livello (tier) dell'autore di un messaggio, per confrontarlo col minimo richiesto.
function livelloUtente(msg) {
  if (msg?.isMod || msg?.isBroadcaster) return TIER_SCALA.mod;
  if (isVip(msg)) return TIER_SCALA.vip;
  if (msg?.isSub) return TIER_SCALA.sub;
  return TIER_SCALA.tutti;
}

const NOME_PIATTAFORMA = { twitch: 'Twitch', kick: 'Kick', youtube: 'YouTube' };

export class ModulesEngine {
  constructor({ effects, helix, regia, pausaTimerMs, moderatori, canali } = {}) {
    this.effects = effects || null;
    this.helix = helix || null;
    // Chi modera fuori da Twitch, con la forma di helix (src/kick/api.js,
    // moderatoreKick): la pausa si chiede alla piattaforma da cui e' arrivato
    // il messaggio, mai a un'altra.
    this.moderatori = moderatori && typeof moderatori === 'object' ? moderatori : {};
    // Chi cambia titolo e categoria fuori da Twitch: per piattaforma, una
    // funzione che dal canale da' un oggetto con la forma di helix
    // (searchCategories, setChannelInfo; src/kick/api.js, canaleKick).
    this.canali = canali && typeof canali === 'object' ? canali : {};
    // La regia (scena, fonte, transizione) la fa la pagina del pannello aperta
    // sul computer dello streamer, attraverso il ponte di CONSOLify: qui arriva
    // solo la funzione che gli passa un passo, e questo file non conosce il ponte.
    this.regia = typeof regia === 'function' ? regia : null;
    this.manager = null;                 // impostato da start(); serve per say() di default
    this._cooldown = new Map();          // 'channel|id' → epoch ms di fine cooldown
    this._cooldownUtente = new Map();    // 'channel|id|utente' → idem, ma per persona
    this._streamCache = new Map();       // channel → { stream, ts }
    this.pausaTimerMs = Number.isFinite(pausaTimerMs) ? pausaTimerMs : PAUSA_FRA_TIMER_MS;
    this._coda = [];                     // timer scaduti in attesa del loro turno
    this._inCoda = new Set();            // 'channel|id' già in fila: non ci rientra
    this._drenando = false;              // la fila si svuota da un posto solo
    this._drenaggio = Promise.resolve(); // l'ultimo svuotamento avviato, per chi vuole aspettarlo
    this._timer = null;
  }

  // ============================================================ ingresso: CHAT

  // Chiamato per ogni messaggio in chat. NON saltiamo `isSelf`: il bot parla
  // con l'account dello streamer, quindi i comandi/parole che scrive LUI stesso
  // devono innescare i Moduli (spesso è lui a usarli/testarli). L'innesco "primo
  // messaggio" non scatta comunque per lo streamer (non ha il tag first-msg), e
  // gli echi del bot non tornano su IRC → nessun loop. Solo `from_bot` è escluso.
  async onMessage(msg, say) {
    try {
      if (!msg || msg.from_bot) return;
      const channel = norm(msg.channel);
      if (!channel) return;
      const testo = String(msg.text || '');
      const lista = modulesDb.list(channel);
      if (!lista.length) return;

      const livello = livelloUtente(msg);
      // Twitch marca il primo messaggio in assoluto di un utente col tag first-msg=1.
      const primoMessaggio = msg.tags && msg.tags['first-msg'] === '1';

      let comandoScattato = false;
      for (const modulo of lista) {
        if (!modulo.attivo) continue;
        const tr = modulo.trigger || {};
        // un comando scritto dal bot per conto di qualcuno (docs/AGENTE.md) fa
        // scattare i Moduli-comando e basta: non e' una frase con parole dentro,
        // e non e' il primo messaggio di nessuno.
        if (msg.perConto && tr.tipo !== 'comando') continue;
        let ctx = null;

        if (tr.tipo === 'comando') {
          ctx = this._matchComando(tr, testo, msg, channel, livello);
        } else if (tr.tipo === 'parola') {
          ctx = this._matchParola(tr, testo, msg, channel, livello);
        } else if (tr.tipo === 'evento' && tr.evento === 'first' && primoMessaggio) {
          ctx = this._ctxDaMessaggio(msg, channel, livello, [], '');
          ctx.evento = 'first';
          // e' un evento: chi scrive per la prima volta non paga niente
          ctx.pagante = '';
        }

        if (ctx) { await this.esegui(modulo, ctx, say); if (tr.tipo === 'comando') comandoScattato = true; }
      }

      // Diagnostica: se è un "!comando" e NESSUN modulo-comando ha risposto,
      // logghiamo cosa era disponibile. Così, se un alias "non dà segni di vita",
      // dai log del bot si vede subito se l'alias è davvero salvato nel modulo.
      const trimmed = testo.trim();
      if (!comandoScattato && trimmed.startsWith('!')) {
        const cmd = norm(trimmed.slice(1).split(/\s+/)[0] || '');
        const moduliCmd = lista.filter((m) => m.attivo && m.trigger?.tipo === 'comando');
        if (cmd && moduliCmd.length) {
          const disp = moduliCmd.map((m) => {
            const a = m.trigger.alias;
            const alist = Array.isArray(a) ? a : (typeof a === 'string' ? a.split(/[\s,]+/) : []);
            return [m.trigger.comando, ...alist].filter(Boolean).join('/');
          }).join(' | ');
          log.info(`comando "${cmd}" #${channel} non ha inneschi. Moduli-comando disponibili: ${disp}`);
        }
      }
    } catch (e) {
      log.debug('onMessage:', e?.message || e);
    }
  }

  // Verifica il trigger 'comando' (match su comando o alias). Ritorna il
  // contesto se combacia, altrimenti null.
  _matchComando(tr, testo, msg, channel, livello) {
    const t = testo.trim();
    if (!t) return null;
    // Alias ROBUSTO: accetta sia un array (['disc','dc']) sia una stringa
    // ("disc dc" / "disc, dc"). Prima gli alias salvati come stringa venivano
    // ignorati del tutto → il comando ! funzionava ma gli alias no.
    const aliasList = Array.isArray(tr.alias)
      ? tr.alias
      : (typeof tr.alias === 'string' ? tr.alias.split(/[\s,]+/) : []);
    const comandi = [tr.comando, ...aliasList]
      .map((c) => norm(c).replace(/^!/, '').trim())
      .filter(Boolean);
    if (!comandi.length) return null;

    if (t.startsWith('!')) {
      // forma esplicita: !comando [argomenti]
      const primo = norm(t.slice(1).split(/\s+/)[0] || '');
      if (!comandi.includes(primo)) return null;
      const dopo = t.slice(1).replace(/^\S+\s*/, '');   // testo dopo il comando
      const args = dopo.length ? dopo.split(/\s+/) : [];
      return this._ctxDaMessaggio(msg, channel, livello, args, dopo);
    }

    // forma SENZA "!": solo se il modulo l'ha abilitato (opt-in senzaBang) e
    // SOLO se il messaggio è ESATTAMENTE il comando/alias (una parola sola),
    // così non scatta a caso dentro le frasi normali della chat.
    if (tr.senzaBang) {
      const parole = t.split(/\s+/);
      if (parole.length === 1 && comandi.includes(norm(parole[0]))) {
        return this._ctxDaMessaggio(msg, channel, livello, [], '');
      }
    }
    return null;
  }

  // Normalizza un testo per il confronto del trigger 'parola', secondo le opzioni:
  //  • tr.maiuscole = true  → rispetta maiuscole/minuscole (di default no)
  //  • tr.ignoraPunt !== false → ignora la punteggiatura (di default sì)
  _preparaConfronto(s, tr) {
    let x = String(s || '');
    if (!tr.maiuscole) x = x.toLowerCase();
    if (tr.ignoraPunt !== false) x = x.replace(/[^\p{L}\p{N}\s]/gu, ' ');
    return x.replace(/\s+/g, ' ').trim();
  }

  // Le frasi/domande di un trigger 'parola': la LISTA `testi` (una per casella)
  // oppure, per compatibilità coi moduli vecchi, il singolo `testo`.
  _frasiTrigger(tr) {
    if (Array.isArray(tr.testi) && tr.testi.length) return tr.testi;
    return tr.testo ? [tr.testo] : [];
  }

  // Vero se `testo` combacia con ALMENO UNA delle frasi del trigger (modo +
  // opzioni case/punteggiatura).
  _confrontaParola(tr, testo) {
    const hay = this._preparaConfronto(testo, tr);
    const modo = tr.modo || 'contiene';
    for (const f of this._frasiTrigger(tr)) {
      const needle = this._preparaConfronto(f, tr);
      if (!needle) continue;
      const ok = modo === 'esatto' ? hay === needle
        : modo === 'inizia' ? hay.startsWith(needle)
        : hay.includes(needle);
      if (ok) return true;
    }
    return false;
  }

  // Verifica il trigger 'parola' (frase/domanda) secondo modo + opzioni.
  _matchParola(tr, testo, msg, channel, livello) {
    if (!this._confrontaParola(tr, testo)) return null;
    const parole = String(testo).trim();
    const args = parole.length ? parole.split(/\s+/) : [];
    return this._ctxDaMessaggio(msg, channel, livello, args, parole);
  }

  // ============================================================ ingresso: VOCE

  // I "comandi vocali" sono un tipo di innesco dei Moduli: la trascrizione la
  // fa il BROWSER (Web Speech API, vedi voce.html) e ci manda la frase sentita.
  // Qui NON si registra nulla: si confrontano solo le frasi-chiave configurate.

  // Normalizza una frase vocale: minuscolo, via la punteggiatura/simboli, spazi
  // compattati. Usata sia per confrontare i trigger sia per l'elenco frasiVoce.
  _normVoce(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')   // togli punteggiatura e simboli
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Esegue i moduli 'voce' ATTIVI del canale la cui frase-chiave combacia con
  // la frase sentita dal browser. Riusa esegui(), quindi rispetta i cooldown e
  // le altre condizioni come per ogni altro innesco. Ritorna true se almeno un
  // modulo è davvero scattato. Non lancia mai.
  async eseguiVoce(channel, frase, say, inviaTelegram) {
    try {
      const ch = norm(channel);
      const sentita = this._normVoce(frase);
      if (!ch || !sentita) return false;

      const parole = sentita.split(' ').filter(Boolean);
      const dire = typeof say === 'function' ? say : ((t) => this._say(ch, t));

      let scattato = false;
      for (const modulo of modulesDb.list(ch)) {
        if (!modulo.attivo) continue;
        const tr = modulo.trigger || {};
        if (tr.tipo !== 'voce') continue;
        const frasi = Array.isArray(tr.frasi) ? tr.frasi : [];

        const combacia = frasi.some((f) => {
          const chiave = this._normVoce(f);
          if (!chiave) return false;
          if (sentita.includes(chiave)) return true;   // la chiave è dentro la frase sentita
          // per le chiavi di UNA sola parola accettiamo anche il contrario: il
          // browser può mandare un frammento più corto ("clip" ⊂ "clippa").
          if (!chiave.includes(' ') && chiave.includes(sentita)) return true;
          return false;
        });
        if (!combacia) continue;

        const ctx = this._ctxVoce(ch, sentita, parole);
        // se il modulo è abilitato per Telegram, la stessa risposta va anche là
        const dai = (modulo.telegram && typeof inviaTelegram === 'function')
          ? (t) => { dire(t); inviaTelegram(t); }
          : dire;
        if (await this.esegui(modulo, ctx, dai)) scattato = true;
      }
      return scattato;
    } catch (e) {
      log.debug('eseguiVoce:', e?.message || e);
      return false;
    }
  }

  // Elenco UNICO (minuscolo, normalizzato) di tutte le frasi dei moduli 'voce'
  // attivi del canale: è ciò che il browser deve "ascoltare".
  frasiVoce(channel) {
    try {
      const ch = norm(channel);
      const set = new Set();
      for (const modulo of modulesDb.list(ch)) {
        if (!modulo.attivo) continue;
        const tr = modulo.trigger || {};
        if (tr.tipo !== 'voce') continue;
        for (const f of (Array.isArray(tr.frasi) ? tr.frasi : [])) {
          const chiave = this._normVoce(f);
          if (chiave) set.add(chiave);
        }
      }
      return [...set];
    } catch (e) {
      log.debug('frasiVoce:', e?.message || e);
      return [];
    }
  }

  // ============================================================ ingresso: TELEGRAM
  // Un messaggio è arrivato nel gruppo Telegram: cerca un modulo abilitato per
  // Telegram che combacia ed esegue solo le sue azioni "messaggio". Gestisce
  // sia gli inneschi 'comando' (anche dentro una frase) sia 'parola'.
  async eseguiTelegram(channel, testo, invia, { utente = '' } = {}) {
    try {
      const ch = norm(channel);
      const t = String(testo || '').trim();
      if (!ch || !t) return false;
      for (const modulo of modulesDb.list(ch)) {
        if (!modulo.attivo || !modulo.telegram) continue;
        const tr = modulo.trigger || {};
        let ctx = null;
        if (tr.tipo === 'comando') ctx = this._matchComandoTelegram(tr, t, ch, utente);
        else if (tr.tipo === 'parola') ctx = this._matchParolaTelegram(tr, t, ch, utente);
        if (!ctx) continue;
        await this.esegui(modulo, ctx, invia, { soloMessaggi: true });
        return true;   // primo match: basta (niente risposte doppie)
      }
      return false;
    } catch (e) {
      log.debug('eseguiTelegram:', e?.message || e);
      return false;
    }
  }

  // Contesto per un modulo eseguito da Telegram (nessun ruolo → tier passano).
  _ctxTelegram(ch, utente, args, argsRaw) {
    return {
      channel: ch, user: utente || '', userLogin: '', autore: '', display: utente || '',
      args: args || [], argsRaw: argsRaw || '', evento: null,
      _livello: TIER_SCALA.mod, _vars: {},
    };
  }

  // Match del comando su Telegram. Combacia se:
  //  • il messaggio inizia con /cmd, !cmd o "cmd ..." (con argomenti), oppure
  //  • la parola-comando (o un alias) compare DENTRO la frase, come parola intera
  //    (es. "mandami i social" fa scattare il comando "social").
  // Gestisce "/cmd@nomebot".
  _matchComandoTelegram(tr, testo, ch, utente) {
    const t = String(testo).trim();
    if (!t) return null;
    const aliasList = Array.isArray(tr.alias) ? tr.alias : (typeof tr.alias === 'string' ? tr.alias.split(/[\s,]+/) : []);
    const comandi = [tr.comando, ...aliasList].map((c) => norm(c).replace(/^[/!]/, '').trim()).filter(Boolean);
    if (!comandi.length) return null;

    // forma esplicita in testa: /cmd, !cmd, oppure "cmd argomenti"
    const conPrefisso = /^[/!]/.test(t);
    const corpo = conPrefisso ? t.slice(1) : t;
    const primo = norm(corpo.split(/\s+/)[0] || '').split('@')[0];
    if (comandi.includes(primo)) {
      const resto = corpo.replace(/^\S+\s*/, '');
      return this._ctxTelegram(ch, utente, resto.length ? resto.split(/\s+/) : [], resto);
    }

    // forma "dentro la frase": una parola-comando compare come parola intera
    const parole = norm(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    if (comandi.some((c) => parole.includes(c))) {
      return this._ctxTelegram(ch, utente, [], '');
    }
    return null;
  }

  // Match del trigger 'parola' su Telegram (stessa logica di Twitch: modo +
  // opzioni maiuscole/punteggiatura).
  _matchParolaTelegram(tr, testo, ch, utente) {
    if (!this._confrontaParola(tr, testo)) return null;
    const grezzo = String(testo).trim();
    return this._ctxTelegram(ch, utente, grezzo ? grezzo.split(/\s+/) : [], grezzo);
  }

  // ============================================================ ingresso: EVENTI

  // Chiamato per ogni evento Twitch ({channel, type, data}).
  async onEvent(ev, say) {
    try {
      if (!ev || !ev.type) return;
      const evento = MAPPA_EVENTI[ev.type];
      if (!evento) return;
      const channel = norm(ev.channel);
      if (!channel) return;
      const lista = modulesDb.list(channel);
      if (!lista.length) return;

      const ctx = this._ctxDaEvento(ev, channel, evento);
      for (const modulo of lista) {
        if (!modulo.attivo) continue;
        const tr = modulo.trigger || {};
        if (tr.tipo !== 'evento') continue;
        if ((tr.evento || '') !== evento) continue;
        // per i gesti webcam: filtro opzionale sul gesto specifico (vuoto = qualsiasi)
        if (evento === 'gesto' && tr.gesto && norm(tr.gesto) !== norm(ctx._vars?.gesto)) continue;
        await this.esegui(modulo, ctx, say);
      }
    } catch (e) {
      log.debug('onEvent:', e?.message || e);
    }
  }

  // ============================================================ TIMER

  // Avvia il loop dei moduli a tempo (ogni 30s). Salva `manager` per il say di
  // default. Ritorna una funzione stop().
  start({ manager } = {}) {
    if (manager) this.manager = manager;
    if (this._timer) return () => this.stop();
    this._timer = setInterval(() => {
      this._tickTimer().catch((e) => log.debug('tick timer:', e?.message || e));
    }, TIMER_TICK_MS);
    this._timer.unref?.();
    log.info(`motore Moduli avviato (timer ogni ${TIMER_TICK_MS / 1000}s)`);
    return () => this.stop();
  }

  stop() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    this._coda.length = 0;
    this._inCoda.clear();
  }

  // Un giro di orologio. Raccoglie i moduli a tempo scaduti e li mette in fila:
  // qui non si esegue niente, si decide solo CHI deve parlare e in che ordine.
  async _tickTimer() {
    const attivi = new Set(streamers.active().map((s) => norm(s.login)));
    if (!attivi.size) return;
    const ora = Date.now();
    const liveDi = new Map();                             // un solo controllo per canale, per giro
    const scaduti = [];

    for (const modulo of modulesDb.all()) {
      const tr = modulo.trigger || {};
      if (tr.tipo !== 'timer') continue;
      const channel = norm(modulo.channel);
      if (!attivi.has(channel)) continue;                 // solo canali con bot acceso

      const minuti = Math.max(1, Math.floor(Number(tr.minuti) || 0));
      const chiave = channel + '|' + modulo.id;
      if (this._inCoda.has(chiave)) continue;             // già in fila: aspetta il suo turno

      // Zero = mai visto. Non è "scaduto da sempre": è un modulo appena creato,
      // o un database che non teneva ancora il conto. Si segna l'ora e si parte
      // dal giro dopo — se no, un timer nuovo parlerebbe subito e tutti quanti
      // parlerebbero insieme al primo avvio.
      const last = Number(modulo.timerLast) || 0;
      if (!last) { modulesDb.segnaTimer(channel, modulo.id, ora); continue; }
      if (ora - last < minuti * 60_000) continue;         // non è ancora ora

      // se richiesto, servono almeno N messaggi nuovi (umani) nella finestra
      const minMsg = Math.floor(Number(tr.minMessaggi) || 0);
      if (minMsg > 0) {
        const nuovi = memory.messagesSince(channel, last).filter((m) => !m.from_bot).length;
        if (nuovi < minMsg) continue;
      }

      // Un annuncio periodico si fa quando in chat c'è qualcuno. "Bot acceso"
      // non vuol dire "in diretta": senza questo controllo il promemoria del
      // follow parlava a una stanza vuota tutta la notte. Chi vuole davvero il
      // canale spento lo dice, col suo interruttore o con «solo se offline».
      if (!tr.ancheOffline && !modulo.condizioni?.soloOffline) {
        if (!liveDi.has(channel)) liveDi.set(channel, !!(await this._stream(channel)));
        if (!liveDi.get(channel)) continue;
      }

      scaduti.push({ chiave, channel, modulo, last });
    }

    if (!scaduti.length) return;
    scaduti.sort((a, b) => a.last - b.last);              // prima chi aspetta da più tempo
    for (const s of scaduti) {
      if (this._coda.length >= MAX_CODA_TIMER) break;
      modulesDb.segnaTimer(s.channel, s.modulo.id, ora);  // l'appuntamento è ORA, anche se parla fra poco
      this._inCoda.add(s.chiave);
      this._coda.push(s);
    }
    this._drenaggio = this._svuotaCoda().catch((e) => log.debug('coda timer:', e?.message || e));
  }

  // La fila si svuota uno alla volta, con un respiro in mezzo. Cinque moduli da
  // trenta minuti creati lo stesso pomeriggio scadono nello stesso minuto per
  // sempre: senza fila sarebbero cinque righe di seguito, in un colpo.
  async _svuotaCoda() {
    if (this._drenando) return;
    this._drenando = true;
    try {
      while (this._coda.length) {
        const { chiave, channel, modulo } = this._coda.shift();
        this._inCoda.delete(chiave);
        try {
          await this.esegui(modulo, this._ctxTimer(channel), (x) => this._say(channel, x));
        } catch (e) { log.debug('timer esegui:', e?.message || e); }
        if (this._coda.length && this.pausaTimerMs > 0) await sleep(this.pausaTimerMs);
      }
    } finally {
      this._drenando = false;
    }
  }

  // ============================================================ PROVA e API

  // Esegue un modulo una volta col contesto "di prova" (autore = streamer),
  // BYPASSANDO le condizioni (cooldown/probabilità/live): la "Prova" deve
  // sempre mostrare un risultato. Ritorna false se il modulo non esiste.
  // `persona`: «Prova come se arrivasse…» (chi arriva in chat). Prende il
  // posto di chi scrive solo per la prova: niente si segna.
  async provaModulo(channel, id, say, { persona = null } = {}) {
    const ch = norm(channel);
    const modulo = modulesDb.get(ch, Number(id));
    if (!modulo) return false;
    const ctx = persona ? this.ctxPersona(ch, persona, { assenza: '', volte: '1' }) : this._ctxProva(ch);
    await this.esegui(modulo, ctx, say, { saltaCondizioni: true });
    return true;
  }

  // Ingresso via API esterna: 'messaggio' → say, 'effetto' → effects.fire,
  // 'modulo' → trova per id o nome ed esegui (rispettando le sue condizioni).
  async eseguiPerApi(channel, body, say) {
    const ch = norm(channel);
    const azione = norm(body?.azione);
    const dire = typeof say === 'function' ? say : ((t) => this._say(ch, t));
    const ctx = this._ctxApi(ch);

    if (azione === 'messaggio') {
      const t = await this.espandi(body?.testo, ctx);
      if (t) dire(t);
      return true;
    }
    if (azione === 'effetto') {
      this.effects?.fire(ch, body?.comando);
      return true;
    }
    if (azione === 'modulo') {
      const rif = body?.modulo;
      let modulo = null;
      const idNum = Number(rif);
      if (Number.isFinite(idNum) && idNum > 0) modulo = modulesDb.get(ch, idNum);
      if (!modulo) {
        const nome = norm(rif).trim();
        modulo = modulesDb.list(ch).find((m) => norm(m.nome) === nome) || null;
      }
      if (!modulo) return false;
      await this.esegui(modulo, ctx, dire);
      return true;
    }
    return false;
  }

  // UN ACQUISTO DEL NEGOZIO fa partire un modulo (features/negozio-tipi.js).
  // Il contesto e' quello di chi ha comprato: $user e' lui, e le condizioni di
  // ruolo, di piattaforma, di diretta e le pause valgono per lui. Ma senza
  // `pagante`: il modulo e' gia' stato pagato nel negozio, e il suo «Costa» non
  // si paga una seconda volta. Quello che ha scritto dopo il nome arriva come
  // $args. Torna { ok } oppure { ok:false, motivo } con la condizione che l'ha
  // fermato, cosi' il negozio rende le monete e sa dire perche'. Il dado perso
  // non e' un fermo: era parte di quello che si e' comprato, come in una
  // macchinetta.
  async eseguiAcquisto(channel, id, msg, say, { nota = '' } = {}) {
    const ch = norm(channel);
    const modulo = modulesDb.get(ch, Number(id));
    if (!modulo || !modulo.attivo) return { ok: false, motivo: 'modulo' };
    const testo = String(nota || '').trim();
    const ctx = this._ctxDaMessaggio(msg, ch, livelloUtente(msg), testo ? testo.split(/\s+/) : [], testo);
    ctx.pagante = '';
    const esito = {};
    const partito = await this.esegui(modulo, ctx, say, { esito });
    if (partito) return { ok: true };
    if (esito.motivo === 'probabilita') return { ok: true, dati: { sfortuna: true } };
    return { ok: false, motivo: esito.motivo ? `modulo-${esito.motivo}` : 'modulo' };
  }

  // ============================================================ ESECUZIONE

  // Valuta le CONDIZIONI e, se passano, esegue le AZIONI in sequenza. Ritorna
  // true se le azioni sono state eseguite (utile a chi vuole sapere se il
  // modulo è davvero scattato, es. eseguiVoce); false se saltato per condizioni.
  async esegui(modulo, ctx, say, opts = {}) {
    if (!modulo) return false;
    const dire = typeof say === 'function' ? say : ((t) => this._say(ctx.channel, t));
    let daFare = Array.isArray(modulo.azioni) ? modulo.azioni : [];
    const altrimenti = Array.isArray(modulo.altrimenti) ? modulo.altrimenti : [];
    if (!daFare.length && !altrimenti.length) return false;

    if (!opts.saltaCondizioni) {
      let v = { ok: false, motivo: 'errore' };
      try { v = await this._condizioniOk(modulo, ctx); } catch { v = { ok: false, motivo: 'errore' }; }
      if (!v.ok) {
        // La probabilita' e' l'unica condizione che ha un "altrimenti": e' il
        // ramo del gioco perso. Il costo e' gia' stato pagato prima del dado,
        // come in una macchinetta vera.
        if (v.motivo === 'probabilita' && altrimenti.length) daFare = altrimenti;
        else {
          const scusa = v.motivo === 'costo' ? modulo.condizioni?.costoMessaggio : '';
          if (scusa) { const t = await this.espandi(scusa, ctx); if (t) dire(t); }
          if (opts.esito) opts.esito.motivo = v.motivo;
          return false;
        }
      }
    }

    // La catena di chi ha eseguito chi (l'azione «Esegui un comando»): serve a
    // non far rientrare mai un modulo in se stesso.
    ctx._catena = [...(Array.isArray(ctx._catena) ? ctx._catena : []), modulo.id];
    let eseguite = 0;
    for (const azione of daFare) {
      if (eseguite >= MAX_AZIONI) break;
      // su Telegram eseguiamo SOLO le azioni "messaggio" (le altre — effetti,
      // timeout, clip — sono cose di Twitch e non hanno senso in un gruppo).
      if (opts.soloMessaggi && azione?.tipo !== 'messaggio') continue;
      eseguite++;
      try {
        await this._eseguiAzione(azione, ctx, dire);
      } catch (e) {
        // un errore in un'azione NON blocca quelle successive
        log.debug(`azione ${azione?.tipo} fallita:`, e?.message || e);
      }
    }
    return true;
  }

  // Valuta il blocco SE. Ritorna { ok, motivo }: il MOTIVO serve perche' non
  // tutti i "no" sono uguali — la probabilita' ha un ramo alternativo (il gioco
  // perso) e il costo ha una frase da dire.
  //
  // L'ordine non e' estetico. Prima tutto cio' che puo' rifiutare SENZA
  // consumare niente (ruolo, piattaforma, live, patrimonio minimo, monete
  // sufficienti), poi cio' che consuma (cooldown, cooldown per utente, il
  // pagamento) e solo alla fine il dado. Cosi' nessuno paga per un comando che
  // sarebbe stato rifiutato comunque, e nessuno brucia un cooldown per un
  // comando che non poteva permettersi.
  async _condizioniOk(modulo, ctx) {
    const c = modulo.condizioni || {};
    const no = (motivo) => ({ ok: false, motivo });

    // ruolo minimo (tier). I contesti di sistema (evento/timer/api/prova) hanno
    // _livello = mod, quindi passano sempre.
    if (c.tier && c.tier !== 'tutti') {
      const richiesto = TIER_SCALA[c.tier] ?? 0;
      const livello = ctx._livello ?? TIER_SCALA.mod;
      if (livello < richiesto) return no('tier');
    }

    // PER CHI: persone per nome e gruppi, «solo» o «tranne» (arrivi-regola.js).
    // Non consuma niente, quindi sta fra le prime. Un contesto senza nessuno
    // davanti (un timer, l'inizio della diretta) non e' nessuna delle persone
    // scelte: con «solo» si ferma, con «tranne» passa. Gli eventi portano chi
    // li ha fatti, per login; i loro gruppi non si sanno, e vale «tutti».
    if (c.chi) {
      const chi = { p: ctx.piattaforma || 'twitch', id: String(ctx.userId || ''), login: norm(ctx.userLogin || ctx.autore || '') };
      const gruppi = new Set(Array.isArray(ctx._gruppi) ? ctx._gruppi : ['tutti']);
      if (arriviRegola.livello(c.chi, chi, gruppi) < 0) return no('chi');
    }

    // SU QUALI PIATTAFORME. Assente o vuoto = TUTTE: e' cosi' che si comportano
    // i moduli creati prima che le piattaforme fossero piu' d'una, ed e' anche
    // quello che uno si aspetta da un comando nuovo. Un elenco che non contiene
    // la piattaforma da cui arriva il messaggio ferma il modulo qui.
    if (Array.isArray(c.piattaforme) && c.piattaforme.length) {
      const da = ctx.piattaforma || 'twitch';
      if (!c.piattaforme.includes(da)) return no('piattaforma');
    }

    // QUANTI: da N in su, e fino a M. Sta qui, prima di tutto cio' che consuma,
    // perche' un cheer da 10 su un modulo "da 1000 in su" non deve bruciare il
    // cooldown ne' pagare il costo di un modulo che non era per lui.
    // Il massimo serve a scrivere una SCALA: senza, un cheer da 5000 farebbe
    // scattare insieme lo scaglione da 100, quello da 1000 e quello da 5000.
    const quanti = quantitaEvento(ctx.evento, ctx._vars);
    if (quanti !== null) {
      const min = Math.max(0, Number(c.minQuantita) || 0);
      const max = Math.max(0, Number(c.maxQuantita) || 0);
      if (min > 0 && quanti < min) return no('quantita');
      if (max > 0 && quanti > max) return no('quantita');
    }

    // solo se in live / solo se offline
    if (c.soloLive || c.soloOffline) {
      const live = !!(await this._stream(ctx.channel));
      if (c.soloLive && !live) return no('live');
      if (c.soloOffline && live) return no('live');
    }

    // MONETE. Due cose diverse: `minPunti` chiede un patrimonio e non lo tocca
    // (un comando riservato a chi ha gia' accumulato); `costo` si paga.
    // Paga solo chi ha scritto in chat: il suo contesto e' l'unico che ha un
    // `pagante` (_ctxDaMessaggio). Timer, eventi, API, voce, Telegram e prova
    // non hanno uno spettatore davanti, e nemmeno lo streamer paga al suo posto:
    // le due condizioni non si applicano invece di rifiutare a vuoto.
    const autore = loginBuono(ctx.autore);
    const pagante = loginBuono(ctx.pagante);
    const minPunti = Math.max(0, Number(c.minPunti) || 0);
    const costo = await this._quantoCosta(c.costo, ctx);
    let saldo = 0;
    if (pagante && (minPunti > 0 || costo > 0)) {
      saldo = points.get(ctx.channel, pagante);
      ctx._vars = { ...(ctx._vars || {}), costo: String(costo), saldo: String(saldo) };
      if (minPunti > 0 && saldo < minPunti) return no('minPunti');
      if (costo > 0 && saldo < costo) return no('costo');
    }

    // cooldown del MODULO, per canale
    if (c.cooldown && Number(c.cooldown) > 0) {
      const chiave = ctx.channel + '|' + modulo.id;
      const ora = Date.now();
      if (ora < (this._cooldown.get(chiave) || 0)) return no('cooldown');
      this._cooldown.set(chiave, ora + Number(c.cooldown) * 1000);
    }

    // cooldown per UTENTE: senza, un gioco a punti lo si spamma. E' un'altra
    // cosa dal cooldown del modulo — quello ferma tutti, questo ferma te.
    if (autore && c.cooldownUtente && Number(c.cooldownUtente) > 0) {
      const chiave = ctx.channel + '|' + modulo.id + '|' + autore;
      const ora = Date.now();
      if (ora < (this._cooldownUtente.get(chiave) || 0)) return no('cooldownUtente');
      this._cooldownUtente.set(chiave, ora + Number(c.cooldownUtente) * 1000);
      if (this._cooldownUtente.size > 20000) this._potaCooldownUtente();
    }

    // IL PAGAMENTO. Qui, e non prima: tutto cio' che poteva rifiutare ha gia'
    // rifiutato. E qui, e non dopo il dado: in una macchinetta si paga per
    // giocare, non per vincere — cosi' il ramo "altrimenti" parte gia' pagato.
    if (pagante && costo > 0) {
      economia.togli(ctx.channel, pagante, costo);
      ctx._vars = { ...(ctx._vars || {}), costo: String(costo), saldo: String(Math.max(0, saldo - costo)) };
    }

    // probabilità: l'ultima, perche' e' l'unica che ha un "altrimenti"
    if (c.probabilita != null && Number(c.probabilita) < 100) {
      const p = Math.max(0, Math.min(100, Number(c.probabilita) || 0));
      if (Math.random() * 100 >= p) return no('probabilita');
    }

    return { ok: true, motivo: null };
  }

  // Quanto costa questo modulo, adesso. Un numero fisso resta un numero; una
  // espressione ($arg1) passa dall'espansione, cosi' "!scommetti 100" e'
  // possibile. Quello che ne esce e' comunque un intero fra 0 e un milione:
  // un costo negativo REGALEREBBE monete a ogni uso.
  async _quantoCosta(grezzo, ctx) {
    if (grezzo == null || grezzo === '') return 0;
    let v = grezzo;
    if (typeof v === 'string' && v.includes('$')) {
      v = await this.espandi(v, ctx, { noAzioni: true });
    }
    const n = Math.round(Number(String(v).replace(',', '.').trim()));
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(1_000_000, n));
  }

  // I cooldown per utente sono tanti quanti gli utenti: quando la mappa cresce
  // troppo si buttano quelli gia' scaduti, che non servono piu' a nessuno.
  _potaCooldownUtente() {
    const ora = Date.now();
    for (const [k, fino] of this._cooldownUtente) if (fino <= ora) this._cooldownUtente.delete(k);
  }

  // La classifica del pubblico in una riga, come la vuole la chat.
  _classificaTesto(channel, quanti = 3) {
    const n = Math.max(1, Math.min(10, Number(quanti) || 3));
    const righe = points.top(channel, n);
    if (!righe.length) return '';
    return righe.map((r, i) => `${i + 1}. ${r.user} (${r.monete})`).join(' · ');
  }

  // Un nome a caso fra chi ha scritto di recente. Serve sia a $chattercaso sia
  // all'azione `punti` con destinatario "uno a caso": stessa pesca, un posto solo.
  _chatterACaso(ctx, { escludiAutore = true } = {}) {
    try {
      const recenti = memory.recent(ctx.channel, 80) || [];
      const io = norm(ctx.display || ctx.user);
      const nomi = [...new Set(recenti.filter((m) => !m.from_bot && m.user).map((m) => m.user))];
      const altri = escludiAutore ? nomi.filter((n) => norm(n) !== io && norm(n) !== norm(ctx.user) && norm(n) !== norm(ctx.autore || '')) : nomi;
      const pool = altri.length ? altri : nomi;
      return pool.length ? pool[Math.floor(Math.random() * pool.length)] : '';
    } catch (e) { log.debug('chatterACaso:', e?.message || e); return ''; }
  }

  // A chi vanno (o da chi si tolgono) le monete di un'azione `punti`.
  // 'autore' e' il default perche' e' il caso normale; gli altri servono per i
  // regali, i furti e le estrazioni. Il nome passa sempre da loginBuono: un
  // destinatario arriva da quello che uno scrive in chat. L'autore e' quello
  // del contesto (vedi CONTESTI): un timer non ce l'ha, e le monete non vanno a
  // nessuno invece che allo streamer.
  _chiPunti(azione, ctx) {
    switch (azione?.a) {
      case 'destinatario': return loginBuono((ctx.args && ctx.args[0]) || '');
      case 'caso': return loginBuono(this._chatterACaso(ctx));
      case 'nome': return loginBuono(azione.nome);
      default: return loginBuono(ctx.autore);
    }
  }

  // Esegue una singola azione.
  async _eseguiAzione(azione, ctx, dire) {
    switch (azione?.tipo) {
      case 'messaggio': {
        // «Una frase a caso»: una riga per frase, ne esce una. Senza la spunta
        // il testo resta quello scritto, a capo compresi.
        let modello = azione.testo;
        if (azione.aCaso) {
          const righe = String(modello || '').split('\n').map((x) => x.trim()).filter(Boolean);
          modello = righe.length ? righe[Math.floor(Math.random() * righe.length)] : '';
        }
        const t = await this.espandi(modello, ctx);
        if (t) dire(t);
        return;
      }
      case 'gioco': {
        // AVVIA UN GIOCO (giro-giochi.avviaVoce): le stesse regole del giro.
        // Uno gia' aperto non si interrompe; il motivo resta nel registro.
        const live = !!(await this._stream(ctx.channel));
        const esito = avviaVoce(ctx.channel, String(azione.gioco || 'caso'), { live, dire });
        if (!esito.ok) log.info(`#${ctx.channel}: il gioco «${azione.gioco}» non parte (${esito.motivo})`);
        return;
      }
      case 'modulo': {
        // ESEGUI UN COMANDO: un altro modulo (anche un comando fatto nel
        // pannello) come se l'avesse scritto la stessa persona, con le sue
        // condizioni; oppure un comando semplice creato in chat. Mai se stesso
        // ne' chi l'ha chiamato, e al massimo tre moduli in fila: niente giri.
        if (azione.comando) {
          const r = comandiDb.get(ctx.channel, String(azione.comando).replace(/^!/, ''));
          if (r) dire(String(r).replaceAll('{user}', ctx.display || ctx.user || ''));
          return;
        }
        const id = Number(azione.modulo);
        const catena = Array.isArray(ctx._catena) ? ctx._catena : [];
        if (!Number.isFinite(id) || catena.includes(id) || catena.length >= MAX_CATENA) return;
        const altro = modulesDb.get(ctx.channel, id);
        if (!altro || !altro.attivo) return;
        await this.esegui(altro, { ...ctx, pagante: '', _vars: { ...(ctx._vars || {}) } }, dire);
        return;
      }
      case 'effetto': {
        this.effects?.fire(ctx.channel, azione.comando);
        return;
      }
      case 'punti': {
        // Muovere la moneta del canale: e' la cosa che mancava perche' un
        // Modulo potesse essere un gioco. `quanto` passa dall'espansione, quindi
        // $random(10,50) o $arg1 valgono come premio variabile.
        const chi = this._chiPunti(azione, ctx);
        if (!chi) return;
        const grezzo = await this.espandi(String(azione.quanto ?? ''), ctx, { noAzioni: true });
        const n = Math.round(Number(String(grezzo).replace(',', '.').trim()));
        if (!Number.isFinite(n)) return;
        const q = Math.max(-MAX_PUNTI_AZIONE, Math.min(MAX_PUNTI_AZIONE, n));
        const prima = points.get(ctx.channel, chi);
        // quello che un Modulo da' nasce da «premi e Moduli», con la sua durata
        const muovi = (d) => { if (d > 0) economia.dai(ctx.channel, chi, d, 'premi'); else if (d < 0) economia.togli(ctx.channel, chi, -d); };
        if (azione.op === 'imposta') muovi(Math.max(0, q) - prima);
        else muovi(azione.op === 'togli' ? -Math.abs(q) : q);
        // Quanto e' stato mosso DAVVERO (e a chi): senza, un'azione che pesca a
        // caso non potrebbe raccontarlo, ne' un'altra azione potrebbe usare la
        // stessa cifra — un furto toglierebbe una somma alla vittima e ne darebbe
        // un'altra al ladro. "Davvero" e non "richiesto", perche' a chi ha 5
        // monete non se ne possono togliere 80.
        ctx._vars = { ...(ctx._vars || {}),
          mossa: String(Math.abs(points.get(ctx.channel, chi) - prima)),
          bersaglio: chi };
        return;
      }
      case 'contatore': {
        const nome = azione.nome;
        if (!nome) return;
        // «Incrementa (+1)» fa +1: il campo «Valore» vale solo per «Imposta a…».
        // Prima qui si leggeva anche per l'incremento, e il valore di partenza
        // del campo e' 0: il contatore non si muoveva mai.
        if (azione.op === 'incrementa') counters.inc(ctx.channel, nome, 1);
        else if (azione.op === 'azzera') counters.set(ctx.channel, nome, 0);
        else if (azione.op === 'imposta') counters.set(ctx.channel, nome, Number(azione.valore) || 0);
        else return;
        aggiornaSchermo(ctx.channel, String(nome).trim().toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30),
          (p) => this.effects?.emit?.(ctx.channel, p));
        return;
      }
      case 'webhook': {
        if (!azione.url) return;
        const risposta = await this.fetchWebhook(azione.url, this._payloadWebhook(ctx));
        if (azione.usaRisposta && risposta && typeof risposta.reply === 'string') {
          const t = await this.espandi(risposta.reply, ctx);
          if (t) dire(t);
        }
        return;
      }
      case 'attendi': {
        const sec = Math.max(0, Math.min(MAX_ATTESA_S, Number(azione.secondi) || 0));
        if (sec > 0) await sleep(sec * 1000);
        return;
      }
      case 'overlayTesto': {
        const testo = await this.espandi(azione.testo, ctx);
        const durata = Math.max(TESTO_MIN_MS, Math.min(TESTO_MAX_MS, Number(azione.durata) || 5000));
        this.effects?.emit(ctx.channel, { tipo: 'testo', testo, durata });
        return;
      }
      case 'timeout': {
        await this._timeout(ctx, Number(azione.secondi) || 0, dire);
        return;
      }
      case 'clip': {
        // crea una clip vera del momento (es. comando vocale "clippa")
        const clip = await this.helix?.createClip?.(ctx.channel).catch(() => null);
        if (clip?.url) {
          try { clips.log(ctx.channel, clip.id || '', clip.url, azione.motivo || 'modulo'); } catch { /* niente */ }
          const t = azione.testo
            ? await this.espandi(azione.testo, ctx)
            : 'Clip salvata! ' + clip.url;
          if (t) dire(t);
        }
        return;
      }
      case 'categoria': {
        // cambia la categoria/gioco del canale (_canaliDi: dove si chiede). Il
        // "gioco" può usare le variabili ($args, $arg1, ...): così "!gioco
        // fortnite" → categoria Fortnite. Se il testo è impreciso, il bot sceglie
        // la categoria più somigliante fra quelle di ogni piattaforma.
        const q = (await this.espandi(azione.gioco, ctx, { noAzioni: true })).trim();
        if (!q) return;
        const esiti = await this._cambia(ctx, 'categoria', q);
        if (!esiti.length) {
          if (azione.annuncia !== false && ctx.staff) dire(this._canaleAssente(ctx, 'la categoria'));
          return;
        }
        if (azione.annuncia !== false) for (const t of this._diCambio(ctx, esiti, 'categoria', q)) dire(t);
        return;
      }
      case 'musica': {
        // mette un brano nella coda Spotify del canale. Il "brano" può usare le
        // variabili ($args): comando fisso (es. !sigla → un brano preciso) oppure
        // libero (es. !metti $args). Serve la funzione Musica del piano (c'e' gia' nell'Essenziale) e Spotify collegato.
        if (!canaleHa(ctx.channel, 'musica')) return;
        if (!spotify.collegato(ctx.channel)) {
          if (azione.annuncia !== false) {
            dire(aChiPuo(ctx.staff, {
              staff: '🎵 Spotify non è collegato: fallo dal pannello.',
              pubblico: '🎵 La musica qui non è attiva.',
            }));
          }
          return;
        }
        const q = (await this.espandi(azione.brano, ctx)).trim();
        if (!q) return;
        const brano = await spotify.cerca(ctx.channel, q).catch(() => null);
        if (!brano) { if (azione.annuncia !== false) dire(`🎵 Non ho trovato "${q}" su Spotify.`); return; }
        const r = await spotify.aggiungiInCoda(ctx.channel, brano.uri).catch(() => ({ ok: false, status: 0 }));
        if (azione.annuncia !== false) {
          if (r.ok) dire(`🎵 In coda: ${brano.nome} — ${brano.artisti} 🎶`);
          else if (r.status === 404) dire('🎵 Nessun dispositivo Spotify attivo.');
          else dire('🎵 Il brano non è stato aggiunto.');
        }
        return;
      }
      case 'titolo': {
        // cambia il titolo dello stream (_canaliDi: dove si chiede). Testo
        // libero, con variabili ($args, $gioco, ...): es. "In diretta: $gioco
        // con la community!".
        const t = (await this.espandi(azione.testo, ctx, { noAzioni: true })).trim().slice(0, 140);
        if (!t) return;
        const esiti = await this._cambia(ctx, 'titolo', t);
        if (!esiti.length) {
          if (azione.annuncia !== false && ctx.staff) dire(this._canaleAssente(ctx, 'il titolo'));
          return;
        }
        if (azione.annuncia !== false) for (const r of this._diCambio(ctx, esiti, 'titolo', t)) dire(r);
        return;
      }
      case 'annuncia': {
        // annuncio evidenziato in chat (/announce), con colore opzionale.
        const t = (await this.espandi(azione.testo, ctx)).trim();
        if (!t) return;
        const r = await this.helix?.announce?.(ctx.channel, t, azione.colore || 'primary');
        if (r && !r.ok && (r.motivo || '').includes('permesso') && azione.annuncia !== false) {
          dire(aChiPuo(ctx.staff, {
            staff: '🔒 Mi manca il permesso per gli annunci: riautorizza dalla dashboard.',
            pubblico: '🔒 Adesso non posso fare annunci.',
          }));
        }
        return;
      }
      case 'shoutout': {
        // shoutout ufficiale (banner). Destinatario: il login fisso in azione.canale,
        // altrimenti il nome dopo il comando ($touser), altrimenti chi ha raidato.
        let chi = String(azione.canale || '').replace(/^@/, '').trim().toLowerCase();
        if (!chi) chi = String((ctx.args && ctx.args[0]) || ctx._vars?.raiderLogin || ctx._vars?.raider || '').replace(/^@/, '').trim().toLowerCase();
        if (!chi) return;
        const r = await this.helix?.shoutout?.(ctx.channel, chi);
        if (r?.ok && azione.testo) { const t = await this.espandi(azione.testo, ctx); if (t) dire(t); }
        else if (r && !r.ok && (r.motivo || '').includes('permesso') && azione.annuncia !== false) {
          dire(aChiPuo(ctx.staff, {
            staff: '🔒 Mi manca il permesso per lo shoutout: riautorizza dalla dashboard.',
            pubblico: '🔒 Adesso non posso fare lo shoutout.',
          }));
        }
        return;
      }
      case 'modalita': {
        // La modalita' della chat per un tempo. La durata passa
        // dall'espansione, cosi' «!festa $arg1» la sceglie chi scrive; vuota o
        // storta e' quella di serie, due minuti. Il motore lo da' il bot.
        if (!this.modalita) return;
        const testo = String(await this.espandi(String(azione.durata ?? ''), ctx, { noAzioni: true })).trim();
        const secondi = leggiDurata(testo) ?? DURATA_DI_SERIE;
        const esito = await this.modalita.accendiPer(ctx.channel, azione.modo, secondi, { annuncia: azione.annuncia !== false });
        if (!esito?.ok) log.debug(`#${ctx.channel} modalità ${azione.modo}: ${esito?.motivo || 'non riuscito'}`);
        return;
      }
      case 'regia': {
        // Un passo con la stessa forma di quelli dei tasti di CONSOLify. I nomi
        // passano dall'espansione, cosi' «!scena $arg1» cambia scena a comando.
        // Se nessuna pagina e' di guardia il passo salta e le altre azioni del
        // Modulo vanno avanti: e' la regola di tutte le azioni.
        if (!this.regia) return;
        const passo = await this._passoRegia(azione, ctx);
        if (!passo) return;
        const esito = await this.regia(ctx.channel, passo);
        if (!esito?.ok) log.debug(`#${ctx.channel} regia ${passo.tipo}: ${esito?.mostra || 'non riuscito'}`);
        return;
      }
      default:
        return;
    }
  }

  async _passoRegia(azione, ctx) {
    const nome = async (v) => String(await this.espandi(String(v ?? ''), ctx, { noAzioni: true })).trim().slice(0, 80);
    if (azione.cosa === 'scena') {
      const scena = await nome(azione.scena);
      return scena ? { tipo: 'scena', scena } : null;
    }
    if (azione.cosa === 'muto') {
      const fonte = await nome(azione.fonte);
      return fonte ? { tipo: 'muto', fonte, come: azione.come } : null;
    }
    if (azione.cosa === 'transizione') {
      const transizione = await nome(azione.transizione);
      return transizione ? { tipo: 'transizione', transizione } : null;
    }
    return null;
  }

  // CHI CAMBIA TITOLO E CATEGORIA su una piattaforma: la piattaforma da cui e'
  // chiesto, o quella del canale. Un canale nato su Kick non chiede mai a
  // Twitch. Dove non c'e' chi lo fa (YouTube) e' null. Su quali piattaforme si
  // cambia lo dice _canaliDi, qui sotto.
  _doveCanale(ctx) {
    return ctx.piattaforma || piattaformaDi(ctx.channel) || 'twitch';
  }

  _canaleDi(ctx) {
    const dove = this._doveCanale(ctx);
    if (dove === 'twitch') return this.helix || null;
    const f = this.canali[dove];
    return typeof f === 'function' ? f(ctx.channel) : null;
  }

  // DOVE SI CAMBIA, IN TUTTO. Un comando scritto in chat, o un modulo partito
  // da un evento, cambia la piattaforma da cui arriva: un !titolo scritto su
  // Kick cambia Kick, uno scritto su Twitch cambia Twitch. Quello che non
  // arriva da una chat (timer, voce, API, Telegram, prova) vale per il CANALE,
  // cioe' per tutte le sue piattaforme: quella di casa, e le altre dove lo
  // streamer le ha collegate (l'adattatore dice se e' collegato: un canale di
  // Twitch senza Kick non chiede a Kick). Coppie [piattaforma, chi la cambia].
  _canaliDi(ctx) {
    if (ctx.piattaforma) { const c = this._canaleDi(ctx); return c ? [[ctx.piattaforma, c]] : []; }
    const casa = this._doveCanale(ctx);
    const lista = [];
    const c = this._canaleDi({ ...ctx, piattaforma: casa });
    if (c) lista.push([casa, c]);
    for (const [dove, f] of Object.entries(this.canali)) {
      if (dove === casa || typeof f !== 'function') continue;
      const altro = f(ctx.channel);
      if (altro?.collegato) lista.push([dove, altro]);
    }
    return lista;
  }

  // IL CAMBIO, UNA PIATTAFORMA ALLA VOLTA. La categoria si cerca fra quelle di
  // ciascuna (nomi e id sono diversi su Twitch e su Kick), e l'esito e' per
  // piattaforma: una puo' dire di no mentre l'altra dice si'. Chi lo racconta
  // (la chat qui, la pagina della voce e Telegram nel server) lo dice a modo
  // suo. permesso(dove), se c'e', si chiede prima di chiamare la piattaforma.
  async _cambia(ctx, cosa, valore, { permesso } = {}) {
    const esiti = [];
    for (const [dove, canale] of this._canaliDi(ctx)) {
      if (permesso && !permesso(dove)) { esiti.push({ dove, permesso: true }); continue; }
      try {
        if (cosa === 'titolo') {
          await canale.setChannelInfo?.(ctx.channel, { title: valore });
          esiti.push({ dove, ok: true, nome: valore });
          continue;
        }
        const cat = await risolviCategoria(canale, valore).catch(() => null);
        if (!cat) { esiti.push({ dove, nonTrovata: true }); continue; }
        await canale.setChannelInfo?.(ctx.channel, { gameId: cat.id });
        esiti.push({ dove, ok: true, nome: cat.name });
      } catch (e) {
        // permesso mancante o errore della piattaforma: non ferma le altre
        log.debug(`${cosa} non cambiato su ${dove}:`, e?.message || e);
        esiti.push({ dove, permesso: e?.status === 401 || e?.status === 403, errore: true });
      }
    }
    return esiti;
  }

  // Lo stesso per chi cambia il canale fuori dai moduli (la voce e il privato
  // Telegram, src/web/server.js): una regola sola, decisa qui.
  cambiaCanale(login, cosa, valore, opzioni) {
    return this._cambia({ channel: String(login || '').toLowerCase() }, cosa, valore, opzioni);
  }

  // Cosa si dice dopo un cambio. Con una piattaforma sola, come sempre; con
  // piu' piattaforme si dice dove quando serve: se una ha detto di no, o se la
  // categoria ha un nome diverso su ciascuna.
  _diCambio(ctx, esiti, cosa, q) {
    const piu = esiti.length > 1;
    const nome = (d) => NOME_PIATTAFORMA[d] || d;
    const su = (d) => (piu ? ` su ${nome(d)}` : '');
    const fatti = esiti.filter((e) => e.ok);
    const righe = [];
    if (fatti.length) {
      const dove = piu && fatti.length < esiti.length ? ` (su ${fatti.map((e) => nome(e.dove)).join(' e ')})` : '';
      if (cosa === 'titolo') righe.push(`📝 Titolo aggiornato: ${q}${dove}`);
      else if (new Set(fatti.map((e) => e.nome)).size === 1) righe.push(`🎮 Categoria aggiornata: ${fatti[0].nome}${dove}`);
      else righe.push(`🎮 Categoria aggiornata: ${fatti.map((e) => `${e.nome} su ${nome(e.dove)}`).join(', ')}`);
    }
    for (const e of esiti) {
      if (e.nonTrovata) righe.push(`🤔 Non ho trovato la categoria "${q}"${su(e.dove)}.`);
      else if (e.permesso) righe.push(this._permessoCanale({ ...ctx, piattaforma: e.dove }, cosa === 'titolo' ? 'il titolo' : 'la categoria'));
    }
    return righe;
  }

  // Il permesso che manca, detto con il rimedio della sua piattaforma.
  _permessoCanale(ctx, cosa) {
    return this._doveCanale(ctx) === 'kick'
      ? aChiPuo(ctx.staff, {
        staff: `🔒 Mi manca il permesso di Kick per cambiare ${cosa}: ricollega Kick dalla dashboard.`,
        pubblico: `🔒 Adesso non posso cambiare ${cosa}.`,
      })
      : aChiPuo(ctx.staff, {
        staff: `🔒 Mi manca il permesso per cambiare ${cosa}: riautorizza dalla dashboard.`,
        pubblico: `🔒 Adesso non posso cambiare ${cosa}.`,
      });
  }

  // Dove non c'e' chi cambia il canale, allo staff si dice perche' e dove si puo'.
  _canaleAssente(ctx, cosa) {
    const dove = this._doveCanale(ctx);
    return `⏸️ Su ${NOME_PIATTAFORMA[dove] || dove} ${cosa} non si cambia ancora da qui: si cambia su Twitch e su Kick.`;
  }

  // Azione di moderazione "timeout": la proviamo SOLO se Helix espone un metodo
  // dedicato. Non inventiamo endpoint/scope: se manca, si logga e si salta.
  // TIMEOUT: mette in pausa chi ha fatto scattare il modulo. Passa da
  // helix.timeoutUser, la stessa porta della moderazione: vuole l'id, non il
  // nome, e con 0 secondi farebbe un ban, quindi il minimo qui e' 1. Lo
  // streamer non si mette in pausa: timer, voce, API e prova hanno lui come
  // autore, e li' non c'e' nessuno da fermare. L'esito si dice come per le
  // altre azioni: il permesso che manca (il rimedio solo allo staff), e chi non
  // si puo' fermare perche' e' moderatore o VIP.
  // La pausa si chiede alla piattaforma da cui e' arrivato il messaggio: l'id
  // di chi ha scritto su Kick, su Twitch e' un'altra persona, o nessuno.
  // Mandarlo li' vorrebbe dire fermare uno sconosciuto. Dove non c'e' chi
  // modera (YouTube) il timeout non parte, e allo staff si dice perche'.
  async _timeout(ctx, secondi, dire = () => {}) {
    const login = norm(ctx.userLogin || '');
    if (!login || login === norm(ctx.channel)) { log.debug(`#${ctx.channel} timeout: nessuno da mettere in pausa`); return; }
    const dove = ctx.piattaforma || 'twitch';
    const mod = dove === 'twitch' ? this.helix : this.moderatori[dove];
    if (!mod?.timeoutUser) {
      log.debug(`#${ctx.channel} timeout: ${login} ha scritto su ${dove}, e li' non c'e' chi modera`);
      if (ctx.staff) dire(`⏸️ Su ${NOME_PIATTAFORMA[dove] || dove} il timeout di un comando non lo faccio ancora: funziona sulla chat di Twitch e di Kick.`);
      return;
    }
    let id = String(ctx.userId || '');
    // cercare per nome si puo' solo su Twitch: su Kick l'id arriva col messaggio
    if (!id && dove === 'twitch') id = String((await this.helix?.getUserByLogin?.(login).catch(() => null))?.id || '');
    if (!id) { log.debug(`#${ctx.channel} timeout: non trovo ${login}`); return; }
    const durata = Math.max(1, Math.min(1_209_600, Math.round(secondi) || 600));
    const r = await mod.timeoutUser(ctx.channel, id, durata, 'timeout da un comando del canale')
      .catch((e) => ({ ok: false, motivo: e?.message || 'errore' }));
    if (r?.ok) return;
    const motivo = String(r?.motivo || 'non disponibile');
    if (motivo.includes('permesso')) {
      dire(dove === 'kick'
        ? aChiPuo(ctx.staff, {
          staff: '🔒 Mi mancano i permessi di moderazione di Kick per il timeout: ricollega Kick con la moderazione dalla dashboard.',
          pubblico: '🔒 Adesso non posso mettere in pausa nessuno.',
        })
        : aChiPuo(ctx.staff, {
          staff: '🔒 Mi manca il permesso di moderazione per il timeout: riautorizza dalla dashboard.',
          pubblico: '🔒 Adesso non posso mettere in pausa nessuno.',
        }));
    } else if (motivo.includes('mod/VIP')) {
      dire(`🛡️ Non posso mettere in pausa ${ctx.display || login}: moderatori e VIP non si possono.`);
    } else {
      log.debug(`#${ctx.channel} timeout di ${login} non riuscito: ${motivo}`);
    }
  }

  // ============================================================ VARIABILI

  // Sostituisce le variabili nel testo. NIENTE eval: solo replace. Le variabili
  // che richiedono I/O (uptime/gioco/titolo) sono risolte con un await prima di
  // comporre il messaggio. Le sconosciute diventano stringa vuota.
  async espandi(testo, ctx, opts = {}) {
    let s = String(testo ?? '');
    if (!s) return '';

    // AZIONI inline nei comandi: $titolo(...) cambia il titolo, $categoria(...)
    // (alias $gioco(...)) cambia la categoria/gioco, dove si chiede (_canaliDi:
    // la piattaforma da cui si scrive; da un timer, tutte quelle del canale).
    // Sono effetti collaterali: li eseguiamo qui e togliamo
    // il token dal testo, così lo streamer scrive la sua conferma attorno (es.
    // "!fortnite → $categoria(Fortnite) Si gioca!"). Il token si toglie anche
    // dove non c'e' chi cambia il canale: in chat non esce mai a meta'.
    // opts.noAzioni evita il rientro quando espandiamo il contenuto interno.
    if (!opts.noAzioni) {
      const azioni = [];
      s = s.replace(/\$(titolo|categoria|gioco)\(([^)]*)\)/gi, (_, tipo, inner) => {
        azioni.push({ tipo: tipo.toLowerCase() === 'titolo' ? 'titolo' : 'categoria', inner });
        return '';
      });
      for (const a of azioni) {
        const valore = (await this.espandi(a.inner, ctx, { noAzioni: true })).trim();
        if (valore) await this._cambia(ctx, a.tipo, a.tipo === 'titolo' ? valore.slice(0, 140) : valore);
      }
    }

    // variabili "costose": risolvile solo se davvero citate
    let stream = null;
    if (/\$uptime|\$gioco|\$titolo|\$spettatori/.test(s)) {
      try { stream = await this._stream(ctx.channel); } catch { stream = null; }
    }

    // $prossima: la prossima diretta, dalla fonte scelta e nel formato del
    // canale (prossime.js). Solo se citata: il Programma di Twitch si legge al
    // massimo una volta ogni quarto d'ora, ma non per un messaggio che non lo usa.
    let prossimaText = '';
    if (/\$prossima\b/.test(s)) {
      try { prossimaText = await prossime.quandoProssima(ctx.channel, { helix: this.helix }); }
      catch (e) { log.debug('prossima:', e?.message || e); }
    }

    // FOLLOWAGE: da quanto un utente segue il canale. Senza destinatario ($touser)
    // vale per chi scrive; con "!followage @tizio" vale per il destinatario. Serve
    // lo scope moderator:read:followers sul token del broadcaster: se manca, resta
    // vuota (niente errori in chat).
    let followText = '';
    if (/\$followage/.test(s) && this.helix?.getFollowAge) {
      const chi = String((ctx.args && ctx.args[0]) || '').replace(/^@/, '').trim().toLowerCase();
      try {
        let uid = '';
        if (chi) {
          const u = await this.helix.getUserByLogin?.(chi);
          uid = u?.id || '';
        } else {
          uid = ctx.userId || '';
        }
        if (uid) {
          const iso = await this.helix.getFollowAge(ctx.channel, uid);
          if (iso) followText = this._formattaDurata(iso);
        }
      } catch (e) { log.debug('followage:', e?.message || e); }
    }

    // ORE GUARDATE: quanto tempo l'utente (o il destinatario "!ore @tizio") ha
    // passato in live sul canale. Dallo store locale watchtime (nessun I/O Twitch).
    // Si accumula col tick ore-guardate: serve lo scope moderator:read:chatters,
    // altrimenti resta a 0 e la variabile è vuota (niente errori in chat).
    let oreText = '';
    if (/\$ore\b|\$oreguardate|\$watchtime|\$tempoguardato/.test(s)) {
      try {
        const chi = String((ctx.args && ctx.args[0]) || ctx.userLogin || ctx.user || '').replace(/^@/, '').trim();
        const sec = chi ? watchtime.get(ctx.channel, chi) : 0;
        if (sec > 0) oreText = this._formattaOre(sec);
      } catch (e) { log.debug('ore:', e?.message || e); }
    }

    // SERIE DI PRESENZE: dirette di fila, dirette in tutto e record, di chi
    // scrive o del nome dopo il comando. Dallo store locale, niente Twitch.
    let serieText = '', diretteText = '', recordText = '';
    if (/\$serie\b|\$dirette\b|\$recordserie\b/.test(s)) {
      try {
        const chi = String((ctx.args && ctx.args[0]) || ctx.userLogin || ctx.user || '').replace(/^@/, '').trim();
        const p = chi ? presenze.di(ctx.channel, chi) : null;
        if (p) { serieText = String(p.serie); diretteText = String(p.dirette); recordText = String(p.record); }
      } catch (e) { log.debug('serie:', e?.message || e); }
    }

    // CHATTER A CASO: un nome pescato tra chi ha scritto di recente (per i giochi:
    // "!abbraccia $chattercaso"). Esclude gli echi del bot e, se possibile, chi
    // ha lanciato il comando (così non pesca se stesso). Tutto dalla memoria locale.
    let chatterCaso = '';
    if (/\$chattercaso|\$randomchatter/.test(s)) {
      try {
        const recenti = memory.recent(ctx.channel, 80) || [];
        const io = norm(ctx.display || ctx.user);
        let nomi = [...new Set(recenti.filter((m) => !m.from_bot && m.display).map((m) => m.display))];
        const altri = nomi.filter((n) => norm(n) !== io);
        const pool = altri.length ? altri : nomi;   // se c'è solo l'autore, ripiega su di lui
        if (pool.length) chatterCaso = pool[Math.floor(Math.random() * pool.length)];
      } catch (e) { log.debug('chattercaso:', e?.message || e); }
    }

    // CITAZIONE a caso tra quelle salvate (per comandi tipo "!saggezza" → $cita).
    let citazione = '';
    if (/\$cita/.test(s)) {
      try {
        const q = quotes.random(ctx.channel);
        if (q && q.text) citazione = `“${q.text}”${q.autore ? ' — @' + q.autore : ''}`;
      } catch (e) { log.debug('cita:', e?.message || e); }
    }

    // data, ora e giorno di adesso, nella lingua, nel fuso e nel formato del
    // canale (preferenze.js): un canale inglese a New York non legge l'ora di Roma.
    const pref = preferenzeDi(ctx.channel);
    const adesso = Date.now();
    const dataOggi = formati.data(adesso, pref);
    const oraOra = formati.ora(adesso, pref);
    const giornoOggi = formati.giorno(adesso, pref);
    const P = PAROLE_VARIABILI[pref.lingua] || PAROLE_VARIABILI.it;

    // SHOUTOUT: l'ultimo gioco/titolo del canale dell'utente citato DOPO il
    // comando ($touser = primo argomento). Es. "!so giorgiottv" →
    // "$touser stava streammando $giocotarget". Serve un destinatario: senza,
    // queste restano vuote (lo shoutout senza @nome non ha niente da dire).
    let bersaglioInfo = null;
    if (/\$giocotarget|\$titolotarget/.test(s) && this.helix) {
      const chi = String((ctx.args && ctx.args[0]) || '').replace(/^@/, '').trim().toLowerCase();
      if (chi) {
        try {
          const u = await this.helix.getUserByLogin?.(chi);
          if (u?.id && this.helix.getChannelInfo) bersaglioInfo = await this.helix.getChannelInfo(u.id);
        } catch (e) { log.debug('shoutout target:', e?.message || e); }
      }
    }

    const ri = (lo, hi) => { lo = Math.round(lo); hi = Math.round(hi); if (lo > hi) [lo, hi] = [hi, lo]; return lo + Math.floor(Math.random() * (hi - lo + 1)); };
    const scegli = (arr) => (arr.length ? arr[Math.floor(Math.random() * arr.length)] : '');

    // funzioni parametriche (prima delle variabili semplici)
    s = s.replace(/\$count\(([^)]*)\)/g, (_, nome) => String(counters.get(ctx.channel, nome)));
    // $punti(nome): quante monete ha un altro. Senza parentesi vale per chi scrive.
    s = s.replace(/\$punti\(([^)]*)\)/g, (_, chi) => {
      const u = loginBuono(chi === '$touser' || chi === '$target' ? (ctx.args && ctx.args[0]) : chi);
      return u ? String(points.get(ctx.channel, u)) : '0';
    });
    // $top(n): i primi n della classifica del pubblico, gia' formattati.
    s = s.replace(/\$top\(\s*(\d+)\s*\)/g, (_, n) => this._classificaTesto(ctx.channel, parseInt(n, 10)));
    // $random(a,b) intervallo · $random(n) da 1 a n · $random da solo 0-100
    s = s.replace(/\$random\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?\)/g, (_, a, b) =>
      String(b != null ? ri(parseInt(a, 10), parseInt(b, 10)) : ri(1, parseInt(a, 10))));
    // $decimale(a,b): numero con 2 decimali (per metriche tipo 1,73)
    s = s.replace(/\$decimale\(\s*(-?\d+(?:[.,]\d+)?)\s*,\s*(-?\d+(?:[.,]\d+)?)\s*\)/g, (_, a, b) => {
      let lo = parseFloat(String(a).replace(',', '.')), hi = parseFloat(String(b).replace(',', '.'));
      if (lo > hi) [lo, hi] = [hi, lo];
      return (lo + Math.random() * (hi - lo)).toFixed(2).replace('.', ',');
    });
    // $misura(a,b,unità): numero casuale con un'unità a scelta → "23 cm"
    s = s.replace(/\$misura\(\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*([^)]*)\)/g, (_, a, b, u) =>
      `${ri(parseInt(a, 10), parseInt(b, 10))} ${String(u).trim()}`);
    // $pick(a|b|c) / $scegli(a|b|c): scelta a caso
    s = s.replace(/\$(?:pick|scegli)\(([^)]*)\)/g, (_, lista) =>
      scegli(String(lista).split('|').map((x) => x.trim()).filter(Boolean)));

    // $arg1..$argN (prima delle variabili semplici, così non collidono con $args)
    s = s.replace(/\$arg(\d+)/g, (_, n) => {
      const i = parseInt(n, 10) - 1;
      return (ctx.args && ctx.args[i] != null) ? String(ctx.args[i]) : '';
    });

    // variabili DINAMICHE (novelty): un valore fresco ad OGNI occorrenza, così
    // due $dado nella stessa frase danno numeri diversi → combinazioni infinite.
    const dinamiche = {
      random: () => String(ri(0, 100)),
      numero: () => String(ri(0, 100)),
      percentuale: () => ri(0, 100) + '%',
      percento: () => ri(0, 100) + '%',
      dado: () => String(ri(1, 6)),
      moneta: () => scegli(P.moneta),
      sino: () => scegli(P.sino),
      altezza: () => formati.numero(1.40 + Math.random() * 0.70, pref, { decimali: 2 }) + ' m',
      peso: () => ri(40, 130) + ' kg',
      lunghezza: () => ri(1, 30) + ' cm',
      grandezza: () => ri(1, 50) + ' cm',
      eta: () => ri(1, 99) + P.anni,
      temperatura: () => ri(-10, 45) + '°C',
      velocita: () => ri(1, 320) + ' km/h',
      distanza: () => ri(1, 1000) + ' km',
      soldi: () => formati.euro(ri(0, 100000), pref),
      euro: () => formati.euro(ri(0, 100000), pref),
      livello: () => String(ri(1, 100)),
      colore: () => scegli(P.colori),
      emoji: () => scegli(['😂', '🔥', '💀', '😎', '🤡', '👑', '💜', '🚀', '🎉', '🥶', '🤯', '😳', '🫡', '🧠', '⚡', '🍕', '🐐']),
      animale: () => scegli(P.animali),
    };

    // Anche queste si pagano solo se citate: una lettura in piu' per ogni
    // messaggio di chat non si giustifica per una variabile che quasi nessuno usa.
    const chiScrive = loginBuono(ctx.autore);
    const puntiAutore = /\$punti/.test(s) && chiScrive ? String(points.get(ctx.channel, chiScrive)) : '';
    let posizioneAutore = '';
    if (/\$posizione/.test(s) && chiScrive) {
      const p = points.posizione(ctx.channel, chiScrive);
      posizioneAutore = p ? String(p) : '';   // 0 = non in classifica: meglio vuoto che "0°"
    }
    const topTesto = /\$top|\$classifica/.test(s) ? this._classificaTesto(ctx.channel, 3) : '';

    const ev = ctx._vars || {};
    const vars = {
      user: ctx.user || '',
      // destinatario del comando: il nome scritto dopo (@ opzionale, ripulito),
      // altrimenti chi scrive. È il "tag streamer" a cui si legano $giocotarget/$titolotarget.
      touser: String((ctx.args && ctx.args[0]) || ctx.user || '').replace(/^@/, ''),
      // $target = alias di $touser (chi arriva da altri bot lo conosce così)
      target: String((ctx.args && ctx.args[0]) || ctx.user || '').replace(/^@/, ''),
      args: ctx.argsRaw || '',
      canale: ctx.channel || '',
      uptime: stream?.started_at ? this._formattaUptime(stream.started_at) : '',
      prossima: prossimaText,
      gioco: stream?.game_name || '',
      titolo: stream?.title || '',
      // spettatori collegati adesso (vuoto se offline)
      spettatori: stream?.viewer_count != null ? String(stream.viewer_count) : '',
      // da quanto segue l'utente (o il destinatario) — vuoto se non segue / manca lo scope
      followage: followText,
      // ore guardate dell'utente (o del destinatario) — vuoto se 0 / manca lo scope
      ore: oreText,
      oreguardate: oreText,
      watchtime: oreText,
      serie: serieText,
      dirette: diretteText,
      recordserie: recordText,
      tempoguardato: oreText,
      // un utente a caso tra chi ha scritto di recente (per i giochi)
      chattercaso: chatterCaso,
      randomchatter: chatterCaso,
      // una citazione a caso tra quelle salvate (!cita)
      cita: citazione,
      // ECONOMIA DEL CANALE: saldo di chi scrive, nome della moneta, posizione
      // in classifica e i primi in cima. Senza queste un Modulo puo' muovere i
      // punti ma non puo' raccontarlo.
      punti: puntiAutore,
      monete: nomeMoneta(ctx.channel),
      posizione: posizioneAutore,
      top: topTesto,
      classifica: topTesto,
      // data/ora locali
      data: dataOggi,
      ora: oraOra,
      giorno: giornoOggi,
      // SHOUTOUT: gioco/titolo dell'ULTIMA diretta del destinatario ($touser)
      giocotarget: bersaglioInfo?.game_name || '',
      titolotarget: bersaglioInfo?.title || '',
      // variabili evento
      raider: ev.raider || '',
      // tracking webcam: gesto della mano ed emozione dominante del volto
      gesto: ev.gesto || '',
      emozione: ev.emozione || '',
      viewers: ev.viewers != null && ev.viewers !== '' ? String(ev.viewers) : '',
      mesi: ev.mesi != null && ev.mesi !== '' ? String(ev.mesi) : '',
      bits: ev.bits != null && ev.bits !== '' ? String(ev.bits) : '',
      kicks: ev.kicks != null && ev.kicks !== '' ? String(ev.kicks) : '',
      premio: ev.premio || '',
      // quanto e' costato questo modulo, e quanto e' rimasto dopo il pagamento
      costo: ev.costo || '',
      saldo: ev.saldo || '',
      // l'ultima azione "punti": quante monete ha mosso e su chi
      mossa: ev.mossa || '',
      bersaglio: ev.bersaglio || '',
      // chi arriva in chat: da quanti giorni mancava, e quante accoglienze ha avuto
      assenza: ev.assenza || '',
      volte: ev.volte || '',
    };

    // variabili semplici $nome: prima le dinamiche (valore fresco), poi quelle di
    // contesto. Sconosciute → stringa vuota. Il primo carattere è una lettera:
    // così importi tipo "$5" restano intatti.
    s = s.replace(/\$([a-zA-Z]\w*)/g, (m, name) => {
      const k = name.toLowerCase();
      if (typeof dinamiche[k] === 'function') return String(dinamiche[k]());
      return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : '';
    });

    return s.slice(0, MAX_TESTO);
  }

  // Ore guardate in forma leggibile: "3h 20m" oppure "45m".
  _formattaOre(sec) {
    const min = Math.max(0, Math.floor((Number(sec) || 0) / 60));
    const h = Math.floor(min / 60);
    return h > 0 ? `${h}h ${min % 60}m` : `${min}m`;
  }

  _formattaUptime(startedAt) {
    const start = new Date(startedAt).getTime();
    if (!Number.isFinite(start)) return '';
    const min = Math.max(0, Math.floor((Date.now() - start) / 60_000));
    const h = Math.floor(min / 60);
    return h > 0 ? `${h}h ${min % 60}m` : `${min}m`;
  }

  // Durata "umana" da una data ISO a ORA (per $followage): "2 anni e 3 mesi",
  // "5 mesi", "12 giorni", "3 ore". Approssimazione mesi=30gg/anno=365gg: per un
  // "da quanto mi segui" in chat va più che bene.
  _formattaDurata(fromISO) {
    const start = new Date(fromISO).getTime();
    if (!Number.isFinite(start)) return '';
    const sec = Math.max(0, Math.floor((Date.now() - start) / 1000));
    const giorniTot = Math.floor(sec / 86400);
    const anni = Math.floor(giorniTot / 365);
    const mesi = Math.floor((giorniTot % 365) / 30);
    const giorni = giorniTot % 30;
    const plur = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;
    const parti = [];
    if (anni) parti.push(plur(anni, 'anno', 'anni'));
    if (mesi) parti.push(plur(mesi, 'mese', 'mesi'));
    if (giorni && !anni) parti.push(plur(giorni, 'giorno', 'giorni'));
    if (parti.length) return parti.join(' e ');
    const ore = Math.floor(sec / 3600);
    if (ore > 0) return plur(ore, 'ora', 'ore');
    return 'meno di un\'ora';
  }

  // ============================================================ CONTESTI
  //
  // `autore` e' chi ha fatto scattare il modulo, per login: e' la persona su cui
  // si muovono le monete di «Chi ha scritto», che paga il cooldown a testa e di
  // cui $punti dice il saldo. Chi scrive in chat; la persona dell'evento (chi
  // segue, si abbona, riscatta, fa raid, dona Bit), nessuno se e' anonima; lo
  // streamer quando e' lui ad agire (voce, gesto della webcam, API, prova).
  // Nessuno per il tempo (timer), per l'inizio e la fine della diretta, e per
  // Telegram, dove un nome non e' un account del canale: li' le azioni su
  // «Chi ha scritto» saltano, e lo streamer non prende il posto di nessuno.
  // Il login, non il nome visualizzato: un nome in un altro alfabeto non e' un
  // login, e le monete finirebbero nel vuoto.

  _ctxDaMessaggio(msg, channel, livello, args, argsRaw) {
    const nome = msg.display || msg.user || '';
    return {
      channel,
      // Da dove arriva. Serve alla condizione «su quali piattaforme»: un
      // messaggio senza piattaforma e' Twitch, perche' Twitch c'era prima di
      // tutte e i moduli vecchi non hanno questo campo.
      piattaforma: msg.piattaforma || 'twitch',
      user: nome,                   // nome visualizzato (per $user/$touser)
      userLogin: msg.user || '',    // login (per moderazione/timeout)
      // Chi paga «Costa» e mostra «Serve almeno»: chi ha scritto, per login.
      // Solo questo contesto lo ha (vedi _condizioniOk).
      pagante: msg.user || '',
      autore: msg.user || '',
      userId: msg.userId || (msg.tags && msg.tags['user-id']) || '', // id numerico (per $followage)
      display: nome,
      args,
      argsRaw,
      evento: null,
      _livello: livello,
      // Chi ha scritto e' dello staff: solo a lui si dice il rimedio che tocca
      // al canale (src/features/risposte.js, «il rimedio a chi lo puo' fare»).
      // Eventi, timer e Telegram non hanno uno staff davanti: restano senza.
      staff: eStaff(msg),
      // i gruppi di chi ha scritto (per «Per chi»): mod, VIP e abbonati possono
      // valere insieme, il livello del ruolo no
      _gruppi: [...arriviRegola.gruppiDi(msg)],
      _vars: {},
    };
  }

  // CHI ARRIVA IN CHAT (arrivi.js): il contesto di chi ha scritto, con
  // l'evento «arrivo» e da quanto mancava. Non paga niente: non ha chiesto niente.
  ctxArrivo(msg, vars = {}) {
    const ctx = this._ctxDaMessaggio(msg, norm(msg.channel), livelloUtente(msg), [], '');
    ctx.evento = 'arrivo';
    ctx.pagante = '';
    ctx._vars = { ...ctx._vars, ...vars };
    return ctx;
  }

  // Una persona scelta per nome, entrata senza scrivere (solo Twitch): non c'e'
  // un messaggio, c'e' lei. Nessun ruolo noto: vale come chiunque.
  ctxPersona(channel, persona, vars = {}) {
    const ch = norm(channel);
    const nome = persona?.nome || persona?.login || '';
    return {
      channel: ch, piattaforma: persona?.p || 'twitch',
      user: nome, userLogin: persona?.login || '', pagante: '', autore: persona?.login || '',
      userId: persona?.id || '', display: nome, args: [], argsRaw: '', evento: 'arrivo',
      _livello: TIER_SCALA.tutti, staff: false, _gruppi: ['tutti'], _vars: { ...vars },
    };
  }

  _ctxDaEvento(ev, channel, evento) {
    const d = ev.data || {};
    const raider = d.from_broadcaster_user_name || '';
    const user = comeSiChiama(d, raider || '');
    const autore = evento === 'gesto' ? channel
      : (d.is_anonymous ? '' : norm(d.user_login || d.from_broadcaster_user_login || ''));
    return {
      channel,
      // la piattaforma dell'evento: un timeout va a chi modera LI', e l'id di
      // chi ha seguito su Kick su Twitch e' un'altra persona (_timeout)
      piattaforma: ev.piattaforma || 'twitch',
      userId: String(d.user_id || ''),
      user,
      autore,
      userLogin: norm(d.user_login || d.user_name || ''),
      display: user,
      args: [],
      argsRaw: '',
      evento,
      _livello: TIER_SCALA.mod,     // contesto di sistema: le condizioni di ruolo passano
      _vars: {
        raider,
        raiderLogin: norm(d.from_broadcaster_user_login || ''),
        viewers: d.viewers,
        mesi: d.cumulative_months ?? d.duration_months,
        bits: d.bits,
        kicks: d.kicks,
        premio: d.reward?.title || '',
        // tracking webcam: gesto della mano ($gesto) ed emozione del volto ($emozione)
        gesto: d.gesto || '',
        emozione: d.emozione || '',
        user,
      },
    };
  }

  _ctxTimer(channel) {
    const nome = streamers.get(channel)?.display || channel;
    return {
      channel, user: nome, userLogin: channel, autore: '', display: nome,
      args: [], argsRaw: '', evento: null,
      _livello: TIER_SCALA.mod, _vars: {},
    };
  }

  _ctxApi(channel) {
    const nome = streamers.get(channel)?.display || channel;
    return {
      channel, user: nome, userLogin: channel, autore: channel, display: nome,
      args: [], argsRaw: '', evento: 'api',
      _livello: TIER_SCALA.mod, staff: true, _vars: {},
    };
  }

  // Contesto di un innesco 'voce': l'autore è lo streamer (contesto di sistema),
  // gli args sono le parole della frase sentita (così $arg1, $args funzionano).
  _ctxVoce(channel, frase, parole) {
    const nome = streamers.get(channel)?.display || channel;
    const args = Array.isArray(parole) ? parole : String(frase || '').split(' ').filter(Boolean);
    return {
      channel, user: nome, userLogin: channel, autore: channel, display: nome,
      args, argsRaw: String(frase || ''), evento: 'voce',
      _livello: TIER_SCALA.mod, staff: true, _vars: {},
    };
  }

  _ctxProva(channel) {
    const nome = streamers.get(channel)?.display || channel;
    return {
      channel, user: nome, userLogin: channel, autore: channel, display: nome,
      args: ['esempio', 'prova'], argsRaw: 'esempio prova', evento: null,
      _livello: TIER_SCALA.mod, staff: true,
      _vars: { raider: 'RaiderDiProva', viewers: 42, mesi: 3, bits: 100, kicks: 500, premio: 'Premio di prova', user: nome },
    };
  }

  // ============================================================ SERVIZI

  // say di default via manager (quando non arriva un say esplicito).
  _say(channel, text) {
    try { this.manager?.say?.(channel, text); }
    catch (e) { log.debug('say:', e?.message || e); }
  }

  // Stato live del canale con cache 30s (anche il "null = offline" è cachato,
  // così soloLive/soloOffline non martellano Helix).
  async _stream(channel) {
    const ch = norm(channel);
    const c = this._streamCache.get(ch);
    const ora = Date.now();
    if (c && ora - c.ts < CACHE_STREAM_MS) return c.stream;
    let stream = null;
    if (piattaformaDi(ch) === 'kick') stream = this._direttaKick(ch);
    else { try { stream = await this.helix?.getStream(ch); } catch { stream = null; } }
    this._streamCache.set(ch, { stream, ts: ora });
    return stream;
  }

  // LA DIRETTA DI UN CANALE NATO SU KICK, con la forma di quella di Twitch
  // (title, game_name, viewer_count, started_at): la vista che il bot tiene
  // col giro e con gli eventi di Kick (bot.js, kickVisto e inDirettaSu).
  // Chiederla a Twitch voleva dire «mai in diretta»: i timer «solo in diretta»
  // non partivano, e $titolo, $gioco, $uptime e $spettatori restavano vuoti.
  _direttaKick(ch) {
    const m = this.manager;
    if (!m?.inDirettaSu?.(ch, 'kick')) return null;
    const v = m.kickVisto?.(ch) || {};
    return {
      title: String(v.titolo || ''),
      game_name: String(v.categoria || ''),
      viewer_count: v.spettatori == null || !Number.isFinite(Number(v.spettatori)) ? null : Number(v.spettatori),
      started_at: v.inizio ? new Date(v.inizio).toISOString() : '',
    };
  }

  _payloadWebhook(ctx) {
    return {
      channel: ctx.channel,
      user: ctx.user,
      display: ctx.display,
      args: ctx.args || [],
      argsRaw: ctx.argsRaw || '',
      evento: ctx.evento || null,
      variabili: ctx._vars || {},
    };
  }

  // ============================================================ WEBHOOK (guardia SSRF)

  // POST verso un URL esterno con DIFESA anti-SSRF: mai verso l'interno della
  // rete. Accetta solo http/https, rifiuta IP privati/loopback/link-local sia
  // se scritti direttamente sia dopo la risoluzione DNS del nome. Niente
  // redirect (eviterebbero la guardia), timeout 5s, risposta letta max ~10KB.
  //
  // ANTI-REBINDING: NON risolviamo il nome "prima" e poi ci colleghiamo (quella
  // finestra permette il DNS-rebinding: pubblico al controllo, privato alla
  // connessione). Usiamo un `lookup` personalizzato che valida e restituisce a
  // net.connect SOLO indirizzi pubblici: l'IP validato è ESATTAMENTE quello a
  // cui ci si lega, quindi non c'è alcuna finestra sfruttabile.
  async fetchWebhook(url, payload) {
    let u;
    try { u = new URL(String(url)); } catch { throw new Error('URL webhook non valido'); }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('protocollo webhook non ammesso');
    // IP-letterale: controllalo subito (nessuna risoluzione DNS in gioco).
    if (net.isIP(u.hostname) && this._ipPrivato(u.hostname)) throw new Error('webhook verso IP privato: bloccato');

    const corpo = Buffer.from(JSON.stringify(payload || {}), 'utf8');
    const mod = u.protocol === 'https:' ? https : http;
    const opzioni = {
      method: 'POST',
      hostname: u.hostname,
      port: u.port || (u.protocol === 'https:' ? 443 : 80),
      path: (u.pathname || '/') + (u.search || ''),
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': corpo.length,
        'User-Agent': 'SocialBot-Webhook/1.0',
        'Accept': 'application/json',
      },
      // guardia al momento della connessione: chiude la finestra di rebinding.
      lookup: (h, o, cb) => this._lookupSicuro(h, o, cb),
      timeout: WEBHOOK_TIMEOUT_MS,
    };

    return await new Promise((resolve, reject) => {
      let fatto = false;
      const finisci = (v) => { if (!fatto) { fatto = true; resolve(v); } };
      const fallisci = (e) => { if (!fatto) { fatto = true; reject(e); } };
      const req = mod.request(opzioni, (res) => {
        // Redirect NEGATO: potrebbe puntare all'interno aggirando la guardia.
        if (res.statusCode >= 300 && res.statusCode < 400) { res.destroy(); return fallisci(new Error('redirect webhook non consentito')); }
        const chunks = [];
        let size = 0;
        res.on('data', (c) => {
          if (size >= WEBHOOK_MAX_BYTES) return;      // già pieno: ignora il resto
          chunks.push(c); size += c.length;
          if (size >= WEBHOOK_MAX_BYTES) res.destroy(); // troppo grande: tronca e chiudi
        });
        const concludi = () => {
          const testo = Buffer.concat(chunks).slice(0, WEBHOOK_MAX_BYTES).toString('utf8');
          try { finisci(JSON.parse(testo)); } catch { finisci(null); }
        };
        res.on('end', concludi);
        res.on('close', concludi);          // scatta anche dopo destroy() per troncatura
        res.on('error', () => finisci(null));
      });
      req.on('timeout', () => req.destroy(new Error('timeout webhook')));
      req.on('error', (e) => fallisci(e));
      req.write(corpo);
      req.end();
    });
  }

  // `lookup` in stile dns.lookup usato da net.connect per il webhook: risolve il
  // nome e SCARTA ogni indirizzo privato/loopback/riservato, passando avanti solo
  // IP pubblici. Essendo lo stesso lookup che la connessione userà davvero, non
  // esiste finestra di DNS-rebinding tra "controllo" e "connessione".
  _lookupSicuro(hostname, options, callback) {
    const cb = typeof options === 'function' ? options : callback;
    const opts = (options && typeof options === 'object') ? options : {};
    dns.lookup(hostname, { ...opts, all: true }, (err, indirizzi) => {
      if (err) return cb(err);
      const buoni = (indirizzi || []).filter((a) => a && !this._ipPrivato(a.address));
      if (!buoni.length) return cb(new Error('host webhook risolve a IP privato: bloccato'));
      if (opts.all) return cb(null, buoni);
      return cb(null, buoni[0].address, buoni[0].family);
    });
  }

  // true se l'IP appartiene a un range privato/loopback/link-local/riservato.
  _ipPrivato(ip) {
    const v = String(ip || '');
    const tipo = net.isIP(v);
    if (tipo === 4) {
      const p = v.split('.').map(Number);
      if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
      const [a, b] = p;
      if (a === 0) return true;                          // 0.0.0.0/8
      if (a === 127) return true;                        // loopback 127/8
      if (a === 10) return true;                         // privato 10/8
      if (a === 172 && b >= 16 && b <= 31) return true;  // privato 172.16/12
      if (a === 192 && b === 168) return true;           // privato 192.168/16
      if (a === 169 && b === 254) return true;           // link-local 169.254/16
      if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
      if (a >= 224) return true;                         // multicast/riservati
      return false;
    }
    if (tipo === 6) {
      const s = v.toLowerCase();
      if (s === '::1' || s === '::') return true;        // loopback / unspecified
      if (s.startsWith('fe80')) return true;             // link-local
      if (s.startsWith('fc') || s.startsWith('fd')) return true; // fc00::/7 (ULA)
      const m = s.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/); // IPv4-mapped
      if (m) return this._ipPrivato(m[1]);
      return false;
    }
    return true;   // non è un IP valido: per prudenza rifiuta
  }
}
