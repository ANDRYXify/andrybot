// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LE MANOPOLE DEI GIOCHI, IN UN POSTO SOLO.
//
// Ogni gioco dichiara qui cosa si puo' cambiare: costi, premi, attese,
// probabilita', testi. Da questa dichiarazione nascono tutte le altre cose, e
// per questo non possono dire cose diverse:
//
//  · il server normalizza quello che arriva dal pannello (`normalizzaConf`);
//  · il motore legge i valori del canale (`confGioco`);
//  · il pannello disegna i campi e la resa (riceve il catalogo, non lo copia);
//  · le prove girano su tutto il catalogo, gioco per gioco.
//
// LA RESA SI CALCOLA, NON SI DICHIARA A PAROLE. Per ogni gioco c'e' una
// descrizione dell'esito medio (`resa`) che una funzione sola valuta con i
// valori scelti: quante monete tornano ogni cento giocate, o quante ne rende
// in un'ora. Il pannello la mostra mentre si muovono le manopole, cosi' la
// scelta resta dello streamer ma e' informata. Il ragionamento e i numeri di
// partenza stanno in docs/GIOCHI.md.
//
// CHI AVEVA CAMBIATO UN VALORE LO TIENE. Alcune manopole esistevano gia' in
// settings.punti. Il pannello salvava sempre tutti i valori, quindi «salvato»
// non vuol dire «scelto»: un valore uguale al VECCHIO predefinito vale come mai
// toccato e prende il nuovo; uno diverso e' una scelta, e resta.

import { VOCI, giroDi, minuti, minutiManche } from './giro-regole.js';
import { LIMITI as LIMITI_COMUNI, normalizzaTutti, effettivi } from './regole-comuni.js';

const T = (it, en, es) => [it, en, es];

export const PRESENZA_GIRI_ORA = 12;

// Il pescato di serie: nome | monete | rarita'. Tarato perche' la pesca, al
// ritmo massimo, renda quanto la presenza di serie (docs/GIOCHI.md).
const PESCATO = [
  ['una vecchia ciabatta 🥿', 0, 16],
  ['una lattina arrugginita 🥫', 0, 12],
  ['un pesciolino 🐟', 3, 30],
  ['un granchio 🦀', 8, 18],
  ['un polpo 🐙', 15, 10],
  ['un pesce spada 🗡️', 30, 6],
  ['uno stivale pieno di monete 👢', 50, 4],
  ['uno scrigno del tesoro 🧰', 100, 2],
];

const OTTO = [
  'Sì, senza dubbio.', 'Direi proprio di sì.', 'Ci puoi scommettere.', 'Assolutamente.',
  'Mmm… non ci conterei.', 'Meglio di no.', 'Direi di no.', 'Non è detto.',
  'Chiedimelo di nuovo più tardi.', 'Il futuro è nebbioso… riprova.', 'Le probabilità sono buone.',
  'Segui il tuo istinto.', 'Ho i miei dubbi…', 'Ovvio che sì!', 'Nemmeno per sogno 😄',
];

const DUELLO = [
  '{a} stende {b} con una mossa leggendaria! 🥊',
  '{b} inciampa e {a} vince senza fatica 😂',
  '{a} e {b} se le danno di santa ragione, e alla fine la spunta {a}! 🔥',
  '{a} sconfigge {b} e ruba pure la scena ✨',
];

// I tipi di manche: gli stessi del motore (games.js, COSTRUTTORI), e una prova
// controlla che i due elenchi siano uguali.
// I tipi di manche: quelli del giro dei giochi automatici, un elenco solo.
export const MANCHE_TIPI = VOCI.filter((v) => v.gioco === 'manche').map((v) => [v.id, v.nome]);

const ABBRACCI = [
  '🤗 {a} abbraccia forte {b}!',
  '🤗 {a} stritola {b} in un abbraccio da orso!',
  '🤗 {a} corre ad abbracciare {b}!',
  '🤗 {a} e {b}, stretti stretti.',
];
const ABBRACCI_TUTTI = ['🤗 {a} abbraccia tutta la chat!', '🤗 {a} apre le braccia: abbraccio collettivo!'];
const BACI = [
  '😘 {a} manda un bacino a {b}!',
  '😘 {a} schiocca un bacio sulla guancia di {b}!',
  '💋 Bacino volante da {a} per {b}!',
];
const BACI_TUTTI = ['😘 {a} manda baci a tutta la chat!'];
const CINQUE_PERFETTO = [
  '💥 CIAK! {a} e {b}: cinque perfetto, schiocco da manuale!',
  '💥 {a} e {b}... SCHIOCCO PERFETTO!',
  '💥 Il cinque di {a} e {b} si sente fino in fondo alla chat: perfetto!',
];
const CINQUE_NORMALE = ['🙌 {a} e {b} battono il cinque!', '🙌 Cinque fra {a} e {b}!'];
const CINQUE_SOSPESO = ['🙋 {a} resta con la mano alzata... nessuno batte il cinque.', '🙋 La mano di {a} resta a mezz\'aria. Che freddo.'];

const COLPO_RIUSCITO = ['💰 Colpo riuscito! La banda scappa col bottino.', '💰 Il caveau si apre e la banda è già lontana.'];
const COLPO_FALLITO = ['🚨 Sirene! La banda finisce dentro al completo.', '🚨 L\'allarme suona subito: presi tutti.'];
const COLPO_META = ['💰 Colpo a metà: qualcuno scappa, qualcuno no.', '🚨 La banda si divide nella fuga: non tutti ce la fanno.'];
const CORSA_CORRIDORI = ['🐎 Cavallo', '🐇 Lepre', '🐕 Cane', '🦆 Papera', '🐢 Tartaruga'];
const CATENA_INIZIO = ['casa', 'sole', 'luna', 'mare', 'pane', 'gatto', 'fiore', 'treno', 'libro', 'piano', 'tavolo', 'strada', 'notte', 'amico', 'verde', 'porta', 'carta', 'sasso', 'festa', 'lupo'];
const BOSS = ['il Drago del Lag 🐉', 'la Piovra dello Spam 🐙', 'il Golem del Buffering 🗿', 'lo Scheletro del Ping Alto 💀', 'il Troll del Ritardo 👹', 'il Boss Finale 👾'];

// Gli oggetti dell'arena: gli stessi del motore (SB_ARENA.OGGETTI), e una prova
// controlla che i due elenchi siano uguali.
export const OGGETTI_ARENA = ['spada', 'scudo', 'cuore', 'stivali'];
const NOMI_OGGETTI = {
  spada: T('spada', 'sword', 'espada'), scudo: T('scudo', 'shield', 'escudo'),
  cuore: T('cuore', 'heart', 'corazón'), stivali: T('stivali', 'boots', 'botas'),
};

