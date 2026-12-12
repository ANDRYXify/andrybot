// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// TUTTO QUELLO CHE SI CHIAMA CON UN «!» E' MODIFICABILE.
//
// Prima non lo era, e non per una svista: i comandi predefiniti erano righe di
// programma sparse in dieci moduli — `switch (cmd)` nei giochi, catene di `if`
// nei comandi base, elenchi a mano nei sorteggi. Un comando non ESISTEVA come
// oggetto, quindi non c'era niente da spegnere, rinominare o riservare.
//
// Due conseguenze che si vedevano dalla chat:
//
//  · `!giochi` rispondeva DUE VOLTE — i giochi di chat e, subito sotto, i giochi
//    webcam — perche' due moduli diversi tenevano ognuno il proprio elenco
//    scritto a mano e nessuno dei due sapeva dell'altro. Chi non usa la webcam
//    si trovava in chat una lista di roba che non ha;
//  · il pannello elencava dieci comandi su trenta, e cinque giochi veri non li
//    nominava affatto mentre il bot li annunciava.
//
// Qui ogni comando predefinito e' UNA RIGA. I gestori restano dove sono e
// continuano a rispondere ai nomi canonici: e' il vaglio in cima al bot che
// traduce la parola scritta in chat, applica spento/riservato e si ferma.
//
// Le scelte dello streamer stanno in settings.comandi, una riga per comando:
//   { furto: { off: true }, slot: { nome: 'macchinetta', chi: 'sub' } }
import { streamers } from '../db.js';
import { valoriDi, giocoDi } from './giochi-conf.js';
import { inMessaggi } from './risposte.js';
import { linguaChat } from './lingua-canale.js';
import { monetaDi, accordaMoneta } from './moneta.js';

export const LIVELLI = ['tutti', 'sub', 'vip', 'mod'];

// I MODULI. Un comando puo' essere acceso e restare muto lo stesso, perche' la
// famiglia a cui appartiene e' spenta: e' giusto, ed e' la ragione per cui lo
// stato di un comando non si legge dal suo solo interruttore.
export const MODULI = {
  giochi: { nome: ['Giochi in chat', 'Chat games', 'Juegos en el chat'], file: 'games.js', acceso: (s) => s.giochi !== false },
  webcam: { nome: ['Giochi con la webcam', 'Webcam games', 'Juegos con la webcam'], file: 'trackinggiochi.js', acceso: (s) => (s.tracking?.attivo !== false) && (s.tracking?.giochi !== false) },
  puzzle: { nome: ['Puzzle con le mani', 'Hand puzzle', 'Puzle con las manos'], file: 'trackinggiochi.js', acceso: (s) => (s.tracking?.attivo !== false) && s.tracking?.effetti?.puzzle === true },
  sorteggi: { nome: ['Sorteggi', 'Giveaways', 'Sorteos'], file: 'giveaway.js', acceso: (s) => s.giochi !== false },
  partite: { nome: ['Partite con la chat', 'Games with chat', 'Partidas con el chat'], file: 'partite.js', acceso: (s) => s.giochi !== false },
  ore: { nome: ['Ore guardate', 'Watch time', 'Horas vistas'], file: 'watchtime.js', acceso: (s) => (s.watchtime?.attivo) !== false },
  presenze: { nome: ['Serie di presenze', 'Attendance streaks', 'Rachas de presencia'], file: 'presenze.js', acceso: (s) => (s.presenze?.attivo) !== false },
  base: { nome: ['Comandi pronti', 'Built-in commands', 'Comandos de serie'], file: 'comandibase.js', acceso: (s) => (s.comandiBase?.attivo) !== false },
  compleanni: { nome: ['Compleanni', 'Birthdays', 'Cumpleaños'], file: 'compleanni.js', acceso: (s) => !!(s.chatAuguri?.attivo) },
  subathon: { nome: ['Subathon', 'Subathon', 'Subathon'], file: 'subathon.js', acceso: (s) => !!(s.overlayTimer?.attivo && s.overlayTimer?.subathon?.attivo) },
  treno: { nome: ['Hype train', 'Hype train', 'Hype train'], file: 'treno.js', acceso: (s) => !!(s.overlayTreno?.attivo || s.overlayTreno?.annuncia) },
  chat: { nome: ['Gestione dei comandi dalla chat', 'Managing commands from chat', 'Gestión de comandos desde el chat'], file: 'comandichat.js', acceso: (s) => !!(s.comandiChat?.attivo) },
  battute: { nome: ['Battute', 'Jokes', 'Chistes'], file: 'battute.js', acceso: (s) => s.battute !== false },
  vip: { nome: ['VIP', 'VIP', 'VIP'], file: 'vip.js', acceso: () => true },
  sondaggi: { nome: ['Sondaggi e predizioni', 'Polls and predictions', 'Encuestas y predicciones'], file: 'sondaggi.js', acceso: () => true },
  musica: { nome: ['Richieste musicali', 'Music requests', 'Peticiones musicales'], file: 'songrequest.js', acceso: () => true },
  sito: { nome: ['Giochi del sito', 'Site games', 'Juegos del sitio'], file: 'gamesbridge.js', acceso: (s) => !!(s.giochiSito?.attivo) },
  discord: { nome: ['Ruoli su Discord', 'Discord roles', 'Roles en Discord'], file: 'discord-collega.js', acceso: () => true },
  scudo: { nome: ['Scudo', 'Shield', 'Escudo'], file: 'antibot.js', acceso: (s) => !!s.antibot?.attivo },
  modalita: { nome: ['Modalità della chat a tempo', 'Timed chat modes', 'Modos del chat con tiempo'], file: 'modalita-chat.js', acceso: () => true },
  premi: { nome: ['Premi a tempo', 'Timed rewards', 'Recompensas con tiempo'], file: 'premi-tempo.js', acceso: () => true },
  muro: { nome: ['Muro delle emote', 'Emote wall', 'Muro de emotes'], file: 'muro.js', acceso: (s) => s.overlayMuro?.attivo === true },
  // La dichiarazione che in chat risponde anche un'intelligenza artificiale
  // (AI Act, art. 50) non dipende da nessun interruttore: la sua famiglia e'
  // sempre accesa, e il suo comando non si spegne, non si rinomina e non si
  // riserva. Chiunque in chat deve poterla chiedere con le parole di sempre.
  trasparenza: { nome: ['Trasparenza IA', 'AI transparency', 'Transparencia de IA'], file: 'comandibase.js', acceso: () => true },
  // Il negozio del canale (docs/NEGOZIO.md): chiuso finche' lo streamer non lo
  // apre, perche' un negozio vuoto che risponde in chat non serve a nessuno.
  negozio: { nome: ['Negozio', 'Shop', 'Tienda'], file: 'negozio.js', acceso: (s) => s.negozio?.attivo === true },
};

