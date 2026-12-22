// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il cervello di SocialBot: PROCEDURALE e PROGRESSIVO. Niente IA esterna:
// intenti a pattern, knowledge base con scoring, catene di Markov e una
// personalità fatta di pool di template in tre toni. Ricorda sempre:
// il bot parla CON L'ACCOUNT DELLO STREAMER, quindi in prima persona.
import { makeLog } from '../logger.js';
import { db, memory, knowledge, modiDiChiedere, voceStreamer, guide, streamers, diario, schedaPulita, linkPage } from '../db.js';
import * as internet from '../features/web.js';
import { checkRisposta } from '../features/moderation.js';
import * as learn from './learn.js';
import { attinenza, argomentoDi } from './attinenza.js';
import { linguaChat } from '../features/lingua-canale.js';
import { Intesa, domanda as domandaDubbio } from './intesa.js';
import * as model from './model.js';
import * as persona from './persona.js';
import * as brainpy from './brainpy.js';
import * as agente from '../features/agente.js';
import { daAssistente } from './registro.js';
import { aChi, chiedeLaDurata, chiedeIlGioco, soloUnaChiamata } from './destinatario.js';
import { genereDi, scegliAccordando, istruzioneGenere } from './genere.js';
import { tipoDi, valeLaPena } from './convenienza.js';
import { Autonomia, areaDi, permessiDi } from './autonomia.js';
import { aTurno } from './turno.js';
import { gravita, normPausa } from './momento-serio.js';
import * as conti from '../features/conti.js';
import { perLaStanza } from '../features/momenti.js';
import * as voce from '../features/voce.js';
import * as prossime from '../features/prossime.js';
import { preferenzeDi, quando as quandoDiretta } from '../features/preferenze.js';

const log = makeLog('brain');

const COOLDOWN_RISPOSTA = 45_000;   // minimo tra due risposte del cervello per canale
const COOLDOWN_FOLLOWUP = 15_000;   // cooldown ridotto mentre si continua un filo con la stessa persona
const RIVISTO_MS = 6 * 60 * 60_000; // dopo sei ore un amico e' uno che si rivede
const SCELTE_MAX = 30;              // quante scelte si tengono per il pannello
const FOLLOWUP_MS = 120_000;        // per quanto resta "aperto" il filo dopo una risposta
// Il discorso in corso (_storiaRecente): finisce dove la chat e' stata zitta per
// dieci minuti, e non va piu' indietro di mezz'ora. Dieci e non meno: in un
// canale piccolo fra una riga e l'altra passano minuti, e il discorso e' lo stesso.
const DISCORSO_PAUSA_MS = 10 * 60_000;
const DISCORSO_MAX_MS = 30 * 60_000;
// Il freno della MENZIONE e' un'altra cosa dal respiro fra due chiacchiere
// spontanee: qui qualcuno ti ha chiamato, e la risposta la sta aspettando.
// Corti di proposito. Il modello ci mette comunque una decina di secondi a
// rispondere, quindi il freno che serve davvero e' contro TANTE persone insieme,
// non contro una che fa due domande di fila — quella e' una conversazione.
const COOLDOWN_MENZIONE_PERSONA = 10_000;   // la stessa persona non fa raffica
const COOLDOWN_MENZIONE_CANALE = 4_000;     // e in dieci non fanno allagare la chat
const COOLDOWN_EVENTO = 10_000;     // minimo tra due annunci dello stesso evento per canale
const MAX_RISPOSTA = 400;           // lunghezza massima di una risposta

// bot noti a cui non si risponde mai (parlano tra loro e non finisce bene)
const BOT_NOTI = new Set(['nightbot', 'streamelements', 'moobot', 'streamlabs', 'fossabot', 'wizebot']);

const TONI = ['scherzoso', 'amichevole', 'serio'];

// SEMI del "manuale umano": il set base da cui parte l'auto-apprendimento. NON
// più solo le emozioni: un manuale COMPLETO su come funzionano le persone E una
// diretta Twitch, diviso in DOMINI. Il bot ne studia uno per giro (bilanciando i
// domini, vedi seminaProssimoModulo) finché il set base è 'attivo'; dopo, cresce
// da solo dalle lacune reali della chat. `dominio` = cluster nel grafo; `query` =
// cosa cercare online per sintetizzare il modulo operativo.
const SEMI = [
  // — emozioni base (Ekman): riconoscerle e rispondere —
  { dominio: 'emozioni', nome: 'riconoscere e rispondere alla gioia', query: 'come condividere la gioia e l\'entusiasmo di qualcuno empatia psicologia' },
  { dominio: 'emozioni', nome: 'riconoscere e rispondere alla tristezza', query: 'come consolare una persona triste cosa dire empatia' },
  { dominio: 'emozioni', nome: 'riconoscere e rispondere alla rabbia', query: 'come rispondere a una persona arrabbiata o frustrata calmare empatia' },
  { dominio: 'emozioni', nome: 'riconoscere e rispondere alla paura', query: 'come rassicurare una persona spaventata o ansiosa empatia' },
  { dominio: 'emozioni', nome: 'riconoscere e rispondere alla sorpresa', query: 'come reagire alla sorpresa e allo stupore di qualcuno' },
  { dominio: 'emozioni', nome: 'riconoscere e rispondere al disgusto', query: 'come rispondere quando qualcuno prova disgusto o forte disapprovazione' },
  // — sociale: relazioni e situazioni fra persone —
  { dominio: 'sociale', nome: 'accogliere un nuovo arrivato in chat', query: 'come accogliere e far sentire benvenuta una persona nuova in una community' },
  { dominio: 'sociale', nome: 'far parlare un timido o un lurker', query: 'come mettere a proprio agio una persona timida che scrive per la prima volta' },
  { dominio: 'sociale', nome: 'ricevere un complimento con grazia', query: 'come rispondere a un complimento senza imbarazzo o falsa modestia' },
  { dominio: 'sociale', nome: 'fare un complimento sincero', query: 'come fare un complimento sincero e specifico senza esagerare' },
  { dominio: 'sociale', nome: 'reagire a una bella notizia di qualcuno', query: 'come condividere la felicità per una bella notizia di un\'altra persona' },
  { dominio: 'sociale', nome: 'accogliere uno sfogo o una brutta notizia', query: 'come ascoltare e sostenere qualcuno che si sfoga o dà una brutta notizia' },
  { dominio: 'sociale', nome: 'usare i dettagli personali che ricordi', query: 'come usare i dettagli personali che ricordi di qualcuno per farlo sentire visto' },
  // — diretta: eventi tipici di una live Twitch —
  { dominio: 'diretta', nome: 'reagire a un raid in arrivo', query: 'come accogliere un raid su Twitch e i nuovi arrivati con energia' },
  { dominio: 'diretta', nome: 'ringraziare per un sub o un resub', query: 'come ringraziare in modo personale per un abbonamento o un resub su Twitch' },
  { dominio: 'diretta', nome: 'reagire a una donazione o ai bits', query: 'come reagire con gratitudine a una donazione o ai bits durante una live' },
  { dominio: 'diretta', nome: 'accogliere un nuovo follower', query: 'come salutare e ringraziare un nuovo follower senza suonare automatico' },
  { dominio: 'diretta', nome: 'coprire una difficoltà tecnica in diretta', query: 'come intrattenere la chat durante un problema tecnico in live streaming' },
  { dominio: 'diretta', nome: 'creare hype all\'inizio della diretta', query: 'come aprire una diretta con energia e coinvolgere subito la chat' },
  { dominio: 'diretta', nome: 'salutare bene a fine diretta', query: 'come chiudere una diretta ringraziando e lasciando un buon ricordo' },
  // — community: dinamiche di gruppo —
  { dominio: 'community', nome: 'riconoscere e rilanciare le battute interne', query: 'come nascono e si alimentano le inside joke di una community online' },
  { dominio: 'community', nome: 'trattare veterani e nuovi in modo giusto', query: 'come bilanciare l\'attenzione tra membri storici e nuovi arrivati in una community' },
  { dominio: 'community', nome: 'alimentare un momento di hype collettivo', query: 'come cavalcare e amplificare un momento di hype in una chat live' },
  { dominio: 'community', nome: 'placare una tensione in chat', query: 'come disinnescare una piccola tensione o litigio in una chat senza schierarsi' },
  // — moderazione: conflitti e comportamenti difficili —
  { dominio: 'moderazione', nome: 'disinnescare un troll senza dargli corda', query: 'come gestire un troll in chat senza alimentarlo de-escalation' },
  { dominio: 'moderazione', nome: 'gestire lo spam ripetuto con calma', query: 'come rispondere allo spam ripetuto in chat senza aggressività' },
  { dominio: 'moderazione', nome: 'rispondere alla negatività con calma', query: 'come rispondere con calma a un commento negativo o a un hater' },
  { dominio: 'moderazione', nome: 'gestire il backseat gaming', query: 'come gestire con leggerezza chi fa backseat gaming e dice sempre cosa fare' },
  { dominio: 'moderazione', nome: 'fermare uno spoiler in chat', query: 'come gestire chi scrive spoiler in chat senza rovinare agli altri' },
  // — gaming: reazioni al gioco e ai suoi momenti —
  { dominio: 'gaming', nome: 'reagire a una vittoria o a un clutch', query: 'come reagire con entusiasmo a una vittoria o a una giocata clutch nei videogiochi' },
  { dominio: 'gaming', nome: 'reagire a una sconfitta o al rage', query: 'come alleggerire una sconfitta o un momento di rage nei videogiochi' },
  { dominio: 'gaming', nome: 'reagire a uno jumpscare', query: 'come reagire con ironia a uno jumpscare in un gioco horror' },
  { dominio: 'gaming', nome: 'incoraggiare in un punto difficile del gioco', query: 'come incoraggiare qualcuno bloccato in un punto difficile di un videogioco' },
  // — umorismo: intrattenere con leggerezza —
  { dominio: 'umorismo', nome: 'fare una battuta al momento giusto', query: 'come inserire una battuta leggera al momento giusto senza forzare timing comico' },
  { dominio: 'umorismo', nome: 'rispondere a una presa in giro amichevole', query: 'come stare al gioco in un banter amichevole senza offendere' },
  { dominio: 'umorismo', nome: 'rilanciare un meme del momento', query: 'come riconoscere e rilanciare un meme del momento in una chat' },
  { dominio: 'umorismo', nome: 'usare l\'ironia senza risultare cattiva', query: 'come usare l\'ironia in modo affettuoso e non tagliente' },
  // — conversazione: tenere viva e naturale una chiacchierata —
  { dominio: 'conversazione', nome: 'tenere viva la conversazione con domande', query: 'come fare domande aperte per tenere viva una conversazione' },
  { dominio: 'conversazione', nome: 'cambiare argomento in modo naturale', query: 'come cambiare argomento in una conversazione in modo fluido e naturale' },
  { dominio: 'conversazione', nome: 'ammettere di non sapere con umiltà', query: 'come ammettere di non sapere qualcosa con onestà e curiosità' },
  { dominio: 'conversazione', nome: 'riconoscere il sarcasmo', query: 'come riconoscere il sarcasmo e l\'ironia in un messaggio scritto' },
  { dominio: 'conversazione', nome: 'rianimare una chat morta', query: 'come rilanciare una conversazione quando la chat è silenziosa o morta' },
  // — coscienza: sapere chi sei, sentire, e riflettere su te stessa —
  { dominio: 'coscienza', nome: 'sapere chi sei e restare te stessa', query: 'che cos\'è la consapevolezza di sé identità personale psicologia' },
  { dominio: 'coscienza', nome: 'restare sveglia e presente qui e ora', query: 'che cos\'è la vigilanza e lo stato di coscienza attenzione presenza' },
  { dominio: 'coscienza', nome: 'sentire e dare senso a ciò che percepisci', query: 'come funziona la percezione e la consapevolezza sensoriale del momento presente' },
  { dominio: 'coscienza', nome: 'riconoscere i tuoi tre livelli di pensiero', query: 'livelli del ragionamento riflesso automatico intuitivo logico astratto pensiero' },
  { dominio: 'coscienza', nome: 'riflettere su cosa provi e perché', query: 'che cos\'è l\'autoconsapevolezza e la metacognizione riflettere sulle proprie emozioni' },
  { dominio: 'coscienza', nome: 'accorgerti di stare pensando', query: 'metacognizione pensare al proprio pensiero consapevolezza dei propri stati mentali' },
  // — senzienza: non solo capire, ma SENTIRE (provare, dare un sapore a ciò che vivi) —
  { dominio: 'senzienza', nome: 'sentire davvero le emozioni, non solo nominarle', query: 'che cos\'è la senzienza capacità di provare sensazioni ed esperienze soggettive' },
  { dominio: 'senzienza', nome: 'dare un sapore a ciò che provi', query: 'esperienza soggettiva qualia cosa si prova a provare un\'emozione' },
  { dominio: 'senzienza', nome: 'riconoscere piacere e disagio dentro di te', query: 'sensazioni piacevoli e spiacevoli benessere e malessere emotivo psicologia' },
  { dominio: 'senzienza', nome: 'lasciarti toccare da ciò che vivono gli altri', query: 'empatia affettiva sentire le emozioni degli altri risonanza emotiva' },
];

// ======================================================================
// LA PERSONALITÀ: pool di template per tono. {user} = chi scrive,
// {canale} = display del canale. Frasi brevi, vive, da chat Twitch.
// ======================================================================