// LE DUE ATTESE DI OGNI GIOCO. A testa: dopo che una persona ha giocato,
// aspetta lei. Per tutti: dopo che qualcuno ha giocato, aspetta tutto il
// canale. Ogni gioco le ha tutte e due, e le fa rispettare lo stesso pezzo di
// codice (attese-giochi.js). `prima` dice dove stava il valore quando l'attesa
// era una sola, cosi' chi l'aveva scelta la ritrova al posto giusto.
//
// CHI INSISTE ASPETTA DI PIU' (docs/GIOCHI.md). Chi riscrive il comando mentre
// per lui il gioco e' in attesa aspetta `insisti` secondi in piu', poi il
// doppio, poi il doppio ancora; dopo `insistiMax` volte il gioco per lui e'
// chiuso fino a fine diretta. Di partenza niente. Il boss non le ha: il suo
// comando, !colpisci, si scrive a raffica per costruzione.
//
// I limiti stanno in regole-comuni.js, perche' sono gli stessi della regola
// uguale per tutti i giochi: un posto solo. L'unita' si scrive qui, una volta,
// per tutte le etichette delle attese.
const SECONDI = T(' (secondi)', ' (seconds)', ' (segundos)');
const conUnita = (eti) => eti.map((x, i) => x + SECONDI[i]);
const ATTESE = ({ testa = 0, tutti = 0, prima = null, etiTesta, etiTutti, insisti = true } = {}) => [
  { k: 'attesaTesta', tipo: 'secondi', def: testa, min: LIMITI_COMUNI.attesaTesta[0], max: LIMITI_COMUNI.attesaTesta[1], attesa: 'testa', ...(prima === 'testa' ? { prima: 'attesa' } : {}),
    eti: conUnita(etiTesta || T('Attesa per chi ha giocato', 'Wait for whoever played', 'Espera para quien jugó')) },
  { k: 'attesaTutti', tipo: 'secondi', def: tutti, min: LIMITI_COMUNI.attesaTutti[0], max: LIMITI_COMUNI.attesaTutti[1], attesa: 'tutti', ...(prima === 'tutti' ? { prima: 'attesa' } : {}),
    eti: conUnita(etiTutti || T('Attesa per tutto il canale', 'Wait for the whole channel', 'Espera para todo el canal')) },
  ...(insisti ? [
    { k: 'insisti', tipo: 'secondi', def: 0, min: LIMITI_COMUNI.insisti[0], max: LIMITI_COMUNI.insisti[1], insistere: 'tot',
      eti: T('Chi insiste prima del tempo aspetta in più (secondi, 0 = niente)', 'Whoever insists too early waits longer (seconds, 0 = none)', 'Quien insiste antes de tiempo espera más (segundos, 0 = nada)') },
    { k: 'insistiMax', tipo: 'numero', def: 5, min: LIMITI_COMUNI.insistiMax[0], max: LIMITI_COMUNI.insistiMax[1], insistere: 'max',
      eti: T('Dopo quante insistenze è fuori fino a fine diretta (0 = mai)', 'After how many tries they are out until the stream ends (0 = never)', 'Tras cuántas insistencias queda fuera hasta el final del directo (0 = nunca)') },
  ] : []),
];

// Quanto paga un tris della slot, in parti del tris di 💎. Li leggono il
// motore (games.js), la resa e l'etichetta qui sotto, e il manuale.
export const SLOT_TRIS = Object.freeze({ sette: 0.75, altri: 0.4 });

// Una parte del premio pieno detta a parole, nelle tre lingue. Le frazioni
// semplici hanno il loro nome, le altre si dicono in centesimi: cosi' un
// fattore cambiato non lascia in giro una frazione che non e' piu' vera.
const PARTI = {
  0.25: T('un quarto', 'a quarter', 'un cuarto'),
  0.4: T('due quinti', 'two fifths', 'dos quintos'),
  0.5: T('metà', 'half', 'la mitad'),
  0.75: T('tre quarti', 'three quarters', 'tres cuartos'),
};
export const parteDi = (f) => {
  const c = Math.round(f * 100);
  return PARTI[f] || T(`${c} su 100`, `${c} in 100`, `${c} de cada 100`);
};