// AGGIUNGERE UN COMANDO E' UNA RIGA. Questa e' la forma completa: quel che non
// scrivi prende il valore fra parentesi, quindi il caso normale sta in quattro
// campi.
//
//   { id: 'x',                  il nome canonico: i gestori sono scritti su questo
//     modulo: 'giochi',         la famiglia (MODULI qui sopra)
//     nomi: ['x', 'ics'],       come si chiama in chat; il primo e' l'id
//     titolo: [it, en, es],     come lo chiama il pannello
//     cosa:   [it, en, es],     una riga di spiegazione, sempre tre lingue
//     chi: 'mod',               livello minimo (di serie: 'tutti')
//     costa: true,              lo dice il pannello con una pastiglia (false)
//     attesa: 5,                secondi di attesa a testa (nessuna), per i
//                               comandi che non sono un gioco
//     gioco: 'slot',            il gioco del catalogo (giochi-conf.js): le sue
//                               attese, a testa e per tutti, sono quelle vere
//     spegnibile: false,        non si puo' spegnere (si puo')
//     rinominabile: false,      non si puo' rinominare (si puo')
//     riservabile: false,       resta al livello di serie (si puo' alzare)
//     argomenti: { canzone: 'testo, max 100' } }
//                               i limiti di quello che segue la parola, per il
//                               bot che agisce (docs/AGENTE.md); {} se non ne
//                               legge (di serie un testo facoltativo)
//
// Poi servono due cose sole, e i cancelli te le ricordano:
//   · un gestore che conosca quell'id nel file della famiglia;
//   · la stessa riga nella copia finta della demo (app.js), che si rigenera.
//
// Ogni riga: come si chiama di serie, cosa fa, di chi e', e chi puo' usarlo.
// `chi` e' il minimo di serie; lo streamer puo' alzarlo, mai abbassarlo sotto
// quello che il gestore pretende comunque.
export const COMANDI = [
  { id: 'giochi', modulo: 'giochi', nomi: ['giochi'], titolo: ['Elenco dei giochi', 'Games list', 'Lista de juegos'],
    cosa: ['Risponde a chi lo chiede con i giochi accesi che può usare, divisi per come si gioca. Con !giochi e un nome spiega quel gioco.', 'Replies to whoever asks with the games that are on and that they can use, grouped by how they are played. With !giochi and a name it explains that game.', 'Responde a quien lo pide con los juegos activos que puede usar, agrupados por cómo se juegan. Con !giochi y un nombre explica ese juego.'], spegnibile: false },

  { id: 'dado', modulo: 'giochi', gioco: 'dado', nomi: ['dado', 'roll'], titolo: ['Dado', 'Dice', 'Dado'],
    cosa: ['Tira un dado. Con !dado 2d20 ne tira altri.', 'Rolls a die. With !dado 2d20 it rolls others.', 'Tira un dado. Con !dado 2d20 tira otros.'] },
  { id: 'moneta', modulo: 'giochi', gioco: 'moneta', nomi: ['moneta', 'coin'], titolo: ['Testa o croce', 'Heads or tails', 'Cara o cruz'],
    cosa: ['Lancia una moneta.', 'Flips a coin.', 'Lanza una moneda.'] },
  { id: '8ball', modulo: 'giochi', gioco: '8ball', nomi: ['8ball', 'palla8'], titolo: ['Palla magica', 'Magic 8-ball', 'Bola mágica'],
    cosa: ['Risponde a una domanda. Serve la domanda.', 'Answers a question. The question is required.', 'Responde a una pregunta. Hace falta la pregunta.'] },
  { id: 'monete', modulo: 'giochi', nomi: ['monete', 'punti', 'bilancio'], titolo: ['Il mio saldo', 'My balance', 'Mi saldo'],
    cosa: ['Dice quante monete ha chi lo scrive. Lo staff dà e toglie: !monete dai @nome 100, !monete togli @nome 100, !monete imposta @nome 500.', 'Says how many coins the writer has. Staff give and take: !monete dai @name 100, !monete togli @name 100, !monete imposta @name 500.', 'Dice cuántas monedas tiene quien lo escribe. El equipo da y quita: !monete dai @nombre 100, !monete togli @nombre 100, !monete imposta @nombre 500.'] },
  { id: 'doppio', modulo: 'giochi', nomi: ['doppio', 'doppie'], titolo: ['Ora doppia', 'Double time', 'Hora doble'], chi: 'mod',
    cosa: ['Per un po\' le monete che arrivano da sole valgono di più: !doppio 30 per mezz\'ora, !doppio 60 3 per un\'ora al triplo, !doppio stop per finire.', 'For a while the coins that come by themselves are worth more: !doppio 30 for half an hour, !doppio 60 3 for an hour at triple, !doppio stop to end it.', 'Durante un rato las monedas que llegan solas valen más: !doppio 30 media hora, !doppio 60 3 una hora al triple, !doppio stop para terminar.'] },
  { id: 'perdona', modulo: 'giochi', nomi: ['perdona', 'perdono', 'pardon'], titolo: ['Togli un castigo', 'Lift a penalty', 'Quita un castigo'], chi: 'mod',
    cosa: ['Toglie il castigo a chi ha insistito troppo in un gioco: !perdona @nome per tutti i giochi, !perdona @nome slot per uno solo. L\'attesa normale del gioco resta.', 'Lifts the penalty from someone who insisted too much on a game: !perdona @nome for every game, !perdona @nome slot for just one. The game\'s normal wait stays.', 'Quita el castigo a quien insistió demasiado en un juego: !perdona @nombre para todos los juegos, !perdona @nombre slot para uno solo. La espera normal del juego se queda.'],
    risposte: {
      fatto: { etichetta: ['Quando toglie il castigo', 'When it lifts the penalty', 'Cuando quita el castigo'], segnaposti: ['nome'], base: ['✅ Castigo tolto a {nome}: si torna a giocare come prima.', '✅ Penalty lifted for {nome}: back to playing as before.', '✅ Castigo quitado a {nome}: se vuelve a jugar como antes.'] },
      niente: { etichetta: ['Quando non c\'è niente da togliere', 'When there is nothing to lift', 'Cuando no hay nada que quitar'], segnaposti: ['nome'], base: ['{nome} non ha castighi da togliere.', '{nome} has no penalties to lift.', '{nome} no tiene castigos que quitar.'] },
      gioco: { etichetta: ['Quando il gioco non c\'è', 'When the game doesn\'t exist', 'Cuando el juego no existe'], segnaposti: ['gioco'], base: ['«{gioco}» non è un gioco di questo canale.', '“{gioco}” isn\'t a game on this channel.', '«{gioco}» no es un juego de este canal.'] },
      come: { etichetta: ['Quando manca il nome', 'When the name is missing', 'Cuando falta el nombre'], segnaposti: ['comando'], base: ['Si scrive così: {comando} @nome, o {comando} @nome e il gioco.', 'Type it like this: {comando} @name, or {comando} @name and the game.', 'Se escribe así: {comando} @nombre, o {comando} @nombre y el juego.'] },
    } },
  { id: 'classifica', modulo: 'giochi', nomi: ['classifica', 'top', 'classificamod', 'classificastaff', 'topmod'], titolo: ['Classifica', 'Leaderboard', 'Clasificación'],
    cosa: ['I primi del pubblico. Con «mod» la gara dello staff, con «tutti» le due insieme.', 'The top viewers. With «mod» the staff race, with «tutti» both together.', 'Los primeros del público. Con «mod» la carrera del staff, con «tutti» las dos juntas.'] },
  { id: 'slot', modulo: 'giochi', gioco: 'slot', nomi: ['slot'], titolo: ['Slot machine', 'Slot machine', 'Tragaperras'],
    cosa: ['Gioca alla slot: costa monete, il tris paga.', 'Play the slot: it costs coins, three of a kind pays.', 'Juega a la tragaperras: cuesta monedas, el trío paga.'], costa: true },
  { id: 'duello', modulo: 'giochi', gioco: 'duello', nomi: ['duello', 'duel'], titolo: ['Duello', 'Duel', 'Duelo'],
    cosa: ['Sfida un\'altra persona in chat. Con una posta (!duello @nome 50) l\'altro accetta o rifiuta, e chi vince prende la posta dell\'altro.', 'Challenge someone else in chat. With a stake (!duello @nome 50) the other accepts or refuses, and the winner takes the other\'s stake.', 'Reta a otra persona en el chat. Con apuesta (!duello @nome 50) el otro acepta o rechaza, y quien gana se lleva la apuesta del otro.'], costa: true },
  { id: 'trivia', modulo: 'giochi', gioco: 'manche', nomi: ['trivia', 'quiz'], titolo: ['Trivia', 'Trivia', 'Trivia'],
    cosa: ['Domanda a sorpresa: il primo che risponde vince.', 'Surprise question: the first to answer wins.', 'Pregunta sorpresa: el primero que responde gana.'] },
  { id: 'manche', modulo: 'giochi', gioco: 'manche', nomi: ['manche', 'gioca'], titolo: ['Manche al volo', 'Round on the fly', 'Ronda al vuelo'],
    cosa: ['Lancia subito una manche invece di aspettare quella automatica.', 'Starts a round right away instead of waiting for the automatic one.', 'Lanza una ronda enseguida en vez de esperar la automática.'] },
  { id: 'pesca', modulo: 'giochi', gioco: 'pesca', nomi: ['pesca', 'fish'], titolo: ['Pesca', 'Fishing', 'Pesca'],
    cosa: ['Getta la lenza: si pesca qualcosa, o niente.', 'Cast the line: you catch something, or nothing.', 'Echa el sedal: pescas algo, o nada.'] },
  { id: 'roulette', modulo: 'giochi', gioco: 'roulette', nomi: ['roulette', 'rul'], titolo: ['Roulette', 'Roulette', 'Ruleta'],
    cosa: ['Punta le monete su rosso o nero.', 'Bet your coins on red or black.', 'Apuesta las monedas al rojo o al negro.'], costa: true },
  { id: 'furto', modulo: 'giochi', gioco: 'furto', nomi: ['furto', 'rapina'], titolo: ['Furto', 'Heist', 'Robo'],
    cosa: ['Prova a rubare monete a un\'altra persona. Può andare male.', 'Try to steal coins from someone else. It can go wrong.', 'Intenta robar monedas a otra persona. Puede salir mal.'], costa: true },
  { id: 'blackjack', modulo: 'giochi', gioco: 'blackjack', nomi: ['blackjack', 'bj', '21'], titolo: ['Blackjack', 'Blackjack', 'Blackjack'],
    cosa: ['Una mano di blackjack contro il banco: !bj 50, poi !carta o !stai. Il banco sta su ogni 17, il blackjack servito paga 3 a 2.', 'A hand of blackjack against the dealer: !bj 50, then !carta or !stai. The dealer stands on every 17, a dealt blackjack pays 3 to 2.', 'Una mano de blackjack contra la banca: !bj 50, luego !carta o !stai. La banca se planta en cada 17, el blackjack servido paga 3 a 2.'], costa: true },
  { id: 'carta', modulo: 'giochi', nomi: ['carta'], titolo: ['Carta', 'Hit', 'Carta'],
    cosa: ['Un\'altra carta nella tua mano di blackjack.', 'Another card in your blackjack hand.', 'Otra carta en tu mano de blackjack.'] },
  { id: 'stai', modulo: 'giochi', nomi: ['stai', 'stand'], titolo: ['Stai', 'Stand', 'Plántate'],
    cosa: ['Ti fermi: gioca il banco, e si vede chi vince.', 'You stop: the dealer plays, and you see who wins.', 'Te plantas: juega la banca, y se ve quién gana.'] },
  { id: 'corsa', modulo: 'giochi', gioco: 'corsa', nomi: ['corsa', 'race'], titolo: ['Corsa', 'Race', 'Carrera'],
    cosa: ['Apre le puntate su una corsa: !corsa 2 50 punta 50 sul secondo corridore. Il favorito paga poco, l\'ultimo tanto.', 'Opens the bets on a race: !corsa 2 50 bets 50 on the second runner. The favorite pays little, the last one a lot.', 'Abre las apuestas de una carrera: !corsa 2 50 apuesta 50 al segundo corredor. El favorito paga poco, el último mucho.'], costa: true },
  { id: 'patata', modulo: 'giochi', gioco: 'patata', nomi: ['patata', 'potato'], titolo: ['Patata bollente', 'Hot potato', 'Patata caliente'],
    cosa: ['Lancia la patata bollente: chi ce l\'ha la passa con !passa, e scoppia in mano a qualcuno quando nessuno se l\'aspetta.', 'Throws the hot potato: whoever holds it passes it with !passa, and it blows up in someone\'s hands when nobody expects it.', 'Lanza la patata caliente: quien la tiene la pasa con !passa, y explota en las manos de alguien cuando nadie se lo espera.'] },
  { id: 'passa', modulo: 'giochi', nomi: ['passa', 'pass'], titolo: ['Passa', 'Pass', 'Pasa'],
    cosa: ['Passi la patata bollente: !passa @nome, o !passa e va a qualcuno a caso.', 'You pass the hot potato: !passa @name, or !passa and it goes to someone at random.', 'Pasas la patata caliente: !passa @nombre, o !passa y va a alguien al azar.'] },
  { id: 'catena', modulo: 'giochi', gioco: 'catena', nomi: ['catena', 'parole'], titolo: ['Catena di parole', 'Word chain', 'Cadena de palabras'],
    cosa: ['Apre la catena di parole: ogni parola comincia con le ultime due lettere della precedente. Si batte il record del canale.', 'Opens the word chain: each word starts with the last two letters of the previous one. You beat the channel record.', 'Abre la cadena de palabras: cada palabra empieza con las dos últimas letras de la anterior. Se bate el récord del canal.'] },
  { id: 'conta', modulo: 'giochi', gioco: 'conta', nomi: ['conta', 'count'], titolo: ['Conta insieme', 'Count together', 'Contad juntos'],
    cosa: ['Apre la conta: la chat scrive 1, 2, 3, un numero a testa e mai due di fila. Chi sbaglia fa ricominciare; si batte il record del canale.', 'Opens the count: chat writes 1, 2, 3, one number each and never twice in a row. A mistake starts it over; you beat the channel record.', 'Abre la cuenta: el chat escribe 1, 2, 3, un número cada uno y nunca dos seguidos. Quien falla hace empezar de nuevo; se bate el récord del canal.'] },
  { id: 'colpo', modulo: 'giochi', gioco: 'colpo', nomi: ['colpo', 'heist'], titolo: ['Colpo di gruppo', 'Group heist', 'Golpe en grupo'],
    cosa: ['Organizza un colpo o entra nella banda con la tua posta (!colpo 100). Più siete, più è facile scappare col bottino.', 'Plan a heist or join the crew with your stake (!colpo 100). The more you are, the easier it is to escape with the loot.', 'Organiza un golpe o entra en la banda con tu apuesta (!colpo 100). Cuantos más seáis, más fácil es escapar con el botín.'], costa: true },
  { id: 'boss', modulo: 'giochi', nomi: ['boss'], titolo: ['Chiama il boss', 'Call the boss', 'Llama al jefe'], chi: 'mod',
    cosa: ['Fa arrivare subito un boss che la chat deve battere insieme.', 'Brings in a boss right away that chat has to beat together.', 'Hace llegar enseguida un jefe que el chat tiene que vencer junto.'] },
  { id: 'colpisci', modulo: 'giochi', gioco: 'boss', nomi: ['colpisci', 'attacca', 'hit'], titolo: ['Colpisci il boss', 'Hit the boss', 'Golpea al jefe'],
    cosa: ['Colpisce il boss di turno. Se cade, il bottino va a chi l\'ha colpito, in proporzione ai danni.', 'Hits the current boss. If it falls, the loot goes to whoever hit it, in proportion to the damage.', 'Golpea al jefe de turno. Si cae, el botín va a quien lo golpeó, en proporción al daño.'] },
  { id: 'arena', modulo: 'giochi', gioco: 'arena', nomi: ['arena'], titolo: ['Apri l\'arena', 'Open the arena', 'Abre la arena'], chi: 'mod',
    cosa: ['Apre le iscrizioni all\'arena delle emote: chi entra combatte con la sua emote, e vince l\'ultimo rimasto. Con !arena ferma si annulla, e l\'ingresso torna a chi l\'aveva pagato.', 'Opens entries to the emote arena: whoever joins fights with their emote, and the last one standing wins. With !arena ferma it is cancelled, and the entry fee goes back to whoever paid it.', 'Abre las inscripciones a la arena de emotes: quien entra lucha con su emote, y gana el último que queda. Con !arena ferma se anula, y la entrada vuelve a quien la pagó.'] },
  { id: 'combatti', modulo: 'giochi', nomi: ['combatti', 'fight'], titolo: ['Entra nell\'arena', 'Join the arena', 'Entra en la arena'],
    cosa: ['Fa entrare nell\'arena chi lo scrive, quando si entra col comando. Se si entra scrivendo in chat, basta un messaggio qualunque.', 'Lets whoever writes it into the arena, when joining is by command. If joining is by writing in chat, any message will do.', 'Hace entrar en la arena a quien lo escribe, cuando se entra con el comando. Si se entra escribiendo en el chat, basta cualquier mensaje.'] },
  { id: 'emote', modulo: 'giochi', nomi: ['emote'], titolo: ['La tua emote nell\'arena', 'Your arena emote', 'Tu emote en la arena'], attesa: 5,
    cosa: ['Chi lo scrive con un\'emote (!emote Kappa) sceglie con cosa combattere nell\'arena, da adesso in poi. Senza emote dice quella scelta.', 'Whoever writes it with an emote (!emote Kappa) picks what to fight with in the arena, from now on. Without an emote it says the chosen one.', 'Quien lo escribe con un emote (!emote Kappa) elige con qué luchar en la arena, de ahora en adelante. Sin emote dice la elegida.'] },
  { id: 'abbraccio', modulo: 'giochi', gioco: 'abbraccio', nomi: ['abbraccio', 'abbraccia', 'hug'], titolo: ['Abbraccio', 'Hug', 'Abrazo'],
    cosa: ['Abbraccia qualcuno in chat (!abbraccio @nome), o tutta la chat se non dici chi.', 'Hug someone in chat (!abbraccio @nome), or the whole chat if you name nobody.', 'Abraza a alguien en el chat (!abbraccio @nome), o a todo el chat si no dices a quién.'] },
  { id: 'bacio', modulo: 'giochi', gioco: 'bacio', nomi: ['bacio', 'bacino', 'kiss'], titolo: ['Bacino', 'Kiss', 'Besito'],
    cosa: ['Manda un bacino a qualcuno in chat, o a tutta la chat.', 'Send a kiss to someone in chat, or to the whole chat.', 'Manda un besito a alguien en el chat, o a todo el chat.'] },
  { id: 'cinque', modulo: 'giochi', gioco: 'cinque', nomi: ['cinque', 'highfive', 'hi5'], titolo: ['Batti il cinque', 'High five', 'Choca esos cinco'],
    cosa: ['Alza la mano per qualcuno (!cinque @nome) o per chiunque: chi risponde con !cinque la batte, e ogni tanto viene un cinque perfetto.', 'Raise your hand for someone (!cinque @nome) or anyone: whoever answers !cinque hits it, and now and then it comes out a perfect high five.', 'Levanta la mano para alguien (!cinque @nome) o para cualquiera: quien responde !cinque la choca, y de vez en cuando sale un cinco perfecto.'] },
  { id: 'nococcole', modulo: 'giochi', nomi: ['nococcole'], titolo: ['Niente coccole', 'No cuddles', 'Sin mimos'], spegnibile: false,
    cosa: ['Chi lo scrive non riceve più abbracci, bacini e cinque. Riscriverlo li riaccende.', 'Whoever writes it no longer gets hugs, kisses and high fives. Writing it again turns them back on.', 'Quien lo escribe ya no recibe abrazos, besitos ni cincos. Escribirlo de nuevo los reactiva.'] },
  { id: 'accetta', modulo: 'giochi', nomi: ['accetta'], titolo: ['Accetta una sfida', 'Accept a challenge', 'Acepta un reto'],
    cosa: ['Chi è stato sfidato a duello con una posta accetta: il duello si gioca subito.', 'Whoever was challenged to a staked duel accepts: the duel is played at once.', 'Quien fue retado a un duelo con apuesta acepta: el duelo se juega enseguida.'], costa: true },
  { id: 'rifiuta', modulo: 'giochi', nomi: ['rifiuta'], titolo: ['Rifiuta una sfida', 'Refuse a challenge', 'Rechaza un reto'],
    cosa: ['Chi è stato sfidato a duello con una posta dice di no, e nessuno perde niente.', 'Whoever was challenged to a staked duel says no, and nobody loses anything.', 'Quien fue retado a un duelo con apuesta dice que no, y nadie pierde nada.'] },
  { id: 'morra', modulo: 'giochi', gioco: 'morra', nomi: ['morra', 'rps'], titolo: ['Morra cinese', 'Rock paper scissors', 'Piedra, papel o tijera'],
    cosa: ['Sasso, carta o forbice contro il bot. Con una puntata ci si giocano monete: !morra carta 20.', 'Rock, paper or scissors against the bot. With a bet you play for coins: !morra carta 20.', 'Piedra, papel o tijera contra el bot. Con una apuesta se juegan monedas: !morra carta 20.'] },
  { id: 'sblocca', modulo: 'giochi', gioco: 'sblocca', nomi: ['sblocca'], titolo: ['Sblocca la chat', 'Unlock the chat', 'Desbloquea el chat'],
    cosa: ['Chi lo scrive spende monete per mettere la chat in solo emote (o quello che scegli tu) per qualche minuto. !sblocca 5 per cinque minuti.', 'The writer spends coins to put the chat in emote-only (or what you choose) for a few minutes. !sblocca 5 for five minutes.', 'Quien lo escribe gasta monedas para poner el chat en solo emotes (o lo que elijas) unos minutos. !sblocca 5 para cinco minutos.'], costa: true },
  { id: 'regala', modulo: 'giochi', nomi: ['regala', 'dona'], titolo: ['Regala monete', 'Gift coins', 'Regala monedas'],
    cosa: ['Passa monete tue a qualcun altro.', 'Pass your coins to someone else.', 'Pasa monedas tuyas a otra persona.'], costa: true },

  { id: 'mima', modulo: 'webcam', nomi: ['mima', 'mimo'], titolo: ['Mima', 'Charades', 'Mímica'], chi: 'mod',
    cosa: ['Avvia il gioco della mimica nell\'overlay della webcam.', 'Starts the charades game in the webcam overlay.', 'Inicia el juego de mímica en el overlay de la webcam.'] },
  { id: 'nonridere', modulo: 'webcam', nomi: ['nonridere', 'nonrido'], titolo: ['Non ridere', 'Don\'t laugh', 'No te rías'], chi: 'mod',
    cosa: ['Avvia la sfida «non ridere» nell\'overlay della webcam.', 'Starts the «don\'t laugh» challenge in the webcam overlay.', 'Inicia el reto «no te rías» en el overlay de la webcam.'] },
  { id: 'reaction', modulo: 'webcam', nomi: ['reaction', 'reactionrush', 'rush'], titolo: ['Reaction rush', 'Reaction rush', 'Reaction rush'], chi: 'mod',
    cosa: ['Avvia la prova di reazione nell\'overlay della webcam.', 'Starts the reaction test in the webcam overlay.', 'Inicia la prueba de reacción en el overlay de la webcam.'] },
  { id: 'battaglia', modulo: 'webcam', nomi: ['battaglia', 'battle'], titolo: ['Battaglia con la chat', 'Battle with chat', 'Batalla con el chat'], chi: 'mod',
    cosa: ['Avvia la battaglia: la chat sfida con i gesti.', 'Starts the battle: chat challenges you with gestures.', 'Inicia la batalla: el chat te reta con gestos.'] },
  { id: 'sfida', modulo: 'webcam', nomi: ['sfida'], titolo: ['Sfida un gesto', 'Challenge a gesture', 'Reta con un gesto'],
    cosa: ['Durante la battaglia, manda un gesto da imitare.', 'During the battle, sends a gesture to imitate.', 'Durante la batalla, manda un gesto para imitar.'] },
  { id: 'puzzle', modulo: 'puzzle', nomi: ['puzzle'], titolo: ['Puzzle con le mani', 'Hand puzzle', 'Puzle con las manos'], chi: 'mod',
    cosa: ['Avvia il puzzle nell\'overlay della webcam.', 'Starts the puzzle in the webcam overlay.', 'Inicia el puzle en el overlay de la webcam.'] },
  { id: 'puzzlestop', modulo: 'puzzle', nomi: ['puzzlestop'], titolo: ['Ferma il puzzle', 'Stop the puzzle', 'Para el puzle'], chi: 'mod',
    cosa: ['Ferma il puzzle in corso.', 'Stops the puzzle in progress.', 'Para el puzle en curso.'] },

  { id: 'giveaway', modulo: 'sorteggi', nomi: ['giveaway', 'sorteggio', 'gw'], titolo: ['Apri un sorteggio', 'Open a giveaway', 'Abre un sorteo'], chi: 'mod',
    cosa: ['Apre il sorteggio e annuncia il premio.', 'Opens the giveaway and announces the prize.', 'Abre el sorteo y anuncia el premio.'] },
  { id: 'join', modulo: 'sorteggi', nomi: ['join', 'partecipa', 'entra'], titolo: ['Entra nel sorteggio', 'Enter the giveaway', 'Entra en el sorteo'], rinominabile: false,
    cosa: ['Entra nel sorteggio aperto. La parola d\'ingresso si sceglie all\'apertura.', 'Enters the open giveaway. The entry word is chosen when it opens.', 'Entra en el sorteo abierto. La palabra de entrada se elige al abrirlo.'] },
  { id: 'biglietti', modulo: 'sorteggi', nomi: ['biglietti', 'ticket', 'tickets'], titolo: ['Regala biglietti', 'Gift tickets', 'Regala boletos'], chi: 'mod',
    cosa: ['Dà biglietti in più a una persona.', 'Gives extra tickets to someone.', 'Da boletos extra a una persona.'] },
  { id: 'estrai', modulo: 'sorteggi', nomi: ['estrai', 'draw', 'vincitore'], titolo: ['Estrai', 'Draw', 'Sortea'], chi: 'mod',
    cosa: ['Estrae un vincitore. Con un numero ne estrae più d\'uno.', 'Draws a winner. With a number it draws more than one.', 'Saca un ganador. Con un número saca más de uno.'] },

  { id: 'gioco', modulo: 'partite', nomi: ['gioco', 'iscrivimi'], titolo: ['Entra in fila per giocare', 'Join the queue to play', 'Entra en la fila para jugar'],
    cosa: ['Mette in fila per la partita con la chat. Se lo streamer lo chiede, si scrive anche il nome nel gioco.', 'Puts you in the queue for the game with chat. If the streamer asks, you also type your in-game name.', 'Te pone en la fila para la partida con el chat. Si el streamer lo pide, escribes también tu nombre en el juego.'] },
  { id: 'esco', modulo: 'partite', nomi: ['esco', 'esci'], titolo: ['Esci dalla fila', 'Leave the queue', 'Sal de la fila'],
    cosa: ['Esce dalla fila. Chi aveva pagato e non ha giocato si riprende le monete.', 'Leaves the queue. Whoever paid and did not play gets the coins back.', 'Sale de la fila. Quien pagó y no jugó recupera las monedas.'] },
  { id: 'lista', modulo: 'partite', nomi: ['lista', 'fila'], titolo: ['La fila', 'The queue', 'La fila'],
    cosa: ['Dice a che posto sei e chi sta giocando adesso.', 'Tells you your place and who is playing right now.', 'Te dice en qué puesto estás y quién está jugando ahora.'] },
  { id: 'partita', modulo: 'partite', nomi: ['partita'], titolo: ['Apri e chiudi la partita', 'Open and close the game', 'Abre y cierra la partida'], chi: 'mod',
    cosa: ['Apre la partita con la chat (col nome del gioco). Con chiudi o apri la fila, annulla torna indietro di un passo, fine chiude le partite. La comanda lo streamer, e i moderatori se lui lo permette.', 'Opens the game with chat (with the game name). With chiudi or apri the queue, annulla goes back one step, fine ends the games. The streamer runs it, and moderators if allowed.', 'Abre la partida con el chat (con el nombre del juego). Con chiudi o apri la fila, annulla vuelve un paso atrás, fine cierra las partidas. La lleva el streamer, y los moderadores si lo permite.'] },
  { id: 'scegli', modulo: 'partite', nomi: ['scegli'], titolo: ['Scegli chi gioca', 'Pick who plays', 'Elige quién juega'], chi: 'mod',
    cosa: ['Sceglie chi gioca la prossima manche: i primi N della fila, N a caso (!scegli caso 4) o per nome (!scegli @a @b).', 'Picks who plays the next round: the first N in the queue, N at random (!scegli caso 4) or by name (!scegli @a @b).', 'Elige quién juega la próxima ronda: los primeros N de la fila, N al azar (!scegli caso 4) o por nombre (!scegli @a @b).'] },
  { id: 'vince', modulo: 'partite', nomi: ['vince', 'esito'], titolo: ['Com\'è andata la manche', 'How the round went', 'Cómo fue la ronda'], chi: 'mod',
    cosa: ['Dice com\'è andata: !vince @primo @secondo @terzo. Le monete arrivano da sole. Con nessuno, solo la partecipazione.', 'Says how it went: !vince @first @second @third. Coins arrive by themselves. With nessuno, only the participation.', 'Dice cómo fue: !vince @primero @segundo @tercero. Las monedas llegan solas. Con nessuno, solo la participación.'] },

  { id: 'ore', modulo: 'ore', nomi: ['ore', 'oreguardate', 'tempo', 'watchtime'], titolo: ['Ore guardate', 'Watch time', 'Horas vistas'],
    cosa: ['Dice da quanto tempo guarda chi lo scrive.', 'Says how long the writer has been watching.', 'Dice cuánto lleva viendo quien lo escribe.'] },
  { id: 'classificaore', modulo: 'ore', nomi: ['classificaore', 'classificatempo', 'oretop', 'topore'], titolo: ['Classifica delle ore', 'Watch time leaderboard', 'Clasificación de horas'],
    cosa: ['Chi ha guardato di più.', 'Who has watched the most.', 'Quién ha visto más.'] },
  { id: 'serie', modulo: 'presenze', nomi: ['serie', 'presenze', 'streak'], titolo: ['La tua serie', 'Your streak', 'Tu racha'],
    cosa: ['Dice a quante dirette di fila è stato presente chi lo scrive, o il nome dopo il comando, e a quante in tutto.', 'Says how many streams in a row the writer, or the name after the command, has attended, and how many overall.', 'Dice a cuántos directos seguidos ha estado quien lo escribe, o el nombre tras el comando, y a cuántos en total.'] },
  { id: 'classificaserie', modulo: 'presenze', nomi: ['classificaserie', 'serietop', 'topserie', 'presenzetop'], titolo: ['Classifica delle serie', 'Streak leaderboard', 'Clasificación de rachas'],
    cosa: ['Chi è venuto a più dirette di fila.', 'Who has attended the most streams in a row.', 'Quién ha estado en más directos seguidos.'] },

  { id: 'subathon', modulo: 'subathon', nomi: ['subathon', 'quantomanca'], titolo: ['Quanto manca', 'How long left', 'Cuánto queda'],
    cosa: ['Dice quanto manca alla fine del subathon.', 'Says how long is left before the subathon ends.', 'Dice cuánto queda para el final del subathon.'], attesa: 5 },

  { id: 'treno', modulo: 'treno', nomi: ['treno', 'hypetrain', 'hype'], titolo: ['A che punto \u00e8 il treno', 'Where the train is', 'Por d\u00f3nde va el tren'],
    cosa: ['Dice a che livello \u00e8 l\u2019hype train in corso, quanto manca al prossimo e quanti secondi restano.', 'Says what level the running hype train is at, how far to the next one and how many seconds are left.', 'Dice en qu\u00e9 nivel est\u00e1 el hype train en curso, cu\u00e1nto falta para el siguiente y cu\u00e1ntos segundos quedan.'], attesa: 5 },
  { id: 'esplodi', modulo: 'muro', nomi: ['esplodi', 'boom'], titolo: ['Esplosione di emote', 'Emote explosion', 'Explosi\u00f3n de emotes'],
    cosa: ['Fa esplodere sul muro delle emote quelle scritte nel messaggio (!esplodi Kappa PogChamp), in una figura. Fra due esplosioni c\u2019\u00e8 un\u2019attesa per tutti, che si sceglie nel muro.', 'Blows up the emotes written in the message on the emote wall (!esplodi Kappa PogChamp), in a shape. Between two explosions everyone waits, for a time set in the wall.', 'Hace explotar en el muro de emotes las escritas en el mensaje (!esplodi Kappa PogChamp), en una figura. Entre dos explosiones todos esperan, un tiempo que se elige en el muro.'] },

  { id: 'discord', modulo: 'discord', nomi: ['discord'], titolo: ['Collega Discord', 'Link Discord', 'Vincula Discord'],
    cosa: ['Chi lo scrive collega il suo account Discord per prendersi i ruoli che gli spettano (!discord via per staccarsi). Risponde solo se i ruoli su Discord sono accesi.', 'The writer links their Discord account to get the roles they are due (!discord via to unlink). It only answers if Discord roles are on.', 'Quien lo escribe vincula su cuenta de Discord para llevarse los roles que le tocan (!discord via para desvincularse). Solo responde si los roles de Discord están encendidos.'], attesa: 5 },

  { id: 'compleanno', modulo: 'compleanni', nomi: ['compleanno', 'compleanni', 'birthday'], titolo: ['Il mio compleanno', 'My birthday', 'Mi cumpleaños'],
    cosa: ['Chi lo scrive si segna il compleanno (!compleanno 25/12), lo rilegge o lo toglie con «via».', 'The writer sets their birthday (!compleanno 25/12), reads it back or removes it with «via».', 'Quien lo escribe apunta su cumpleaños (!compleanno 25/12), lo consulta o lo quita con «via».'] },

  { id: 'battuta', modulo: 'battute', nomi: ['battuta', 'battute', 'joke'], titolo: ['Battuta', 'Joke', 'Chiste'],
    cosa: ['Dice una battuta del serbatoio del canale. Mod e streamer le aggiungono con !battuta aggiungi.',
      'Tells a joke from the channel\'s bank. Mods and streamer add them with !battuta aggiungi.',
      'Cuenta un chiste del depósito del canal. Mods y streamer los añaden con !battuta aggiungi.'], attesa: 5 },
  { id: 'so', modulo: 'base', nomi: ['so', 'shoutout'], argomenti: { canale: 'utente' }, titolo: ['Shoutout', 'Shoutout', 'Shoutout'], chi: 'mod',
    cosa: ['Fa lo shoutout a un altro canale.', 'Gives a shoutout to another channel.', 'Hace un shoutout a otro canal.'] },
  { id: 'followage', modulo: 'base', nomi: ['followage', 'daquanto'], titolo: ['Da quanto segui', 'How long you\'ve followed', 'Desde cuándo sigues'],
    cosa: ['Dice da quanto tempo una persona segue il canale. Con un nome dopo il comando, lo dice di quella persona.', 'Says how long someone has followed the channel. With a name after the command, it says it about that person.', 'Dice desde cuándo una persona sigue el canal. Con un nombre después del comando, lo dice de esa persona.'],
    risposte: {
      si: { etichetta: ['Quando segue', 'When they follow', 'Cuando sigue'], segnaposti: ['nome', 'durata', 'data'], base: ['💜 @{nome} segue il canale da {durata}.', '💜 @{nome} has been following the channel for {durata}.', '💜 @{nome} sigue el canal desde hace {durata}.'] },
      no: { etichetta: ['Quando non segue', 'When they don\'t follow', 'Cuando no sigue'], segnaposti: ['nome'], base: ['@{nome} non segue ancora il canale.', '@{nome} isn\'t following the channel yet.', '@{nome} todavía no sigue el canal.'] },
    } },
  { id: 'channelage', modulo: 'base', nomi: ['channelage', 'accountage', 'etacanale'], titolo: ['Da quanto esiste il canale', 'How old the channel is', 'Desde cuándo existe el canal'],
    cosa: ['Dice quando è nato il canale e quanto tempo fa. Con un nome dopo il comando, lo dice del canale di quella persona.', 'Says when the channel was created and how long ago. With a name after the command, it says it about that person\'s channel.', 'Dice cuándo se creó el canal y hace cuánto. Con un nombre después del comando, lo dice del canal de esa persona.'],
    risposte: {
      si: { etichetta: ['La risposta', 'The reply', 'La respuesta'], segnaposti: ['nome', 'durata', 'data'], base: ['📅 Il canale di {nome} è nato il {data}, {durata} fa.', '📅 {nome}\'s channel was created on {data}, {durata} ago.', '📅 El canal de {nome} se creó el {data}, hace {durata}.'] },
    } },
  { id: 'prossima', modulo: 'base', nomi: ['prossima', 'next', 'schedule', 'proxima'], titolo: ['La prossima diretta', 'The next stream', 'El próximo directo'],
    cosa: ['Dice quando è la prossima diretta, dalla settimana o dal Programma di Twitch, come hai scelto nelle preferenze.', 'Says when the next stream is, from your week or from the Twitch Schedule, as you chose in your preferences.', 'Dice cuándo es el próximo directo, desde tu semana o desde el Programa de Twitch, como elegiste en tus preferencias.'] },
  { id: 'uptime', modulo: 'base', nomi: ['uptime'], argomenti: {}, titolo: ['Da quanto sei in diretta', 'How long you\'ve been live', 'Cuánto llevas en directo'],
    cosa: ['Dice da quanto è cominciata la diretta.', 'Says how long ago the stream started.', 'Dice cuándo empezó el directo.'] },
  { id: 'bit', modulo: 'base', nomi: ['bit', 'bits', 'classificabit'], titolo: ['La classifica dei Bit', 'The Bits leaderboard', 'La clasificación de Bits'],
    cosa: ['Mostra chi ha messo più Bit e a che posto sei tu. Puoi chiedere oggi, settimana, mese, anno o sempre.', 'Shows who cheered the most Bits and where you stand. You can ask for today, week, month, year or all time.', 'Muestra quién ha puesto más Bits y en qué puesto estás. Puedes pedir hoy, semana, mes, año o siempre.'] },
  { id: 'bot', modulo: 'trasparenza', nomi: ['bot', 'socialbot', 'ia', 'ai'], titolo: ['Chi risponde in chat', 'Who answers in chat', 'Quién responde en el chat'],
    spegnibile: false, rinominabile: false, riservabile: false,
    cosa: ['Dice a chi lo scrive che qui risponde un assistente automatico, e che alcune risposte in chat sono scritte da un\'intelligenza artificiale. Risponde sempre, a chiunque.', 'Tells whoever writes it that an automated assistant answers here, and that some chat replies are written by an artificial intelligence. It always answers, to anyone.', 'Dice a quien lo escribe que aquí responde un asistente automático, y que algunas respuestas en el chat las escribe una inteligencia artificial. Responde siempre, a cualquiera.'] },

  // L'elenco (!comando lista) e' di tutti; aggiungere, cambiare e togliere
  // restano ai mod, e lo decide il gestore stesso (comandichat.js), non questa
  // riga: alzare il livello qui chiude anche l'elenco, abbassarlo non apre le
  // modifiche a nessuno.
  { id: 'comando', modulo: 'chat', nomi: ['comando', 'cmd', 'comandi', 'command', 'commands'], titolo: ['Gestisci i comandi', 'Manage commands', 'Gestiona los comandos'],
    cosa: ['Chiunque ne legge l\'elenco con !comando lista. Aggiungere, cambiare e togliere comandi senza aprire il pannello resta ai moderatori.', 'Anyone can read the list with !comando lista. Adding, changing and removing commands without opening the panel stays with the moderators.', 'Cualquiera lee la lista con !comando lista. Añadir, cambiar y quitar comandos sin abrir el panel sigue siendo cosa de los moderadores.'] },
  { id: 'addcom', modulo: 'chat', nomi: ['addcom'], titolo: ['Aggiungi un comando', 'Add a command', 'Añade un comando'], chi: 'mod',
    cosa: ['Scorciatoia per aggiungere un comando.', 'Shortcut to add a command.', 'Atajo para añadir un comando.'] },
  { id: 'delcom', modulo: 'chat', nomi: ['delcom'], titolo: ['Togli un comando', 'Remove a command', 'Quita un comando'], chi: 'mod',
    cosa: ['Scorciatoia per togliere un comando.', 'Shortcut to remove a command.', 'Atajo para quitar un comando.'] },
  { id: 'editcom', modulo: 'chat', nomi: ['editcom'], titolo: ['Cambia un comando', 'Edit a command', 'Cambia un comando'], chi: 'mod',
    cosa: ['Scorciatoia per cambiare la risposta di un comando.', 'Shortcut to change a command\'s reply.', 'Atajo para cambiar la respuesta de un comando.'] },

  { id: 'vip', modulo: 'vip', nomi: ['vip'], titolo: ['Dà il VIP', 'Give VIP', 'Da el VIP'], chi: 'mod',
    cosa: ['Dà il VIP a una persona, per una settimana o per un mese.', 'Gives VIP to someone, for a week or a month.', 'Da el VIP a una persona, por una semana o un mes.'] },
  { id: 'unvip', modulo: 'vip', nomi: ['unvip'], titolo: ['Togli il VIP', 'Remove VIP', 'Quita el VIP'], chi: 'mod',
    cosa: ['Toglie il VIP a una persona.', 'Removes VIP from someone.', 'Quita el VIP a una persona.'] },
  { id: 'viplista', modulo: 'vip', nomi: ['viplista', 'viplist'], titolo: ['Chi ha il VIP', 'Who has VIP', 'Quién tiene VIP'], chi: 'mod',
    cosa: ['Elenca chi ha il VIP e fino a quando.', 'Lists who has VIP and until when.', 'Lista quién tiene VIP y hasta cuándo.'] },

  { id: 'sondaggio', modulo: 'sondaggi', nomi: ['sondaggio', 'poll'], titolo: ['Sondaggio', 'Poll', 'Encuesta'], chi: 'mod',
    cosa: ['Apre un sondaggio di Twitch. Con «chiudi» lo chiude.', 'Opens a Twitch poll. With «chiudi» it closes it.', 'Abre una encuesta de Twitch. Con «chiudi» la cierra.'] },
  { id: 'predizione', modulo: 'sondaggi', nomi: ['predizione', 'prediction', 'pronostico'], titolo: ['Predizione', 'Prediction', 'Predicción'], chi: 'mod',
    cosa: ['Apre una predizione. Con «vince» la risolve, con «annulla» rimborsa.', 'Opens a prediction. With «vince» it resolves, with «annulla» it refunds.', 'Abre una predicción. Con «vince» la resuelve, con «annulla» reembolsa.'] },

  { id: 'sr', modulo: 'musica', nomi: ['sr', 'songrequest', 'richiedi', 'canzone'], argomenti: { canzone: 'testo, max 100' }, titolo: ['Richiedi una canzone', 'Request a song', 'Pide una canción'],
    cosa: ['Mette un brano nella coda di Spotify.', 'Puts a track in the Spotify queue.', 'Pone un tema en la cola de Spotify.'] },
  { id: 'song', modulo: 'musica', nomi: ['song', 'brano', 'np', 'nowplaying'], argomenti: {}, titolo: ['Cosa sta suonando', 'What\'s playing', 'Qué está sonando'],
    cosa: ['Dice il brano in riproduzione.', 'Says the track that is playing.', 'Dice el tema que está sonando.'] },
  { id: 'coda', modulo: 'musica', nomi: ['coda', 'queue', 'codamusica'], argomenti: {}, titolo: ['La coda delle canzoni', 'The song queue', 'La cola de canciones'],
    cosa: ['Dice i prossimi brani di Spotify e chi li ha chiesti.', 'Says the next Spotify tracks and who asked for them.', 'Dice los próximos temas de Spotify y quién los pidió.'] },
  { id: 'annulla', modulo: 'musica', nomi: ['annulla', 'annullasr', 'tolgo'], argomenti: {}, titolo: ['Togli la tua canzone', 'Remove your song', 'Quita tu canción'],
    cosa: ['Toglie l’ultima canzone che hai chiesto, se è ancora in coda, e rende le monete.', 'Removes the last song you asked for, if it is still queued, and refunds the coins.', 'Quita la última canción que pediste, si sigue en cola, y devuelve las monedas.'] },

  // LE MODALITA' DELLA CHAT A TEMPO: quello che Twitch accende e basta, qui si
  // accende per un tempo. Senza durata due minuti, con «5m» cinque.
  // I PREMI A PUNTI CANALE CHE DURANO (premi-tempo.js): cosa corre e quanto
  // manca, per tutti; un mod lo ferma prima.
  { id: 'tempi', modulo: 'premi', nomi: ['tempi', 'timers', 'tiempos'], titolo: ['Premi a tempo in corso', 'Running timed rewards', 'Recompensas con tiempo en curso'],
    cosa: ['Dice quali premi a punti canale a tempo stanno correndo e quanto manca, comprese le modalità della chat accese a tempo. Un mod scrive !tempi stop per fermarli tutti, o !tempi stop e il nome per uno solo.', 'Says which timed channel-point rewards are running and how long is left, including chat modes turned on for a time. A mod types !tempi stop to end them all, or !tempi stop and a name for just one.', 'Dice qué recompensas de puntos de canal con tiempo están corriendo y cuánto falta, incluidos los modos del chat activados con tiempo. Un mod escribe !tempi stop para pararlas todas, o !tempi stop y el nombre para una sola.'] },
  { id: 'soloemote', modulo: 'modalita', nomi: ['soloemote'], titolo: ['Solo emote a tempo', 'Timed emote-only', 'Solo emotes con tiempo'], chi: 'mod',
    cosa: ['Mette la chat in solo emote per due minuti, o per il tempo che scrivi (!soloemote 5m). Poi torna com\'era da sola.', 'Puts the chat in emote-only for two minutes, or for the time you write (!soloemote 5m). Then it goes back by itself.', 'Pone el chat en solo emotes dos minutos, o el tiempo que escribas (!soloemote 5m). Luego vuelve solo a como estaba.'] },
  { id: 'messaggiunici', modulo: 'modalita', nomi: ['messaggiunici'], titolo: ['Messaggi unici a tempo', 'Timed unique chat', 'Mensajes únicos con tiempo'], chi: 'mod',
    cosa: ['Per un tempo nessuno può ripetere un messaggio già scritto. Due minuti se non dici quanto.', 'For a while nobody can repeat a message already written. Two minutes unless you say how long.', 'Durante un tiempo nadie puede repetir un mensaje ya escrito. Dos minutos si no dices cuánto.'] },
  { id: 'soloabbonati', modulo: 'modalita', nomi: ['soloabbonati'], titolo: ['Solo abbonati a tempo', 'Timed subscribers-only', 'Solo suscriptores con tiempo'], chi: 'mod',
    cosa: ['Per un tempo scrivono solo gli abbonati. Due minuti se non dici quanto.', 'For a while only subscribers can write. Two minutes unless you say how long.', 'Durante un tiempo solo escriben los suscriptores. Dos minutos si no dices cuánto.'] },

  // L'USCITA DAL TRATTENIMENTO. Lo scudo trattiene i messaggi degli account
  // appena nati, e l'avviso in chat dice ai mod come farli scrivere: questo e'
  // quel come. Non si spegne, perche' l'avviso lo promette; si rinomina, e
  // l'avviso dice il nome che ha nel canale.
  { id: 'permetti', modulo: 'scudo', nomi: ['permetti'], titolo: ['Fai scrivere un account nuovo', 'Let a new account chat', 'Deja escribir a una cuenta nueva'], chi: 'mod', spegnibile: false,
    cosa: ['Lo scudo trattiene i messaggi degli account appena creati. Con !permetti nome un mod lo fa scrivere, da lì in poi: finisce fra gli esenti.', 'The shield holds messages from brand new accounts. With !permetti name a mod lets them chat from then on: they join the exempt list.', 'El escudo retiene los mensajes de las cuentas recién creadas. Con !permetti nombre un mod la deja escribir desde ese momento: pasa a la lista de exentos.'] },

  { id: 'negozio', modulo: 'negozio', nomi: ['negozio', 'shop'], titolo: ['Il negozio', 'The shop', 'La tienda'],
    cosa: ['Dice i tre articoli più comprati, con la parola per comprarli, e il link alla pagina del negozio. Con !negozio e una parola racconta quell\'articolo: prezzo, requisiti e scorte.', 'Lists the three most bought items, with the word to buy them, and the link to the shop page. With !negozio and a word it describes that item: price, requirements and stock.', 'Dice los tres artículos más comprados, con la palabra para comprarlos, y el enlace a la página de la tienda. Con !negozio y una palabra describe ese artículo: precio, requisitos y existencias.'] },
  { id: 'compra', modulo: 'negozio', nomi: ['compra', 'buy'], titolo: ['Compra', 'Buy', 'Compra'], costa: true,
    cosa: ['Compra un articolo del negozio con le monete: !compra e la parola dell\'articolo, e dopo la canzone o il testo se l\'articolo li chiede. Se l\'articolo fa domande, dà il link del modulo, e !compra col codice del modulo conferma.', 'Buys a shop item with coins: !compra and the item word, then the song or the text if the item asks for them. If the item asks questions, it gives the form link, and !compra with the form code confirms.', 'Compra un artículo de la tienda con las monedas: !compra y la palabra del artículo, y después la canción o el texto si el artículo los pide. Si el artículo hace preguntas, da el enlace del formulario, y !compra con el código del formulario confirma.'] },
  { id: 'borsa', modulo: 'negozio', nomi: ['borsa', 'bag'], titolo: ['La mia borsa', 'My bag', 'Mi bolsa'],
    cosa: ['Dice a chi lo scrive cosa ha nella borsa: gli oggetti comprati nel negozio.', 'Tells whoever writes it what is in their bag: the objects bought in the shop.', 'Dice a quien lo escribe qué tiene en la bolsa: los objetos comprados en la tienda.'] },

  { id: 'ag', modulo: 'sito', nomi: ['ag', 'agentify'], titolo: ['Giochi del sito', 'Site games', 'Juegos del sitio'],
    cosa: ['Manda il comando ai giochi di andryxify.it.', 'Sends the command to the andryxify.it games.', 'Manda el comando a los juegos de andryxify.it.'] },
];

