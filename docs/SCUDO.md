<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Lo scudo anti-bot

Come funziona la difesa del canale contro follow-bot e hate-raid, e perché è
costruita così.

## Il problema del vecchio scudo

Le difese c'erano — lista di bot noti, pattern dei nomi, valutazione degli
account, conteggio dei follow — ma erano **sette interruttori indipendenti** che
lo streamer doveva capire e accendere uno per uno. Quelli che costano chiamate a
Twitch (`controllaAccount`, `chatNuovi`) erano spenti di default, quindi in
pratica non proteggevano quasi nessuno. E soprattutto:

- **La soglia era un numero fisso.** Dieci follow in trenta secondi valeva sia per
  un canale da dieci spettatori sia per uno da cinquemila. Sul primo era tardiva,
  sul secondo era un falso allarme perpetuo.
- **Nessuna difesa contro il coro.** Un hate-raid è lo stesso messaggio da molte
  bocche. Se gli account erano vecchi e i nomi normali, passava indisturbato.
- **L'onda lenta era invisibile.** La finestra breve vede duecento follow in
  cinque secondi; non vede un follow ogni quattro secondi per dieci minuti.
- **La serranda non poteva chiudersi.** `chatSoloFollower` chiamava un endpoint
  per cui lo scope `moderator:manage:chat_settings` non era mai stato richiesto:
  ogni tentativo tornava "permesso mancante". La difesa principale durante
  un'ondata era, di fatto, scollegata.
- **Nessuno Shield Mode.** Twitch ha una difesa nativa che lo streamer alzerebbe a
  mano dalla dashboard, e non veniva mai usata.

## L'assetto

Ora c'è **un livello per canale**, che sale quando arriva evidenza e scende da
solo dopo cinque minuti di quiete. Tutte le difese leggono quello. Un fatto, un
posto dove è scritto.

All'inizio i livelli erano tre (`calma`, `sospetto`, `attacco`), e `sospetto`
non faceva niente. Oggi sono sei, e ognuno fa una cosa che gli altri non fanno:
`calma`, `osservo` (si guardano i nomi, non si tocca niente), `allerta` (la
soglia si abbassa, gli account appena nati che scrivono si segnalano ai mod),
`difesa` (chat lenta, i messaggi degli account di poche ore si trattengono),
`attacco` e `serrata`. Il modello per esteso è in docs/LIVELLI.md.

Da `attacco` in su lo scudo alza da sé:

