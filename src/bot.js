// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
//
// BotManager: il "direttore d'orchestra" di SocialBot.
// Per OGNI streamer approvato e acceso crea una "unità": una
// connessione chat autenticata CON L'ACCOUNT DELLO STREAMER (il bot
// parla come lui), un gestore messaggi e le sottoscrizioni agli
// eventi Twitch. Tiene tutto sincronizzato con la dashboard.
import { join } from 'node:path';
import { makeLog } from './logger.js';
import { config } from './config.js';
import { inOnda } from './in-onda.js';
import * as filigrana from './watermark.js';
import * as licenza from './licenza.js';
import { canaleHa } from './features/accesso.js';
import { tokens, streamers, memory, tgConf, tgScudo, arrivi as arriviDb, tgDest, amici, tgMsg, feedFonti, dcConf, dcDest, dcMsg, dcRuoli, avvisiConf, compleanni, pointAlerts, rapporti, postaStreamer } from './db.js';
import { ChatBot } from './twitch/chat.js';
import { EventHub } from './twitch/events.js';
import { Brain } from './ai/brain.js';
import * as persona from './ai/persona.js';
import * as games from './features/games.js';
import { accorda } from './ai/genere.js';
import * as registro from './features/comandi-registro.js';
import * as personalizzati from './features/personalizzati.js';
import * as giveaway from './features/giveaway.js';
import * as partite from './features/partite.js';
import * as watchtime from './features/watchtime.js';
import * as comandibase from './features/comandibase.js';
import * as presenze from './features/presenze.js';
import * as scriventi from './features/scriventi.js';
import * as esordienti from './features/esordienti.js';
import { tolto } from './features/tolto.js';
import * as arrivi from './features/arrivi.js';
import * as rapporto from './features/rapporto.js';
import * as posta from './features/posta.js';
import * as recapito from './features/recapito.js';
import * as notifiche from './features/notifiche.js';
import * as trackinggiochi from './features/trackinggiochi.js';
import * as comandichat from './features/comandichat.js';
import * as sondaggi from './features/sondaggi.js';
import * as songrequest from './features/songrequest.js';
import * as vip from './features/vip.js';
import * as premio from './features/premio.js';
import * as ruoli from './features/ruoli.js';
import * as telegram from './features/telegram.js';
import * as cartaLive from './features/cartalive.js';
import * as discord from './features/discord.js';
import * as dcApi from './features/discord-api.js';
import * as contatori from './features/contatori.js';
import * as antispam from './features/antispam.js';
import * as tiktok from './features/tiktok.js';
import * as youtube from './features/youtube.js';
import * as instagram from './features/instagram.js';
import * as igAccesso from './features/instagram-accesso.js';
import { credenzialiInstagram } from './features/instagram-credenziali.js';
import * as storiaIg from './features/storia-ig.js';
import * as feed from './features/feed.js';
import * as compleanniFeat from './features/compleanni.js';
import * as trenoFeat from './features/treno.js';
import * as bit from './features/bit.js';
import * as gamesbridge from './features/gamesbridge.js';
import * as quotes from './features/quotes.js';
import * as battute from './features/battute.js';
import * as spontanea from './features/spontanea.js';
import { normPausa } from './ai/momento-serio.js';
import { AREE, areaDi, permessiDi } from './ai/autonomia.js';
import { righeFraDue } from './ai/convenienza.js';
import { MemoriaVoce, pulita, riposato, daRiposato } from './features/memoria-voce.js';
import { Momenti } from './features/momenti.js';
import * as motoreBattute from './features/battute-motore.js';
import * as model from './ai/model.js';
import * as brainpy from './ai/brainpy.js';
import { createMessageHandler, attesaUmana, rispostaComandoSemplice } from './features/handler.js';
import * as agente from './features/agente.js';
import * as perConto from './features/per-conto.js';
import { voceKick } from './kick/voce.js';
import { ChatYoutube } from './youtube/chat.js';
import { voceYoutube } from './youtube/voce.js';
import { collegati as youtubeCollegati } from './youtube/api.js';
import * as avvisi from './features/avvisi.js';
import { fraseDelCanale } from './features/avvisi-smart.js';
import { rilievo } from './features/rilievo.js';
import { dirette, guide, vips, linkPage, recapiti } from './db.js';
import { dopoErrore, chiaveDiretta, erroreTelegram, AGGIORNA_OGNI_MS, TIENI_MS } from './features/recapiti.js';
import * as cancello from './features/tg-cancello.js';
import * as scudoTg from './features/tg-scudo-gesti.js';
import { ClipEngine } from './features/clips.js';
import { PenitenzeEngine } from './features/penitenze.js';
import { AlertsEngine } from './features/alerts.js';
import { MuroEmote } from './features/muro.js';
import { AntiBot, caricaListaBotDaDisco, aggiornaListaBot, caricaRegistroDaDisco, spegniScudo, taciFollow, contaTaciuto, registroDi, ePersona } from './features/antibot.js';
import * as rapportoAttacco from './features/rapporto-attacco.js';
import { censisci } from './features/punteggio.js';
import { carica as caricaRete } from './features/rete.js';
import { carica as caricaIncidenti, aperto as incidenteAperto, uno as unIncidente, segnaAvvisato, segnaRapporto } from './features/incidenti.js';
import { scheduleReflection } from './ai/reflection.js';
import { StreamWatcher } from './stream/watcher.js';
import { GRAZIA_MS, dopoGiro, dopoSegnale } from './stream/stato-diretta.js';
import { LiveListener } from './stream/listener.js';
import { risorse } from './risorse.js';
import { avviaBackupAuto, stopBackupAuto } from './backup.js';
import * as dcGiro from './features/discord-giro.js';
import * as dcEventi from './features/discord-eventi.js';
import * as settimanaFeat from './features/settimana.js';
import * as prossime from './features/prossime.js';
import * as dcCollega from './features/discord-collega.js';
import * as pub from './features/pubblicita.js';
import * as voce from './features/voce.js';
import { linguaChat } from './features/lingua-canale.js';
import * as modalitaFeat from './features/modalita-chat.js';
import * as premiTempo from './features/premi-tempo.js';
import * as bossFeat from './features/boss.js';
import { aChi } from './features/risposte.js';
import { modalitaDi, alLavoro } from './features/quando-lavora.js';
import { statoVivo, registroColpi, effects as effettiDb, segnoInstagram, pewSerie, pewBit, pewZaino, presenti, walkon as walkonDb, bolle } from './db.js';
import { creaServizioColpi } from './features/colpi-servizio.js';
import { creaServizioWalkon } from './features/walkon.js';
import * as walkonFile from './features/walkon-file.js';
import * as economia from './features/economia.js';
import { nomeMoneta, monetaDi, accordaMoneta } from './features/moneta.js';
import { urlPaginaColpo, pagaInChat, chiedeBit, rispostaBit, chiedeZaino, rispostaZaino, nomeBuono, voceDi as voceColpo, quandoScade, titoloPremioMisto, lancioInChat, rispostaChat, prezzoChat, chiedeKicks, valutaDi, personaKick, annuncioDovuto, testoAnnuncio, chiedeLink, testoLink } from './features/colpi.js';
import { eFrasePresente, contaSerie, rispostaPresenza, testoPorta, regaloTocca, scegliRegalo, testoRegalo } from './features/presente.js';
import * as presenzaPorta from './features/presenza-porta.js';
import { preferenzeDi } from './features/preferenze.js';
import { creaChatColpi, rigaDi as rigaChatColpi, BATTITO_MS as BATTITO_CHAT_COLPI } from './features/colpi-chat.js';
import { coloreDi as coloreChatDi } from './features/badges.js';
import { nativeInMessaggio as emoteNelMessaggio, canaleInCache as emoteInCache } from './features/emotes.js';
import { rimborsa as rimborsaStripe } from './features/donazioni-stripe.js';
import { rimborsa as rimborsaSatispay } from './features/donazioni-satispay.js';
import { piattaformaDi, nomeSu } from './identita.js';

// Dove il bot parla DI SUA INIZIATIVA (timer, messaggi spontanei, penitenze,
// annunci): bot.js, puoParlare. YouTube no: la quota per scrivere nella chat
// delle dirette e' una sola per tutto il servizio, e ogni messaggio la consuma.
const PARLA_DA_SOLO = Object.freeze({ twitch: true, kick: true, youtube: false });
import { tokenDi as tokenKick, collegati as kickCollegati, statoCanale as statoKick, moderatoreKick, quandoToglie as quandoToglieKick, puoModerare as puoModerareKick, allineaIscrizioni as allineaKick, premiKick, eIdKick } from './kick/api.js';
import * as riscattiKick from './kick/riscatti.js';
import * as bjFeat from './features/blackjack.js';
import * as seguitiFeat from './features/seguiti.js';
import * as followerFeat from './features/follower.js';
import * as negozio from './features/negozio.js';
import * as arenaFeat from './features/arena.js';
import * as giroRegole from './features/giro-regole.js';
import * as giroGiochi from './features/giro-giochi.js';
import { mappaCanale as emoteDelCanale, soloCanale as emoteSoloDelCanale } from './features/emotes.js';

const log = makeLog('bot');
const BOSS_DOPO_RAID_MS = 20_000;
// Le piattaforme con una diretta fuori da Twitch, che il bot segue da sé (Kick:
// eventi e giro). YouTube entra qui quando la sua diretta ha una fonte vera.
export const PIATTAFORME_ALTRE = ['kick'];
const YT_STESSA_MS = 6 * 3_600_000;
export const GIRO_KICK_MS = 2 * 60_000;

// Una risposta al canarino al minuto per canale: chi conosce la frase non deve
// poterla usare per far scrivere il bot a raffica.
const _canarinoTs = new Map();
export function canarinoLibero(login, ora = Date.now()) {
  const prima = _canarinoTs.get(login) || 0;
  if (ora - prima < 60_000) return false;
  _canarinoTs.set(login, ora);
  return true;
}

// IL REGISTRO DEGLI EVENTI. Ogni evento di Twitch lascia una riga: il tipo, e
// accanto il suo contenuto in JSON. La leggono il rapporto di fine diretta e il
// cervello, e la rileggono rifacendo il JSON.
//
// UNA RIGA TAGLIATA A META' NON E' UN RECORD. Il taglio era a 300 caratteri, e
// un evento un po' lungo — un hype train ne occupa seicento, un abbonamento con
// un messaggio ci arriva vicino — veniva troncato in mezzo al JSON. Il tipo
// restava leggibile, il contenuto no: chi rileggeva otteneva un oggetto vuoto,
// e non c'era modo di accorgersene, perche' una riga tagliata sembra una riga.
//
// Quindi: o ci sta tutto, o si scrive il tipo e basta. Un contenuto che dichiara
// di non esserci e' piu' onesto di un mezzo contenuto che finge di esserci.
export const RIGA_EVENTO_MAX = 1000;
export function rigaEvento(tipo, dati) {
  const t = String(tipo || '').slice(0, 80);
  let corpo = '{}';
  try { corpo = JSON.stringify(dati || {}); } catch { corpo = '{}'; }
  const riga = `${t} ${corpo}`;
  return riga.length <= RIGA_EVENTO_MAX ? riga : `${t} {}`;
}

// L'avviso della diretta di casa fuori da Twitch (Kick, TikTok) nel registro dei
// messaggi Telegram (tgMsg), che e' per streamer: un login di Twitch non
// contiene «:», quindi questa chiave non si confonde mai con quella di uno
// streamer annunciato.
const chiaveCasa = (piattaforma, login) => piattaforma + ':' + String(login || '').toLowerCase();
export const chiaveTikTok = (login) => chiaveCasa('tiktok', login);