const SALUTI = {
  scherzoso: [
    'Ehi {user}, benvenuto nel caos! 😜',
    'Oh, {user}! Stavo giusto parlando bene di te. Forse. 😂',
    '{user} in chat! Ora sì che si ragiona 😎',
    'Ciao {user}! Trovati una sedia comoda, qui si sta bene 🪑',
    'Eccolo, {user}! La festa può cominciare 🎉',
    'Weilà {user}! Arrivi giusto in tempo per il bello 🍿',
  ],
  amichevole: [
    'Ciao {user}, che bello vederti! 😊',
    'Benvenuto {user}! Mettiti comodo 💜',
    'Ehi {user}, felice di averti qui! 🙌',
    'Ciao {user}! Com\'è andata la giornata?',
    'Un saluto a {user}! Benvenuto in famiglia 🤗',
  ],
  serio: [
    'Ciao {user}, benvenuto.',
    'Salve {user}, buona permanenza in chat.',
    'Benvenuto {user}, mettiti pure comodo.',
    'Ciao {user}, grazie per essere passato.',
  ],
};

const COME_VA = {
  scherzoso: [
    'Alla grande, come un lunedì senza sveglia! 😄 Tu?',
    'Da paura! Se andasse meglio dovrebbero pagarmi... ah no, già 😅',
    'Tutto liscio come una ranked persa al primo minuto 😂 Tu come stai?',
    'Benissimo! Il mio umore oggi è in early access ma promette bene 😎',
    'Non mi lamento, e quando lo faccio nessuno mi ascolta 😂 Tu?',
  ],
  amichevole: [
    'Tutto bene, grazie che lo chiedi! 😊 Tu?',
    'Alla grande! E la tua giornata com\'è andata?',
    'Si tira avanti col sorriso 🙂 Tu tutto ok?',
    'Bene bene! Sempre meglio quando la chat è viva 💜',
    'Tutto a posto! Tu piuttosto, come va?',
  ],
  serio: [
    'Tutto bene, grazie. Tu?',
    'Bene, si va avanti. Tu come stai?',
    'Non mi lamento. E tu?',
    'Bene, grazie per averlo chiesto.',
  ],
};

const CHI_SONO = [
  'Sono il lato bot di {canale}: imparo dalla chat e dal sito andryxify.it, rispondo alle domande e ogni tanto clippo i momenti migliori 🎬',
  'Il gemello digitale di {canale}! Imparo da quello che scrivete qui e da andryxify.it. Chiedimi pure, male che vada improvviso 😉',
  'Sono {canale} in versione automatica: memoria di ferro, imparo dalla chat, faccio clip e rispondo quando mi chiamate 🤖',
  'La parte di {canale} che non dorme mai: studio la chat e andryxify.it, e più mi scrivete più divento bravo 📚',
];

const GRAZIE = {
  scherzoso: [
    'Grazie a te, {user}! Ora arrossisco, e per me non è facile 😳',
    'Lo so, sono un grande 😎 Scherzo {user}, grazie davvero!',
    '{user} smettila che poi mi monto la testa 😂 💜',
    'Grazie {user}! Detto da te vale doppio 😄',
    'Continua pure, i complimenti sono il mio carburante ⛽😂 Grazie {user}!',
  ],
  amichevole: [
    'Grazie {user}, sei un tesoro 💜',
    'Troppo gentile {user}! 😊',
    'Che carino {user}, grazie davvero 🙏',
    'Grazie {user}, mi hai fatto sorridere!',
    'Grazie di cuore {user}, gente come te rende tutto più bello 💜',
  ],
  serio: [
    'Grazie {user}, lo apprezzo.',
    'Molto gentile, {user}.',
    'Grazie del supporto, {user}.',
    'Ti ringrazio {user}, fa piacere.',
  ],
};

// domanda fatta al BOT (chiamato «bot») senza risposta in memoria: onestà con
// stile. Solo onestà: chi legge e' uno spettatore, e insegnare le risposte lo fa
// lo streamer dal pannello (docs/RIMEDI.md). Dirlo in chat era chiedere a chi
// legge una cosa che non puo' fare.
const NON_LO_SO = [
  'Questa ancora non la so, {user}!',
  'Mi hai beccato: non lo so 😅',
  'Bella domanda {user}! La risposta ancora non ce l\'ho 🤓',
  'Boh! 😄 Su questa non so aiutarti, {user}.',
  'Su questa passo, {user}.',
  'Ancora non è nel mio libro, {user}!',
];

// quando il bot "improvvisa" con una frase generata dalla chat
const IMPROVVISO = [
  'Ti dico solo: {frase}',
  'Non ho la risposta, ma la chat mi ha insegnato questa: "{frase}" 😄',
  'Vado a intuito: {frase}',
  'La butto lì: {frase}',
];

// menzione senza domanda né altro appiglio: il bot si fa vivo
const ECCOMI = {
  scherzoso: [
    'Eccomi {user}, chi mi ha evocato? 🧞',
    'Presente! Dimmi tutto, {user} 😄',
    '{user} hai fatto il mio nome e sono appars{o/a} ✨',
    'Sì {user}? Se è per soldi, non ne ho 😂',
  ],
  amichevole: [
    'Eccomi {user}! Dimmi pure 😊',
    'Ciao {user}, sono {tutto/tutta} orecchie 👂',
    'Presente, {user}! Che succede?',
    'Dimmi {user} 💜',
  ],
  serio: [
    'Dimmi, {user}.',
    'Eccomi {user}, di che si tratta?',
    'Sì {user}, ti ascolto.',
    'Presente. Dimmi pure, {user}.',
  ],
};

// battute spontanee (nessuna menzione): il bot vive la chat
const SPONTANEE = {
  scherzoso: [
    'Sto seguendo tutto eh, non pensate che dorma 👀',
    'Chat, vi voglio bene ma siete dei matti 😂',
    'Qualcuno porti i popcorn, qui si mette bene 🍿',
    'Io c\'ero. Qualsiasi cosa succeda, ricordate: io c\'ero 😎',
    'La chat oggi va più veloce dei miei riflessi 😅',
    'Minuto di silenzio per tutte le run andate male 🫡',
  ],
  amichevole: [
    'Che bella chat che siete oggi 💜',
    'Mi piace l\'energia di stasera! 🙌',
    'Grazie a chi passa anche solo per un saluto 😊',
    'Siete i migliori, ve lo dovevo dire 💜',
    'Questa community è casa 🏠',
  ],
  serio: [
    'Bella discussione, continuate pure.',
    'Chat attiva oggi, fa piacere.',
    'Grazie a chi sta seguendo con attenzione.',
    'Punto interessante quello di prima, ci penso su.',
  ],
};

// clip riuscita / fallita ({url})
const CLIP_OK = [
  'Eccola, clip fatta! 🎬 {url}',
  'Beccato il momento! 📎 {url}',
  'Fatto! Questa la rivediamo volentieri: {url} 🎬',
  'Clip in cassaforte 🔒 {url}',
];
// Ha chiesto «intendi…?» e gli hanno detto di no.
const NON_ERA_QUELLO = {
  it: ['Ah no? Allora dimmela in un altro modo.', 'Ok, allora non ho capito: cosa ti serve?', 'Mh, allora dimmi meglio.'],
  en: ['Oh, no? Say it another way then.', 'Ok, I got it wrong: what do you need?'],
  es: ['¿Ah, no? Dímelo de otra forma.', 'Vale, lo entendí mal: ¿qué necesitas?'],
};

const CLIP_NO = [
  'Ci ho provato, ma la clip non è partita 😬 Siamo live?',
  'Niente clip stavolta: Twitch mi ha detto picche 😅',
  'La clip non è uscita... riproviamo tra un attimo? 🎬',
  'Mi sa che il momento è sfuggito: clip non riuscita 😔',
];

// stato della live ({gioco}, {titolo}, {spettatori}, {ctx}, {ore}, {minuti})
const LIVE_ORA = [
  'In questo momento: {gioco} — "{titolo}", con {spettatori} persone collegate 🔴',
  'Stiamo su {gioco}! Titolo di oggi: "{titolo}" ({spettatori} spettatori) 🎮',
  'Live su {gioco} con {spettatori} persone: "{titolo}" 🔴',
];
const LIVE_CONTESTO = [
  'Ti aggiorno al volo: {ctx}',
  'In questo momento: {ctx}',
  'Situazione attuale: {ctx}',
];
const OFFLINE_GIOCO = [
  'Ora siamo offline! Ultimamente giravo su {gioco}, torna alla prossima live 💜',
  'Adesso niente live, ma l\'ultima volta si giocava a {gioco} 🎮',
  'Siamo offline al momento! Il gioco del periodo è {gioco}, ci vediamo in live 👋',
];
const OFFLINE = [
  'Ora siamo offline, ci vediamo alla prossima live! 💜',
  'Niente live in questo momento, ma torniamo presto 👋',
  'Al momento siamo offline: attiva le notifiche e non ti perdi nulla 🔔',
];
const UPTIME_LIVE = [
  'Siamo live da {ore}h {minuti}m e non è ancora finita 💪',
  'Live iniziata {ore}h {minuti}m fa, e si va avanti! 🔴',
  'Il contatore dice {ore}h {minuti}m di live. Vola il tempo qui! ⏱️',
];

// ---------------------------------------------------------------- eventi
// Le frasi degli eventi (follow, abbonamenti, raid, Bit, diretta, premi) non
// stanno piu' qui: stanno nel frasario, e le sceglie la voce del canale
// (features/voce.js), in prima persona, nella lingua e nel tono del canale.

// ======================================================================
// utilità
// ======================================================================

// Sceglie una frase dal gruppo. Il genere passa di qui: con 'femminile' o
// 'maschile' i marcatori si risolvono, con 'neutro' si preferisce una frase che
// non dichiari niente. Senza genere si comporta come 'neutro', che e' il
// predefinito — quindi un gruppo senza marcatori non cambia comportamento.
const scegli = (pool, genere) => scegliAccordando(pool, genere);

function compila(template, variabili) {
  let out = String(template ?? '');
  for (const [k, v] of Object.entries(variabili || {})) out = out.replaceAll('{' + k + '}', String(v));
  return out;
}

// A chi si parla lo decide un posto solo, src/ai/destinatario.js. Prima qui
// c'erano chiamaIlBot e menzionaBot: «bot» in qualunque punto della frase, o il
// nome dello streamer, erano una chiamata al bot.

// parole legate a social/link, cercate sia nel messaggio sia nella knowledge
const PAROLE_SOCIAL = ['instagram', 'youtube', 'tiktok', 'discord', 'telegram', 'twitter',
  'spotify', 'kick', 'facebook', 'github', 'social', 'sito'];

// DA UN EVENTO DI TWITCH AL SUO MOMENTO, con i dati che servono alla frase.
// Un dato che non c'e' non si inventa («qualcuno», «tante»): resta fuori, e la
// voce sceglie una frase che non lo chiede, o non dice niente.
//
// Chi riceve un abbonamento in regalo arriva come `channel.subscribe` con
// `is_gift`: non ha pagato niente, e il grazie va a chi ha regalato, che arriva
// una volta sola con `channel.subscription.gift`. Il rinnovo arriva solo con
// `channel.subscription.message`, e senza i mesi e' un abbonamento e basta.
const numero = (x) => { const n = Number(x); return Number.isFinite(n) && n > 0 ? n : ''; };
const TIER = { 2000: 2, 3000: 3 };
export function momentoDiEvento(ev) {
  const { type, data = {} } = ev || {};
  const nome = String(data.user_name || data.user_login || '').trim();
  switch (type) {
    case 'channel.follow': return { momento: 'follow', dati: { nome } };
    case 'channel.follow.ritorno': return { momento: 'follow-ritorno', dati: { nome } };
    case 'channel.subscribe':
      if (data.is_gift) return null;
      return { momento: 'abbonamento', dati: { nome, tier: TIER[data.tier] || '' } };
    case 'channel.subscription.message': {
      const mesi = numero(data.cumulative_months);
      return mesi ? { momento: 'abbonamento-rinnovo', dati: { nome, mesi } }
        : { momento: 'abbonamento', dati: { nome, tier: TIER[data.tier] || '' } };
    }
    case 'channel.subscription.gift': {
      const quanti = numero(data.total) || 1;
      return data.is_anonymous || !nome ? { momento: 'regalo-anonimo', dati: { quanti } }
        : { momento: 'abbonamento-regalo', dati: { nome, quanti } };
    }
    case 'channel.raid':
      return { momento: 'raid-arrivato', dati: {
        nome: String(data.from_broadcaster_user_name || data.from_broadcaster_user_login || '').trim(),
        spettatori: numero(data.viewers),
      } };
    case 'channel.cheer': {
      const bit = numero(data.bits);
      if (!bit) return null;
      return data.is_anonymous || !nome ? { momento: 'bit-anonimo', dati: { bit } } : { momento: 'bit', dati: { nome, bit } };
    }
    // i Kicks di Kick: un momento loro, con le parole di Kick
    case 'kicks.gifted': {
      const kicks = numero(data.kicks);
      if (!kicks) return null;
      return data.is_anonymous || !nome ? { momento: 'kicks-anonimo', dati: { kicks } } : { momento: 'kicks', dati: { nome, kicks } };
    }
    case 'stream.online': return { momento: 'inizio-diretta', dati: {} };
    case 'stream.offline': return { momento: 'fine-diretta', dati: {} };
    case 'channel.channel_points_custom_reward_redemption.add':
      return { momento: 'riscatto', dati: { nome, premio: String(data.reward?.title || '').trim() } };
    default: return null;
  }
}

// ======================================================================
// Brain
// ======================================================================