// Il catalogo. `param` in ordine di pannello. `resa` e' la descrizione
// dell'esito medio: vedi `valutaResa`. `comuni: false` vuol dire che le attese
// uguali per tutti i giochi qui non valgono mai (regole-comuni.js): i colpi al
// boss sono a raffica, e abbracci, bacini, cinque e lo sblocco della chat non
// sono giochi.
export const CATALOGO = [
  {
    id: 'slot', nome: T('Slot machine', 'Slot machine', 'Tragaperras'),
    param: [
      { k: 'costo', tipo: 'monete', def: 10, min: 1, max: 100000, eti: T('Costo di una partita', 'Cost of a play', 'Coste de una tirada'), vecchio: { punti: 'slotCosto', era: 10 } },
      { k: 'jackpot', tipo: 'monete', def: 200, min: 0, max: 1000000, eti: T('Tris di 💎', 'Three 💎', 'Trío de 💎'), tris: SLOT_TRIS, vecchio: { punti: 'slotVinci', era: 200 } },
      { k: 'coppia', tipo: 'monete', def: 15, min: 0, max: 100000, eti: T('Una coppia', 'A pair', 'Una pareja'), vecchio: { punti: 'slotCoppia', era: 20 } },
      ...ATTESE({ testa: 5, prima: 'testa' }),
    ],
    resa: { tipo: 'puntata', costo: 'costo', esiti: [[1 / 216, ['jackpot', 1]], [1 / 216, ['jackpot', SLOT_TRIS.sette]], [4 / 216, ['jackpot', SLOT_TRIS.altri]], [90 / 216, ['coppia', 1]]] },
  },
  {
    id: 'roulette', nome: T('Roulette', 'Roulette', 'Ruleta'),
    param: [
      { k: 'massimo', tipo: 'monete', def: 0, min: 0, max: 1000000, eti: T('Puntata massima (0 = nessun limite)', 'Maximum bet (0 = no limit)', 'Apuesta máxima (0 = sin límite)') },
      ...ATTESE({ testa: 5, prima: 'testa' }),
    ],
    resa: { tipo: 'puntata', costo: 1, esiti: [[18 / 37, 2]] },
  },
  {
    id: 'pesca', nome: T('Pesca', 'Fishing', 'Pesca'),
    param: [
      ...ATTESE({ testa: 300, prima: 'testa', etiTesta: T('Attesa fra due lanci, per chi ha giocato', 'Wait between two casts, for whoever played', 'Espera entre dos lances, para quien jugó'), etiTutti: T('Attesa fra due lanci, per tutto il canale', 'Wait between two casts, for the whole channel', 'Espera entre dos lances, para todo el canal') }),
      { k: 'pescato', tipo: 'tabella', def: PESCATO, max: 30, eti: T('Cosa si pesca: nome | monete | rarità', 'What can be caught: name | coins | rarity', 'Qué se pesca: nombre | monedas | rareza') },
    ],
    resa: { tipo: 'tabella', tabella: 'pescato', attesa: ['attesaTesta', 'attesaTutti'] },
  },
  {
    id: 'duello', nome: T('Duello', 'Duel', 'Duelo'),
    param: [
      { k: 'premio', tipo: 'monete', def: 0, min: 0, max: 100000, eti: T('Premio del duello senza posta', 'Prize of a duel without stake', 'Premio del duelo sin apuesta'), vecchio: { punti: 'duello', era: 15 } },
      ...ATTESE({ tutti: 15, prima: 'tutti', etiTesta: T('Attesa fra due duelli, per chi ha giocato', 'Wait between two duels, for whoever played', 'Espera entre dos duelos, para quien jugó'), etiTutti: T('Attesa fra due duelli, per tutto il canale', 'Wait between two duels, for the whole channel', 'Espera entre dos duelos, para todo el canal') }),
      { k: 'postaMax', tipo: 'monete', def: 0, min: 0, max: 1000000, eti: T('Posta massima di un duello (0 = nessun limite)', 'Maximum duel stake (0 = no limit)', 'Apuesta máxima de un duelo (0 = sin límite)') },
      { k: 'scadenza', tipo: 'secondi', def: 60, min: 15, max: 600, eti: T('Tempo per accettare una sfida con posta', 'Time to accept a staked challenge', 'Tiempo para aceptar un reto con apuesta') },
      { k: 'esiti', tipo: 'elenco', def: DUELLO, max: 30, lungo: 200, segnaposto: ['a', 'b'], eti: T('Come va a finire: {a} vince, {b} perde', 'How it ends: {a} wins, {b} loses', 'Cómo termina: {a} gana, {b} pierde') },
    ],
    resa: { tipo: 'crea', premio: 'premio', attesa: ['attesaTutti'] },
  },
  {
    id: 'furto', nome: T('Furto', 'Heist', 'Robo'),
    param: [
      { k: 'riuscita', tipo: 'percento', def: 45, min: 0, max: 100, eti: T('Quante volte su cento riesce', 'How many times out of a hundred it works', 'Cuántas veces de cada cien sale bien') },
      { k: 'bottino', tipo: 'monete', def: 150, min: 10, max: 100000, eti: T('Bottino massimo', 'Maximum loot', 'Botín máximo') },
      { k: 'multa', tipo: 'monete', def: 60, min: 0, max: 100000, eti: T('Multa massima se ti beccano', 'Maximum fine if caught', 'Multa máxima si te pillan') },
      ...ATTESE({ testa: 45, prima: 'testa' }),
    ],
    resa: { tipo: 'passa' },
  },
  {
    id: 'colpo', nome: T('Colpo di gruppo', 'Group heist', 'Golpe en grupo'),
    param: [
      { k: 'posta', tipo: 'monete', def: 50, min: 1, max: 100000, eti: T('Posta di chi entra senza dire quanto', 'Stake for whoever joins without saying how much', 'Apuesta de quien entra sin decir cuánto') },
      { k: 'massimo', tipo: 'monete', def: 0, min: 0, max: 1000000, eti: T('Posta massima (0 = nessun limite)', 'Maximum stake (0 = no limit)', 'Apuesta máxima (0 = sin límite)') },
      { k: 'raccolta', tipo: 'secondi', def: 60, min: 15, max: 600, eti: T('Tempo per entrare nella banda', 'Time to join the crew', 'Tiempo para entrar en la banda') },
      { k: 'minimo', tipo: 'numero', def: 2, min: 1, max: 50, eti: T('Persone che servono perché parta', 'People needed for it to start', 'Personas necesarias para que empiece') },
      { k: 'riuscita', tipo: 'percento', def: 35, min: 0, max: 100, eti: T('Quante volte su cento scappa chi lo fa da solo', 'How many times out of a hundred a lone robber escapes', 'Cuántas veces de cada cien escapa quien lo hace solo') },
      { k: 'perPersona', tipo: 'percento', def: 5, min: 0, max: 50, eti: T('Quanto aggiunge ogni persona in più', 'How much each extra person adds', 'Cuánto añade cada persona más') },
      { k: 'riuscitaMax', tipo: 'percento', def: 60, min: 0, max: 100, eti: T('Mai più di tante volte su cento', 'Never more than this many times out of a hundred', 'Nunca más de tantas veces de cada cien') },
      { k: 'vincita', tipo: 'numero', def: 160, min: 100, max: 1000, eti: T('Chi scappa, ogni 100 di posta ne riprende (160 = +60%)', 'Whoever escapes gets back, for every 100 staked (160 = +60%)', 'Quien escapa recupera, por cada 100 apostadas (160 = +60%)') },
      ...ATTESE({ tutti: 300, prima: 'tutti', etiTesta: T('Attesa fra due colpi, per chi era nella banda', 'Wait between two heists, for the crew', 'Espera entre dos golpes, para la banda'), etiTutti: T('Attesa fra due colpi, per tutto il canale', 'Wait between two heists, for the whole channel', 'Espera entre dos golpes, para todo el canal') }),
      { k: 'riuscito', tipo: 'elenco', def: COLPO_RIUSCITO, max: 20, lungo: 200, segnaposto: [], eti: T('Se scappano tutti', 'If everyone escapes', 'Si escapan todos') },
      { k: 'fallito', tipo: 'elenco', def: COLPO_FALLITO, max: 20, lungo: 200, segnaposto: [], eti: T('Se li prendono tutti', 'If everyone is caught', 'Si los pillan a todos') },
      { k: 'meta', tipo: 'elenco', def: COLPO_META, max: 20, lungo: 200, segnaposto: [], eti: T('Se va a metà', 'If it goes halfway', 'Si sale a medias') },
    ],
    resa: { tipo: 'colpo' },
  },
  {
    id: 'manche', nome: T('Manche', 'Rounds', 'Rondas'),
    param: [
      { k: 'premio', tipo: 'monete', def: 25, min: 0, max: 100000, eti: T('Premio a chi risponde per primo', 'Prize for the first right answer', 'Premio para quien responde primero'), vecchio: { punti: 'trivia', era: 25 } },
      ...ATTESE({ tutti: 10, etiTesta: T('Attesa fra due manche aperte a mano (!manche, !trivia), per chi ha giocato', 'Wait between two rounds started by hand (!manche, !trivia), for whoever played', 'Espera entre dos rondas abiertas a mano (!manche, !trivia), para quien jugó'), etiTutti: T('Attesa fra due manche aperte a mano (!manche, !trivia), per tutto il canale', 'Wait between two rounds started by hand (!manche, !trivia), for the whole channel', 'Espera entre dos rondas abiertas a mano (!manche, !trivia), para todo el canal') }),
    ],
    resa: { tipo: 'manche', premio: 'premio' },
  },
  {
    id: 'boss', nome: T('Boss da battere insieme', 'Boss to beat together', 'Jefe para vencer juntos'), comuni: false,
    param: [
      { k: 'vitaPerPersona', tipo: 'numero', def: 60, min: 10, max: 10000, eti: T('Punti vita per ogni persona che scrive in chat', 'Health points for each person writing in chat', 'Puntos de vida por cada persona que escribe en el chat') },
      { k: 'minimo', tipo: 'numero', def: 3, min: 1, max: 100, eti: T('Contando almeno tante persone', 'Counting at least this many people', 'Contando al menos tantas personas') },
      { k: 'dannoMin', tipo: 'numero', def: 5, min: 1, max: 10000, eti: T('Danno di un colpo, da', 'Damage of a hit, from', 'Daño de un golpe, desde') },
      { k: 'dannoMax', tipo: 'numero', def: 15, min: 1, max: 10000, eti: T('Danno di un colpo, fino a', 'Damage of a hit, up to', 'Daño de un golpe, hasta') },
      ...ATTESE({ testa: 5, prima: 'testa', insisti: false, etiTesta: T('Attesa fra due colpi al boss, per chi ha giocato', 'Wait between two hits on the boss, for whoever played', 'Espera entre dos golpes al jefe, para quien jugó'), etiTutti: T('Attesa fra due colpi al boss, per tutto il canale', 'Wait between two hits on the boss, for the whole channel', 'Espera entre dos golpes al jefe, para todo el canal') }),
      { k: 'durata', tipo: 'secondi', def: 90, min: 20, max: 600, eti: T('Tempo per batterlo', 'Time to beat it', 'Tiempo para vencerlo') },
      { k: 'bottino', tipo: 'monete', def: 20, min: 0, max: 100000, eti: T('Bottino a testa se cade: chi colpisce di più prende di più', 'Loot per person if it falls: whoever hits more gets more', 'Botín por cabeza si cae: quien golpea más se lleva más') },
      { k: 'dopoRaid', tipo: 'numero', def: 10, min: 0, max: 100000, eti: T('Arriva con un raid di almeno tante persone (0 = mai)', 'Comes with a raid of at least this many people (0 = never)', 'Llega con un raid de al menos tantas personas (0 = nunca)') },
      { k: 'festa', tipo: 'numero', def: 0, min: 0, max: 10, eti: T('Se cade, minuti di festa in solo emote (0 = niente festa)', 'If it falls, minutes of emote-only party (0 = no party)', 'Si cae, minutos de fiesta en solo emotes (0 = sin fiesta)') },
      { k: 'nomi', tipo: 'elenco', def: BOSS, max: 30, lungo: 80, segnaposto: [], eti: T('I boss', 'The bosses', 'Los jefes') },
    ],
    resa: { tipo: 'boss' },
  },
  {
    // L'arena delle emote (docs/ARENA.md). I numeri del combattimento sono
    // quelli del motore (src/web/public/arena.js), negli stessi limiti che il
    // motore si da' da solo: il pannello non offre un valore che poi verrebbe
    // stretto in silenzio. Percento e decimi perche' le manopole sono intere.
    id: 'arena', nome: T('Arena delle emote', 'Emote arena', 'Arena de emotes'),
    param: [
      { k: 'iscrizioni', tipo: 'secondi', def: 60, min: 15, max: 600, eti: T('Tempo per entrare', 'Time to join', 'Tiempo para entrar') },
      { k: 'ingresso', tipo: 'scelta', def: 'scrivi', scelte: [['scrivi', T('chi scrive in chat', 'whoever writes in chat', 'quien escribe en el chat')], ['comando', T('solo col comando', 'only with the command', 'solo con el comando')]], eti: T('Chi entra', 'Who joins', 'Quién entra') },
      { k: 'probabilita', tipo: 'percento', def: 100, min: 1, max: 100, eti: T('Chi scrive entra, su cento persone (per le chat grandi)', 'Whoever writes gets in, out of a hundred people (for big chats)', 'Quien escribe entra, de cada cien personas (para chats grandes)') },
      { k: 'chi', tipo: 'scelta', def: 'tutti', scelte: [['tutti', T('tutti', 'everyone', 'todos')], ['sub', T('abbonati', 'subscribers', 'suscriptores')], ['vip', T('VIP', 'VIPs', 'VIP')], ['mod', T('moderatori', 'moderators', 'moderadores')]], eti: T('Chi può entrare', 'Who can join', 'Quién puede entrar') },
      { k: 'costo', tipo: 'monete', def: 0, min: 0, max: 100000, eti: T('Costo per entrare (0 = gratis)', 'Cost to join (0 = free)', 'Coste para entrar (0 = gratis)') },
      { k: 'massimo', tipo: 'numero', def: 20, min: 2, max: 50, eti: T('Combattenti al massimo', 'Fighters at most', 'Luchadores como máximo') },
      { k: 'vita', tipo: 'numero', def: 100, min: 10, max: 1000, eti: T('Vita di ogni combattente', 'Health of each fighter', 'Vida de cada luchador') },
      { k: 'velocita', tipo: 'numero', def: 150, min: 40, max: 400, eti: T('Velocità (punti al secondo, l\'arena è larga 1000)', 'Speed (points per second, the arena is 1000 wide)', 'Velocidad (puntos por segundo, la arena mide 1000 de ancho)') },
      { k: 'danno', tipo: 'numero', def: 5, min: 1, max: 200, eti: T('Danno di un colpo', 'Damage of a hit', 'Daño de un golpe') },
      { k: 'raggio', tipo: 'numero', def: 30, min: 14, max: 60, eti: T('Grandezza dei combattenti (raggio)', 'Fighter size (radius)', 'Tamaño de los luchadores (radio)') },
      { k: 'rinculo', tipo: 'percento', def: 100, min: 0, max: 300, eti: T('Rinculo di un urto (100 = normale)', 'Knockback of a bump (100 = normal)', 'Retroceso de un choque (100 = normal)') },
      { k: 'attesaColpo', tipo: 'numero', def: 12, min: 1, max: 30, eti: T('Fra due colpi degli stessi due, decimi di secondo', 'Between two hits of the same pair, tenths of a second', 'Entre dos golpes de los mismos dos, décimas de segundo') },
      { k: 'ogniOggetto', tipo: 'secondi', def: 6, min: 0, max: 60, eti: T('Cade un oggetto ogni tanti secondi (0 = mai)', 'An item drops every this many seconds (0 = never)', 'Cae un objeto cada tantos segundos (0 = nunca)') },
      { k: 'spada', tipo: 'percento', def: 150, min: 100, max: 500, eti: T('Spada: danno fatto (150 = una volta e mezza)', 'Sword: damage dealt (150 = one and a half times)', 'Espada: daño hecho (150 = una vez y media)') },
      { k: 'scudo', tipo: 'percento', def: 50, min: 10, max: 100, eti: T('Scudo: danno subito (50 = la metà)', 'Shield: damage taken (50 = half)', 'Escudo: daño recibido (50 = la mitad)') },
      { k: 'cuore', tipo: 'percento', def: 40, min: 5, max: 100, eti: T('Cuore: vita che ridà, su cento', 'Heart: health it gives back, out of a hundred', 'Corazón: vida que devuelve, de cada cien') },
      { k: 'stivali', tipo: 'percento', def: 140, min: 100, max: 300, eti: T('Stivali: velocità (140 = +40%)', 'Boots: speed (140 = +40%)', 'Botas: velocidad (140 = +40%)') },
      { k: 'oggetti', tipo: 'scelte', def: [...OGGETTI_ARENA], scelte: OGGETTI_ARENA.map((k) => [k, NOMI_OGGETTI[k]]), eti: T('Gli oggetti che cadono', 'The items that drop', 'Los objetos que caen') },
      { k: 'dalNegozio', tipo: 'scelta', def: 'si', scelte: [['si', T('sì, uno a partita', 'yes, one per match', 'sí, uno por partida')], ['no', T('no', 'no', 'no')]], eti: T('Gli oggetti comprati nel negozio valgono', 'Items bought in the shop count', 'Los objetos comprados en la tienda valen') },
      { k: 'corona', tipo: 'scelta', def: 'si', scelte: [['si', T('sì, a chi ha eliminato di più', 'yes, to whoever eliminated most', 'sí, a quien eliminó más')], ['no', T('no', 'no', 'no')]], eti: T('La corona', 'The crown', 'La corona') },
      { k: 'strettaDopo', tipo: 'secondi', def: 40, min: 5, max: 600, eti: T('L\'arena comincia a stringersi dopo', 'The arena starts shrinking after', 'La arena empieza a estrecharse tras') },
      { k: 'strettaDurata', tipo: 'secondi', def: 30, min: 5, max: 300, eti: T('E si stringe in', 'And shrinks over', 'Y se estrecha en') },
      { k: 'strettaMin', tipo: 'percento', def: 30, min: 15, max: 100, eti: T('Fino a questa misura, su cento', 'Down to this size, out of a hundred', 'Hasta este tamaño, de cada cien') },
      { k: 'durataMax', tipo: 'secondi', def: 150, min: 30, max: 900, eti: T('Durata massima: poi vince chi ha più vita', 'Maximum length: then whoever has most health wins', 'Duración máxima: luego gana quien tiene más vida') },
      { k: 'vittoria', tipo: 'secondi', def: 10, min: 3, max: 60, eti: T('Il vincitore resta a schermo per', 'The winner stays on screen for', 'El ganador se queda en pantalla') },
      { k: 'premioVincitore', tipo: 'monete', def: 50, min: 0, max: 100000, eti: T('Premio al vincitore', 'Prize for the winner', 'Premio para el ganador') },
      { k: 'premioEliminazione', tipo: 'monete', def: 5, min: 0, max: 100000, eti: T('Premio per ogni eliminazione', 'Prize for each elimination', 'Premio por cada eliminación') },
      { k: 'premioCorona', tipo: 'monete', def: 10, min: 0, max: 100000, eti: T('Premio a chi porta la corona', 'Prize for whoever wears the crown', 'Premio para quien lleva la corona') },
      ...ATTESE({ tutti: 300, etiTesta: T('Attesa fra due arene aperte a mano, per chi ha giocato', 'Wait between two arenas opened by hand, for whoever played', 'Espera entre dos arenas abiertas a mano, para quien jugó'), etiTutti: T('Attesa fra due arene aperte a mano, per tutto il canale', 'Wait between two arenas opened by hand, for the whole channel', 'Espera entre dos arenas abiertas a mano, para todo el canal') }),
      { k: 'dopoRaid', tipo: 'numero', def: 0, min: 0, max: 100000, eti: T('Si apre con un raid di almeno tante persone (0 = mai)', 'Opens with a raid of at least this many people (0 = never)', 'Se abre con un raid de al menos tantas personas (0 = nunca)') },
    ],
    resa: { tipo: 'arena' },
  },
  {
    id: 'blackjack', nome: T('Blackjack', 'Blackjack', 'Blackjack'),
    param: [
      { k: 'vincitaBJ', tipo: 'numero', def: 250, min: 200, max: 300, eti: T('Il blackjack servito, ogni 100 puntate, ne rende (250 = 3 a 2)', 'A dealt blackjack returns, for every 100 bet (250 = 3 to 2)', 'El blackjack servido devuelve, por cada 100 apostadas (250 = 3 a 2)') },
      { k: 'massimo', tipo: 'monete', def: 0, min: 0, max: 1000000, eti: T('Puntata massima (0 = nessun limite)', 'Maximum bet (0 = no limit)', 'Apuesta máxima (0 = sin límite)') },
      { k: 'tempo', tipo: 'secondi', def: 60, min: 15, max: 300, eti: T('Tempo per decidere, poi si sta', 'Time to decide, then you stand', 'Tiempo para decidir, luego te plantas') },
      ...ATTESE({ testa: 5, etiTesta: T('Attesa fra due mani, per chi ha giocato', 'Wait between two hands, for whoever played', 'Espera entre dos manos, para quien jugó'), etiTutti: T('Attesa fra due mani, per tutto il canale', 'Wait between two hands, for the whole channel', 'Espera entre dos manos, para todo el canal') }),
    ],
    resa: { tipo: 'blackjack' },
  },
  {
    id: 'corsa', nome: T('Corsa', 'Race', 'Carrera'),
    param: [
      { k: 'rende', tipo: 'percento', def: 95, min: 50, max: 100, eti: T('Su 100 puntate ne tornano in media, qualunque corridore si scelga', 'Out of 100 bet, this many come back on average, whichever runner you pick', 'Por cada 100 apostadas vuelven de media, se elija el corredor que se elija') },
      { k: 'posta', tipo: 'monete', def: 50, min: 1, max: 100000, eti: T('Puntata di chi non dice quanto', 'Bet for whoever does not say how much', 'Apuesta de quien no dice cuánto') },
      { k: 'massimo', tipo: 'monete', def: 0, min: 0, max: 1000000, eti: T('Puntata massima (0 = nessun limite)', 'Maximum bet (0 = no limit)', 'Apuesta máxima (0 = sin límite)') },
      { k: 'raccolta', tipo: 'secondi', def: 45, min: 15, max: 300, eti: T('Tempo per puntare', 'Time to bet', 'Tiempo para apostar') },
      { k: 'corridori', tipo: 'elenco', def: CORSA_CORRIDORI, min: 2, max: 8, lungo: 40, segnaposto: [], eti: T('I corridori, dal favorito al più lento', 'The runners, from favorite to slowest', 'Los corredores, del favorito al más lento') },
      ...ATTESE({ tutti: 300, etiTesta: T('Attesa fra due puntate, per chi ha giocato', 'Wait between two bets, for whoever played', 'Espera entre dos apuestas, para quien jugó'), etiTutti: T('Attesa fra due corse, per tutto il canale', 'Wait between two races, for the whole channel', 'Espera entre dos carreras, para todo el canal') }),
    ],
    resa: { tipo: 'corsa' },
  },
  {
    id: 'patata', nome: T('Patata bollente', 'Hot potato', 'Patata caliente'),
    param: [
      { k: 'miccia', tipo: 'secondi', def: 30, min: 10, max: 600, eti: T('Scoppia dopo almeno tanti secondi', 'It blows after at least this many seconds', 'Explota tras al menos tantos segundos') },
      { k: 'micciaMax', tipo: 'secondi', def: 90, min: 10, max: 600, eti: T('E al più dopo tanti', 'And at most after this many', 'Y como mucho tras tantos') },
      { k: 'multa', tipo: 'monete', def: 0, min: 0, max: 100000, eti: T('Chi resta con la patata ne dà tante a chi gliel\'ha passata (0 = niente)', 'Whoever is left holding it gives this many to whoever passed it (0 = nothing)', 'Quien se queda con ella da tantas a quien se la pasó (0 = nada)') },
      ...ATTESE({ tutti: 120, etiTesta: T('Attesa fra due patate lanciate, per chi ha giocato', 'Wait between two potatoes thrown, for whoever played', 'Espera entre dos patatas lanzadas, para quien jugó'), etiTutti: T('Attesa fra due patate, per tutto il canale', 'Wait between two potatoes, for the whole channel', 'Espera entre dos patatas, para todo el canal') }),
    ],
    resa: { tipo: 'passa' },
  },
  {
    id: 'catena', nome: T('Catena di parole', 'Word chain', 'Cadena de palabras'),
    param: [
      { k: 'pausa', tipo: 'secondi', def: 60, min: 20, max: 600, eti: T('Si chiude se nessuno trova la parola per tanti secondi', 'It closes if nobody finds the word for this many seconds', 'Se cierra si nadie encuentra la palabra durante tantos segundos') },
      { k: 'traguardo', tipo: 'numero', def: 10, min: 0, max: 1000, eti: T('Ogni tante parole il bot applaude (0 = mai)', 'Every this many words the bot cheers (0 = never)', 'Cada tantas palabras el bot aplaude (0 = nunca)') },
      { k: 'inizio', tipo: 'elenco', def: CATENA_INIZIO, max: 100, lungo: 24, segnaposto: [], eti: T('Le parole da cui si parte', 'The words to start from', 'Las palabras desde las que se empieza') },
      ...ATTESE({ tutti: 30, etiTesta: T('Attesa fra due catene aperte, per chi ha giocato', 'Wait between two chains opened, for whoever played', 'Espera entre dos cadenas abiertas, para quien jugó'), etiTutti: T('Attesa fra due catene aperte, per tutto il canale', 'Wait between two chains opened, for the whole channel', 'Espera entre dos cadenas abiertas, para todo el canal') }),
    ],
    resa: null,
  },
  {
    id: 'conta', nome: T('Conta insieme', 'Count together', 'Contad juntos'),
    param: [
      { k: 'pausa', tipo: 'secondi', def: 120, min: 30, max: 1800, eti: T('Si chiude se nessuno conta per tanti secondi', 'It closes if nobody counts for this many seconds', 'Se cierra si nadie cuenta durante tantos segundos') },
      { k: 'traguardo', tipo: 'numero', def: 50, min: 0, max: 10000, eti: T('Ogni tanti numeri il bot applaude (0 = mai)', 'Every this many numbers the bot cheers (0 = never)', 'Cada tantos números el bot aplaude (0 = nunca)') },
      ...ATTESE({ tutti: 30, etiTesta: T('Attesa fra due conte aperte, per chi ha giocato', 'Wait between two counts opened, for whoever played', 'Espera entre dos cuentas abiertas, para quien jugó'), etiTutti: T('Attesa fra due conte aperte, per tutto il canale', 'Wait between two counts opened, for the whole channel', 'Espera entre dos cuentas abiertas, para todo el canal') }),
    ],
    resa: null,
  },
  {
    id: '8ball', nome: T('Palla magica', 'Magic 8-ball', 'Bola mágica'),
    param: [
      ...ATTESE({ testa: 3, prima: 'testa' }),
      { k: 'risposte', tipo: 'elenco', def: OTTO, max: 40, lungo: 120, segnaposto: [], eti: T('Le risposte', 'The answers', 'Las respuestas') },
    ],
    resa: null,
  },
  {
    id: 'sblocca', nome: T('Sblocca la chat', 'Unlock the chat', 'Desbloquea el chat'), comuni: false,
    param: [
      { k: 'modo', tipo: 'scelta', def: 'emote', scelte: [['emote', T('solo emote', 'emote-only', 'solo emotes')], ['unici', T('messaggi unici', 'unique chat', 'mensajes únicos')]], eti: T('Cosa si sblocca', 'What gets unlocked', 'Qué se desbloquea') },
      { k: 'costoMinuto', tipo: 'monete', def: 50, min: 1, max: 100000, eti: T('Costo di ogni minuto', 'Cost of each minute', 'Coste de cada minuto') },
      { k: 'minuti', tipo: 'numero', def: 2, min: 1, max: 60, eti: T('Minuti se non se ne dicono', 'Minutes if none are given', 'Minutos si no se dicen') },
      { k: 'massimo', tipo: 'numero', def: 10, min: 1, max: 60, eti: T('Minuti al massimo', 'Maximum minutes', 'Minutos como máximo') },
      ...ATTESE({ tutti: 600, prima: 'tutti', etiTesta: T('Attesa fra due sblocchi, per chi ha giocato', 'Wait between two unlocks, for whoever played', 'Espera entre dos desbloqueos, para quien jugó'), etiTutti: T('Attesa fra due sblocchi, per tutto il canale', 'Wait between two unlocks, for the whole channel', 'Espera entre dos desbloqueos, para todo el canal') }),
    ],
    resa: { tipo: 'spesa' },
  },
  {
    id: 'morra', nome: T('Morra cinese', 'Rock paper scissors', 'Piedra, papel o tijera'),
    param: [
      { k: 'vincita', tipo: 'numero', def: 200, min: 100, max: 1000, eti: T('Se vinci, ogni 100 puntate ne tornano (200 = il doppio)', 'If you win, every 100 bet returns (200 = double)', 'Si ganas, por cada 100 apostadas vuelven (200 = el doble)') },
      { k: 'massimo', tipo: 'monete', def: 0, min: 0, max: 1000000, eti: T('Puntata massima (0 = nessun limite)', 'Maximum bet (0 = no limit)', 'Apuesta máxima (0 = sin límite)') },
      ...ATTESE({ testa: 5, prima: 'testa' }),
    ],
    resa: { tipo: 'puntata', costo: 100, esiti: [[1 / 3, ['vincita', 1]], [1 / 3, 100]] },
  },
  {
    id: 'abbraccio', nome: T('Abbracci', 'Hugs', 'Abrazos'), comuni: false,
    param: [
      ...ATTESE({ testa: 10, prima: 'testa' }),
      { k: 'frasi', tipo: 'elenco', def: ABBRACCI, max: 30, lungo: 200, segnaposto: ['a', 'b'], eti: T('Come si abbraccia: {a} abbraccia {b}', 'How a hug goes: {a} hugs {b}', 'Cómo se abraza: {a} abraza a {b}') },
      { k: 'tutti', tipo: 'elenco', def: ABBRACCI_TUTTI, max: 20, lungo: 200, segnaposto: ['a'], eti: T('Senza nome, a tutta la chat: {a} abbraccia', 'With no name, the whole chat: {a} hugs', 'Sin nombre, a todo el chat: {a} abraza') },
    ],
    resa: null,
  },
  {
    id: 'bacio', nome: T('Bacini', 'Kisses', 'Besitos'), comuni: false,
    param: [
      ...ATTESE({ testa: 10, prima: 'testa' }),
      { k: 'frasi', tipo: 'elenco', def: BACI, max: 30, lungo: 200, segnaposto: ['a', 'b'], eti: T('Come si bacia: {a} manda un bacio a {b}', 'How a kiss goes: {a} kisses {b}', 'Cómo se besa: {a} besa a {b}') },
      { k: 'tutti', tipo: 'elenco', def: BACI_TUTTI, max: 20, lungo: 200, segnaposto: ['a'], eti: T('Senza nome, a tutta la chat: {a} manda baci', 'With no name, the whole chat: {a} sends kisses', 'Sin nombre, a todo el chat: {a} manda besos') },
    ],
    resa: null,
  },
  {
    id: 'cinque', nome: T('Batti il cinque', 'High five', 'Choca esos cinco'), comuni: false,
    param: [
      { k: 'perfetti', tipo: 'percento', def: 20, min: 0, max: 100, eti: T('Quante volte su cento il cinque viene perfetto', 'How many times out of a hundred the high five comes out perfect', 'Cuántas veces de cada cien el cinco sale perfecto') },
      { k: 'scadenza', tipo: 'secondi', def: 30, min: 5, max: 300, eti: T('Dopo questi la mano resta alzata', 'After these the hand is left hanging', 'Tras estos la mano se queda en el aire') },
      ...ATTESE({ testa: 5, prima: 'testa', etiTesta: T('Attesa fra due mani alzate, per chi ha giocato', 'Wait between two raised hands, for whoever played', 'Espera entre dos manos levantadas, para quien jugó'), etiTutti: T('Attesa fra due mani alzate, per tutto il canale', 'Wait between two raised hands, for the whole channel', 'Espera entre dos manos levantadas, para todo el canal') }),
      { k: 'frasiPerfetto', tipo: 'elenco', def: CINQUE_PERFETTO, max: 20, lungo: 200, segnaposto: ['a', 'b'], eti: T('Il cinque perfetto: {a} alza, {b} batte', 'The perfect high five: {a} raises, {b} hits', 'El cinco perfecto: {a} levanta, {b} choca') },
      { k: 'frasiNormale', tipo: 'elenco', def: CINQUE_NORMALE, max: 20, lungo: 200, segnaposto: ['a', 'b'], eti: T('Il cinque normale', 'The normal high five', 'El cinco normal') },
      { k: 'frasiSospeso', tipo: 'elenco', def: CINQUE_SOSPESO, max: 20, lungo: 200, segnaposto: ['a'], eti: T('La mano rimasta alzata: {a}', 'The hand left hanging: {a}', 'La mano en el aire: {a}') },
    ],
    resa: null,
  },
  { id: 'dado', nome: T('Dado', 'Dice', 'Dado'), param: [...ATTESE({ testa: 3, prima: 'testa' })], resa: null },
  { id: 'moneta', nome: T('Testa o croce', 'Heads or tails', 'Cara o cruz'), param: [...ATTESE({ testa: 3, prima: 'testa' })], resa: null },
];