// COME SE NE PARLA IN CHAT. `cosa` e' scritto per il pannello, cioe' per lo
// streamer; chi guarda ha bisogno d'altro: sapere a cosa si gioca, e come.
// Ogni comando delle famiglie di giochi (giochi, webcam, puzzle) ha qui la sua
// riga, e il cancello dei comandi lo pretende:
//
//   { gruppo, emoji, spiega }   un gioco: sta nell'elenco di !giochi dentro il
//                               suo gruppo, e «!giochi nome» risponde `spiega`
//                               (con `nome` se il titolo del pannello e' un'azione)
//   { parteDi: 'id' }           una mossa (!carta, !passa...): da sola non e' un
//                               gioco, e nell'elenco sarebbe rumore. La spiega
//                               il suo gioco, che per questo la deve nominare.
//
// `spiega` parla a chi legge, in seconda persona. {id} diventa il nome che quel
// comando ha nel canale (rinominato compreso), %monete% il nome delle monete,
// %[le tue|i tuoi|la tua|il tuo]% l'accordo con quel nome (vedi moneta.js),
// %gioco.manopola% il valore scelto nelle regole del gioco: solo manopole che
// non valgono mai zero, cosi' nessuna frase dice «costa 0».
//
// `forma` e' quello che si scrive dopo il nome per giocare, se serve: nell'elenco
// !duello diventa «!duello @nome posta», e chi legge sa gia' come si gioca senza
// chiedere le regole. Parole solo da FORME, e la spiegazione ne mostra un esempio.
export const FORME = ['@nome', 'posta', 'colore', 'mossa', 'corridore', 'domanda', 'quanto', 'minuti'];
export const GRUPPI = [
  { id: 'solo', emoji: '🎲', nome: 'Da solo' },
  { id: 'sfide', emoji: '⚔️', nome: 'Contro qualcuno' },
  { id: 'insieme', emoji: '👥', nome: 'Tutti insieme' },
  { id: 'coccole', emoji: '🤗', nome: 'Coccole' },
  { id: 'conto', emoji: '💰', nome: '%[Le tue|I tuoi|La tua|Il tuo]% %monete%' },
  { id: 'webcam', emoji: '🎥', nome: 'Con la webcam' },
  { id: 'staff', emoji: '🛡️', nome: 'Per lo staff' },
];