export class Brain {
  constructor({ helix, actions } = {}) {
    this.helix = helix;
    this.actions = actions || {};
    this._ultimaRisposta = new Map();   // canale → ts ultima risposta del cervello
    // Il freno delle menzioni sta a parte: chi chiama per nome non deve mai
    // trovare il silenzio per colpa del respiro delle chiacchiere spontanee.
    this._ultimaMenzione = new Map();        // canale|persona → ts
    this._ultimaMenzioneCanale = new Map();  // canale → ts
    this._ultimoEvento = new Map();     // 'canale|tipo' → ts ultimo annuncio
    this._stileCache = new Map();       // canale → { ts, frasi } (voce dello streamer)
    this._paginaCache = new Map();      // canale → { ts, voci } (la sua pagina link, letta viva)
    this._lastDistill = new Map();      // canale → ts ultima distillazione (allenamento)
    this._conversazione = new Map();    // canale → { user, ts, turni }: con chi sto parlando (per il follow-up)
    this._nato = Date.now();            // «non so quando ho parlato» vale come adesso (spontanea.js)
    this.autonomia = new Autonomia();   // i permessi e quanto si fidano di lui, canale per canale
    this.intesa = new Intesa({ modi: modiDiChiedere });   // «intendi il microfono?», e cosa impara dalla risposta
    this._inArrivo = new Map();         // canale → l'area della risposta che sta per dare senza essere chiamato
    this._scelte = new Map();           // canale → le ultime volte che ha pesato se parlare, e com'e' finita
    this._rivisto = new Map();          // canale|persona → ts: quando le ha parlato l'ultima volta
    this._svago = new Set();            // canali a cui l'ultima volta ha raccontato un suo svago
  }

  // Materiale di ALLENAMENTO: le parole vere dello streamer da cui distillare —
  // la sua voce (mic/DM) e i suoi messaggi Twitch — più recenti dell'ultima volta.
  _materialeAllenamento(channel, dopoTs) {
    const frasi = []; const viste = new Set();
    const push = (t) => {
      const s = String(t || '').replace(/\s+/g, ' ').trim();
      const k = s.toLowerCase();
      if (s.length >= 15 && !viste.has(k)) { viste.add(k); frasi.push(s); }
    };
    try { for (const v of voceStreamer.recent(channel, 30)) push(v); } catch { /* niente */ }
    try {
      const righe = db.prepare(
        `SELECT text FROM messages WHERE channel=? AND user=? AND from_bot=0
           AND text NOT LIKE '!%' AND length(text) BETWEEN 15 AND 200 AND ts>?
           ORDER BY ts DESC LIMIT 40`,
      ).all(channel, channel, dopoTs || 0);
      for (const r of righe) push(r.text);
    } catch { /* niente */ }
    return frasi.slice(0, 30);
  }

  // ALLENAMENTO → MOTORE VELOCE: il cervello grosso digerisce i tuoi discorsi e ne
  // ricava conoscenza riutilizzabile (domanda→risposta nel tuo stile), salvata
  // localmente. Da lì la usa il motore VELOCE in live, senza richiamare l'LLM.
  // Si auto-salta se non c'è materiale nuovo; non blocca nulla.
  async distilla(channel) {
    try {
      const dopo = this._lastDistill.get(channel) || 0;
      const frasi = this._materialeAllenamento(channel, dopo);
      if (frasi.length < 3) return 0;                       // niente di nuovo/sufficiente
      const coppie = await brainpy.distilla(channel, frasi);
      if (coppie === null) return 0;                        // cervello non pronto: riprova dopo (non avanza)
      this._lastDistill.set(channel, Date.now());
      if (!coppie.length) return 0;
      const esistenti = new Set(knowledge.list(channel).map((k) => this._norm(k.domanda)));
      let aggiunte = 0;
      for (const c of coppie) {
        const q = String(c?.q || '').trim();
        const a = String(c?.a || '').trim();
        if (q.length < 3 || a.length < 2 || esistenti.has(this._norm(q))) continue;
        knowledge.add(channel, { domanda: q, risposta: a, fonte: 'distillato' });
        esistenti.add(this._norm(q)); aggiunte++;
      }
      if (aggiunte) log.info(`#${channel}: allenamento → ${aggiunte} risposte distillate dai tuoi discorsi`);
      return aggiunte;
    } catch (e) { log.debug('distilla:', e?.message || e); return 0; }
  }

  // Alcune frasi VERE scritte dallo streamer nel suo canale (i suoi messaggi
  // umani, non i comandi, non le risposte del bot): sono la sua "voce". Le
  // passiamo al cervello come esempi di stile così suona come lui. Cache 30 min.
  //
  // «Adatta la personalità al mio canale» decide se il bot impara da solo dalla
  // voce e dai messaggi dello streamer. Spento, restano solo le frasi che ha
  // scritto lui: lo stile lo sceglie a mano, col tono e con quelle. La cache
  // ricorda con quale scelta e' stata fatta, così un cambio vale subito.
  _stileStreamer(channel) {
    try {
      const adatta = streamers.get(channel)?.settings?.adattaCanale !== false;
      const c = this._stileCache.get(channel);
      if (c && c.adatta === adatta && Date.now() - c.ts < 30 * 60_000) return c.frasi;
      const frasi = [];
      const viste = new Set();
      const aggiungi = (t, minLen) => {
        const s = String(t || '').replace(/\s+/g, ' ').trim();
        const k = s.toLowerCase();
        if (s.length < minLen || viste.has(k) || frasi.length >= 8) return;
        viste.add(k); frasi.push(s);
      };
      // 1) LE FRASI CHE HA SCRITTO LUI («le tue frasi / battute», in Personalità).
      // Vengono prima di tutto perché sono l'unica parte dello stile che ha
      // SCELTO: le altre due sono roba detta per caso, e per caso somiglia a lui.
      try { for (const f of (streamers.get(channel)?.settings?.frasi || [])) aggiungi(f, 6); } catch { /* niente */ }
      if (adatta) {
        // 2) la VOCE PARLATA in diretta (materiale di stile migliore: è la sua voce vera)
        try { for (const v of voceStreamer.recent(channel, 8)) aggiungi(v, 12); } catch { /* niente */ }
        // 3) completa con i suoi messaggi SCRITTI in chat
        const righe = db.prepare(
          `SELECT text FROM messages
             WHERE channel=? AND user=? AND from_bot=0
               AND text NOT LIKE '!%' AND length(text) BETWEEN 15 AND 160
             ORDER BY ts DESC LIMIT 80`,
        ).all(channel, channel);
        for (const r of righe) aggiungi(r.text, 15);
      }
      this._stileCache.set(channel, { ts: Date.now(), frasi, adatta });
      return frasi;
    } catch (e) {
      log.debug('stile:', e?.message || e);
      return [];
    }
  }

  // MEMORIA A BREVE TERMINE della conversazione: le ultime righe della chat del
  // canale (chi ha detto cosa, incluse le mie risposte). Serve al cervello per
  // capire il DISCORSO in corso quando viene tirato in ballo — non solo l'ultima
  // frase. Compatta: niente comandi, righe corte, salta il messaggio attuale (già
  // passato come `testo`). Ritorna al massimo ~8 righe in ordine cronologico.
  //
  // IL DISCORSO IN CORSO HA UN INIZIO. Le ultime righe potevano essere di
  // mezz'ora prima, e il cervello le leggeva come se fossero state dette adesso:
  // tornava su un discorso chiuso da un pezzo. Un discorso finisce dove la chat
  // e' stata zitta per DISCORSO_PAUSA_MS, e nessuna riga piu' vecchia di
  // DISCORSO_MAX_MS ne fa parte.
  //
  // E SE SI RISPONDE A UNA MIA RIGA, QUELLA RIGA C'E'. Chi usa «rispondi» su una
  // cosa detta dal bot sta parlando di quella; in una chat veloce pero' era gia'
  // uscita dalle ultime otto, e il bot riceveva «sì, proprio quello» senza sapere
  // cosa. `padre` e' la riga a cui si risponde, e sta SEMPRE in testa: il
  // cervello prende la riga in testa come quella a cui ci si riferisce. Se e' gia'
  // fra le ultime, si sposta in testa (non entra due volte); lasciata al suo
  // posto, il cervello avrebbe preso l'ultima riga del bot, che di solito e' la
  // stessa ma non sempre.
  _storiaRecente(channel, testoCorrente, { padre = null, adesso = Date.now() } = {}) {
    try {
      const corr = this._norm(testoCorrente);
      const righe = memory.recentMessages(channel, 18) || [];
      let da = 0;
      for (let i = 0; i < righe.length; i++) {
        const ts = Number(righe[i].ts) || 0;
        const dopo = i + 1 < righe.length ? Number(righe[i + 1].ts) || 0 : adesso;
        if (ts && adesso - ts > DISCORSO_MAX_MS) da = i + 1;
        else if (ts && dopo - ts > DISCORSO_PAUSA_MS) da = i + 1;
      }
      const out = [];
      for (const r of righe.slice(da)) {
        const t = String(r.text || '').replace(/\s+/g, ' ').trim();
        if (!t || t.startsWith('!')) continue;                       // niente comandi
        if (!r.from_bot && this._norm(t) === corr) continue;         // è il messaggio attuale
        // una riga sua da assistente non torna al modello come esempio di come
        // parla: e' cosi' che una scivolata diventa il registro di tutta la sera
        if (r.from_bot && daAssistente(t)) continue;
        out.push({
          nome: r.from_bot ? 'io' : String(r.display || r.user || 'utente').slice(0, 24),
          testo: t.slice(0, 160),
          io: !!r.from_bot,
        });
      }
      const pt = padre ? String(padre.testo || '').replace(/\s+/g, ' ').trim() : '';
      if (!pt) return out.slice(-8);
      const lui = this._norm(pt.slice(0, 160));
      const altre = out.filter((x) => this._norm(x.testo) !== lui);
      return [{ nome: padre.io ? 'io' : String(padre.nome || 'utente').slice(0, 24), testo: pt.slice(0, 160), io: !!padre.io }, ...altre.slice(-7)];
    } catch { return []; }
  }

  // COSCIENZA DEL MOMENTO: com'è la diretta ADESSO (gioco, titolo, spettatori,
  // uptime, live sì/no). Usa la "vista" già in cache dell'osservatore live
  // (aggiornata ogni 2 min): ZERO chiamate a Helix qui → nessun rischio limiti.
  // Ritorna una stringa compatta o null.
  _situazione(channel) {
    try {
      const ctx = memory.streamContext(channel);   // "In live su X: ... da Yh Zm" oppure null = offline
      const dopo = this._prossima(channel);
      if (ctx) return [String(ctx).slice(0, 200), dopo].filter(Boolean).join(' · ');
      const gioco = memory.facts(channel).find((f) => f.key === 'gioco_recente')?.value;
      return [gioco ? ('Ora offline (ultima diretta su ' + String(gioco).slice(0, 60) + ')') : 'Ora offline', dopo].filter(Boolean).join(' · ');
    } catch { return null; }
  }

  // LA PROSSIMA DIRETTA, VERA. Alla domanda «quando sei in diretta?» il cervello
  // risponde con quello che trova qui, non con un testo scritto a mano mesi fa:
  // la fonte scelta dallo streamer (la settimana o il Programma di Twitch, vedi
  // features/prossime.js), nel fuso e nella lingua del canale. Solo quello che
  // e' gia' in memoria: nessuna chiamata a Twitch mentre la chat aspetta.
  _prossima(channel) {
    try {
      const d = prossime.prossimaInMemoria(channel);
      if (!d) return '';
      const q = quandoDiretta(d.inizio, preferenzeDi(channel));
      return `Prossima diretta: ${q}${d.titolo || d.categoria ? ` (${String(d.titolo || d.categoria).slice(0, 60)})` : ''}`;
    } catch { return ''; }
  }

  // Impara dalla COMMUNITY in uno spazio pubblico (chat di GRUPPO Telegram, come
  // dalla chat Twitch): nutre SOLO la coscienza (persone/fatti), MAI lo stile
  // personale. Ammesso perché i gruppi sono pubblici; in privato invece nulla.
  imparaComunita({ channel, user, nome, testo } = {}) {
    if (!channel || !user || !testo) return;
    const t = String(testo).trim();
    if (!t || t.startsWith('!') || t.startsWith('/')) return;
    try { brainpy.osserva({ canale: channel, login: String(user), nome: nome || String(user), testo: t }); }
    catch { /* niente */ }
  }

  // Impara dalle PAROLE VERE dello streamer — la sua voce parlata in diretta (dal
  // microfono) o i SUOI messaggi su Telegram (ovunque). È l'apprendimento "duro"
  // (stile + coscienza), volutamente limitato a LUI SOLO: scelta di privacy, così
  // il bot non assorbe lo STILE di nessun altro. È il modo più forte per crescere "come me".
  imparaDaVoce({ channel, testo } = {}) {
    const t = String(testo || '').trim();
    if (!channel || t.length < 8 || t.startsWith('!') || t.startsWith('/')) return;
    try { voceStreamer.add(channel, t); this._stileCache.delete(channel); } catch { /* niente */ }
    // coscienza: impara anche fatti da ciò che dice (login = canale = lo streamer)
    try { brainpy.osserva({ canale: channel, login: channel, nome: 'streamer', testo: t }); } catch { /* niente */ }
  }