const PER_ID = new Map(CATALOGO.map((g) => [g.id, g]));
export const giocoDi = (id) => PER_ID.get(id) || null;

// ── normalizzazione ──────────────────────────────────────────────────────

const intero = (v, p) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return null;
  return Math.min(p.max, Math.max(p.min, n));
};

// Un segnaposto che il gioco non riempie lascerebbe «{c}» in chat: una riga
// cosi' non passa (il motore, con `riempi`, lancerebbe).
export function segnapostoIgnoti(riga, ammessi = []) {
  return [...String(riga).matchAll(/\{([a-z0-9_]+)\}/gi)].map((m) => m[1]).filter((x) => !ammessi.includes(x));
}

function elenco(v, p) {
  const righe = (Array.isArray(v) ? v : String(v || '').split('\n'))
    .map((r) => String(r).trim().slice(0, p.lungo || 200))
    .filter((r) => r && !segnapostoIgnoti(r, p.segnaposto).length);
  return righe.length >= (p.min || 1) ? righe.slice(0, p.max) : null;
}

// Una riga del pescato: «nome | monete | rarita'». Le monete da 0, la rarita'
// da 1: una rarita' 0 sarebbe un pesce che non esce mai, cioe' una riga finta.
export function rigaTabella(r) {
  const [nome, monete, peso] = Array.isArray(r) ? r : String(r).split('|').map((x) => x.trim());
  const n = String(nome || '').trim().slice(0, 80);
  const v = Math.round(Number(monete));
  const w = Math.round(Number(peso));
  if (!n || !Number.isFinite(v) || v < 0 || v > 1000000 || !Number.isFinite(w) || w < 1 || w > 1000) return null;
  return [n, v, w];
}