export const IN_CHAT = {
  dado: { gruppo: 'solo', emoji: '🎲', spiega: 'Tiri un dado da sei con {dado}. Ne vuoi di più, o con più facce? {dado} 2d20 ne tira due da venti.' },
  moneta: { gruppo: 'solo', emoji: '🪙', spiega: 'Lanci una moneta con {moneta}, ed esce testa o croce.' },
  '8ball': { gruppo: 'solo', emoji: '🎱', forma: 'domanda', spiega: 'Fai una domanda e la palla magica ti risponde: {8ball} vinco stasera?' },
  monete: { gruppo: 'conto', emoji: '💰', spiega: 'Ti dice %[quante|quanti|quanta|quanto]% %monete% hai. %[Si guadagnano|Si guadagnano|Si guadagna|Si guadagna]% stando in chat, e giocando.' },
  perdona: { gruppo: 'staff', emoji: '🙏', forma: '@nome', spiega: 'Togli il castigo a chi ha insistito troppo in un gioco: {perdona} @nome per tutti i giochi, o col nome del gioco dopo per uno solo. L\'attesa normale del gioco resta.' },
  doppio: { gruppo: 'conto', emoji: '⏱️', forma: 'minuti', spiega: 'Per un po\' quello che si guadagna stando in chat vale di più: {doppio} 30 per mezz\'ora, {doppio} 60 3 per un\'ora al triplo, {doppio} stop per finire.' },
  classifica: { gruppo: 'conto', emoji: '🏆', spiega: 'Chi ha più %monete% nel canale, e a che posto sei tu. Con {classifica} mod vedi la gara dello staff, con {classifica} tutti le due insieme.' },
  slot: { gruppo: 'solo', emoji: '🎰', spiega: 'Tiri la leva con {slot}: ogni giocata costa %slot.costo% %monete%, con i simboli uguali si vince e il tris di 💎 è il jackpot.' },
  duello: { gruppo: 'sfide', emoji: '⚔️', forma: '@nome posta', spiega: 'Sfidi qualcuno che è in chat con {duello} @nome, e vince uno dei due. Con una posta ({duello} @nome 50) l\'altro accetta con {accetta} o dice di no con {rifiuta}, e chi vince prende la posta dell\'altro.' },
  trivia: { gruppo: 'insieme', emoji: '🧠', spiega: 'Con {trivia} parte una domanda per tutta la chat: vince chi risponde giusto per primo.' },
  manche: { gruppo: 'insieme', emoji: '🎮', spiega: 'Con {manche} parte subito una manche per tutta la chat, invece di aspettare la prossima. Per sceglierla scrivi anche il nome: {manche} impiccato.' },
  pesca: { gruppo: 'solo', emoji: '🎣', spiega: 'Getti la lenza con {pesca}: può abboccare qualcosa che vale %monete%, o niente.' },
  roulette: { gruppo: 'solo', emoji: '🎡', forma: 'posta colore', spiega: 'Punti su un colore o su un numero: {roulette} 50 rosso. Col colore giusto ti torna il doppio, col verde 14 volte tanto, col numero giusto 36.' },
  furto: { gruppo: 'sfide', emoji: '🦝', forma: '@nome', spiega: 'Provi a rubare %monete% a qualcuno con {furto} @nome. Se va bene %[sono tue|sono tuoi|è tua|è tuo]%, se ti beccano paghi tu la multa, a lui.' },
  blackjack: { gruppo: 'solo', emoji: '🃏', forma: 'posta', spiega: 'Una mano contro il banco: {blackjack} 50 per puntare, poi {carta} per un\'altra carta o {stai} per fermarti. Il banco sta su ogni 17; se non decidi entro %blackjack.tempo% secondi, stai.' },
  carta: { parteDi: 'blackjack' },
  stai: { parteDi: 'blackjack' },
  corsa: { gruppo: 'insieme', emoji: '🏁', forma: 'corridore posta', spiega: 'Con {corsa} si apre la corsa, e %corsa.raccolta% secondi dopo si parte. Punti con {corsa} 2 50: 50 %monete% sul secondo corridore. Il favorito paga poco, l\'ultimo tanto.' },
  patata: { gruppo: 'insieme', emoji: '🥔', spiega: 'Lanci la patata bollente con {patata}: chi ce l\'ha la passa con {passa} @nome, o {passa} e va a qualcuno a caso. Scoppia in mano a qualcuno quando nessuno se l\'aspetta.' },
  passa: { parteDi: 'patata' },
  catena: { gruppo: 'insieme', emoji: '🔗', spiega: 'Apri la catena con {catena}: ogni parola comincia con le ultime due lettere di quella prima, una a testa e mai due di fila. Si prova a battere il record del canale.' },
  conta: { gruppo: 'insieme', emoji: '🔢', spiega: 'Apri la conta con {conta}: la chat scrive 1, 2, 3, un numero a testa e mai due di fila. Chi sbaglia fa ricominciare da capo.' },
  colpo: { gruppo: 'insieme', emoji: '🦹', forma: 'posta', spiega: 'Organizzi un colpo, o entri nella banda, con {colpo}; con {colpo} 100 scegli la posta. Più siete, più è facile scappare col bottino, e se siete troppo pochi il colpo salta.' },
  boss: { gruppo: 'insieme', emoji: '👹', nome: 'Il boss', spiega: 'Arriva un boss e tutta la chat lo colpisce con {colpisci}, entro %boss.durata% secondi. Se cade, il bottino va a chi l\'ha colpito, in proporzione ai danni. Con {boss} arriva subito.' },
  colpisci: { parteDi: 'boss' },
  arena: { gruppo: 'insieme', emoji: '🏟️', nome: 'L\'arena delle emote', spiega: 'Quando si apre l\'arena hai %arena.iscrizioni% secondi per entrare: scrivendo in chat, o con {combatti} se il canale vuole il comando. Combatti con la tua emote, che scegli con {emote} e un\'emote. Vince l\'ultimo in piedi, e con {arena} un moderatore la apre.' },
  combatti: { parteDi: 'arena' },
  emote: { parteDi: 'arena' },
  abbraccio: { gruppo: 'coccole', emoji: '🤗', forma: '@nome', spiega: 'Abbracci qualcuno con {abbraccio} @nome, o tutta la chat se non dici chi. Chi non ne vuole scrive {nococcole}.' },
  bacio: { gruppo: 'coccole', emoji: '😘', forma: '@nome', spiega: 'Mandi un bacino a qualcuno con {bacio} @nome, o a tutta la chat se non dici chi.' },
  cinque: { gruppo: 'coccole', emoji: '✋', forma: '@nome', spiega: 'Alzi la mano per qualcuno ({cinque} @nome) o per chiunque: chi risponde con {cinque} la batte, e ogni tanto viene un cinque perfetto.' },
  nococcole: { parteDi: 'abbraccio' },
  accetta: { parteDi: 'duello' },
  rifiuta: { parteDi: 'duello' },
  morra: { gruppo: 'solo', emoji: '✊', forma: 'mossa posta', spiega: 'Sasso, carta o forbice contro il bot: {morra} carta. Con una puntata ti giochi %monete%: {morra} carta 20.' },
  sblocca: { gruppo: 'conto', emoji: '🔓', forma: 'minuti', spiega: 'Spendi %monete% per mettere la chat in %sblocca.modo% per qualche minuto: {sblocca} 5 per cinque minuti, a %sblocca.costoMinuto% %monete% al minuto.' },
  regala: { gruppo: 'conto', emoji: '💝', forma: '@nome quanto', spiega: 'Regali %[un po\' delle tue|un po\' dei tuoi|un po\' della tua|un po\' del tuo]% %monete% a qualcuno: {regala} @nome 50.' },

  mima: { gruppo: 'webcam', emoji: '🎭', spiega: 'Con {mima} parte il gioco della mimica nell\'overlay della webcam.' },
  nonridere: { gruppo: 'webcam', emoji: '😐', spiega: 'Con {nonridere} parte la sfida «non ridere» nell\'overlay della webcam.' },
  reaction: { gruppo: 'webcam', emoji: '⚡', spiega: 'Con {reaction} parte la prova di reazione nell\'overlay della webcam.' },
  battaglia: { gruppo: 'webcam', emoji: '🥊', spiega: 'Con {battaglia} parte la battaglia: la chat sfida lo streamer con i gesti da imitare, e ognuno manda il suo con {sfida}.' },
  sfida: { parteDi: 'battaglia' },
  puzzle: { gruppo: 'webcam', emoji: '🧩', spiega: 'Con {puzzle} parte il puzzle con le mani nell\'overlay della webcam, e con {puzzlestop} si ferma.' },
  puzzlestop: { parteDi: 'puzzle' },
};