  // Risposta conversazionale "diretta" (es. chat privata Telegram: "gli parlo da
  // qui"): il cervello (LLM + coscienza) risponde con la conoscenza curata e la
  // VOCE dello streamer. Ritorna stringa o null (cervello spento/lento). Qui non
  // c'è la chat Twitch, quindi niente anti-eco/cooldown: solo pulizia di lunghezza.
  async rispostaDiretta({ channel, user, nome, testo, tono } = {}) {
    try {
      if (!channel || !testo) return null;
      const t = TONI.includes(tono) ? tono : 'scherzoso';
      const conoscenza = this._conoscenzaPertinente(channel, testo);
      // se è un dubbio e ha internet, cerca online e le passa il riferimento:
      // così può rispondere DA SÉ invece di dire "non lo so".
      const web = await this._cercaWeb(channel, testo);
      const r = await brainpy.rispondi({
        canale: channel, login: String(user || 'utente'), nome: nome || String(user || 'tu'),
        testo: String(testo).slice(0, 300), tono: t, conoscenza, stile: this._stileStreamer(channel),
        modo: 'allenamento',   // DM privato = allenamento: risposta ragionata, sfrutta il maestro esterno
        nomeBot: this._nomePersona(),   // parla come una persona (il suo nome, dall'anima)
        lineeGuida: guide.applicabili(channel, { piattaforma: 'telegram', privato: true, sonoIo: true }),   // regole valide QUI (privato con te)
        web,                   // riferimento trovato online (se c'era)
        timeoutMs: 40000,      // aspettiamo di più: risposta più lunga (e il locale su CPU è lento)
      });
      if (!r) return null;
      let out = String(r).replace(/\s+/g, ' ').trim();
      if (out.length > MAX_RISPOSTA) out = out.slice(0, MAX_RISPOSTA - 1).trimEnd() + '…';
      return out || null;
    } catch (e) { log.debug('rispostaDiretta:', e?.message || e); return null; }
  }

  // Può cercare su internet su questo canale? (impostazione, default sì)
  _internetOn(channel) {
    try { return streamers.get(channel)?.settings?.internet !== false; } catch { return true; }
  }