// chi ha chiesto «!pew bit» e quando: una risposta a testa ogni tanto (lo sceglie lo streamer)
const saldiBitChiesti = new Map();
// Quello che il bot dice in chat sui colpi degli spettatori, nella lingua del canale.
function testoColpi(canale, cosa, chi, r = {}) {
  const pagina = urlPaginaColpo(canale).replace(/^https:\/\//, '');
  const ac = (t) => accordaMoneta(t, monetaDi(canale).forma);
  const T = {
    codice: [`${chi} quel codice non vale o è già stato usato: i punti tornano a te. Il codice lo prendi mirando su ${pagina}`,
      `${chi} that code isn't valid or was already used: your points are back. You get the code by aiming on ${pagina}`,
      `${chi} ese código no vale o ya se usó: los puntos vuelven a ti. El código lo consigues apuntando en ${pagina}`],
    // su Kick il riscatto si rifiuta, ma che i punti tornino Kick non lo dice: non si promette
    'codice-kick': [`${chi} quel codice non vale o è già stato usato: il riscatto è rifiutato. Il codice lo prendi mirando su ${pagina}`,
      `${chi} that code isn't valid or was already used: the redemption is rejected. You get the code by aiming on ${pagina}`,
      `${chi} ese código no vale o ya se usó: el canje queda rechazado. El código lo consigues apuntando en ${pagina}`],
    'fermo-kick': [`${chi} adesso il colpo non può comparire (diretta o overlay fermi): il riscatto è rifiutato.`,
      `${chi} the hit can't show right now (stream or overlay stopped): the redemption is rejected.`,
      `${chi} ahora el golpe no puede aparecer (directo u overlay parados): el canje queda rechazado.`],
    fermo: [`${chi} adesso il colpo non può comparire (diretta o overlay fermi): i punti tornano a te.`,
      `${chi} the hit can't show right now (stream or overlay stopped): your points are back.`,
      `${chi} ahora el golpe no puede aparecer (directo u overlay parados): los puntos vuelven a ti.`],
    pochi: [`${chi} per «${r.nome}» mancano ${r.mancano} Bit: i tuoi restano contati, completa con lo stesso codice.`,
      `${chi} «${r.nome}» needs ${r.mancano} more Bits: yours are counted, finish with the same code.`,
      `${chi} a «${r.nome}» le faltan ${r.mancano} Bits: los tuyos quedan contados, completa con el mismo código.`],
    'monete-pagato': [`${chi} pagato con ${r.monete} ${r.moneta}: «${r.nome}» sta per comparire. Se non compare, ${ac('%[ti tornano|ti tornano|ti torna|ti torna]%')}.`,
      `${chi} paid with ${r.monete} ${r.moneta}: «${r.nome}» is about to show. If it doesn't, you get them back.`,
      `${chi} pagado con ${r.monete} ${r.moneta}: «${r.nome}» está a punto de aparecer. Si no aparece, te vuelven.`],
    'monete-pochi': [`${chi} per «${r.nome}» servono ${r.serve} ${r.moneta}, ne hai ${r.saldo}.`,
      `${chi} «${r.nome}» costs ${r.serve} ${r.moneta}, you have ${r.saldo}.`,
      `${chi} «${r.nome}» cuesta ${r.serve} ${r.moneta}, tienes ${r.saldo}.`],
    'monete-sconosciuto': [`${chi} quel codice non vale o non si paga in ${r.moneta}: prendilo mirando su ${pagina}`,
      `${chi} that code isn't valid or can't be paid in ${r.moneta}: get it by aiming on ${pagina}`,
      `${chi} ese código no vale o no se paga en ${r.moneta}: consíguelo apuntando en ${pagina}`],
    'monete-gia': [`${chi} quella mira è già pagata, o ha un pagamento aperto: ${ac('%[le tue|i tuoi|la tua|il tuo]%')} ${r.moneta} ${ac('%[restano|restano|resta|resta]%')} a te.`,
      `${chi} that aim is already paid, or has a payment open: your ${r.moneta} stay with you.`,
      `${chi} ese apunte ya está pagado, o tiene un pago abierto: tus ${r.moneta} se quedan contigo.`],
    'monete-fermo': [`${chi} adesso il colpo non può comparire (diretta o overlay fermi): ${ac('%[le tue|i tuoi|la tua|il tuo]%')} ${r.moneta} ${ac('%[restano|restano|resta|resta]%')} a te.`,
      `${chi} the hit can't show right now (stream or overlay stopped): your ${r.moneta} stay with you.`,
      `${chi} ahora el golpe no puede aparecer (directo u overlay parados): tus ${r.moneta} se quedan contigo.`],
    'monete-acconto': r.modo === 'punti'
      ? [`${chi} pagate ${r.monete} ${r.moneta} per «${r.nome}»: ora riscatta «${r.premio}» (${r.resto} punti) e scrivi il codice ${r.codice}.`,
        `${chi} paid ${r.monete} ${r.moneta} for «${r.nome}»: now redeem «${r.premio}» (${r.resto} points) and type the code ${r.codice}.`,
        `${chi} pagadas ${r.monete} ${r.moneta} por «${r.nome}»: ahora canjea «${r.premio}» (${r.resto} puntos) y escribe el código ${r.codice}.`]
      : r.modo === 'kicks'
      ? [`${chi} pagate ${r.monete} ${r.moneta} per «${r.nome}»: ora regala ${r.resto} Kicks col codice ${r.codice} nel messaggio.`,
        `${chi} paid ${r.monete} ${r.moneta} for «${r.nome}»: now gift ${r.resto} Kicks with the code ${r.codice} in the message.`,
        `${chi} pagadas ${r.monete} ${r.moneta} por «${r.nome}»: ahora regala ${r.resto} Kicks con el código ${r.codice} en el mensaje.`]
      : [`${chi} pagate ${r.monete} ${r.moneta} per «${r.nome}»: ora un Cheer di ${r.resto} Bit con il codice ${r.codice}.`,
        `${chi} paid ${r.monete} ${r.moneta} for «${r.nome}»: now a Cheer of ${r.resto} Bits with the code ${r.codice}.`,
        `${chi} pagadas ${r.monete} ${r.moneta} por «${r.nome}»: ahora un Cheer de ${r.resto} Bits con el código ${r.codice}.`],
    'zaino-dentro': [`${chi} «${r.nome}» è nel tuo zaino: lancialo quando vuoi da ${pagina}`,
      `${chi} «${r.nome}» is in your backpack: launch it whenever you want from ${pagina}`,
      `${chi} «${r.nome}» está en tu mochila: lánzalo cuando quieras desde ${pagina}`],
    'misto-bit-prima': [`${chi} i Bit per «${r.nome}» ci sono: mancano ${r.monete} ${r.moneta}, scrivi !${r.comando || 'pew'} ${r.codice} bit.`,
      `${chi} the Bits for «${r.nome}» are in: ${r.monete} ${r.moneta} to go, type !${r.comando || 'pew'} ${r.codice} bit.`,
      `${chi} los Bits para «${r.nome}» están: faltan ${r.monete} ${r.moneta}, escribe !${r.comando || 'pew'} ${r.codice} bit.`],
    'misto-punti-prima': [`${chi} per «${r.nome}» prima paga ${r.monete} ${r.moneta}: scrivi !${r.comando || 'pew'} ${r.codice} punti. I punti ti tornano.`,
      `${chi} for «${r.nome}» pay ${r.monete} ${r.moneta} first: type !${r.comando || 'pew'} ${r.codice} punti. Your points are back.`,
      `${chi} para «${r.nome}» primero paga ${r.monete} ${r.moneta}: escribe !${r.comando || 'pew'} ${r.codice} punti. Los puntos te vuelven.`],
    'pochi-kicks': [`${chi} per «${r.nome}» mancano ${r.mancano} Kicks: i tuoi restano contati, completa con lo stesso codice.`,
      `${chi} «${r.nome}» needs ${r.mancano} more Kicks: yours are counted, finish with the same code.`,
      `${chi} a «${r.nome}» le faltan ${r.mancano} Kicks: los tuyos quedan contados, completa con el mismo código.`],
    'misto-kicks-prima': [`${chi} i Kicks per «${r.nome}» ci sono: mancano ${r.monete} ${r.moneta}, scrivi !${r.comando || 'pew'} ${r.codice} kicks.`,
      `${chi} the Kicks for «${r.nome}» are in: ${r.monete} ${r.moneta} to go, type !${r.comando || 'pew'} ${r.codice} kicks.`,
      `${chi} los Kicks para «${r.nome}» están: faltan ${r.monete} ${r.moneta}, escribe !${r.comando || 'pew'} ${r.codice} kicks.`],
    'coda-kicks': [`${chi} Kicks arrivati: «${r.nome}» compare appena l'overlay torna in onda.`,
      `${chi} Kicks received: «${r.nome}» shows as soon as the overlay is back on air.`,
      `${chi} Kicks recibidos: «${r.nome}» aparece en cuanto el overlay vuelva al aire.`],
    coda: [`${chi} Bit arrivati: «${r.nome}» compare appena l'overlay torna in onda.`,
      `${chi} Bits received: «${r.nome}» shows as soon as the overlay is back on air.`,
      `${chi} Bits recibidos: «${r.nome}» aparece en cuanto el overlay vuelva al aire.`],
  }[cosa];
  if (!T) return '';
  const l = linguaChat(canale);
  return T[l === 'en' ? 1 : l === 'es' ? 2 : 0];
}

export class BotManager {
  constructor({ auth, helix, effects, modules, bus }) {
    this.auth = auth;
    this.helix = helix;
    this.effects = effects;          // motore "Effetti & Suoni" condiviso con la dashboard
    // la porta della presenza chiede la diretta di adesso: la stessa chiave
    // della presenza di Pewpewify (arrivi.occasioneDiretta)
    presenzaPorta.usa({ occasione: (l) => arrivi.occasioneDiretta(l, this._inizioTwitch(l)) });
    // i colpi degli spettatori (docs/COLPI.md): la pagina li mira, il cheer, il
    // premio o il pagamento li sparano
    this.colpi = creaServizioColpi({ registro: registroColpi, effects: { fireConOpzioni: (...a) => this.effects?.fireConOpzioni?.(...a) },
      effettoDi: (l, c) => effettiDb.get(l, c), impostazioni: (l) => streamers.get(l)?.settings?.colpi, inOnda: (l) => this.inOnda(l),
      overlay: (l) => !!this.effects?.prontoColpi?.(l),
      // un colpo pagato che nessun overlay mostra torna indietro: gli euro dal conto dello streamer, i punti col riscatto annullato
      rimborsaEuro: (l, id) => (String(id).startsWith('satispay:') ? rimborsaSatispay(l, id) : rimborsaStripe(l, id)),
      // chi chiude il riscatto lo riconosce dall'id del premio: ULID su Kick, UUID su Twitch
      chiudiPremio: (l, premio, riscatto, stato) => (eIdKick(premio) ? premiKick(l) : this.helix)?.aggiornaRedemption?.(l, premio, riscatto, stato),
      // le monete del canale: si spendono con la ricevuta, e la ricevuta torna se il colpo non compare
      monete: { punta: economia.punta, rendi: economia.rendi, saldo: economia.saldo },
      // la porta della presenza: i Bit (o i Kicks) da spendere solo a chi e' presente
      presente: (l, persona) => presenzaPorta.lascia(l, valutaDi(persona) === 'kicks' ? { piattaforma: 'kick', id: String(persona).slice(2) } : { piattaforma: 'twitch', id: String(persona) }, 'bit'),
      // i Bit da spendere sulla pagina: i Bit che non pagano un colpo
      crediti: pewBit, fusoDi: (l) => preferenzeDi(l).fuso,
      // lo zaino: i colpi comprati per dopo
      zaino: pewZaino, log });
    // la chat della pagina dei colpi: i messaggi della chat di Twitch, girati a chi ha la pagina aperta
    this.colpiChat = creaChatColpi();
    // IL WALK-ON (docs/WALKON.md): parte al primo messaggio della diretta di chi
    // ce l'ha approvato, uno alla volta, nella carta `walkon` dell'overlay
    this.walkon = creaServizioWalkon({ store: walkonDb, impostazioni: (l) => streamers.get(l)?.settings?.walkon,
      effettoDi: (l, c) => effettiDb.get(l, c), payloadEffetto: (l, e) => this.effects?.payload(l, e),
      urlFile: (l, f) => `${config.baseUrl}/overlay/${l}/walkon/${f}?key=${this.effects?.overlayKey(l) || ''}`,
      emit: (l, p) => this.effects?.emit(l, p), inOnda: (l) => this.inOnda(l), overlay: (l) => !!this.effects?.hasClients(l),
      occasione: (l) => arrivi.occasioneDiretta(l, this._inizioTwitch(l)), linguaChat: (l) => linguaChat(l),
      display: (l) => streamers.get(l)?.display || l, log });
    setInterval(() => this.colpiChat.battito(), BATTITO_CHAT_COLPI).unref?.();
    this.modules = modules || null;  // motore "Moduli" (automazioni QUANDO→SE→ALLORA)
    this.bus = bus || null;          // event-bus dei plugin operatore (opzionale)
    this.running = false;
    this.units = new Map();          // login → { chat, connesso }
    this._chatKO = new Map();        // login → { da, avvisato } — chat non autenticata (token da rifare)
    this.listeners = new Map();      // login → LiveListener (ascolto live audio, opt-in)
    this.brain = null;
    this.clips = null;
    this.events = null;
    this.watcher = null;
    this._syncTimer = null;
    this._animaTimer = null;
    this._vipTimer = null;
    this._premiTimer = null;
    this._negozioTimer = null;
    this._moduliTimer = null;
    this._annunciTimer = null;       // poll degli annunci "gioco attivo" (regole in chat)
    this._stopReflection = null;
    this._capAvvisoDato = false;     // il tetto ascolti è già stato loggato una volta?
    this._liveState = new Map();     // login → bool: se lo streamer è in live adesso
    this._diretteDelGiro = new Map(); // login → la diretta del giro delle ore (presenze.direttaDelGiro)
    this._statoDiretta = new Map();  // login → { live, visto, assenze }: i segnali delle due fonti (stato-diretta.js)
    this._sveglieAttivita = new Map(); // login → timer: lo scadere dell'attesa di un'attività in pausa (rapporto.js)
    this._ytDetto = new Map(); // login → { titolo, ts }: l'ultimo video di YouTube visto, per riconoscere una diretta ripartita
    this._amiciSpenti = new Map(); // canale>amico → da quando non si vede piu' in onda (dopoGiro, _giroAmici)
    // La pubblicità, per canale: {prossima, letto, dettoPer, ultimaPausa,
    // secondi, finisceA, dettoDopo}. Sta in memoria e non su disco apposta: è
    // lo stato di una pausa che dura minuti, e un riavvio nel mezzo la fa
    // perdere — che è esattamente quello che deve succedere (vedi
    // docs/PUBBLICITA.md). Le sveglie sono i due istanti a cui si parla: il
    // preavviso e il «sono tornato», per canale.
    this._pub = new Map();
    this._pubSveglie = new Map();
    this._pubTimer = null;
    this._tiktokTimer = null;
    this._tiktokLive = new Map();    // login → { annunciata, spentaDa }: la diretta su TikTok (dopoGiro)
    this._tiktokUltima = new Map();  // login → ts ultima notifica TikTok (anti-doppioni)
    // Quello che dice da solo: quando l'ultima volta (il tetto), quando l'ultimo
    // promemoria dei link e l'ultima battuta (i loro riposi), e il registro che
    // il pannello mostra.
    // Quando il processo e' nato. Un riposo che non c'e' in memoria vale da qui,
    // non da zero: vedi spontanea.ultimoNoto — senza, ogni riavvio regalava una
    // riga immediata, e riavvii frequenti diventavano una raffica.
    this._nato = Date.now();
    this._ultimaSpontanea = new Map();   // login → ts dell'ultima volta che ha parlato da solo
    // Come sopra, ma non va avanti coi riposi: da qui si contano le righe degli altri.
    this._ultimaSua = new Map();
    this._memoriaVoce = new MemoriaVoce();
    this._ultimaPromo = new Map();       // login → ts dell'ultimo promemoria dei link
    this._ultimaBattuta = new Map();     // login → ts dell'ultima battuta di sua iniziativa
    this._spontanee = new Map();         // login → [{ ts, tipo, testo }]
    this._ultimoTipo = new Map();        // login → cosa ha detto da solo l'ultima volta (mai due uguali di fila)
    this._momenti = new Momenti();       // i momenti buoni per parlare, riconosciuti dalla chat
    this._momentiTimer = null;
  }

  async start() {
    if (this.running) return;
    this._scriviInOnda();

    this.clips = new ClipEngine({ helix: this.helix, say: (ch, t) => this.say(ch, t) });
    // Il muro delle emote: la chat, gli eventi e i premi che fanno volare emote.
    this.muro = new MuroEmote({ effects: this.effects, helix: this.helix });
    this.alerts = new AlertsEngine({ effects: this.effects, say: (ch, t) => this.say(ch, t), taci: (ch) => taciFollow(ch), muro: this.muro });
    // Anti-bot (stile Sery_Bot): raffiche di follow, nomi da bot, hate-raid.
    this.antibot = new AntiBot({
      helix: this.helix,
      kick: moderatoreKick,
      // lo scudo parla dove e' successo: un'ondata su Kick si dice nella chat di Kick
      say: (ch, t, p) => (!p || p === piattaformaDi(ch) ? this.say(ch, t) : this.vocePer({ channel: ch, piattaforma: p })(t)),
      chatSettings: (ch, o) => this.helix.chatSoloFollower(ch, !!o.followersOnly, 0),
      // Gli avvisi dello scudo allo streamer. Prima andavano a `alerts.manuale`,
      // che non e' mai esistito: lo scudo si alzava e nessuno lo sapeva.
      alert: (ch, a) => { this._avvisoScudo(ch, a).catch((e) => log.debug(`#${ch} avviso dello scudo:`, e?.message || e)); },
      attaccoFinito: (ch, id) => { this._rapportoAttacco(ch, id).catch((e) => log.debug(`#${ch} rapporto dell'attacco:`, e?.message || e)); },
      // lo scudo e' salito ad attacco: le scene buttano i follow ancora in fila
      followFermi: (ch) => this.effects?.emit?.(ch, { tipo: 'scudo', followFermi: true }),
    });
    // La lista dei follower (docs/FOLLOWER.md): una lettura della lista o una
    // pulizia rimaste a meta' prima di un riavvio ripartono da dove erano.
    followerFeat.configura({ helix: this.helix });
    followerFeat.riprendiTutto();
    // Le modalita' della chat a tempo (solo emote per due minuti): quello che
    // era acceso prima di un riavvio si riprende da dove era.
    this.modalita = new modalitaFeat.ModalitaChat({ helix: this.helix, say: (ch, t) => this.say(ch, t) });
    this.modalita.riprendi();
    if (this.modules) this.modules.modalita = this.modalita;
    games.impostaModalita(this.modalita);
    // I premi a punti canale che durano (docs/PREMI-A-TEMPO.md): il tempo parte
    // al riscatto, si vede sull'overlay e finisce da solo. Si parla nella chat
    // dove il premio e' stato riscattato; la fine e' un evento per i Moduli.
    this.premiTempo = new premiTempo.PremiATempo({
      say: (ch, t, dove) => this.vocePer({ channel: ch, piattaforma: dove })(t),
      emit: (ch, p) => this.effects?.emit?.(ch, p),
      modalita: this.modalita,
      vip: (ch, login, ms, doppio) => vip.vipPerPremio(this.helix, ch, login, ms, doppio),
      // un VIP breve finisce quando deve, non alla ronda dopo; per quelli lunghi
      // basta la ronda dei cinque minuti (e un setTimeout oltre 24 giorni scatta subito)
      vipScade: (ms) => { if (ms > 6 * 3_600_000) return; const t = setTimeout(() => vip.controllaScadenze(this.helix).catch(() => {}), ms + 2000); t.unref?.(); },
      quandoFinisce: (ch, r) => this._dispatchEvent({
        channel: ch, piattaforma: r.dove || 'twitch', type: 'premio.tempo.fine',
        data: { reward: { id: r.rewardId, title: r.titolo }, user_name: (r.chi || []).at(-1) || '', user_login: r.login || '', piattaforma: r.dove || 'twitch' },
      }),
    });
    this.modalita.quandoCambia = (ch) => this.premiTempo.manda(ch);
    this.premiTempo.riprendi();
    // Le mani di blackjack rimaste aperte da prima di un riavvio: nessuno le puo'
    // piu' giocare, e la puntata torna a chi l'aveva messa. E glielo si dice,
    // appena il suo canale torna in chat: senza, la mano spariva e la puntata
    // ricompariva senza una parola, e sembrava un gioco che non paga.
    this._bjRese = new Map();
    try {
      for (const r of bjFeat.rimborsaDopoRiavvio()) {
        log.info(`#${r.channel} blackjack: ${r.posta} rese a ${r.chi}, la mano era rimasta aperta`);
        if (!this._bjRese.has(r.channel)) this._bjRese.set(r.channel, []);
        this._bjRese.get(r.channel).push(r);
      }
    } catch (e) { log.error('blackjack rimborsi:', e?.message || e); }
    // Gli acquisti del negozio rimasti a meta' da prima di un riavvio: le monete
    // erano gia' uscite e l'effetto nessuno sa se e' partito. Tornano a chi le
    // aveva spese, e lo storico dice perche'.
    this._negozioRese = new Map();
    try {
      for (const r of negozio.rimborsaSospesi()) {
        log.info(`#${r.channel} negozio: ${r.prezzo} rese a ${r.user}, l'acquisto di «${r.nome}» era rimasto a metà`);
        if (!this._negozioRese.has(r.channel)) this._negozioRese.set(r.channel, []);
        this._negozioRese.get(r.channel).push(r);
      }
    } catch (e) { log.error('negozio rimborsi:', e?.message || e); }
    // Il boss: la barra della vita sull'overlay, e la festa in solo emote.
    bossFeat.impostaSpinta((ch, p) => this.effects?.emit?.(ch, p));
    bossFeat.impostaModalita(this.modalita);
    // L'arena delle emote: gli eventi all'overlay, le emote del canale per
    // riconoscerle nei messaggi, e gli ingressi pagati di un'arena che il
    // riavvio ha interrotto, resi e detti quando il canale torna in chat.
    arenaFeat.impostaSpinta((ch, p) => this.effects?.emit?.(ch, p));
    arenaFeat.impostaEmote({ tutte: (ch) => emoteDelCanale(this.helix, ch), proprie: (ch) => emoteSoloDelCanale(this.helix, ch) });
    this._arenaRese = new Map();
    try {
      for (const r of arenaFeat.rimborsaDopoRiavvio()) {
        log.info(`#${r.channel} arena: ingresso reso a ${r.chi.join(', ')}, la partita era rimasta aperta`);
        this._arenaRese.set(r.channel, r);
      }
    } catch (e) { log.error('arena rimborsi:', e?.message || e); }
    this.penitenze = new PenitenzeEngine({
      // la penitenza parla dove e' stata riscattata (dove: la sua piattaforma);
      // quelle salvate prima non lo sanno, e parlano nella chat del canale
      say: (ch, t, dove) => this.parlaDove(ch, t, dove),
      effects: this.effects,
      // penitenza scelta dall'IA: chiede al cervello una penitenza breve e
      // giocosa. Se il cervello non è disponibile ritorna null → rete di sicurezza.
      ia: async (ch) => {
        const s = streamers.get(ch);
        const r = await brainpy.rispondi({
          via: 'bot', compito: true,   // un lavoretto: nessuna chat, nessuna persona
          canale: ch, canaleId: ch, login: ch, nome: 'sistema', timeoutMs: 4000,
          tono: s?.settings?.tono || 'scherzoso',
          testo: 'Inventa UNA penitenza breve, giocosa e innocua per uno streamer che ha perso una sfida (max 8 parole). Rispondi SOLO con la penitenza, senza virgolette.',
        }).catch(() => null);
        return r;
      },
    });
    this.brain = new Brain({
      helix: this.helix,
      actions: { createClip: (channel, reason) => this.clips.createClip(channel, reason) },
    });
    this.events = new EventHub({
      auth: this.auth, helix: this.helix,
      onEvent: ev => this._onTwitchEvent(ev),
    });
    // il watcher ci dice live/offline di ogni streamer: da lì partono le
    // notifiche Telegram e la modalità "quando live".
    this.watcher = new StreamWatcher({
      helix: this.helix, brain: this.brain,
      onLive: (login, isLive, data) => this._setLive(login, isLive, data, 'giro'),
    });
    this.watcher.start();
    this._stopReflection = scheduleReflection({ brain: this.brain });
    // Il "cervello" che parla con parole sue vive in un PROCESSO SEPARATO
    // (container 'brain', Python): si avvia da solo col compose. Il bot lo
    // interroga via HTTP con timeout corto (vedi ai/brainpy.js), così i comandi
    // restano sempre istantanei anche mentre il cervello pensa.

    this.running = true;
    quandoToglieKick((canale, ev) => this.toltoDallaChat(String(canale || '').toLowerCase(), ev));
    // La chat di YouTube si legge chiedendola: il motore che la chiede sa anche
    // qual e' l'indirizzo della chat aperta adesso, e la voce glielo chiede.
    // Nasce prima del primo giro dei canali, che la accende o la spegne.
    this.chatYT = new ChatYoutube({
      suMessaggio: (m) => { this.messaggioEsterno(m).catch(() => {}); },
      suTolto: (l, ev) => this.toltoDallaChat(l, ev),
    });
    await this.syncChannels();
    this._syncTimer = setInterval(() => this.syncChannels().catch(() => {}), 60_000);
    // battito dell'anima: umore che "respira" + proattività dosata dall'autonomia
    this._animaTimer = setInterval(() => this._battitoAnima(), 3 * 60_000);
    // I momenti per parlare da solo si guardano ogni quindici secondi: una
    // domanda rimasta sola va colta in un minuto, non in tre.
    this._ricordaVoce();
    this._momentiTimer = setInterval(() => this._valutaMomenti(), 15_000);
    this._voceTimer = setInterval(() => this._salvaVoce(), 60_000);
    // VIP: rimozione automatica degli scaduti + premi periodici (settimanale/mensile)
    this._vipTimer = setInterval(() => vip.controllaScadenze(this.helix).catch(() => {}), 5 * 60_000);
    this._premiTimer = setInterval(() => this._controllaPremi(), 60 * 60_000);
    // Il negozio: lo storico si tiene un anno (privacy.html). Si pulisce
    // all'avvio e poi ogni sei ore: un processo che si riavvia spesso non deve
    // saltare la pulizia per sempre.
    const potaNegozio = () => { try { negozio.potaStorico(); } catch (e) { log.debug('negozio, pulizia dello storico:', e?.message || e); } };
    potaNegozio();
    this._negozioTimer = setInterval(potaNegozio, 6 * 60 * 60_000);
    // I moduli degli acquisti non confermati si tolgono appena scadono.
    this._moduliTimer = setInterval(() => { try { negozio.potaModuli(); } catch (e) { log.debug('negozio, pulizia dei moduli:', e?.message || e); } }, 60_000);
    // Anti-bot: lista di bot noti aggiornata da sola. Si riprende la copia su
    // disco subito (istantaneo), poi si scarica la fresca dopo 30s (per non
    // rallentare l'avvio) e la si rinfresca ogni 12 ore.
    caricaListaBotDaDisco().catch(() => {});
    caricaRegistroDaDisco().catch(() => {});
    caricaRete().catch(() => {});     // chi i canali hanno gia' riconosciuto insieme
    caricaIncidenti().catch(() => {});   // gli attacchi gia' successi: quelli aperti si chiudono
    setTimeout(() => aggiornaListaBot().catch(() => {}), 30_000);
    this._listaBotTimer = setInterval(() => aggiornaListaBot().catch(() => {}), 12 * 60 * 60_000);
    // Ore guardate: ogni 5 minuti, per ogni canale LIVE, accredito il tempo a chi
    // è in chat (lista chatters di Twitch → anche i lurker; su Kick chi ha
    // scritto). 300s a tick = 1:1 col tempo reale. Se manca lo scope
    // moderator:read:chatters, getChatters dà [] e su Twitch non si conteggia
    // nulla. Il passo e' quello di scriventi.PASSO_MS: un messaggio vale due giri.
    this._watchtimeTimer = setInterval(() => this._tickWatchtime().catch(() => {}), scriventi.PASSO_MS);
    // il link della pagina Pew in chat, da solo (docs/COLPI.md, «Il link in chat da solo»)
    this._annunciPew = new Map();
    this._pewLinkTimer = setInterval(() => this._annunciaPew(), 60_000);
    // Backup automatico del database: tutto (comandi, temi, monete, moderatori,
    // pagine link, token) vive in un solo SQLite. Copie coerenti e periodiche in
    // dataDir/backup, non scaricabili dal web. Uno ~90s dopo l'avvio, poi a
    // intervalli (default 8h). Si spegne con stopBackupAuto() nello stop().
    avviaBackupAuto();
    // TikTok: rilevamento live best-effort (l'affidabile è il webhook)
    this._tiktokTimer = setInterval(() => this._controllaTikTok().catch(() => {}), 3 * 60_000);
    // il giro di Kick: la seconda fonte della diretta, e gli spettatori
    this._kickTimer = setInterval(() => this._giroKick().catch(() => {}), GIRO_KICK_MS);
    this._kickPrimo = setTimeout(() => this._giroKick().catch(() => {}), 15_000);
    // Dirette degli amici da annunciare su Telegram: non sono canali gestiti dal
    // bot, quindi nessun evento arriva da solo — vanno guardati.
    this._amiciTimer = setInterval(() => this._giroAmici().catch(() => {}), 2 * 60_000);
    // Gli avvisi su Discord che aspettano un altro tentativo, e quelli di una
    // diretta in corso da riscrivere coi dati di adesso (docs/DISCORD-AVVISI.md).
    this._recapitiTimer = setInterval(() => this._giroRecapiti().catch(() => {}), 30_000);
    // La storia di Instagram che manca ancora a chi e' in onda.
    this._storieTimer = setInterval(() => this._giroStorie(), 60_000);
    // Nuovi post: avvisa quando esce un nuovo video su YouTube (via RSS, ogni 10 min).
    this._ytId = new Map();
    this._postTimer = setInterval(() => this._controllaPost().catch(() => {}), 10 * 60_000);
    // Giochi del sito: poll delle regole da annunciare in chat quando parte una
    // partita (attivazione automatica anche per le partite create dal sito).
    this._annunciTimer = setInterval(() => this._pollAnnunciGiochi(), 15_000);
    // Compleanni: auguri automatici nel gruppo Telegram (controllo ogni ora;
    // un membro riceve gli auguri UNA volta l'anno, all'inizio del suo giorno).
    this._compleTimer = setInterval(() => this._controllaCompleanni().catch(() => {}), 60 * 60_000);
    setTimeout(() => this._controllaCompleanni().catch(() => {}), 30_000);
    // IL GIRO DI OGNI GIORNO DELL'ECONOMIA (docs/ECONOMIA.md): le assenze, le
    // stagioni, il registro. Si guarda ogni ora; il giorno lo tiene il database,
    // quindi un canale lo fa una volta sola, anche dopo un riavvio.
    this._economiaTimer = setInterval(() => this._giornoEconomia(), 60 * 60_000);
    setTimeout(() => this._giornoEconomia(), 90_000);
    // Il cancello del gruppo Telegram: chi e' entrato e non ha premuto il tasto.
    // Ogni mezzo minuto, perche' l'attesa piu' corta che si puo' scegliere e' un
    // minuto e un controllo ogni minuto la farebbe scadere fino al doppio tardi.
    // Con lui lo scudo all'ingresso: le richieste rimaste senza esito si
    // chiudono col loro esito (tg-scudo-gesti.js), e quelle finite da piu' di
    // una settimana si tolgono.
    this._cancelloTimer = setInterval(() => {
      cancello.giroScadenze((ch) => tgConf.get(ch)).catch(() => {});
      scudoTg.giroScadenze((ch) => tgConf.get(ch)).catch(() => {});
    }, 30_000);
    this._scudoPota = setInterval(() => {
      try { tgScudo.pota(Date.now() - 7 * 86_400_000); } catch { /* il prossimo giro */ }
      // i segni delle accoglienze (chi arriva in chat): dopo 90 giorni non
      // servono piu' a niente
      try { arriviDb.pota(Date.now() - 90 * 86_400_000); } catch { /* il prossimo giro */ }
      // dalla lista dei follower, chi non segue piu' da un mese
      try { followerFeat.pota(); } catch { /* il prossimo giro */ }
    }, 60 * 60_000);
    // Il giro dei giochi automatici (giro-giochi.js): un orologio solo per le
    // manche, il boss, l'arena, la catena, la conta e la corsa che partono da
    // soli, controllato ogni minuto.
    this._giroProx = new Map();       // login → ts del prossimo scatto
    this._giroTimer = setInterval(() => this._giro(), 60_000);
    // Allenamento continuo: distilla i discorsi dello streamer nel motore veloce
    // (ogni 12 min, solo se attivo e con materiale nuovo).
    this._distillaTimer = setInterval(() => this._distilla(), 12 * 60_000);
    // Proattività su Telegram (chat privata col proprietario): ogni tanto LEI scrive
    // per prima, di sua iniziativa. La PORTA la guardo spesso (~5 min), ma a decidere
    // se farsi viva è la SUA spinta (slancio), non questo intervallo: nessuna orologeria.
    this._tgProattivoUltimo = new Map();   // login → ts dell'ultimo messaggio proattivo
    this._tgProattivoTimer = setInterval(() => this._tgProattivo(), 5 * 60_000);
    // Percorso di crescita: a ogni AVVIO (il server è sempre acceso, ma se si
    // riavvia lei si "risveglia") si chiede cosa le manca per capire meglio, e ogni
    // 3 ore ci ritorna sopra. È il suo obiettivo che poi guida la curiosità.
    this._risveglioTO = setTimeout(() => this._percorso(), 60_000);   // ~1 min dopo l'avvio
    this._percorsoTimer = setInterval(() => this._percorso(), 3 * 60 * 60_000);
    // I ruoli su Discord: ogni quarto d'ora, sui canali che l'hanno acceso. Non
    // e' legato alla diretta apposta — monete, ore e serie si muovono anche dopo,
    // e chi si collega a mezzogiorno non deve aspettare la sera per avere il suo
    // ruolo. Un giro in cui non cambia niente non chiama nessuno, quindi costa
    // quanto una lettura.
    this._dcRuoliTimer = setInterval(() => this._giroDiscord(), 15 * 60_000);
    setTimeout(() => this._giroDiscord(), 90_000);
    // Gli appuntamenti cambiano poco e vanno guardati spesso abbastanza da non
    // restare sbagliati per un giorno intero: quattro volte al giorno bastano,
    // e la prima poco dopo l'avvio, perche' il cambio d'ora puo' essere gia'
    // passato mentre il bot era fermo.
    // Il Programma di Twitch va allo stesso passo e per la stessa ragione: e' la
    // stessa settimana scritta in un altro posto.
    // La lingua del canale su Twitch, per la lingua della chat di base
    // (lingua-canale.js): cambia di rado, quattro sguardi al giorno avanzano.
    this._eventiDcTimer = setInterval(() => { this._giroEventiDiscord(); this._giroProgramma(); this._giroInstagram(); this._giroLingue(); }, 6 * 60 * 60_000);
    setTimeout(() => { this._giroEventiDiscord(); this._giroProgramma(); this._giroInstagram(); this._giroLingue(); }, 150_000);
    // La pubblicità: il giro legge il programma di Twitch, e non a ogni
    // passaggio (vedi `pub.vaGuardato`). Il preavviso e il «sono tornato» non
    // li dice il giro: sono istanti, e li dicono due sveglie puntate lì.
    this._pubTimer = setInterval(() => this._giroPubblicita(), pub.GIRO_MS);
    // Un lancio programmato dalla regia prima del riavvio riparte da qui, con
    // la sua sveglia all'istante fissato: il giro lo troverebbe solo dopo aver
    // visto la diretta, e per allora l'istante puo' essere passato.
    for (const r of statoVivo.tutti('pubblicita-lancio')) if (streamers.get(r.channel)) this._statoPubblicita(r.channel);
    // Le attività rimaste aperte all'ultimo spegnimento: se la diretta c'e'
    // ancora il primo giro le riprende, se no allo scadere scrivono il rapporto.
    for (const ch of rapporto.ripristinaTutte()) {
      if (streamers.get(ch)) this._svegliaAttivita(ch);
      else rapporto.chiudi(ch);
    }
    log.info('SocialBot avviato');
  }

  async stop() {
    this.running = false;
    clearInterval(this._syncTimer);
    clearInterval(this._animaTimer);
    clearInterval(this._momentiTimer);
    clearInterval(this._voceTimer);
    this._salvaVoce();
    clearInterval(this._vipTimer);
    clearInterval(this._premiTimer);
    clearInterval(this._negozioTimer);
    clearInterval(this._moduliTimer);
    clearInterval(this._listaBotTimer);
    clearInterval(this._watchtimeTimer);
    clearInterval(this._pewLinkTimer);
    stopBackupAuto();
    clearInterval(this._tiktokTimer);
    clearInterval(this._kickTimer);
    clearTimeout(this._kickPrimo);
    clearInterval(this._amiciTimer);
    clearInterval(this._recapitiTimer);
    clearInterval(this._storieTimer);
    clearInterval(this._postTimer);
    clearInterval(this._annunciTimer);
    clearInterval(this._distillaTimer);
    clearInterval(this._giroTimer);
    clearInterval(this._compleTimer);
    clearInterval(this._economiaTimer);
    clearInterval(this._dcRuoliTimer);
    clearInterval(this._eventiDcTimer);
    clearInterval(this._pubTimer);
    this.modalita?.ferma();
    this.premiTempo?.spegni();
    for (const t of this._pubSveglie.values()) clearTimeout(t);
    this._pubSveglie.clear();
    clearInterval(this._cancelloTimer);
    clearInterval(this._scudoPota);
    clearInterval(this._tgProattivoTimer);
    clearInterval(this._percorsoTimer);
    clearTimeout(this._risveglioTO);
    this._stopReflection?.();
    this.watcher?.stop();
    try { this.chatYT?.spegniTutti(); } catch { /* niente */ }
    // spegni tutti gli ascolti live (audio): non devono restare orfani
    for (const [login, l] of this.listeners) this._spegniAscolto(login, l);
    await this.events?.stop?.();
    // salva i modelli IA locali (semantica auto-addestrata) prima di chiudere
    try { model.salvaTutto(); } catch { /* niente */ }
    // lo scudo si spegne senza perdere niente (antibot.js, spegniScudo): la
    // fila si ferma e quello che non era ancora arrivato a Twitch diventa
    // un'azione in sospeso, da riprendere dal pannello; poi registro, incidenti
    // e rete vanno su disco (i salvataggi aspettano qualche secondo per
    // raccogliere le righe: senza questo, gli ultimi si perderebbero a ogni
    // riavvio o aggiornamento).
    try { await spegniScudo(); } catch { /* niente */ }
    for (const [, u] of this.units) u.chat.disconnect();
    this.units.clear();
  }

  // manda un messaggio nel canale attraverso l'unità giusta
  // L'accordo di genere si applica QUI, all'uscita, oltre che quando si sceglie
  // la frase. E' una rete: una frase marcata che arrivasse fin qui senza essere
  // passata dallo scegli stamperebbe in chat il marcatore, e sarebbe un difetto
  // che si legge da fuori. Applicarlo due volte non fa danno: dopo la prima
  // passata di marcatori non ne restano.
  //
  // FUORI DA TWITCH NON C'E' UN'UNITA': su un canale nato su Kick si parla con
  // la voce di Kick, e solo se il bot e' al lavoro in quella chat (puoParlare).
  // Senza, timer, penitenze, contatori e tutto quello che il bot dice di sua
  // iniziativa restavano muti su Kick, senza dirlo a nessuno.
  say(channel, text, opzioni) {
    const t = accorda(text, streamers.get(channel)?.settings?.genere);
    const p = piattaformaDi(channel);
    if (p === 'twitch') this.units.get(channel)?.chat.say(channel, t, opzioni);
    else if (this.puoParlare(channel)) this.vocePer({ channel, piattaforma: p })(t, opzioni);
    else return;
    try { this._momenti.osserva(channel, { ts: Date.now(), user: channel, testo: t, dalBot: true }); } catch { /* niente */ }
  }

  // Parla nella chat della piattaforma dove e' successa una cosa (un riscatto,
  // una penitenza). Senza piattaforma, nella chat del canale.
  parlaDove(channel, text, piattaforma) {
    if (piattaforma) this.vocePer({ channel, piattaforma })(text);
    else this.say(channel, text);
  }

  // IL BOT PUO' PARLARE DI SUA INIZIATIVA in questo canale? Sulla piattaforma
  // del canale, se li' e' al lavoro: su Twitch c'e' la sua unita', su Kick il
  // collegamento e l'orario di lavoro (inChat). Su YouTube no, per scelta
  // (PARLA_DA_SOLO): la quota per scrivere in chat e' una sola per tutto il
  // servizio, e i messaggi detti da solo la finirebbero per tutti. Li' il bot
  // risponde a chi scrive, e basta.
  puoParlare(channel) {
    const l = String(channel || '').toLowerCase();
    const p = piattaformaDi(l);
    if (p === 'twitch') return this.units.has(l);
    return PARLA_DA_SOLO[p] === true && !!this.inChat(l);
  }

  // Una riga detta di sua iniziativa: esce come le altre, e in piu' finisce nel
  // registro che lo streamer legge nel pannello («Cosa ha detto da solo»). Senza
  // il registro, l'unico modo di giudicare la dose era stare in chat a guardare.
  _dettaDaSolo(channel, tipo, text, opzioni) {
    this.say(channel, text, opzioni);
    spontanea.registra(this._spontanee, channel, { ts: Date.now(), tipo, testo: text });
    if (areaDi(tipo)) this.brain?.autonomia.detto(channel, areaDi(tipo), streamers.get(channel)?.settings);
    log.info(`#${channel} da solo (${tipo}): ${String(text).slice(0, 120)}`);
  }

  // Come una persona: non nell'istante in cui decide, ma dopo il tempo di
  // scriverla (piu' lunga, piu' attesa; chat veloce, attesa piu' corta).
  _dettaDaSoloConCalma(channel, tipo, text, opzioni) {
    if (!text) return;
    const attesa = attesaUmana(String(text).length, this._momenti.ritmo(channel), Math.random());
    setTimeout(() => { if (this.puoParlare(channel)) this._dettaDaSolo(channel, tipo, text, opzioni); }, attesa);
  }

  spontanee(channel) { return spontanea.elenco(this._spontanee, channel); }
  // Le volte che ha pesato se rispondere a chi non lo chiamava, e com'e' finita.
  scelte(channel) { return this.brain?.scelte?.(channel) || []; }

  // LA VOCE NON RIPARTE DA ZERO (features/memoria-voce.js): i riposi, il
  // registro e i motivi si scrivono ogni minuto e allo spegnimento, e si
  // rileggono all'avvio prima che il bot possa parlare.
  _mettiVoce(login, v) {
    const ora = Date.now();
    const riposi = { spontanea: this._ultimaSpontanea, battuta: this._ultimaBattuta, promo: this._ultimaPromo };
    for (const [k, m] of Object.entries(riposi)) m.set(login, daRiposato(v.riposi[k] ?? 0, ora));
    this._ultimaSua.set(login, v.sua || ora);
    this._ultimoTipo.set(login, v.tipo);
    this._spontanee.set(login, v.dette);
    this.brain?.ricorda?.(login, v);
  }

  _ricordaVoce() {
    try { for (const [login, v] of Object.entries(this._memoriaVoce.leggi())) this._mettiVoce(login, v); }
    catch (e) { log.error('memoria della voce:', e?.message || e); }
  }

  _salvaVoce() {
    try {
      const ora = Date.now();
      for (const login of this.units.keys()) {
        const riposi = { spontanea: riposato(this._ultimaSpontanea.get(login), ora), battuta: riposato(this._ultimaBattuta.get(login), ora), promo: riposato(this._ultimaPromo.get(login), ora) };
        this._memoriaVoce.scrivi(login, pulita({ ...this.brain?.memoria?.(login), riposi, sua: this._ultimaSua.get(login), tipo: this._ultimoTipo.get(login), dette: this._spontanee.get(login) }));
      }
      this._memoriaVoce.scriviTurno();
    } catch (e) { log.error('memoria della voce:', e?.message || e); }
  }

  // Lo streamer la vuole via: registri vuoti, e i riposi ricominciano da adesso,
  // cosi' non parla solo perche' ha dimenticato.
  scordaVoce(login) {
    this._mettiVoce(login, { ...pulita({}), risposta: Date.now(), autonomia: this.brain?.autonomia?.memoria(login) });
    this._memoriaVoce.scorda(login);
  }

  // Battito dell'anima: l'umore "respira" (torna piano alla calma) e, se lo
  // streamer gli ha dato il permesso, ogni tanto il bot dice qualcosa di sua
  // iniziativa, solo se c'è gente che parla (ai/autonomia.js).
  // Passa a ritirare la posta di Lei: quello che ha messo fuori, non quello che
  // pensa. Ogni tanto, e senza chiedere niente — se la cassetta e' vuota, e' vuota.
  async _ritiraPostaDiLei() {
    if (Date.now() - (this._ultimoRitiro || 0) < 15 * 60_000) return;
    this._ultimoRitiro = Date.now();
    const posta = await brainpy.posta().catch(() => []);
    if (!posta.length) return;
    const canali = [...this.units.keys()];
    const presi = [];
    for (const p of posta) {
      const messe = battute.accogliDaLei(canali, p.testo);
      presi.push(p.id);
      log.info(`una battuta sua e' entrata nel serbatoio di ${messe} canali`);
    }
    await brainpy.postaRitirata(presi).catch(() => {});
  }

  _battitoAnima() {
    try {
      persona.respira();
      this._ritiraPostaDiLei().catch((e) => log.debug('posta di lei:', e?.message || e));
      // Il bot che parla da solo non sta piu' qui: sta nei momenti (_valutaMomenti),
      // che guardano la chat ogni quindici secondi invece di tirare una moneta ogni tre minuti.
    } catch (e) { log.error('battito anima:', e?.message || e); }
  }

  // QUANDO PARLA DA SOLO. Ogni quindici secondi, per ogni canale acceso: i momenti
  // li riconosce la chat (momenti.js), se coglierne uno e quale lo decide la dose
  // e i riposi (spontanea.js), e qui si dice — con un motivo, e con calma.
  _valutaMomenti() {
    try {
      const ora = Date.now();
      for (const login of this.units.keys()) {
        const s = streamers.get(login);
        if (!s) continue;
        this.brain?.autonomia.scade(login, ora);
        const live = this._liveState.get(login) === true;
        // I riposi sono orologi, non code: quando parlare era vietato o
        // impossibile vanno avanti con l'ora, se no il silenzio diventa credito e
        // il credito si spende tutto insieme appena la chat riprende.
        const riposi = [this._ultimaSpontanea, this._ultimaBattuta, this._ultimaPromo];
        const { ha, prova } = this._dosi(login, s.settings);
        const dose = Math.max(...Object.values(ha), ...Object.values(prova));
        if (this.brain?.autonomia.zitto(login, ora) || spontanea.vietato({ dose, live, soloLive: s.settings?.proattivoSoloLive === true })) {
          spontanea.riposaOra(riposi, login, ora);
          continue;
        }
        const momenti = this._momenti.vedi(login, { ora, live, saQualcosa: (t) => !!this.brain?.saQualcosa?.(login, t), pausaMin: normPausa(s.settings?.momentoSerio) });
        if (!momenti.length) { spontanea.riposaOra(riposi, login, ora); continue; }
        // una battuta e' pronta solo se il serbatoio ne ha una, e' passato il suo
        // riposo, e non si sta ancora misurando se la precedente ha fatto ridere
        const battutaPronta = !battute.stoAscoltando(login)
          && ora - spontanea.ultimoNoto(this._ultimaBattuta, login, this._nato) > 20 * 60_000;
        const comune = {
          ora, live, soloLive: s.settings?.proattivoSoloLive === true, momenti,
          ultimaPromo: spontanea.ultimoNoto(this._ultimaPromo, login, this._nato),
          ultimoTipo: this._ultimoTipo.get(login) || '',
          battutaPronta,
        };
        const spont = spontanea.ultimoNoto(this._ultimaSpontanea, login, this._nato), sua = spontanea.ultimoNoto(this._ultimaSua, login, this._nato);
        // Quello che non ha ancora il permesso di dire lo conta e basta: servira'
        // a chiederlo (ai/autonomia.js).
        const finta = this.brain?.autonomia.ultimaFinta(login) || 0;
        const direbbe = spontanea.scegliMomento({ ...comune, dosi: prova, ultimaSpontanea: Math.max(spont, finta), righe: memory.righeDopo(login, Math.max(sua, finta)) });
        if (direbbe.tipo) this.brain.autonomia.vede(login, areaDi(direbbe.tipo), ora);
        const scelta = spontanea.scegliMomento({ ...comune, dosi: ha, ultimaSpontanea: spont, righe: memory.righeDopo(login, sua) });
        if (!scelta.tipo) continue;
        // Il riposo si segna QUI, quando si decide, non quando la riga esce: una
        // cosa chiesta al cervello arriva dopo, e nel frattempo un altro giro non
        // deve poterne decidere una seconda.
        this._ultimaSpontanea.set(login, ora);
        this._ultimaSua.set(login, ora);
        if (spontanea.GIRO.includes(scelta.tipo)) this._ultimoTipo.set(login, scelta.tipo);
        this._momenti.segna(login, scelta.momento.tipo, ora);
        this._eseguiMomento(login, s, scelta, ora);
      }
    } catch (e) { log.error('momenti:', e?.message || e); }
  }

  // Le dosi di quello che ha il permesso di dire, e di quello che sta ancora
  // osservando: la stessa cosa sta in una delle due, mai in tutte e due.
  _dosi(login, settings) {
    const permessi = permessiDi(settings), ha = {}, prova = {};
    for (const tipo of ['domanda', 'hype', 'rilancio', 'iniziativa', 'battuta', 'promo']) {
      const area = areaDi(tipo), dose = this.brain?.autonomia.dose(login, area, settings) || 0;
      ha[tipo] = permessi[area] === 'si' ? dose : 0;
      prova[tipo] = permessi[area] === 'osserva' ? dose : 0;
    }
    return { ha, prova };
  }

  // I permessi visti dal pannello, con la prossima richiesta se ce n'e' una.
  autonomia(login) {
    const s = streamers.get(login)?.settings || {}, a = this.brain?.autonomia;
    if (!a) return null;
    const permessi = permessiDi(s);
    return { aree: AREE.map((area) => ({ area, stato: permessi[area], righe: righeFraDue(a.dose(login, area, s)), viste: a.viste(login, area) })), richiesta: a.daChiedere(login, s) };
  }

  // IL PROMEMORIA DEI LINK rimanda alla SUA pagina sul sito (siteUrl/u/<canale>):
  // una destinazione sempre giusta e sotto il suo controllo, non i link pescati
  // dalla conoscenza, che potevano essere social mai impostati da lui. Senza
  // sito configurato non propone niente, e nemmeno se la pagina non c'e' o
  // l'ha spenta (la stessa regola della pagina, /u/:user): se no manderebbe la
  // chat su un 404. Le parole le sceglie la voce del canale.
  _promemoriaLink(login) {
    const canale = String(login || '').toLowerCase().trim();
    const base = config.hubUrl || config.siteUrl;
    if (!canale || !base || !linkPage.get(canale)?.attiva) return '';
    return voce.di(canale, 'promemoria-link', { link: `${base}/u/${canale}` });
  }

  _eseguiMomento(login, s, { tipo, momento }, ora) {
    const spunto = momento.spunto || '';
    if (tipo === 'domanda') {
      // Rispondere a chi e' rimasto senza risposta: come a una menzione, ma
      // agganciata alla sua domanda (Twitch la mostra sotto), cosi' si capisce a chi.
      const q = momento.dati;
      Promise.resolve().then(() => this.brain.chatReply({ channel: login, user: q.user, display: q.display, text: q.testo, streamer: s, botLogin: login }))
        .then((t) => this._dettaDaSoloConCalma(login, 'domanda', t, q.id ? { rispondiA: q.id } : undefined))
        .catch((e) => log.debug(`#${login} domanda sola:`, e?.message || e));
      return;
    }
    if (tipo === 'hype' || tipo === 'rilancio' || tipo === 'iniziativa') {
      // L'aggancio viene da chi la chat ce l'ha in mano: e' l'ultima riga detta
      // ALLA STANZA, non l'ultima riga qualunque. Il cervello dice la sua su
      // quella, invece di pescarsela da solo.
      // lavoro di fondo del cervello: col server sotto sforzo si salta (docs/RISORSE.md)
      const rendi = risorse.prova('cervello', login);
      if (!rendi) return;
      Promise.resolve().then(() => this.brain.iniziativa(login, { spunto, aggancio: momento.aggancio }))
        .then((t) => this._dettaDaSoloConCalma(login, tipo, t))
        .catch((e) => log.debug(`#${login} ${tipo}:`, e?.message || e))
        .finally(rendi);
      return;
    }
    if (tipo === 'battuta') {
      // La scelta di QUALE la fa il serbatoio, che pesa il riposo e la presa sul
      // pubblico — cosi' quella che non fa ridere nessuno smette di uscire da sola.
      const b = battute.prossimaDa(login);
      if (!b) { this._ultimoTipo.set(login, 'iniziativa'); return this._eseguiMomento(login, s, { tipo: 'iniziativa', momento }, ora); }
      this._ultimaBattuta.set(login, ora);
      battute.detta(login, b.n);
      this._dettaDaSoloConCalma(login, 'battuta', b.testo);
      return;
    }
    if (tipo === 'promo') {
      const promo = this._promemoriaLink(login);
      if (!promo) { this._ultimoTipo.set(login, 'iniziativa'); return this._eseguiMomento(login, s, { tipo: 'iniziativa', momento }, ora); }
      this._ultimaPromo.set(login, ora);
      this._dettaDaSoloConCalma(login, 'promo', promo);
    }
  }

  // Premi periodici: DUE GARE, ognuna col suo interruttore e il suo giro. Le
  // monete e i Bit sono due meriti diversi — chi c'e' sempre e chi mette mano al
  // portafoglio — e premiarne uno solo obbligava lo streamer a dire quale delle
  // due cose non gli interessa. Controllato ogni ora.
  //
  // La differenza fra le due sorgenti non e' il nome: le monete le sappiamo
  // sempre, la classifica dei Bit puo' non arrivare. E li' «non lo so» non e'
  // «non ha cheerato nessuno»: se si trattassero uguali, un permesso mancante o
  // un minuto storto di Twitch brucerebbero il premio del mese senza che nessuno
  // se ne accorga. Quindi finche' non si sa, il periodo resta da premiare.
  async _controllaPremi() {
    try {
      for (const login of this.units.keys()) {
        const s = streamers.get(login);
        if (!s?.settings) continue;
        const p = premio.di(s.settings);
        const dillo = (t) => this.say(login, t);
        let tocca = false;
        for (const gara of premio.GARE) if (premio.tocca(s.settings, gara)) { tocca = true; break; }
        if (!tocca) continue;
        // staff e padrone di casa non vincono: prima si sa chi sono
        await ruoli.riallinea(this.helix, login, { forza: true });
        let dopo = streamers.get(login)?.settings || s.settings;
        for (const gara of premio.GARE) {
          if (!premio.tocca(dopo, gara)) continue;
          const blocco = premio.di(dopo)[gara];
          let re = dopo.reBit || null;
          if (gara === 'bit') {
            const righe = await bit.classifica(this.helix, login, { periodo: blocco.periodo === 'mese' ? 'month' : 'week' });
            if (!righe) continue;
            const vinti = await vip.premiaTopBit(this.helix, login, righe, blocco, dillo);
            if (vinti[0]) re = { login: vinti[0].login, nome: vinti[0].nome || vinti[0].display, bit: vinti[0].bit || 0,
              titolo: vinti[0].titolo || '', da: Date.now(), salutato: '' };
          } else {
            await vip.premiaTopMonete(this.helix, login, blocco, dillo);
          }
          dopo = { ...dopo, premioVipUltimo: premio.segnaGiro(dopo, gara), ...(gara === 'bit' ? { reBit: re } : {}) };
          streamers.setSettings(login, dopo);
        }
      }
    } catch (e) { log.error('premi VIP:', e?.message || e); }
  }

  // UNA DIRETTA E' FINITA: il conto dei premi scende di uno, e chi e' arrivato
  // a zero diventa scaduto. A toglierlo davvero da Twitch ci pensa la ronda
  // delle scadenze, che quella strada la conosce gia' e sa riprovare.
  _scalaVipDiretta(login) {
    try {
      const n = vips.scalaDiretta(login);
      if (n) log.info(`premio VIP #${login}: ${n} ${n === 1 ? 'premio finito' : 'premi finiti'} con questa diretta`);
    } catch (e) { log.error(`#${login} conto dei VIP:`, e?.message || e); }
  }

  // IL GIRO DELLE ORE, ogni cinque minuti, per ogni canale in onda: accredita
  // 5 minuti a chi c'e', e sulla stessa lista girano le monete di presenza e le
  // presenze alla diretta. Chi c'e' lo dice ogni piattaforma a modo suo: su
  // Twitch l'elenco di chi e' in chat (getChatters, anche chi sta zitto), su
  // Kick chi ha scritto (features/scriventi.js: Kick un elenco non lo da').
  // La serata e' del CANALE: una lista sola, unita per nome, cosi' chi sta su
  // Twitch e su Kick con lo stesso nome conta una volta, non due (docs/
  // PIATTAFORME.md, «Ore guardate, presenze e monete su Kick»). Un canale fuori
  // onda non conta. Best-effort: ogni canale in try/catch, cosi' uno che
  // fallisce non blocca gli altri.
  async _tickWatchtime() {
    const passoSec = 300;
    const ora = Date.now();
    // in onda su Kick, e ancora nostro (come nel giro di Kick)
    const suKick = statoVivo.tutti('diretta:kick').filter((r) => r.dato?.live === true && streamers.get(r.channel)).map((r) => r.channel);
    for (const login of new Set([...this.units.keys(), ...suKick])) {
      try {
        const stream = this.units.has(login) ? await this.helix.getStream(login) : null;
        const chatters = stream ? await this.helix.getChatters(login) : [];
        if (chatters.length) {
          // Quello che si sa solo dall'elenco di Twitch. Chi c'e' viene censito
          // per capire in quanti canali nostri sta nello stesso momento: e' il
          // segnale che una persona non puo' produrre, e non costa nemmeno una
          // chiamata in piu' (la lista ce l'abbiamo gia' in mano).
          try { censisci(login, chatters); } catch (e) { log.debug(`#${login} censimento:`, e?.message || e); }
          this.antibot?.giroPresenze?.(login, chatters)
            .catch((e) => log.debug(`#${login} giro presenze:`, e?.message || e));
          // E la presenza, che finora si deduceva dal parlare. Dedurla dal
          // parlare ha un buco che non si chiude con un caso particolare: i
          // messaggi che il bot manda non gli tornano indietro su IRC (serve a
          // non fare loop), e il bot parla con l'account dello STREAMER. Quindi
          // l'unico account che non poteva risultare in chat era proprio il suo,
          // e !duello rispondeva che non c'era mentre stava parlando. Chi c'e' e
          // sta zitto aveva lo stesso problema. Questa lista la da' Twitch: dice
          // chi e' nella stanza, non chi ha parlato di recente.
          try { for (const u of chatters) games.segnaPresenza(login, u); }
          catch (e) { log.debug(`#${login} presenze:`, e?.message || e); }
          // e gli spettatori di questo giro, per il rapporto di fine diretta
          // (quelli di Kick ci vanno dal giro di Kick, _vistaKick)
          try { rapporto.osservaGiro(login, { spettatori: stream.viewer_count, categoria: stream.game_name }); }
          catch (e) { log.debug(`#${login} rapporto:`, e?.message || e); }
          // Chi e' entrato senza scrivere, fra le persone scelte per nome con
          // «anche se non scrive» (features/arrivi.js). Stessa lista.
          arrivi.suGiro(login, chatters, { engine: this.modules, say: (t) => this.say(login, t), twitchInizio: Date.parse(stream.started_at) || this._inizioTwitch(login) }, { helix: this.helix })
            .catch((e) => log.debug(`#${login} arrivi in silenzio:`, e?.message || e));
        }
        // la serie della presenza del canale (presente.js): questa diretta va
        // nell'elenco anche se nessuno si presenta, con la stessa chiave che usa
        // la presenza. Sempre: la presenza e' del canale, non dei Pew
        try { pewSerie.segnaDiretta(login, arrivi.occasioneDiretta(login, this._inizioTwitch(login)), ora); }
        catch (e) { log.debug(`#${login} dirette della presenza:`, e?.message || e); }
        const daKick = this.inDirettaSu(login, 'kick') ? scriventi.giro(login, 'kick', { ora }) : [];
        const presenti = scriventi.unisci(chatters, daKick);
        if (!presenti.length) continue;
        // LA DIRETTA DEL GIRO, con la regola delle presenze (presenze.js,
        // direttaDelGiro): entro mezz'ora e' la stessa, anche se cambia la
        // piattaforma (Twitch finisce, Kick continua). Cosi' il tetto delle
        // monete e la presenza alla diretta parlano della stessa diretta.
        // In modalità attività la diretta e' l'attività del rapporto: una
        // ripartenza dentro l'attesa non fa una presenza in piu'.
        const attivita = rapporto.cfg(login).quando === 'attivita' ? rapporto.idAttivita(login) : '';
        const candidata = attivita || stream?.id || ('kick:' + (statoVivo.leggi(login, 'diretta:kick')?.da || ''));
        const diretta = presenze.direttaDelGiro(this._diretteDelGiro.get(login), { streamId: candidata, ora, decisa: !!attivita });
        this._diretteDelGiro.set(login, diretta);
        watchtime.accredita(login, presenti, passoSec);
        // Stesso giro, stessa lista: le monete di presenza non costano
        // nemmeno una chiamata in piu'.
        try { games.giroMonete(login, presenti, { live: true, diretta: diretta.corrente }); }
        catch (e) { log.debug(`#${login} monete:`, e?.message || e); }
        // Diretta dopo diretta: chi c'e' per due giri e' presente a questa
        // diretta e la sua serie cresce. Stessa lista, e ai traguardi una riga.
        try {
          const esito = presenze.giroDiretta(login, { streamId: diretta.corrente, chatters: presenti, ora, decisa: !!attivita });
          for (const t of presenze.annunciDi(login, esito)) this._direAllaSerata(login, t, { suTwitch: !!stream });
        } catch (e) { log.debug(`#${login} serie di presenze:`, e?.message || e); }
      } catch (e) { log.debug(`#${login} ore:`, e?.message || e); }
    }
  }

  // DIRE ALLA SERATA: nella chat di ogni piattaforma in onda dove il bot e' al
  // lavoro. Le righe del giro (i traguardi delle presenze) parlano di chi c'e',
  // e chi c'e' sta li': su Twitch se la diretta e' su Twitch, su Kick se e' su
  // Kick, su tutte e due se e' su tutte e due.
  _direAllaSerata(login, t, { suTwitch = false } = {}) {
    if (suTwitch) this.say(login, t);
    for (const p of PIATTAFORME_ALTRE) {
      if (PARLA_DA_SOLO[p] && this.inDirettaSu(login, p) && this.inChat(login, p)) this.vocePer({ channel: login, piattaforma: p })(t);
    }
  }

  // IL GIRO DEI GIOCHI AUTOMATICI (docs/GIOCHI.md). Ogni minuto, per ogni
  // canale col giro acceso: se e' il momento, sceglie un gioco fra quelli che
  // possono partire e lo fa partire. Solo a chat viva quanto chiede il canale,
  // e se richiesto solo in diretta. Se non parte niente (c'e' gia' un gioco
  // aperto, o nessuno puo') riprova al minuto dopo.
  _giro() {
    try {
      for (const login of this.units.keys()) {
        const s = streamers.get(login);
        const g = giroRegole.giroDi(s?.settings);
        if (!g.attivo || s?.settings?.giochi === false) { this._giroProx.delete(login); continue; }
        const live = this._liveState.get(login) === true;
        if (g.soloLive && !live) continue;
        if ((memory.messageRate?.(login, 60_000) || 0) < g.chatMin) continue;   // i messaggi dell'ultimo minuto, come dice il pannello
        const prox = this._giroProx.get(login);
        if (prox === undefined) { this._giroProx.set(login, giroRegole.prossimo(g, Date.now(), Math.random())); continue; }
        if (Date.now() < prox) continue;
        if (this._momenti.serio(login, { pausaMin: normPausa(s.settings?.momentoSerio) })) continue;   // un gioco puo' aspettare
        const dire = (gioco) => {
          let prima = true;
          return (t) => { if (prima) { prima = false; this._dettaDaSolo(login, gioco, t); } else this.say(login, t); };
        };
        if (giroGiochi.scatta(login, { live, dire })) this._giroProx.set(login, giroRegole.prossimo(g, Date.now(), Math.random()));
      }
    } catch (e) { log.error('giro dei giochi:', e?.message || e); }
  }

  // Un raid abbastanza grande porta un boss: chi arriva ha subito qualcosa da
  // fare insieme a chi c'era. Si aspetta un poco, che i raider entrino in chat.
  _bossDelRaid(login, data) {
    try {
      if (streamers.get(login)?.settings?.giochi === false || !registro.vivo(login, 'colpisci')) return;
      if (!bossFeat.vieneColRaid(login, data?.viewers)) return;
      const chi = data?.from_broadcaster_user_name || data?.from_broadcaster_user_login || '';
      const t = setTimeout(() => {
        if (!this.puoParlare(login)) return;
        let prima = true;
        bossFeat.arriva(login, (x) => { if (prima) { prima = false; this._dettaDaSolo(login, 'boss', x); } else this.say(login, x); }, { annuncio: chi ? `Il raid di ${chi} arriva giusto in tempo. ` : '' });
      }, BOSS_DOPO_RAID_MS);
      t.unref?.();
    } catch (e) { log.debug(`#${login} boss del raid:`, e?.message || e); }
  }

  // Un raid abbastanza grande apre l'arena: chi arriva entra scrivendo il suo
  // primo saluto. Si aspetta come per il boss, che i raider arrivino in chat.
  _arenaDelRaid(login, data) {
    try {
      if (streamers.get(login)?.settings?.giochi === false || !arenaFeat.giocabile(login)) return;
      if (!arenaFeat.vieneColRaid(login, data?.viewers)) return;
      const chi = data?.from_broadcaster_user_name || data?.from_broadcaster_user_login || '';
      const t = setTimeout(() => {
        if (!this.puoParlare(login)) return;
        let prima = true;
        arenaFeat.apri(login, (x) => { if (prima) { prima = false; this._dettaDaSolo(login, 'arena', x); } else this.say(login, x); }, { annuncio: chi ? `Il raid di ${chi} arriva giusto in tempo. ` : '' });
      }, BOSS_DOPO_RAID_MS);
      t.unref?.();
    } catch (e) { log.debug(`#${login} arena del raid:`, e?.message || e); }
  }

  // ALLENAMENTO CONTINUO: mentre lo streamer è attivo (in live o con chat viva), il
  // cervello grosso distilla i suoi discorsi nel MOTORE VELOCE (conoscenza locale).
  // Si auto-salta se non c'è materiale nuovo. Gira lento in background: non tocca la
  // reattività dei comandi (il cervello è un processo a parte).
  _distilla() {
    try {
      for (const login of this.units.keys()) {
        const s = streamers.get(login);
        if (s?.settings?.iaLocale === false) continue;   // IA locale spenta → niente allenamento
        const attivo = this._liveState.get(login) === true || (memory.messageRate?.(login) || 0) >= 1;
        const rendi = attivo ? risorse.prova('cervello', login) : null;
        if (rendi) this.brain.distilla(login).catch(() => {}).finally(rendi);
      }
    } catch (e) { log.error('distilla:', e?.message || e); }
  }

  // Il "risveglio" / percorso: per ogni streamer con cervello, lei si chiede cosa
  // le manca per capire meglio e si dà un obiettivo (annotato nel diario).
  async _percorso() {
    try {
      for (const s of streamers.active()) {
        if (s.settings?.iaLocale === false) continue;
        await this.brain?.risveglio?.(s.login);
      }
    } catch (e) { log.error('percorso:', e?.message || e); }
  }

  // È "ora sveglia" a Roma? (niente messaggi proattivi di notte)
  _oraSveglia() {
    try {
      const h = Number(new Intl.DateTimeFormat('it-IT', {
        timeZone: 'Europe/Rome', hour: 'numeric', hourCycle: 'h23',
      }).format(new Date()));
      return h >= 9 && h < 23;
    } catch { return true; }
  }

  // Proattività su Telegram: ogni tanto LEI scrive per prima al proprietario, di
  // sua iniziativa (curiosa). Ritmo umano: mai di notte, non a orologeria, con
  // ore di distanza. La curiosità arriva dalle lacune della rete (vedi brain).
  // AUTONOMIA di scriverti: NON un timer. La porta è sempre aperta (guardiamo spesso), ma
  // è la SUA spinta (slancio, dal cervello: un evento suo non ancora condiviso + vigore) a
  // decidere se farsi viva. Se non ha nulla dentro tace — anche a lungo. Se le preme
  // qualcosa può scriverti anche subito, e più volte. Non è una scelta obbligata.
  _tgProattivo() {
    try {
      if (!this._oraSveglia()) return;                         // cortesia: non nel cuore della notte
      for (const s of streamers.active()) {
        const login = s.login;
        if (s.settings?.iaLocale === false) continue;          // cervello spento → niente
        if (s.settings?.proattivoTg === false) continue;       // disattivata dallo streamer
        const conf = tgConf.get(login);
        if (!conf?.token || !conf.owner_tg_id) continue;       // Telegram non legato al proprietario
        if ((conf.dm_modo || 'me') === 'off') continue;        // DM privati spenti
        // chiedo A LEI se se la sente di scriverti adesso (deterministico, dal suo stato)
        Promise.resolve(this.brain?.slancioScrivere?.())
          .then((sl) => {
            if (!sl || !sl.vuole) return;                      // non le preme nulla: tace
            return this.brain?.messaggioProattivo(login, { nome: conf.owner_tg_nome || '', spunto: sl.spunto || '' })
              .then((testo) => {
                if (!testo) return;
                telegram.inviaMessaggio(conf.token, conf.owner_tg_id, testo).catch(() => {});
                this._tgProattivoUltimo.set(login, Date.now());
                this.brain?.segnaSlancioCondiviso?.().catch(() => {});   // la spinta riparte da qui
              });
          })
          .catch(() => {});
      }
    } catch (e) { log.error('tgProattivo:', e?.message || e); }
  }

  // La chat non riesce ad autenticarsi: il token è scaduto/revocato e NON si
  // ripara da solo (il backoff continuerebbe a fallire all'infinito). Segniamo il
  // canale come KO (lo vede la dashboard) e avvisiamo il proprietario su Telegram,
  // una sola volta ogni 6 ore per non tempestarlo.
  _chatAuthKO(login) {
    try {
      const u = this.units.get(login); if (u) u.connesso = false;
      const ORA = Date.now();
      const gia = this._chatKO.get(login);
      const rec = { da: gia?.da || ORA, avvisato: gia?.avvisato || 0 };
      if (ORA - rec.avvisato >= 6 * 3600_000) {
        rec.avvisato = ORA;
        // Telegram privato E mail: chi non ha Telegram lo scopriva solo
        // aprendo il pannello, a bot gia' muto da ore
        recapito.avvisaStreamer(login, {
          gruppo: 'chat', vai: 'stato', oggetto: { it: '⚠️ Il bot non entra più nella tua chat', en: '⚠️ The bot can no longer get into your chat', es: '⚠️ El bot ya no entra en tu chat' },
          testo: { it: 'Il permesso Twitch è scaduto o è stato revocato, quindi il bot non legge e non scrive. Entra nel pannello e premi «Ricollega i permessi» nella scheda Stato.',
            en: 'The Twitch permission expired or was revoked, so the bot neither reads nor writes. Open the panel and press “Reconnect permissions” in the Status tab.',
            es: 'El permiso de Twitch caducó o fue revocado, así que el bot no lee ni escribe. Entra en el panel y pulsa «Reconecta los permisos» en la pestaña Estado.' },
          link: config.baseUrl.replace(/\/$/, '') + '/#stato',
        }).catch(() => {});
      }
      this._chatKO.set(login, rec);
    } catch (e) { log.debug('chatAuthKO:', e?.message || e); }
  }

  // uno streamer è "pronto" se ha concesso i permessi con gli scope chat
  _ready(s) {
    const t = tokens.get('broadcaster', s.login);
    return !!t && t.scopes.includes('chat:edit');
  }

  // Modalità di attivazione scelta dallo streamer (features/quando-lavora.js):
  //  'sempre'  → 24/7 (sempre in chat quando è acceso)
  //  'live'    → solo mentre è in diretta (entra/esce col live)
  _modalitaConsente(s) {
    if (modalitaDi(s?.settings) === 'live') return this._liveState.get(s.login) === true;
    return true;
  }

  // crea/distrugge le unità in base allo stato sulla dashboard
  async syncChannels() {
    if (!this.running) return;
    // Un giro alla volta. Questo parte ogni minuto e da ogni cambio di stato
    // live: se un giro resta indietro (Twitch lento) e ne parte un secondo,
    // tutti e due vedono un canale «senza unita'» e lo avviano — due connessioni
    // e due risposte a ogni comando. Il secondo giro aspetta il primo.
    if (this._syncInCorso) return this._syncInCorso;
    this._syncInCorso = this._syncChannels().finally(() => { this._syncInCorso = null; });
    return this._syncInCorso;
  }

  async _syncChannels() {
    const wanted = new Map(
      streamers.active()
        .filter(s => this._ready(s))
        .filter(s => this._modalitaConsente(s))
        .map(s => [s.login, s])
    );

    for (const [login, s] of wanted) {
      if (this.units.has(login)) continue;
      try {
        const chat = new ChatBot({ auth: this.auth, login, kind: 'broadcaster' });
        const onMessage = createMessageHandler({
          chat, helix: this.helix, brain: this.brain, clips: this.clips, botLogin: login,
          agisci: (m, testo) => this._comandoPerConto(login, m, testo, this.vocePer(m)),
        });
        chat.on('message', msg => this._gestisciMessaggio(login, msg, onMessage));
        // timeout, ban e messaggi cancellati: via da tutti gli schermi, e le
        // monete che si perdono (docs/ECONOMIA.md)
        chat.on('moderazione', (ev) => {
          this.toltoDallaChat(login, ev);
          try { if (ev.user) economia.punisci(login, ev.user, ev.tipo, { durata: ev.durata }); }
          catch (e) { log.debug(`#${login} monete della moderazione:`, e?.message || e); }
        });
        // Salute della connessione: 'connesso' azzera l'allarme, 'auth-fallita' (token
        // non valido: NON si ripara da solo) avvisa il proprietario e lo segna KO.
        chat.on('connesso', () => {
          const u = this.units.get(login); if (u) u.connesso = true;
          if (this._chatKO.delete(login)) log.info(`@${login}: chat riconnessa, allarme rientrato`);
          notifiche.risolvi(login, 'chat');
        });
        chat.on('disconnesso', () => { const u = this.units.get(login); if (u) u.connesso = false; });
        chat.on('auth-fallita', () => this._chatAuthKO(login));
        // il posto si prende PRIMA di aspettare la rete: cosi' nessun altro giro
        // puo' avviare una seconda unita' per lo stesso canale nel frattempo
        this.units.set(login, { chat, connesso: false });
        try { await chat.connect(); }
        catch (e) { this.units.delete(login); throw e; }
        chat.join(login);
        const u = this.units.get(login); if (u) u.connesso = true;
        for (const r of this._bjRese.get(login) || []) this.say(login, bjFeat.testoRimborso(r));
        this._bjRese.delete(login);
        if (this._arenaRese.has(login)) this.say(login, arenaFeat.testoRimborso(this._arenaRese.get(login)));
        this._arenaRese.delete(login);
        for (const r of this._negozioRese.get(login) || []) this.say(login, negozio.testoRimborso(r, linguaChat(login)));
        this._negozioRese.delete(login);
        songrequest.riprendiSentinella(login);
        // chi segue gia' il canale, ricordato una volta: il suo prossimo follow
        // non e' nuovo (features/seguiti.js)
        seguitiFeat.semina(this.helix, login).catch((e) => log.debug(`#${login} semina dei follower:`, e?.message || e));
        this.events.watch(s).catch?.(() => {});
        log.info(`Unità attiva per #${login} (parla come @${login})`);
      } catch (e) {
        log.error(`avvio unità #${login} fallito:`, e?.message || e);
      }
    }

    for (const [login, u] of this.units) {
      if (wanted.has(login)) continue;
      u.chat.disconnect();
      this.events.unwatch(login);
      this.units.delete(login);
      this._chatKO.delete(login);      // spenta di proposito: nessun allarme da mostrare
      log.info(`Unità spenta per #${login}`);
    }

    // riconciliazione degli ascolti live (audio → clip nei momenti salienti).
    // In try/catch a parte: l'ascolto non deve MAI compromettere il resto.
    try { await this.reconcileListeners(); }
    catch (e) { log.error('reconcileListeners:', e?.message || e); }

    // YouTube non passa dalla chat di Twitch: un canale nato su YouTube non ha
    // un token Twitch e non sta in `wanted`. Contano il bot acceso e la levetta;
    // la modalita' «solo in diretta» e' rispettata da se', perche' la chat di
    // YouTube si legge solo mentre c'e' una diretta.
    try { this.reconcileYoutube(new Map(streamers.active().map((s) => [s.login, s]))); }
    catch (e) { log.error('reconcileYoutube:', e?.message || e); }

    // Chi ha una chat accesa o spenta in questo giro cambia anche chi conta
    // come «in onda» per un riavvio: il file si riscrive.
    this._scriviInOnda();
  }

  // Chi deve leggere la chat di YouTube: il bot acceso, YouTube collegato e la
  // levetta alzata. Tutte e tre, se no si spende quota per una chat che nessuno
  // ha chiesto di leggere.
  reconcileYoutube(attivi) {
    let collegati = [];
    try { collegati = youtubeCollegati(); } catch (e) { return; }
    const insieme = new Set(collegati.map((x) => String(x).toLowerCase()));
    const vogliono = new Set();
    for (const [login, s] of attivi) {
      if (!insieme.has(login)) continue;
      if (s?.settings?.youtube?.chat !== true) continue;
      vogliono.add(login);
    }
    for (const login of vogliono) this.chatYT.accendi(login);
    for (const login of [...this.chatYT.giri.keys()]) if (!vogliono.has(login)) this.chatYT.spegni(login);
  }

  // QUELLO CHE ESCE DALLA CHAT ESCE DA TUTTI GLI SCHERMI (docs/SCUDO.md). Da
  // qualunque piattaforma arrivi la notizia, e chiunque abbia moderato: passa di
  // qui, e di qui la sanno overlay, Studio, telefono, pagina Pew e il bot stesso.
  toltoDallaChat(login, ev) {
    const t = tolto(ev);
    if (!t || !login) return;
    const fai = (nome, f) => { try { f(); } catch (e) { log.debug(`#${login} tolto (${nome}):`, e?.message || e); } };
    fai('schermi', () => this.alerts?.onTolto?.(login, t));
    if (t.piattaforma === 'twitch') {
      fai('pagina Pew', () => this.colpiChat.togli(login, t));
      fai('momenti', () => this._momenti.togli(login, t));
    }
    if (t.cosa === 'ban' && t.chi) esordienti.scorda(login, t.piattaforma, t.chi);
  }

  // Catena di ingresso di ogni messaggio: prima i "guardiani" (antispam, poi il
  // ponte giochi del sito); se uno dei due lo gestisce, il messaggio NON viene
  // elaborato oltre. Altrimenti prosegue col flusso normale.
  // Un messaggio arrivato da un'ALTRA piattaforma entra nello stesso tubo. La
  // voce con cui si risponde e' quella della piattaforma da cui e' arrivato:
  // una domanda fatta su Kick non si risponde su Twitch.
  async messaggioEsterno(msg) {
    const login = String(msg?.channel || '').toLowerCase();
    const s = login ? streamers.get(login) : null;
    if (!s) return;
    if (!msg.piattaforma || msg.piattaforma === 'twitch') return;   // Twitch ha la sua strada
    // L'interruttore e la modalita' valgono qui come per la chat di Twitch: un
    // bot spento, o «solo in diretta» fuori onda, non risponde nemmeno su Kick.
    if (!alLavoro(s, { inDiretta: this.inDirettaSu(login, msg.piattaforma) })) return;
    const parla = this.vocePer(msg);
    const onMessage = createMessageHandler({
      chat: { say: (_c, t, o) => parla(t, o) }, helix: this.helix, brain: this.brain, clips: this.clips, botLogin: login,
      agisci: (m, testo) => this._comandoPerConto(login, m, testo, parla),
    });
    await this._gestisciMessaggio(login, msg, onMessage, parla);
  }

  // L'inizio della diretta su Twitch in corso (lo dice Twitch, e un riavvio non
  // lo cambia), o 0 se non e' in diretta. Riconosce la diretta per le
  // accoglienze di chi arriva in chat.
  // La porta della presenza chiusa su un cheer (o un regalo di Kicks) che non
  // paga un colpo: il cheer resta, i Bit non vanno da spendere, e chi l'ha
  // mandato lo sa, una volta per diretta. Un anonimo non e' nessuno.
  _ricordaPorta(login, chi, dire) {
    if (!chi?.id || !chi?.user || !presenzaPorta.ricordo(login, chi)) return;
    const cfg = presenzaPorta.cfgDi(login);
    dire(testoPorta(cfg, 'ricorda', linguaChat(login), { nome: chi.user, frase: cfg.frase }));
  }

  // IL LINK DELLA PAGINA PEW, DA SOLO. Lo stato e' per canale e piattaforma, da
  // quando e' in onda: il primo arriva ogniMin dopo l'inizio, poi ogniMin dopo
  // l'ultimo, e solo se la chat si e' mossa. In memoria: dopo un riavvio si
  // riparte dall'inizio, e al peggio il primo arriva un giro dopo.
  _statoAnnuncio(login, piattaforma) {
    const m = this._annunciPew || (this._annunciPew = new Map());
    const k = String(login).toLowerCase() + '|' + piattaforma;
    if (!m.has(k)) m.set(k, { messaggi: 0, ultimo: 0, inizio: NaN });
    return m.get(k);
  }
  _annunciaPew(ora = Date.now()) {
    for (const s of streamers.list()) {
      const ch = String(s.login || '').toLowerCase();
      const cfg = s.botEnabled && s.settings?.colpi?.attivo === true ? this.colpi?.cfgDi(ch) : null;
      for (const p of ['twitch', 'kick']) {
        const live = p === 'twitch' ? this._liveState?.get(ch) === true : this.inDirettaSu(ch, p);
        if (!cfg || !live) { this._annunciPew?.delete(ch + '|' + p); continue; }
        const st = this._statoAnnuncio(ch, p);
        if (!Number.isFinite(st.inizio)) st.inizio = ora;
        if (!annuncioDovuto(cfg, p, st, ora)) continue;
        st.ultimo = ora;
        st.messaggi = 0;
        try { this.vocePer({ channel: ch, piattaforma: p })(testoAnnuncio(cfg, linguaChat(ch), { pagina: urlPaginaColpo(ch).replace(/^https:\/\//, ''), canale: s.display || ch })); }
        catch (e) { log.debug(`#${ch} link della pagina Pew:`, e?.message || e); }
      }
    }
  }

  _inizioTwitch(login) {
    if (this._liveState.get(login) !== true) return 0;
    return Number(rapporto.inCorso(login)?.inizio) || 0;
  }

  // IN ONDA SU UNA PIATTAFORMA DIVERSA DA TWITCH. La chat di YouTube si legge
  // solo durante una diretta: un messaggio che arriva da li' e' in diretta per
  // costruzione. Kick lo dice con i suoi eventi di inizio e fine diretta, che si
  // tengono fra gli stati vivi del canale: un riavvio a diretta in corso non la
  // dimentica.
  inDirettaSu(login, piattaforma) {
    if (piattaforma === 'youtube') return true;
    return statoVivo.leggi(login, 'diretta:' + piattaforma)?.live === true;
  }

  // LA VOCE DI UN MESSAGGIO. Sta scritta in UN posto solo, e non si ricava a
  // ogni chiamata: quindici punti del tubo rispondono a un messaggio, e
  // ricavarla in ognuno vuol dire quindici occasioni di sbagliare — infatti la
  // prima volta ne ho sbagliate quattordici, e un !comando scritto su Kick
  // veniva risposto su TWITCH. Peggio del silenzio.
  vocePer(msg) {
    // L'accordo di genere sta nella voce, non nei quindici punti che parlano:
    // e' la stessa ragione per cui la voce sta scritta in un posto solo. Su
    // Twitch si applica due volte (anche in say) e non fa danno.
    const genere = streamers.get(msg?.channel)?.settings?.genere;
    const con = (dire) => (t, o) => (inOnda.segnaLavoro(msg?.channel), dire(accorda(t, genere), o));
    if (msg?.piattaforma === 'kick') { const v = voceKick(msg.channel); return con((t, o) => v.say(msg.channel, t, o)); }
    if (msg?.piattaforma === 'youtube') {
      const v = voceYoutube(msg.channel, { chatDiAdesso: (l) => this.chatYT.chatDi(l) });
      return con((t, o) => v.say(msg.channel, t, o));
    }
    return con((t, o) => this.say(msg.channel, t, o));
  }

  async _gestisciMessaggio(login, msg, onMessage, dire = null) {
    const parla = dire || this.vocePer(msg);
    // Le difese qui sotto tolgono messaggi e mettono in pausa: servono le mani
    // di chi modera su QUELLA piattaforma (moderatoreDi). Lo scudo e l'antispam
    // lavorano anche su Kick quando lo streamer ha dato i permessi di
    // moderazione (lo scudo senza l'eta' degli account, che Kick non dice:
    // docs/SCUDO.md, «Su Kick»). Altrove il messaggio passa al flusso normale:
    // meglio nessuna moderazione che una moderazione che finge.
    const suTwitch = !msg.piattaforma || msg.piattaforma === 'twitch';
    const scudoQui = suTwitch || (msg.piattaforma === 'kick' && puoModerareKick(msg.channel));
    const moderatore = this.moderatoreDi(msg);
    // chi e' appena arrivato, e cosa ha gia' scritto: lo leggono lo scudo e l'overlay
    try { msg.esordio = esordienti.segna(msg, { scriveva: (ch, u) => memory.haScrittoDopo(ch, u, 0) }); } catch (e) { log.debug(`#${login} esordiente:`, e?.message || e); }
    // 0) ANTI-BOT: un nome da follow-bot noto che scrive in chat (hate-raid) si
    // ferma subito, prima di ogni altra cosa.
    try {
      if (scudoQui && await this.antibot?.controllaChat(msg)) return;
      if (!scudoQui && msg.piattaforma === 'kick' && this.antibot?.vendeERestaLi(msg)) return;
    } catch (e) { log.error(`#${login} anti-bot chat:`, e?.message || e); }
    // Chi scrive e' arrivato, anche se l'antispam qui sotto lo ferma: la prima
    // presenza si segna prima dei controlli (presenze.segnaArrivo). Dopo
    // l'anti-bot, perche' un nome da follow-bot noto non e' una persona.
    let arrivo = null;
    try { arrivo = presenze.segnaArrivo(msg); } catch (e) { log.debug(`#${login} arrivo:`, e?.message || e); }
    // E ha scritto: su Kick e' cosi' che si sa chi c'e', per il giro delle ore
    // (features/scriventi.js). Stesso posto, stessa ragione.
    try { scriventi.segna(msg); } catch (e) { log.debug(`#${login} chi scrive:`, e?.message || e); }
    // 1) ANTISPAM: se è spam lo elimina e stop (il bot non "reagisce" allo spam)
    try {
      if ((moderatore || msg.piattaforma === 'kick') && await antispam.tryAntispam(moderatore, msg, parla, { casa: this._casaDi(login, msg) })) return;
    } catch (e) { log.error(`#${login} antispam:`, e?.message || e); }
    // 2) GIOCHI DEL SITO: se è un comando gestito dal sito, risponde e stop
    try {
      if (await gamesbridge.tryGamesBridge(msg, parla)) return;
    } catch (e) { log.error(`#${login} giochi:`, e?.message || e); }
    // 3) flusso normale
    this._elaboraMessaggio(login, msg, onMessage, parla, arrivo);
  }

  // CHI MODERA, per la piattaforma da cui arriva il messaggio: helix su
  // Twitch, i permessi di moderazione di Kick su Kick (se lo streamer li ha
  // dati), nessuno altrove. La forma e' la stessa (deleteMessage,
  // timeoutUser): chi modera non sa con chi parla.
  moderatoreDi(msg) {
    const p = msg?.piattaforma || 'twitch';
    if (p === 'twitch') return this.helix;
    if (p === 'kick' && puoModerareKick(msg.channel)) return moderatoreKick;
    return null;
  }
  // La casa del canale sulla piattaforma del messaggio: un link al proprio
  // canale non e' spam. Su Kick il nome puo' non essere quello di Twitch: vale
  // quello che il giro di Kick ha visto, e per un canale nato su Kick il suo.
  _casaDi(login, msg) {
    if (msg?.piattaforma !== 'kick') return [];
    const nomi = new Set([this.kickVisto(login)?.slug, piattaformaDi(login) === 'kick' ? nomeSu(login) : ''].filter(Boolean));
    return [...nomi].map((n) => 'kick.com/' + n);
  }

  // Come la prende la chat, dopo una sua riga che nessuno gli aveva chiesto.
  _reazione(login, msg) {
    if (!this.brain || msg.dalBot || String(msg.text || '').startsWith('!')) return;
    const aChi = msg.isSelf ? '' : this.brain._aChi(login, msg.text, msg.tags || null, login).a;
    this.brain.autonomia.reazione(login, { testo: msg.text, aChi, comanda: !!(msg.isSelf || msg.isMod || msg.isBroadcaster) });
  }

  // Elaborazione normale di un messaggio (chiamata solo se non gestito prima).
  _elaboraMessaggio(login, msg, onMessage, parla = this.vocePer(msg), arrivo = undefined) {
    onMessage(msg).catch(e => log.error(`#${login} gestione messaggio:`, e?.message || e));
    if (filigrana.eCanarino(msg.text) && canarinoLibero(login)) { parla(filigrana.rispostaCanarino(licenza.firma())); return; }
    if (!msg.piattaforma || msg.piattaforma === 'twitch') {
      try { this._momenti.osserva(login, { ts: Date.now(), user: msg.user, display: msg.display, testo: msg.text, isSelf: !!msg.isSelf, id: msg.id, rispostaA: msg.rispostaA }); }
      catch (e) { log.debug(`#${login} momenti:`, e?.message || e); }
    }
    try { this._reazione(login, msg); } catch (e) { log.debug(`#${login} reazione:`, e?.message || e); }
    if (!msg.isSelf) this.clips.onActivity(msg);   // rilevatore "hype" per le clip automatiche (chat)
    try { this.alerts?.onChat(login, msg); } catch (e) { log.debug(`#${login} chat overlay:`, e?.message || e); }
    try { this.muro?.suChat(login, msg); } catch (e) { log.debug(`#${login} muro:`, e?.message || e); }
    // pannello chat dello Studio Web (feed 'chat_raw' ungated): solo se qualcuno
    // è collegato via SSE, così non pesa quando lo Studio è chiuso.
    try { this.alerts?.onChatRaw?.(login, msg); } catch (e) { log.debug(`#${login} chat studio:`, e?.message || e); }
    // la pagina dei colpi mostra la chat di Twitch del canale, se i colpi sono accesi
    if ((!msg.piattaforma || msg.piattaforma === 'twitch') && streamers.get(login)?.settings?.colpi?.attivo === true) {
      try { this.colpiChat.messaggio(login, rigaChatColpi(msg, { colore: coloreChatDi(msg), emote: { ...emoteInCache(login), ...emoteNelMessaggio(msg) } })); }
      catch (e) { log.debug(`#${login} chat dei colpi:`, e?.message || e); }
    }
    // LA PRESENZA DEL CANALE (presente.js; docs/COLPI.md, «La presenza come
    // porta»): chi scrive la frase e' presente a questa diretta, sempre, anche
    // con Pewpewify spento o senza un effetto: da li' le monete, i giochi e i
    // Bit da spendere. In onda la serie sale (le monete del suo gradino una
    // volta per diretta: decide il registro delle serie); fuori onda la chiave
    // e' il giorno, e la serie non si muove. Conta fra le presenze senza
    // aspettare i due giri, e il bot risponde una volta. L'effetto a schermo,
    // se c'e', e' piu' sotto, coi Pew.
    const pres = presenzaPorta.cfgDi(login);
    let presenzaOra = null;
    if (!msg.isSelf) {
      try {
        if (eFrasePresente(pres, msg.text) && ePersona(login, msg.user)) {
          const piattaforma = msg.piattaforma || 'twitch';
          const prima = presenzaPorta.segna(login, { piattaforma, id: msg.userId || '', user: msg.user });
          const chiave = piattaforma + ':' + (msg.userId || msg.user), occasione = arrivi.occasioneDiretta(login, this._inizioTwitch(login));
          const s = this.inOnda(login) ? contaSerie(pewSerie, { canale: login, chiave, occasione, pres }) : null;
          presenzaOra = { serie: s?.serie || 1, gradino: s?.gradino || 0, chiave, occasione };
          presenze.dichiara(login, msg.user);
          const date = s?.monete > 0 ? economia.premio(login, msg.user, s.monete, 'presenza') : 0;
          if (s ? s.nuova : prima) {
            const t = rispostaPresenza(pres, msg.display || msg.user, linguaChat(login), { serie: presenzaOra.serie, monete: date, moneta: nomeMoneta(login) });
            if (t) parla(t);
          }
          // IL REGALO DELLE PRESENZE (docs/COLPI.md): alla presenza numero N un
          // colpo a caso nello zaino, di chi ha un account (Twitch, o Kick)
          const persona = !msg.userId ? '' : piattaforma === 'twitch' ? String(msg.userId) : piattaforma === 'kick' ? personaKick(msg.userId) : '';
          if (s && persona && regaloTocca(pres, s) && streamers.get(login)?.settings?.colpi?.attivo === true) {
            const r = this.colpi?.regaloPresenza?.(login, { persona, nome: msg.display || msg.user, occasione, voci: pres.regalo.voci, scegli: (c) => scegliRegalo(c, occasione + ':' + persona) });
            if (r?.esito === 'dato') {
              const t = testoRegalo(pres, linguaChat(login), { nome: msg.display || msg.user, n: pres.regalo.conta === 'fila' ? s.serie : s.totale, colpo: r.nome, link: urlPaginaColpo(login).replace(/^https:\/\//, '') });
              if (t) parla(t);
            }
          }
        }
      } catch (e) { log.debug(`#${login} presenza:`, e?.message || e); }
    }
    // IL WALK-ON (docs/WALKON.md): chi ce l'ha approvato entra in scena alla
    // prima riga della diretta (o col comando), una volta per diretta
    if (!msg.isSelf) {
      try { this.walkon?.suMessaggio(login, msg, parla); } catch (e) { log.debug(`#${login} walk-on:`, e?.message || e); }
    }
    // LA PRESENZA A SCHERMO (docs/COLPI.md, «La presenza»): la frase della
    // presenza fa comparire in diretta l'effetto dei Pew col nome di chi l'ha
    // scritta, una volta per diretta, se l'effetto e' acceso. La frase resta
    // sua: non chiede il link e non lancia un colpo.
    // E le monete del canale: «!pew K7QX3» paga la mira di quel codice.
    // «!pew bit»: quanti Bit da spendere ha chi scrive (su Twitch, una risposta al minuto a testa).
    if (!msg.isSelf && streamers.get(login)?.settings?.colpi?.attivo === true) {
      try {
        const cfgColpi = this.colpi?.cfgDi(login);
        // la persona dei saldi (docs/COLPI.md, «Su Kick»): l'id su Twitch, k:<id> su Kick
        const persona = !msg.userId ? '' : (!msg.piattaforma || msg.piattaforma === 'twitch') ? String(msg.userId) : msg.piattaforma === 'kick' ? personaKick(msg.userId) : '';
        const paga = cfgColpi ? pagaInChat(cfgColpi, msg.text) : null;
        if (paga) {
          const r = this.colpi.daMonete(login, { codice: paga.codice, user: msg.user, modo: paga.modo });
          const t = testoColpi(login, r.dopo && r.esito === 'pagato' ? 'zaino-dentro' : 'monete-' + r.esito, '@' + (msg.display || msg.user),
            { ...r, moneta: nomeMoneta(login), comando: cfgColpi.comando, premio: r.premio || titoloPremioMisto({ nome: r.nome || '' }) });
          if (t) parla(t);
        } else if (cfgColpi && persona && (valutaDi(persona) === 'kicks' ? chiedeKicks(cfgColpi, msg.text) && this.colpi.conKicksPew(login) : chiedeBit(cfgColpi, msg.text) && this.colpi.conBitPew(login))) {
          // «!pew bit» su Twitch, «!pew kicks» su Kick: il saldo da spendere di quella persona
          const valuta = valutaDi(persona), b = valuta === 'kicks' ? cfgColpi.kicksPew : cfgColpi.bitPew, k = login + '|' + persona, adesso = Date.now();
          if (b.rispondi && adesso - (saldiBitChiesti.get(k) || 0) >= b.attesaSec * 1000) {
            if (saldiBitChiesti.size > 5000) saldiBitChiesti.clear();
            saldiBitChiesti.set(k, adesso);
            const lingua = linguaChat(login), sc = this.colpi.scadonoBit(login, persona);
            parla(rispostaBit(cfgColpi, lingua, { nome: '@' + (msg.display || msg.user), saldo: this.colpi.saldoBit(login, persona),
              pagina: urlPaginaColpo(login).replace(/^https:\/\//, ''), quanti: sc?.quanti || 0, quando: sc ? quandoScade(sc.scade, lingua, preferenzeDi(login).fuso) : '' }, valuta));
          }
        } else if (cfgColpi && chiedeZaino(cfgColpi, msg.text) && persona && this.colpi.zainoVisibile(login, persona)) {
          const z = cfgColpi.zaino, k = login + '|z|' + persona, adesso = Date.now();
          if (z.rispondi && adesso - (saldiBitChiesti.get(k) || 0) >= z.attesaSec * 1000) {
            if (saldiBitChiesti.size > 5000) saldiBitChiesti.clear();
            saldiBitChiesti.set(k, adesso);
            const lingua = linguaChat(login), voci = this.colpi.zainoDi(login, persona);
            const prima = voci.filter((x) => x.scade).sort((a, b) => a.scade - b.scade)[0];
            parla(rispostaZaino(cfgColpi, lingua, { nome: '@' + (msg.display || msg.user), pagina: urlPaginaColpo(login).replace(/^https:\/\//, ''),
              voci: voci.map((x) => ({ quanti: x.quanti, nome: x.buono ? nomeBuono(x.buono, lingua) : voceColpo(cfgColpi, x.voce)?.nome || x.voce })),
              quanti: prima ? 1 : 0, quando: prima ? quandoScade(prima.scade, lingua, preferenzeDi(login).fuso) : '' }));
          }
        } else if (presenzaOra) {
          if (cfgColpi?.presenza.attiva) {
            this.colpi.presenza(login, { chiave: presenzaOra.chiave, nome: msg.display || msg.user, occasione: presenzaOra.occasione,
              lingua: linguaChat(login), serie: presenzaOra.serie, monete: presenzaOra.gradino });
          }
        } else if (cfgColpi && chiedeLink(cfgColpi, msg.text)) {
          // «!pew» da solo: il link della pagina, al massimo una volta ogni attesaSec nel canale
          const k = login + '|link|' + (msg.piattaforma || 'twitch'), adesso = Date.now();
          if (adesso - (saldiBitChiesti.get(k) || 0) >= cfgColpi.link.attesaSec * 1000) {
            if (saldiBitChiesti.size > 5000) saldiBitChiesti.clear();
            saldiBitChiesti.set(k, adesso);
            parla(testoLink(cfgColpi, linguaChat(login), { nome: '@' + (msg.display || msg.user), pagina: urlPaginaColpo(login).replace(/^https:\/\//, ''), canale: streamers.get(login)?.display || login }));
          }
        } else if (cfgColpi?.chat.attivo && persona) {
          // «!pew <colpo> [come]»: il colpo nel punto della chat, coi saldi di chi scrive
          const lc = lancioInChat(cfgColpi, msg.text, pres.frase);
          if (lc) {
            const nome = msg.display || msg.user, lingua = linguaChat(login), moneta = nomeMoneta(login);
            const r = this.colpi.inChat(login, { voce: lc.voce, con: lc.con, user: msg.user, chi: persona, nome });
            const colpo = voceColpo(cfgColpi, lc.voce)?.nome || lc.voce;
            const esito = r.esito === 'pagato' ? 'ok' : r.esito === 'pochi' ? 'pochi' : r.esito === 'attesa' ? 'attesa' : 'no';
            const k = login + '|c|' + persona, adesso = Date.now();
            const parlo = cfgColpi.chat.rispondi && (esito === 'ok' || adesso - (saldiBitChiesti.get(k) || 0) >= cfgColpi.chat.attesaSec * 1000);
            if (parlo) {
              if (esito !== 'ok') { if (saldiBitChiesti.size > 5000) saldiBitChiesti.clear(); saldiBitChiesti.set(k, adesso); }
              const unita = (n, quale) => (quale === 'bit' ? `${n} Bit` : quale === 'kicks' ? `${n} Kicks` : `${n} ${moneta}`);
              const t = rispostaChat(cfgColpi, lingua, esito, { nome: '@' + nome, colpo, motivo: r.motivo || r.esito, sec: r.fraSec || '',
                prezzo: prezzoChat(lingua, r.mezzo, { monete: r.monete, bit: r.bit, kicks: r.kicks, moneta }), serve: unita(r.serve, r.quale), saldo: unita(r.saldo, r.quale),
                pagina: urlPaginaColpo(login).replace(/^https:\/\//, '') });
              if (t) parla(accordaMoneta(t, monetaDi(login).forma));
            }
          }
        }
      } catch (e) { log.debug(`#${login} Pewpewify in chat:`, e?.message || e); }
    }
    this.brain.observe?.(msg);                             // apprendimento passivo (anche dai messaggi dello streamer)
    // amicizia GLOBALE: chi interagisce diventa piano piano "amico" del bot
    // (solo un'affinità, mai contenuti né in quale canale).
    if (!msg.isSelf) { try { persona.interagisci(msg.user); } catch { /* niente */ } }
    // L'economia gira sempre: le monete della presenza non sono un comando.
    try { games.accredita(msg, parla); } catch (e) { log.error(`#${login} monete:`, e?.message || e); }
    // i messaggi contano per il link della pagina Pew: in una chat ferma non si parla da soli
    if (!msg.isSelf) { const st = this._statoAnnuncio(login, msg.piattaforma || 'twitch'); st.messaggi++; }
    // il primo messaggio di sempre in questo canale: lo dice Twitch (first-msg)
    if (msg.isFirst && !msg.isSelf && (!msg.piattaforma || msg.piattaforma === 'twitch')) {
      try { economia.evento(login, 'primo', msg.user); } catch (e) { log.debug(`#${login} monete del primo messaggio:`, e?.message || e); }
    }
    // CHI ARRIVA IN CHAT (features/arrivi.js): le accoglienze che lo streamer
    // ha scelto per questa persona, o per un suo gruppo. Qui, dopo l'antispam
    // (chi e' stato appena fermato non si accoglie) e prima del saluto generico,
    // che tace per chi ha la sua accoglienza: una persona, un benvenuto.
    let accolto = { riguarda: false };
    try { accolto = arrivi.suMessaggio(msg, { engine: this.modules, say: parla, arrivo, twitchInizio: this._inizioTwitch(login) }); }
    catch (e) { log.debug(`#${login} arrivi:`, e?.message || e); }
    // Chi scrive per la prima volta, e chi torna dopo un'assenza: una parola dal
    // bot, salvo che lo streamer si sia costruito il suo saluto con un Modulo.
    try {
      const live = msg.piattaforma === 'youtube' ? true : this.inOnda(login);
      presenze.suMessaggio(msg, parla, { live, arrivo, tace: accolto.riguarda });
    } catch (e) { log.debug(`#${login} saluti:`, e?.message || e); }
    // Auguri a chi compie gli anni oggi, al suo primo messaggio: in chat non
    // esiste la mezzanotte, esiste quando c'e'.
    try { compleanniFeat.auguriInChat(msg, parla, (c, eff) => this.effects?.fire(c, eff)); }
    catch (e) { log.debug(`#${login} auguri:`, e?.message || e); }
    // Il re dei Bit che torna a scrivere: una volta per regno.
    try { bit.salutaIlRe(msg, parla); } catch (e) { log.debug(`#${login} re dei Bit:`, e?.message || e); }

    this._comandi(login, msg, parla);
    // plugin operatore (opzionali): alimentiamo l'event-bus.
    try { this.bus?.emit('message', msg); } catch (e) { log.debug('bus message:', e?.message || e); }
  }

  // LA STRADA DEI COMANDI: dal vaglio ai gestori, agli effetti e ai Moduli.
  // Ci passa ogni messaggio (quasi tutti non sono comandi, e i gestori lo
  // vedono da soli), e ci passa il comando che il bot scrive per conto di
  // qualcuno (_comandoPerConto): una strada sola, cosi' il comando per conto
  // incontra gli stessi spenti, riservati e attese di quello scritto a mano.
  //
  // Torna le chiamate ancora in corso (quelle che vanno in rete, come Spotify o
  // Twitch): chi scrive per conto aspetta quelle prima di dire se il comando ha
  // parlato. Chi passa di qui per un messaggio normale non le guarda.
  _comandi(login, msg, parla, { perConto = false } = {}) {
    const attese = [];
    const tieni = (p) => { if (p && typeof p.then === 'function') attese.push(p); return p; };
    // «Quello che ti sei costruito vince»: se questo e' un comando che lo
    // streamer ha gia' suo (comando semplice o Modulo), i comandi PRONTI non lo
    // vedono nemmeno. Un solo vaglio qui in cima, invece di una guardia dentro
    // ogni famiglia — cosi' vale anche per quelle che verranno.
    const suo = personalizzati.suoComando(login, msg.text);
    // IL VAGLIO DEI COMANDI PRONTI. Tutto quel che si chiama con un «!» passa di
    // qui prima dei gestori: la parola scritta diventa il nome canonico (i
    // rinomini), un comando spento — o di una famiglia spenta — non arriva a
    // nessuno, e uno riservato risponde dicendo a chi e' riservato invece di
    // tacere. Un posto solo, cosi' vale anche per le famiglie che verranno.
    const vaglio = suo ? null : registro.preparaComando(login, msg);
    if (vaglio?.rifiuta) { aChi(msg, parla)(vaglio.messaggio); return attese; }
    if (!suo && !vaglio?.salta) {
    // Il testo scritto davvero resta accanto a quello tradotto: il tag delle
    // emote di Twitch conta i caratteri su quello, e un comando rinominato ne
    // sposta tutte le posizioni (l'emote dell'arena, !emote Kappa).
    const cmdMsg = vaglio?.testo && vaglio.testo !== msg.text ? { ...msg, text: vaglio.testo, testoScritto: msg.text } : msg;
    // lo scudo: !permetti nome, l'uscita dal trattenimento degli account nuovi.
    // Solo su Twitch, dove il trattenimento esiste.
    if (!msg.piattaforma || msg.piattaforma === 'twitch') {
      tieni(this.antibot?.tryComando?.(cmdMsg, parla)?.catch((e) => log.error(`#${login} scudo:`, e?.message || e)));
      // le modalita' della chat a tempo: !soloemote 5m, !messaggiunici, !soloabbonati
      if (this.modalita) tieni(modalitaFeat.tryComando(this.modalita, cmdMsg, parla).catch((e) => log.error(`#${login} modalità:`, e?.message || e)));
    }
    // i premi a tempo: !tempi (cosa corre e quanto manca), !tempi stop per i mod
    tieni(premiTempo.tryComando(this.premiTempo, cmdMsg, parla).catch((e) => log.error(`#${login} premi a tempo:`, e?.message || e)));
    // minigiochi: !dado, !slot, !trivia, ...
    try { games.tryGame(cmdMsg, parla); }
    catch (e) { log.error(`#${login} giochi:`, e?.message || e); }
    // giveaway / sorteggi (!giveaway, !join, !estrai) — segue l'add-on Giochi
    try { giveaway.tryGiveaway(cmdMsg, parla); }
    catch (e) { log.error(`#${login} giveaway:`, e?.message || e); }
    // partite con la chat (!partita, !gioco, !scegli, !vince)
    try { partite.tryPartita(cmdMsg, parla); }
    catch (e) { log.error(`#${login} partite:`, e?.message || e); }
    // ore guardate / fedeltà (!ore, !classificaore)
    try { watchtime.tryComando(cmdMsg, parla); }
    catch (e) { log.error(`#${login} ore:`, e?.message || e); }
    // serie di presenze (!serie, !classificaserie)
    try { presenze.tryComando(cmdMsg, parla); }
    catch (e) { log.error(`#${login} serie:`, e?.message || e); }
    // il proprio compleanno (!compleanno GG/MM): opt-in, vive con gli auguri in chat
    try { compleanniFeat.tryComando(cmdMsg, parla); }
    catch (e) { log.error(`#${login} compleanno:`, e?.message || e); }
    // il proprio account Discord (!discord CODICE): il codice nasce sul web e
    // si chiude qui, perche' solo la chat puo' dire che quel Twitch sei tu
    try { dcCollega.tryComando(cmdMsg, parla); }
    catch (e) { log.error(`#${login} discord:`, e?.message || e); }
    // la subathon (!subathon): quanto manca per tutti, e per chi lo streamer
    // sceglie le mosse a mano che rimettono a posto un evento perso
    try { this.alerts?.subathonComando(cmdMsg, parla); }
    catch (e) { log.error(`#${login} subathon:`, e?.message || e); }
    // a che punto e' l'hype train in corso (!treno)
    try { trenoFeat.tryComando(cmdMsg, parla); }
    catch (e) { log.error(`#${login} treno:`, e?.message || e); }
    // un'esplosione sul muro delle emote (!esplodi Kappa)
    try { this.muro?.tryComando(cmdMsg, parla); }
    catch (e) { log.error(`#${login} muro:`, e?.message || e); }
    // comandi base pronti (!so/!shoutout, !followage, !uptime): opt-out e mai
    // sopra ai comandi/Moduli creati dallo streamer (quelli vincono).
    tieni(comandibase.tryComando(this.helix, cmdMsg, parla)
      .catch((e) => log.error(`#${login} comandi base:`, e?.message || e)));
    // minigiochi webcam (!mima/!nonridere/!reaction/!battaglia, !sfida): avviano
    // i giochi nell'overlay tracking. Deterministico; solo se il tracking è acceso.
    try { trackinggiochi.tryComando(this.effects, cmdMsg, parla); }
    catch (e) { log.error(`#${login} giochi tracking:`, e?.message || e); }
    // gestione comandi dalla chat (!comando aggiungi/…): opt-in, solo se accesa
    try { comandichat.tryComando(cmdMsg, parla); }
    catch (e) { log.error(`#${login} comandi-chat:`, e?.message || e); }
    // comandi VIP (mod/streamer): !vip @nome [durata], !unvip, !viplista
    tieni(vip.tryVipCommand(this.helix, cmdMsg, parla).catch((e) => log.error(`#${login} vip:`, e?.message || e)));
    // sondaggi & predizioni Twitch (mod/streamer) — add-on Effetti & Punti canale
    tieni(sondaggi.trySondaggio(this.helix, cmdMsg, parla).catch((e) => log.error(`#${login} sondaggi:`, e?.message || e)));
    // richieste musicali via Spotify (!sr, !song) — add-on Richieste Musicali
    tieni(songrequest.trySongRequest(cmdMsg, parla).catch((e) => log.error(`#${login} songrequest:`, e?.message || e)));
    // il negozio del canale (!negozio, !compra, !borsa): si paga con le monete.
    // Gli servono Twitch, gli overlay e i Moduli per far partire quello che si
    // compra, e se il canale e' in onda su una piattaforma qualunque (la chat di
    // YouTube esiste solo in diretta, quindi da li' lo e' per costruzione).
    tieni(negozio.tryComando(cmdMsg, parla, {
      helix: this.helix, effetti: this.effects, moduli: this.modules,
      live: msg.piattaforma === 'youtube' ? true : this.inOnda(login),
    }).catch((e) => log.error(`#${login} negozio:`, e?.message || e)));
    // citazioni (!cita) — lo shoutout (!so) lo gestisce comandibase qui sopra
    try { quotes.tryQuoteCommand(msg, parla); } catch (e) { log.error(`#${login} citazioni:`, e?.message || e); }
    // Le battute: prima il serbatoio del canale, che e' istantaneo e sicuro. Il
    // cervello solo quando il serbatoio e' vuoto, e con l'attesa corta — una
    // battuta che arriva dopo quindici secondi non fa ridere nessuno. Il carattere
    // e le regole del canale viaggiano con la richiesta, quindi la inventa come
    // parla lui e non come parla un manuale.
    try {
      battute.tryBattuta(msg, parla, {
        // prima si COSTRUISCE con la materia di questo canale: istantaneo, e non
        // dipende dal cervello. Il modello resta la spiaggia dopo, non l'autore.
        motore: (canale) => motoreBattute.costruisci(canale),
        inventa: async () => {
          const s = streamers.get(login);
          return brainpy.rispondi({
            via: 'bot', compito: true,
            canale: login, canaleId: login, login, nome: 'sistema', timeoutMs: 6000,
            tono: s?.settings?.tono || 'scherzoso',
            lineeGuida: guide.applicabili(login, { piattaforma: 'twitch', privato: false, sonoIo: false }),
            testo: 'Inventa UNA battuta breve per la chat di una diretta (max 20 parole). Niente insulti, niente politica, niente sesso. Rispondi SOLO con la battuta.',
          }).catch(() => null);
        },
      });
    } catch (e) { log.error(`#${login} battute:`, e?.message || e); }
    // contatori (!morti, !tentativi, !parole…): comando chat + auto-conteggio parole.
    // L'emit aggiorna il widget sullo STESSO overlay OBS (feed SSE di alert/effetti).
    try { contatori.tryComando(msg, parla, (p) => this.effects?.emit?.(login, p)); }
    catch (e) { log.debug(`#${login} contatori:`, e?.message || e); }
    }

    // Il conteggio automatico delle parole non e' un comando: gira sempre — su
    // quello che qualcuno ha scritto, non su un comando scritto per conto suo.
    if (!perConto) {
      try { contatori.perParola(msg, (p) => this.effects?.emit?.(login, p)); }
      catch (e) { log.debug(`#${login} conta-parole:`, e?.message || e); }
    }
    // Gli effetti sono roba SUA, non un comando pronto: restano fuori dal vaglio.
    try { this.effects?.tryTrigger(msg, parla); }
    catch (e) { log.error(`#${login} effetti:`, e?.message || e); }

    // moduli: automazioni dello streamer (comando/parola/primo messaggio).
    try { tieni(this.modules?.onMessage(msg, parla)); }
    catch (e) { log.error(`#${login} moduli:`, e?.message || e); }
    return attese;
  }

  // UN COMANDO SCRITTO PER CONTO DI CHI L'HA CHIESTO (docs/AGENTE.md). La
  // persona e' la stessa del messaggio (distintivi compresi), il testo e' il
  // comando. Non e' un messaggio: non si registra come detto da lei, non da'
  // monete, non torna al cervello — passa solo dalla strada dei comandi. Le
  // emote del messaggio vero non c'entrano col testo nuovo: le loro posizioni
  // indicherebbero altre lettere.
  //
  // LA CONFERMA LA DA' IL BOT. Il cervello ha gia' detto l'intenzione («ok, ci
  // provo»); quello che e' successo lo dice il comando con la sua frase («in
  // coda: …», «e' riservato ai moderatori»). Se il comando, finite le sue
  // chiamate, non ha detto niente, il bot scrive la sua riga: «ho scritto !x per
  // te», vera per costruzione.
  async _comandoPerConto(login, msg, testo, parla) {
    if (!String(testo || '').startsWith('!')) return;
    const tags = msg.tags ? { ...msg.tags } : msg.tags;
    if (tags) { delete tags.emotes; delete tags['kick-emote']; }
    const cmd = { ...msg, text: testo, testoScritto: undefined, tags, perConto: true };
    let detto = false;
    const frasi = [];
    const voce = (t, ...a) => { detto = true; frasi.push(String(t ?? '')); return parla(t, ...a); };
    // la traccia nel pannello (features/per-conto.js), comunque sia andata
    const traccia = () => {
      try { perConto.registra(login, { chi: msg.user, nome: msg.display, piattaforma: msg.piattaforma, richiesta: msg.testoScritto || msg.text, comando: testo, detto: frasi.join(' · ') }); }
      catch (e) { log.debug(`#${login} registro per conto: ${e?.message || e}`); }
    };
    try { if (await gamesbridge.tryGamesBridge(cmd, voce)) return traccia(); }
    catch (e) { log.error(`#${login} giochi (per conto):`, e?.message || e); }
    const semplice = rispostaComandoSemplice(cmd);
    if (semplice) voce(semplice);
    await Promise.allSettled(this._comandi(login, cmd, voce, { perConto: true }) || []);
    if (!detto) { const c = agente.confermaPer(login, msg.display || msg.user, testo); frasi.push(c); parla(c); }
    traccia();
  }

  // Pool degli ascolti live lato server. Per ogni streamer attivo che ha
  // acceso `ascoltoLive`, se è in live e siamo sotto il cap globale, avvia
  // un LiveListener che crea clip sui picchi audio. Spegne gli ascolti non
  // più desiderati, di chi non è più live, o quelli "morti" (offline/errore).
  async reconcileListeners() {
    // bot fermo: nessun ascolto deve sopravvivere
    if (!this.running) {
      for (const [login, l] of this.listeners) {
        this._spegniAscolto(login, l);
      }
      return;
    }

    // lo scudo delle risorse (docs/RISORSE.md): in rosso l'ascolto cede il posto
    if (risorse.deveCedere('ascolto')) {
      for (const [login, l] of this.listeners) this._spegniAscolto(login, l);
      if (!this._cedutoAvvisoDato) { log.warn('ascolti live fermati: il server è sotto sforzo, ripartono da soli al ritorno del verde'); this._cedutoAvvisoDato = true; }
      return;
    }
    this._cedutoAvvisoDato = false;

    const cap = config.maxListeners;

    // chi vuole essere ascoltato: attivi con impostazione ascoltoLive === true
    const vogliono = streamers.active().filter(s => s.settings?.ascoltoLive === true && canaleHa(s.login, 'voce'));
    const voglionoSet = new Set(vogliono.map(s => s.login));

    // 1) spegni gli ascolti non più desiderati o morti (offline/binario assente)
    for (const [login, l] of this.listeners) {
      if (!voglionoSet.has(login) || l.morto) {
        this._spegniAscolto(login, l);
        log.info(`ascolto live spento per #${login}`);
      }
    }

    // cap a 0 = funzione globalmente disattivata: spegni tutto e non avviare nulla
    if (cap <= 0) {
      for (const [login, l] of this.listeners) {
        this._spegniAscolto(login, l);
        log.info(`ascolto live spento per #${login} (funzione disattivata)`);
      }
      return;
    }

    // 2) avvia gli ascolti mancanti, rispettando il CAP globale
    for (const s of vogliono) {
      const login = s.login;
      const sensibilita = Number(s.settings?.ascoltoSensibilita) || 5;
      // gia' in ascolto: la sensibilita' salvata dopo la partenza vale da ora
      if (this.listeners.has(login)) { this.listeners.get(login).impostaSensibilita(sensibilita); continue; }

      // tetto raggiunto: non avviarne altri (log una sola volta)
      if (this.listeners.size >= cap) {
        if (!this._capAvvisoDato) {
          log.warn(`cap ascolti live raggiunto (${cap}): altri canali resteranno in attesa`);
          this._capAvvisoDato = true;
        }
        continue;
      }

      // è davvero in live? (l'audio esiste solo mentre trasmette)
      let live = null;
      try { live = await this.helix.getStream(login); }
      catch (e) { log.debug(`ascolto: getStream #${login} fallito:`, e?.message || e); continue; }
      if (!live) continue;
      const rendi = risorse.prova('ascolto', login);
      if (!rendi) continue;

      const listener = new LiveListener({
        login,
        sensibilita,
        onSpike: () => {
          try { this.clips?.createClip(login, 'momento saliente (audio della live)'); }
          catch (e) { log.error(`clip da ascolto #${login}:`, e?.message || e); }
        },
        log,
      });
      try {
        listener.rendi = rendi;
        listener.start();
        this.listeners.set(login, listener);
        log.info(`ascolto live avviato per #${login} (sensibilità ${sensibilita})`);
      } catch (e) {
        log.error(`avvio ascolto live #${login} fallito:`, e?.message || e);
        rendi();
      }
    }

    // tornati sotto il tetto: si potrà ri-loggare il prossimo "cap raggiunto"
    if (this.listeners.size < cap) this._capAvvisoDato = false;
  }

  _spegniAscolto(login, l) {
    try { l.stop(); } catch { /* niente */ }
    try { l.rendi?.(); } catch { /* niente */ }
    this.listeners.delete(login);
  }

  // Crea una clip a comando (usata dall'API vocale / ingresso esterno).
  async creaClip(channel, motivo) {
    return this.clips?.createClip(channel, motivo || 'comando esterno');
  }

  // eventi Twitch (follow, sub, raid, live on/off, riscatti punti)
  _onTwitchEvent(ev) {
    const { channel, type, data } = ev;
    // live on/off passano dal gestore dedicato (dedup + notifiche + modalità live)
    if (type === 'stream.online' || type === 'stream.offline') {
      this._setLive(channel, type === 'stream.online', data);
      return;
    }
    // riscatto di un premio a PUNTI CANALE: la porta di tutti i riscatti
    if (type === 'channel.channel_points_custom_reward_redemption.add') this._riscatto(channel, data);
    // Chi toglie e rimette il follow non e' un follower nuovo (features/seguiti.js):
    // il ripetuto si ferma qui, il ritorno cambia tipo prima di chiunque.
    if (type === 'channel.follow') {
      // nella lista dei follower subito, anche se ripetuto: segue adesso
      try { followerFeat.arrivato(channel, data || {}); } catch (e) { log.debug(`#${channel} lista dei follower:`, e?.message || e); }
      let come = 'nuovo';
      try { come = seguitiFeat.classifica(channel, 'twitch', data?.user_id || data?.user_login); }
      catch (e) { log.error(`#${channel} follow:`, e?.message || e); }
      if (come === 'ripetuto') { log.debug(`#${channel} follow ripetuto di ${data?.user_login || '?'}: non e' nuovo`); return; }
      if (come === 'ritorno') { this._dispatchEvent({ ...ev, type: 'channel.follow.ritorno' }); return; }
    }
    this._dispatchEvent(ev);
  }

  // UN RISCATTO DI UN PREMIO DEL CANALE, da qualunque piattaforma: Twitch, o
  // Kick tradotto nella stessa forma (eventoEsterno). Si risponde dove e'
  // successo, e il riscatto si chiude con chi premia su QUELLA piattaforma:
  // helix, o premiKick che ha la sua forma. Quello che riconosce il premio
  // (per nome o per id) non sa da dove arriva.
  _riscatto(channel, data) {
    const piattaforma = data?.piattaforma || 'twitch';
    // un premio dei colpi: il codice nel riscatto spara il colpo; un codice che
    // non vale restituisce i punti (docs/COLPI.md)
    // Un colpo pagato chiude il riscatto quando l'overlay lo mostra; uno che non
    // vale, o che adesso non si puo' consegnare, lo annulla subito.
    // Su Kick lo stesso, coi premi di Kick: il riscatto si chiude su Kick, si
    // risponde nella chat di Kick, e non si promette che i punti tornino (Kick
    // non lo documenta).
    if ((piattaforma === 'twitch' || piattaforma === 'kick') && data?.reward?.id) {
      const suKick = piattaforma === 'kick';
      const r = this.colpi?.daRiscatto(channel, { reward_id: data.reward.id, user_input: data.user_input, id: data.id, user_id: data.user_id, user_login: data.user_login || data.user_name || '', piattaforma });
      if (r && r.esito !== 'non-mio') {
        if (r.stato) Promise.resolve((suKick ? premiKick(channel) : this.helix)?.aggiornaRedemption?.(channel, data.reward.id, data.id, r.stato)).catch(() => {});
        const chi = `@${data.user_login || data.user_name || ''}`;
        const dici = suKick ? this.vocePer({ channel, piattaforma }) : (t) => this.say(channel, t);
        if (r.esito === 'sconosciuto' || r.esito === 'gia') dici(testoColpi(channel, suKick ? 'codice-kick' : 'codice', chi));
        else if (r.esito === 'fermo') dici(testoColpi(channel, suKick ? 'fermo-kick' : 'fermo', chi));
        else if (r.esito === 'servono-monete') dici(testoColpi(channel, 'misto-punti-prima', chi, { ...r, moneta: nomeMoneta(channel), comando: this.colpi.cfgDi(channel).comando }));
        else if (r.esito === 'pagato' && r.dopo) dici(testoColpi(channel, 'zaino-dentro', chi, r));
        return;
      }
    }
    const dire = this.vocePer({ channel, piattaforma });
    const premiatore = piattaforma === 'twitch' ? this.helix : (piattaforma === 'kick' ? premiKick(channel) : null);
    // quanto dura il premio: la scelta dello streamer, se no il suo nome
    let tempo = null;
    try { tempo = premiTempo.tempoDelRiscatto(channel, data); } catch (e) { log.debug(`#${channel} premio a tempo:`, e?.message || e); }
    // penitenza: vieta (o impone) una parola o una lettera allo streamer. Ha il
    // suo conto e la sua carta sull'overlay, e dura quanto dice il premio.
    let penitenza = false;
    try { penitenza = !!this.penitenze?.daRiscatto(channel, data, { secondi: tempo?.durata }); } catch (e) { log.debug(`#${channel} penitenza:`, e?.message || e); }
    // un premio che dura: prima la cosa che dura, poi effetto e messaggio (se
    // non si puo' fare, i punti tornano e non si festeggia niente)
    if (tempo && !penitenza) {
      this.premiTempo.daRiscatto(channel, data, tempo, { premiatore, avviso: (o) => this._premioRiscattato(channel, data, dire, premiatore, o) })
        .catch((e) => log.error(`#${channel} premio a tempo:`, e?.message || e));
    } else this._premioRiscattato(channel, data, dire, premiatore);
    // richiesta musicale: se il premio e' quello scelto, il testo e' la canzone
    songrequest.perRedemptionMusica(premiatore, channel, data, dire).catch(() => {});
    // contatore: riscatto → +step (annuncio + overlay OBS)
    try { contatori.perRiscatto(channel, data, dire, (p) => this.effects?.emit?.(channel, p)); } catch (e) { log.debug(`#${channel} contatore riscatto:`, e?.message || e); }
    // esplosione sul muro delle emote, se il premio e' fra quelli scelti
    try { this.muro?.suPremio(channel, data); } catch (e) { log.debug(`#${channel} muro premio:`, e?.message || e); }
  }

  // Uno spettatore ha riscattato un premio a punti canale: se è mappato a un
  // alert, lo spariamo (effetto in overlay + eventuale messaggio in chat) e
  // segniamo il riscatto come completato.
  //
  // Per un premio a tempo lo chiama premi-tempo.js quando la cosa che dura c'e'
  // gia': `chiudi` false (il riscatto lo chiude lui), `durata` per {durata} nel
  // messaggio. Ritorna { detto }: se il premio ha un messaggio suo, la frase di
  // partenza della voce non serve.
  _premioRiscattato(channel, data, dire = (t) => this.say(channel, t), premiatore = this.helix, { chiudi = true, durata = '' } = {}) {
    try {
      const rewardId = data?.reward?.id;
      if (!rewardId) return { detto: false };
      const m = pointAlerts.getByReward(channel, rewardId);
      if (!m) return { detto: false };                  // premio non nostro / non mappato
      const utente = data?.user_name || data?.user_login || 'qualcuno';
      if (m.effetto) {
        let opz = {};
        try { opz = m.opzioni ? JSON.parse(m.opzioni) : {}; } catch { opz = {}; }
        try { this.effects?.fireConOpzioni?.(channel, m.effetto, opz); } catch { /* niente */ }
      }
      if (m.suono) { try { this.effects?.firePreset?.(channel, m.suono, m.titolo, 100); } catch { /* niente */ } }
      if (m.testo) dire(String(m.testo).replace(/\{user\}/g, utente).replace(/\{durata\}/g, durata).slice(0, 400));
      // togli il riscatto dalla coda "in sospeso" (best-effort, solo premi nostri)
      if (chiudi) Promise.resolve(premiatore?.aggiornaRedemption?.(channel, rewardId, data?.id, 'FULFILLED')).catch(() => {});
      log.info(`premio punti canale «${m.titolo}» riscattato da ${utente} su #${channel}`);
      return { detto: !!m.testo };
    } catch (e) { log.error('premioRiscattato:', e?.message || e); return { detto: false }; }
  }

  // Consegna un evento a cervello + moduli + plugin (parte comune).
  //
  // Vale per ogni piattaforma (ev.piattaforma, di serie Twitch): si risponde
  // nella chat dove e' successo, e quello che parla solo con Twitch (le clip
  // della diretta di Twitch, l'anti-bot dei follow di Twitch) ascolta solo
  // Twitch.
  _dispatchEvent(ev) {
    const { channel, type, data } = ev;
    const suTwitch = !ev.piattaforma || ev.piattaforma === 'twitch';
    // IL FOLLOW SOTTO ATTACCO (docs/SCUDO.md). Lo scudo lo vede PER PRIMO: il
    // livello lo scrive prima di qualunque attesa, quindi quando torna qui il
    // follow che ha fatto scattare l'attacco e' gia' dentro. A scudo alzato il
    // follow arriva solo a lui: niente alert, voce, effetti, ringraziamenti,
    // muro, moduli, plugin, e niente riga nel rapporto e nelle statistiche (sono
    // bot, che col blocco Twitch toglie anche dal conto). Si conta
    // nell'incidente. Anche il «bentornato»: e' un follow come gli altri. E i
    // follow di Kick, con lo stesso giudizio sulle finestre di Kick (docs/SCUDO.md,
    // «Su Kick»): un attacco alza lo scudo del canale, e a scudo alzato non si
    // festeggia nessun follow, da qualunque piattaforma arrivi.
    const scudoFollow = suTwitch || ev.piattaforma === 'kick';
    if (scudoFollow && (type === 'channel.follow' || type === 'channel.follow.ritorno')) {
      if (type === 'channel.follow') {
        try { Promise.resolve(this.antibot?.onFollow(ev)).catch((e) => log.error(`#${channel} anti-bot follow:`, e?.message || e)); }
        catch (e) { log.error(`#${channel} anti-bot evento:`, e?.message || e); }
      }
      if (taciFollow(channel)) { contaTaciuto(channel); return; }
    }
    const dire = this.vocePer({ channel, piattaforma: ev.piattaforma });
    memory.logMessage(channel, '[evento]', '', rigaEvento(type, data), true);
    this.brain?.onEvent?.(ev, (text) => dire(text));
    // alert overlay (follow/sub/cheer/raid): notifica animata + suono
    try { this.alerts?.onEvent(ev); } catch (e) { log.debug(`#${channel} alert evento:`, e?.message || e); }
    // lo Studio rilegge l'attivita': qui passa solo il cenno, senza nomi
    this.effects?.emit?.(channel, { tipo: 'attivita' });
    // il muro delle emote esplode per gli eventi che lo streamer ha scelto
    this.muro?.suEvento(ev).catch((e) => log.debug(`#${channel} muro evento:`, e?.message || e));
    // clip automatiche: sub/bit/raid sono momenti forti (le clip li "sentono")
    if (suTwitch) { try { this.clips?.onEvent(ev); } catch (e) { log.debug(`#${channel} clip evento:`, e?.message || e); } }
    // la classifica dei Bit tenuta in memoria non vale piu': un cheer e' l'unico
    // momento in cui puo' essere cambiata, quindi e' l'unico in cui vale la pena
    // richiederla. Cosi' chi scrive «!bit» appena dopo si vede gia' dentro.
    if (type === 'channel.cheer') { try { bit.scorda(channel); this._classificaBitInScena(channel); } catch { /* niente */ } }
    if (suTwitch && type === 'channel.cheer') {
      try {
        const r = this.colpi?.daCheer(channel, { ...data, evento: ev.id || '' }) || {};
        if (r.esito === 'pochi') this.say(channel, testoColpi(channel, 'pochi', `@${data.user_login || ''}`, r));
        else if (r.esito === 'pagato' && r.inCoda) this.say(channel, testoColpi(channel, 'coda', `@${data.user_login || ''}`, r));
        else if (r.esito === 'pagato' && r.dopo) this.say(channel, testoColpi(channel, 'zaino-dentro', `@${data.user_login || ''}`, r));
        else if (r.esito === 'servono-monete') this.say(channel, testoColpi(channel, 'misto-bit-prima', `@${data.user_login || ''}`, { ...r, moneta: nomeMoneta(channel), comando: this.colpi.cfgDi(channel).comando }));
        else if (r.fuoriPorta) this._ricordaPorta(channel, { piattaforma: 'twitch', id: data.user_id, user: data.user_login }, (t) => this.say(channel, t));
      } catch (e) { log.debug(`#${channel} colpo dal cheer:`, e?.message || e); }
    }
    // I KICKS (docs/COLPI.md, «Su Kick»): il regalo col codice paga il colpo come un
    // cheer, e quello che avanza diventa Kicks da spendere; si risponde in chat di Kick
    if (ev.piattaforma === 'kick' && type === 'kicks.gifted') {
      try {
        const r = this.colpi?.daKicks(channel, { kicks: data.kicks, message: data.message, user_login: data.user_login, user_id: data.is_anonymous ? '' : data.user_id, evento: data.evento }) || {};
        const chi = `@${data.user_login || ''}`;
        if (r.esito === 'pochi') dire(testoColpi(channel, 'pochi-kicks', chi, r));
        else if (r.esito === 'pagato' && r.inCoda) dire(testoColpi(channel, 'coda-kicks', chi, r));
        else if (r.esito === 'pagato' && r.dopo) dire(testoColpi(channel, 'zaino-dentro', chi, r));
        else if (r.esito === 'servono-monete') dire(testoColpi(channel, 'misto-kicks-prima', chi, { ...r, moneta: nomeMoneta(channel), comando: this.colpi.cfgDi(channel).comando }));
        else if (r.fuoriPorta) this._ricordaPorta(channel, { piattaforma: 'kick', id: data.user_id, user: data.user_login }, dire);
      } catch (e) { log.debug(`#${channel} colpo dai Kicks:`, e?.message || e); }
    }
    // le monete degli eventi (docs/ECONOMIA.md, «Gli eventi»): solo su Twitch, e
    // un follow sotto attacco e' gia' uscito in cima
    if (suTwitch) { try { economia.dagliEventi(channel, type, data); } catch (e) { log.debug(`#${channel} monete dell'evento:`, e?.message || e); } }
    // anti-bot: l'hate-raid. I follow li ha gia' visti, in cima.
    try {
      if (suTwitch && type === 'channel.raid') this.antibot?.onRaid(ev);
    } catch (e) { log.error(`#${channel} anti-bot evento:`, e?.message || e); }
    if (type === 'channel.raid') { this._bossDelRaid(channel, data); this._arenaDelRaid(channel, data); }
    // moduli: automazioni con trigger 'evento' (follow, sub, raid, cheer, ...)
    try { this.modules?.onEvent(ev, (t) => dire(t)); }
    catch (e) { log.error(`#${channel} moduli evento:`, e?.message || e); }
    // la pubblicità che comincia: il messaggio di adesso, e la scadenza del
    // conto per quello di dopo — che è l'unico modo di saperlo, perché un
    // evento di fine Twitch non ce l'ha.
    if (type === 'channel.ad_break.begin') {
      this._pubblicitaPartita(channel, data).catch((e) => log.debug(`#${channel} pubblicità:`, e?.message || e));
    }
    // plugin operatore (opzionali)
    try { this.bus?.emit('event', ev); } catch (e) { log.debug('bus event:', e?.message || e); }
  }

  // LA CLASSIFICA DEI BIT IN SCENA, spinta quando cambia — cioe' quando passa un
  // cheer, l'unico momento in cui puo' essere cambiata. L'overlay se la chiede
  // una volta al caricamento, poi resta fermo ad ascoltare: nessuno interroga
  // Twitch a tempo per una cosa che per ore non si muove.
  //
  // Se non c'e' nessuna fonte OBS collegata non si chiede niente: sarebbe una
  // chiamata a Twitch per una scena che nessuno sta guardando. E un «non lo so»
  // non si manda: l'overlay terrebbe le righe di prima, che e' la cosa giusta.
  _classificaBitInScena(channel) {
    const cfg = streamers.get(channel)?.settings?.overlayBit;
    if (!cfg?.attivo || !this.effects?.hasClients?.(channel)) return;
    bit.classifica(this.helix, channel, { periodo: cfg.periodo || 'month' })
      .then((righe) => { if (righe) this.effects?.emit?.(channel, { tipo: 'bit', righe: righe.slice(0, 10) }); })
      .catch(() => { /* alla prossima */ });
  }

  // CHI E' IN ONDA, SCRITTO FUORI DAL PROCESSO (data/.in-onda). Lo legge
  // server/aggiorna.sh prima di riavviare: un riavvio in piena diretta ferma per
  // qualche secondo chat, avvisi e overlay a chi sta trasmettendo, e quello che
  // succede in quei secondi si perde. Si riscrive a ogni cambio e all'avvio, cosi'
  // il file dice sempre quello che sa il processo che gira, non uno morto prima.
  // Il file e' di src/in-onda.js, che ci mette anche le dirette dello Studio:
  // qui si dichiara la fonte delle piattaforme, e poi si dice quando cambia.
  // Il bot lavora su una diretta se un overlay del canale e' aperto, se ne
  // ascolta la voce, o se e' nella sua chat (l'unita' di Twitch, la chat di
  // YouTube, Kick collegato col bot al lavoro) e nelle ultime ore ci ha fatto
  // qualcosa: parlato o moderato. Solo queste un riavvio le disturba. Collegato
  // alla chat non basta: chi si registra ha il bot acceso anche se non lo usa
  // mai, e trasmettendo non deve tenere fermo un aggiornamento.
  // Torna il motivo ('overlay', 'voce', 'chat'), che il pannello dell'admin
  // mostra accanto al canale che si aspetta, o niente.
  _lavoraSu(ch) {
    const c = String(ch || '').toLowerCase();
    if (!c) return '';
    try { if (this.effects?.collegati?.(c) > 0) return 'overlay'; } catch { /* senza overlay si guarda il resto */ }
    if (this.listeners.has(c)) return 'voce';
    if (!inOnda.haLavorato(c)) return '';
    if (this.units.has(c) || this.chatYT?.giri?.has?.(c)) return 'chat';
    const s = streamers.get(c);
    if (!s) return '';
    try { return kickCollegati().some((x) => String(x).toLowerCase() === c) && alLavoro(s, { inDiretta: true }) ? 'chat' : ''; } catch { return ''; }
  }

  _scriviInOnda() {
    if (!this._fonteInOnda) {
      this._fonteInOnda = true;
      inOnda.fonte('piattaforme', () => {
        const canali = new Set([...this._liveState].filter(([c, v]) => v === true && this._lavoraSu(c)).map(([c]) => c));
        for (const p of PIATTAFORME_ALTRE) for (const r of statoVivo.tutti('diretta:' + p)) if (r.dato?.live === true && this._lavoraSu(r.channel)) canali.add(r.channel);
        return canali;
      });
      return;
    }
    inOnda.cambiato();
  }

  // Fonte UNICA di verità per lo stato live/offline (arriva sia da EventSub,
  // istantaneo, sia dal watcher, che copre anche chi non è connesso in chat —
  // es. modalità "quando live" con bot ancora offline). Idempotente: reagisce
  // solo ai VERI cambi di stato, così non si notifica due volte.
  //
  // Le due fonti non valgono uguale (stream/stato-diretta.js): il giro chiede a
  // /streams, che una diretta nuova la vede in ritardo, quindi un suo «non
  // c'e'» chiude solo se ripetuto e lontano dall'ultimo «c'e'». Prima chiudeva
  // subito: la diretta appena cominciata «finiva» al primo giro e ripartiva al
  // secondo, con due avvisi e un rapporto vuoto in mezzo.
  _setLive(login, isLive, data, fonte = 'evento', piattaforma = 'twitch') {
    const ch = String(login || '').toLowerCase();
    if (!ch) return;
    if (piattaforma !== 'twitch') return this._setLiveAltrove(ch, piattaforma, isLive, data, fonte);
    const stato = dopoSegnale(this._statoDiretta.get(ch), { live: !!isLive, fonte, ora: Date.now() });
    this._statoDiretta.set(ch, stato);
    isLive = stato.live;
    const prev = this._liveState.get(ch);
    if (prev === isLive) return;                 // nessun cambiamento: stop
    this._liveState.set(ch, isLive);
    this._scriviInOnda();
    // riconcilia le unità: la modalità "quando live" entra/esce col live
    this.syncChannels().catch(() => {});
    // LA DIRETTA E' UN FATTO, L'ANNUNCIO E' UNA TRANSIZIONE: due cose diverse, e
    // per un po' le ha decise la stessa riga. Al primo rilevamento si usciva
    // subito — giusto per non gridare «è live!» quando il bot riparte a diretta
    // in corso, sbagliato per la serata, che resta aperta lo stesso.
    //
    // Si vedeva, ed era peggio di un dettaglio: mentre eri in onda la scheda dei
    // numeri diceva zero minuti e zero picco, e una diretta che finiva dopo un
    // riavvio non lasciava NESSUN rapporto — alla chiusura non c'era niente da
    // chiudere, e quella serata spariva. Percio' la contabilità si fa sempre, e
    // prima: aprirla due volte non la ricomincia.
    const altrove = this._inOndaAltrove(ch).length > 0;
    const ripresa = isLive && (altrove ? this._piattaformaRiparte(ch, 'twitch') : this._attivitaRiparte(ch));
    const taci = ripresa && !rapporto.cfg(ch).riannuncia;   // una ripartenza dentro l'attività non si riannuncia, salvo che lo streamer lo voglia
    if (taci && data?.id) dirette.segna(ch, 'twitch', String(data.id));   // ha un id nuovo: nemmeno un riavvio la deve annunciare
    if (isLive) rapporto.apri(ch, { inizio: Date.parse(data?.started_at) || 0, piattaforma: 'twitch' });
    // Primo rilevamento (bot appena avviato): NON è una transizione vera, e
    // gli eventi della diretta (alert, overlay, storia) non ripartono. L'AVVISO
    // invece si deve a chi segue: se il bot era fermo quando la diretta e'
    // cominciata, nessuno l'ha mandato. Il ricordo delle dirette annunciate sta
    // su disco (dirette.gia, per id): quella gia' annunciata non riparte, quella
    // mai annunciata parte adesso. Senza l'id della diretta non si puo' sapere,
    // e allora si tace: meglio un avviso in meno che uno doppio.
    if (prev === undefined) {
      if (isLive && !taci) this._annunciaTwitch(ch, data, { soloConId: true }).catch((e) => log.error(`avviso live dopo il riavvio #${ch}:`, e?.message || e));
      return;
    }
    const ev = { channel: ch, type: isLive ? 'stream.online' : 'stream.offline', data: data || {} };
    this._dispatchEvent(ev);
    if (isLive) {
      if (!taci) {
        this._annunciaTwitch(ch, data).catch((e) => log.error(`avviso live #${ch}:`, e?.message || e));
      }
      this._storiaDellaDiretta(ch, ripresa && !taci);
      if (!ripresa && !altrove) this._reagisciAllaDiretta(ch, true);   // lei se ne accorge e ti scrive
    } else {
      // l'attività finisce con l'ultima piattaforma, non con Twitch
      rapporto.chiudiPiattaforma(ch, 'twitch');
      if (altrove) this._piattaformaFerma(ch, 'twitch');
      else this._attivitaFerma(ch);
    }
  }

  // LA DIRETTA FUORI DA TWITCH (docs/PIATTAFORME.md, «La diretta su Kick»).
  //
  // Ogni piattaforma ha la sua diretta, e passa dalla STESSA regola di Twitch
  // (stream/stato-diretta.js): l'evento conta subito, il giro chiude solo se
  // non la vede due volte di fila e da piu' di cinque minuti. Lo stato si tiene
  // fra gli stati vivi del canale, quindi un riavvio a diretta in corso non la
  // ricomincia e non la riannuncia: il «prima» e' quello sul disco, non quello
  // della memoria appena nata.
  //
  // La SERATA e' del canale: si apre col primo «in onda», di qualunque
  // piattaforma, e il rapporto si chiude con l'ultimo «fine».
  _inOndaAltrove(ch) {
    return PIATTAFORME_ALTRE.filter((p) => this.inDirettaSu(ch, p));
  }
  // In onda adesso, su una piattaforma qualunque: e' la serata del canale.
  inOnda(login) {
    const ch = String(login || '').toLowerCase();
    return this._liveState?.get(ch) === true || this._inOndaAltrove(ch).length > 0;
  }
  async _setLiveAltrove(ch, p, isLive, data, fonte) {
    const piattaforma = String(p || '').toLowerCase();
    if (!PIATTAFORME_ALTRE.includes(piattaforma)) return;
    const mappa = this._statoDiretta || (this._statoDiretta = new Map());
    const chiave = ch + '|' + piattaforma;
    const scritto = statoVivo.leggi(ch, 'diretta:' + piattaforma);
    const eraLive = scritto?.live === true;
    const prima = mappa.get(chiave) || (eraLive ? { live: true, visto: Date.now(), assenze: 0 } : undefined);
    const stato = dopoSegnale(prima, { live: !!isLive, fonte, ora: Date.now() });
    mappa.set(chiave, stato);
    const inizio = Number(data?.inizio) || Number(scritto?.da) || 0;
    if (stato.live === eraLive) {
      // nessun cambio: la serata pero' c'e' (anche dopo un riavvio, che la
      // sessione in memoria l'ha persa), e aprirla due volte non la ricomincia
      if (stato.live) rapporto.apri(ch, { inizio, piattaforma });
      // la fine detta dalla piattaforma chiude quello che di lei e' rimasto
      // aperto anche se qui non risultava in onda: chiudere due volte non
      // costa niente, un avviso «e' in diretta» lasciato aperto si'
      // (non durante l'attesa di un'attività: lì l'avviso resta su per chi arriva)
      else if (fonte === 'evento' && !rapporto.inPausa(ch)) await this._chiudiAvvisiAltrove(ch, piattaforma);
      return;
    }
    const serataPrima = this._liveState?.get(ch) === true || this._inOndaAltrove(ch).length > 0;
    if (stato.live) {
      const da = inizio || Date.now();
      statoVivo.scrivi(ch, 'diretta:' + piattaforma, { live: true, da });
      this._scriviInOnda();
      const ripresa = serataPrima ? this._piattaformaRiparte(ch, piattaforma) : this._attivitaRiparte(ch);
      const annuncia = !ripresa || rapporto.cfg(ch).riannuncia;
      rapporto.apri(ch, { inizio: da, piattaforma });
      // l'id della diretta e' il suo inizio: l'evento e il giro dicono lo
      // stesso, e lo stesso avviso non parte due volte
      if (annuncia) try {
        const d = avvisi.diretta({ piattaforma, login: ch, titolo: data?.titolo || '', id: String(inizio || data?.titolo || da) });
        if (d) await this.annunciaDiretta(d);
      } catch (e) { log.error(`avviso live ${piattaforma} #${ch}:`, e?.message || e); }
      this._storiaDellaDiretta(ch, ripresa && annuncia);
      if (!serataPrima && !ripresa) this._reagisciAllaDiretta(ch, true);
      return;
    }
    statoVivo.togli(ch, 'diretta:' + piattaforma);
    this._scriviInOnda();
    rapporto.chiudiPiattaforma(ch, piattaforma);
    if (this.inOnda(ch)) await this._piattaformaFerma(ch, piattaforma);
    else await this._attivitaFerma(ch);
  }
  async _chiudiAvvisiAltrove(ch, piattaforma) {
    try {
      dirette.dimentica(ch, piattaforma);
      await this._chiudiTelegramDi(ch, piattaforma);
      await this._chiudiDiscord(ch, ch, piattaforma);
    } catch (e) { log.error(`fine live ${piattaforma} #${ch}:`, e?.message || e); }
  }

  // IL GIRO DI KICK: ogni due minuti, per ogni canale con Kick collegato, lo
  // stato del canale su Kick (kick/api.js, statoCanale). E' la seconda fonte
  // della diretta, come /streams per Twitch: un evento perso non lascia una
  // diretta aperta, o chiusa, per sempre. E porta gli spettatori, che negli
  // eventi non ci sono: senza, una serata su Kick non avrebbe ne' picco ne'
  // media.
  async _giroKick() {
    if (this._giroKickInCorso) return;
    this._giroKickInCorso = true;
    try {
      for (const login of kickCollegati()) {
        if (!streamers.get(login)) continue;
        try {
          this._allineaEventiKick(login);
          const c = await statoKick(login);
          if (!c.ok) continue;
          this._vistaKick(login, { live: c.live, spettatori: c.spettatori, titolo: c.titolo, categoria: c.categoria, slug: c.slug, inizio: c.inizio }, { conta: false });
          await this._setLiveAltrove(login, 'kick', c.live, { inizio: c.inizio, titolo: c.titolo }, 'giro');
          if (c.live) this._vistaKick(login, { spettatori: c.spettatori });
        } catch (e) { log.debug(`#${login} giro di Kick:`, e?.message || e); }
      }
    } finally { this._giroKickInCorso = false; }
  }
  // GLI EVENTI DI KICK ALLINEATI ALL'ELENCO DI ADESSO (kick/api.js,
  // allineaIscrizioni): una volta per canale da quando il bot e' partito, e se
  // non riesce si riprova fra un'ora, non a ogni giro.
  _allineaEventiKick(login) {
    if (!this._kickAllineati) this._kickAllineati = new Map();
    const prima = this._kickAllineati.get(login);
    if (prima === true || (prima && Date.now() - prima < 3_600_000)) return;
    this._kickAllineati.set(login, Date.now());
    allineaKick(login).then((r) => {
      if (!r.ok) { log.warn(`#${login} eventi di Kick da allineare: ${r.errore}`); return; }
      this._kickAllineati.set(login, true);
      if (r.aggiunti.length) log.info(`#${login} eventi di Kick aggiunti: ${r.aggiunti.join(', ')}`);
    }).catch((e) => log.debug(`#${login} allineamento eventi Kick:`, e?.message || e));
  }

  // Quello che il giro di Kick ha visto per ultimo (per la vetrina e la scheda).
  kickVisto(login) { return this._kickVisto?.get(String(login || '').toLowerCase()) || null; }

  // LA VISTA DELLA DIRETTA SU KICK, in un posto solo: la aggiorna il giro ogni
  // due minuti e l'evento dei metadati appena lo streamer cambia titolo o
  // categoria. Si fonde con quello che si sapeva (l'evento non porta gli
  // spettatori), e a diretta in corso va al rapporto e al cervello, se Twitch
  // non gli da' gia' la sua. `conta: false`: si ricorda e basta (il giro, prima
  // di sapere se la diretta e' aperta).
  _vistaKick(login, nuovo, { conta = true } = {}) {
    if (!this._kickVisto) this._kickVisto = new Map();
    const v = { ...(this._kickVisto.get(login) || {}) };
    for (const [k, x] of Object.entries(nuovo || {})) if (x !== undefined) v[k] = x;
    v.ts = Date.now();
    this._kickVisto.set(login, v);
    if (!conta || !v.live) return v;
    // al rapporto va un giro solo quando c'e' il numero: l'evento dei metadati
    // non lo porta, e un giro in piu' peserebbe la categoria due volte
    if (nuovo.spettatori !== undefined) rapporto.osservaGiro(login, { piattaforma: 'kick', spettatori: nuovo.spettatori, categoria: v.categoria || '' });
    if (this._liveState.get(login) !== true) {
      const min = v.inizio ? Math.max(0, Math.floor((Date.now() - v.inizio) / 60_000)) : 0;
      memory.setStreamContext(login, `In live su Kick, ${v.categoria || 'senza categoria'}: "${v.titolo || ''}" con ${v.spettatori ?? 0} spettatori da ${Math.floor(min / 60)}h ${min % 60}m`);
    }
    return v;
  }

  // LA STORIA DI INSTAGRAM DELLA DIRETTA (docs/GRAFICHE.md). Parte al passaggio in
  // onda, e finche' si e' in onda il giro la fa se manca: se deve uscire, se e'
  // gia' uscita o quando riprovare lo sa il modulo. `daCapo`: e' una ripartenza,
  // e lo streamer vuole che si annunci.
  async _storiaDellaDiretta(login, daCapo = false) {
    try {
      const inizio = rapporto.inOndaAdesso().find((x) => x.canale === login)?.inizio;
      if (!inizio) return;
      const r = await storiaIg.storiaDellaDiretta(login, { inizio, daCapo });
      if (!r.fatto || r.ok) return;
      log.warn(`#${login} storia della diretta non partita: ${r.errore}`);
      const conf = tgConf.get(login);
      if (r.dillo && conf?.token && conf.owner_tg_id && (conf.dm_modo || 'me') !== 'off') {
        const testo = `La storia di Instagram della diretta non è partita: ${telegram.escHtml(r.errore)}. Il riquadro della storia, nelle Grafiche, dice come rimediare.`;
        await telegram.inviaMessaggio(conf.token, conf.owner_tg_id, testo, { anteprima: false }).catch(() => {});
      }
    } catch (e) { log.error(`storia della diretta #${login}:`, e?.message || e); }
  }
  _giroStorie() { for (const { canale } of rapporto.inOndaAdesso()) this._storiaDellaDiretta(canale); }

  // GLI AVVISI DELLO SCUDO (docs/INCIDENTI.md, «Gli avvisi»). Nel sito c'e'
  // sempre: il puntino sulla scheda «Gli attacchi» lo calcola il server dagli
  // incidenti. Qui si manda quello che esce dal sito, secondo le scelte dello
  // streamer: dal livello che ha scelto in su, una volta per gradino per
  // attacco, in privato su Telegram e per mail. I raid grandi a parte.
  async _avvisoScudo(login, a = {}) {
    const cfg = this.antibot?.cfg?.(login) || {};
    const av = rapportoAttacco.avvisiDi(cfg);
    if (a.tipo === 'raid') { if (!av.raid) return; }
    else {
      const i = incidenteAperto(login);
      if (!rapportoAttacco.devoAvvisare({ livello: a.livello, soglia: av.soglia, giaAvvisato: i?.avvisato })) return;
      if (i) segnaAvvisato(login, a.livello);
    }
    const lingua = linguaChat(login);
    const link = `${config.baseUrl.replace(/\/$/, '')}/#attacchi`;
    const conf = tgConf.get(login);
    if (av.telegram && conf?.token && conf.owner_tg_id && (conf.dm_modo || 'me') !== 'off') {
      await telegram.inviaMessaggio(conf.token, conf.owner_tg_id, rapportoAttacco.testoAvviso(a, { lingua, link }), { anteprima: false }).catch(() => {});
    }
    const pst = postaStreamer.get(login);
    if (av.mail && pst?.confermata && pst.email && posta.attiva()) {
      const testo = rapportoAttacco.testoAvviso(a, { lingua, link }).replace(/<[^>]+>/g, '');
      await posta.invia({ a: pst.email, oggetto: testo.split('\n')[0].replace(/^🛡️\s*/, ''), testo }).catch((e) => log.warn(`#${login} avviso dello scudo via mail:`, e?.message || e));
    }
  }

  // IL RAPPORTO DELL'ATTACCO, a attacco finito: resta sempre nella scheda «Gli
  // attacchi»; esce in privato solo se l'attacco e' arrivato alla soglia scelta
  // (uno «sto guardando» di due minuti non merita un messaggio) e solo dove lo
  // streamer l'ha chiesto.
  async _rapportoAttacco(login, id) {
    const i = unIncidente(id);
    if (!i) return;
    const cfg = this.antibot?.cfg?.(login) || {};
    const av = rapportoAttacco.avvisiDi(cfg);
    if (!rapportoAttacco.meritaRapporto(i, av.soglia)) return;
    const r = rapportoAttacco.rapportoAttacco(i, { registro: registroDi(login, id) });
    const lingua = linguaChat(login);
    const link = `${config.baseUrl.replace(/\/$/, '')}/#attacchi`;
    const conf = tgConf.get(login);
    if (av.rapportoTelegram && conf?.token && conf.owner_tg_id && (conf.dm_modo || 'me') !== 'off') {
      const ok = await telegram.inviaMessaggio(conf.token, conf.owner_tg_id, rapportoAttacco.testoRapporto(r, { lingua, link }), { anteprima: false }).catch(() => null);
      if (ok?.ok) segnaRapporto(id, 'telegram');
    }
    const pst = postaStreamer.get(login);
    if (av.rapportoMail && pst?.confermata && pst.email && posta.attiva()) {
      const display = streamers.get(login)?.display || login;
      const codice = posta.codiceDi(login);
      await posta.invia({
        a: pst.email, oggetto: rapportoAttacco.oggettoRapporto(r, lingua),
        testo: rapportoAttacco.testoPianoRapporto(r, { lingua, link, codice }),
        html: rapportoAttacco.htmlRapporto(r, { lingua, link, display, codice }),
      }).then(() => segnaRapporto(id, 'mail')).catch((e) => log.warn(`#${login} rapporto dell'attacco via mail:`, e?.message || e));
    }
  }

  // A diretta finita, il rapporto in privato: numeri, non aggettivi. Solo se lo
  // streamer lo vuole e ha collegato la chat privata. Il rapporto e' suo, e
  // stare zitti quando non lo vuole vale quanto scrivere quando lo vuole.
  async _rapportoDiretta(login) {
    try {
      const chiuso = rapporto.chiudi(login);
      if (!chiuso) return false;
      // sotto la soglia e' una prova: niente rapporto, e nemmeno una diretta
      if (chiuso.durataMs < rapporto.cfg(login).minimoMin * 60_000) return false;
      const dati = { ...chiuso, ...rapporto.raccogli(login, chiuso) };
      // COSA C'ERA DENTRO QUELLE CLIP. Di nostro sappiamo solo perche' le abbiamo
      // fatte; il titolo, la durata e l'anteprima li fa nascere Twitch dopo, e si
      // chiedono. Una volta sola, per tutte insieme, e QUI: il rapporto si scrive
      // una volta e da li' in poi lo rileggono il pannello, la mail e Telegram.
      //
      // Best-effort per forza: se Twitch non risponde il rapporto si salva lo
      // stesso, con i titoli che aveva prima. Un rapporto senza titoli e' peggio
      // di uno con; un rapporto che non si salva e' peggio di tutti e due.
      try {
        const ids = (dati.clipElenco || []).map((c) => c?.id).filter(Boolean);
        if (ids.length) dati.clipElenco = rapporto.unisciClip(dati.clipElenco, await this.helix.dettagliClip(ids));
      } catch (e) { log.debug(`#${login} titoli delle clip:`, e?.message || e); }
      // il rapporto resta sempre, nella scheda Dirette: i canali sono in piu'
      const id = rapporti.salva(login, { inizio: chiuso.inizio, fine: chiuso.fine, dati });
      const c = rapporto.cfg(login);
      const conf = tgConf.get(login);
      if (c.telegram && conf?.token && conf.owner_tg_id && (conf.dm_modo || 'me') !== 'off') {
        telegram.inviaMessaggio(conf.token, conf.owner_tg_id, rapporto.testo(dati), { anteprima: false })
          .then(() => rapporti.segnaInviato(id, 'telegram'))
          .catch((e) => log.debug(`#${login} rapporto su Telegram:`, e?.message || e));
      }
      const pst = postaStreamer.get(login);
      if (c.mail && pst?.confermata && pst.email && posta.attiva()) {
        const display = streamers.get(login)?.display || login;
        const codice = posta.codiceDi(login);
        posta.invia({ a: pst.email, oggetto: rapporto.oggetto(dati), testo: rapporto.testoPiano(dati, { codice }), html: rapporto.html(dati, { display, codice }) })
          .then(() => rapporti.segnaInviato(id, 'mail'))
          .catch((e) => log.warn(`#${login} rapporto via mail:`, e?.message || e));
      }
      return true;
    } catch (e) { log.debug(`#${login} rapporto:`, e?.message || e); return false; }
  }

  // A ATTIVITA' FINITA (docs/RAPPORTO.md). Spenta l'ultima piattaforma, in
  // modalità «attivita» si aspetta: gli avvisi «è live» restano su, e rapporto,
  // premi VIP e «com'è andata» partono allo scadere dell'attesa. Una ripartenza
  // prima dello scadere e' la stessa attività.
  _attivitaFerma(ch) {
    for (const p of this._spenteDi(ch)) this._smettiDiAspettare(ch, p);
    if (rapporto.cfg(ch).quando === 'avvio' || !rapporto.sospendi(ch)) return this._fineAttivita(ch);
    this._svegliaAttivita(ch);
  }
  _svegliaAttivita(ch) {
    clearTimeout(this._sveglieAttivita.get(ch));
    const quando = rapporto.scadenza(ch);
    if (!quando) return this._sveglieAttivita.delete(ch);
    const t = setTimeout(() => {
      this._sveglieAttivita.delete(ch);
      if (!rapporto.inPausa(ch)) return;
      if (rapporto.scaduta(ch)) this._fineAttivita(ch); else this._svegliaAttivita(ch);
    }, Math.max(0, quando - Date.now()) + 1000);
    t.unref?.();
    this._sveglieAttivita.set(ch, t);
  }
  // Prima di riaprire: in pausa e' una ripartenza, salvo che l'attesa sia
  // scaduta e la sveglia non sia ancora suonata; allora si chiude adesso.
  _attivitaRiparte(ch) {
    if (!rapporto.inPausa(ch)) return false;
    if (rapporto.scaduta(ch)) { this._fineAttivita(ch); return false; }
    if (rapporto.cfg(ch).riannuncia) this._chiudiAvvisiSpenti(ch).catch(() => {});
    else for (const p of this._spenteDi(ch)) if (rapporto.scadenzaDi(ch, p)) this._piattaformaFerma(ch, p);
    return true;
  }
  // UNA CADE E LE ALTRE NO. La regola e' quella della pausa: il suo avviso resta
  // su per chi arriva, e si toglie solo se non torna in tempo. Prima si toglieva
  // subito e a ogni riattacco ne partiva uno nuovo, con la linea che ballava uno
  // al minuto. Quando si fermano tutte decide l'attività, e queste sveglie
  // tacciono; chi manca ancora quando lei riparte ritrova la sua.
  _chiudiAvvisiDi(ch, p) { return p === 'twitch' ? this._chiudiAvvisi(ch) : this._chiudiAvvisiAltrove(ch, p); }
  _spenteDi(ch) { return ['twitch', ...PIATTAFORME_ALTRE].filter((p) => (p === 'twitch' ? this._liveState.get(ch) !== true : !this.inDirettaSu(ch, p))); }
  _smettiDiAspettare(ch, p) {
    clearTimeout(this._sveglieAttivita.get(ch + '|' + p));
    return this._sveglieAttivita.delete(ch + '|' + p);
  }
  _piattaformaFerma(ch, p) {
    this._smettiDiAspettare(ch, p);
    const quando = rapporto.scadenzaDi(ch, p);
    if (!quando) return this._chiudiAvvisiDi(ch, p);
    const t = setTimeout(() => {
      if (this._smettiDiAspettare(ch, p) && this._spenteDi(ch).includes(p)) this._chiudiAvvisiDi(ch, p);
    }, Math.max(0, quando - Date.now()) + 1000);
    t.unref?.();
    this._sveglieAttivita.set(ch + '|' + p, t);
  }
  _piattaformaRiparte(ch, p) {
    const tornata = rapporto.tornata(ch, p);
    if (this._smettiDiAspettare(ch, p) && (!tornata || rapporto.cfg(ch).riannuncia)) this._chiudiAvvisiDi(ch, p);
    return tornata;
  }
  // Non lancia mai: parte senza che nessuno la aspetti, e un suo errore non
  // deve fermare il resto di quello che succede quando una diretta finisce.
  async _fineAttivita(ch) {
    try {
      clearTimeout(this._sveglieAttivita.get(ch));
      this._sveglieAttivita.delete(ch);
      bolle.fineLive(ch, streamers.get(ch)?.settings?.bollaFine);   // docs/BOLLA.md, «Si apre da sola»
      const scritto = this._rapportoDiretta(ch);   // chiude la sessione subito, prima di ogni attesa
      await this._chiudiAvvisiSpenti(ch);
      if (await scritto) {
        this._scalaVipDiretta(ch);
        this._reagisciAllaDiretta(ch, false);
      }
    } catch (e) { log.error(`fine attività #${ch}:`, e?.message || e); }
  }
  // Gli avvisi delle piattaforme spente; chiudere due volte non costa niente.
  async _chiudiAvvisiSpenti(ch) {
    if (this._liveState.get(ch) !== true) await this._chiudiAvvisi(ch);
    for (const p of PIATTAFORME_ALTRE) if (!this.inDirettaSu(ch, p)) await this._chiudiAvvisiAltrove(ch, p);
  }

  // Consapevolezza: quando parti/finisci la diretta, LEI se ne accorge e ti scrive
  // in privato di sua iniziativa (reazione affettuosa, non l'avviso automatico del
  // gruppo). Gated come la proattività; niente guardia notturna qui (sei sveglio,
  // hai appena streammato). Evita doppioni aggiornando il timer proattivo.
  _reagisciAllaDiretta(login, isLive) {
    try {
      const s = streamers.get(login);
      if (s?.settings?.iaLocale === false || s?.settings?.proattivoTg === false) return;
      const conf = tgConf.get(login);
      if (!conf?.token || !conf.owner_tg_id || (conf.dm_modo || 'me') === 'off') return;
      const spunto = isLive
        ? 'lui è appena andato in diretta ora: reagisci con affetto/entusiasmo e chiedigli come si sente'
        : 'lui ha appena finito la diretta: reagisci con calore e chiedigli com\'è andata';
      this._tgProattivoUltimo?.set(login, Date.now());
      this.brain?.messaggioProattivo(login, { nome: conf.owner_tg_nome || '', spunto })
        .then((t) => { if (t) telegram.inviaMessaggio(conf.token, conf.owner_tg_id, t).catch(() => {}); })
        .catch(() => {});
    } catch (e) { log.debug('reagisciAllaDiretta:', e?.message || e); }
  }

  // Manda la notifica Telegram "è live" nel gruppo dello streamer, se ha
  // configurato e acceso le notifiche. Anti-doppioni sull'id della live.
  // ANNUNCIO «È LIVE», una strada sola per tutte le piattaforme.
  // Chi chiama passa una diretta (piattaforma, titolo, link, id) e non deve
  // sapere niente di Telegram o Discord; Telegram e Discord non devono sapere
  // niente di Twitch o Kick. In mezzo c'e' solo questo.
  async annunciaDiretta(d) {
    if (!d?.login) return { inviati: 0 };
    const { login, piattaforma } = d;
    if (!canaleHa(login, 'notifiche')) return { inviati: 0, piano: false };
    // Anti-doppioni PER PIATTAFORMA: si puo' essere live su Twitch e su Kick
    // insieme, e un ricordo solo cancellerebbe l'altro.
    if (d.id && dirette.gia(login, piattaforma, d.id)) return { inviati: 0, gia: true };

    const s = streamers.get(login);
    const conNome = { ...d, display: d.display || s?.display || login };
    const { inviati } = await this._diffondi(login, avvisi.eventoDi(piattaforma), login, conNome, {
      chiudi: true,
      messaggioTg: piattaforma === 'twitch' ? (tgConf.get(login)?.messaggio || '') : '',
    });

    if (inviati && d.id) dirette.segna(login, piattaforma, d.id);
    return { inviati };
  }

  // UN AVVISO, TUTTI I TRASPORTI.
  //
  // Chi scopre la notizia dice COSA e' successo e DI CHI; dove finisce lo decide
  // la matrice, e la decide una volta sola. Prima ogni scopritore si portava
  // dietro il proprio giro di Telegram, e Discord veniva servito a parte con una
  // destinazione sola: cosi' «il post nuovo su Instagram» sapeva arrivare a un
  // topic e non sapeva arrivare a un canale, senza che nessun errore lo dicesse.
  async _diffondi(login, evento, chi, d, { chiudi = false, messaggioTg = '' } = {}) {
    let inviati = 0;
    // LA RIGA DELLA VOCE, una per avviso: la stessa a Telegram e a Discord, e
    // il giro delle frasi del canale avanza una volta sola. Parla il canale che
    // manda l'avviso, anche quando la diretta e' di un altro.
    const conVoce = { ...d, lingua: linguaChat(login), voce: this._rigaDiretta(login, d) };
    // «chi» sono io o e' un altro? La differenza non e' estetica: l'avviso di un
    // altro va ricordato per STREAMER, se no la sua diretta che finisce chiude
    // anche la mia.
    const altrui = chi && chi !== login ? chi : null;
    // E la mia su Kick non e' la mia su Twitch: ognuna toglie il suo avviso.
    const ricorda = altrui || (d.piattaforma && d.piattaforma !== 'twitch' ? chiaveCasa(d.piattaforma, login) : null);
    // La lista di chi guardare e' una sola, ma «annuncia anche la community» si
    // accende dove si vuole: chi arriva dalla community entra solo nella sezione
    // che l'ha chiesto. Chi e' stato aggiunto a mano entra sempre — l'hai scelto tu.
    const daCommunity = !!altrui && amici.fonteDi(login, altrui) === 'community';
    const vuole = avvisiConf.get(login).community;
    const ammesso = { telegram: !daCommunity || vuole.telegram, discord: !daCommunity || vuole.discord };
    try {
      const conf = tgConf.get(login);
      if (ammesso.telegram && conf?.attivo && conf.token) {
        const componi = (conLocandina) => avvisi.messaggio(conVoce, messaggioTg, { conLocandina });
        const r = await this._diffondiTelegram(login, conf, evento, chi, componi, { pin: chiudi, chi: ricorda, info: conVoce });
        inviati += r.inviati || 0;
      }
    } catch (e) { log.error(`avviso Telegram ${evento} #${chi}:`, e?.message || e); }
    try {
      if (ammesso.discord) {
        const r = await this._diffondiDiscord(login, evento, chi, conVoce, { chiudi });
        inviati += r.inviati || 0;
      }
    } catch (e) { log.error(`avviso Discord ${evento} #${chi}:`, e?.message || e); }
    return { inviati };
  }

  // La gemella di `_diffondiTelegram`. Il token del bot non sta nella
  // configurazione degli avvisi: sta nella busta dei segreti, con gli altri, e
  // si prende qui — cosi' la configurazione resta una cosa che si puo' guardare
  // senza scoprire niente.
  async _diffondiDiscord(login, evento, chi, d, { chiudi = false, post = false } = {}) {
    dcDest.migra(login, dcConf.get(login));   // il vecchio canale unico diventa la prima destinazione
    const dest = dcDest.perEvento(login, evento, chi);
    if (!dest.length) return { inviati: 0 };
    // Il token serve a chi passa dal bot; chi ha un webhook ha gia' la sua
    // chiave dentro l'indirizzo. Pretenderlo qui spegnerebbe i webhook.
    const token = dcApi.tokenDi(dcRuoli.get(login));
    const buoni = token ? dest : dest.filter((x) => x.webhook);
    if (!buoni.length) return { inviati: 0 };
    // UN RECAPITO PER POSTO: lo stesso avviso nello stesso posto parte una
    // volta sola, anche dopo un riavvio, e un posto che rifiuta per un errore
    // che passa riceve al giro dei recapiti, senza ripetere gli altri. Un post
    // non si chiude mai, e la sua chiave e' il suo indirizzo.
    const ora = Date.now();
    const piattaforma = post ? `post-${d.piattaforma}` : String(d.piattaforma || 'twitch');
    const diretta = post ? (String(d.url || '') || `al:${ora}`) : chiaveDiretta(d, ora);
    // IL RILIEVO di ogni posto (features/rilievo.js). Sta nel recapito, non si
    // ricalcola: un ritentativo o una riscrittura devono arrivare come il primo
    // invio, anche se nel frattempo qualcuno ha toccato la levetta.
    const risalto = avvisiConf.get(login).risalto.discord;
    let inviati = 0;
    for (const t of buoni) {
      const ospite = !post && rilievo({ casa: login, chi: chi || login, posto: t, risalto }).ruolo === 'ospite';
      const dati = ospite ? { d, post, chiudi, ospite } : { d, post, chiudi };
      const rec = recapiti.nuovo({ channel: login, trasporto: 'discord', destId: t.id, streamer: chi || login, piattaforma, diretta, dati, ora });
      if (!rec) continue;
      if (await this._consegnaDiscord(rec, t, token)) inviati++;
    }
    if (inviati) log.info(`Discord: «${evento}» di #${chi} inviato a ${inviati}/${buoni.length} canali di #${login}`);
    return { inviati, totale: buoni.length };
  }

  // Un tentativo di un recapito: arrivato, da ritentare, o perso
  // (features/recapiti.js decide quale).
  async _consegnaDiscord(rec, t, token) {
    const { d, post, ospite } = rec.dati || {};
    const payload = discord.avvisoPer(t, d, { post, ospite: ospite === true });
    const r = await discord.consegna(token, t, payload);
    const ora = Date.now();
    if (r.ok) { recapiti.mandato(rec.id, { msgId: r.id, corpo: payload.content, ora }); return true; }
    const dopo = dopoErrore(rec, r, ora);
    if (dopo.perso) {
      recapiti.perso(rec.id, r.errore);
      log.warn(`Discord: avviso di #${rec.streamer} perso in ${t.canale_nome || t.canale} (#${rec.channel}): ${r.errore}`);
      this._avvisaPerso(rec.channel, 'Discord', t.canale_nome || '', r.errore);
    } else recapiti.riprova(rec.id, { prossimo: dopo.prossimo, errore: r.errore });
    return false;
  }

  // IL GIRO DEI RECAPITI, ogni 30 secondi: ritenta quelli in attesa, riscrive
  // gli avvisi delle dirette in corso coi dati di adesso, e una volta all'ora
  // toglie le righe vecchie.
  async _giroRecapiti() {
    if (this._recapitiInCorso) return;
    this._recapitiInCorso = true;
    try {
      const ora = Date.now();
      for (const rec of recapiti.dovuti('discord', ora)) {
        const t = dcDest.get(rec.channel, rec.dest_id);
        if (!t || !t.attivo) { recapiti.perso(rec.id, 'il posto è stato spento o tolto'); continue; }
        const token = dcApi.tokenDi(dcRuoli.get(rec.channel));
        if (!token && !t.webhook) { recapiti.perso(rec.id, 'manca il token del bot'); continue; }
        await this._consegnaDiscord(rec, t, token);
      }
      for (const rec of recapiti.dovuti('telegram', ora)) {
        const conf = tgConf.get(rec.channel);
        const t = tgDest.get(rec.channel, rec.dest_id);
        if (!conf?.token || !conf.attivo) { recapiti.perso(rec.id, 'Telegram è stato spento o scollegato'); continue; }
        if (!t || t.attivo === 0) { recapiti.perso(rec.id, 'il posto è stato spento o tolto'); continue; }
        await this._consegnaTelegram(rec, t, conf);
      }
      await this._aggiornaAvvisiDiscord(ora);
      if (ora - (this._recapitiPuliti || 0) > 3600_000) { this._recapitiPuliti = ora; recapiti.pulisci(ora - TIENI_MS); }
    } catch (e) { log.debug('giro dei recapiti:', e?.message || e); }
    finally { this._recapitiInCorso = false; }
  }

  // L'AVVISO DI UNA DIRETTA SU TWITCH SI TIENE AGGIORNATO: titolo, gioco,
  // spettatori, e l'immagine appena Twitch l'ha fatta (avvisi.dalloStream).
  // Una chiamata a Twitch per streamer, non per posto; se la diretta non e'
  // piu' quella dell'avviso non si tocca niente: la chiude chi la vede finire.
  async _aggiornaAvvisiDiscord(ora) {
    const righe = recapiti.daAggiornare('discord', ora - AGGIORNA_OGNI_MS).filter((r) => r.piattaforma === 'twitch' && !r.dati?.post);
    const adesso = new Map();
    for (const rec of righe) {
      if (!adesso.has(rec.streamer)) adesso.set(rec.streamer, await this.helix.getStream(rec.streamer).catch(() => null));
      const info = adesso.get(rec.streamer);
      const prima = rec.dati?.d || {};
      if (!info || String(info.id || '') !== rec.diretta) { recapiti.aggiornato(rec.id, { dati: rec.dati, ora }); continue; }
      const d = { ...prima, titolo: info.title || prima.titolo || '', gioco: info.game_name || prima.gioco || '', ...avvisi.dalloStream(info, ora) };
      const t = dcDest.get(rec.channel, rec.dest_id);
      const token = dcApi.tokenDi(dcRuoli.get(rec.channel));
      if (t && (token || t.webhook)) {
        const r = await discord.aggiornaAvviso(token, t, rec.msg_id, rec.corpo, d, { piccola: rec.dati?.ospite === true });
        if (!r.ok) log.debug(`aggiorna avviso di #${rec.streamer} in ${t.canale_nome || t.canale}: ${r.errore}`);
      }
      recapiti.aggiornato(rec.id, { dati: { ...rec.dati, d }, ora });
    }
  }

  // FINE DI UNA DIRETTA, su Discord: si chiudono gli avvisi di QUELLO
  // streamer su QUELLA piattaforma, e nessun altro. Dove lo streamer non ha
  // chiesto di chiuderli restano come sono, ma non si aggiornano piu'. Uno
  // ancora in attesa e' perso: un «e' in diretta» dopo la fine sarebbe falso.
  async _chiudiDiscord(login, chi, piattaforma) {
    const token = dcApi.tokenDi(dcRuoli.get(login));
    let riga = null;
    for (const rec of recapiti.aperti(login, 'discord', chi, piattaforma)) {
      if (rec.stato === 'attesa') { recapiti.perso(rec.id, 'la diretta è finita prima'); continue; }
      const t = dcDest.get(login, rec.dest_id);
      recapiti.chiuso(rec.id);
      if (!t?.chiudi || !rec.msg_id || (!token && !t.webhook)) continue;
      if (riga === null) riga = this._rigaAvviso(login, 'avviso-finita');
      const nome = chi === login ? (streamers.get(login) || { login }) : { display: rec.dati?.d?.display || chi };
      const r = await discord.chiudiMessaggio(token, t, rec.msg_id, discord.testoFinita(nome, null, riga));
      if (r.ok) log.info(`avviso Discord chiuso in ${t.canale_nome || t.canale} (diretta di #${chi} su ${piattaforma} finita)`);
      else log.warn(`chiudi Discord ${t.canale_nome || t.canale}: ${r.errore}`);
    }
  }

  // La riga di un avviso, dalla voce del canale, col segno al posto del nome:
  // ogni posto lo stende nel suo formato (features/avvisi.js).
  // LA PRIMA RIGA DI UN AVVISO DI DIRETTA (docs/AVVISI-SMART.md): letta dalla
  // diretta se lo streamer non l'ha spenta, se no quella del frasario.
  _rigaDiretta(login, d) {
    const s = streamers.get(login)?.settings || {};
    return fraseDelCanale(s, d, { canale: login, nome: avvisi.SEGNO_NOME, lingua: linguaChat(login), tono: voce.tonoDi(s), community: voce.communityDi(s) })
      || this._rigaAvviso(login, 'avviso-diretta', d?.piattaforma);
  }

  _rigaAvviso(login, momento, piattaforma = 'twitch') {
    return voce.di(login, momento, { nome: avvisi.SEGNO_NOME, piattaforma: avvisi.NOME_POSTO[piattaforma] || 'Twitch' });
  }

  // Un evento arrivato da un'altra piattaforma (per ora Kick) entra qui.
  async eventoEsterno(ev) {
    if (!ev?.channel || !streamers.get(ev.channel)) return;
    try {
      // `da`: quando e' cominciata, per riconoscere la diretta (le accoglienze
      // di chi arriva in chat ne fanno una per diretta). Nel database: un
      // riavvio a diretta in corso non la ricomincia.
      // L'inizio e la fine della diretta passano dalla stessa porta del giro
      // (_setLiveAltrove): un evento e un giro che dicono la stessa cosa non
      // la annunciano due volte.
      if (ev.tipo === 'live' || ev.tipo === 'fine-live') {
        await this._setLiveAltrove(String(ev.channel).toLowerCase(), ev.piattaforma, ev.tipo === 'live', { inizio: Number(ev.inizio) || 0, titolo: ev.titolo || '' }, 'evento');
        return;
      }
      if (ev.tipo === 'tolto') {
        this.toltoDallaChat(String(ev.channel).toLowerCase(), { piattaforma: ev.piattaforma, tipo: ev.cosa, user: ev.utente, userId: ev.utenteId, durata: ev.durata });
        return;
      }
      if (ev.tipo === 'metadati') {
        this._vistaKick(String(ev.channel).toLowerCase(), { titolo: ev.titolo, categoria: ev.categoria });
        return;
      }
      // UN RISCATTO DI KICK: si fa solo quando nasce (kick/riscatti.js), poi
      // passa dalla stessa porta dei riscatti di Twitch, con la stessa forma.
      if (ev.tipo === 'riscatto') {
        const ch = String(ev.channel).toLowerCase();
        const r = ev.riscatto || {};
        if (!riscattiKick.nascita(ch, r)) return;
        const piattaforma = ev.piattaforma || 'kick';
        const chi = String(ev.utente || '');
        const data = {
          id: String(r.id || ''), status: String(r.stato || ''), user_input: String(r.testo || ''),
          user_name: chi, user_login: chi.toLowerCase(), user_id: String(ev.utenteId || ''),
          reward: { id: String(r.premio?.id || ''), title: String(r.premio?.titolo || ''), cost: Number(r.premio?.costo) || 0, prompt: String(r.premio?.descrizione || '') },
          piattaforma,
        };
        this._riscatto(ch, data);
        this._dispatchEvent({ channel: ch, piattaforma, type: 'channel.channel_points_custom_reward_redemption.add', data });
        return;
      }
      // Seguiti, abbonamenti e regali entrano dalla STESSA porta degli eventi
      // Twitch (_dispatchEvent), tradotti nel loro vocabolario e con la loro
      // piattaforma. Prima andavano solo agli alert: il rapporto e le
      // statistiche non li contavano, e i moduli «su evento» non scattavano.
      const comeTwitch = {
        seguito: 'channel.follow',
        abbonamento: 'channel.subscribe',
        regali: 'channel.subscription.gift',
        // i Kicks hanno il nome di Kick: Twitch non ha niente di uguale
        kicks: 'kicks.gifted',
      };
      let type = comeTwitch[ev.tipo];
      if (!type) return;
      const piattaforma = ev.piattaforma || 'kick';
      // anche su Kick un follow ripetuto non e' un follower nuovo, e chi torna
      // dopo mesi e' un ritorno, come su Twitch
      if (ev.tipo === 'seguito') {
        const come = seguitiFeat.classifica(ev.channel, piattaforma, ev.utente);
        if (come === 'ripetuto') return;
        if (come === 'ritorno') type = 'channel.follow.ritorno';
      }
      const chi = String(ev.utente || '');
      const data = { user_name: chi, user_login: chi.toLowerCase(), user_id: String(ev.utenteId || ''), piattaforma };
      if (ev.tipo === 'kicks') Object.assign(data, { kicks: Number(ev.quanti) || 0, message: String(ev.messaggio || ''), is_anonymous: !chi, evento: String(ev.idEvento || '') });
      else Object.assign(data, { cumulative_months: ev.mesi, total: ev.quanti });
      this._dispatchEvent({ channel: String(ev.channel).toLowerCase(), piattaforma, type, data });
    } catch (e) { log.error(`evento ${ev.piattaforma} #${ev.channel}:`, e?.message || e); }
  }

  // Twitch: si prende quello che sa Helix e si passa dalla STESSA strada di
  // tutte le altre piattaforme. Prima aveva un giro suo, e infatti aggiungerne
  // una seconda voleva dire riscriverlo.
  //
  // `ev` e' quello che ha visto la diretta per primo: la diretta di /streams se
  // e' stato il giro, l'evento di Twitch se e' stato lui. L'evento ha sempre
  // l'id della diretta e del canale, ma non titolo e gioco; /streams nel primo
  // minuto non sa ancora niente. Titolo e gioco li sa /channels, subito, perche'
  // li scrive lo streamer prima di partire. Spettatori e immagine solo quando
  // sono veri (avvisi.dalloStream): poi l'avviso si aggiorna da se'.
  async _annunciaTwitch(login, ev = null, { soloConId = false } = {}) {
    const daStreams = ev && ev.title !== undefined ? ev : await this.helix.getStream(login).catch(() => null);
    const bid = ev?.broadcaster_user_id || daStreams?.user_id || '';
    const canale = daStreams || !bid ? null : await this.helix.getChannelInfo(bid).catch(() => null);
    const s = streamers.get(login);
    const d = avvisi.diretta({
      piattaforma: 'twitch', login, display: s?.display || login,
      titolo: daStreams?.title || canale?.title || '', gioco: daStreams?.game_name || canale?.game_name || '',
      id: String(ev?.id || daStreams?.id || ''),
    });
    if (d) Object.assign(d, avvisi.dalloStream(daStreams));
    if (soloConId && !d?.id) return { inviati: 0, senzaId: true };
    return this.annunciaDiretta(d);
  }

  // Manda un avviso a TUTTE le destinazioni ammesse per quell'evento e quello
  // streamer (gruppo, canale, topic). Ogni destinazione ricorda il proprio
  // message_id, così a live finita si chiude quella giusta in ognuna.
  async _diffondiTelegram(login, conf, evento, streamerLogin, componiTesto, { pin = false, chi = null, info = null } = {}) {
    tgDest.migra(login, conf);                       // il vecchio gruppo unico diventa la prima destinazione
    const dest = tgDest.perEvento(login, evento, streamerLogin);
    if (!dest.length) return { inviati: 0 };
    // IL RILIEVO di ogni posto (features/rilievo.js): la diretta di casa ha
    // tutto, quella di un ospite, dove arriva anche la casa, arriva in sordina.
    // I posti si raggruppano per rilievo, e ogni gruppo parte con la sua foto
    // (o senza), il suo testo e il suo suono.
    const risalto = avvisiConf.get(login).risalto.telegram;
    const gruppi = new Map();
    for (const d of dest) {
      const r = rilievo({ casa: login, chi: streamerLogin, posto: d, risalto });
      if (!gruppi.has(r.ruolo)) gruppi.set(r.ruolo, { r, posti: [] });
      gruppi.get(r.ruolo).posti.push(d);
    }
    // LA CARTA. La decisione «va allegata?» sta in cartalive.js, e la fa anche
    // la prova dal pannello: due decisioni separate vorrebbero dire una prova
    // che prova qualcosa di diverso da quello che parte davvero. Si disegna
    // solo se qualche posto la riceve: per un ospite in sordina sarebbe
    // lavoro buttato.
    const vuoleCarta = [...gruppi.values()].some((g) => g.r.carta);
    const foto = vuoleCarta ? await cartaLive.fotoPerEvento(login, evento, { chi: streamerLogin, info, helix: this.helix }) : null;
    let inviati = 0, sordina = 0;
    for (const { r, posti } of gruppi.values()) {
      const conFoto = r.carta ? foto : null;
      // Il testo si compone DOPO aver saputo se la locandina parte: con
      // l'immagine dice meno, perche' titolo e gioco sono gia' disegnati
      // dentro. Comporlo prima vorrebbe dire mandare due volte la stessa cosa.
      const testo = typeof componiTesto === 'function' ? componiTesto(!!conFoto) : componiTesto;
      const esiti = await telegram.diffondi(conf.token, posti, testo, { anteprima: true, foto: conFoto, silenzioso: !r.suona, media: r.anteprima });
      for (const e of esiti) {
        // IL RECAPITO, come su Discord (docs/DISCORD-AVVISI.md, «Il recapito»):
        // ogni posto ha la sua riga; quello che non e' arrivato si ritenta dal
        // giro dei recapiti, solo col testo (la carta e' gia' passata o no).
        const ora = Date.now();
        const rec = recapiti.nuovo({ channel: login, trasporto: 'telegram', destId: e.dest.id, streamer: streamerLogin || login,
          piattaforma: String(info?.piattaforma || evento), diretta: chiaveDiretta(info, ora),
          dati: { testo, silenzioso: !r.suona, pin: !!pin, chi: chi || '', fissa: !!r.fissa }, ora });
        if (rec && e.ok) recapiti.mandato(rec.id, { msgId: String(e.result?.message_id || ''), ora });
        else if (rec) this._dopoErroreTelegram(rec, e, e.dest, ora);
        if (!e.ok) continue;
        inviati++;
        if (!r.suona) sordina++;
        const msgId = e.result?.message_id;
        if (!msgId) continue;
        // ricordato anche quando non si fissa: dove il posto fissa, a diretta
        // finita l'avviso si toglie lo stesso
        if (pin) {
          if (chi) tgMsg.segna(login, e.dest.id, chi, msgId);
          else tgDest.setMsgId(e.dest.id, msgId);
        }
        if (pin && e.dest.pin && r.fissa) {
          const p = await telegram.fissaMessaggio(conf.token, e.dest.chat_id, msgId, { silenzioso: false });
          if (!p.ok) log.warn(`pin Telegram ${e.dest.titolo || e.dest.chat_id}: ${p.errore} (il bot è admin con permesso di fissare?)`);
        }
      }
    }
    if (inviati) log.info(`Telegram: «${evento}» di #${streamerLogin} inviato a ${inviati}/${dest.length} destinazioni di #${login}${sordina ? ` (${sordina} in sordina)` : ''}`);
    return { inviati, totale: dest.length };
  }

  // Le dirette degli ALTRI streamer che il canale ha scelto di annunciare.
  // Giro periodico: gli amici non sono canali gestiti dal bot, quindi nessun
  // evento arriva da solo — bisogna guardarli. Anti-doppioni sull'id diretta.
  _dopoErroreTelegram(rec, r, t, ora) {
    const dopo = dopoErrore(rec, erroreTelegram(r), ora);
    if (!dopo.perso) { recapiti.riprova(rec.id, { prossimo: dopo.prossimo, errore: r.errore }); return; }
    recapiti.perso(rec.id, r.errore);
    log.warn(`Telegram: avviso di #${rec.streamer} perso in ${t?.titolo || t?.chat_id || '?'} (#${rec.channel}): ${r.errore}`);
    this._avvisaPerso(rec.channel, 'Telegram', t?.titolo || '', r.errore);
  }

  async _consegnaTelegram(rec, t, conf) {
    const d = rec.dati || {};
    const r = await telegram.inviaMessaggio(conf.token, t.chat_id, d.testo || '', { anteprima: true, threadId: t.thread_id, silenzioso: !!d.silenzioso })
      .catch((e) => ({ ok: false, errore: e?.message || String(e) }));
    const ora = Date.now();
    if (!r.ok) { this._dopoErroreTelegram(rec, r, t, ora); return false; }
    const msgId = r.result?.message_id;
    recapiti.mandato(rec.id, { msgId: String(msgId || ''), ora });
    if (d.pin && msgId) {
      if (d.chi) tgMsg.segna(rec.channel, t.id, d.chi, msgId);
      else tgDest.setMsgId(t.id, msgId);
      if (t.pin && d.fissa) await telegram.fissaMessaggio(conf.token, t.chat_id, msgId, { silenzioso: false }).catch(() => {});
    }
    log.info(`Telegram: avviso di #${rec.streamer} arrivato in ${t.titolo || t.chat_id} al tentativo ${(rec.tentativi || 0) + 2}`);
    return true;
  }

  // Un avviso perso lo deve sapere chi l'aveva mandato: una volta al giorno,
  // con dove e perche'. Il dettaglio resta nel pannello (scheda Dirette).
  _avvisaPerso(login, trasporto, posto, errore) {
    recapito.avvisaStreamer(login, {
      chiave: 'perso-' + new Date().toISOString().slice(0, 10),
      vai: 'dirette', oggetto: { it: `Un avviso non è arrivato su ${trasporto}`, en: `An announcement did not reach ${trasporto}`, es: `Un aviso no llegó a ${trasporto}` },
      testo: { it: `L'avviso${posto ? ` per «${posto}»` : ''} non è partito: ${errore}. Di solito il bot è stato tolto dal gruppo o non ha più i permessi. Il dettaglio è nella scheda Dirette.`,
        en: `The announcement${posto ? ` for “${posto}”` : ''} did not go out: ${errore}. Usually the bot was removed from the group or lost its permissions. Details are in the Streams tab.`,
        es: `El aviso${posto ? ` para «${posto}»` : ''} no salió: ${errore}. Normalmente el bot fue quitado del grupo o perdió los permisos. El detalle está en la pestaña Directos.` },
    }).catch(() => {});
  }

  async _giroAmici() {
    const canali = new Set(amici.canaliConAmici());
    for (const s of streamers.list()) if (avvisiConf.vuoleCommunity(s.login)) canali.add(s.login);
    for (const ch of canali) {
      try {
        // Si gira se c'e' qualcuno che ascolta, non se c'e' un bot Telegram.
        // Prima la prima riga chiedeva il token di Telegram: chi ha solo Discord
        // non guardava nessun amico, e non c'era nessun errore a dirglielo.
        if (!this._haDoveAvvisare(ch)) continue;
        // la lista automatica segue la community: chi entra compare, chi esce sparisce
        // basta che la voglia UNA sezione: la lista e' condivisa, chi la
        // annuncia lo decide ogni sezione per conto suo, al momento dell'avviso.
        if (avvisiConf.vuoleCommunity(ch)) {
          amici.sincronizzaCommunity(ch, streamers.membriCommunity(ch)
            .map((x) => ({ login: x.login, display: x.display })));
        } else {
          amici.sincronizzaCommunity(ch, []);
        }
        for (const a of amici.daGuardare(ch)) {
          let info;
          try { info = await this.helix.getStream(a.login); } catch { continue; }   // un errore non e' «e' finita»
          const streamId = String(info?.id || ''), k = ch + '>' + a.login;
          const d = dopoGiro({ annunciata: !!a.ultima_live, spentaDa: this._amiciSpenti.get(k) || 0 }, { live: !!streamId, ora: Date.now(), attesaMs: Math.max(GRAZIA_MS, rapporto.attesaMs(ch)) });
          if (d.spentaDa) this._amiciSpenti.set(k, d.spentaDa); else this._amiciSpenti.delete(k);
          if (d.fai === 'chiudi') { await this._chiudiLiveEsterna(ch, a.login); amici.setUltimaLive(ch, a.login, ''); }
          if (d.fai !== 'annuncia') continue;
          // La diretta di un amico passa dalla STESSA strada di quella di casa:
          // stesso oggetto, stesso compositore, stessa locandina. Prima aveva un
          // compositore suo, e infatti il testo corto per la locandina sarebbe
          // arrivato solo da una parte.
          const sua = avvisi.diretta({
            piattaforma: 'twitch', login: a.login, display: a.display || a.login,
            titolo: info?.title || '', gioco: info?.game_name || '', id: streamId,
          });
          Object.assign(sua, avvisi.dalloStream(info));
          const r = await this._diffondi(ch, avvisi.eventoDi('twitch'), a.login, sua, {
            chiudi: true,
            messaggioTg: a.messaggio || tgConf.get(ch)?.messaggio || '',
          });
          if (r.inviati) amici.setUltimaLive(ch, a.login, streamId);
        }
      } catch (e) { log.debug(`amici #${ch}:`, e?.message || e); }
    }
  }

  // C'e' qualcuno che ascolta? Serve prima di chiedere a Twitch come sta ogni
  // amico: le chiamate costano, e farle per un canale che non ha dove mandare
  // l'avviso e' lavoro buttato.
  _haDoveAvvisare(login) {
    const conf = tgConf.get(login);
    if (conf?.attivo && conf.token) {
      tgDest.migra(login, conf);
      if (tgDest.lista(login).some((d) => d.attivo)) return true;
    }
    dcDest.migra(login, dcConf.get(login));
    return dcDest.lista(login).some((d) => d.attivo);
  }

  // Diretta di un altro streamer finita: togli l'avviso SOLO suo, in ogni
  // destinazione dove era stato fissato. Gli avvisi degli altri restano intatti.
  async _chiudiLiveEsterna(login, chi) {
    try {
      const conf = tgConf.get(login);
      if (conf?.token) {
        for (const m of tgMsg.perStreamer(login, chi)) {
          const d = tgDest.get(login, m.dest_id);
          if (d?.pin && m.msg_id) {
            const r = await telegram.eliminaMessaggio(conf.token, d.chat_id, m.msg_id);
            if (!r.ok) log.debug(`elimina live di ${chi} in ${d.titolo || d.chat_id}: ${r.errore}`);
          }
        }
      }
      tgMsg.pulisci(login, chi);
    } catch (e) { log.debug(`chiudi live esterna ${chi} su Telegram:`, e?.message || e); }
    try {
      await this._chiudiDiscord(login, chi, 'twitch');
      // gli avvisi mandati prima dei recapiti: ricordati in discord_msg
      const token = dcApi.tokenDi(dcRuoli.get(login));
      {
        let riga = null;
        for (const m of dcMsg.perStreamer(login, chi)) {
          const d = dcDest.get(login, m.dest_id);
          if (d?.chiudi && m.msg_id) {
            if (riga === null) riga = this._rigaAvviso(login, 'avviso-finita');
            const r = await discord.chiudiMessaggio(token, d, m.msg_id, discord.testoFinita({ display: chi }, null, riga));
            if (!r.ok) log.debug(`chiudi live di ${chi} in ${d.canale_nome || d.canale}: ${r.errore}`);
          }
        }
      }
      dcMsg.pulisci(login, chi);
    } catch (e) { log.debug(`chiudi live esterna ${chi} su Discord:`, e?.message || e); }
  }


  // Live spenta: l'avviso si toglie DOVE era stato messo — in ogni gruppo e in
  // ogni canale che l'aveva chiesto. Best-effort e idempotente: se non c'e'
  // niente da togliere, non fa niente. Il bot puo' cancellare i propri messaggi
  // entro 48 ore su Telegram, e i propri sempre su Discord.
  //
  // Telegram e Discord si chiudono ognuno per conto suo: prima la parte di
  // Telegram usciva dalla funzione quando Telegram non c'era, e chi aveva solo
  // Discord non vedeva mai chiudere l'avviso.
  async _chiudiAvvisi(login) {
    try {
      const conf = tgConf.get(login);
      if (conf?.token) for (const d of tgDest.lista(login)) {
        if (!d.msg_id) continue;
        const msgId = d.msg_id;
        tgDest.setMsgId(d.id, '');    // azzera comunque: un solo tentativo per destinazione
        if (!d.pin) continue;         // l'eliminazione segue l'opzione «fissa» di QUELLA destinazione
        const r = await telegram.eliminaMessaggio(conf.token, d.chat_id, msgId);
        if (r.ok) log.info(`avviso Telegram eliminato in ${d.titolo || d.chat_id} (live di #${login} finita)`);
        else log.warn(`elimina Telegram ${d.titolo || d.chat_id}: ${r.errore}`);
      }
      if (conf?.msg_id) tgConf.setMsgId(login, '');
    } catch (e) { log.error(`chiudi Telegram #${login}:`, e?.message || e); }
    try {
      await this._chiudiDiscord(login, login, 'twitch');
      // gli avvisi mandati prima dei recapiti: ricordati nel posto (msg_id)
      const token = dcApi.tokenDi(dcRuoli.get(login));
      let riga = null;   // la voce sceglie la riga solo se c'e' davvero un avviso da chiudere
      for (const d of dcDest.lista(login)) {
        if (!token && !d.webhook) continue;
        if (!d.msg_id) continue;
        const msgId = d.msg_id;
        dcDest.setMsgId(d.id, '');    // azzera comunque: un solo tentativo per destinazione
        if (!d.chiudi) continue;      // si toglie solo dove lo streamer l'ha chiesto
        if (riga === null) riga = this._rigaAvviso(login, 'avviso-finita');
        const r = await discord.chiudiMessaggio(token, d, msgId, discord.testoFinita(streamers.get(login) || { login }, null, riga));
        if (r.ok) log.info(`avviso Discord chiuso in ${d.canale_nome || d.canale} (live di #${login} finita)`);
        else log.warn(`chiudi Discord ${d.canale_nome || d.canale}: ${r.errore}`);
      }
    } catch (e) { log.error(`chiudi Discord #${login}:`, e?.message || e); }
  }

  // Giochi del sito: per ogni canale connesso col ponte acceso, chiede al sito
  // se ci sono regole/comandi da scrivere in chat (partita appena creata dal
  // sito). Se sì, le scrive con l'account dello streamer. Silenzioso se vuoto.
  _pollAnnunciGiochi() {
    try {
      for (const login of this.units.keys()) {
        const cfg = streamers.get(login)?.settings?.giochiSito;
        if (!cfg?.attivo || !cfg.endpoint || !cfg.secret) continue;
        gamesbridge.pollAnnunci(login, (t) => this.say(login, t)).catch(() => {});
      }
    } catch (e) { log.error('poll annunci giochi:', e?.message || e); }
  }

  // TikTok: giro di rilevamento live (best-effort) su chi ha configurato e
  // acceso il TikTok. Dedup + "primo rilevamento" silenzioso come per Twitch.
  async _controllaTikTok() {
    try {
      for (const s of streamers.active()) {
        const tk = s.settings?.tiktok;
        if (!tk?.attivo || !tk.username) continue;
        const r = await tiktok.isLive(tk.username);
        if (r.sconosciuto) continue;                       // endpoint incerto: non tocchiamo lo stato
        const prev = this._tiktokLive.get(s.login);
        const d = prev ? dopoGiro(prev, { live: r.live, ora: Date.now(), attesaMs: rapporto.cfg(s.login).riannuncia ? 0 : Math.max(GRAZIA_MS, rapporto.attesaMs(s.login)) })
          : { annunciata: r.live, spentaDa: 0, fai: '' };   // primo giro: solo seed, niente avviso
        this._tiktokLive.set(s.login, d);
        if (d.fai === 'annuncia') this.notificaTikTok(s.login).catch(() => {});
        else if (d.fai === 'chiudi') {                     // live TikTok finita: l'avviso si toglie o si chiude
          this._chiudiTelegramDi(s.login, 'tiktok').catch(() => {});
          this._chiudiDiscord(s.login, s.login, 'tiktok').catch(() => {});
        }
      }
    } catch (e) { log.error('controllaTikTok:', e?.message || e); }
  }

  // Live spenta su Kick o TikTok: l'avviso si toglie DOVE era stato messo, come
  // quello della diretta su Twitch (_chiudiAvvisi): in ogni posto che l'aveva
  // fissato, e solo li'. Decide la spunta «Fissa l'avviso qui» di QUEL posto:
  // quella della scheda e' solo il valore di base dei posti nuovi. Best-effort,
  // un tentativo per posto.
  async _chiudiTelegramDi(login, piattaforma) {
    try {
      const conf = tgConf.get(login);
      if (!conf?.token) return;
      const chiave = chiaveCasa(piattaforma, login);
      const messi = tgMsg.perStreamer(login, chiave);
      tgMsg.pulisci(login, chiave);   // azzera comunque: un solo tentativo
      if (piattaforma === 'tiktok' && conf.msg_id_tk) tgConf.setMsgIdTk(login, '');
      for (const m of messi) {
        const d = tgDest.get(login, m.dest_id);
        if (!d?.pin || !m.msg_id) continue;
        const r = await telegram.eliminaMessaggio(conf.token, d.chat_id, m.msg_id);
        if (r.ok) log.info(`avviso ${piattaforma} Telegram eliminato in ${d.titolo || d.chat_id} (live di #${login} finita)`);
        else log.warn(`elimina ${piattaforma} Telegram ${d.titolo || d.chat_id}: ${r.errore}`);
      }
    } catch (e) { log.error(`chiudi ${piattaforma} Telegram #${login}:`, e?.message || e); }
  }

  // Auguri di compleanno: per ogni streamer con la funzione accesa e il gruppo
  // collegato, manda gli auguri a chi compie gli anni oggi (fuso italiano). Un
  // membro riceve gli auguri al massimo una volta l'anno (campo last_auguri).
  // IL GIRO DEI RUOLI SU DISCORD. Qui dentro c'e' solo il collegamento fra i due
  // mondi: la fotografia di chi e' chi su Twitch la fa chi parla con Twitch, e
  // il giro non deve sapere come si chiede. Se quella fotografia manca un fatto,
  // il giro lo trattera' come «non lo so» e quel ruolo non lo toccherà.
  async _giroDiscord() {
    try {
      await dcGiro.giroTutti({ quadro: (canale, gente) => this.helix.ruoliDi(canale, gente) });
    } catch (e) { log.debug('giroDiscord:', e?.message || e); }
  }

  // LA PUBBLICITA': il programma, e le due sveglie.
  //
  // Nessuna delle due frasi e' un evento: il preavviso si ricava dal programma
  // (che Twitch riempie solo mentre sei in onda), il «sono tornato» e' il conto
  // sui secondi che l'evento di partenza ha dichiarato. Tutte e due cadono a
  // un istante preciso, e a quell'istante si arriva con una sveglia: un giro
  // ogni mezzo minuto le farebbe arrivare fino a mezzo minuto dopo. Il giro
  // serve solo a leggere il programma. Vedi docs/PUBBLICITA.md.
  //
  // Lo stato della pubblicita' serve a due cose: gli annunci in chat e il conto
  // sull'overlay. Si tiene se lo usa almeno una delle due, e il programma si
  // rilegge quando serve a una delle due, ognuna col suo passo.
  //
  // Ogni canale decide col suo `adesso`: il giro aspetta Twitch canale per
  // canale, e l'ultimo non deve decidere su un orologio di mezzo minuto fa.
  async _giroPubblicita() {
    for (const [ch, live] of this._liveState) {
      const adesso = Date.now();
      const s = streamers.get(ch)?.settings || {};
      const conf = this._confPubblicita(ch);
      const inScena = s.overlayPubblicita?.attivo === true;
      if (!conf.acceso) { this._spegniSveglia(ch, 'prima'); this._spegniSveglia(ch, 'dopo'); }
      // Il lancio dalla regia si tiene anche con chat e scena spente: la
      // pubblicita' l'ha chiesta lo streamer, gli annunci sono un'altra cosa. E
      // con lui l'attesa che Twitch ha detto, che la regia deve poter mostrare.
      const tenuto = this._pub.get(ch);
      const haLancio = !!(tenuto?.lancio || Number(tenuto?.prossimoLancioDa) > adesso || statoVivo.leggi(ch, 'pubblicita-lancio'));
      if (!conf.acceso && !inScena && !haLancio) { this._pub.delete(ch); continue; }
      const stato = this._statoPubblicita(ch, adesso);
      // Fuori diretta il programma non si chiede: Twitch lo lascia vuoto
      // apposta, e sarebbe una telefonata per una risposta che sappiamo gia'.
      const perChat = conf.acceso && pub.vaGuardato(conf, stato, adesso);
      const perScena = inScena && pub.vaGuardatoPerOverlay(stato, adesso);
      if (live && (perChat || perScena)) {
        const { p, applicata } = await this._leggiProgramma(ch, stato);
        // Mentre si aspettava Twitch il canale puo' aver spento tutte e due le
        // cose: il suo stato non c'e' piu', e non lo si rimette.
        if (this._pub.get(ch) !== stato) continue;
        if (applicata && conf.acceso) {
          const dire = pub.quandoAvvisare(conf, stato, p, adesso);
          if (dire) this._sveglia(ch, 'prima', dire, () => this._preavviso(ch));
        }
      }
      // Fuori diretta il programma che si sapeva non vale piu': alla diretta
      // dopo si rilegge al primo giro, invece di aspettare la rilettura. E
      // anche gli errori si dimenticano: la diretta dopo comincia leggendo.
      if (!live) Object.assign(stato, { prossima: 0, letto: 0, falliti: 0, fallitoA: 0 });
      // e un lancio programmato fuori diretta non si fa: la diretta e' finita prima
      if (!live && stato.lancio) { this._togliLancio(ch, stato); this._esitoLancio(ch, stato, { ok: false, motivo: 'finita' }); }
      this._pubInScena(ch);
    }
  }

  // LO STATO DI UN CANALE E' UNO SOLO. Nasce qui, e sta in memoria PRIMA di
  // qualunque attesa: il giro, la pausa che comincia e il preavviso toccano lo
  // stesso oggetto. Prima il giro ne teneva uno suo mentre aspettava Twitch e
  // alla fine lo rimetteva in memoria: una pausa cominciata in quel mezzo
  // secondo (il primo giro dopo un riavvio) spariva dalla scena e dalla chat.
  _statoPubblicita(ch, adesso = Date.now()) {
    let stato = this._pub.get(ch);
    if (!stato) {
      const lancio = statoVivo.leggi(ch, 'pubblicita-lancio');
      stato = pub.riprendi(statoVivo.leggi(ch, 'pubblicita'), adesso, lancio);
      // Un appuntamento passato mentre il bot era fermo non si fa, e non si
      // tiene. Quello ripreso ha subito la sua sveglia: ogni appuntamento in
      // memoria ne ha una, da qualunque parte arrivi.
      if (lancio && !stato.lancio) statoVivo.togli(ch, 'pubblicita-lancio');
      this._pub.set(ch, stato);
      if (stato.lancio) this._armaLancio(ch, stato);
    }
    return stato;
  }

  // LA LETTURA DEL PROGRAMMA, in un posto solo per il giro e per il preavviso.
  // Quello che una lettura fa allo stato lo decide il modello (`dopoLettura`):
  // un errore non diventa «nessuna pausa», e una lettura chiesta prima di una
  // pausa cominciata nel frattempo non la cancella.
  async _leggiProgramma(ch, stato) {
    const chiesto = Date.now();
    const pausa = stato.ultimaPausa;
    const p = await this.helix?.getAdSchedule?.(ch).catch(() => null);
    const { applicata, ...campi } = pub.dopoLettura(stato, p || null, { chiesto, pausa });
    Object.assign(stato, campi);
    return { p: applicata ? p : null, applicata };
  }

  // IL CONTO SULL'OVERLAY. Si manda solo quando cambia, e si tiene fra gli
  // stati vivi del canale: un overlay che si apre (o si ricarica) a pausa in
  // corso lo trova li', invece di aspettare il giro dopo.
  //
  // CHI CAMBIA LO STATO, LO MANDA: la chiamano il giro, la pausa che comincia,
  // il preavviso che rilegge e la fine della pausa. Se il conto in scena e'
  // acceso lo guarda lei, e il dato uguale non lo rimanda: chiamarla una volta
  // di troppo non costa niente, una di meno lascia la scena indietro.
  _pubInScena(ch) {
    if (streamers.get(ch)?.settings?.overlayPubblicita?.attivo !== true) return;
    const dato = pub.perOverlay(this._pub.get(ch), this._liveState.get(ch) === true, Date.now());
    const prima = statoVivo.leggi(ch, 'pubblicita');
    if (prima && prima.prossima === dato.prossima && prima.pausaFino === dato.pausaFino) return;
    statoVivo.scrivi(ch, 'pubblicita', dato);
    try { this.effects?.emit?.(ch, { tipo: 'pubblicita', ...dato }); } catch (e) { log.debug(`#${ch} pubblicità in scena:`, e?.message || e); }
  }

  // Una sveglia per canale e per frase: puntarne una nuova toglie la vecchia,
  // cosi' la stessa frase non si dice due volte.
  _sveglia(ch, quale, quando, fa) {
    const k = `${ch}:${quale}`;
    clearTimeout(this._pubSveglie.get(k));
    const t = setTimeout(() => {
      if (this._pubSveglie.get(k) === t) this._pubSveglie.delete(k);
      fa().catch((e) => log.debug(`#${ch} pubblicità (${quale}):`, e?.message || e));
    }, Math.max(0, quando - Date.now()));
    t.unref?.();
    this._pubSveglie.set(k, t);
  }

  _spegniSveglia(ch, quale) {
    const k = `${ch}:${quale}`;
    clearTimeout(this._pubSveglie.get(k));
    this._pubSveglie.delete(k);
  }

  // LA PUBBLICITA' DI UN CANALE, con le levette di tutti e due i posti: quella
  // della sua carta (tacere una sera) e quella delle frasi del bot (non dirlo
  // mai). Un momento spento in uno dei due non si dice, e il suo programma non
  // si legge per niente.
  _confPubblicita(ch) {
    const conf = pub.normalizzaPubblicita(streamers.get(ch)?.settings?.pubblicita);
    for (const q of pub.MOMENTI) conf[q].acceso = conf[q].acceso && voce.acceso(ch, pub.MOMENTO[q]);
    return conf;
  }

  // La frase di un momento della pausa, scelta dalla voce del canale.
  _frasePubblicita(ch, quale, secondi) {
    const canale = streamers.get(ch)?.display || ch;
    return voce.di(ch, pub.MOMENTO[quale], pub.datiDi({ secondi, canale }));
  }

  // IL PREAVVISO, all'istante giusto. Il programma si rilegge adesso: se uno
  // snooze ha spostato la pausa, il preavviso di quella li' non si dice. E
  // quello che si e' appena letto la scena lo sa subito, non al giro dopo.
  async _preavviso(ch) {
    if (!this._liveState.get(ch)) return;
    const conf = this._confPubblicita(ch);
    if (!conf.acceso) return;
    const stato = this._statoPubblicita(ch);
    const { p, applicata } = await this._leggiProgramma(ch, stato);
    if (this._pub.get(ch) !== stato) return;
    const avviso = applicata ? pub.preavviso(conf, stato, p, Date.now()) : null;
    if (avviso) stato.dettoPer = String(avviso.quando);
    this._pubInScena(ch);
    if (avviso) await this._annuncio(ch, conf, this._frasePubblicita(ch, 'prima', avviso.secondi));
  }

  // L'annuncio evidenziato in chat. Se Twitch dice di no — permesso tolto,
  // canale offline — non si riprova: un annuncio ritentato arriverebbe fuori
  // tempo, e fuori tempo e' peggio che niente.
  async _annuncio(ch, conf, testo) {
    if (!testo) return;
    try {
      const r = await this.helix?.announce?.(ch, testo, conf.colore);
      if (!r?.ok) log.debug(`#${ch} annuncio pubblicita' non partito: ${r?.motivo || '?'}`);
    } catch (e) { log.debug(`#${ch} annuncio pubblicita':`, e?.message || e); }
  }

  // LA PAUSA CHE COMINCIA. Arriva da EventSub, per le pause in programma e per
  // quelle lanciate a mano (da Twitch, da un altro programma): da qui escono il
  // messaggio di adesso e la sveglia del «sono tornato», puntata a inizio +
  // durata. Quando la lancia la regia arriva anche prima, come `stima`: la
  // stessa pausa, che l'evento poi corregge senza annunciarla di nuovo (vedi
  // `pausaDa` e docs/PUBBLICITA.md, «Le pubblicita' lanciate a mano»).
  //
  // Con chat e scena spente la pausa non serve a nessuno, tranne che al lancio
  // dalla regia: la sua pausa, e quella che parte prima del suo appuntamento e
  // lo consuma, si registrano comunque. Le regole del lancio non dipendono da
  // chi ascolta.
  async _pubblicitaPartita(ch, dati, { stima = false } = {}) {
    const s = streamers.get(ch)?.settings || {};
    const conf = this._confPubblicita(ch);
    const inScena = s.overlayPubblicita?.attivo === true;
    const perLancio = stima || !!(this._pub.get(ch)?.lancio || statoVivo.leggi(ch, 'pubblicita-lancio'));
    if (!conf.acceso && !inScena && !perLancio) return;
    const stato = this._statoPubblicita(ch);
    const a = pub.allaPartenza(conf, stato, dati, Date.now(), { stima });
    if (!a) return;
    stato.ultimaPausa = String(a.inizio);
    stato.secondi = a.secondi;
    stato.finisceA = a.finisceA;
    stato.stima = stima;
    if (!a.stessa) {
      stato.dettoDopo = false;
      // La pausa e' cominciata: il preavviso di quella li' ha finito il suo
      // mestiere, e la prossima e' un'altra cosa da guardare da capo. Una
      // lettura ancora in volo non la riscrive: e' stata chiesta con un'altra
      // `ultimaPausa` (vedi `dopoLettura`).
      stato.prossima = 0;
      stato.dettoPer = '';
      // E un lancio programmato non serve piu': o e' questo, o una seconda
      // pubblicita' subito dopo Twitch la rifiuterebbe, e nessuno la vuole.
      if (stato.lancio) { this._togliLancio(ch, stato); this._esitoLancio(ch, stato, { ok: false, motivo: 'prima' }); }
    }
    this._pubInScena(ch);
    this._spegniSveglia(ch, 'prima');
    if (!conf.acceso) return;
    if (a.finisceA && !stato.dettoDopo) this._sveglia(ch, 'dopo', a.finisceA, () => this._sonoTornato(ch));
    else if (!a.finisceA) this._spegniSveglia(ch, 'dopo');
    if (a.dire) await this._annuncio(ch, conf, this._frasePubblicita(ch, 'durante', a.secondi));
  }

  // ── LA PUBBLICITA' LANCIATA DALLA REGIA ─────────────────────────────────
  // Subito, o con un anticipo (un appuntamento, `lancio`). Il modello e le
  // regole stanno in docs/PUBBLICITA.md, «Le pubblicita' lanciate a mano».
  async lanciaPubblicita(ch, { secondi, fra } = {}) {
    const adesso = Date.now();
    const stato = this._statoPubblicita(ch, adesso);
    const v = pub.lancioValido({ secondi, fra }, { live: this._liveState.get(ch) === true, prossimoLancioDa: stato.prossimoLancioDa, pausaFino: stato.finisceA }, adesso);
    if (v.errore) return { ok: false, motivo: v.errore, da: v.da || 0 };
    if (!v.fra) return this._lancia(ch, v.secondi);
    stato.lancio = { quando: v.quando, secondi: v.secondi, detto: false };
    stato.esitoLancio = null;
    this._salvaLancio(ch, stato);
    this._armaLancio(ch, stato);
    this._pubInScena(ch);
    return { ok: true, quando: v.quando, secondi: v.secondi };
  }

  // Dallo stato ripreso, non dalla memoria: subito dopo un riavvio
  // l'appuntamento sta ancora solo negli stati vivi, e il primo giro lo
  // rimetterebbe in piedi proprio mentre lo streamer l'ha annullato.
  annullaLancio(ch) {
    const stato = this._statoPubblicita(ch);
    if (!stato.lancio) return { ok: false };
    this._togliLancio(ch, stato);
    stato.esitoLancio = null;
    this._pubInScena(ch);
    return { ok: true };
  }

  // Quello che la regia mostra: l'appuntamento, com'e' andato l'ultimo lancio,
  // da quando Twitch ne permette un altro, e la pausa in corso.
  statoLancio(ch, adesso = Date.now()) {
    const stato = this._statoPubblicita(ch, adesso);
    const l = stato.lancio;
    return {
      lancio: l && l.quando > adesso ? { quando: l.quando, secondi: l.secondi } : null,
      esito: stato.esitoLancio || null,
      prossimoLancioDa: Number(stato.prossimoLancioDa) > adesso ? Number(stato.prossimoLancioDa) : 0,
      pausaFino: Number(stato.finisceA) > adesso ? Number(stato.finisceA) : 0,
    };
  }

  // IL LANCIO. L'appuntamento si consuma comunque vada. La pausa si registra
  // subito come stima, dall'istante in cui il lancio e' stato CHIESTO: non puo'
  // venire dopo l'inizio vero, cosi' l'evento di Twitch la ritrova. Lo stato si
  // riprende dopo la risposta: mentre Twitch rispondeva il giro puo' averlo
  // lasciato andare, e l'esito scritto su quello vecchio non lo vedrebbe nessuno.
  async _lancia(ch, secondi) {
    this._togliLancio(ch, this._statoPubblicita(ch));
    const chiesto = Date.now();
    const r = await this.helix?.startCommercial?.(ch, secondi).catch(() => null);
    const stato = this._statoPubblicita(ch);
    if (!r?.ok) {
      this._pubInScena(ch);
      return this._esitoLancio(ch, stato, { ok: false, motivo: r?.codice || 'errore' });
    }
    if (Number(r.retry) > 0) stato.prossimoLancioDa = Date.now() + Number(r.retry) * 1000;
    this._esitoLancio(ch, stato, { ok: true, secondi: r.length });
    await this._pubblicitaPartita(ch, { started_at: new Date(chiesto).toISOString(), duration_seconds: r.length }, { stima: true });
    return { ok: true, length: r.length, retry: Number(r.retry) || 0 };
  }

  _esitoLancio(ch, stato, esito) {
    stato.esitoLancio = { ...esito, a: Date.now() };
    if (!esito.ok) log.info(`#${ch} pubblicità dalla regia non partita: ${esito.motivo}`);
    return esito;
  }

  // La sveglia del lancio, e quella del preavviso in chat se la chat lo dice:
  // a `quanto` secondi dall'istante, come per le pause in programma, una volta.
  _armaLancio(ch, stato) {
    const l = stato.lancio;
    if (!l) return;
    this._sveglia(ch, 'lancio', l.quando, () => this._lancia(ch, l.secondi));
    const conf = this._confPubblicita(ch);
    if (!l.detto && pub.siDice(conf, 'prima')) {
      this._sveglia(ch, 'prima-lancio', Math.max(Date.now(), l.quando - conf.quanto * 1000), () => this._preavvisoLancio(ch));
    } else this._spegniSveglia(ch, 'prima-lancio');
  }

  async _preavvisoLancio(ch) {
    const stato = this._pub.get(ch);
    if (!stato || !this._liveState.get(ch)) return;
    const conf = this._confPubblicita(ch);
    const avviso = pub.preavvisoLancio(conf, stato, Date.now());
    if (!avviso) return;
    stato.lancio.detto = true;
    this._salvaLancio(ch, stato);
    await this._annuncio(ch, conf, this._frasePubblicita(ch, 'prima', avviso.secondi));
  }

  _salvaLancio(ch, stato) {
    if (stato.lancio) statoVivo.scrivi(ch, 'pubblicita-lancio', stato.lancio);
    else statoVivo.togli(ch, 'pubblicita-lancio');
  }

  _togliLancio(ch, stato) {
    stato.lancio = null;
    this._salvaLancio(ch, stato);
    this._spegniSveglia(ch, 'lancio');
    this._spegniSveglia(ch, 'prima-lancio');
  }

  // LA PAUSA CHE FINISCE. La sveglia e' sempre quella dell'ultima pausa (una
  // pausa nuova sostituisce la sveglia della vecchia). Si dice se la diretta
  // c'e' ancora, e dentro la tolleranza.
  async _sonoTornato(ch) {
    const stato = this._pub.get(ch);
    if (!stato) return;
    const conf = this._confPubblicita(ch);
    const fine = pub.allaFine(conf, stato, Date.now());
    if (!fine) return;
    stato.dettoDopo = true;
    stato.finisceA = 0;
    this._pubInScena(ch);
    if (fine.dire && this._liveState.get(ch)) await this._annuncio(ch, conf, this._frasePubblicita(ch, 'dopo', fine.secondi));
  }

  // GLI APPUNTAMENTI SI ALLINEANO DA SOLI.
  //
  // Un appuntamento sul calendario non e' una cosa che si mette una volta: il
  // palinsesto cambia, e a fine ottobre cambia l'ora. Un appuntamento sbagliato
  // e' peggio di nessun appuntamento, perche' manda la gente davanti a uno
  // schermo spento — quindi non si aspetta che qualcuno prema un tasto.
  async _giroEventiDiscord() {
    // Tutti quelli con un server, non «quelli coi ruoli accesi»: il calendario
    // ha il suo interruttore. E il token lo decide `tokenDi` — col bot della
    // casa la riga non ne ha uno suo, e guardare quello della riga voleva dire
    // saltare proprio loro.
    for (const ch of dcRuoli.conServer()) {
      try {
        const s = streamers.get(ch);
        const cal = settimanaFeat.perIlCalendario(s?.settings);
        if (!cal.conf.acceso) continue;
        const r = dcRuoli.get(ch);
        const token = dcApi.tokenDi(r);
        if (!token || !r?.guild) continue;
        const me = await dcApi.io(token, r.guild);
        if (!me.ok) continue;
        await dcEventi.sincronizza(token, r.guild, me, cal.conf, cal.giorni);
      } catch (e) { log.debug('eventiDiscord', ch, e?.message || e); }
    }
  }

  // IL TOKEN DI INSTAGRAM SI ALLUNGA DA SOLO. Dura sessanta giorni: quando ne
  // mancano meno di trenta si chiede a Instagram di rinnovarlo, cosi' chi si e'
  // collegato una volta non deve ricordarsi di niente. Se il rinnovo non va
  // (app tolta, permesso ritirato) si riprova al giro dopo; se scade, il
  // pannello dice di ricollegare.
  async _giroInstagram() {
    for (const login of tokens.logins('instagram')) {
      try {
        const t = tokens.get('instagram', login);
        if (!t?.accessToken || !igAccesso.daAllungare(t.expiresAt)) continue;
        const r = await igAccesso.allunga(t.accessToken);
        if (!r.ok) { instagram.ricordaRinnovo(login, r.errore); log.warn(`#${login}: rinnovo del token Instagram non riuscito — ${r.errore}`); continue; }
        tokens.save('instagram', login, { ...t, accessToken: r.token, expiresAt: r.scade });
        instagram.ricordaRinnovo(login, null);
        log.info(`#${login}: token Instagram rinnovato`);
      } catch (e) { log.warn(`#${login}: rinnovo del token Instagram — ${e?.message || e}`); }
    }
  }

  // IL PROGRAMMA DI TWITCH: rimette a posto quello che il tempo sposta (l'ora
  // legale, un segmento tolto a mano che va rimesso). Scrive solo la memoria di
  // cosa e' nostro, e solo se nel frattempo la settimana non e' stata salvata:
  // in quel caso il salvataggio ha gia' fatto il suo giro, e il nostro e' vecchio.
  // LA LINGUA DEL CANALE SU TWITCH (broadcaster_language), che vale come lingua
  // della chat quando lo streamer non ne ha scelta una. Si scrive solo se e'
  // cambiata: un salvataggio delle impostazioni per niente, quattro volte al
  // giorno per ogni canale, sarebbe un rischio senza motivo.
  async _giroLingue() {
    for (const s of streamers.list()) {
      try {
        if (!s.user_id || !prossime.suTwitch(s.login)) continue;
        const ci = await this.helix.getChannelInfo(s.user_id).catch(() => null);
        const l = String(ci?.broadcaster_language || '').slice(0, 2).toLowerCase();
        if (!l) continue;
        const ora = streamers.get(s.login)?.settings || {};
        if (ora.linguaTwitch === l) continue;
        streamers.setSettings(s.login, { ...ora, linguaTwitch: l });
      } catch (err) { log.debug('lingua', s.login, err?.message || err); }
    }
  }

  async _giroProgramma() {
    for (const s of streamers.list()) {
      try {
        const sett = settimanaFeat.settimanaDi(s.settings);
        if (!sett.twitch.acceso) continue;
        if (prossime.programmaDelloStreamer(s.login)) continue;   // il Programma e' la sua fonte: non ci si scrive
        if (!tokens.get('broadcaster', s.login)?.scopes?.includes('channel:manage:schedule')) continue;
        const e = await settimanaFeat.sincronizzaProgramma(this.helix, s.login, sett);
        if (!e.ok) continue;
        const ora = streamers.get(s.login)?.settings || {};
        const adesso = settimanaFeat.settimanaDi(ora);
        if (settimanaFeat.improntaSettimana(adesso) !== settimanaFeat.improntaSettimana(sett)) continue;
        streamers.setSettings(s.login, { ...ora, settimana: { ...adesso, twitch: { ...adesso.twitch, scritti: e.scritti } } });
      } catch (err) { log.debug('programma', s.login, err?.message || err); }
    }
  }

  _giornoEconomia() {
    try { walkonDb.pulisci(); walkonFile.pulisciTutti((l) => walkonDb.fileUsati(l)).catch(() => {}); } catch (e) { log.debug('walk-on, pulizia:', e?.message || e); }
    try { pewSerie.pulisci(); pewBit.pulisci(); pewZaino.pulisci(); presenti.pulisci(); } catch (e) { log.debug('dirette, Bit e zaino di Pewpewify:', e?.message || e); }
    for (const s of streamers.active()) {
      try {
        const e = economia.giornoEconomia(s.login);
        if (e?.tolte) log.info(`#${s.login} economia: ${e.assenti} assenti hanno perso ${e.tolte} monete`);
        const st = e?.stagione;
        if (!st) continue;
        log.info(`#${s.login} economia: finita la stagione ${st.chiave}`);
        if (!st.annuncia || !st.classifica.length) continue;
        const m = monetaDi(s.login);
        const podio = st.classifica.slice(0, 3).map((r, i) => `${i + 1}° @${r.user} (${r.monete})`).join(', ');
        const l = linguaChat(s.login);
        this.say(s.login, l === 'en' ? `🏁 The season is over: ${podio}. Everyone starts again!`
          : l === 'es' ? `🏁 Terminó la temporada: ${podio}. ¡Se vuelve a empezar!`
            : accordaMoneta(`🏁 Fine della stagione: ${podio}. %[Le|I|La|Il]% ${m.nome} %[ripartono|ripartono|riparte|riparte]%!`, m.forma));
      } catch (e) { log.debug(`#${s.login} giorno dell'economia:`, e?.message || e); }
    }
  }

  async _controllaCompleanni() {
    try {
      const { giorno, mese, anno } = compleanniFeat.oggiRoma();
      for (const s of streamers.active()) {
        const cfg = s.settings?.telegramAuguri;
        if (!cfg?.attivo) continue;
        const conf = tgConf.get(s.login);
        if (!conf?.token || !conf.chat_id) continue;
        const oggi = compleanni.oggi(s.login, giorno, mese).filter((c) => c.last_auguri !== anno);
        for (const c of oggi) {
          const testo = compleanniFeat.costruisciAuguri(cfg.messaggio, { nome: c.nome, tgUserId: c.tg_user_id });
          const r = await telegram.inviaMessaggio(conf.token, conf.chat_id, testo);
          if (r.ok) {
            compleanni.markAuguri(s.login, c.tg_user_id, anno);
            log.info(`auguri di compleanno inviati per #${s.login} → ${c.nome}`);
          }
        }
      }
    } catch (e) { log.error('controllaCompleanni:', e?.message || e); }
  }

  // Notifica "in diretta su TikTok" (Telegram + eventuale annuncio in chat).
  // Chiamata sia dal rilevamento automatico sia dal webhook /api/ext.
  // Anti-doppioni: al massimo una notifica ogni 3 ore per canale.
  async notificaTikTok(login) {
    try {
      const l = String(login || '').toLowerCase();
      const s = streamers.get(l);
      const tk = s?.settings?.tiktok;
      if (!canaleHa(l, 'notifiche')) return { ok: false, motivo: 'non nel piano' };
      if (!tk?.username) return { ok: false, motivo: 'TikTok non configurato' };
      if (Date.now() - (this._tiktokUltima.get(l) || 0) < 3 * 3600_000) return { ok: false, motivo: 'gia avvisato di recente' };
      this._tiktokUltima.set(l, Date.now());
      // Una riga della voce per questa diretta, la stessa ai due posti.
      const riga = this._rigaDiretta(l, { piattaforma: 'tiktok', login: l, titolo: '', gioco: '', id: String(Date.now() / 3600_000 | 0) });
      // Su Discord, dove lo streamer ha acceso l'avviso «TikTok».
      await this._diffondiDiscord(l, 'tiktok', l, {
        piattaforma: 'tiktok', login: l, display: s?.display || l,
        titolo: '', gioco: '', spettatori: null, url: tiktok.urlLive(tk.username),
        voce: riga, lingua: linguaChat(l),
      }, { chiudi: true }).catch(() => {});
      // Telegram (basta che il bot+gruppo siano collegati: indipendente dal
      // toggle "avviso live Twitch"). Cattura il message_id per fissarlo/eliminarlo.
      const conf = tgConf.get(l);
      if (conf?.token) {
        try {
          const testo = telegram.costruisciMessaggioTikTok({ login: l, display: s?.display || l }, tk.username, tk.messaggio, riga);
          tgDest.migra(l, conf);
          const dest = tgDest.perEvento(l, 'tiktok', l);
          const esiti = await telegram.diffondi(conf.token, dest, testo, { anteprima: true });
          // Ogni posto ricorda il SUO messaggio, come per le dirette degli
          // altri: a fine diretta si toglie dove era stato fissato, e l'id di un
          // messaggio vale solo nella chat dove e' nato.
          for (const e of esiti) {
            if (!e.ok || !e.result?.message_id) continue;
            tgMsg.segna(l, e.dest.id, chiaveTikTok(l), e.result.message_id);
            if (e.dest.pin) {
              const p = await telegram.fissaMessaggio(conf.token, e.dest.chat_id, e.result.message_id, { silenzioso: false });
              if (!p.ok) log.warn(`pin TikTok Telegram ${e.dest.titolo || e.dest.chat_id}: ${p.errore}`);
            }
          }
        } catch (e) { log.warn(`notifica TikTok Telegram #${l}:`, e?.message || e); }
      }
      // annuncio in chat (se acceso e il bot è al lavoro nella chat del canale)
      if (tk.annunciaChat && this.puoParlare(l)) {
        this.say(l, `🎵 Sono in diretta anche su TikTok! Passate a salutare 👉 ${tiktok.urlLive(tk.username)}`);
      }
      log.info(`notifica TikTok inviata per #${l}`);
      return { ok: true };
    } catch (e) { log.error(`notificaTikTok #${login}:`, e?.message || e); return { ok: false }; }
  }

  // Controlla YouTube (RSS): se è uscito un nuovo video, avvisa. Anti-doppioni
  // con l'id dell'ultimo video annunciato (persistente); primo giro = seed.
  async _controllaPost() {
    try {
      for (const s of streamers.active()) {
        // --- YouTube (RSS o, se hai messo la TUA chiave, l'API ufficiale) ---
        const yt = s.settings?.youtube;
        if (yt?.attivo && yt.canale) {
          const apiKey = yt.apiKey || '';
          const chiaveCache = yt.canale + '|' + (apiKey ? 'api' : 'rss');
          let cid = this._ytId.get(chiaveCache);
          if (cid === undefined) { cid = await youtube.risolviCanaleId(yt.canale, apiKey); this._ytId.set(chiaveCache, cid || null); }
          if (cid) {
            const v = await youtube.ultimoVideo(cid, apiKey);
            if (v?.videoId) {
              const conf = tgConf.get(s.login);
              const ultimo = conf?.yt_ultimo || '';
              if (v.videoId !== ultimo) {
                tgConf.setYtUltimo(s.login, v.videoId);
                // una diretta che riparte su YouTube e' un video nuovo con lo stesso titolo: si dice una volta
                const detto = this._ytDetto.get(s.login), ripartita = detto?.titolo === v.titolo && Date.now() - detto.ts < YT_STESSA_MS;
                this._ytDetto.set(s.login, { titolo: v.titolo, ts: Date.now() });
                if (ultimo && !ripartita) await this.notificaPost(s.login, { piattaforma: 'youtube', titolo: v.titolo, url: v.url, messaggio: yt.messaggio, annunciaChat: yt.annunciaChat });
              }
            }
          }
        }
        // --- Instagram: collegato col tasto, o col token incollato a mano ---
        await this.controllaInstagram(s.login);
        // --- Feed generici dello streamer (Instagram e qualunque altra cosa) ---
        await this._giroFeed(s.login);
        // --- TikTok (API ufficiale: account collegato in OAuth, scope video.list) ---
        const tk = s.settings?.tiktok;
        if (tk?.postAttivo && tiktok.collegato(s.login)) {
          const p = await tiktok.ultimoPostApi(s.login);
          if (p?.id) {
            const conf = tgConf.get(s.login);
            const ultimo = conf?.tk_ultimo || '';
            if (p.id !== ultimo) {
              tgConf.setTkUltimo(s.login, p.id);
              if (ultimo) await this.notificaPost(s.login, { piattaforma: 'tiktok', titolo: p.titolo, url: p.url, messaggio: tk.postMessaggio, annunciaChat: tk.postAnnunciaChat });
            }
          }
        }
      }
    } catch (e) { log.error('controllaPost:', e?.message || e); }
  }

  // I POST NUOVI DI INSTAGRAM (docs/INSTAGRAM.md, «Gli avvisi dei post»): si
  // leggono gli ultimi, si ordinano per data, si annuncia quello che e' uscito
  // dopo il segno (instagram.daAnnunciare), e l'esito resta per il pannello.
  // Lo chiamano il giro dei post e il tasto «Controlla adesso».
  async controllaInstagram(login) {
    const l = String(login || '').toLowerCase();
    const ig = streamers.get(l)?.settings?.instagram;
    const cr = ig?.attivo ? credenzialiInstagram(l) : null;
    if (!cr) return null;
    const r = await instagram.ultimiPost(cr);
    instagram.ricorda(l, r.errore ? r : null);
    if (r.errore) { instagram.segnaControllo(l, { errore: String(r.errore).slice(0, 200) }); return { errore: r.errore }; }
    const { nuovi, segno } = instagram.daAnnunciare(r.lista, segnoInstagram.get(l));
    // il segno si sposta PRIMA di annunciare: un giro che si sovrappone non annuncia due volte
    segnoInstagram.set(l, segno);
    let avviso = null;
    for (const p of nuovi) {
      const e = await this.notificaPost(l, { piattaforma: 'instagram', titolo: (p.caption || '').slice(0, 140), url: p.permalink, messaggio: ig.messaggio, annunciaChat: ig.annunciaChat });
      avviso = { quando: Date.now(), permalink: p.permalink, ts: p.ts, ok: !!e?.ok, motivo: e?.motivo || '', telegram: e?.telegram || null };
    }
    const ultimo = r.lista[0] || null;
    instagram.segnaControllo(l, { ultimo: ultimo ? { permalink: ultimo.permalink, ts: ultimo.ts } : null, nuovi: nuovi.length, avviso });
    return { nuovi: nuovi.length, avviso };
  }

  // Legge i feed che lo streamer ha collegato e avvisa quando esce una voce nuova.
  // La prima lettura NON avvisa: registra soltanto dov'eravamo, altrimenti al
  // collegamento partirebbe l'annuncio di un post vecchio.
  async _giroFeed(login) {
    const l = String(login || '').toLowerCase();
    for (const f of feedFonti.lista(l)) {
      if (!f.attivo) continue;
      try {
        const r = await feed.leggi(f.url);
        if (!r.ok) { feedFonti.segnaEsito(f.id, { errore: r.errore }); continue; }
        const v = r.voci[0];
        if (!v?.id) { feedFonti.segnaEsito(f.id, { errore: 'voce senza identificativo' }); continue; }
        const primaVolta = !f.ultimo_id;
        const nuova = v.id !== f.ultimo_id;
        feedFonti.segnaEsito(f.id, { ultimoId: v.id, titolo: v.titolo, url: v.url, errore: '' });
        if (nuova && !primaVolta) {
          await this.notificaPost(l, {
            piattaforma: ({ ig: 'instagram', tt: 'tiktok', yt: 'youtube' })[f.evento] || 'youtube',
            titolo: v.titolo || '', url: v.url || '', messaggio: f.messaggio,
          });
          log.info(`feed «${f.nome || f.url}» → nuova voce per #${l}`);
        }
      } catch (e) {
        feedFonti.segnaEsito(f.id, { errore: e?.message || 'errore' });
      }
    }
  }

  // Manda l'avviso di un nuovo post (YouTube/TikTok): gruppo Telegram + eventuale
  // annuncio in chat Twitch. Usata dal poller YouTube e dal webhook /api/ext.
  async notificaPost(login, { piattaforma = 'youtube', titolo = '', url = '', messaggio = '', annunciaChat = false } = {}) {
    try {
      const l = String(login || '').toLowerCase();
      if (!canaleHa(l, 'notifiche')) return { ok: false, motivo: 'non nel piano' };
      const s = streamers.get(l);
      // ogni piattaforma ha il suo evento: cosi «instagram» puo finire in un
      // topic e «youtube» in un altro, come lo streamer ha deciso.
      const ev = ({ instagram: 'ig', tiktok: 'tt', youtube: 'yt' })[piattaforma] || 'yt';
      // La prima riga dalla voce del canale, nella sua lingua: una per post, la
      // stessa ai due posti. Se lo streamer ha scritto il suo messaggio, vale
      // il suo, di qua e di la'.
      const riga = this._rigaAvviso(l, 'avviso-post', piattaforma);
      const conf = tgConf.get(l);
      // com'e' andata su Telegram, per chi lo vuole dire (il pannello di Instagram)
      let tg = { collegato: !!conf?.token, posti: 0, inviati: 0, errore: '' };
      if (conf?.token) {
        tgDest.migra(l, conf);
        const testo = telegram.costruisciMessaggioPost({ login: l, display: s?.display || l }, { piattaforma, titolo, url, messaggio, riga });
        const dest = tgDest.perEvento(l, ev, l);
        const esiti = await telegram.diffondi(conf.token, dest, testo, { anteprima: true }).catch((e) => [{ ok: false, errore: e?.message || String(e) }]);
        tg = { collegato: true, posti: dest.length, inviati: esiti.filter((x) => x.ok).length, errore: (esiti.find((x) => !x.ok)?.errore || '').slice(0, 200) };
      }
      // E su Discord, dove lo streamer ha acceso quell'avviso. Un post non e'
      // una diretta: niente incorniciato «è in diretta», e le parole del post,
      // non quelle che il canale ha per le dirette.
      await this._diffondiDiscord(l, ev, l, {
        piattaforma, login: l, display: s?.display || l, titolo, url, gioco: '', spettatori: null,
        voce: riga, lingua: linguaChat(l), messaggio,
      }, { post: true }).catch(() => {});
      if (annunciaChat && this.puoParlare(l) && url) {
        const info = { tiktok: ['🎵', 'TikTok'], instagram: ['📸', 'Instagram'], youtube: ['📺', 'YouTube'] }[piattaforma] || ['📺', 'YouTube'];
        this.say(l, `${info[0]} Nuovo contenuto su ${info[1]}! 👉 ${url}`);
      }
      log.info(`notifica post (${piattaforma}) inviata per #${l}`);
      return { ok: true, telegram: tg };
    } catch (e) { log.error(`notificaPost #${login}:`, e?.message || e); return { ok: false, motivo: String(e?.message || e).slice(0, 200) }; }
  }

  // stato riassuntivo per la dashboard
  // Chi e' in onda adesso. Lo stato ce l'ha gia' il bot per mille altre cose:
  // chi lo chiede da fuori (la vetrina) non deve andarlo a chiedere di nuovo
  // alla piattaforma.
  inDiretta(login) { return this.inOnda(login); }

  // IL BOT E' NELLA CHAT DEL CANALE ADESSO? E' il badge della scheda Stato, e
  // ogni piattaforma ha il suo modo di esserci: Twitch una connessione, YouTube
  // una chat che si legge solo durante una diretta, Kick un collegamento che il
  // bot usa finche' lavora. Un canale Discord una chat sua non ce l'ha: null.
  // dove: la chat di un'altra piattaforma dello stesso canale (la chat di Kick
  // di un canale di Twitch); senza, quella di casa.
  inChat(login, dove) {
    const l = String(login || '').toLowerCase();
    const p = dove || piattaformaDi(l);
    if (p === 'twitch') return !!this.units.get(l)?.connesso;
    if (p === 'youtube') return !!this.chatYT?.stato(l)?.inDiretta;
    if (p === 'kick') return !!tokenKick(l)?.accessToken && alLavoro(streamers.get(l), { inDiretta: this.inDirettaSu(l, 'kick') });
    return null;
  }

  percheInOnda(canale) {
    const perche = this._lavoraSu(canale);
    return { perche, ...(perche === 'chat' && { da: inOnda.ultimoLavoro(canale) }) };
  }

  status() {
    return {
      running: this.running,
      channels: [...this.units.keys()],
      connessi: [...this.units].filter(([, u]) => u.connesso).map(([l]) => l),
      chatKO: [...this._chatKO.keys()],         // canali con token da ricollegare
      ascoltando: [...this.listeners.keys()],   // canali sotto ascolto live (audio)
      streamers: streamers.list().length,
    };
  }
}