- **Shield Mode** di Twitch (`PUT /helix/moderation/shield_mode`);
- **chat ai soli follower** da almeno dieci minuti (un'ora in `serrata`), che
  taglia fuori gli account appena creati per l'occasione;
- **chat lenta** a dieci secondi (trenta in `serrata`), per strozzare il volume;
- e blocca l'ondata riconosciuta come artificiale.

Ogni volta che il livello cambia, l'attacco lo scrive nella sua scala, e il
rapporto lo racconta (docs/INCIDENTI.md, «Il rapporto dell'attacco»).

Al rientro in calma rimette a posto **solo ciò che aveva mosso lui**: quello che
lo streamer aveva già acceso per conto suo resta acceso.

Due scelte di costruzione:

- L'assetto vive **in memoria**, non nelle impostazioni salvate. Se il processo
  cadesse a metà attacco, al riavvio il canale è di nuovo in pace: non può restare
  in assetto per sempre per via di un crash.
- In attacco **non** si accende `controllaAccount`. Una chiamata a Twitch per ogni
  follow, proprio mentre ne arrivano centinaia, amplificherebbe l'attacco invece
  di fermarlo. Sotto ondata i follow si giudicano in aggregato.

## La soglia si tara sul canale

Teniamo il ritmo **abituale** di ogni canale: media esponenziale dell'intervallo
fra un follow e l'altro. L'allarme scatta a quattro volte il normale, e mai sotto
il numero dichiarato dallo streamer.

Il ritmo si impara **solo in tempo di pace**. Aggiornarlo anche durante un attacco
significherebbe insegnare al canale che quella è la sua normalità.

Finché non ci sono almeno trenta follow di storia, si usa il numero dichiarato:
senza dati non si inventa una statistica, si usa il valore noto.

Una seconda finestra da dieci minuti vede **l'onda lenta**, con la stessa logica.

## Macchina o clip virale?

Questa è la domanda che decide se si bannano cento account, e sbagliarla costa
più dell'attacco: bannare cento fan veri è un danno che non si recupera. Non si
tira a indovinare, si **misura** — e senza chiamare Twitch.

**La velocità.** Prima di guardare la forma si guarda la velocità, perché sotto
una certa soglia la forma non dice più niente: con intervalli dell'ordine del
millisecondo l'orologio li arrotonda a 0 e 1, e una fila di 0 e 1 ha la stessa
dispersione di arrivi casuali. Risultato: l'ondata più veloce di tutte era
l'unica che passava per gente vera — più l'attacco correva, meno lo scudo lo
vedeva. Quindici follow a meno di cinque millisecondi l'uno dall'altro sono
quindici follow in settanta millisecondi. Un canale enorme fa una decina di
follow al secondo nei suoi momenti migliori: venti volte più lento.

**La cadenza.** Le persone arrivano a caso: gli intervalli fra follow hanno una
dispersione grande quanto la media — è un processo di Poisson, coefficiente di
variazione attorno a 1. Una macchina arriva a passo regolare e il coefficiente
crolla. Sotto 0,45 non sono persone.

**I nomi.** Se almeno tre account su dieci dell'ondata sono già riconosciuti dai
pattern o dalla lista pubblica, il resto viene dallo stesso posto.

Basta uno dei tre. Se non c'è nessuno dei tre, l'ondata ha l'aria di essere
genuina: si alza la serranda e si avvisa, **ma non si banna nessuno**.

### Quanti follow servono per rispondere

Il coefficiente di variazione di pochi campioni balla, e qui un errore dalla
parte sbagliata toglie il follow a dei fan veri. Misurato su ondate di gente
vera (intervalli esponenziali, ventimila giri per punto):

| follow guardati | ondate genuine scambiate per macchine |
|---|---|
| 6 | 8,16% |
| 10 | 1,34% |
| 15 | 0,14% |
| 20 | 0,01% |

Il minimo è **quindici**. Le macchine restano riconosciute al 100% anche con
quindici campioni e passo irregolare del 40%, quindi aspettare non costa niente
in capacità di vedere.

E sotto i quindici la risposta è **«non lo so ancora»**, che non è «no»: il
giudizio si rifà a ogni follow finché non ci sono abbastanza dati. Prima era un
«no» come un altro, e ci si tornava sopra solo al venticinquesimo follow.

## Bloccare sul nascere

Bannare solo i follow che arrivano dopo l'allarme lascia passare i primi — proprio
quelli che l'allarme lo hanno fatto scattare. Teniamo quindi chi ha seguito nella
finestra, **per la sola durata della finestra**, così quando scatta l'attacco si
prende tutta l'ondata, dal primo. Nomi e id spariscono appena la finestra scorre.

Vale anche quando la certezza arriva tardi. L'allarme può scattare mentre il
giudizio è ancora «non lo so ancora», e nel frattempo altri follow passano: la
**prima volta che ci si convince** si riprende tutta l'ondata, non solo il
follow di quel momento. Da lì in poi basta il singolo.

Twitch banna un account per chiamata, con un tetto di 800 richieste al minuto per
canale e la pratica consigliata sotto le 400 per la moderazione. La coda va a
**sei al secondo** (360 al minuto), con rientro di cinque secondi se arriva
comunque un 429: durante un attacco farsi bloccare dal rate limit significa
restare disarmati sul più bello. Mille account finti si ripuliscono in poco meno
di tre minuti — è il limite di Twitch, non nostro.

Il giudizio sull'ondata si rifà ogni venticinque follow: un'ondata può cambiare
faccia a metà.

## Sotto attacco il follow non si festeggia

Un'ondata di follow-bot sono centinaia di nomi da fabbrica, spesso insulti, e
ognuno era una festa: l'alert in scena col suo suono e la sua voce, l'effetto,
il ringraziamento in chat, l'esplosione del muro delle emote, i moduli, l'«ultimo
follower» e l'obiettivo che salivano. Il limite dei novanta secondi in coda
(docs/OVERLAY.md, regola 9) li riduceva, non li toglieva.

Ora da **attacco** in su un follow di Twitch arriva **solo allo scudo**. Una
regola sola, `taciFollow` in `assettoDi`: la stessa soglia della serranda,
perché è il momento in cui l'attacco è dichiarato.

- **Lo scudo guarda per primo.** Il bot gli passa il follow prima di chiunque
  altro (`_dispatchEvent`), e lo scudo scrive il livello nuovo prima di
  qualunque attesa (`_alza`). Così, quando il bot chiede `taciFollow`, anche il
  follow che ha fatto scattare l'attacco è già dentro. Prima lo scudo lo vedeva
  per ultimo, dopo che tutti gli altri l'avevano già festeggiato.
- **Taciuto vuol dire tutto.** Niente alert, suono, voce, effetto, ringraziamento,
  muro, moduli, plugin, ultimo follower, obiettivo; e niente riga fra gli eventi,
  quindi niente nel rapporto della serata e nelle statistiche. Sono bot, che col
  blocco Twitch toglie anche dal conto dei follower. Il follow si conta
  nell'**incidente** (`taciuti`), che è l'unico posto dove resta: la console lo
  mostra mentre dura e nel dettaglio dopo.
- **Il «bentornato» pure**: è un follow come gli altri. **Kick no**: lo scudo
  guarda solo Twitch. Gli altri eventi (sub, bit, raid, donazioni) si festeggiano
  come sempre.
- **Quello che era già in fila.** Nell'istante in cui si sale ad attacco il bot
  dice alle scene di buttare i follow ancora in fila (`followFermi`, il messaggio
  `{ tipo: 'scudo' }`); quello sullo schermo finisce. Le scene riconoscono i
  follow di Twitch dal segno `scudo` che il server mette sui loro alert ed
  effetti: un follow di Kick in fila nello stesso istante resta. L'effetto di un
  follow parte un attimo dopo il suo alert, e prima di partire ricontrolla.
- **Due eccezioni, scelte dallo streamer.** In **sola osservazione** non tace
  niente e il registro scrive che l'avrebbe fatto, come per le modalità della
  chat. E c'è una levetta, accesa di serie («Sotto attacco, niente alert dei
  follow»), per chi preferisce la festa comunque.
- **Quando lo scudo scende**, a «difesa», i follow tornano a fare festa: la
  serranda si riapre lì, e la festa con lei.

Il prezzo, detto nel pannello: in quei minuti l'alert non lo ha nemmeno chi
segue davvero. Una clip virale da sola non arriva ad attacco (la raffica pesa al
massimo 45 punti, l'attacco ne chiede 70 nella modalità di serie), quindi non
tace niente; ci arriva un'ondata giudicata artificiale, il coro, il
gocciolamento dalla stessa fabbrica.

Gli alert che mostra **Twitch** (la scelta «Twitch» o «Tutti e due» negli alert,
docs/ALERT-TWITCH.md) non passano da noi e non si possono fermare da qui.

## Il bot dei consigli: chi vende viewer e follower

Segnalato così: «mi è passato un bot in chat, dandomi consigli su bot e robe
spam, e SocialBot non l'ha bannato, eliminato o avvisato in alcun modo».

**Perché passava.** Per due ragioni, tutte e due nel disegno:
1. l'antispam e lo scudo sono **spenti di serie**: in un canale che non li ha
   accesi, nessuno guarda la chat;
2. l'antispam guarda la **forma** (link, maiuscole, flood, simboli). Il bot dei
   consigli scrive messaggi puliti: niente link vero, ma un dominio
   travestito (`streamboo . com`, «dot com», «togli gli spazi») e un discorso
   di vendita (viewer, follower, «promuovo il tuo canale», «scrivimi su
   Discord»). Per la forma è un messaggio come un altro.

**Il modello** (`src/features/vendita.js`, puro): si guarda il **contenuto**.
Gli indizi da soli non bastano, insieme sì; e la decisione non è una somma di
punti (i punti vanno solo nel registro) ma combinazioni scritte, ognuna con la
sua ragione.
- Prima si toglie il travestimento: maiuscole, accenti, lettere di altri
  alfabeti che sembrano latine (а cirillica, і ucraina), la larghezza piena
  (ｆｏｌｌｏｗｅｒｓ), i caratteri invisibili, le lettere staccate
  («s t r e a m b o o»; da cinque in su: «a b c» sono parole).
- **Indizi forti**: un **dominio travestito** («(.) com», «dot com», «punto
  com», «. com»); il nome di un **servizio di vendita noto**, più quelli che
  aggiunge lo streamer; «togli gli spazi». Il punto vero staccato da uno
  spazio vale solo coi finali che in una frase non ci sono (com, net, org, ru,
  xyz, cc, biz) e non prima di un apostrofo: «finito. com'è andata?», «basta.
  io vado», «che partita. gg» sono punteggiatura.
- **Il discorso**, in italiano, inglese e spagnolo: **cosa** si vende
  (viewer, follower, spettatori, seguidores, prime subs, chat bot; non «prime»
  da solo, che è «le prime volte»); **l'offerta**, in due misure: *vendere*
  (compra, prezzo, sconto, «100% reali», garantiti; non «sale», che è «il
  livello sale») e *spingere* (crescere, promuovere, boost), che dice anche uno
  streamer piccolo in cerca di amici; **il contatto** (scrivimi, DM, Discord,
  Telegram, WhatsApp, nel mio profilo); **il copione** («ho notato il tuo
  canale», «hai del potenziale», «wanna become famous?»).
- Il **primo messaggio** nel canale (Twitch lo dice) conta: i bot dei
  consigli scrivono lì; chi è di casa no.

| Livello | Quando |
|---|---|
| **certo** | un indizio forte dentro un discorso di vendita; chi *vende* qualcosa e lascia il contatto, col copione o al primo messaggio; chi *spinge* a crescere, lascia il contatto e recita il copione |
| **probabile** | due indizi forti senza discorso (un servizio noto col dominio travestito è una pubblicità); chi vende e lascia il contatto; chi spinge e lascia il contatto al primo messaggio; contatto e copione con un pezzo di discorso |
| **certo** o **probabile** | il cartello, qui sotto |
| niente | un indizio forte da solo («lol. com si fa?» è scritto male, non è vendita); ogni domanda («come faccio a crescere di follower?», «quanti viewer fai?»); «comprare follower è da sfigati» |

**Il cartello.** Su Kick passavano le insegne più semplici: «Cheap viewers on
u.to/abc», «vendo visualizzazioni kick», «500 viewers = 10$». Il modello cercava
un discorso (offerta *e* contatto) o un indirizzo travestito, e chi spamma non fa
né l'uno né l'altro: scrive un'insegna, spesso con un link vero. Adesso si guarda
**come stanno vicine le parole**:
- **l'insegna**: l'aggettivo o il verbo attaccato alla merce («cheap viewers»,
  «vendo follower», «servizio visualizzazioni», «prova gratuita»), o la quantità
  col prezzo accanto;
- **dove manda**: un link che non sia di tutti (le piattaforme e chi conta gli
  spettatori non valgono), un link accorciato, un negozio che si chiama come
  quello che vende («kickviews», «smm…»), «streamhub .shop»;
- **l'esca** («hai bisogno di viewer? scrivimi»), il **per chi** («per kick»,
  «for your channel»), l'affiliazione promessa;
- le parole storte si raddrizzano solo se sotto c'è una di quelle della merce
  («v1ewers», «f0llowers», «v.i.e.w.e.r.s», ᴠɪᴇᴡᴇʀꜱ, 🆅🅸🅴🆆🅴🆁🆂).

Il castigo vuole **due segni diversi** da chi è appena arrivato; uno solo toglie
il messaggio e basta. Da chi è di casa il cartello non è mai un ban. E **chi ne
parla non vende**: un raid, una risata, «che truffa», «mi hanno scritto», una
scommessa («se arrivi a 1000 follower ti offro una pizza»), la partita da giocare
insieme. Vale anche per i servizi noti: «streamboo vende viewer finti» detto da
chi è di casa resta in chat. «Viewbot» non è un servizio, è la parola di tutti.

**Chi ci riprova.** Il probabile si perdona una volta: chi lo rifà entro un giorno
prende l'azione scelta, e chi è di casa al massimo una pausa (`venditaInsiste`,
acceso di serie, si spegne dal pannello).