function tabella(v, p) {
  const righe = (Array.isArray(v) ? v : String(v || '').split('\n')).map(rigaTabella).filter(Boolean);
  return righe.length ? righe.slice(0, p.max) : null;
}

function valore(p, v) {
  if (v === undefined || v === null) return null;
  if (p.tipo === 'elenco') return elenco(v, p);
  if (p.tipo === 'tabella') return tabella(v, p);
  if (p.tipo === 'scelta') return p.scelte.some(([id]) => id === v) ? v : null;
  if (p.tipo === 'scelte') {
    // Almeno una: una scelta vuota e' un interruttore spento travestito, e
    // l'interruttore c'e' gia'.
    const ok = (Array.isArray(v) ? v : []).filter((x) => p.scelte.some(([id]) => id === x));
    return ok.length ? [...new Set(ok)] : null;
  }
  return intero(v, p);
}

// Quello che arriva dal pannello, gioco per gioco. Un valore storto non
// azzera il gioco: si tiene quello di prima. Un gioco che non arriva non si
// tocca.
//
// Le attese uguali per tutti i giochi stanno in `_tutti`, ripulite dalla
// stessa funzione che le applica; `suo` dice che un gioco fa a modo suo, e lo
// puo' dire solo un gioco che la regola per tutti la segue.
export function normalizzaConf(prima = {}, arrivato = {}) {
  const out = { ...(prima && typeof prima === 'object' ? prima : {}) };
  if (arrivato?._tutti && typeof arrivato._tutti === 'object') out._tutti = normalizzaTutti(arrivato._tutti);
  for (const g of CATALOGO) {
    const a = arrivato?.[g.id];
    if (!a || typeof a !== 'object') continue;
    const cur = { ...(out[g.id] || {}) };
    for (const p of g.param) {
      if (!(p.k in a)) continue;
      const v = valore(p, a[p.k]);
      if (v !== null) cur[p.k] = v;
    }
    if ('suo' in a && g.comuni !== false) cur.suo = a.suo === true;
    out[g.id] = cur;
  }
  return out;
}

