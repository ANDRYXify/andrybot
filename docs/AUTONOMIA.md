<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Quello che il bot fa da solo

Il bot del canale — non il cervello privato — fa alcune cose senza che nessuno gliele chieda.
Ognuna ha una manopola, una dose, un tetto e un posto dove si vede. Se una di
queste quattro manca, non è autonomia: è un bot che fa cose a caso.

| cosa | quando | manopola | tetto | dove si vede |
|---|---|---|---|---|
| **parla da solo** (promemoria dei link, una battuta, una cosa sua sul discorso in corso) | ogni 15 secondi guarda se c'è un momento buono (qui sotto), solo a chat viva (≥ 1 msg/min, i suoi esclusi) | *Il bot* → «Cosa fa da solo»: un permesso per ogni cosa, e «solo in diretta» | **mai due volte in 6 minuti**; il promemoria dei link al più ogni **45 minuti**; una battuta ogni 20 minuti e mai mentre misura le risate della precedente | *Il bot* → «Cosa ha detto da solo», con ora e motivo |
| **risponde a chi non lo chiama** | una riga che gli interessa (domanda, filo aperto, saluto, sfogo) e il conto di `convenienza.js` dice che ne vale la pena | gli stessi permessi | **45 secondi** fra due risposte, 15 con la stessa persona | *Il bot* → «Perché ha risposto o taciuto» |
| **lancia un gioco** (una manche, il boss, l'arena, la catena, la conta, la corsa) | il giro scatta a intervalli casuali fra min e max minuti, solo a chat viva (almeno i messaggi al minuto scelti) e, se richiesto, solo in diretta; sceglie un gioco coi pesi fra quelli che possono partire | *Giochi* → «I giochi automatici»: min/max, chat viva, solo in diretta, e per ogni gioco il peso e «al massimo uno ogni» | un gioco alla volta, mai sopra un altro aperto; ogni gioco non prima della sua distanza; boss e arena solo in diretta | stesso registro (col nome del gioco) |
| **clippa** | quando la chat esplode (picco misurato sulla baseline, persone diverse, reazioni) o su un evento forte (raid grosso, valanga di bit) | *Diretta* → clip automatiche, sensibilità 1–10 | una pausa fra una clip e l'altra, più corta se l'evento è caldo | l'elenco delle clip |
| **dà il VIP ai più affezionati** | ogni settimana o mese | *Giochi* → premio VIP (quanti, periodo, salta i perenni) | al più 5, e prima rilegge chi è staff | la lista dei VIP |
| **accredita monete e ore** | ogni 5 minuti a chi è in chat mentre è in diretta | *Giochi* | — | classifiche |
| **ferma i bot** | un nome da follow-bot noto, un coro, un account appena nato che scrive | *Moderazione* → scudo: azione (ban / timeout / segnala), soglie, esenti | broadcaster, mod, VIP e abbonati **mai** toccati; lista di bot buoni | *Registro* |
| **automazioni a tempo** | i Moduli con innesco «ogni N minuti» | li scrive lo streamer, uno per uno | 7 secondi fra due timer scaduti nello stesso giro; può tacere a chat ferma | *Comandi* |

## I permessi

C'era un cursore da 0 a 50%. Nessuno sa se vuole «il 12%»: sa se si fida del bot per
una certa cosa. `src/ai/autonomia.js` divide quello che può fare in cinque aree
(domande, saluti, discorsi, promemoria, battute), e ognuna sta in uno di tre stati.

- **Osserva** (di base): fa tutto il ragionamento ma non parla, e conta. A 10
  occasioni in una settimana, o 25 in tre giorni, chiede il permesso nel pannello:
  una cosa alla volta, al più una richiesta alla settimana. «Non ancora» la
  rimanda di un mese.
- **Fa da solo**: quanto spesso lo dice la **fiducia** dell'area, da 0 a 1, che
  diventa una dose fra 2% e 50% (`0,02 · 25^f`).
- **Mai**: non lo fa e non lo chiede.

La fiducia impara da come la prende la chat nei due minuti dopo una sua riga non
richiesta: `f ← f + α · (esito − f)`.

| succede | esito | α |
|---|---|---|
| ridono, o gli rispondono | 1 | 0,1 |
| niente | 0,42 | 0,05 |
| «zitto» | 0 | 0,35 |

«Zitto» detto dallo streamer o da un moderatore lo ferma anche per mezz'ora.

**Fra i canali** viaggia solo la fiducia media di un'area, quando almeno tre canali
hanno venti prove ciascuno: è il punto di partenza di un canale nuovo. Righe, nomi,
fatti e permessi non escono dal canale.

**Chi aveva il cursore** (`permessiDi`): sopra lo zero le aree sono accese, tranne
quelle che gli interruttori di prima tenevano spente, e la fiducia parte dal valore
del cursore; a zero sono tutte su «mai», perché quel silenzio era una scelta.

### La casa

I permessi stavano in mezzo a «Personalità», uguali a ogni altro campo, e non si
notavano. Ora hanno una carta loro, la prima della scheda, disegnata come una casa
(`cartaDaSolo`): cinque finestre e la porta. Lo stato si vede dalla finestra prima
di leggere il menù (accesa, occhi dietro la tenda, persiane chiuse), e alla porta
stanno le due regole che valgono per tutte: i momenti seri e «solo in diretta».

- Ogni scelta si salva da sola: nella carta non c'è un «Salva».
- Le sette tacche dicono a che punto è la fiducia fra i due estremi del conto (2 e
  50 righe). All'estremo il tasto si spegne, perché premerlo non farebbe niente.
- Chi osserva dice quante volte si sarebbe fatto avanti (`viste`).

## Quando parla da solo: momenti, non dadi

Un dado su un timer parla «a caso» per costruzione: l'occasione non c'entra
con la chat. Una persona che sta in chat parla quando c'è un motivo. Quattro,
riconosciuti dalla chat (`src/features/momenti.js`, deterministici):

| momento | come si riconosce | cosa fa |
|---|---|---|
| **una domanda rimasta sola** | una riga di uno spettatore che finisce con `?`, non un comando, non rivolta a qualcuno; per 75 secondi nessun altro scrive (nemmeno lo streamer, nemmeno il bot); e il bot **la sa** — una voce della conoscenza c'entra abbastanza da essere già la risposta | risponde come a una menzione, **agganciato alla domanda** (Twitch la mostra sotto). Proporla non la chiude: se la decisione la rimanda per un riposo, al giro dopo è ancora lì; la chiude la riga di qualcun altro (la risposta del bot compresa) o la scadenza dei quattro minuti |
| **la chat si ferma** | in diretta, quattro minuti senza una riga, ma nei quindici minuti prima almeno quattro righe di tre persone diverse | rilancia con una domanda leggera su quello di cui si parlava; **una volta sola per silenzio** |
| **la chat esplode** | otto righe in mezzo minuto da quattro persone, tre volte il ritmo dei cinque minuti prima | una riga sull'onda; al più ogni quarto d'ora |
| **il discorso scorre** | almeno una riga al minuto, l'ultima non vecchia | ogni tanto una parola sua sull'ultima cosa detta, o una battuta, o il promemoria dei link — **mai due di fila dello stesso genere** |

E in tutti e quattro: se lo streamer ha scritto negli ultimi 45 secondi, la chat
è sua e il bot tace. Se l'ultima riga è del bot, non parla da solo con sé
stesso.

Il motivo arriva al cervello del bot come **spunto** dentro il blocco «com'è la
diretta adesso»: «la chat si è fermata da 4 minuti dopo un momento vivo:
rilancia con una domanda leggera…». È lo stesso permesso di parlare per primo
che aveva, con in più la ragione per cui parte — e la regola di sempre: se non
ha niente di vero a cui agganciarsi, risponde NIENTE e non esce nulla.

**Quanto spesso** lo decide la dose (`spontanea.js`): a discorso che scorre,
una cosa sua al più ogni `3 / (0,4 × dose)` minuti — lo stesso ritmo medio che
aveva la moneta, solo dichiarato invece che tirato: 50% → 15 min, 25% → 30,
10% → 75, 5% → 150, sotto il 3% → 180 (il tetto). A chat che corre (dieci righe al minuto) basta il 75% dell'intervallo, a chat lenta serve il 125%. Fra una cosa sua, una battuta e il promemoria si va a turno. I momenti
con un motivo (domanda, esplosione, silenzio) passano davanti e non aspettano
quell'intervallo, ma rispettano il pavimento: sei minuti fra due righe sue, due
minuti se è una risposta a chi era rimasto solo.

**Con calma.** La riga non esce nell'istante in cui decide: aspetta il tempo
che una persona metterebbe a scriverla (`attesaUmana`: più lunga, più attesa;
chat veloce, attesa più corta).

## Quando risponde a chi non lo chiama: vale la pena?

Qui il dado era rimasto: una probabilità e un numero a caso.
La stessa domanda aveva risposta o no a seconda del tiro, e nel registro non
c'era niente da leggere. Ora c'è un conto (`src/ai/convenienza.js`):

    guadagno = P·utile − (1 − P)·2·danno        parla se guadagno > disturbo

`P` è quanto ci si aspetta di cogliere nel segno; il danno pesa il doppio
dell'utile. Il disturbo cala con la dose e, con un esponenziale, col tempo
passato dall'ultima risposta. Ne vengono tre proprietà, provate in
`test/unita/convenienza.test.mjs`: stessa situazione, stessa scelta; una dose
più alta non toglie mai una risposta; un'attesa più lunga nemmeno.

Minuti di riposo prima di rispondere a una riga di uno sconosciuto (`—`: mai):

| la riga | 5% | 20% | 50% |
|---|---|---|---|
| domanda che sa | 16 | 7 | 0 |
| domanda che non sa | — | — | 14 |
| saluto | — | — | 5 |
| come si sente | — | — | 14 |

La dose è anche una **quota della chat**: fra una riga sua e l'altra gli altri
ne scrivono almeno `1 / dose` (5% → 20, 10% → 10, 50% → 2, mai più di 80). Solo
coi minuti, in una chat quasi vuota il tempo passa lo stesso e il bot parla da
solo. La regola vale qui e per i momenti (discorso che scorre, chat ferma,
esplosione); non per chi lo chiama, per un filo aperto e per una domanda rimasta
sola, dove qualcuno aspetta una risposta.

Con un amico (affinità di livello 2) i tempi si accorciano. Una chiacchiera fra spettatori non
ha un tipo, quindi non si pesa: per dire una cosa sua c'è il momento «il discorso
scorre». Con chi sta già parlando con lui non conta il tempo ma quante battute
sono andate: a ogni giro il disturbo cresce, e a un certo punto smette.

Delle ultime trenta scelte resta il motivo, senza la riga e senza il
nome di chi l'ha scritta.

Le frasi pronte escono **a turno** (`src/ai/turno.js`): quella detta meno di
recente. Il nomignolo a un amico esce quando lo si rivede dopo sei ore, il nome
davanti a una risposta quando la chat corre. Restano col caso due cose che non
sono scelte: quanto ci mette a scrivere una riga, e l'orario dei giochi
automatici, che lo streamer vuole proprio a sorpresa.

## Il freno dei momenti seri

`src/ai/momento-serio.js` legge ogni riga in tre modi. **Grave**: lo dice chiaro
(lutto, salute, un licenziamento), oppure gli altri consolano («mi dispiace
tanto»). Per i minuti scelti dallo streamer (15 di base) il bot non dice niente di
suo e i giochi automatici aspettano; a chi lo chiama, e a una domanda rimasta
sola, risponde col tono serio e senza emoji. **Incerto**: parla di sé e non si
capisce se scherza. Può rispondere, con garbo: niente battute né promemoria.
**Leggero**: il resto.

La prima versione cercava solo parole gravi, e su messaggi mai visti se ne
lasciava scappare 8 su 20. Per questo «leggero» va dimostrato: si ride, si parla di
gioco, non si parla di sé. Una cortesia non dimostra niente. La prova è in
`test/unita/momento-serio.test.mjs`, su 120 messaggi inventati.

Resta un limite: un dolore detto senza parlare di sé passa per leggero.

## Il difetto che questo documento chiude

La decisione di parlare stava dentro al battito, sparsa in quattro condizioni e
due dadi, e mancavano due cose che si vedono da fuori:

- **nessun tetto a quanto spesso**: due giri di fila (tre minuti) potevano
  entrambi uscire vincenti;
- **nessun riposo per il promemoria dei link**: lo stesso indirizzo, senza
  distanza minima — la cosa più da bot che un bot possa fare.

E tre valori diversi per la stessa manopola: il codice partiva da **0**, il
cursore mostrava **3%**, il manuale prometteva **5%**. Chi leggeva il manuale si
aspettava un bot che chiacchiera un po'; chi apriva il pannello vedeva 3% e,
salvando il tono, se lo portava a casa senza volerlo; il bot, finché nessuno
salvava, stava zitto. Ora la verità è una: **0**, e comincia quando lo alzi.

La decisione è ora in due funzioni senza dadi dentro: `momenti.js` riconosce
l'occasione dalla chat, `spontanea.js` decide se coglierla e cosa dire (dose,
riposi, diretta, mai due uguali di fila). Il bot le chiama ogni quindici secondi e basta.