**Chi è nuovo su Kick.** Kick non dice chi scrive la prima riga. Finché bastava
aver scritto una volta per essere di casa, chi vende e torna ogni sera con una riga
sola lo diventava alla seconda. Qui è di casa chi ha almeno dieci righe nella
memoria della chat, chiesta solo quando la riga è già sospetta.

**Cosa fa.** Il **certo** prende l'azione scelta dallo streamer, di serie il
**ban** (su Twitch toglie anche i messaggi già scritti), e il messaggio si toglie
comunque. Il **probabile** da solo non è castigato: il messaggio si toglie, o si
segnala soltanto se lo streamer ha scelto di solo segnalare (il probabile non è
mai più duro del certo). In chat si dice solo quello che è successo davvero
(«bannato», «in pausa», «messaggio tolto»). Alla rete degli scudi non va niente:
lì entrano solo ondate e cori (docs/RETE.md). Su Kick si agisce con le mani di Kick, se il bot ha il
permesso di moderazione.

Togliere un messaggio riguarda **quel messaggio**: la protezione dai doppioni
dell'esecutore (la stessa azione sulla stessa persona, una volta ogni 30
secondi) per la cancellazione guarda anche l'id del messaggio, altrimenti di
tre messaggi di un bot in mezzo minuto se ne toglieva uno.