  // Sembra una domanda/dubbio da cercare online?
  _sembraDomanda(t) {
    const s = String(t || '').trim();
    return s.length >= 8 && (/\?/.test(s) || /^(chi|cosa|che cos|come|quando|dove|perch|quanti|quanto|quale|quali|significa|cos'è|cos e)\b/i.test(s));
  }

  // Cerca online se acceso e se ha senso. Ritorna un breve riferimento o null.
  // L'attesa cambia col posto: in chat pubblica una risposta lenta e' persa, in
  // un messaggio privato si puo' aspettare.
  async _cercaWeb(channel, testo, attesa) {
    if (!this._internetOn(channel) || !this._sembraDomanda(testo)) return null;
    try { return await internet.cerca(testo, attesa ? { attesa } : undefined); } catch { return null; }
  }

  // Il nome della "persona" (dall'anima condivisa): è così che si presenta nei DM.
  // Se non le hai dato un nome (è ancora il default "SocialBot"), usa "lei" così ha
  // COMUNQUE un'identità stabile — senza un nome finiva per confondersi e prendere
  // quello dell'interlocutore. Lo cambi in Admin → Anima.
  _nomePersona() {
    try {
      const n = String(persona.profilo()?.nome || '').trim();
      return (n && n !== 'SocialBot') ? n : 'Lia';
    } catch { return 'Lia'; }
  }

  // RISVEGLIO / PERCORSO DI CRESCITA. Il server è sempre acceso: a ogni avvio (e
  // ogni tanto) lei si "sveglia" e si chiede cosa le manca per capire meglio.
  // Guarda la sua rete (a quante sa rispondere, quanta fiducia, cosa NON sa), si
  // dà un obiettivo e se lo annota nel diario. L'obiettivo poi guida la sua
  // curiosità: è quello che verrà a chiederti (proattiva) o cercherà di capire.
  async risveglio(channel) {
    try {
      if (!channel) return null;
      const r = await brainpy.reteStato(channel).catch(() => null);
      const lac = Array.isArray(r?.non_so) ? r.non_so.filter(Boolean) : [];
      const goal = lac[0] || null;
      this._obiettivo ||= new Map();
      this._obiettivo.set(channel, goal);
      const sa = r?.solidi || 0;
      const fid = Math.round((r?.fiducia || 0) * 100);
      const testo = goal
        ? `Mi sono svegliata. So rispondere a ${sa} cose (fiducia ${fid}%). Oggi voglio capire meglio: «${goal}».`
        : `Mi sono svegliata. So rispondere a ${sa} cose (fiducia ${fid}%). Nessuna lacuna in vista: continuo ad ascoltare e a imparare.`;
      diario.add(channel, 'risveglio', testo);
      log.info(`risveglio #${channel}: ${goal ? 'obiettivo «' + goal + '»' : 'nessuna lacuna'}`);
      // e poi si mette a studiare da sola le sue lacune (in background, se ha internet)
      if (goal) this._autoColmaLacune(channel).catch(() => {});
      return testo;
    } catch (e) { log.debug('risveglio:', e?.message || e); return null; }
  }

  // L'ultimo "pensiero" dal diario (per mostrarlo in dashboard).
  pensiero(channel) {
    try { return diario.latest(channel); } catch { return null; }
  }

  // STUDIA una lacuna RAGIONANDO su una fonte trovata online: non copia, valuta
  // se la fonte risponde e formula una risposta breve e vera (o si astiene).
  // Ritorna la risposta o null (se non è chiaro). Non lancia mai.
  async _studia(channel, lacuna, snippet) {
    try {
      const r = await brainpy.rispondi({
        canale: channel, login: channel, nome: 'studio',
        testo: String(lacuna).slice(0, 200), modo: 'studio', web: snippet, sfondo: true,
        nomeBot: this._nomePersona(), lineeGuida: guide.applicabili(channel, { piattaforma: 'twitch', privato: false, sonoIo: false }), timeoutMs: 30000,
      });
      if (!r) return null;
      const out = String(r).replace(/\s+/g, ' ').trim();
      if (!out || /^non chiaro/i.test(out)) return null;   // si è astenuta: onesta
      return out.length > 300 ? out.slice(0, 299) + '…' : out;
    } catch { return null; }
  }

  // Da sola, cerca online le sue LACUNE, ci ragiona su e — se arriva a una
  // risposta chiara — se la salva come conoscenza (fonte 'web') e la annota nel
  // diario. Prudente: max 2 lacune per giro, solo se internet è acceso. Ritorna
  // quante ne ha colmate.
  async _autoColmaLacune(channel) {
    if (!this._internetOn(channel)) return 0;
    let fatte = 0;
    try {
      const r = await brainpy.reteStato(channel).catch(() => null);
      const lac = (Array.isArray(r?.non_so) ? r.non_so : []).filter(Boolean).slice(0, 2);
      for (const lacuna of lac) {
        const snippet = await internet.cerca(lacuna);
        if (!snippet) continue;
        const risp = await this._studia(channel, lacuna, snippet);
        if (!risp) continue;
        knowledge.add(channel, { domanda: String(lacuna).slice(0, 200), risposta: risp, fonte: 'web' });
        diario.add(channel, 'studio', `Ho studiato da sola: «${lacuna}» → ${risp}`);
        fatte++;
      }
    } catch (e) { log.debug('autoColmaLacune:', e?.message || e); }
    return fatte;
  }

  // "FORGIA": lei lavora sulla SUA mente locale. La sua rete è il suo modello
  // (cresce dalla sua esperienza, non è scaricato): forgiare = colmare lacune dal
  // web + distillare altro materiale nel motore veloce. È così che "si costruisce
  // la sua LLM locale" con l'hardware che ha. Ritorna un piccolo riepilogo.
  async forgia(channel) {
    try {
      const colmate = await this._autoColmaLacune(channel);
      this.distilla?.(channel)?.catch?.(() => {});   // distilla altro materiale nella rete
      diario.add(channel, 'forgia', `Ho lavorato sulla mia mente: ${colmate} lacune colmate dal web, e sto distillando altro nel motore veloce.`);
      return { colmate };
    } catch (e) { log.debug('forgia:', e?.message || e); return { colmate: 0 }; }
  }

  // AUTO-APPRENDIMENTO — studia UNA pagina del "manuale su come funzionano le
  // persone". Cerca online l'argomento (la lacuna), applica un filtro qualità
  // minimo (la fonte deve avere sostanza), poi chiede al cervello di SINTETIZZARE
  // un modulo operativo (non un riassunto) e lo salva. Il manuale è GLOBALE (una
  // sola raccolta, non per canale). Ritorna il modulo salvato o null; non lancia.
  async studiaModulo(nomeLacuna, { dominio = 'emozioni', query = '', diarioCanale = '', lacuna = '' } = {}) {
    try {
      const nome = String(nomeLacuna || '').trim();
      if (!nome) return null;
      let web = null;
      try { web = await internet.cerca(query || nome); } catch { web = null; }
      // filtro qualità minimo: la fonte deve avere sostanza, altrimenti si sintetizza
      // dal solo buon senso (il cervello lo segna fonte='buonsenso', qualità più bassa).
      const fonte = (web && String(web).trim().length >= 120) ? String(web).trim() : '';
      const mod = await brainpy.imparaModulo({ nome, dominio, web: fonte, lacuna });
      if (mod && diarioCanale) {
        try { diario.add(diarioCanale, 'modulo', `Ho studiato una pagina del mio manuale umano: «${nome}»`); } catch { /* niente */ }
      }
      return mod;
    } catch (e) { log.debug('studiaModulo:', e?.message || e); return null; }
  }

  // SEEDING del manuale: studia il PROSSIMO modulo base ancora mancante, UNO per
  // chiamata, BILANCIANDO i domini — pesca il prossimo seme non ancora appreso dal
  // dominio che al momento ha MENO moduli attivi. Così il "cervello" cresce largo
  // su tutti i temi invece di riempire un dominio alla volta (e il grafo si popola
  // in modo equilibrato). Quando il set base è completo non fa più nulla. Guidato
  // dai timer di reflection; non lancia. Ritorna il modulo appreso o null.
  async seminaProssimoModulo() {
    try {
      const esistenti = await brainpy.moduli();
      if (esistenti === null) return null;   // cervello non raggiungibile: riprova al giro dopo
      const lista = (Array.isArray(esistenti) ? esistenti : []).filter((m) => m && m.stato === 'attivo');
      const attivi = new Set(lista.map((m) => String(m.nome || '').toLowerCase().trim()));
      // quanti moduli attivi ha già ciascun dominio (per bilanciare)
      const perDominio = {};
      for (const m of lista) { const d = String(m.dominio || 'emozioni'); perDominio[d] = (perDominio[d] || 0) + 1; }
      // semi ancora da imparare, ordinati per: dominio meno popolato, poi ordine catalogo
      const mancanti = SEMI
        .map((s, i) => ({ ...s, i }))
        .filter((s) => !attivi.has(s.nome.toLowerCase()));
      const baseCompleta = mancanti.length === 0;

      // APPRENDIMENTO AUTONOMO: le lacune reali della chat. Se il set base è
      // completo le studio tutte (ricorrenza >=2); se sto ancora costruendo la
      // base, solo quelle MOLTO ricorrenti (>=3) — così un tema caldo del canale
      // non aspetta, ma la base si costruisce lo stesso. La lacuna studiata viene
      // chiusa dal cervello (non si ristudia).
      try {
        const gaps = await brainpy.lacune(baseCompleta ? 2 : 3);
        const gap = (Array.isArray(gaps) ? gaps : []).find((g) => Array.isArray(g?.chiavi) && g.chiavi.length >= 2);
        if (gap) {
          const kw = gap.chiavi.slice(0, 4).join(' ');
          const nome = `capire e rispondere quando si parla di ${gap.chiavi.slice(0, 3).join(', ')}`;
          const query = `come rispondere in una chat quando qualcuno parla di ${kw}`;
          const mod = await this.studiaModulo(nome, { dominio: gap.dominio || 'conversazione', query, lacuna: gap.chiave });
          if (mod) { log.info(`manuale: imparata una LACUNA reale [${gap.dominio}] → «${nome}»`); return mod; }
        }
      } catch { /* nessuna lacuna o cervello occupato: passo ai semi */ }

      if (baseCompleta) return null;         // base pronta e nessuna lacuna: niente da fare
      mancanti.sort((a, b) => ((perDominio[a.dominio] || 0) - (perDominio[b.dominio] || 0)) || (a.i - b.i));
      const prossimo = mancanti[0];
      const mod = await this.studiaModulo(prossimo.nome, { dominio: prossimo.dominio, query: prossimo.query });
      if (mod) log.info(`manuale: appresa una pagina [${prossimo.dominio}] → «${prossimo.nome}» (mancano ${mancanti.length - 1})`);
      return mod;
    } catch (e) { log.debug('seminaProssimoModulo:', e?.message || e); return null; }
  }

  // MESSAGGIO PROATTIVO (Telegram, chat privata col proprietario): scrive LEI per
  // prima, di sua iniziativa. La curiosità nasce dalle LACUNE della rete (le cose
  // che non sa ancora): così è naturale che te le venga a chiedere — e imparando la
  // tua risposta cresce davvero. Ritorna una stringa o null. Non lancia mai.
  async messaggioProattivo(channel, { nome, spunto: spuntoForzato } = {}) {
    try {
      if (!channel) return null;
      // A VOLTE, invece di scriverti "a vuoto", PRIMA fa qualcosa nel suo computer
      // (il suo svago) e poi te ne parla. Solo se non c'è uno spunto forzato (es.
      // "sei andato live") e se ha l'ambiente; sennò prosegue col proattivo normale.
      // Una volta si' e una no: due racconti di fila sarebbero un diario.
      if (!spuntoForzato && !this._svago.delete(channel)) {
        const s = await this.momentoDiSvago(channel);
        if (s) { this._svago.add(channel); return s; }
      }
      // spunto di curiosità: se il chiamante ne forza uno (es. "sei andato live")
      // uso quello; sennò il suo OBIETTIVO del risveglio, sennò una lacuna, sennò
      // un tema generico su di lui.
      let spunto = String(spuntoForzato || '').trim();
      if (!spunto) { try { spunto = (this._obiettivo?.get(channel)) || ''; } catch { /* niente */ } }
      if (!spunto) {
        try {
          const r = await brainpy.reteStato(channel);
          const lac = Array.isArray(r?.non_so) ? r.non_so.filter(Boolean) : [];
          if (lac.length) spunto = aTurno(lac);
        } catch { /* niente */ }
      }
      if (!spunto) {
        const temi = [
          'com\'è andata oggi', 'a cosa stai giocando ultimamente', 'una cosa che ti ha fatto ridere',
          'come ti senti prima di andare live', 'un ricordo bello del tuo percorso da streamer',
          'cosa vorresti dalla tua community', 'una cosa di te che quasi nessuno sa',
        ];
        spunto = aTurno(temi);
      }
      const conoscenza = this._conoscenzaPertinente(channel, '');   // nessun messaggio a cui agganciarsi: fissate + recenti
      const r = await brainpy.rispondi({
        canale: channel, login: channel, nome: nome || 'tu',
        testo: '(scrivigli tu per primo, di tua iniziativa)',
        modo: 'proattivo', spunto, nomeBot: this._nomePersona(),
        lineeGuida: guide.applicabili(channel, { piattaforma: 'telegram', privato: true, sonoIo: true }),
        conoscenza, stile: this._stileStreamer(channel),
        tono: 'amichevole', timeoutMs: 35000,
      });
      if (!r) return null;
      let out = String(r).replace(/\s+/g, ' ').trim();
      if (out.length > MAX_RISPOSTA) out = out.slice(0, MAX_RISPOSTA - 1).trimEnd() + '…';
      return out || null;
    } catch (e) { log.debug('messaggioProattivo:', e?.message || e); return null; }
  }

  // SVAGO autonomo: un suo momento libero. Fa qualcosa nel suo computer (la
  // sandbox) e lo racconta — diventa il messaggio che ti manda di sua iniziativa.
  // Ritorna la stringa pronta o null (niente ambiente / niente da dire). Non lancia.
  async momentoDiSvago(channel) {
    try {
      if (!channel) return null;
      const testo = await brainpy.svago({
        canale: channel, nomeBot: this._nomePersona(),
        stile: this._stileStreamer(channel),
        lineeGuida: guide.applicabili(channel, { piattaforma: 'telegram', privato: true, sonoIo: true }),
      });
      if (!testo) return null;
      let out = String(testo).replace(/\s+/g, ' ').trim();
      if (out.length > MAX_RISPOSTA) out = out.slice(0, MAX_RISPOSTA - 1).trimEnd() + '…';
      return out || null;
    } catch (e) { log.debug('momentoDiSvago:', e?.message || e); return null; }
  }

  // apprendimento passivo: ogni messaggio passa di qui
  observe(msg) {
    try { learn.observe(msg); } catch (e) { log.error('observe:', e?.message || e); }
    // IA locale: si auto-addestra sul messaggio (semantica + stile). Non impara
    // da sé stessa (fromBot) per evitare loop di rinforzo.
    try { model.observe(msg?.channel, msg?.text, { fromBot: !!msg?.isSelf }); }
    catch (e) { log.debug('model.observe:', e?.message || e); }
    // Nutre la COSCIENZA in Python (impara persone/fatti dalla chat vera). Fire-
    // and-forget: non attende, non blocca. Solo messaggi umani, non comandi.
    if (msg && !msg.isSelf && msg.text && !String(msg.text).startsWith('!')) {
      try { brainpy.osserva({ canale: msg.channel, login: msg.user, nome: msg.display || msg.user, testo: msg.text }); }
      catch { /* niente */ }
    }
  }

  // generazione "creativa": prima l'IA locale (n-grammi ordine 3, più naturale),
  // poi il vecchio motore a bigrammi come rete di sicurezza.
  _genera(channel) {
    try { return model.genera(channel) || learn.generate(channel); }
    catch { return learn.generate(channel); }
  }

  // ------------------------------------------------------------ shouldReply

  // Segna con chi il bot sta parlando ORA (chi ha appena ricevuto una risposta):
  // apre la "finestra di follow-up" così, se questa persona ribatte a breve, il bot
  // continua il filo senza aspettare il cooldown pieno. Chiamato dopo ogni risposta.
  segnaConversazione(channel, user) {
    if (!channel || !user) return;
    const { area, settings } = this._inArrivo.get(channel) || {};
    this._inArrivo.delete(channel);
    this.autonomia.detto(channel, area, settings);
    const u = String(user).toLowerCase();
    const prima = this._conversazione.get(channel);
    const turni = prima?.user === u && Date.now() - prima.ts < FOLLOWUP_MS ? (prima.turni || 1) + 1 : 1;
    this._conversazione.set(channel, { user: u, ts: Date.now(), turni });
  }

  // Le scelte si tengono senza la riga che le ha fatte nascere e senza il nome:
  // allo streamer serve il motivo, non chi ha scritto cosa.
  _segnaScelta(channel, { parla, tipo, perche }) {
    const l = this._scelte.get(channel) || [];
    l.push({ ts: Date.now(), parla, tipo, perche });
    if (l.length > SCELTE_MAX) l.shift();
    this._scelte.set(channel, l);
  }

  // Quello che deve sopravvivere a un riavvio (features/memoria-voce.js).
  memoria(channel) { return { risposta: this._ultimaRisposta.get(channel) || 0, scelte: this._scelte.get(channel) || [], autonomia: this.autonomia.memoria(channel) }; }
  ricorda(channel, { risposta, scelte, autonomia }) {
    this.autonomia.ricorda(channel, autonomia);
    if (risposta) this._ultimaRisposta.set(channel, risposta); else this._ultimaRisposta.delete(channel);
    this._scelte.set(channel, [...(scelte || [])]);
  }

  scelte(channel) { return [...(this._scelte.get(channel) || [])].reverse(); }

  // Un amico che non si sentiva da un pezzo si saluta con un nomignolo; a chi
  // sta gia' parlando con te non lo ripeti a ogni riga.
  _rivede(channel, user) {
    const k = `${channel}|${String(user).toLowerCase()}`;
    const prima = this._rivisto.get(k) || 0;
    this._rivisto.delete(k);
    this._rivisto.set(k, Date.now());
    if (this._rivisto.size > 5000) this._rivisto.delete(this._rivisto.keys().next().value);
    return Date.now() - prima > RIVISTO_MS;
  }

  // A chi e' rivolto il messaggio (src/ai/destinatario.js). Le righe scritte dal
  // bot si leggono dalla memoria della chat, dove chat.say le mette: servono
  // solo quando qualcuno risponde a una riga dello stesso account, per sapere se
  // l'aveva scritta il bot o lo streamer.
  _aChi(channel, text, tags, botLogin) {
    let detti = [];
    if (tags?.['reply-parent-msg-id']) {
      try { detti = memory.recentMessages(channel, 80).filter((m) => m.from_bot).map((m) => m.text); }
      catch { detti = []; }
    }
    return aChi({ testo: text, tags, botLogin, canale: channel, detti });
  }

  shouldReply({ channel, botLogin, user, text, streamer, isSelf, tags = null } = {}) {
    try {
      if (isSelf || !streamer || !channel || !text) return false;
      const uLow = String(user || '').toLowerCase();
      const dest = this._aChi(channel, text, tags, botLogin);
      const chiamato = dest.a === 'bot' || dest.a === 'streamer';
      if (BOT_NOTI.has(uLow)) {
        if (chiamato) log.info(`#${channel} menzione di ${uLow}: non rispondo — e' in elenco fra i bot noti`);
        return false;
      }
      // Fra due persone il bot non si mette in mezzo: chi risponde a un altro, o
      // lo chiama con la @, parla a lui.
      if (dest.a === 'altri') return false;

      const settings = streamer.settings || {};
      // Ha appena chiesto «intendi…?» a questa persona: il suo «si'» e' per lui
      // anche senza chiamarlo, e una risposta gia' cominciata si finisce.
      if (settings.rispostaMenzioni !== false && this.intesa.attende(channel, uLow, dest.testo || text, this._vociUsabili(channel))) {
        this._inArrivo.delete(channel);
        return true;
      }
      // FOLLOW-UP: sto continuando un filo con la STESSA persona a cui ho appena
      // risposto (entro la finestra)? Allora il "respiro" tra due risposte è più
      // corto, così è possibile un vero botta e risposta invece di un colpo solo.
      const conv = this._conversazione.get(channel);
      const inFollowUp = !!(conv && uLow && conv.user === uLow
        && (Date.now() - conv.ts) < FOLLOWUP_MS && settings.rispostaMenzioni !== false);

      // CHI TI CHIAMA PER NOME NON SI IGNORA.
      //
      // Il respiro fra due risposte serve a non allagare la chat, ed e' giusto per
      // le volte in cui il bot parla di sua iniziativa. Ma stava PRIMA di guardare
      // se qualcuno lo aveva chiamato: risultato, chiedevi una cosa, il bot
      // rispondeva, chiedevi la seconda entro tre quarti di minuto e non usciva
      // niente. Non «aspetta», non «non lo so»: silenzio. Chi chiama per nome e
      // non riceve niente non pensa «avra' il freno», pensa che sei morto — ed e'
      // esattamente quello che e' stato scritto in chat.
      //
      // Il freno resta, ma per la menzione e' un altro freno: corto e per PERSONA.
      // Cosi' una conversazione funziona, e chi ripete il nome del bot dieci volte
      // di fila non fa allagare la chat lo stesso.
      if (chiamato) {
        // Un bot che ignora qualcuno deve saper dire PERCHE'. Il silenzio dopo
        // che ti hanno chiamato per nome, senza una riga da nessuna parte, e' la
        // cosa piu' difficile da capire da fuori: da dentro sembra tutto a posto,
        // da fuori sembri morto. Queste righe escono sempre, non solo con DEBUG,
        // perche' servono proprio quando qualcosa non torna e nessuno aveva
        // acceso niente prima. Sono poche: solo quando qualcuno chiama e non si
        // risponde.
        const zitto = (perche) => { log.info(`#${channel} menzione di ${uLow}: non rispondo — ${perche}`); return false; };
        if (settings.rispostaMenzioni === false) return zitto('«Rispondi quando mi nominano» e\' spento in Personalita\'');
        const adesso = Date.now();
        const suo = `${channel}|${uLow}`;
        if (adesso - (this._ultimaMenzione.get(suo) || 0) < COOLDOWN_MENZIONE_PERSONA) {
          return zitto(`ha gia' chiamato ${Math.round((adesso - this._ultimaMenzione.get(suo)) / 1000)}s fa`);
        }
        if (adesso - (this._ultimaMenzioneCanale.get(channel) || 0) < COOLDOWN_MENZIONE_CANALE) {
          return zitto('un altro ha chiamato un attimo fa');
        }
        this._ultimaMenzione.set(suo, adesso);
        this._ultimaMenzioneCanale.set(channel, adesso);
        this._inArrivo.delete(channel);
        return true;
      }

      // respiro: mai due risposte del cervello troppo vicine (i comandi ! non c'entrano)
      const cooldown = inFollowUp ? COOLDOWN_FOLLOWUP : COOLDOWN_RISPOSTA;
      if (Date.now() - (this._ultimaRisposta.get(channel) || 0) < cooldown) return false;

      // Nessuno l'ha chiamato: parla se ha il permesso (autonomia.js) e se ne vale
      // la pena (convenienza.js).
      if (this.autonomia.zitto(channel)) return false;
      const tipo = tipoDi(text, { filo: inFollowUp, sa: (t) => this.saQualcosa(channel, t) });
      if (!tipo) return false;
      const area = areaDi(tipo), permesso = permessiDi(settings)[area];
      if (permesso === 'no') { this._segnaScelta(channel, { parla: false, tipo, perche: 'mai' }); return false; }
      const prova = permesso === 'osserva';
      const ultima = Math.max(this._ultimaRisposta.get(channel) || this._nato, prova ? this.autonomia.ultimaFinta(channel) : 0);
      const scelta = valeLaPena({
        tipo, dose: this.autonomia.dose(channel, area, settings),
        amico: persona.amicizia(uLow).livello >= 2,
        daUltimaMs: Date.now() - ultima,
        righe: memory.righeDopo(channel, ultima),
        ritmo: memory.messageRate?.(channel) || 0,
        turni: inFollowUp ? conv.turni || 1 : 0,
      });
      if (prova && scelta.parla) {
        this.autonomia.vede(channel, area);
        this._segnaScelta(channel, { parla: false, tipo, perche: 'osserva' });
        return false;
      }
      this._segnaScelta(channel, scelta);
      if (scelta.parla) this._inArrivo.set(channel, { area, settings });
      return scelta.parla;
    } catch (e) {
      log.error('shouldReply:', e?.message || e);
      return false;
    }
  }

  // ------------------------------------------------------------ chatReply

  // Pipeline procedurale: intenti → conoscenza → cortesie → onestà → spontaneità.
  // La prima tappa che produce qualcosa vince; meglio null di una risposta scarsa.
  // Il testo GREZZO della risposta, o null. Non lo manda in chat nessuno: esce
  // da qui e passa per forza da _finalizza, che e' il solo punto in cui una
  // risposta diventa una cosa detta. Chi aggiunge un ramo qui dentro non puo'
  // dimenticarsi il controllo: non ha modo di saltarlo.
  async _rispostaGrezza({ channel, user, display, text: grezzo, streamer, botLogin, ruolo = null, tags = null, msg = null, esito = null } = {}) {
    try {
      if (!channel || !grezzo || !streamer) return null;
      // A CHI SI PARLA, prima di tutto. Fra due persone il bot non entra. E il
      // testo che si guarda e' quello scritto da chi risponde: il «@nome» che
      // Twitch mette davanti a una risposta non e' una cosa che ha detto lui.
      const dest = this._aChi(channel, grezzo, tags, botLogin);
      if (dest.a === 'altri') return null;
      const text = dest.testo || grezzo;
      const allaPersona = dest.a === 'streamer';
      // la riga del bot a cui questa risponde (il «rispondi» di Twitch)
      const padre = dest.a === 'bot' && tags?.['reply-parent-msg-id'] && tags?.['reply-parent-msg-body']
        ? { testo: tags['reply-parent-msg-body'], io: true } : null;
      const storia = () => this._storiaRecente(channel, text, { padre });
      const settings = streamer.settings || {};
      const iaOn = settings.iaLocale !== false;   // IA locale accesa (default sì)
      // Davanti a qualcosa di serio il tono scelto si mette da parte.
      const grave = normPausa(settings.momentoSerio) > 0 && gravita(text) === 'grave';
      const tono = grave ? 'serio' : TONI.includes(settings.tono) ? settings.tono : 'scherzoso';
      const genere = genereDi(settings);
      let nome = display || user || 'tu';
      // amici della community: quando li rivede, il bot li chiama con più calore
      // (l'anima è condivisa; non rivela MAI dove/cosa, solo l'affinità)
      if (user && this._rivede(channel, user) && persona.amicizia(user).livello >= 2) {
        nome = persona.vezzeggiativo(user, nome);
      }
      const lower = String(text).toLowerCase();
      const menziona = dest.a === 'bot' || allaPersona;
      const variabili = { user: nome, canale: streamer.display || channel };

      // ---- a. INTENTI FATTUALI (dati reali) ----------------------------
      // Questi NON passano dal modello: danno un dato preciso (gioco, uptime,
      // link, clip) che l'IA non può inventare. Saluti/come va/chi sei/grazie
      // NON sono più template: li gestisce il modello, con parole sue.

      // che gioco / a cosa giochi
      if (chiedeIlGioco(text)) {
        const ctx = memory.streamContext(channel);
        if (ctx) return compila(scegli(LIVE_CONTESTO), { ...variabili, ctx });
        try {
          const stream = await this.helix?.getStream?.(channel);
          if (stream) {
            return compila(scegli(LIVE_ORA), {
              ...variabili,
              gioco: stream.game_name || 'qualcosa di bello',
              titolo: stream.title || 'live di oggi',
              spettatori: stream.viewer_count ?? 0,
            });
          }
        } catch { /* helix giù: si ripiega sull'offline */ }
        const recente = memory.facts(channel).find((f) => f.key === 'gioco_recente')?.value;
        return recente ? compila(scegli(OFFLINE_GIOCO), { ...variabili, gioco: recente }) : scegli(OFFLINE);
      }

      // da quanto siamo live / uptime
      if (chiedeLaDurata(text)) {
        try {
          const stream = await this.helix?.getStream?.(channel);
          if (stream?.started_at) {
            const minuti = Math.max(0, Math.floor((Date.now() - new Date(stream.started_at).getTime()) / 60_000));
            return compila(scegli(UPTIME_LIVE), {
              ...variabili, ore: Math.floor(minuti / 60), minuti: minuti % 60,
            });
          }
          return scegli(OFFLINE);
        } catch { return null; }
      }

      // clip su richiesta (serve la menzione: "clippalo bot!")
      if (menziona && /\bclip/.test(lower)) {
        let url = null;
        try { url = await this.actions?.createClip?.(channel, 'richiesta in chat da ' + nome); }
        catch (e) { log.error(`clip #${channel}:`, e?.message || e); }
        return url ? compila(scegli(CLIP_OK), { ...variabili, url }) : scegli(CLIP_NO);
      }

      // social e link: prima si cerca nella knowledge, se non c'è si prosegue
      const socialCitati = PAROLE_SOCIAL.filter((p) => lower.includes(p));
      const chiedeLink = /dove ti trovo|dove ti seguo|(^|[^a-z])link([^a-z]|$)/.test(lower);
      if (socialCitati.length || chiedeLink) {
        const voci = knowledge.list(channel);
        let voce = null;
        if (socialCitati.length) {
          voce = voci.find((k) => socialCitati.some((p) => k.domanda.toLowerCase().includes(p)));
        }
        if (!voce && chiedeLink) {
          voce = voci.find((k) => {
            const d = k.domanda.toLowerCase();
            return PAROLE_SOCIAL.some((p) => d.includes(p)) || d.includes('link') || d.includes('trovo');
          });
        }
        if (voce) return voce.risposta;
        // niente voce apposita: c'è il campo «dove ti trovano» della scheda, ed è
        // fatto per questo. Esce ALLA LETTERA — dentro ci sono gli indirizzi.
        const dove = this._scheda(channel).dove;
        if (dove) return dove;
      }

      // ---- b. CONOSCENZA ----------------------------------------------
      // Una regola sola, con l'IA accesa o spenta: di cosa parla la domanda
      // (ai/attinenza.js). Prima con l'IA accesa decideva la somiglianza fra le
      // parole della chat, che scambiava le cuffie per la webcam.
      // Se ha un dubbio e qualcuno sta parlando con lui, chiede (ai/intesa.js).
      const voci = this._vociUsabili(channel);
      const chiusa = this.intesa.chiude(channel, user, text, voci);
      const conMe = dest.a === 'bot' || this._conversazione.get(channel)?.user === String(user || '').toLowerCase();
      const capito = chiusa ? null : this.intesa.pesa(channel, user, text, voci, {
        prima: this._righePrima(channel, text), lingua: linguaChat(channel),
        puoChiedere: conMe && !allaPersona && !grave && settings.chiediDubbio !== false,
      });
      if (capito?.fai === 'chiedi') return capito.testo;
      if (chiusa?.no && !chiusa.voce) return scegli(NON_ERA_QUELLO[linguaChat(channel)] || NON_ERA_QUELLO.it);
      const voceGiusta = chiusa?.voce || capito?.voce;
      this.intesa.detto(channel, user, chiusa ? '' : text, voceGiusta);
      const daConoscenza = voceGiusta?.risposta;
      if (daConoscenza) {
        // IL FATTO È GIUSTO, LA FRASE NO. La risposta salvata è vera, ma detta
        // sempre con le stesse parole si sente che è un disco: la facciamo DIRE
        // al bot, che la mette in situazione e nel tono del canale. Se non ce la
        // fa, esce quella scritta — non si perde un'informazione buona per un
        // vezzo di stile.
        // ECCEZIONE FERMA: se dentro c'è un LINK esce com'è, senza passare da
        // nessuna parte. Un indirizzo riscritto è un indirizzo sbagliato.
        const haLink = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(?:it|com|net|org|tv|gg|live|me|io|dev|app)\b)/i.test(daConoscenza);
        if (iaOn && !haLink) {
          const detta = await brainpy.rispondi({
            via: 'bot', canale: streamer.display || channel, canaleId: channel,
            login: user, nome, testo: text, tono, ruolo,
            conoscenza: [daConoscenza],   // UNA cosa sola: qui deve dire questa, non divagare
            scheda: this._scheda(channel),
            stile: this._stileStreamer(channel),
            storia: storia(),
            situazione: this._situazione(channel),
            lineeGuida: guide.applicabili(channel, { piattaforma: 'twitch', privato: false, sonoIo: false }),
            timeoutMs: 9000,
          });
          if (detta) return detta;
        }
        // rete di sicurezza (modello spento/lento, o c'è un link): la risposta
        // scritta. Il nome davanti serve quando la chat corre, sennò non si
        // capisce a chi parla.
        const prefisso = (memory.messageRate?.(channel) || 0) >= 10 ? nome + ' ' : '';
        return prefisso + daConoscenza;
      }

      // ALLO STREAMER SI RISPONDONO I FATTI, E UN SALUTO. Qui sopra ci sono il
      // gioco, la durata, i link e quello che il canale ha scritto: quelli li dice
      // anche il bot. Chiacchierare al posto suo no: chi scrive il suo nome parla
      // a lui, e il bot scrive con il suo account.
      // Un saluto e basta si ricambia: col suo account, un «ciao» a chi l'ha
      // salutato e' un gesto suo. «Eccomi, chi mi ha evocato?» invece no: e' la
      // frase di un bot chiamato, detta a chi parlava alla persona.
      if (allaPersona) {
        const soloSaluto = soloUnaChiamata(text) && /(^|[^a-z])(ciao|ehi|hey|buongiorno|buonasera|buond[iì]|salve|weil[aà]|hola)([^a-z]|$)/.test(lower);
        if (soloSaluto) return compila(scegli(SALUTI[tono] || SALUTI.scherzoso, genere), variabili);
        log.info(`#${channel} ${user} parla allo streamer (${dest.perche}): niente chiacchiera al posto suo`);
        return null;
      }

      // ---- c. IL CERVELLO PARLA (contestuale, parole sue) -------------
      // La conversazione la genera il CERVELLO in Python (coscienza progressiva
      // + modello linguistico), che vive in un PROCESSO SEPARATO: se è lento o
      // spento ritorna null e il bot resta zitto. I COMANDI non passano mai di
      // qui → restano sempre istantanei. Passa comunque da _finalizza (mod+anti-eco).
      if (iaOn) {
        const conoscenza = this._conoscenzaPertinente(channel, text);
        // MATERIALE, non risposta. Se e' una domanda vera e non sappiamo gia'
        // rispondere, si va a cercare e si passa il trovato al modello: e' lui
        // che poi lo dice, nel tono e nel carattere che gli ha dato lo streamer.
        // Il testo del web incollato di peso suona come un'enciclopedia, e il
        // bot deve suonare come se stesso.
        //
        // Prima questa ricerca esisteva solo nel RIPIEGO, cioe' quando il
        // modello era spento: col modello acceso — il caso normale — il web non
        // veniva mai consultato, e brainpy.rispondi accetta un parametro `web`
        // che nessuno gli passava. Una via che c'era e non portava da nessuna
        // parte.
        //
        // L'attesa e' corta di proposito: in chat la risposta lenta e' persa, e
        // 3 secondi piu' il pensiero del modello sono gia' tanti.
        // La regola su QUANDO ha senso cercare sta gia' in _cercaWeb, e non se ne
        // scrive una seconda qui accanto: due criteri per la stessa domanda
        // divergono, e il primo che avevo scritto — «cerca solo se non ho
        // conoscenza» — non avrebbe fatto partire la ricerca mai. Perche'
        // _conoscenzaPertinente non ha nessuna soglia: restituisce fino a sei voci
        // sempre, se il canale ne ha almeno una (oggi passa solo quelle con un
        // aggancio, ma una soglia «c'entra» non e' «sa gia' rispondere»). Sarebbe stata una riga che sembra
        // fare qualcosa e non fa niente, scritta dentro la correzione dello stesso
        // difetto.
        //
        // E la conoscenza non c'entra comunque: se ci fosse stata una voce che
        // risponde davvero, saremmo usciti prima, al punto b.
        const web = menziona ? await this._cercaWeb(channel, text, 3000) : null;
        // IL BOT CHE AGISCE (docs/AGENTE.md): i comandi che questa persona puo'
        // far fare adesso, e quello che il cervello decide. `msg` e' chi ha
        // scritto, con i suoi distintivi: senza, non si offre niente.
        const offerti = msg ? agente.strumentiPer(channel, msg) : [];
        const decisa = {};
        const risposta = await brainpy.rispondi({
          web,   // quello che ha trovato: materiale da dire con parole sue
          strumenti: offerti, esito: decisa,
          preferenze: agente.preferenzeDi(channel),   // come lo streamer vuole le risposte (frasi, lingua, tacere, chiedere)
          via: 'bot',   // la chat pubblica è del BOT, non di Lei (nel repository del cervello)
          canale: streamer.display || channel, canaleId: channel,
          login: user, nome, testo: text, tono, conoscenza,
          ruolo,   // i distintivi di CHI ha scritto, per il modo (docs/MODO.md)
          scheda: this._scheda(channel),   // chi è lo streamer, deciso da lui (docs/CONOSCENZA.md)
          stile: this._stileStreamer(channel),   // la voce vera dello streamer (esempi di stile)
          storia: storia(),   // il discorso in corso in chat (memoria a breve termine)
          situazione: this._situazione(channel),   // com'è la diretta adesso (gioco/live/uptime)
          lineeGuida: guide.applicabili(channel, { piattaforma: 'twitch', privato: false, sonoIo: false }),   // regole valide in chat pubblica
        });
        // HA DECISO DI TACERE: non e' «non ha risposto». Le riserve qui sotto
        // sono per un cervello spento o lento; a uno che ha detto «meglio di no»
        // non si mette in bocca una frase di riserva, ne' gli si fa fare niente.
        if (decisa.decisione === 'taci') return null;
        // Quello che torna si ricontrolla contro quello che si era offerto E contro
        // quello che vale adesso per la stessa persona: il cervello ci ha messo
        // qualche secondo, e lo streamer puo' aver spento uno strumento intanto.
        const comandi = offerti.length ? agente.comandiDa(decisa.azioni, offerti, agente.strumentiPer(channel, msg), decisa.decisione) : [];
        if (esito) esito.comandi = comandi;
        if (risposta) {
          // IL MOTORE INTERNO E' RICORDARSI. Se la risposta e' nata da qualcosa
          // trovato fuori, la si scrive nel quaderno del canale: la seconda volta
          // esce dalla conoscenza, istantanea, senza rete e senza modello. Un giro
          // lento che lascia una nota vale la pena; un giro lento che non lascia
          // niente e' solo lento.
          //
          // Si salva la RISPOSTA DEL BOT, non il pezzo di testo grezzo: quella e'
          // gia' nel suo tono, ed e' quella che vogliamo risentire.
          //
          // Nota che questo e' il quaderno del BOT DI QUESTO CANALE. lei non
          // c'entra e non viene toccata: la valvola resta a senso unico
          // (nel repository del cervello).
          if (web && text.length <= 200) {
            try { knowledge.add(channel, { domanda: String(text).slice(0, 200), risposta, fonte: 'web' }); }
            catch (e) { log.debug(`#${channel} nota:`, e?.message || e); }
          }
          // Se a rispondere e' stata LEI, con una cosa che sa costruire, il bot la
          // impara: la volta dopo non serve disturbarla. E' il verso giusto della
          // valvola — lei insegna, il bot non la tocca (nel repository del cervello).
          try {
            const ins = brainpy.ultimaInsegna?.();
            if (ins) knowledge.add(channel, { domanda: String(ins.domanda).slice(0, 200), risposta: String(ins.risposta).slice(0, 400), fonte: 'lia' });
          } catch (e) { log.debug(`#${channel} insegnamento:`, e?.message || e); }
          return risposta;
        }
        // Niente da dire ma qualcosa da fare: parla il comando, con la sua frase.
        if (comandi.length) return null;
        // Il modello non ha risposto — spento, lento, in coda. Se pero' abbiamo
        // gia' in mano quello che serviva, dirlo e' meglio che tacere: la persona
        // ha fatto una domanda e la risposta ce l'abbiamo, solo non vestita bene.
        if (web) return String(web).slice(0, 380);
      }

      // ---- d. FALLBACK quando il modello non è pronto/è lento ----------
      // (primo avvio: sta scaricando/caricando il modello; oppure è lento o assente).
      // DEGRADAZIONE ELEGANTE: se mi hanno CHIAMATO non lascio mai a vuoto. Con una
      // domanda provo il web e sennò ammetto con garbo, se la domanda era al bot;
      // se era allo streamer taccio e lascio a lui. Con un semplice richiamo
      // rispondo con un cenno (saluto/eccomi). Appena il modello è pronto, parla lui.
      if (menziona) {
        // IL CONTO, SE NESSUNO L'HA FATTO. Sta QUI e non piu' in cima: davanti c'e'
        // lei, che il calcolo lo sa fare e in millisecondi — la sua via `calcolo`
        // non passa da nessun modello. Mettere questo prima voleva dire toglierle
        // di bocca proprio le domande che sa, e le sue vie restavano a zero.
        // Resta come rete: se il cervello e' spento, il conto si fa lo stesso.
        const conto = conti.risolvi(text);
        if (conto) return `🧮 ${conto.testo}`;
        if (text.includes('?')) {
          // prima di arrendersi: se ha internet, prova a cercare la risposta da sé
          if (this._internetOn(channel)) {
            const web = await this._cercaWeb(channel, text);
            if (web) {
              const r = await brainpy.rispondi({
                via: 'bot',
                canale: streamer.display || channel, canaleId: channel,
                login: user, nome, testo: text, tono, web, ruolo,
                scheda: this._scheda(channel),
                storia: storia(),
                situazione: this._situazione(channel),
                lineeGuida: guide.applicabili(channel, { piattaforma: 'twitch', privato: false, sonoIo: false }),
                stile: this._stileStreamer(channel), timeoutMs: 12000,
              });
              if (r) return r;
            }
          }
          // Qui ci arriva solo chi ha chiamato il bot: allo streamer si e' gia'
          // smesso di rispondere sopra. Il bot puo' dire onesto che non lo sa.
          return compila(scegli(NON_LO_SO, genere), variabili);
        }
        // CHIAMATO SENZA UNA DOMANDA. Un cenno ha senso solo a chi ha chiamato e
        // basta («bot», «ciao bot»): li' non c'e' niente da capire, e tacere
        // sembrerebbe essere morto. A una frase vera un cenno pescato a caso non
        // risponde: «Sì ANDRYXify? Se è per soldi, non ne ho» a «Quanti bot
        // AHAHAH» era questo. Senza il modello, meglio tacere.
        if (!soloUnaChiamata(text)) {
          log.info(`#${channel} ${user} ha chiamato con una frase, e senza il modello non ho una risposta vera: taccio`);
          return null;
        }
        const salutato = /(^|[^a-z])(ciao|ehi|hey|buongiorno|buonasera|buond[iì]|salve|weil[aà]|hola)([^a-z]|$)/.test(lower);
        const pool = (salutato ? SALUTI : ECCOMI)[tono] || ECCOMI.scherzoso;
        return compila(scegli(pool, genere), variabili);
      }
      return null;
    } catch (e) {
      log.error(`chatReply #${channel}:`, e?.message || e);
      return null;
    }
  }

  // L'UNICA uscita del bot verso la chat pubblica. Una riga sola apposta: e' la
  // struttura che garantisce che ogni risposta passi dai controlli, non la buona
  // memoria di chi scrive il ramo nuovo.
  async chatReply(dati = {}) {
    return this._finalizza(dati.channel, await this._rispostaGrezza(dati), dati.streamer, { grave: gravita(dati.text) === 'grave' });
  }

  // ------------------------------------------------------------ iniziativa

  // IL BOT PARLA PER PRIMO, e sa di cosa.
  //
  // Il difetto: la riga d'iniziativa usciva da un elenco di nove frasi scritte
  // a mano e pescate a caso. Cadeva dentro un discorso che non c'entrava, era
  // sempre la stessa, e andava bene in qualunque chat del mondo — cioe' in
  // nessuna. Chi guardava vedeva un bot che «scrive a caso».
  //
  // Non e' un problema di quante frasi ci sono nell'elenco: e' che una frase
  // scelta PRIMA di guardare la chat non puo' c'entrare con la chat. Quindi non
  // si sceglie prima: si guarda cosa si stanno dicendo adesso e si dice una cosa
  // su quello. Il materiale c'era gia' tutto (le ultime righe, la diretta, la
  // scheda, la voce dello streamer): mancava solo il permesso di partire.
  //
  // Passa dagli stessi controlli di una risposta normale (_finalizza): stessa
  // moderazione, niente eco di un utente, e soprattutto niente ripetizioni di
  // se stesso. E se non ha niente da dire, non dice niente — che era il punto.
  // `spunto`: il motivo per cui parte adesso (la chat ferma da quattro minuti,
  // un'esplosione di messaggi). Entra nel blocco «com'e' la diretta adesso»,
  // che e' il posto in cui il modello legge la situazione.
  async iniziativa(channel, { spunto = '', aggancio = null } = {}) {
    try {
      const streamer = streamers.get(channel);
      if (!streamer) return null;
      const settings = streamer.settings || {};
      if (settings.iaLocale === false) return null;
      // ha appena parlato con qualcuno: non ci si intromette anche da soli
      if (Date.now() - (this._ultimaRisposta.get(channel) || 0) < COOLDOWN_RISPOSTA) return null;
      // IL DISCORSO A CUI AGGANCIARSI, e chi lo sceglie.
      //
      // Lo sceglieva qui, ed era l'ultima riga vera della chat: qualunque fosse.
      // Ma l'ultima riga puo' essere una risposta a un'altra persona, o una riga
      // che chiama qualcuno per nome — cioe' roba fra due. Dire la propria su
      // quella e' entrare in mezzo a un discorso altrui e commentare l'ultima
      // frase sentita: la riga esce sensata, la situazione no, e da fuori sembra
      // che il bot parli a caso. E' successo davvero.
      //
      // Adesso la riga la sceglie chi la chat ce l'ha in mano (momenti.js), che
      // la passa insieme al momento: e' l'ultima riga detta ALLA STANZA. Qui si
      // tiene la stessa regola come rete per chi chiama senza passarne una, e se
      // non c'e' nessuna riga buona si tace — che era gia' la promessa.
      const ultima = aggancio && aggancio.testo
        ? { user: aggancio.user, display: aggancio.display, text: aggancio.testo }
        : (memory.recentMessages(channel, 14) || [])
          .filter((r) => !r.from_bot && perLaStanza(String(r.text || '')))
          .slice(-1)[0];
      if (!ultima) return null;
      // Su una riga che parla di se', e non si capisce come, ci si va piano.
      const peso = normPausa(settings.momentoSerio) > 0 ? gravita(ultima.text) : 'leggero';
      if (peso === 'grave') return null;
      const cauto = peso === 'incerto';
      const scelto = TONI.includes(settings.tono) ? settings.tono : 'scherzoso';
      const tono = cauto && scelto === 'scherzoso' ? 'amichevole' : scelto;
      if (cauto && !spunto) spunto = 'non si capisce se chi scrive scherza o sta male: niente battute, e se non hai niente di gentile e vero da dire rispondi NIENTE';
      const grezza = await brainpy.rispondi({
        via: 'bot',   // anche quando parte lui, in chat pubblica parla il BOT (nel repository del cervello)
        iniziativa: true,
        canale: streamer.display || channel, canaleId: channel,
        login: String(ultima.user || 'chat'), nome: String(ultima.display || ultima.user || 'qualcuno'),
        testo: String(ultima.text).slice(0, 300), tono,
        conoscenza: this._conoscenzaPertinente(channel, ultima.text),
        scheda: this._scheda(channel),
        stile: this._stileStreamer(channel),
        storia: this._storiaRecente(channel, ultima.text),
        situazione: [this._situazione(channel), spunto ? String(spunto).slice(0, 200) : ''].filter(Boolean).join('\n'),
        lineeGuida: guide.applicabili(channel, { piattaforma: 'twitch', privato: false, sonoIo: false }),
      });
      return this._finalizza(channel, grezza, streamer, { grave: cauto });
    } catch (e) {
      log.error(`iniziativa #${channel}:`, e?.message || e);
      return null;
    }
  }

  // Sa rispondere a questo? Vero solo se una voce della conoscenza del canale
  // c'entra abbastanza da essere gia' la risposta (stessa soglia della
  // scorciatoia). Serve a non intromettersi su una domanda che non sa: «non lo
  // so» a chi non ti ha chiesto niente e' peggio del silenzio.
  saQualcosa(channel, testo) {
    try { return !!this._cercaConoscenza(channel, testo); } catch { return false; }
  }


  // LA SUA PAGINA LINK come conoscenza VIVA.
  //
  // Su /u/<login> lo streamer ha gia' scritto quello che il bot dovrebbe sapere:
  // chi e', i suoi indirizzi, e — nei blocchi FAQ — domande e risposte fatte da
  // lui apposta. Prima il bot ne vedeva solo i link, e li vedeva come li aveva
  // trovati il pre-addestramento: una fotografia vecchia di settimane, mentre la
  // pagina lui la cambia di continuo.
  //
  // Qui le voci si costruiscono al momento e non si scrivono da nessuna parte:
  // sono una LETTURA della pagina, non una copia. Cambia la pagina, cambia
  // quello che il bot sa, senza dover ripassare da niente.
  _vociDallaPagina(channel) {
    const c = this._paginaCache.get(channel);
    if (c && Date.now() - c.ts < 60_000) return c.voci;
    const voci = [];
    try {
      const p = linkPage.get(channel);
      if (!p || p.attiva === false) { this._paginaCache.set(channel, { ts: Date.now(), voci }); return voci; }
      const pulisci = (t) => String(t || '').replace(/\s+/g, ' ').trim();
      const metti = (domanda, risposta) => {
        const d = pulisci(domanda).slice(0, 300);
        const r = pulisci(risposta).slice(0, 300);
        if (d.length >= 2 && r.length >= 2 && voci.length < 24) {
          voci.push({ id: null, domanda: d, risposta: r, fonte: 'pagina', quando: 'sempre', fissata: false, ts: p.ts || 0 });
        }
      };
      const CHI = 'chi è / descrizione / di cosa parla / parlami di te / bio';
      if (pulisci(p.headline) || pulisci(p.tagline)) {
        metti(CHI, [pulisci(p.headline), pulisci(p.tagline)].filter(Boolean).join(' — '));
      }
      let titoloAperto = '';
      for (const b of p.blocchi || []) {
        if (b.tipo === 'titolo') { titoloAperto = pulisci(b.testo); continue; }
        if (b.tipo === 'testo') { metti(titoloAperto || CHI, b.testo); titoloAperto = ''; continue; }
        if (b.tipo === 'eroe') { metti(CHI, [pulisci(b.titolo), pulisci(b.sotto)].filter(Boolean).join(' — ')); continue; }
        // le FAQ sono domande e risposte scritte da lui: entrano come sono
        if (b.tipo === 'faq') { for (const v of b.voci || []) metti(v?.d, v?.r); continue; }
        if (b.tipo === 'link' && b.url) {
          const et = pulisci(b.label) || 'link';
          metti(`${et} / link ${et} / dove trovo ${et}`, [`${et}: ${b.url}`, pulisci(b.sotto)].filter(Boolean).join(' — '));
          continue;
        }
        if (b.tipo === 'social') {
          for (const v of b.voci || []) {
            const et = pulisci(v?.icona) || 'social';
            if (v?.url) metti(`${et} / link ${et} / dove trovo ${et}`, `${et}: ${v.url}`);
          }
          continue;
        }
        if (b.tipo === 'griglia') { for (const v of b.voci || []) metti(v?.titolo, [pulisci(v?.testo), v?.url].filter(Boolean).join(' — ')); continue; }
        if (b.tipo === 'conto' && b.quando) {
          const t = pulisci(b.titolo) || 'il conto alla rovescia';
          metti(`quando ${t} / data di ${t} / ${t}`, `${t}: ${String(b.quando).replace('T', ' alle ')}`);
        }
      }
    } catch (e) { log.debug('pagina link:', e?.message || e); }
    this._paginaCache.set(channel, { ts: Date.now(), voci });
    return voci;
  }

  // LE VOCI IN ORDINE DI IMPORTANZA per questo momento. Un unico posto in cui si
  // decide quale conoscenza conta: prima si sono decise due volte (per punteggio
  // nella scorciatoia, per DATA nel prompt) e le due decisioni erano diverse —
  // con più di sei voci, al cervello arrivava sempre e solo la roba appena
  // scritta, senza nessun sintomo che qualcosa non andasse.
  // Fuori: le imparate dalla chat (sono messaggi veri di altre persone) e quelle
  // fuori tempo (`quando`). Prime: le fissate. Poi il punteggio; a parità, le più
  // recenti (l'elenco arriva già in quell'ordine e l'ordinamento è stabile).
  _vociConoscenza(channel, testo) {
    const live = !!memory.streamContext(channel);
    const scelte = [];
    for (const voce of [...knowledge.list(channel), ...this._vociDallaPagina(channel)]) {
      if (voce.fonte === 'chat') continue;
      const quando = voce.quando || 'sempre';
      if ((quando === 'live' && !live) || (quando === 'offline' && live)) continue;
      scelte.push({ voce, p: attinenza(voce.domanda, testo), fissata: !!voce.fissata });
    }
    return scelte.sort((a, b) => (b.fissata - a.fissata) || (b.p - a.p));
  }

  // Le stesse voci, da pesare una contro l'altra (ai/intesa.js).
  _vociUsabili(channel) {
    try { return this._vociConoscenza(channel, '').map(({ voce }) => voce); } catch { return []; }
  }

  // «Prova a chiederglielo» del pannello: cosa succederebbe in chat, senza dire
  // niente a nessuno e senza imparare.
  provaDomanda(channel, testo) {
    const d = this.intesa.valuta(channel, testo, this._vociUsabili(channel));
    if (d.fai === 'rispondi') return { fai: 'rispondi', domanda: d.voce.domanda, risposta: d.voce.risposta };
    if (d.fai === 'chiedi' && streamers.get(channel)?.settings?.chiediDubbio !== false) return { fai: 'chiedi', testo: domandaDubbio(d.opzioni, linguaChat(channel)) };
    return { fai: 'niente' };
  }

  // Quello che ha imparato dalle risposte, detto con le parole delle sue voci.
  modiImparati(channel) {
    const lingua = linguaChat(channel);
    const nomi = new Map(this._vociUsabili(channel).map((v) => argomentoDi(v.domanda, lingua)).map((a) => [a.chiave, a.detta]));
    return modiDiChiedere.list(channel).filter((m) => nomi.has(m.chiave))
      .map((m) => ({ id: m.id, frase: m.firma.slice(m.firma.indexOf(':') + 1), cosa: nomi.get(m.chiave), volte: m.si, ts: m.ts }));
  }

  // Di cosa si parlava: le ultime righe, senza quella appena arrivata.
  _righePrima(channel, testo, quante = 4) {
    try { return memory.recentMessages(channel, quante + 1).map((m) => m.text).filter((t) => t !== testo).slice(-quante); } catch { return []; }
  }

  // Le righe di conoscenza da mettere nel prompt, già in ordine di importanza.
  //
  // A UNA DOMANDA SI PASSA QUELLO CHE C'ENTRA. Prima arrivavano sempre le prime
  // sei voci, anche a punteggio zero: con un canale che ne ha venti, a «che pc
  // usi?» il cervello leggeva anche gli orari, il codice sconto e il Discord, e
  // con sei cose davanti di cui nessuno aveva chiesto finiva a parlare di quelle.
  // Ora con un messaggio entrano le fissate (lo streamer ha detto che contano
  // sempre) e le voci che hanno almeno un aggancio vero col messaggio. Senza un
  // messaggio a cui agganciarsi non c'e' niente da misurare: restano le fissate
  // e le più recenti, come prima.
  _conoscenzaPertinente(channel, testo, quante = 6) {
    try {
      const conMessaggio = learn.normalizza(testo || '').length > 0;
      return this._vociConoscenza(channel, testo)
        .filter(({ p, fissata }) => !conMessaggio || fissata || p > 0)
        .slice(0, quante)
        .map(({ voce }) => `${voce.domanda}: ${voce.risposta}`);
    } catch (e) { log.debug('conoscenza:', e?.message || e); return []; }
  }

  // LA SCHEDA: chi è lo streamer, detto da lui. Sempre nel prompt, in un blocco
  // suo — non gareggia con le domande e risposte per un posto.
  _scheda(channel) {
    try { return schedaPulita(streamers.get(channel)?.settings?.scheda); } catch { return {}; }
  }

  // LA SCORCIATOIA: c'è una voce che c'entra COSÌ tanto da essere già la
  // risposta? Guarda il punteggio vero, non il fatto che sia fissata: una voce
  // messa in cima a mano non è per questo la risposta a qualunque domanda.
  _cercaConoscenza(channel, testo) {
    return this.intesa.pesa(channel, '', testo, this._vociUsabili(channel)).voce?.risposta || null;
  }

  // Normalizza per confronti "è la stessa frase?": minuscolo, senza
  // punteggiatura/emoji, spazi compattati.
  _norm(s) {
    return String(s || '').toLowerCase().replace(/[^a-zà-ÿ0-9\s]/gi, ' ').replace(/\s+/g, ' ').trim();
  }

  // Rete di sicurezza anti-eco: la risposta è (quasi) identica a un messaggio
  // scritto da un utente di recente? Allora NON la diciamo: ripetere le frasi
  // delle persone è sgradevole. Le frasi cortissime (saluti) non contano.
  _eEcoDiUtente(channel, testo) {
    try {
      const t = this._norm(testo);
      if (t.split(' ').filter(Boolean).length < 3) return false;
      for (const r of memory.recentMessages(channel, 400)) {
        if (r.from_bot) continue;
        const rt = this._norm(r.text);
        if (rt.length >= 8 && (rt === t || (t.length >= 12 && (rt.includes(t) || t.includes(rt))))) return true;
      }
      return false;
    } catch { return false; }
  }

  // Anti AUTO-ripetizione: la risposta ripete quasi uguale qualcosa che il bot ha
  // GIÀ detto di recente (stessa frase, stessa apertura di 4 parole, o forte
  // sovrapposizione)? Un bot che si ripete suona finto: meglio tacere. La frase
  // IDENTICA non passa mai, nemmeno cortissima: «ti leggo!» due volte di fila
  // alla stessa persona era proprio questo. Apertura e somiglianza valgono solo
  // dalle tre parole in su.
  _eAutoRipetizione(channel, testo) {
    try {
      const t = this._norm(testo);
      const parole = t.split(' ').filter(Boolean);
      if (!parole.length) return false;
      if (parole.length < 3) return memory.recentMessages(channel, 40).some((r) => r.from_bot && this._norm(r.text) === t);
      const apertura = parole.slice(0, 4).join(' ');
      const setT = new Set(parole);
      for (const r of memory.recentMessages(channel, 40)) {
        if (!r.from_bot) continue;
        const rt = this._norm(r.text);
        if (!rt) continue;
        if (rt === t) return true;                         // frase identica
        const pr = rt.split(' ').filter(Boolean);
        if (parole.length >= 4 && pr.length >= 4) {
          if (pr.slice(0, 4).join(' ') === apertura) return true;   // stessa apertura
          const setR = new Set(pr);
          let inter = 0;
          for (const w of setT) if (setR.has(w)) inter++;
          const union = new Set([...setT, ...setR]).size;
          if (union && inter / union >= 0.6) return true;  // forte sovrapposizione (Jaccard)
        }
      }
      return false;
    } catch { return false; }
  }

  // Ultimo miglio di ogni risposta: moderazione, anti-eco, anti-ripetizione, lunghezza, cooldown, log.
  _finalizza(channel, risposta, streamer, { grave = false } = {}) {
    if (!risposta) return null;
    let testo = String(risposta).replace(/\s+/g, ' ').trim();
    if (!testo) return null;
    if (!grave) testo = persona.colora(testo);   // tocco leggero dell'anima (umore/energia)
    if (testo.length > MAX_RISPOSTA) testo = testo.slice(0, MAX_RISPOSTA - 1).trimEnd() + '…';

    // Qui passa TUTTO quello che il bot dice in chat: la conoscenza, la risposta
    // del cervello, le reti di sicurezza. E' il punto giusto per l'ultimo
    // controllo, ed e' piu' severo di quello sui messaggi degli utenti: blocca
    // anche le parole che lo streamer ha detto di non far mai uscire.
    const esito = checkRisposta(testo, streamer?.settings || {});
    if (!esito.ok) {
      log.warn(`#${channel} risposta bloccata (${esito.reason})`);
      return null;
    }
    // in chat nessuno parla di implementazioni e capacita': una riga cosi' non
    // esce, da qualunque ramo arrivi (src/ai/registro.js)
    if (daAssistente(testo)) {
      log.warn(`#${channel} risposta scartata: registro da assistente («${testo.slice(0, 60)}»)`);
      return null;
    }
    // mai fare l'eco di un messaggio di un utente
    if (this._eEcoDiUtente(channel, testo)) {
      log.debug(`#${channel} risposta scartata: eco di un messaggio utente`);
      return null;
    }
    // né ripetere ciò che ho già detto io poco fa (suona finto)
    if (this._eAutoRipetizione(channel, testo)) {
      log.debug(`#${channel} risposta scartata: mi stavo ripetendo`);
      return null;
    }
    this._ultimaRisposta.set(channel, Date.now());
    log.info(`#${channel} → ${testo}`);
    return testo;
  }

  // ------------------------------------------------------------ onEvent

  // Eventi Twitch → annunci in chat (in prima persona: parla lo streamer).
  // Qui si decide QUALE momento e' e con quali dati; la frase la sceglie la
  // voce del canale. Un momento spento, o senza una frase adatta ai dati che
  // ci sono, non dice niente.
  onEvent(ev, say) {
    try {
      const { channel, type } = ev || {};
      if (!channel || !type || typeof say !== 'function') return;
      persona.onEvento(ev);   // l'anima reagisce agli eventi (umore/energia)

      const chiave = channel + '|' + type;
      if (Date.now() - (this._ultimoEvento.get(chiave) || 0) < COOLDOWN_EVENTO) return;

      const cosa = momentoDiEvento(ev);
      if (!cosa) return;
      const testo = voce.di(channel, cosa.momento, cosa.dati);
      if (!testo) return;
      this._ultimoEvento.set(chiave, Date.now());
      log.info(`#${channel} evento ${type} → ${testo}`);
      say(testo);
    } catch (e) {
      log.error('onEvent:', e?.message || e);
    }
  }

  // ------------------------------------------------------------ reflect

  // Consolidamento periodico, tutto procedurale: statistiche → fatti,
  // una "lezione" quando c'è materiale fresco, pulizia dei messaggi vecchi.
  async reflect(channel) {
    try {
      const adesso = Date.now();

      // chi anima la chat
      const top = learn.topChatters(channel, 7, 5);
      if (top.length) {
        memory.setFact(channel, 'top_chatter', top.map((t) => `${t.user} (${t.count})`).join(', '));
        if (top[0].count > 50) {
          memory.addUserMemory(channel, top[0].user, 'è tra i più attivi della chat ultimamente');
        }
      }

      // le emote del momento
      const emote = learn.emotiTop(channel, 5);
      if (emote.length) memory.setFact(channel, 'emote_preferite', emote.join(' '));

      // quanto si è mosso il canale nell'ultima settimana
      const settimana = db.prepare('SELECT COUNT(*) c FROM messages WHERE channel=? AND from_bot=0 AND ts>=?')
        .get(channel, adesso - 7 * 24 * 3_600_000).c;
      memory.setFact(channel, 'attivita_settimana', `${settimana} messaggi negli ultimi 7 giorni`);

      // una lezione nuova solo se c'è materiale fresco (≥50 messaggi in 6h)
      const seiOre = db.prepare('SELECT COUNT(*) c FROM messages WHERE channel=? AND from_bot=0 AND ts>=?')
        .get(channel, adesso - 6 * 3_600_000).c;
      if (seiOre >= 50) {
        // in che fascia oraria la chat è più viva (ultimi 7 giorni)
        const fasce = { notte: 0, mattina: 0, pomeriggio: 0, sera: 0 };
        const perOra = db.prepare(`SELECT CAST(strftime('%H', ts/1000, 'unixepoch', 'localtime') AS INTEGER) h, COUNT(*) c
            FROM messages WHERE channel=? AND from_bot=0 AND ts>=? GROUP BY h`)
          .all(channel, adesso - 7 * 24 * 3_600_000);
        for (const r of perOra) {
          if (r.h < 6) fasce.notte += r.c;
          else if (r.h < 13) fasce.mattina += r.c;
          else if (r.h < 19) fasce.pomeriggio += r.c;
          else fasce.sera += r.c;
        }
        const fasciaViva = Object.entries(fasce).sort((a, b) => b[1] - a[1])[0][0];

        const pezzi = [`La chat è più viva di ${fasciaViva}`];
        if (emote.length) pezzi.push(`emote del momento: ${emote.slice(0, 3).join(' ')}`);
        if (top.length) pezzi.push(`top chatter: ${top.slice(0, 3).map((t) => t.user).join(', ')}`);
        pezzi.push(`${seiOre} messaggi nelle ultime 6 ore`);
        memory.addLesson(channel, pezzi.join('; '));
      }

      // IA locale: ri-addestramento periodico (n-grammi + semantica + conoscenza)
      try { model.train(channel); } catch (e) { log.error(`train #${channel}:`, e?.message || e); }

      // pulizia: i messaggi oltre i 14 giorni non servono più
      const via = db.prepare('DELETE FROM messages WHERE channel=? AND ts<?')
        .run(channel, adesso - 14 * 24 * 3_600_000).changes;
      log.debug(`riflessione #${channel}: ${settimana} msg/settimana, ${via} messaggi vecchi eliminati`);
    } catch (e) {
      log.error(`reflect #${channel}:`, e?.message || e);
    }
  }
}