## Perché il registro

Senza «Cosa ha detto da solo», l'unico modo di giudicare la dose era stare in
chat a guardare. Il manuale suggeriva il rapporto fra messaggi del bot e messaggi
della chat, ma quel numero mette insieme le risposte (chieste) e le iniziative
(sue): la dose riguarda solo le seconde. Il registro resta dopo un riavvio, con i riposi
e i motivi delle scelte (`src/features/memoria-voce.js`, docs/RIAVVIO.md); lo
streamer lo svuota dal pannello.

## Il cervello privato non è qui

Il battito ospita anche due cose del cervello privato (il respiro dell'umore, la
posta che mette fuori) e i suoi messaggi proattivi su Telegram hanno una strada
loro. Non sono autonomia del bot. Il confine è descritto nel suo repository.

## La raffica dopo il riavvio

I riposi di quello che il bot dice da solo — l'ultima volta in assoluto, l'ultima
battuta, l'ultimo promemoria dei link — stanno in memoria. A un riavvio
ripartivano da **zero**, e zero non vuol dire «non lo so»: vuol dire «l'ultima
volta e' stata nel 1970», cioe' «e' passato tutto il tempo del mondo». Al primo
giro dopo l'avvio ogni riposo risultava finito, e il bot parlava subito.

Dentro un processo solo la raffica **non e' possibile**: c'e' un pavimento di sei
minuti fra una cosa e l'altra, un intervallo dalla dose che al massimo del
cursore e' di quindici minuti, e venti minuti di riposo fra due battute. Se da
fuori sembra un bot impazzito che spara battute a caso, la regola non e' rotta:
e' lo **stato che riparte da capo** — un processo che si riavvia spesso, o due
copie del bot accese insieme.