**Esenti** come sempre: broadcaster, mod, VIP, abbonati, chi manda Bit, gli
esenti dello scudo e i bot buoni.

**Acceso di serie, e tutto dello streamer.** È quello che uno streamer si
aspetta senza configurare niente, quindi è **acceso** e lavora **anche a scudo
spento**. Per questo ha una scheda sua nel pannello, coi comandi suoi (quelli
dello scudo, a scudo spento, sono spenti):
- l'interruttore (`vendita`);
- l'azione sul certo (`venditaAzione`: ban, pausa, togliere solo il messaggio,
  solo segnalare ai mod) e i minuti della pausa (`venditaPausaSec`, di serie 10
  minuti: non i 14 giorni della quarantena dello scudo);
- se dirlo in chat (`venditaAvvisa`) e con che frase (`venditaTesto`, con
  `{nome}` e `{cosa}`; vuota, quella di serie);
- **i nomi di servizi in più** (`venditaServizi`, fino a 50): ne nascono ogni
  mese, e valgono come quelli noti, anche travestiti;
- **«Prova una frase»**: incolli un messaggio e vedi cosa ne farebbe, coi nomi
  appena scritti, senza salvare e senza toccare nessuno
  (`POST /api/antibot/vendita/prova`, il modello puro).

La sola osservazione dello scudo vale anche qui, ma solo a scudo acceso, dove
quel comando si vede.

### La pubblicità a rate

Un bot entra, segue, e scrive quattro messaggi: un complimento, «Make your stream
fire with "Bot Tale com"», «With our AI service, your chat stays online 24/7. To
stop receiving messages, simply type !noads», un altro complimento. Non vende
viewer e nessuna riga, da sola, è una vendita: il modello di sopra non lo vedeva.

**Chi è appena arrivato si legge intero** (`features/esordienti.js`). È nuovo chi
ha scritto la prima riga in questo canale da meno di un giorno e finché non ne ha
scritte dieci. Su Twitch la prima riga la dichiara Twitch (`first-msg`); altrove
lo dice la memoria della chat, chiesta una volta sola a persona. Così un riavvio
non trasforma chi è di casa in uno sconosciuto. Mod, VIP, abbonati e lo streamer
non sono mai nuovi.

Gli indizi, che contano solo da lui e si cercano riga per riga:
- **la disdetta** («per non ricevere più messaggi scrivi…»): la scrive chi manda
  messaggi in serie, mai chi chiacchiera;