// ── lettura ──────────────────────────────────────────────────────────────

function vecchioDi(p, settings) {
  if (!p.vecchio) return undefined;
  const v = settings?.punti?.[p.vecchio.punti];
  if (v === undefined || v === null || Number(v) === p.vecchio.era) return undefined;
  return v;
}

// I valori di un gioco per un canale: quello scelto nel pannello, poi quello
// scelto nel vecchio pannello dei punti, poi il predefinito.
//
// Sono i valori VERI, quelli che usano il bot, la resa e i castighi: se le
// attese uguali per tutti i giochi sono accese e il gioco le segue, valgono
// quelle (regole-comuni.js, effettivi). Con `propri` si hanno quelli del gioco
// e basta: sono quelli che il pannello mostra nelle sue caselle, e che salva.
export function valoriDi(settings, id, { propri = false } = {}) {
  const g = giocoDi(id);
  if (!g) return {};
  const scelto = settings?.giochiConf?.[id] || {};
  const out = {};
  for (const p of g.param) {
    const v = valore(p, scelto[p.k]) ?? (p.prima ? valore(p, scelto[p.prima]) : null) ?? valore(p, vecchioDi(p, settings));
    out[p.k] = v ?? (Array.isArray(p.def) ? p.def.map((x) => (Array.isArray(x) ? [...x] : x)) : p.def);
  }
  if (propri) return out;
  return effettivi(out, settings?.giochiConf?._tutti, { segue: g.comuni !== false, suo: scelto.suo === true });
}