// Le famiglie che !giochi elenca. Il comando che fa l'elenco non sta nell'elenco.
export const FAMIGLIE_GIOCHI = ['giochi', 'webcam', 'puzzle'];
export const ELENCO = 'giochi';

const PER_ID = new Map(COMANDI.map((c) => [c.id, c]));
export const comandoDi = (id) => PER_ID.get(id) || null;

function impostazioni(channel) {
  return streamers.get(channel)?.settings || {};
}

function scelte(channel) {
  const s = impostazioni(channel).comandi;
  return (s && typeof s === 'object') ? s : {};
}

export const rinominabile = (c) => c.rinominabile !== false;
export const spegnibile = (c) => c.spegnibile !== false;
export const riservabile = (c) => c.riservabile !== false;

export function nomiDi(c, scelta = {}) {
  if (!rinominabile(c)) return c.nomi;
  const mio = String(scelta.nome || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
  return mio ? [mio] : c.nomi;
}

// Come si chiama un comando in QUEL canale: quello che dice la chat quando lo
// nomina deve essere quello che la chat puo' scrivere.
export function nomeIn(channel, id) {
  const c = PER_ID.get(id);
  return c ? nomiDi(c, scelte(channel)[id] || {})[0] : id;
}

// Se un comando risponde davvero in QUEL canale: acceso lui e acceso il suo
// modulo. Serve a chi fa partire qualcosa da solo: un boss che arriva quando
// !colpisci e' spento sarebbe un boss che nessuno puo' battere.
export function vivo(channel, id) {
  const c = PER_ID.get(id);
  if (!c) return false;
  const suo = spegnibile(c) ? !(scelte(channel)[id] || {}).off : true;
  return suo && moduloAcceso(c.modulo, impostazioni(channel));
}

export function livelloDi(c, scelta = {}) {
  const base = LIVELLI.includes(c.chi) ? c.chi : 'tutti';
  const mio = riservabile(c) && LIVELLI.includes(scelta.chi) ? scelta.chi : base;
  return LIVELLI.indexOf(mio) > LIVELLI.indexOf(base) ? mio : base;
}

export const moduloAcceso = (modulo, settings) => {
  const m = MODULI[modulo];
  try { return m ? !!m.acceso(settings || {}) : true; } catch { return true; }
};

const RANGO = { tutti: 0, sub: 1, vip: 2, mod: 3 };

function rangoDi(msg) {
  if (msg?.isBroadcaster || msg?.isMod) return 3;
  if (msg?.isVip) return 2;
  if (msg?.isSub || msg?.isSubscriber) return 1;
  return 0;
}

export const puoUsare = (livello, msg) => rangoDi(msg) >= (RANGO[livello] ?? 0);

// Le attese che il pannello mostra accanto al comando: per un gioco quelle
// scelte nelle sue regole, altrimenti quella fissa del comando.
function atteseDi(c, settings) {
  if (!c.gioco) return { attesa: c.attesa || 0, attesaTutti: 0 };
  const v = valoriDi(settings, c.gioco);
  return { attesa: v.attesaTesta || 0, attesaTutti: v.attesaTutti || 0 };
}

// Dove sta un comando nell'elenco !giochi: la voce (il gioco di cui fa parte:
// !carta e !stai sono del blackjack, !colpisci del boss) e la sua famiglia. Un
// comando fuori dall'elenco (un sorteggio, !giochi stesso) non ha voce. Il
// pannello mette insieme un gioco con questa, non con un elenco suo.
export function voceDi(id) {
  const qui = IN_CHAT[id];
  const voce = qui?.parteDi || (qui?.gruppo ? id : null);
  return { voce, gruppo: voce ? IN_CHAT[voce]?.gruppo || null : null };
}

// La riga come la vede il pannello: com'e' configurato QUESTO canale.
// `regole` e' il gioco del catalogo di cui il comando segue costi e attese
// (!trivia segue la manche), `voce` quello dell'elenco !giochi.
export function elenco(channel) {
  const s = scelte(channel);
  const cfg = impostazioni(channel);
  return COMANDI.map((c) => {
    const mia = s[c.id] || {};
    const nomi = nomiDi(c, mia);
    const suo = spegnibile(c) ? !mia.off : true;
    const modulo = moduloAcceso(c.modulo, cfg);
    return {
      id: c.id,
      modulo: c.modulo,
      moduloNome: MODULI[c.modulo]?.nome || c.modulo,
      moduloAcceso: modulo,
      ...voceDi(c.id),
      regole: c.gioco || null,
      titolo: c.titolo,
      cosa: c.cosa,
      argomenti: c.argomenti || null,
      costa: !!c.costa,
      ...atteseDi(c, cfg),
      spegnibile: spegnibile(c),
      rinominabile: rinominabile(c),
      riservabile: riservabile(c),
      acceso: suo,
      vivo: suo && modulo,
      nomi,
      rinominato: nomi[0] !== c.nomi[0],
      chi: livelloDi(c, mia),
      chiMinimo: LIVELLI.includes(c.chi) ? c.chi : 'tutti',
      // le frasi: la sua (vuota = la nostra), la nostra nella lingua della chat, i segnaposti
      risposte: c.risposte ? Object.fromEntries(Object.entries(c.risposte).map(([k, d]) => [k, {
        etichetta: d.etichetta,
        sua: frasiPulite(c, mia.risposte)?.[k] || '',
        base: d.base[Math.max(0, ['it', 'en', 'es'].indexOf(linguaChat(channel)))],
        segnaposti: d.segnaposti,
      }])) : null,
    };
  });
}

// Da una parola scritta in chat al comando, con lo stato di questo canale.
export function risolvi(channel, parola) {
  const p = String(parola || '').toLowerCase();
  const s = scelte(channel);
  const cfg = impostazioni(channel);
  for (const c of COMANDI) {
    const mia = s[c.id] || {};
    if (!nomiDi(c, mia).includes(p)) continue;
    const suo = spegnibile(c) ? !mia.off : true;
    return {
      comando: c,
      parola: p,
      spento: !suo,
      moduloSpento: !moduloAcceso(c.modulo, cfg),
      chi: livelloDi(c, mia),
    };
  }
  return null;
}

// IL VAGLIO. Lo chiama il bot una volta sola, prima di far girare i gestori.
//
//   null           non e' un comando predefinito: passa tutto com'e'
//   { salta }      e' predefinito ma spento (suo, o del suo modulo): i gestori
//                  predefiniti non devono rispondere
//   { rifiuta }    riservato, e chi ha scritto non ci arriva
//   { testo }      il testo tradotto nel nome canonico, per i gestori
export function preparaComando(channel, msg) {
  const testo = String(msg?.text || '').trim();
  if (testo[0] !== '!') return null;
  const sp = testo.search(/\s/);
  const parola = (sp < 0 ? testo.slice(1) : testo.slice(1, sp)).toLowerCase();
  const resto = sp < 0 ? '' : testo.slice(sp);
  const r = risolvi(channel, parola);
  if (!r) return null;
  if (r.spento || r.moduloSpento) return { id: r.comando.id, salta: true, motivo: r.spento ? 'spento' : 'modulo' };
  if (!puoUsare(r.chi, msg)) {
    return { id: r.comando.id, rifiuta: r.chi, messaggio: rifiutoDi(parola, r.chi) };
  }
  return { id: r.comando.id, testo: '!' + r.comando.id + resto };
}

// A CHI E' RISERVATO, detto per intero, PREPOSIZIONE COMPRESA. Prima la
// preposizione stava nel messaggio («riservato a ...») e ogni etichetta doveva
// incastrarcisi dentro: veniva fuori «riservato a i VIP», che non e' italiano,
// e «riservato a moderatori e streamer», che sembra la categoria degli streamer
// invece della persona che ha il canale. Con la preposizione dentro l'etichetta
// ogni caso si scrive come si dice.
// La frase del rifiuto sta in un posto solo: la dicono i comandi pronti e i
// contatori, e non possono divergere perche' e' la stessa funzione.
export const rifiutoDi = (parola, livello) => `!${parola} qui \u00e8 riservato ${ETICHETTA[livello] || ETICHETTA.tutti}.`;

const ETICHETTA = {
  sub: 'a chi \u00e8 abbonato',
  vip: 'ai VIP',
  mod: 'ai moderatori e allo streamer',
  tutti: 'a tutti',
};

// L'ELENCO CHE !giochi SCRIVE IN CHAT. Dice quello che RISPONDE davvero (prima
// erano due moduli con due liste scritte a mano, e chi non usa la webcam si
// trovava in chat una lista di roba che non ha), e a chi l'ha chiesto dice
// quello che LUI puo' usare: i giochi riservati ai mod non sono un invito per
// chi non lo e'. Le mosse stanno dentro al loro gioco, i giochi nel loro gruppo.
//
// Torna i messaggi gia' spezzati per il limite di chi chiede: un gruppo che non
// ci sta riparte nel messaggio dopo col suo nome, mai tagliato a meta'.
const APERTURE = ['Ecco a cosa si gioca qui.', 'Scegli tu.', 'Si gioca a tutto questo.'];
const aperture = new Map();

// Il nome e la forma della moneta vengono da un posto solo (moneta.js): gli
// accordi si sciolgono prima, poi entra il nome.
const conMoneta = (channel, testo) => {
  const m = monetaDi(channel);
  return accordaMoneta(testo, m.forma).replace(/%monete%/g, m.nome);
};

// Come si scrive un gioco per giocarlo: il nome del canale e la sua forma.
const comeSiScrive = (r) => ['!' + r.nomi[0], IN_CHAT[r.id].forma].filter(Boolean).join(' ');

export function giochiInChat(channel, msg = {}, { limite = 450 } = {}) {
  const righe = elenco(channel).filter((r) => r.vivo && FAMIGLIE_GIOCHI.includes(r.modulo) && r.id !== ELENCO
    && IN_CHAT[r.id]?.gruppo && puoUsare(r.chi, msg));
  const pezzi = [];
  for (const g of GRUPPI) {
    const qui = righe.filter((r) => IN_CHAT[r.id].gruppo === g.id);
    if (!qui.length) continue;
    const testa = `${g.emoji} ${conMoneta(channel, g.nome)}:`;
    qui.forEach((r, i) => {
      const come = comeSiScrive(r);
      pezzi.push({ testo: i ? come : `${testa} ${come}`, prima: i ? ', ' : ' · ', daCapo: `${testa} ${come}` });
    });
  }
  if (!pezzi.length) return [];
  const n = aperture.get(channel) || 0;
  aperture.set(channel, n + 1);
  // L'elenco dice gia' come si gioca: il nome, e quello che va scritto dopo.
  // Il finale porta alle regole, con l'esempio di un gioco che le ha.
  const esempio = righe.find((r) => /posta/.test(IN_CHAT[r.id].forma || '')) || righe.find((r) => IN_CHAT[r.id].forma) || righe[0];
  const giochi = nomeIn(channel, ELENCO);
  return inMessaggi(pezzi, limite, {
    testa: `🎮 ${APERTURE[n % APERTURE.length]}`,
    coda: `Per le regole di un gioco: !${giochi} e il nome, tipo !${giochi} ${esempio.nomi[0]}.`,
    primaDellaCoda: '. ',
  });
}

// Il testo di `spiega`, con i nomi e i valori di QUESTO canale.
export function riempiSpiega(channel, testo) {
  const settings = impostazioni(channel);
  return conMoneta(channel, String(testo || '')
    .replace(/\{([a-z0-9]+)\}/g, (_, id) => '!' + nomeIn(channel, id)))
    .replace(/%([a-z0-9]+)\.([a-zA-Z]+)%/g, (_, g, k) => testoManopola(settings, g, k));
}

function testoManopola(settings, gioco, k) {
  const v = valoriDi(settings, gioco)[k];
  const m = giocoDi(gioco)?.param?.find((x) => x.k === k);
  if (m?.tipo === 'scelta') return (m.scelte.find(([id]) => id === v)?.[1]?.[0]) || String(v);
  return String(v);
}

// «!giochi slot»: come si gioca, detto a chi l'ha chiesto. Una mossa porta al
// suo gioco (chi chiede di !carta vuole sapere del blackjack). Un gioco spento
// o sconosciuto lo dice, e rimanda all'elenco.
export function spiegaGioco(channel, parola, msg = {}) {
  const p = String(parola || '').toLowerCase().replace(/^!/, '');
  const giochi = nomeIn(channel, ELENCO);
  const r = risolvi(channel, p);
  const riga = r && IN_CHAT[r.comando.id];
  if (!riga) return `Qui non c'è un gioco che si chiama «${p}»: !${giochi} li dice tutti.`;
  const id = riga.parteDi || r.comando.id;
  const c = PER_ID.get(id);
  const suo = IN_CHAT[id];
  if (!vivo(channel, id)) return `${suo.emoji} ${suo.nome || c.titolo[0]} qui è spento: !${giochi} dice quelli accesi.`;
  const come = riempiSpiega(channel, suo.spiega);
  let testo = `${suo.emoji} ${suo.nome || c.titolo[0]}: ${come[0].toLowerCase()}${come.slice(1)}`;
  const chi = livelloDi(c, scelte(channel)[id] || {});
  if (chi !== 'tutti' && !puoUsare(chi, msg)) testo += ` Qui farlo partire è riservato ${ETICHETTA[chi]}.`;
  return testo;
}

// LE FRASI DEI COMANDI PRONTI. Un comando che risponde con un dato (da quanto
// segui, da quanto esiste il canale) dichiara le sue frasi: i segnaposti che
// sa riempire e la frase di base nelle tre lingue. Lo streamer ne scrive una
// sua al posto della nostra; vuota vuol dire la nostra, nella lingua della
// chat. Si tengono solo le frasi dichiarate, ripulite e non piu' lunghe di un
// messaggio di chat.
export const RISPOSTA_MAX = 300;
function frasiPulite(c, v) {
  if (!c.risposte || !v || typeof v !== 'object') return null;
  const out = {};
  for (const k of Object.keys(c.risposte)) {
    const t = String(v[k] ?? '').replace(/\s+/g, ' ').trim().slice(0, RISPOSTA_MAX);
    if (t) out[k] = t;
  }
  return Object.keys(out).length ? out : null;
}

// La frase che esce in chat: quella dello streamer se l'ha scritta, se no la
// nostra nella lingua della chat; i segnaposti dichiarati riempiti coi dati.
// Un segnaposto che il comando non conosce resta com'e': lo streamer lo vede
// nell'anteprima e lo corregge, invece di trovarsi una parola sparita.
export function rispostaDi(channel, id, chiave, dati = {}) {
  const c = COMANDI.find((x) => x.id === id);
  const decl = c?.risposte?.[chiave];
  if (!decl) return '';
  const sua = frasiPulite(c, scelte(channel)[id]?.risposte)?.[chiave];
  const i = ['it', 'en', 'es'].indexOf(linguaChat(channel));
  const modello = sua || decl.base[i < 0 ? 0 : i];
  return modello.replace(/\{([a-z]+)\}/g, (tutto, k) => (decl.segnaposti.includes(k) ? String(dati[k] ?? '') : tutto));
}

// Cosa il pannello puo' scrivere, e come si ripulisce.
export function normalizza(dati) {
  const fuori = {};
  if (!dati || typeof dati !== 'object') return fuori;
  for (const c of COMANDI) {
    const v = dati[c.id];
    if (!v || typeof v !== 'object') continue;
    const riga = {};
    if (spegnibile(c) && v.off) riga.off = true;
    if (rinominabile(c)) {
      const nome = String(v.nome || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
      if (nome && nome !== c.nomi[0]) riga.nome = nome;
    }
    const base = LIVELLI.includes(c.chi) ? c.chi : 'tutti';
    if (riservabile(c) && LIVELLI.includes(v.chi) && LIVELLI.indexOf(v.chi) > LIVELLI.indexOf(base)) riga.chi = v.chi;
    const frasi = frasiPulite(c, v.risposte);
    if (frasi) riga.risposte = frasi;
    if (Object.keys(riga).length) fuori[c.id] = riga;
  }
  return fuori;
}

// UN SALVATAGGIO RIGUARDA LE RIGHE CHE SI VEDEVANO. Gli stessi comandi stanno
// in due liste del pannello (tutti in Comandi, i giochi anche in Giochi): chi
// salva da una lista manda le sue righe, `ids`, e solo quelle cambiano. Le
// scelte degli altri comandi restano quelle salvate, invece di essere coperte
// da una lista che nessuno stava guardando.
export function unisci(prima, arrivate, ids) {
  const qui = new Set((Array.isArray(ids) ? ids : []).map(String));
  const vecchie = normalizza(prima);
  const nuove = normalizza(arrivate);
  const fuori = {};
  for (const [id, v] of Object.entries(vecchie)) if (!qui.has(id)) fuori[id] = v;
  for (const [id, v] of Object.entries(nuove)) if (qui.has(id)) fuori[id] = v;
  return fuori;
}

// Due comandi non possono rispondere alla stessa parola: il secondo non
// partirebbe mai, e nessuno capirebbe perche'.
export function collisioni(dati) {
  const visti = new Map();
  const scontri = [];
  const s = normalizza(dati);
  for (const c of COMANDI) {
    for (const n of nomiDi(c, s[c.id] || {})) {
      if (visti.has(n)) scontri.push({ nome: n, fra: [visti.get(n), c.id] });
      else visti.set(n, c.id);
    }
  }
  return scontri;
}