- **l'annuncio**: «il nostro servizio… la tua chat», «rendi la tua live … con X»;
- **l'indirizzo senza punto**: «"Bot Tale com"»;
- «sempre acceso, 24/7» e l'etichetta da macchina (`@3496ba`): li scrive chiunque,
  quindi valgono solo nella stessa riga dell'annuncio.

È certo l'annuncio con un indirizzo o con la disdetta, è probabile la disdetta da
sola. A far scattare è sempre una riga che porta un indizio, mai quella innocua
scritta dopo. Se il castigo non cancella da solo i suoi messaggi (Kick, o l'azione
«togliere solo il messaggio»), si tolgono anche le righe di prima.

**Le stesse frasi da chi è di casa non contano niente**: di un servizio si può
parlare, citarlo e riderci su. «Prova una frase» dice tutte e due le risposte
quando sono diverse.

## Tolto dalla chat, tolto dagli schermi

Segnalato così: lo scudo aveva bannato quel bot in un secondo, e i suoi quattro
messaggi erano ancora sull'overlay, davanti a chi guardava, col suo nome come
«Ultimo follower». Il ban era arrivato alla chat e a nessun altro.

**Una notizia sola, una regola sola.** Un messaggio cancellato, una pausa, un ban
o la chat svuotata, da qualunque parte arrivi e chiunque abbia moderato, diventa
la stessa notizia (`features/tolto.js`) e passa da un punto solo
(`bot.js`, `toltoDallaChat`). Ogni riga, quando esce, porta il segno di chi l'ha
scritta (`mid`, `chi`, `uid`): la notizia la ritrova con la stessa regola sul
server (`riguarda`) e nelle pagine (`flusso.js`, `SB_FLUSSO.tolta`), e una prova
le tiene uguali.

| Dove | Cosa succede |
|---|---|
| overlay | la riga sparisce; se è un ban, spariscono anche i suoi avvisi, in fila o a schermo |
| «Ultimo follower», «Ultimo abbonato» | col ban torna il nome di prima (se ne tengono cinque) |
| chat dello Studio | la riga resta barrata e dice cosa è successo; dal menu del pannello si sceglie di non vederla |
| regia a schermo intero, telefono collegato | la riga sparisce, e la voce che legge la chat salta il messaggio |
| pagina Pew | sparisce da chi la guarda e dalle righe per chi arriva dopo |
| il bot | non la riprende: né come aggancio, né come domanda rimasta sola |

**Da dove arriva.** Twitch lo racconta in chat (`CLEARCHAT`, `CLEARMSG`). Kick
avvisa di ban e pause (`moderation.banned`) ma non dei messaggi tolti: quelli
tolti da SocialBot li raccontiamo noi, quelli tolti a mano su Kick no, e a schermo
restano finché non svaniscono. YouTube li manda nella stessa lista della chat
(`tombstone`, `userBannedEvent`).

**Chi torna dopo una caduta** riceve quello che è stato tolto negli ultimi dieci
minuti (`emitDuraturo`), altrimenti terrebbe a schermo righe che non ci sono più.

**Prima di comparire.** Togliere una riga dall'overlay non la toglie dal video che
è già partito. Per questo chi è appena arrivato aspetta tre secondi prima di
comparire a schermo: è il tempo in cui lo scudo e i mod intervengono. Lo sceglie
lo streamer nell'elemento Chat dell'overlay (`chatOverlay.attesa`: chi è nuovo,
tutti, nessuno; `attesaSec`, da 1 a 15). Nello Studio non aspetta nessuno.

Collaudi: `test/unita/{esordienti,tolto-dagli-schermi,vendita,vendita-cartello,scudo-vendita}.test.mjs`
e, nel browser, `scripts/verifica-tolto.mjs` (overlay e Studio),
`verifica-studio-dispositivi` (telefono), `verifica-colpi` (pagina Pew).

## Nati insieme

Un attacco sceglie il passo, i nomi e le frasi. Non sceglie quando sono nati i
suoi account: si registrano a infornate, decine in pochi minuti. È il solo
segnale che resta quando la rete sparpaglia gli arrivi e i nomi li inventa un
generatore, ed è un segnale **sul singolo**: dice chi è, non solo che c'è un
attacco.