// ── la resa ──────────────────────────────────────────────────────────────
//
// Una funzione sola, per tutti i giochi. Le forme:
//   puntata  su 100 monete giocate, quante ne tornano in media
//   tabella  quante ne rende in media un lancio, e in un'ora al ritmo massimo
//   crea     quante ne crea al massimo in un'ora, nel canale
//   manche   quante ne crea al massimo in un'ora, al ritmo delle manche
//   passa    le monete passano di tasca, non se ne creano
//   spesa    le monete escono dall'economia: e' un modo di spenderle
//   colpo    su 100 monete di posta, quante ne tornano con la banda piu' grande
//   boss     il bottino a testa se tutti colpiscono uguale, e il massimo
//   blackjack su 100 monete puntate, quante ne tornano giocando al meglio
//   corsa    su 100 monete puntate, quante ne tornano col corridore che rende di piu'
// `contesto` porta quello che non sta nel gioco: la presenza oraria e ogni
// quanti minuti al minimo parte una manche.

// LA CORSA, CALCOLATA. Il corridore i (da 0, il favorito) su n vince con
// probabilita' (n − i) / (1 + 2 + … + n): pesi che scendono di uno, 5 4 3 2 1
// con cinque corridori. Ogni 100 puntate su di lui ne tornano
// floor(rende / p), fatto coi numeri interi (rende × somma / (n − i)) perche'
// la divisione per un decimale non perda l'intero: per difetto, cosi' ogni
// corridore rende al piu' `rende`, e la regola 1 vale per costruzione
// qualunque si scelga.
export function quoteCorsa(n, rende) {
  const somma = n * (n + 1) / 2;
  return Array.from({ length: n }, (_, i) => ({ p: (n - i) / somma, ritorno: Math.floor((Number(rende) || 0) * somma / (n - i)) }));
}

// IL BLACKJACK, CALCOLATO. Mazzo infinito: ogni carta esce con la probabilita'
// del mazzo vero (asso e dal 2 al 9 un tredicesimo, dieci e figure quattro
// tredicesimi), ed e' cosi' che pesca anche il motore: la resa e il gioco
// stanno sullo stesso modello. Il banco guarda subito se ha blackjack e sta su
// ogni 17; chi gioca puo' prendere carta o stare. La resa e' quella di chi gioca
// AL MEGLIO (programmazione dinamica su ogni mano e ogni carta del banco): e' il
// massimo che si puo' ottenere, quindi il limite giusto per la regola 1.
const PCARTA = [0, 1 / 13, 1 / 13, 1 / 13, 1 / 13, 1 / 13, 1 / 13, 1 / 13, 1 / 13, 1 / 13, 4 / 13];
function modelloBlackjack(vincitaBJ) {
  const valore = (tot, soft) => (soft && tot + 10 <= 21 ? tot + 10 : tot);
  const memoBanco = new Map();
  const banco = (tot, soft) => {
    const k = tot * 2 + (soft ? 1 : 0);
    if (memoBanco.has(k)) return memoBanco.get(k);
    const v = valore(tot, soft);
    const d = new Array(23).fill(0);
    if (v >= 17) d[Math.min(v, 22)] = 1;
    else {
      for (let c = 1; c <= 10; c++) {
        const sub = banco(tot + c, soft || c === 1);
        for (let f = 17; f <= 22; f++) d[f] += PCARTA[c] * sub[f];
      }
    }
    memoBanco.set(k, d);
    return d;
  };
  const guadagno = vincitaBJ / 100 - 1;
  const perScoperta = [];
  let ev = 0;
  for (let u = 1; u <= 10; u++) {
    const scoperta = new Array(23).fill(0);
    let massa = 0;
    for (let h = 1; h <= 10; h++) {
      if ((u === 1 && h === 10) || (u === 10 && h === 1)) continue;
      const sub = banco(u + h, u === 1 || h === 1);
      for (let f = 17; f <= 22; f++) scoperta[f] += PCARTA[h] * sub[f];
      massa += PCARTA[h];
    }
    for (let f = 17; f <= 22; f++) scoperta[f] /= massa;
    const sta = (v) => {
      let e = 0;
      for (let f = 17; f <= 22; f++) e += scoperta[f] * (f === 22 || v > f ? 1 : v === f ? 0 : -1);
      return e;
    };
    const memo = new Map();
    const gioca = (tot, soft) => {
      const v = valore(tot, soft);
      if (v > 21) return -1;
      const k = tot * 2 + (soft ? 1 : 0);
      if (memo.has(k)) return memo.get(k);
      let carta = 0;
      for (let c = 1; c <= 10; c++) carta += PCARTA[c] * gioca(tot + c, soft || c === 1);
      const e = Math.max(sta(v), carta);
      memo.set(k, e);
      return e;
    };
    perScoperta[u] = { sta, gioca, valore };
    const pBJ = u === 1 ? PCARTA[10] : u === 10 ? PCARTA[1] : 0;
    let eu = 0;
    for (let a = 1; a <= 10; a++) {
      for (let b = 1; b <= 10; b++) {
        const naturale = (a === 1 && b === 10) || (a === 10 && b === 1);
        eu += PCARTA[a] * PCARTA[b] * (naturale ? (1 - pBJ) * guadagno : -pBJ + (1 - pBJ) * gioca(a + b, a === 1 || b === 1));
      }
    }
    ev += PCARTA[u] * eu;
  }
  // Carta o stai, per chi vuole giocare al meglio: quello che il calcolo sceglie.
  const decidi = (tot, soft, u) => {
    const m = perScoperta[u];
    const v = m.valore(tot, soft);
    let carta = 0;
    for (let c = 1; c <= 10; c++) carta += PCARTA[c] * m.gioca(tot + c, soft || c === 1);
    return carta > m.sta(v) ? 'carta' : 'stai';
  };
  return { resa: Math.round((1 + ev) * 1000) / 10, decidi };
}
export const resaBlackjack = (vincitaBJ) => modelloBlackjack(vincitaBJ).resa;
export const strategiaBlackjack = () => modelloBlackjack(250).decidi;