La cura non e' un tetto in piu', che non servirebbe: e' che l'assenza di memoria
valga come «ho appena parlato» (`spontanea.ultimoNoto`, il riposo parte
dall'avvio del processo). Cosi' un riavvio costa al massimo un giro di silenzio,
mai una raffica, qualunque sia il motivo per cui il processo e' ripartito — e il
motivo resta comunque da guardare, perche' un bot che si riavvia spesso ha un
guaio suo.

## Il credito che si spendeva tutto insieme

Lo stesso difetto della raffica, da un'altra porta. I riposi si **fermavano**
nei momenti in cui parlare era impossibile:

- a canale spento, per chi ha scelto «solo in diretta»;
- a dose zero;
- e soprattutto a **chat ferma** — perche' senza un momento buono il giro esce
  prima ancora di arrivare alla decisione.

Un'ora cosi' diventava un gettone: l'intervallo risultava finito da un pezzo, e
appena la chat riprendeva il gettone si spendeva subito. Da fuori si vede cosi':
«si bloccano a diretta spenta e tornano tutte insieme quando si accende».

La regola adesso e' una sola, e vale anche per il riavvio: **il silenzio conta
come riposo solo se e' stato scelto**. Quando parlare era vietato
(`spontanea.vietato`) o non c'era niente da dire, l'orologio va avanti con l'ora
(`spontanea.riposaOra`). Cosi' l'intervallo si misura sul tempo in cui c'era
davvero qualcosa da dire, e al ritorno della chat non c'e' niente da recuperare.

Il vietato sta in una funzione sola perche' lo devono sapere in due: chi decide
se parlare, e chi tiene i riposi. Scritto due volte, prima o poi uno dei due
avrebbe avuto un'idea diversa di cosa vuol dire «non si puo'».

## Per la stanza, o per una persona

Il momento «il discorso scorre» diceva solo che la chat era viva, e chi scriveva
la frase si agganciava all'ULTIMA riga: qualunque fosse.

Ma l'ultima riga puo' essere una risposta appesa a un altro messaggio, o una riga
che chiama qualcuno per nome. Quella e' roba fra due. Dire la propria su quella
e' entrare in mezzo a un discorso altrui e commentare l'ultima frase sentita: la
frase esce sensata, la situazione no, e da fuori sembra che il bot parli a caso.
E' successo davvero, ed e' cosi' che si e' capito.

La regola esisteva gia', ma a meta': la conosceva chi cerca le domande lasciate
sole — una riga con dentro una @ non veniva presa — e non la conosceva chi decide
su cosa dire la propria. Due strade, due idee di cosa sia una riga a cui si puo'
rispondere.

Adesso e' una regola sola, in `momenti.js`, che e' il modulo che la chat ce l'ha
in mano. E sono DUE domande, tenute separate perche' sono diverse davvero:

- **per la stanza**: non e' un comando, non chiama qualcuno per nome, non e'
  appesa a un altro messaggio. Dice di CHI e' la riga.
- **c'e' qualcosa da dire**: e in piu' e' abbastanza lunga da offrire un
  appiglio. «bravo!» e' per la stanza — e' detto a tutti — ma non offre niente.

Chi riconosce il momento sceglie anche la riga a cui agganciarsi, e la passa
insieme al momento: e' l'ultima riga detta ALLA STANZA. Se non ce n'e' una
fresca, il momento non nasce proprio — che era gia' la promessa scritta («se non
ha niente da dire, non dice niente»), applicata alla cosa giusta. Chi scrive la
frase non pesca piu' da solo: riceve la riga, e se non ne riceve nessuna tace.

## Un motivo che sia un motivo

Guardati di fila, i quattro momenti non erano quattro. Tre sono FATTI: qualcuno e'
rimasto senza risposta, la chat e' esplosa, la chat si e' fermata dopo essere
stata viva. Il quarto — «il discorso scorre» — diceva solo che la chat non e'
morta: un messaggio al minuto, e l'ultima riga non vecchia.

Non e' un motivo per parlare, e' l'assenza di un motivo. Era il vecchio dado
rivestito: *ogni tanto di' qualcosa*.

Una persona non si mette a commentare perche' qualcuno ha scritto una riga. Si
aggiunge a un DISCORSO — e un discorso sono almeno due righe dette alla stanza, da
due persone diverse, negli ultimi due minuti. Con una riga sola non c'e' niente a
cui aggiungersi, e la parola in piu' e' una parola in mezzo; due righe della
stessa persona sono uno che parla da solo, e nemmeno quello e' un discorso.

Il risultato e' «meno, ma meglio» — ottenuto alzando la qualita' del motivo, non
allungando un intervallo. La manopola della spontaneita' resta quella di prima e
continua a fare il suo: decide ogni quanto, non se.