`infornate.js` riceve un gruppo di arrivi col loro profilo e cerca chi è nato
nella stessa finestra: dieci minuti, un'ora, un giorno. Quanti ne servono non è un
numero scelto. Si suppone il caso peggiore per le persone (una su quattro
iscritta nell'ultimo mese) e si prende il primo numero che il caso produrrebbe
meno di una volta su mille gruppi. Su 4.800 gruppi di sole persone tirati a caso
ne ha sbagliato uno.

- **Dalla finestra stretta alla larga**, e chi è già spiegato esce dal conto:
  sennò cinquanta bot nati in dieci minuti tirano dentro la persona che si è
  iscritta quello stesso giorno per conto suo.
- **Chi è nato da meno di un'ora non conta.** Si è iscritto per seguirti, e la
  sua nascita è legata all'arrivo. Se molti così scrivono insieme si arriva a
  «difesa», che trattiene il messaggio e non tocca la persona.
- **Affiliati e partner non contano**: una fabbrica non ci arriva.
- **Chi è provato si toglie a qualunque livello.** Il livello decide le leve sulla
  chat; dodici bot su un canale piccolo si tolgono senza bisogno di una serrata.
- **Chi non è legato a niente non si tocca.** Un'ondata di account vecchi e
  comprati, quasi tutti senza foto e senza bio, chiude la chat e lascia i nomi
  negli attacchi. «Quasi tutti» si misura sulla lista dei follower del canale,
  quando ce n'è una abbastanza lunga.

I profili si chiedono a gruppi di cento, quando il gruppo vale la domanda:
trecento follow in mezzo minuto costano una quindicina di domande. Gli stessi
conti valgono per chi scrive per la prima volta nel canale: è l'hate-raid, che si
riconosce anche se ogni messaggio è diverso.

## A scudo spento

Lo scudo nasce spento, perché agire senza che lo streamer l'abbia chiesto non si
fa. Ma guardare non è agire: da spento segue gli arrivi come in sola
osservazione, non scrive in chat, e se arriva un attacco lo mette negli attacchi e
manda l'avviso. Acceso a metà attacco, muove le leve in quel momento e toglie
quelli già riconosciuti. Si spegne anche questo («Quando è spento guarda lo
stesso»).

## Il coro

È la firma dell'hate-raid, ed è quello che mancava del tutto: non conta chi scrive
né da quanto esiste il suo account, conta che **lo stesso messaggio esca da molte
bocche diverse** in pochi secondi. La ricerca sul fenomeno usa proprio la
somiglianza del contenuto come rilevatore principale.

Il coro **non dipende dall'elenco dei nomi**. Le tre difese in chat — nomi noti,
coro, account appena nati — stavano dietro allo stesso interruttore: chi
spegneva «nomi da bot», che è una difesa contro i follow-bot promozionali, si
portava via anche la firma dell'hate-raid, e non gliel'aveva detto nessuno. Ora
ogni difesa ha il suo interruttore, e il coro segue solo quello dello scudo.

La firma normalizza via accenti, link, punteggiatura e spazi doppi — gli attacchi
variano quei dettagli apposta. I messaggi corti e le parole singole **non entrano
nel confronto**: venti persone che scrivono "lol" o una emote insieme sono una
chat viva, non un attacco. Quattro bocche diverse sullo stesso messaggio lungo
entro mezzo minuto alzano l'assetto e il messaggio viene tolto, insieme a quelli
passati prima di capirlo.

**Il coro è fatto di estranei.** Una frase detta dallo streamer, da un mod o da un
abbonato, o ripetuta anche da chi qui scriveva già, è un tormentone. Prima quaranta
persone che ripetevano la frase del giorno erano un attacco, e la chat si chiudeva.
E due frasi sono la stessa se hanno in comune tre quarti delle parole: la coda a
caso in fondo non inganna più.

Chi canta nel coro va in pausa per dieci minuti; lo streamer può scegliere il ban o
di togliere solo i messaggi.

## Gli account appena nati: trattenere non è cacciare

Twitch ha una modalità «Restricted» (i messaggi di un sospetto li vedono solo i
mod) che non ha un'API. L'equivalente più vicino che un bot può fare è
trattenere: cancellare i messaggi di chi ha l'account da meno di `chatMinOre`
ore (24 di serie, 72 a «difesa», 168 a «serrata») e non è sub, VIP o mod.

Trattenere senza un'uscita però è cacciare. È successo così: un account nuovo e
legittimo scrive, il messaggio sparisce, l'avviso dice «Mod, se è ok fatelo
riscrivere». Un mod gli dice di riscrivere, lui riscrive, e sparisce di nuovo,
con un altro avviso che lo nomina davanti a tutti. Alla terza se ne va. Il
«fatelo riscrivere» prometteva una cosa che **non esisteva**: il controllo
guardava l'età dell'account a ogni messaggio, e l'età non cambia in un minuto.

Le regole adesso, per costruzione:

- **L'uscita esiste ed è in chat**, dove sono i mod quando serve: `!permetti
  nome` (mod o streamer) mette la persona fra gli esenti, la stessa lista del
  «permetti» della console. Da lì scrive sempre, e il bot lo conferma. È nel
  registro dei comandi, si può rinominare ma **non spegnere**: l'avviso la
  promette, e una promessa spenta sarebbe di nuovo il difetto. L'avviso dice il
  nome che il comando ha in quel canale.
- **L'avviso si dice una volta per persona**, non a ogni messaggio. Ripeterlo è
  spam per la chat e gogna per chi scrive. Vale anche per la sola segnalazione.
- **Un messaggio con i Bit non si tocca**, da nessuna delle tre difese: pagare è
  un fatto che un bot non produce, e cancellarlo vorrebbe dire cancellare soldi.
  Un treno di cheer tutti uguali è una festa, non un coro.
- **Il follow non esenta.** Il manuale lo prometteva, il codice non l'ha mai
  fatto, ed è giusto il codice: seguire è un clic, e i follow-bot lo fanno. Il
  manuale adesso dice il vero.
- **L'assetto stringe, non allarga.** A «osservo» la scelta dello streamer di
  trattenere diventava una semplice segnalazione. Adesso, sotto «difesa», resta
  quello che ha scelto lo streamer; se il controllo l'ha acceso l'assetto
  («allerta»), segnala.

## Il difetto che rendeva inutile metà del lavoro

Twitch ha due azioni che sembrano equivalenti e non lo sono affatto:

- **Bannare** impedisce di scrivere e di interagire. **L'account resta follower.**
- **Bloccare** lo toglie dalla lista follower e gli impedisce di seguire di nuovo.

Lo scudo bannava. Quindi dopo un attacco da mille follow-bot il canale restava
con mille follower finti in più: il numero gonfiato — che è **il danno vero** di
un follow-bot, perché il rapporto follower/spettatori conta per Affiliato e
Partner e chi arriva sul canale lo legge — non veniva toccato. L'attacco restava
a segno anche quando lo scudo aveva "funzionato".

È lo stesso motivo per cui gli strumenti di riferimento del settore
(CommanderRoot, Sery_Bot) parlano di *blocklist* e non di ban.

Ora:

- **sui follow** si blocca (`PUT /helix/users/blocks`), e il ban resta come
  ripiego se il blocco fallisce;
- **in chat** si banna, perché lì è moderazione e non pulizia della lista;
- la coda dell'ondata blocca invece di bannare, quindi ripulisce davvero.

## Pulire quello che è già dentro

La difesa in tempo reale ferma quello che arriva adesso. Non tocca chi è già nella
lista: i bot che hanno seguito prima che lo scudo fosse acceso, e quelli finiti
nelle liste pubbliche **dopo** aver seguito.

Per quelli c'è la scheda «I tuoi follower» (docs/FOLLOWER.md): la lista intera,
chi sembra un bot e perché, e la pulizia, che toglie il follow bloccando e
sbloccando e non ripiega mai sul ban. Non passa dall'esecutore dello scudo:
legge la lista con le sue pagine e il suo ritmo, e sotto attacco si mette in
pausa per lasciare le chiamate alla difesa.

Prima qui c'erano una scansione degli ultimi cento follower e una pulizia che
prendeva solo i nomi noti e ripiegava sul ban: sono state tolte.

## Un account cancellato a metà di un attacco

La fila dello scudo va al ritmo di Twitch: fra la decisione e la chiamata
possono passare minuti. Se l'account si cancella nel mezzo
(`features/cancella.js`), tre cose:

- **la fila**: `dimenticaCanale` di `enforcement.js` toglie le voci del canale
  ancora da fare (chi le aspetta riceve «l'account è stato cancellato»), toglie
  le azioni in sospeso, che stanno su disco con nomi e motivi, e riscrive il
  file subito;
- **la chiamata già partita**: ogni voce porta l'epoca del suo canale, e la
  cancellazione la fa avanzare. Quando Twitch risponde, una voce con l'epoca
  vecchia non scrive niente: né registro, né conti, né sospese;
- **chi scrive dopo**: il registro (`antibot.registra`) e l'apertura di un
  attacco (`incidenti.apri`) scrivono solo per un canale che esiste. Una
  bonifica o un orologio che arrivano tardi non riaprono niente.

Al riavvio, le azioni in sospeso di un canale che non c'è più non si
riprendono e spariscono dal file. `restiDi` conta anche la fila
(`fila_scudo`). La prova è `test/unita/scudo-cancellato.test.mjs`, con una
chiamata a Twitch tenuta sospesa a mano mentre l'account si cancella.

## Su Kick

Dal 2026-10-14 lo scudo lavora anche su Kick. Il modello è uno solo: **una
persona è (piattaforma, nome, id)**. «mario» su Twitch e «mario» su Kick sono
due persone, e anche gli id numerici si ripetono fra le due: un id di Kick dato
a Twitch colpirebbe qualcun altro. Per questo la piattaforma sta dentro ogni
pezzo, e chi agisce sceglie la leva dalla piattaforma della persona, mai dal
canale (un canale su Twitch con Kick collegato riceve persone da tutte e due).

- **Verdetti e registro**: un verdetto e una riga di Kick portano
  `piattaforma: 'kick'`; senza, sono di Twitch, come tutto quello scritto
  prima. L'esecutore (enforcement.js, `_chiama`) manda una riga di Kick alla
  moderazione di Kick (kick/api.js, `moderatoreKick`) e mai a helix. Su Kick il
  blocco non c'è: il «blocca» diventa un ban, scritto come tale.
- **Il livello è del canale, le leve della piattaforma.** Un attacco su Kick alza
  lo scudo del canale, e a scudo alzato nessun follow si festeggia, da
  qualunque piattaforma arrivi. Ma la serranda (solo follower, chat lenta,
  Shield Mode) è di Twitch e si alza solo se l'attacco tocca Twitch: l'assetto
  si segna da quali piattaforme sono arrivati i segnali (`_entra`), e se Twitch
  entra a scudo già alzato, la serranda si alza allora (`_leve`).
- **Le finestre** che contano follow e cori sono separate per piattaforma
  (`finestraDi`): due popolazioni con ritmi loro.
- **Le liste**: «kick:nome» per una persona di Kick; un nome senza prefisso è
  di Twitch, come è sempre stato.
- **Chi era coinvolto** in un attacco: la chiave è il nome per Twitch e
  «kick:nome» per Kick (incidenti.js, `chiaveCoinvolto`). La bonifica agisce su
  ognuno con la sua piattaforma.
- **Cosa resta di Twitch**: l'età dell'account e il profilo (Kick non li dice, e
  chiederli a Twitch per un nome di Kick vorrebbe dire giudicare un altro), la
  lista aggiornata dei bot e la rete condivisa (nomi di Twitch), la lista dei
  follower e il blocco (l'API di Kick non li ha), la serranda (l'API pubblica di
  Kick non ha le modalità della chat).

In chat su Kick lo scudo lavora solo col permesso di moderazione di Kick, come
l'antispam. Le prove stanno in `test/unita/scudo-kick.test.mjs` (con le
rotture) e `test/contratto/scudo-kick-console.test.mjs`.
Chi vende visualizzazioni lo riconosce anche senza: non può toglierlo, ma lo dice subito
allo streamer (docs/NOTIFICHE.md, «Quello che è fermo»).

## Permessi

Servono due scope nuovi, e chi era già collegato deve riautorizzare (la dashboard
lo segnala da sola, come per gli altri):

- `moderator:manage:chat_settings` — la serranda: chat ai soli follower, chat lenta.
- `moderator:manage:shield_mode` — lo Shield Mode di Twitch.
- `user:manage:blocked_users` — il blocco, l'unica azione che toglie il follow.

Senza, lo scudo funziona lo stesso ma con una mano legata: banna e trattiene, non
può chiudere la chat.

## La sezione «Scudo e attacchi»

Nel menu lo scudo ha un gruppo suo: **Lo scudo** (le impostazioni e lo stato
vivo), **Gli attacchi** (ogni attacco col suo rapporto, gli avvisi, gli altri
scudi), **I tuoi follower** (la lista intera, i bot trovati, la pulizia) e
**Registro** (ogni intervento, uno per riga). Gli attacchi, gli avvisi in privato
e il puntino sono descritti in docs/INCIDENTI.md; i follower in docs/FOLLOWER.md.

## Cosa si vede dalla console

`/api/antibot/console` riporta l'assetto vivo del canale, la soglia **effettiva**
calcolata per quel canale (non quella dichiarata), e quanti account sono in coda
per il ban. Il registro degli interventi include le voci nuove `assetto`, `blocco`
e `coro`.

## Il collaudo

Questa sezione ha descritto per mesi le prove di un file, `t_scudo.mjs`, che non
è mai esistito in nessun commit: tutto lo scudo non aveva una sola prova. Un
documento che promette una rete che non c'è è peggio di un documento che non la
promette, perché chi legge smette di guardare.

Le prove ora ci sono, stanno in `test/unita/scudo.test.mjs` e girano dentro
`npm test`. Coprono i casi che contano, e in particolare i due che si somigliano
e vanno distinti:

- un'ondata a passo regolare viene riconosciuta come macchina, anche col passo
  che balla del 40%;
- un'ondata così veloce da stare dentro pochi millisecondi pure — era l'unica
  che passava;
- **duemila ondate di gente vera non vengono toccate** (soglia: sotto lo 0,5%);
- sotto i quindici follow la risposta è «non lo so ancora», non «no»;
- sotto attacco l'assetto sale, serranda e Shield Mode si alzano, e **tutta**
  l'ondata finisce bloccata, primo compreso;
- un picco irregolare di gente vera alza la serranda e **non tocca nessuno**;
- al rientro si riapre solo ciò che aveva chiuso lui;
- un coro di quattro account identici alza l'assetto e il messaggio sparisce;
- venti persone che scrivono «lol», o «w andry», non alzano niente;
- la firma resiste ad accenti, link e punteggiatura cambiati;
- il coro funziona anche con l'elenco dei nomi spento;
- un follow-bot viene **bloccato**, mentre in chat si banna;
- la pulizia in prova non tocca niente, quella vera prende i due bot e **non**
  sfiora né i fan veri né Nightbot;
- un inciampo di rete non spegne per sempre il controllo di un account.

Ogni prova è stata vista rossa rompendo il codice sotto: sedici rotture, sedici
rossi. Due prove erano cieche alla prima stesura e sono state riscritte.

## Fonti

- [Twitch — Update Shield Mode Status](https://dev.twitch.tv/docs/api/reference)
- [Twitch — Moderating Twitch Chatrooms](https://dev.twitch.tv/docs/chat/moderation/)
- [Twitch — API Concepts (rate limit)](https://dev.twitch.tv/docs/api/guide)
- [Hate Raids on Twitch: Echoes of the Past, New Modalities](https://arxiv.org/pdf/2301.03946)
- [Hate Raids on Twitch: Understanding Real-Time Human-Bot Coordination](https://arxiv.org/pdf/2305.16248)