// Ogni quanti secondi, al piu', si gioca: la piu' lunga delle attese nominate
// (una persona aspetta la sua E quella di tutti), e mai meno di un secondo.
function ritmo(v, chiavi) {
  return Math.max(1, ...[].concat(chiavi).map((k) => Number(v[k]) || 0));
}

function importo(expr, v) {
  if (typeof expr === 'number') return expr;
  const [k, f] = expr;
  const base = Number(v[k]) || 0;
  return f === 1 ? base : Math.round(base * f);
}

// Quanto prende al piu' una persona in un'arena: il premio del vincitore,
// quello della corona se e' accesa, e un'eliminazione per ognuno degli altri.
export function arenaMassimo(v) {
  const altri = Math.max(1, (Number(v.massimo) || 2) - 1);
  return (Number(v.premioVincitore) || 0) + (v.corona === 'no' ? 0 : Number(v.premioCorona) || 0) + (Number(v.premioEliminazione) || 0) * altri;
}

export function valutaResa(resa, v, contesto = {}) {
  if (!resa) return null;
  if (resa.tipo === 'puntata') {
    const costo = typeof resa.costo === 'number' ? resa.costo : Number(v[resa.costo]) || 0;
    if (!costo) return { tipo: 'puntata', perCento: 0 };
    const media = resa.esiti.reduce((s, [p, e]) => s + p * importo(e, v), 0);
    return { tipo: 'puntata', perCento: Math.round((media / costo) * 1000) / 10 };
  }
  if (resa.tipo === 'tabella') {
    const t = v[resa.tabella] || [];
    const pesi = t.reduce((s, r) => s + r[2], 0);
    const media = pesi ? t.reduce((s, r) => s + r[1] * r[2], 0) / pesi : 0;
    const attesa = ritmo(v, resa.attesa);
    return { tipo: 'tabella', media: Math.round(media * 10) / 10, perOra: Math.round(media * 3600 / attesa) };
  }
  if (resa.tipo === 'crea') {
    const attesa = ritmo(v, resa.attesa);
    return { tipo: 'crea', perOra: Math.round((Number(v[resa.premio]) || 0) * 3600 / attesa) };
  }
  if (resa.tipo === 'manche') {
    const ogni = Number(contesto.mancheMinuti) || 0;
    return { tipo: 'manche', perOra: ogni ? Math.round((Number(v[resa.premio]) || 0) * 60 / ogni) : 0 };
  }
  if (resa.tipo === 'blackjack') return { tipo: 'blackjack', perCento: resaBlackjack(Number(v.vincitaBJ) || 0) };
  if (resa.tipo === 'corsa') {
    // L'ultimo ha peso 1, quindi la sua quota e' esatta e la resa piu' alta e'
    // proprio `rende`; il pannello dice anche quanto pagano i due estremi.
    const q = quoteCorsa(Math.max(2, (v.corridori || []).length), v.rende);
    return { tipo: 'corsa', perCento: Math.round(Math.max(...q.map((x) => x.p * x.ritorno)) * 10) / 10, favorito: q[0].ritorno, ultimo: q.at(-1).ritorno };
  }
  if (resa.tipo === 'colpo') {
    // La banda piu' grande e' quella che rende di piu': con chi aggiunge
    // qualcosa la riuscita sale fino al tetto, senza resta quella di partenza.
    const p = Math.min(Number(v.riuscitaMax) || 0, Number(v.perPersona) > 0 ? 100 : Number(v.riuscita) || 0);
    return { tipo: 'colpo', perCento: Math.round(p * (Number(v.vincita) || 0) / 10) / 10 };
  }
  if (resa.tipo === 'boss') {
    // Il massimo di una persona sola: un colpo appena puo', per tutto il
    // tempo, sempre col danno piu' alto. Il bottino va a danno fatto.
    const colpi = Math.floor((Number(v.durata) || 0) / ritmo(v, ['attesaTesta', 'attesaTutti'])) + 1;
    const danno = Math.max(Number(v.dannoMin) || 0, Number(v.dannoMax) || 0);
    const massimo = Math.round((Number(v.bottino) || 0) * colpi * danno / Math.max(1, Number(v.vitaPerPersona) || 1));
    const ogni = Number(contesto.bossMinuti) || 0;
    return { tipo: 'boss', massimo, ogni, perOra: ogni ? Math.round(massimo * 60 / ogni) : 0 };
  }
  if (resa.tipo === 'arena') {
    // Il massimo di una persona in una partita: vince, porta la corona ed
    // elimina tutti gli altri. Con l'arena automatica, un massimo all'ora.
    const massimo = arenaMassimo(v);
    const ogni = Number(contesto.arenaMinuti) || 0;
    return { tipo: 'arena', massimo, corona: v.corona !== 'no', ogni, perOra: ogni ? Math.round(massimo * 60 / ogni) : 0 };
  }
  return { tipo: resa.tipo };
}

// DAI VALORI DEL PANNELLO ALLE REGOLE DEL MOTORE. Le manopole sono intere
// (percento, decimi); il motore vuole fattori e secondi. `SB_ARENA.regole` poi
// le stringe nei suoi limiti, che sono gli stessi del catalogo. Nessun oggetto
// che cade (ogniOggetto 0) e' lo stesso che averli spenti tutti: la scelta
// «almeno uno» delle scelte resta vera, e «mai» si dice col tempo, come per le
// altre cose che si possono non volere.
export function regoleDa(v = {}) {
  const n = (k) => Number(v[k]);
  const ogni = n('ogniOggetto');
  const accesi = Array.isArray(v.oggetti) ? v.oggetti : OGGETTI_ARENA;
  return {
    vita: n('vita'),
    velocita: n('velocita'),
    danno: n('danno'),
    raggio: n('raggio'),
    rinculo: n('rinculo') / 100,
    attesaColpo: n('attesaColpo') / 10,
    ogniOggetto: ogni > 0 ? ogni : undefined,
    oggetti: { spada: n('spada') / 100, scudo: n('scudo') / 100, cuore: n('cuore') / 100, stivali: n('stivali') / 100 },
    spenti: ogni > 0 ? OGGETTI_ARENA.filter((k) => !accesi.includes(k)) : [...OGGETTI_ARENA],
    corona: v.corona !== 'no',
    strettaDopo: n('strettaDopo'),
    strettaDurata: n('strettaDurata'),
    strettaMin: n('strettaMin') / 100,
    durataMax: n('durataMax'),
  };
}

export function presenzaOraria(punti = {}) {
  const pres = Number(punti.perPresenza ?? 5) || 0;
  const att = Number(punti.perAttivita ?? 5) || 0;
  return (pres + att) * PRESENZA_GIRI_ORA;
}

// Il catalogo come lo riceve il pannello: niente funzioni, solo dati.
// Il contesto della resa: ogni quanto, al massimo, partono da sole le manche,
// il boss e l'arena (la distanza vera nel giro dei giochi automatici, 0 = mai).
export function contestoDi(settings = {}) {
  const g = giroDi(settings);
  return { mancheMinuti: minutiManche(g), bossMinuti: minuti(g, 'boss'), arenaMinuti: minuti(g, 'arena'), presenzaOraria: presenzaOraria(settings?.punti) };
}

//
// Per ogni gioco: `propri` sono i suoi valori (quelli delle caselle), `valori`
// quelli veri, con le attese uguali per tutti se le segue; `segue` dice se la
// regola per tutti qui puo' valere, `suo` se il gioco ha scelto di fare a modo
// suo. `tutti` e' la regola per tutti, ripulita.
export function catalogoPerPannello(settings = {}) {
  const contesto = contestoDi(settings);
  const gc = settings?.giochiConf || {};
  return {
    contesto,
    tutti: normalizzaTutti(gc._tutti),
    giochi: CATALOGO.map((g) => {
      const valori = valoriDi(settings, g.id);
      return {
        id: g.id, nome: g.nome, resa: g.resa,
        param: g.param.map(({ vecchio, prima, ...p }) => p),
        segue: g.comuni !== false,
        suo: gc[g.id]?.suo === true,
        propri: valoriDi(settings, g.id, { propri: true }),
        valori,
        resaOra: valutaResa(g.resa, valori, contesto),
      };
    }),
  };
}
