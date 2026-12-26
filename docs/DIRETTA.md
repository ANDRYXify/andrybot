<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# La diretta dal dispositivo: il server fa solo da tramite

Prende il posto dello Studio Web spento (docs/STUDIO.md), che non si riaccende:
il suo difetto era nel disegno. Le sezioni che seguono sono il piano intero;
«La beta» dice cosa ne è già codice e in uso.

## Perché lo Studio laggava

1. Il video si codificava **due volte**: nel browser (`MediaRecorder`, quasi
   sempre senza la scheda video) e di nuovo sul server (`libx264`).
2. La seconda codifica girava **sul server del bot**: 2–4 core per uno streamer
   in 1080p60, rubati alla chat, agli alert e al cervello.
3. Il trasporto non si adattava: bitrate fisso, tempi ricostruiti, ritardo che
   si accumulava fino agli scatti.
4. La scena si disegnava sul filo principale della pagina, che il browser
   rallenta appena la scheda non è davanti.

## L'invariante

**Tutto il lavoro sul video lo fa il dispositivo. Il server non decodifica e non
codifica mai: riceve pacchetti già pronti, li tiene pochi secondi e ne manda
una copia a ogni piattaforma.** L'unica cosa che il server tocca sono i tempi
dei pacchetti, per cucire la diretta quando il dispositivo sparisce.

| sul dispositivo | sul server |
|---|---|
| cattura (schermo, camera, microfono, audio di sistema dove si può) | autentica la diretta |
| composizione della scena con i nostri overlay, fuori dal filo della pagina | tiene un margine di 1–8 secondi (di serie 3, «Il margine») |
| codifica H.264 con la scheda video (WebCodecs), AAC per l'audio | copia i pacchetti verso Twitch, Kick, YouTube |
| scelta della qualità secondo la rete | riscrive i tempi quando cuce |
| il fermo immagine e il silenzio, codificati prima di partire | conta la banda e la fa rispettare |

## Le disconnessioni

Il dispositivo, **prima di andare in onda**, codifica con lo stesso codificatore
della diretta un giro breve dell'immagine scelta dallo streamer (o l'ultimo
fotogramma, per il fermo immagine) e qualche secondo di silenzio, e li manda al
server. Stesso codificatore vuol dire stessi parametri: il server li può
alternare alla diretta senza ricodificare niente.

- **La rete cala:** il dispositivo scende di qualità da solo (4K, 1440p, 1080p,
  720p) e risale quando la rete torna; ogni cambio parte da un fotogramma chiave.
- **La rete è quasi ferma:** il dispositivo manda solo l'audio; il server lo
  cuce al giro dell'immagine. In onda: l'immagine e la voce dello streamer.
- **Il dispositivo sparisce:** il server manda il giro dell'immagine e il
  silenzio (o la scritta «torno subito»). La diretta non cade, i follower non
  ricevono un secondo «è in diretta», il VOD resta uno.
- **Torna:** riprende dal primo fotogramma chiave nuovo.
- **Non torna:** dopo il tempo scelto dallo streamer (per esempio 10 minuti) la
  diretta si chiude davvero.
- **Il bot si aggiorna:** il server non si riavvia mentre una diretta dallo
  Studio è in corso (conta da quando parte, verso qualunque destinazione), e
  nei pochi secondi del cambio lo Studio non ne fa partire una nuova: riprova
  da solo. La pagina dello Studio in diretta non si ricarica mai da sola; se
  la si aggiorna a mano, la diretta resta in onda con la scritta di riserva e
  «Riprendi la diretta» la riprende senza interruzioni. Vedi `AGGIORNARE.md`.

## Finire

Una piattaforma distingue chi ha finito da chi è caduto da una cosa sola: chi ha
finito lo dice. Il saluto sono due messaggi in fondo al flusso (`FCUnpublish` e
`deleteStream`, gli stessi di OBS). Senza, Twitch tiene il canale acceso con la
sua schermata «torna subito» e aspetta che torniamo.

| come finisce | la coda | il saluto |
|---|---|---|
| «Ferma diretta», o l'app chiusa | esce tutta | sì |
| il segnale non torna nel tempo scelto | esce tutta | sì |
| il server si riavvia, un guasto, una codifica che prende il posto di un'altra | si butta | no |

Nelle fini non volute il silenzio serve: la piattaforma tiene la stessa diretta
per chi riparte, senza un secondo «è in diretta».

**Il saluto aspetta la linea.** Premendo «Ferma diretta» escono insieme tutti i secondi
del margine, e il saluto sta in fondo: su una linea di casa ci mette qualche
secondo. La connessione si chiude quando la piattaforma ha letto tutto e chiude
lei. Ci si arrende se per cinque secondi non passa un byte, o dopo venti
(`CONGEDO`). Una volta il tempo era fisso, un secondo e mezzo: chi aveva la linea
stretta a ogni fine passava per caduto.

- **Chi riparte subito** aspetta che la diretta di prima abbia salutato: la
  chiave è la stessa, e quel saluto spegnerebbe quella nuova.
- **Chi chiude l'app** la vede sparire subito; il programma resta il tempo di
  salutare e di scrivere la registrazione, poi se ne va.
- **Sul server** saluta ffmpeg, una piattaforma per volta e nell'ordine
  dell'elenco. Twitch sta davanti, e una che tace si lascia dopo dieci secondi
  (`MUTA_S`): se no il saluto delle altre resterebbe dietro al suo silenzio.

## Quanto pesa sul server (16 GB)

Per ogni streamer in diretta: un buffer di qualche MB, il giro dell'immagine
(pochi MB), e una copia verso ogni piattaforma (`ffmpeg -c copy`, che non
decodifica: circa 30 MB e una frazione di core ciascuna). Tre piattaforme fanno
circa 120 MB a streamer. La memoria non è il limite.

**Il limite è la banda in uscita**: ogni piattaforma è una copia intera del
flusso. Tre piattaforme a 8 Mbps sono 24 Mbps per streamer, circa 11 GB l'ora.
Per questo la classe `diretta` dello scudo delle risorse (docs/RISORSE.md) non
conta i lavori ma la banda: entra una diretta nuova solo se la banda dichiarata
del server, meno una riserva per sito e bot, la regge. Una diretta già in onda
non si taglia mai: tagliarla è il danno peggiore che si possa fare.

## Le strade

1. **Dal browser, tramite SocialBot.** Nessuna installazione. Il browser non può
   aprire un RTMP verso le piattaforme, quindi passa sempre dal server.
2. **Da OBS o da OSify, diretto alle piattaforme.** Il server non c'entra; il
   multistream lo fa il dispositivo, ma la banda in uscita da casa è una copia
   per piattaforma: va bene con un upload grande e stabile.
3. **Da OBS o da OSify, tramite SocialBot.** Una sola copia in uscita da casa,
   multistream e immagine di riserva dal server. Richiede di aprire una porta
   in più (RTMP o SRT) accanto a Caddy: è una decisione di esposizione da
   prendere apposta, non un dettaglio.

## La beta: la prima versione che si usa

**Chi entra.** Chi preme «Voglio provarlo per primo» entra subito: lo Studio si
apre per lui e solo per lui (`STUDIO_BETA=0` nell'ambiente chiude la beta a
tutti). Durante la beta non serve un piano a pagamento. Il permesso di Twitch
per la chiave di trasmissione si chiede solo a chi è nella beta.

**Il banco resta quello che c'è.** Scene, sorgenti, mixer e misuratori dello
Studio esistono già: cambia solo la parte che faceva laggare, cioè la codifica e
il trasporto.

**Il dispositivo** prende la tela della scena e l'uscita del mixer e le codifica
con WebCodecs: H.264 con la scheda video, un fotogramma chiave ogni 2 secondi;
AAC dove il browser lo sa fare (Chrome ed Edge su Windows e macOS), Opus dove no
(Linux, Firefox). Manda i pacchetti già pronti a lotti, in ordine, e se una
richiesta fallisce la ripete senza perdere il posto.

**Il server** scrive i pacchetti in un flusso Matroska e lo passa a un ffmpeg
che copia il video così com'è (`-c:v copy`) verso tutte le destinazioni insieme
(`-f tee`): non decodifica e non ricodifica mai il video. L'unica eccezione è
l'audio Opus, che le piattaforme non accettano: lo converte in AAC, e costa
pochi punti di un core. Il video lo deve codificare il dispositivo: un browser
che non sa fare H.264 (per esempio Chromium senza codec proprietari) se lo sente
dire prima di partire, non dopo.

**La riserva.** Prima di andare in onda il dispositivo codifica, con lo stesso
codificatore, due secondi dell'immagine «torno subito» e un secondo di silenzio,
e li consegna al server. Se il video si ferma ma l'audio no, il server mette in
onda l'immagine con la voce; se si ferma tutto, l'immagine e il silenzio,
ricuciti nel tempo così che la diretta non cada. Al ritorno riprende dal primo
fotogramma chiave. Dopo il tempo scelto dallo streamer senza segnale (10 minuti
di serie) la diretta si chiude.

**Ritardo, scatti e riserva: un orologio solo.** Una diretta di prova in
720p30 partiva «super in ritardo», scattava e cadeva spesso su «torno subito».
Le cause erano nel codice, e ognuna ha la sua regola:
- **Un fotogramma chiave ogni 2 secondi**, contato sui fotogrammi codificati.
  Prima lo si chiedeva solo al primo fotogramma: il codificatore software di
  Chrome su Linux ne fa da sé uno ogni 0,85 secondi circa, quelli con la scheda
  video di Windows e macOS non lo garantiscono. Le piattaforme tagliano i
  segmenti solo lì: senza chiavi chi guarda aspetta, e il server, che dopo la
  riserva riprende solo da una chiave, restava in riserva.
- **Un orologio solo, quello dell'audio**, che gira anche con la scheda non in
  vista. A ogni suo battito di fotogramma si disegna la tela in onda e si
  codifica proprio quel disegno: prima la tela si disegnava col ciclo dello
  schermo e si prendeva col battito dell'audio, due orologi che facevano
  doppioni e salti. Con la diretta accesa il ciclo dello schermo non ridisegna
  più la tela in onda.
- **La spedizione batte sullo stesso orologio**, ogni 200 ms di diretta, e così
  il giro della qualità. Con la scheda nascosta i timer del browser si
  strozzano (un secondo, poi un minuto): i pacchetti arrivavano a blocchi e il
  server metteva la riserva.
- **Il server chiede la chiave** quando ne aspetta una (`chiave: true` nella
  risposta ai pacchetti), e il dispositivo la fa sul fotogramma dopo.
- **Un pacchetto scartato non conta come arrivato**: prima un fotogramma senza
  chiave fermava la riserva senza far ripartire il video, e restava un
  fotogramma fermo.
- **Al rientro un pacchetto rimasto in coda si scarta** se il suo tempo l'ha
  già coperto la riserva. Prima spostava in avanti tutto l'orologio della
  diretta della durata del buco, e ogni buco restava in piattaforma come ritardo
  in più. (Con il margine, sezione qui sotto, la soglia di 2 secondi,
  `ARRETRATO_MS`, non c'è più: si scarta esattamente quello che la riserva ha
  già coperto.)

Le prove: `test/unita/diretta.test.mjs` e `diretta-dispositivo.test.mjs`
(codificatore e orologio finti), e `diretta-chrome.test.mjs` con Chrome vero,
che misura anche le chiavi nel flusso arrivato. Ognuna rotta apposta va rossa.

**Un mittente alla volta, e la ripresa.** Ogni avvio dà un *turno*: i
pacchetti e la riserva viaggiano col loro turno, e quelli di un turno vecchio
ricevono «altrove» (409). Così una pagina ricaricata, o aperta in un'altra
finestra, non si mescola mai con quella di prima: l'ultima che parte è l'unica
che trasmette, e la vecchia si ferma da sé e lo dice. Se la codifica è la
stessa (stessa avcC, stesso audio, stesse misure e fotogrammi) la finestra
nuova **riprende la stessa diretta**: nessun ffmpeg nuovo, le piattaforme non
vedono interruzioni. Il dispositivo nuovo ha un orologio che riparte da capo,
quindi il server lo aggancia di nuovo all'orologio d'uscita sul suo primo
fotogramma chiave; fino ad allora va in onda la riserva, anche per l'audio. Se
la codifica è diversa, il flusso già annunciato alle piattaforme non la
potrebbe portare: la diretta di prima si chiude e ne parte una nuova. «Ferma»
chiude solo se la finestra è ancora quella che trasmette; dal pannello si può
chiudere anche una diretta rimasta in onda senza nessuno.

**Le destinazioni.** Twitch e Kick con la chiave presa dalle loro API al
momento di partire (resta sul server e non si salva): su Kick col permesso
`streamkey:read`, chiesto solo a chi ha lo Studio e tenuto quando ricollega.
YouTube e ogni altro servizio RTMP con l'indirizzo e la chiave che lo
streamer incolla una volta: salvati cifrati, mai rimandati al browser, si
cambiano o si tolgono. Ogni destinazione si accende o si spegne prima di
partire; se una cade, le altre continuano.

**Lo scudo.** La diretta è la classe `diretta` dello scudo delle risorse: entra
solo col verde e solo se la banda dichiarata del server la regge
(`DIRETTA_BANDA_MBPS`, di serie 300); una diretta in onda non si taglia mai.
Il server controlla anche che il dispositivo non mandi più di quanto ha
dichiarato: chi supera il tetto viene fermato, perché la banda è di tutti.

**OSify.** Se fra i dispositivi audio compaiono i canali di OSify (Gioco, Voce,
Musica), lo Studio lo riconosce e li mette da sé nel mixer: l'audio del gioco
arriva dal suo canale anche su Linux, dove il browser da solo non lo prende.

**Cosa NON c'è ancora nella beta:** la cattura della scena dall'Overlay Studio
come pagina (si usa il banco dello Studio con l'overlay come sorgente), più
qualità diverse per piattaforma, la traccia audio separata per i VOD di Twitch,
OBS comandato da SocialBot.

## Il margine: un intoppo non è un «torno subito»

Chiesto così (novembre 2026): «lo Studio web continua a non funzionare come
dovrebbe: continua a esserci "torno subito" quando c'è la live, che va a scatti
e si blocca ogni tre per due».

**Il difetto, nel modello.** L'invariante qui sopra dice «tiene un buffer di
2–4 secondi»; il codice non lo teneva. Il server mandava ogni pacchetto alle
piattaforme nell'istante in cui arrivava, e se una traccia taceva per 1,5
secondi (`ATTESA_RISERVA_MS`) metteva la riserva; al ritorno buttava i pacchetti
più di 2 secondi indietro e aspettava una chiave. Quindi **ogni intoppo più lungo
di un secondo e mezzo**, sulla linea di casa (in caricamento, a linea quasi
piena, i ritardi salgono di secondi) o sul server (il processo del bot fermo un
attimo), **diventava qualche secondo di «torno subito» e un pezzo di diretta
perso**. OBS, nello stesso intoppo, non mostra niente: la piattaforma aspetta.

**Il modello.**

- **Il margine** (`margine`, di serie 3 secondi, lo streamer lo sceglie da 1 a
  8 nella scheda dello Studio: «più margine, più ritardo, meno intoppi»). Il
  server tiene i pacchetti che arrivano in una coda per traccia e li **manda
  alle piattaforme quando l'orologio d'uscita arriva al loro tempo più il
  margine**. L'orologio d'uscita resta quello del server, agganciato al primo
  fotogramma chiave.
- **La riserva entra solo quando il margine è vuoto**: al momento di mandare,
  una traccia non ha niente di pronto e il suo ultimo pacchetto mandato è più
  indietro di un passo (un fotogramma, un blocco audio) del tempo che tocca
  adesso. Un intoppo più corto del margine **non si vede**: chi guarda vede la
  diretta intera, col margine di ritardo.
- **Solo audio, voluto dal dispositivo** (la rete è quasi ferma): non c'è più
  video in coda mentre l'audio c'è, e la riserva del video entra nel tempo
  giusto, come prima.
- **Al ritorno** il video riprende da un fotogramma chiave (lo si chiede al
  dispositivo come prima); un pacchetto il cui tempo è già passato (già coperto
  dalla riserva) si scarta, senza spostare l'orologio.
- **Il server fermo un attimo** (il suo processo occupato) non è un intoppo
  della diretta: al risveglio manda tutto quello che nel frattempo è diventato
  pronto, nell'ordine, coi suoi tempi.
- **La coda ha un tetto** di memoria (`CODA_MAX_BYTE` vale anche qui): oltre,
  la diretta si chiude con un motivo detto, mai la memoria del server.
- **Si vede perché.** Ogni volta che la riserva entra, la diretta lo conta, con
  quanto è durata e di chi era il buco: dalla linea (non arrivava niente), dal
  server (il suo ciclo era fermo: `monitorEventLoopDelay`), dal dispositivo
  (solo audio voluto). Lo Studio lo mostra nella sua barra della salute, con
  parole semplici, e il ritardo d'invio misurato dal dispositivo.

**Dal browser.**

- Una spedizione non resta appesa: ogni invio ha un tempo massimo (5 secondi),
  poi si riprova lo stesso lotto (stesso numero: il server scarta i doppioni).
- Un lotto più grande di quanto il server accetta (`413`) si divide in due e si
  riprova, invece di riprovare per sempre lo stesso.
- Un accesso scaduto o da riconfermare (`401`, o la sessione chiusa per
  anomalia) **non si riprova all'infinito**: lo Studio lo dice («la diretta
  continua con la riserva: rientra e premi Riprendi») e si ferma; la diretta sul
  server resta, come per una pagina ricaricata.

**Garanzie** (rotte apposta, devono andare rosse):

- un buco più corto del margine non mette nemmeno un fotogramma di riserva, e
  tutti i pacchetti arrivano alle piattaforme, nell'ordine;
- un buco più lungo del margine mette la riserva, e il ritorno riparte da una
  chiave senza spostare l'orologio;
- il server fermo per 2 secondi (orologio che salta) non mette la riserva se i
  pacchetti erano arrivati;
- un invio appeso si riprova; un `413` si divide; un `401` ferma e lo dice.

### Le scelte fatte

Quello che il modello qui sopra non diceva, deciso prima del codice.

- **I tempi.** Ogni pacchetto ha il suo tempo di diretta `ms` (quello del
  dispositivo agganciato all'orologio d'uscita, come prima) e il suo
  *ritardo d'arrivo* `λ = orologio all'arrivo − ms`. Ogni traccia ha un
  *ritardo di base* `b`: il pacchetto esce quando `orologio ≥ ms + b +
  margine`, e «il tempo che tocca adesso» è `tocca = orologio − margine − b`.
  All'aggancio `b = 0` (il fotogramma chiave dell'aggancio ha `λ = 0` per
  definizione).
- **La deriva degli orologi.** L'orologio del dispositivo (e quello della sua
  scheda audio, che conta i campioni) non va alla stessa velocità di quello del
  server: decine di parti per milione, cioè qualche decimo di secondo l'ora.
  Con `b` fisso, in una diretta lunga la deriva si mangerebbe il margine e
  l'audio finirebbe in riserva per sempre. Quindi `b` **segue il pacchetto più
  puntuale dell'ultimo mezzo minuto** (il `λ` più piccolo, per traccia), ma
  **al più di 1 ms per secondo** (0,1%): dieci volte la deriva peggiore, così la
  segue tutta; e un intoppo di qualche secondo lo sposta di qualche
  millisecondo, così il margine non si «adatta» agli intoppi. Non è una
  statistica: è il ritardo minimo della linea, misurato.
- **Quando entra la riserva** (per traccia, al momento di mandare):
  - *la coda è vuota* e l'ultimo pacchetto mandato è più indietro di un passo
    del tempo che tocca: il margine è finito, entra la riserva. Il passo è
    quello del modello: un fotogramma, un blocco audio;
  - *la coda non è vuota ma il prossimo pacchetto è avanti* (un buco nei tempi
    del dispositivo, non della linea): per l'audio entra la riserva come sopra;
    per il **video solo se il buco è più lungo di un secondo**
    (`SALTO_VIDEO_MS`). Il dispositivo salta un fotogramma quando il suo
    codificatore è indietro, o la pagina si inceppa un attimo: con la regola
    del passo ogni scatto diventerebbe un lampo di «torno subito» e una
    ripartenza da chiave. Sotto il secondo chi guarda vede un fotogramma fermo,
    come in OBS; sopra, la scritta dice la verità. La riserva comincia comunque
    subito dopo l'ultimo fotogramma vero, così i tempi non hanno buchi.
    Prima del primo pacchetto di una traccia il buco si misura **dall'aggancio**,
    non da un passo prima: il ritmo dell'audio rispetto alla chiave d'aggancio è
    qualunque dentro un passo, e il blocco appena prima della chiave si scarta
    (la diretta comincia da lei). Misurato da un passo prima, un audio regolare
    che partiva fra mezzo passo e un passo dopo la chiave sembrava un buco: 20 ms
    di riserva e una «riserva del dispositivo» nel conto, a molte partenze. Un
    audio che parte davvero tardi resta un buco del dispositivo.
- **Il server fermo un attimo.** Il fermo si misura col giro stesso del
  tramite (ogni 100 ms): se un giro arriva tardi di più di un giro, il server
  era sordo da quando il giro doveva arrivare. È ciò che misura
  `monitorEventLoopDelay`, ma sullo stesso orologio che decide la riserva e
  nello stesso istante (il timer di `monitorEventLoopDelay` può scattare dopo
  il nostro giro, e la decisione verrebbe presa senza saperlo). Chiunque guardi
  il tempo (il giro o un pacchetto che arriva) e trovi il giro in ritardo
  registra il fermo. La regola: **il margine si conta sul tempo in cui il server
  ascoltava**. Una traccia a coda vuota entra in riserva solo se la linea ha
  avuto un margine intero di tempo sveglio per consegnare il pacchetto che
  manca; il tempo sordo non si conta. I pacchetti pronti escono comunque
  all'istante, coi loro tempi (al risveglio: tutti insieme).
- **Di chi era il buco.** Ogni volta che la riserva entra comincia un
  *episodio*, che finisce quando tutte le tracce sono tornate vere; la sua
  durata è il tempo di diretta coperto dalla riserva. La causa si decide
  all'inizio: **server** se nella finestra in cui il pacchetto mancante doveva
  arrivare il server è stato sordo (anche se il margine si conta senza quel
  tempo, è il fermo che ha fatto accumulare l'arretrato al dispositivo);
  altrimenti **dispositivo** se l'altra traccia arriva (solo audio voluto, il
  codificatore fermo) o se il buco è nei tempi del dispositivo; altrimenti
  **linea**. Una ripresa (pagina ricaricata) durante un episodio lo fa del
  dispositivo.
- **La chiave si chiede quando serve davvero**: la risposta ai pacchetti dice
  `chiave: true` se il video aspetta una chiave e in coda non ce n'è già una
  utile. Prima, con la riserva in onda, ogni lotto chiedeva una chiave.
- **Il margine è della diretta.** Si sceglie prima di partire (1–8 secondi,
  di serie 3) e resta quello finché la diretta dura: una ripresa con un
  margine diverso tiene quello di prima (cambiarlo a metà sarebbe uno scatto o
  un fermo per chi guarda), e lo Studio lo dice. Il server lo normalizza:
  un valore che non è un numero vale 3, gli altri si arrotondano e si tengono
  fra 1 e 8.
- **Il tetto.** `CODA_MAX_BYTE` (16 MB) vale per la coda del margine: al
  massimo del bitrate (12 Mbps) e del margine (8 s) la coda tiene 12 MB. Oltre,
  il dispositivo sta mandando più avanti del tempo vero, e la diretta si chiude
  con il motivo `coda`.
- **Alla fine** («Ferma», il bot che si spegne, la diretta sostituita) la coda
  esce tutta prima di chiudere: chi guarda vede la diretta fino all'ultimo
  secondo mandato. Se si chiude perché si manda troppo, la coda si butta.
- **Dal browser.** Il tempo massimo di un invio lo controlla anche il battito
  dell'audio (come la spedizione), perché a scheda nascosta il timer del
  browser si strozza. Il numero del lotto si consuma solo quando il server lo
  ha preso: un lotto riprovato ha lo stesso numero, e dividendo un `413` la
  prima metà tiene il numero che il server non ha mai accettato. Il taglio non
  separa un audio dal suo gemello del VOD. Un pacchetto solo più grande di
  quanto il server accetta (8 MB: impossibile coi bitrate dello Studio) si
  lascia, invece di bloccare la diretta. Un `401` ferma la diretta di questa
  finestra senza chiuderla sul server; lo Studio dice di rientrare e, mentre
  lo dice o è in diretta, la pagina non si sposta da sola sull'ingresso (lo
  farebbe qualunque richiesta del pannello): si rientra col tasto.
- **Quanto ritardo in più.** Chi guarda vede la diretta in ritardo di un
  margine in più rispetto a prima (di serie 3 secondi; la base del ritardo, il
  passo di 200 ms della spedizione e la rete, c'era già). La barra della salute
  mostra quanto margine è pieno adesso e le riserve con la loro causa.

## Una piattaforma lenta è un problema suo

«Funziona, ma si blocca la live ogni tre per due» (dicembre 2026). Due difetti,
riprodotti prima di correggerli.

- **Le destinazioni erano in fila.** Il `tee` di ffmpeg scrive a una
  destinazione dopo l'altra: se la seconda smette di leggere, appena il tubo è
  pieno si ferma tutto. Misurato con due ricevitori e 6 Mbps: congelata una,
  l'altra andava a zero dopo cinque secondi e ripartiva solo con lei. Ora ognuna
  ha la sua coda e il suo filo (`use_fifo`). A coda piena si scarta solo per lei.
  Se cade si ricollega da sola ogni due secondi, da un fotogramma chiave; dopo
  mezzo minuto senza risposta è caduta (`stati[].riprova` dice il mentre).
- **Il recupero passava per abuso.** Il tetto dei byte guardava gli ultimi dieci
  secondi: dopo sei secondi di linea ferma l'arretrato arrivava insieme, la media
  superava il tetto e il server chiudeva la diretta (`troppo`). Ora il tetto conta
  anche il tempo in cui non arrivava niente.

Con una destinazione sola il primo difetto non c'entra.

## Beta, e il diario tecnico

La diretta da SocialBot era in pre-alpha fino al 25 dicembre 2026; ora è in beta:
funziona, ma può ancora bloccarsi, e lo diciamo dove la si accende, nella scheda
Studio (`studioFaseHtml`), nella guida e nella vetrina. OSify resta in pre-alpha.

Per capire i blocchi ogni diretta tiene un diario (`DIARIO` in app.js, salvato da
`src/features/app-studio.js`): inizio, un battito ogni mezzo minuto, fine col suo
motivo, le misure (qualità, fotogrammi saltati, riserve per causa, scheda video,
sistema) e i fatti in ordine (`riserva`, `riprova`, `tornata`, `caduta`,
`qualita`, `codificatore`) col secondo in cui sono successi. Anche una partenza
fallita lascia la sua riga («non-partita» e il motivo).

Il server non si fida di quello che arriva: i fatti sono solo codici da un elenco,
le piattaforme diventano `twitch`, `kick` o `altra` (il nome di una destinazione
lo sceglie lo streamer), il testo libero si butta. Niente video, audio, chat,
titoli, chiavi o indirizzi. Dopo 90 giorni sparisce (`pulisci`). Lo legge l'admin
in «SocialBot Studio: dirette e beta».

Finita una diretta di almeno un minuto si chiede «Com'è andata?»: un tocco, e due
parole se è andata male. Chi non risponde se lo ritrova prima della diretta dopo;
può chiudere e partire lo stesso.

## L'app per il computer (beta)

Lo stesso Studio in una finestra sua, e il video che va dal computer alle
piattaforme senza passare dal server. Il codice sta in `app/`.

- **Una pagina sola.** L'app apre il pannello vero. La pagina parla col guscio da
  una porta stretta (`window.socialbotApp`), e solo per `/api/diretta/avvio`,
  `pacchi`, `riserva`, `stato` e `fine` (`viaDiretta` in app.js).
- **Un tramite solo.** Nel processo principale gira lo stesso `creaTramite` del
  server, con `creaUscitaRtmp` al posto di ffmpeg: margine, riserva e stato per
  piattaforma sono gli stessi, e niente ffmpeg da distribuire.
- **Le chiavi non passano dalla pagina.** Le chiede il processo principale a
  `/api/app/chiavi` col gettone del computer, passano dagli stessi controlli
  dell'avvio (`destinazioniPer`) e restano in memoria finché dura la diretta.
- **Si entra nella finestra dell'app**, con passkey, password o codice per mail
  sulla pagina `/ingresso` del sito. Appena la sessione è aperta l'app chiede il
  suo gettone con quella (`abbinaQui`) e apre lo Studio. Chi non è nella beta lo
  legge lì, col tasto per il modulo.
- **Con Twitch, Kick, YouTube e Discord si passa dal browser**, dove si è già
  dentro; e così la passkey su macOS, che a un'app non firmata il sistema non la
  dà. È l'abbinamento delle app da computer (RFC 8252 con PKCE): l'app apre
  `/app/collega` nel browser vero, dove passkey e seconda prova funzionano; il
  codice torna su `127.0.0.1`, vale un minuto e una volta, e senza il segreto
  dell'app non serve a niente. Del gettone teniamo l'impronta.
- **Si sceglie la strada.** Dritto dal computer serve una copia del video per
  piattaforma, e se salta internet a casa salta la diretta. Passando dal server
  se ne manda una sola e «Torno subito» resta in onda.
- **Si entra dal modulo** nella scheda Studio. Uscendo dalla beta tutti i computer
  si scollegano.
- **I menu sono quelli del sistema**: pannelli, impostazioni, diretta,
  registrazione, cartella dei video, permessi, cambio di canale. La finestra
  torna dov'era e com'era, se quello schermo c'è ancora (`app/posto.js`).
- **I permessi si chiedono all'inizio, tutti insieme** (`app/permessi.js`): su
  macOS fotocamera, microfono, audio del computer e schermo, con lo stato di
  ognuno e il tasto per la pagina giusta delle Impostazioni; su Windows i due
  interruttori della privacy. Il permesso dello schermo vale dal riavvio
  dell'app: c'è il tasto. Senza certificato il Mac può richiederli a ogni
  versione nuova, e un permesso vecchio può sembrare acceso e non valere: in
  quel caso si azzera quello di quest'app, e solo quello. La domanda sull'audio
  del computer resta aperta un minuto e intanto il Mac tiene fermo tutto l'audio
  dell'app: si aspetta, e chi non risponde non ha detto di no, può richiederlo.
- **Quello che era acceso si riaccende**: fotocamera, microfono, schermo e
  applicazioni della volta prima. Si spegne da Impostazioni, App.
- **La bolla di sicurezza si apre da sola** quando si va in onda
  ([BOLLA.md](BOLLA.md)).
- **La finestra è chiusa.** Dentro gira solo il nostro sito: gli altri si aprono
  nel browser. La pagina non ha Node, e il gettone sul disco è
  cifrato dal sistema (se il sistema non sa farlo, resta in memoria).
- **Come esce.** `.github/workflows/app.yml` fa girare `app/prova.mjs` e il
  pacchetto su Windows e macOS veri. Con una versione nuova in
  `app/package.json`, su main nasce la pagina di scarico. Il sito guarda quella
  pagina ogni venti minuti (`features/app-rilasci.js`) e offre la versione più
  alta che ha tutti e due i pacchetti. Per ritirarne
  una basta togliere la sua pagina. `src/app-pubblicata.json` serve solo se GitHub
  non risponde. A mano: `cd app && npm ci && npm run avvia`.
- **Non è firmata** con un certificato a pagamento: Windows mostra SmartScreen e
  macOS chiede di aprirla da Impostazioni, Privacy e sicurezza. Il modulo lo dice
  prima dello scarico.
- **Sul Mac ha una firma nostra**, sempre uguale (`app/firma.cjs`), se nei segreti di
  GitHub c'è `FIRMA_APP`: `app/crea-firma.sh` crea la chiave e ce la mette, una volta
  sola e dal Mac di chi pubblica. Così il sistema riconosce la stessa app da una
  versione all'altra e i permessi restano. Senza il segreto il pacchetto esce lo
  stesso, e i permessi tornano a ogni versione. Se la chiave si perde se ne fa
  un'altra, e i permessi si ridanno una volta.

### Aggiornarsi

Dalla 0.5 l'app si aggiorna da sola (`app/aggiorna.js`). L'aggiornatore di Electron
sul Mac pretende la firma di Apple, che non abbiamo: lo scambio lo facciamo noi.

1. Guarda **appena entra**, poi ogni ora, e un minuto dopo la fine di ogni diretta. Chiede a `/api/app/versione?sistema=…`, che oltre alla
   versione dice dove sta il pacchetto, quanto pesa e la sua impronta (quella che GitHub
   scrive quando il file finisce di salire).
2. Scarica solo dai rilasci di questo progetto, solo una versione più alta, **mai in
   diretta e mai mentre si registra**: se la diretta comincia lo scarico si ferma, e
   dopo riprende da dov'era. L'impronta si controlla sul file intero.
3. Si scambia mentre l'app si chiude. Su **Windows** parte l'installatore in silenzio
   (`--updated /S`), con l'impronta ricontrollata un attimo prima. Sul **Mac** la nuova si
   tira fuori dal pacchetto con calma, si guarda che versione, nome e firma tornino, e
   alla chiusura restano due nomi da cambiare: se il secondo non riesce torna il primo.
4. Se non si può (l'app aperta dal disco dello scarico, un Mac che non lo permette, uno
   scambio andato male) lo dice, e un tasto apre il pacchetto già scaricato. Una versione
   che non è riuscita a mettersi non si ritenta da sola: a mano sì.

Chi trasmette sceglie: da sola quando chiude (di serie), avvisami e decido io, non
cercarla. Lo stato sta nella scheda App, nella campanella e in «Aiuto → Cerca
aggiornamenti». Un rilascio ritirato smette di essere offerto, e il pacchetto già
scaricato si butta.

Prove: `test/unita/app-aggiorna.test.mjs`; il giro nell'app vera in `app/prova.mjs`; lo
scambio col pacchetto vero, su Windows e macOS di GitHub, in `app/prova-aggiorna.mjs`.

### Tutto SocialBot in una finestra

L'app non è solo la diretta: dentro c'è tutto il pannello. Le schede sono le
stesse del sito, con lo stesso codice; cambia quello che sta attorno
(`js/app-guscio.js`, `app-guscio.css`), che esiste solo dentro l'app.

- **Una barra a lato, una voce per gruppo.** Lo Studio in cima, poi le tue voci
  con la stella, poi i gruppi del menù nell'ordine che hai scelto. Una voce
  riapre la scheda di quel gruppo dov'eri rimasto. Le sue schede stanno in riga
  in alto. Nessuna sezione compare due volte.
- **Si arriva sempre a tutte.** Se la finestra è bassa la barra scorre, coi nomi
  interi: i bordi sfumano dalla parte dove c'è altro e una freccia in fondo ci
  porta. Le sole icone sono una scelta di chi le vuole, dal tasto destro.
- **I riquadri usano la finestra** (`js/app-bacheca.js`). Una, due o tre colonne
  secondo la larghezza, ognuno nella più corta. Da quando tocchi la pagina le
  colonne non cambiano più: aprire un riquadro sposta solo quelli sotto di lui.
  Uno con `data-intera` prende tutta la riga. «Come funziona» è un tasto accanto
  alla descrizione e si apre sopra la pagina.
- **La diretta resta sott'occhio.** In onda o in registrazione, dalle altre
  schede vedi un'anteprima piccola con il tempo, la scena e il microfono. La
  barra di stato dello Studio resta in fondo a tutte le schede: è la stessa, non
  una copia.
- **La ricerca sa cosa serve adesso** (`appAdesso()`). In cima propone la scheda
  dove di solito vai da lì, poi quello che si può fare: zittire il microfono,
  cambiare scena, ritrovare un file, registrare. L'abitudine si conta sul
  computer e non esce da lì: tre volte almeno, e quattro su dieci
  (`dopoDiSolito`).
- **Scorciatoie da programma.** Ctrl (⌘ sul Mac) con un numero apre la voce in
  quella posizione, Alt con le frecce (⌘ con le quadre) torna indietro e avanti,
  come i tasti laterali del mouse. Ci sono anche nel menù «Vai».
- **Aspetto da programma, o quello del sito.** Di serie le schede perdono tratti
  spessi e ombre, come lo Studio. Chi vuole il disegno del sito lo rimette da
  Impostazioni, Aspetto.
- **Le altre pagine del sito** (guide, privacy, novità) si aprono nel browser:
  dentro l'app non resta mai una pagina senza la strada per tornare.

- **La cornice è nostra** (dalla 0.7). Al posto della barra del titolo c'è una
  riga con indietro, avanti, la ricerca al centro e il tempo della diretta; si
  trascina come una finestra qualunque, e i tasti del sistema restano dove uno li
  cerca. Il pannello la disegna solo se l'app dice che finestra ha
  (`socialbotApp.cornice`); le pagine senza (accesso, permessi, errori) hanno una
  fascia vuota in cima, che non copre mai un tasto.
- **L'indice della scheda.** Dove una scheda ha più di cinque carte, a sinistra c'è
  il loro elenco: segue quello che leggi e ti ci porta (`cartaDavanti`). C'è
  anche sul sito, da 1180 px in su; si toglie col tasto destro sulla barra.

### L'app che resta aperta

`app/vicino.js`. Quello che un programma fa anche quando la sua finestra non c'è.

- **La X fa quello che fa di solito su quel sistema.** Sul Mac chiude la finestra
  e il programma resta; su Windows chiude il programma. Si cambia in
  Impostazioni, App, «La finestra». In diretta chiede sempre: resta, nascondi la
  finestra restando in onda, o chiudi e finisci. «Esci» esce davvero ovunque.
- **L'icona vicino all'orologio** (o nella barra dei menu) dice se sei in diretta
  e da quanto, accende e spegne il microfono, riapre la finestra. Se un Windows
  non ha posto per l'icona, la finestra non si nasconde: non la si ritroverebbe.
- **Il segno sull'icona del programma**: LIVE o REC nel Dock, un punto rosso
  nella barra di Windows. Il titolo della finestra porta il tempo.
- **Aprirsi col computer** è spento di serie: lo accende chi vuole.
- **Il tasto destro** dove si scrive è quello del sistema: correzioni, taglia,
  copia, incolla.

Dalla pagina al guscio passano solo un tempo (`1:02:03`), due colori e un sì o un
no (`vivoPulito`): non c'è modo di scrivere altro nel titolo o nell'icona.
Nascosta, la finestra continua a disegnare: `app/prova.mjs` conta i fotogrammi.

Le versioni vecchie dell'app caricano lo stesso pannello e quindi hanno la barra
anche loro; mancano solo le voci del menù nativo. Nel browser non cambia niente.

Lo prova `scripts/verifica-app-sezioni.mjs`: passa da ogni voce e da ogni scheda,
e controlla che si apra, che non scorra di lato e che non sia doppia.

### Chi comprime il video, su Windows e sul Mac

Non si chiede al computer se sa farlo: glielo si fa fare
(`js/diretta-codifica.js`). Prima di partire si comprimono 45 fotogrammi veri alla
misura scelta e si tiene il primo codificatore che regge il ritmo con un terzo di
scorta; con due formati accesi la prova vale per due.

- **Sul Mac** si parte dal codificatore normale di VideoToolbox. Quello «realtime»
  dei browser è il motore delle videochiamate: poca attesa, immagine peggiore a
  parità di bit, e in diretta l'attesa non serve.
- **Su Windows** si parte da «realtime»: la scheda video è la stessa e non mette
  fotogrammi B, che Media Foundation non riordina per noi.
- **Bitrate costante** dove c'è, perché è quello che chiedono le piattaforme.
- **La scheda video prima, il processore dopo.** Se nessuno dei due ce la fa si
  tiene il più veloce e lo Studio dice «Lento», con la qualità da abbassare.
- Chi vuole decide lui: Impostazioni, Codifica (chi comprime, priorità, bitrate).
  La scelta vale per quel computer, e nel diario tecnico c'è chi ha lavorato.

## Partire senza sorprese, e le destinazioni in un gesto

Chiesto così: «ancora non si riesce a streammare, e aggiungere piattaforme
streaming su cui atterrare è ancora complesso».

**Cosa si è trovato.** Il tramite, provato da capo a fondo (pacchetti H.264 e
AAC veri, ricevitore RTMP locale), consegna. Ma tre buchi rendevano «non va»
muto o indecifrabile:
1. **Una destinazione caduta non si diceva.** Con `onfail=ignore` ffmpeg, se
   una piattaforma rifiuta la chiave o non risponde, scrive «Slave muxer #1
   failed: …, continuing with 1/2 slaves» e va avanti con le altre: lo Studio
   diceva «In diretta» con quella destinazione in elenco, e lei non riceveva
   niente. Si teneva solo l'ultima riga d'errore.
2. **Il server non sapeva cosa sa fare il suo ffmpeg.** Un ffmpeg senza RTMPS
   (Kick, Facebook) o senza `tee` partiva lo stesso, e falliva dopo.
3. **Un indirizzo qualunque.** Una destinazione poteva essere
   `rtmp://127.0.0.1:…` o un indirizzo della rete interna: il server ci si
   collegava (una porta verso i servizi interni). E per aggiungerne una bisognava
   sapere l'indirizzo RTMP giusto di ogni piattaforma.

**Il modello.**
- **Ogni destinazione ha il suo stato.** Il tramite legge da ffmpeg le righe
  della destinazione N (`Slave '…': error opening: …`, `Slave muxer #N failed:
  …`) e segna **quella** caduta, col motivo in parole (non raggiungibile,
  rifiutata dalla piattaforma, connessione sicura fallita, nome che non
  esiste, ffmpeg che non sa l'RTMPS). Lo stato della diretta porta
  `stati: [{ id, nome, ok, motivo }]`; lo Studio mostra ✓ o ✗ per ognuna e lo
  dice una volta quando una cade. Tutte cadute: la diretta si chiude e lo dice.
- **Il server sa cosa sa fare** (`capacitaFfmpeg`): all'avvio legge una volta
  `-protocols`, `-muxers`, `-demuxers`, `-encoders` del suo ffmpeg. Senza `tee`,
  `flv`, `matroska` o `rtmp` il tramite non parte e lo dice; senza `rtmps` le
  destinazioni `rtmps://` si rifiutano **prima** di partire, col nome di quella
  che non va. Lo Studio lo legge in `/api/diretta` (`server`).
- **Solo indirizzi pubblici.** Una destinazione scritta a mano si controlla
  quando si salva, quando si prova e quando si parte: il nome deve avere un
  punto, e **tutti** i suoi indirizzi devono essere pubblici (niente loopback,
  reti private, link-local, CGNAT, multicast, IPv6 ULA). Il nome si risolve di
  nuovo alla partenza; resta il limite di un nome che cambia indirizzo fra il
  controllo e la connessione di ffmpeg (una finestra di pochi millisecondi).
- **Le destinazioni in un gesto.** Si incolla quello che dà la piattaforma:
  l'indirizzo e la chiave nei loro campi, **o l'indirizzo intero con la chiave
  in fondo** in un campo solo (`rtmp://host/app/chiave?…`): il server lo
  divide (`leggiIndirizzo`: la prima parte del percorso è l'applicazione, il
  resto è la chiave). Il nome lo dà la piattaforma scelta, o l'host quando è
  sicuro (YouTube, Facebook, Twitch, TikTok), e si può scrivere. Gli indirizzi
  fissi si scrivono da soli **solo dove sono certi** (YouTube, YouTube di
  riserva, Facebook): Kick ha un indirizzo per account e gli altri lo danno a
  ognuno, quindi lì si incolla.
- **«Prova».** Accanto a ogni destinazione: il server risolve il nome, apre la
  connessione (TLS per `rtmps`) e fa la stretta di mano RTMP (C0+C1 → S0+S1),
  senza pubblicare niente: niente va in onda. Risponde in parole: «risponde
  (120 ms)», o il passo che non va. La chiave giusta la può dire solo la
  piattaforma quando si parte: per questo c'è lo stato per destinazione.

Le prove: `test/unita/diretta-destinazioni.test.mjs` (l'indirizzo che si
divide, gli indirizzi interni rifiutati anche travestiti, la stretta di mano
con un ricevitore RTMP vero che non riceve niente, le righe di ffmpeg, le sue
liste vere, e da capo a fondo una destinazione che cade mentre l'altra riceve
tutto) e `test/contratto/diretta-destinazioni.test.mjs` (il server: controllo
al salvataggio e alla partenza, «Prova» dello streamer e a passo lento). Ognuna
rotta apposta va rossa. Il dispositivo con H.264 vero lo prova
`diretta-chrome.test.mjs` con Google Chrome, che qui manca: quella resta da
fare su una macchina che lo ha.

## Lo Studio come OBS, il verticale e la memoria

Quello che lo streamer costruisce non si perde, lo Studio si usa come OBS, e
la stessa diretta esce orizzontale, verticale o in tutti e due i modi.

### Il modello (`src/web/public/js/studio-modello.js`)

Puro, senza DOM: lo usano il pannello e il server, e le prove lo fanno girare
in Node. Un posto solo, quindi pannello e server non possono capirlo diverso.

- **Due formati**: orizzontale 1280×720 (`o`) e verticale 720×1280 (`v`).
- **Una scena** ha un nome e delle fonti. **Ogni fonte ha sempre tutte e due
  le posizioni**, `pos.o` e `pos.v`, ognuna con la sua visibilità. È
  l'invariante che regge il resto: una fonte aggiunta in un formato nasce
  anche nell'altro, al posto giusto per quel formato. Così non esiste una
  scena «che in verticale non c'è».
- **Un media** (immagine, GIF, video) nella scena non è il file: è un
  **segnaposto** con l'impronta del contenuto (SHA-256), il nome, il tipo e le
  misure.
- **Il documento** che si salva tiene le scene, quale scena è in onda, i
  preset e le scelte (formati accesi, transizione, modalità studio).
  `normalizza()` lo rende sempre valido: tagli alle misure, numeri dentro la
  tela, tipi conosciuti. Il pannello lo usa leggendo, il server salvando: un
  documento storto non entra e non esce.
- **Migrazione**: i preset di prima (una posizione sola, media senza
  impronta) diventano orizzontali con la verticale calcolata. Un media senza
  impronta resta un segnaposto da ricollegare scegliendo il file.

### La memoria

- **Le scene stanno sull'account**, in `studio_scene`, **cifrate** come le
  chiavi: i nomi dei file e i testi possono dire cose della persona. Si
  salvano da sole, un secondo e mezzo dopo l'ultima modifica, e quando si
  chiude la pagina. Si ritrovano su ogni computer.
- **Ogni salvataggio porta la versione su cui è nato.** Se un'altra finestra
  ha salvato nel frattempo, il server dice di no (409) e la pagina chiede se
  ricaricare quelle nuove: due finestre non si cancellano il lavoro a
  vicenda in silenzio.
- **I file restano sul dispositivo** (IndexedDB del browser), per impronta: non
  passano dal server, non pesano sulla macchina e non vengono ricompressi. La
  pagina chiede al browser di tenerli (`storage.persist`), così non li butta
  quando lo spazio stringe.
- **Dove il file non c'è** (un altro computer, dati del browser cancellati),
  il segnaposto si vede **solo nell'interfaccia**, mai sulla tela, quindi mai
  in onda: un riquadro con il nome e «Scegli il file». Va bene anche il doppio
  clic, o trascinarlo lì. Scegliendo lo stesso file l'impronta coincide e torna
  a posto in tutte le scene e i preset; un file diverso si può legare lo stesso,
  a mano. Trascinandone tanti insieme, ognuno trova il suo posto.
- I file che nessuna scena e nessun preset usa più si tolgono dal dispositivo
  al salvataggio.
- Cancellare l'account cancella le scene (la tabella ha il login). Nei dati
  scaricati le scene escono in chiaro, perché sono della persona; le chiavi
  di trasmissione no, come ogni chiave.

### Come OBS, di serie

Sul computer lo Studio ha la disposizione di OBS:
- in alto la tela;
- sotto, i pannelli **Fonti**, **Mixer audio** e **Transizioni**;
- più sotto le **Proprietà** della fonte scelta e la **Chat live**;
- di lato, una **colonna di regia** con i **Controlli** («Vai live», la
  fotocamera in uso, modalità e impostazioni) e le **Scene**. La colonna resta
  ferma mentre si scorre fra i pannelli: «Vai live» è sempre a portata.

**Tutto in una schermata.** Su un portatile (1366×768) senza scorrere si
vedono la tela intera, «Vai live», la fotocamera in uso e le scene. La tela si
misura sulla finestra: è alta quanto lo spazio che resta sotto quello che ha
sopra, e si rimisura da sola quando cambia (la finestra, la guida aperta o
chiusa). La guida dello Studio parte chiusa: è uno strumento, e chi la vuole la
apre. Il tasto della fotocamera dice quale è in uso; se è spenta la accende, se
è accesa apre le impostazioni sulla scelta della fotocamera. In modalità studio
le due tele prendono tutta la larghezza e la colonna scende sotto. Sul
telefono l'ordine è: tela, controlli, barra rapida, fonti.

**Nella finestra sua, e nell'app, lo Studio è una regia** (`js/studio-obs.js`,
`studio-obs.css`). Chiesto così: «pensavo che l'app sarebbe stata più "obs
like"». La tela sta al centro e tutto il resto sono pannelli attaccati ai bordi:
- si trascinano per il titolo a sinistra, a destra o in basso; si nascondono e
  si rimettono dal menu «Pannelli»; i divisori si muovono col mouse, con le
  frecce, e un doppio clic li riporta di serie. Il menu di ogni pannello fa le
  stesse cose senza trascinare;
- la disposizione resta su quel computer (`andrybot-studio-regia:<canale>`).
  Qualunque cosa ci sia salvata, `normalizza` mette ogni pannello una volta
  sola: nessuno si può perdere;
- le impostazioni sono una finestra con le schede di lato; in basso c'è la barra
  di stato, con la salute della diretta, la qualità, la registrazione e,
  nell'app, carico del processore e spazio sul disco;
- niente scorre: la tela tiene almeno 200 pixel, i pannelli si stringono.

Nel sito e sul telefono resta la disposizione di sopra. Lo guarda
`scripts/verifica-studio-obs.mjs`.

**I pannelli si staccano** (`js/studio-finestre.js`): trascinandoli fuori dalla
finestra o dal loro menu, su un altro schermo, e nell'app anche tenuti sopra a
tutto. È lo stesso pannello, spostato in un'altra finestra: comanda lo stesso
Studio, i menu si aprono lì, e chiudendola torna dov'era. Lo Studio resta uno,
quindi anche la diretta. L'app riapre da sola quelli che erano staccati; il
browser li propone, perché le finestre vogliono un gesto.

### Con il mouse, come ti viene

Chiesto così: «è complesso proprio interagire con tutto». Ogni cosa si fa dove
la si guarda:
- **tasto destro** su una fonte, sulla tela, su una scena, su un canale del
  mixer: il menu di quella cosa (`js/studio-menu.js`), anche da tastiera;
- **doppio clic** su una fonte apre quello che le serve: il file che manca, la
  fotocamera spenta, le proprietà. Su una scena la rinomina, o la manda in onda
  in modalità studio;
- **trascinare o incollare** immagini, video e audio: diventano fonti o tracce;
- **Ctrl+Z e Ctrl+Maiusc+Z** (⌘ sul Mac) per annullare e rifare, quaranta passi.
  Un passo è un'azione: togliere una fonte lo è sempre, mentre un trascinamento
  o un cursore ne fanno uno solo per tutto il gesto. Se il passo toglierebbe la
  scena in onda non si fa. Con una fonte tornano anche fotocamera e schermo.

Lo guarda `scripts/verifica-studio-mani.mjs`.

### Moderare dalla chat

Un clic sul nome (o tasto destro sul messaggio, o Invio da tastiera: fra i nomi
ci si muove con le frecce) apre il menu di quella riga: togli il messaggio,
pausa di 1 minuto, 10 minuti, 1 ora o quanto scrivi tu («2 ore», «3 giorni»),
banna. La durata scritta l'ultima volta resta nel menu. Il ban chiede conferma e
accetta un motivo; se la persona è già fuori, il menu offre di riammetterla.

- Vale su **Twitch e Kick**, sulla piattaforma della riga: un id di Kick dato a
  Twitch sarebbe un'altra persona. Su YouTube il codice non ha ancora la
  moderazione, quindi lì resta «Copia il messaggio». Lo stesso, col profilo, sulle
  proprie righe e per chi non è proprietario del canale.
- La pagina chiede a `POST /api/studio/modera` (`src/web/rotte-modera.js`), che
  controlla permessi e misure (al massimo 14 giorni su Twitch, 7 su Kick, che
  conta in minuti interi: si arrotonda in su, mai più corta di quella chiesta).
  Se la piattaforma rifiuta, la riga resta com'era e si legge perché.
- Gli schermi lo sanno subito, senza aspettare che la piattaforma lo racconti
  (`toltoDallaChat`, docs/SCUDO.md), e resta scritto nel registro dello scudo
  con «dallo Studio».
- Il motivo del ban va alla piattaforma, dove lo vede chi modera e può vederlo
  chi è stato bannato. Si manda solo quello che lo streamer ha scritto.
- Sul telefono si fa dalla chat aperta a tutta altezza; nella chat piccola sopra
  il video un tocco apre quella, così non si banna nessuno per sbaglio.
- I nomi hanno il colore scelto da chi scrive, con la luce corretta quanto serve
  perché si leggano sempre (`--luce-nomi` in tema.css: mai sotto 4,5 a 1).

Lo guarda `scripts/verifica-tolto.mjs`, con `test/unita/studio-modera.test.mjs`.

Le proprietà di una fonte si aprono dalla fonte. Le impostazioni (ingressi,
qualità, destinazioni, riserva, formati) stanno in **Impostazioni**, nei
Controlli. I nomi sono quelli di OBS, così chi viene da OBS si ritrova.

**Modalità studio.** A sinistra l'**anteprima**, dove si lavora; a destra il
**programma**, cioè quello che è in onda e che il codificatore manda.
- Un clic su una scena la porta in anteprima; un doppio clic la manda in onda.
- «Transizione» manda in onda l'anteprima con un **taglio** o una
  **dissolvenza** della durata scelta. Durante la dissolvenza il programma
  disegna le due scene mescolate, quindi la transizione va in onda davvero.
- Dopo la transizione anteprima e programma si scambiano, come in OBS.

Fuori dalla modalità studio c'è una tela sola, il programma, e si lavora
direttamente su quella. La scelta si ricorda sull'account.

**Il verticale.** Sopra la tela c'è «Orizzontale / Verticale» per lavorare
sulla posizione delle fonti in ogni formato. La scena è una sola, le posizioni
sono due. Se il verticale non è acceso, non compare da nessuna parte: chi non
lo vuole non lo vede.

### Gli effetti sulle fonti

Tasto destro su una fonte, «Effetti…»: green screen, sfondo tolto o sfocato senza
telo, colori, forma, bordo, ombra e ritaglio. Vale per fotocamera, schermo,
immagini, video e telefoni collegati. Si vede subito sulla fonte vera, e col tasto
premuto si rivede com'era; Annulla torna indietro come per il resto.

- **Lavora la scheda video** (`js/studio-luce.js`): una passata sola fa sfondo,
  colori e riflesso del telo. Il quadro si rifà solo se cambia l'immagine o
  l'effetto.
- **Senza telo la persona la riconosce il dispositivo** (`js/studio-persona.js`, in
  un lavoro a parte): nessuna immagine esce da lì. Prende al massimo metà del
  tempo della scheda video, così restano fluidi il gioco e la codifica.
- **L'immagine e la sua sagoma vanno insieme.** Si disegna il quadro da cui è nata
  la sagoma, non quello di adesso: su un computer lento la figura va a scatti, ma
  non si porta dietro un pezzo di stanza.
- **Nel dubbio la stanza non si vede.** Finché la persona non è riconosciuta, o se
  il riconoscitore si rompe, al suo posto c'è il vuoto (o la stanza tutta sfocata),
  e lo Studio lo dice.
- **Il ritaglio e le forme sono della fonte**, non dell'immagine: valgono per il
  formato che si sta componendo, e «Togli tutti gli effetti» ridà il riquadro di
  prima.
- **I colori accettano una tabella `.cube`**, come nei programmi di montaggio.

Il modello è Selfie Segmentation di MediaPipe (Apache 2.0), preso dal pacchetto
`@vladmandic/human-models` 3.0.4 e servito da noi (`vendor/human-models`).

Lo prova `scripts/verifica-studio-effetti.mjs`, fotogramma per fotogramma sulla
tela che va in onda.

### Le transizioni

Una transizione è una **mappa**: per ogni punto dello schermo dice quando tocca
a lui passare dalla scena vecchia alla nuova. La forma (tendina, cerchio,
inchiostro, retino, un'immagine tua…) è la mappa; il movimento sposta le due
scene mentre succede; luce e colore accendono il bordo. Si combinano tutte:
dieci forme per otto movimenti, più cinque andature.

Accanto alle mappe ci sono **otto effetti con un motore loro**
(`js/passaggi-nuovi.js`): sciame, dentro la webcam, diorama, acqua, vetro, telo,
ridisegnata a penna, pennellata. Usano geometria vera in tre dimensioni e la
scia del movimento, e tre di loro sanno cosa c'è nella scena: «dentro la webcam»
parte dal riquadro della webcam e arriva in quello della scena nuova, il diorama
stacca le fonti una dall'altra (fino a sette piani, il resto insieme all'ultimo),
la pennellata segue la strada disegnata a mano sull'anteprima.

Una transizione può avere **tappe in mezzo**, al massimo tre: un cartello con una
scritta (`{scena}` diventa il nome di quella che entra) o un'immagine, che resta
quanto si vuole. Ogni tratto fra una tappa e l'altra ha il suo effetto. In ogni
istante `dove(o, ms)` dice in che tratto si è e a che punto: anteprima, onda e
striscia dell'editor leggono tutte da lì.

- **I due capi sono esatti per costruzione.** A zero si disegna la scena
  vecchia e basta, a uno la nuova e basta: nessuna combinazione può lasciare un
  velo o finire con uno scatto.
- **Chi c'è in tutte e due le scene può restare** (`chiResta`): la webcam si
  sposta al posto nuovo invece di dissolvere su se stessa. Resta solo se niente
  le passa davanti, in nessuna delle due scene: se no salterebbe sopra a
  qualcosa che la copriva.
- **Ogni fonte può avere un gesto suo**, per entrare e per uscire. Vale nel
  cambio di scena e quando la si mostra o nasconde con l'occhio, e vince su
  quello della transizione. Chi esce finisce insieme alla scena vecchia, anche
  se gli si è chiesto di più: dopo non ci sarebbe più niente da cui uscire.
- **Nell'editor si lavora sull'anteprima**, con le tue scene: si tocca il punto da
  cui parte, si trascina la direzione, si disegna la strada del pennello. Sotto c'è
  la striscia del tempo, dove si allunga un tratto tirandone il bordo e col «+» si
  mette una tappa. A destra compaiono solo i comandi che quell'effetto usa.
- **Niente tasto Salva, e si torna indietro.** Scegliere una pronta la mette in uso
  e basta; appena la si cambia nasce la tua. Le pronte non cambiano mai. Annulla e
  Rifai tengono sessanta passi.
- I programmi della scheda video si preparano aprendo lo Studio e quando si
  sceglie la transizione, non al primo cambio di scena: se no la prima volta in onda perderebbe un attimo.
- Una scena può avere la sua (`scena.passaggio`), che vince su quella di tutte.
- **Senza scheda video** va in onda una dissolvenza semplice, e l'editor lo
  scrive. Ogni formato ha la sua tela, e l'editor una a parte: provare una
  transizione non tocca mai quella in onda.

Il motore è `js/studio-passaggi.js`, l'editor `js/studio-passaggi-lavoro.js`, le
prove `verifica-studio-passaggi.mjs` e `test/unita/studio-passaggi.test.mjs`.

### I posti di una fonte e le animazioni continue

Nelle proprietà di una fonte, sotto «Posti e animazione», si salva dove sta e quanto è
grande (al massimo otto posti, in orizzontale e in verticale insieme). Con un tocco, dal
tasto destro o con una scorciatoia (`posto-<fonte>-<posto>` in `js/studio-tasti.js`) la
fonte scivola fin lì, nel tempo e con l'andatura scelti. Il documento cambia subito e
solo il disegno fa la strada (`STUDIO.spostate`): se si cambia idea a metà, riparte da
dov'è. Le animazioni continue (galleggia, pulsa, dondola, trema, gira) dipendono solo
dall'orologio e a ogni giro si richiudono.

### Gli overlay: i tuoi, uno per scena

La fonte **Overlay** prende uno degli overlay creati nell'Overlay Studio, e
ogni scena ha il suo: la scena «Gioco» può usare un overlay e «Chiacchiere»
un altro. La scelta sta nel pannello Fonti, nelle proprietà della fonte e,
sul telefono, in «Altro».
- Una fonte senza scelta segue **quello di serie** (`scelte.overlay`), che si
  fissa al primo caricamento e non si sposta quando si sceglie per una scena:
  scegliere l'overlay di una scena non cambia mai le altre.
- Un overlay cancellato non rompe niente: la fonte passa a quello di serie, e
  poi al primo che c'è (`overlayDi` nel modello).
- Una scena nuova nasce con l'overlay, così passando a quella scena gli alert
  non spariscono dalla diretta. Una scena con solo l'overlay conta come vuota:
  le scene pronte del telefono ci entrano al suo posto.
- In onda il flusso degli eventi è quello dell'overlay della scena in onda;
  cambiando scena si ricollega da sé, se l'overlay è un altro.
- Dalla fonte Overlay arriva **l'overlay intero, quello di OBS**: vedi
  «L'overlay nello Studio».

### L'overlay nello Studio

**L'invariante: lo Studio manda in onda lo stesso overlay che vede OBS.** Non
un'imitazione: la pagina vera dell'overlay (`/overlay/<canale>?…&studio=1`),
aperta in una cornice nascosta grande come la sorgente di OBS (1920×1080), e
fotografata sulla tela (`js/studio-overlay.js`).

In verticale la pagina si guarda a 720×1280 e si fotografa a 1080×1920: i pezzi
escono una volta e mezza più grandi, sempre nitidi (la fotografia è vettoriale,
`viewBox`). Il perché è dove si guarda: il verticale si guarda sul telefono, dove
1080 punti diventano circa 390, e un alert pensato per un'uscita orizzontale
vista sul computer lì diventava illeggibile. Le posizioni sono in percentuale,
quindi restano dove le hai messe.
Stesso codice, stesso tema, stessi pezzi, stesso CSS dello streamer: un pezzo
nuovo dell'Overlay Studio arriva nello Studio senza scrivere niente.

Prima la fonte Overlay era un disegno a parte che conosceva solo alert, righe
di chat ed effetti, e solo mentre succedevano: fra un evento e l'altro la fonte
era vuota, e timer, obiettivi, contatori, boss, muro, Spotify e il resto non
c'erano mai. Da qui la segnalazione «l'overlay è nella scena ma non lo vedo».

**La fotografia.** La pagina si clona con i fogli di stile (letti dal CSSOM,
`:root`, `html` e `body` riscritti sul riquadro), i caratteri e le immagini
incorporati, e i valori del momento delle animazioni in corso; il tutto in un
SVG `foreignObject` che il browser disegna. Immagini, video e tele della pagina
entrano come fotogrammi del loro istante; le emote animate di 7TV e Twitch si
animano dai loro byte, che arrivano dalla porta del nostro server (la CSP
lascia leggere byte solo da noi). Trasformazioni, opacità, ritagli e ordine
dei livelli sono quelli del browser, non ricostruiti.

**La fotografia non deve costare la diretta.** Disegno, codifica e fotografia
stanno sullo stesso filo della pagina: una fotografia pesante fa arrivare tardi
al battito, e il video va a scatti senza che un solo fotogramma si salti. Tre
regole la tengono leggera:

- **niente rilettura.** Prima, dopo ogni scatto, si rileggeva un pixel per
  sapere se la tela era ancora trasmettibile. Chromium, alla seconda rilettura,
  toglie la tela dalla scheda video per sempre (`kFallbackToCPUAfterReadbacks`
  in `base_rendering_context_2d.cc`): da lì ogni fotografia Full HD la disegnava
  il processore, sul filo della diretta, 40-50 ms con un avviso che brilla. Ora
  si prova su una tela di un pixel, e solo quando cambiano i fogli o le immagini
  incorporate.
- **solo le regole che servono.** `servono()` legge quali classi vuole un
  selettore, e nella fotografia entrano le regole che le trovano nella pagina di
  quel momento (con una scena piena, 11 KB di stili invece di 78). Nel dubbio la
  regola resta: quello che sta fra parentesi, un id o un attributo non fanno
  scartare niente.
- **il respiro.** Fra l'inizio di una fotografia e la successiva passa almeno
  tre volte quello che è costata (`RESPIRO`): se il computer è lento, le
  animazioni dell'overlay vanno a meno fotogrammi e la diretta resta liscia.

Quello che resta si misura: `creaPuntualita` (`js/diretta-codifica.js`) conta le
immagini disegnate più di un fotogramma dopo il loro momento, rispetto al
ritardo solito. Sopra l'8% la barra dice «a scatti», e nel diario della diretta
vanno quante sono, quanti overlay si fotografano e quanto costa uno scatto.

**La fotografia ha la misura della pagina.** L'SVG è largo quanto la finestra
della cornice (720×1280 in verticale) e si ingrandisce solo quando si disegna:
così `vw` e `vh`, con cui sono scritti quasi tutti i margini, misurano la stessa
finestra che vede OBS. Prima era largo quanto la fotografia, e in verticale ogni
margine usciva una volta e mezza più grande.

**Le immagini di altri siti passano da noi.** La fotografia legge solo i byte
della nostra origine: un'immagine di un altro sito resta fuori. Così la
copertina di Spotify (i.scdn.co) nello Studio era un riquadro vuoto, e il
colore preso dalla copertina non arrivava, mentre in OBS, che la carica da sé,
si vedeva. Ora il server, rispondendo all'overlay su cosa suona, riscrive la
copertina verso `/overlay/<canale>/copertina/<id>` (solo un id esadecimale di
i.scdn.co, con la chiave dell'overlay), e la prende da Spotify con la stessa
copia in memoria delle emote (`features/musica-overlay.js`,
`copertineNostre`). Una fonte sola per OBS e per lo Studio: la stessa immagine,
lo stesso colore. Il cancello `verifica-studio-overlay` conta il rosso di una
copertina nella fotografia, e col difetto rimesso (la copertina da un altro
sito) diventa rosso.

**Il peso.** Si fotografa solo quando la pagina cambia (un osservatore sul
DOM, le animazioni in corso, i video che scorrono), al massimo 30 volte al
secondo; una pagina ferma non costa niente e lo Studio può dormire. Ogni
overlay ha una cornice per formato, aperta solo se la sua scena è in onda, in
transizione o in anteprima, e chiusa trenta secondi dopo che non serve più.

**I suoni.** Con `studio=1` l'overlay non suona da sé: passa suoni, suoni
pronti e audio dei video allo Studio, che li mette nel mix della diretta. Suona
una cornice sola, quella della scena in onda; le altre restano mute.

**La sicurezza.** La pagina dell'overlay si lascia incorniciare solo dal sito
stesso (`frame-ancestors 'self'`, `X-Frame-Options: SAMEORIGIN`, solo per
`/overlay/<canale>`): vedi `docs/CSP.md`. Se un browser sporcasse la tela con la
fotografia, il motore se ne accorge sulla sua tela privata prima di toccare
quella in onda, e si spegne: la diretta non si rompe mai per l'overlay.
L'overlay aperto dallo Studio non spegne l'avviso «non hai ancora aperto
l'overlay», che parla di OBS.

### L'overlay nell'app

Nell'app per il computer non si fotografa: la pagina dell'overlay si apre in una
finestra che non si mostra mai (`app/overlay-nascosto.js`, offscreen di
Electron), in un processo suo, e la disegna la scheda video, come le sorgenti
browser di OBS. Alla diretta arriva solo il rettangolo cambiato:

    finestra nascosta → app → js/studio-overlay-lavoro.js → js/studio-overlay-fuori.js
      (paint, BGRA)   (porta)   (un Worker: lo dà a WebGL)      (un'immagine pronta)

- **La pagina della diretta non fa quasi niente:** riceve un'immagine che sta già
  sulla scheda video e la disegna, meno di un millisecondo, anche quando cambia
  tutto lo schermo. Il passaggio dei punti lo fa il lavoratore.
- **Un pezzo per volta.** Il prossimo parte quando la pagina ha preso il
  precedente. Se è occupata, i cambi si sommano in un rettangolo e parte
  l'ultimo aspetto: niente code e niente overlay in ritardo.
- **La misura è quella vera.** Il sistema stringe le finestre allo schermo: la
  misura minima è 1920×1080 (720×1280 a una volta e mezza in verticale), e un
  quadro di un'altra misura non si stira, si rifiuta.
- **Una pagina d'errore non va in onda:** si manda solo quello che disegna una
  pagina arrivata con esito buono. Se cade, o la rete manca, si riprova dopo 1, 3,
  10 e poi 30 secondi.
- **C'è sempre la fotografia sotto.** Se la finestra tarda più di due secondi e
  mezzo, cade, la scheda video si resetta o WebGL non c'è, si torna a
  fotografare; appena di là si riparte, si smette. La cornice resta comunque, perché
  i suoni passano da lì.
- **Lo sceglie anche lo streamer:** Impostazioni → Codifica → «Chi disegna
  l'overlay», e si può cambiare in onda.
- **La porta è stretta:** la chiede solo la pagina del pannello, si aprono solo
  indirizzi `/overlay/<canale>` del nostro sito, al massimo sei, mute, senza ponte
  verso il computer, e si chiudono con la pagina che le ha chieste.

Il diario dice quanti overlay sono disegnati a parte (`parte`). Le due metà le
provano `test/unita/app-overlay.test.mjs` e `verifica-studio-overlay`; come esce
davvero, colori, trasparenza e misura, lo guarda `app/prova.mjs` con Electron su
Windows e macOS.

**Nella prova** l'overlay è `prova.socialbot`: un nome che nessuna piattaforma
può dare, senza chiave e senza dati, con un tema e degli eventi d'esempio che
passano dallo stesso codice di quelli veri.

Il collaudo: `scripts/verifica-studio-overlay.mjs` (fotografia e pagina di OBS
pixel per pixel, pezzi fermi, alert, CSS, suoni, verticale, peso, Studio della
prova) con la sua autoprova, e `test/unita/studio-overlay.test.mjs`.

### Il peso: lo Studio lavora solo quando serve

Misurato in Chromium sulla demo: prima lo Studio consumava il 10% del
processore da fermo e il 7,6% anche su un'altra scheda; con una fonte video il
31%. Le regole che lo tengono leggero (ognuna con la sua prova nel collaudo):
- il disegno gira solo con la scheda Studio aperta, la regia del telefono
  aperta o in diretta; fuori, si ferma;
- a riposo (scena ferma, niente diretta) non si disegna e il ciclo dorme: lo
  risveglia un cambiamento (una fonte che si muove, un evento dell'overlay, una
  modifica);
- fuori diretta al massimo 30 disegni al secondo; in diretta quanti ne chiede
  il codificatore;
- fuori diretta si disegna solo il formato che si guarda, e la tela ha la
  misura dello schermo; la risoluzione piena torna al via, perché è lei che va
  al codificatore;
- la tela fuori dallo schermo non si disegna;
- nello Studio e in diretta lo sfondo animato del sito si ferma.

Dopo: 0% da fermo, 0,5% su un'altra scheda, circa la metà con una fonte video.

### Le dirette, una per formato

- **Ogni destinazione ha il suo formato.**
  - Twitch dallo Studio è orizzontale. Twitch il verticale lo prende (Dual
    Format, aperto a tutti dal 17 giugno 2026), ma solo con l'Enhanced
    Broadcasting: il programma chiede a `ingest.twitch.tv/api/v3/
    GetClientConfiguration` un piano, con le informazioni della scheda video
    (senza le rifiuta), e Twitch risponde con un piano firmato dentro la chiave
    che l'ingest verifica. Provato il 21 ottobre 2026: per un canale senza
    transcodifica il piano vuole cinque tracce video codificate dal computer
    (640×360, 1280×720, 1920×1080 in orizzontale; 360×640, 1080×1920 in
    verticale), la traccia del VOD e circa 14,8 Mbps in uscita. Dal browser
    vorrebbe dire cinque codificatori WebCodecs insieme e il tramite con
    cinque tracce video: si fa solo se si decide, con una prova vera sul canale.
  - Kick, YouTube e gli altri RTMP si scelgono orizzontali o verticali.
  - TikTok ha il suo tipo di destinazione; Instagram passa da «Altro servizio
    RTMP».
- **Due formati accesi sono due dirette vere**: due tele, due codificatori
  video sul dispositivo, due sessioni del tramite (`login` e `login#v`),
  ognuna col suo turno, la sua riserva e il suo permesso dello scudo. La banda
  si conta per tutte e due. L'audio è lo stesso mix, codificato per ognuna.
- Partono e si fermano insieme. Se una cade, l'altra continua, e il pannello
  dice quale.

### Sul telefono: la regia a portata di pollice

Dal telefono si va in diretta con le mani e basta, spesso con una mano
sola, camminando, col sole sullo schermo. Lo Studio del computer, stretto,
sarebbe scomodo e pericoloso: un tocco sbagliato chiude la diretta. Per
questo sul telefono lo Studio apre una **regia** sua, a schermo intero.

**Le regole che la reggono** (ognuna ha la sua prova in
`scripts/verifica-studio-diretta.mjs`):
1. **Lo schermo è il programma.** Si vede quello che va in onda, non
   un'altra cosa.
2. **Il pollice arriva a tutto.** Quello che serve in diretta sta nella metà
   bassa dello schermo, e ogni tasto è largo almeno 48 punti.
3. **Niente di grave con un tocco.** Per chiudere la diretta si tiene premuto
   il tasto per un secondo e mezzo. Il tasto «indietro» del telefono chiude i
   pannelli, mai la diretta. «Blocca i tocchi» rende lo schermo sordo (in tasca,
   su un supporto) e si sblocca solo tenendo premuto.
4. **Le interruzioni sono normali.** Pagina in secondo piano, una chiamata,
   la rete che cambia: va in onda la riserva, e al ritorno la regia riprende da
   sola fotocamera e microfono, senza tasti.
5. **La seconda volta è un tocco.** Scenario, formato e destinazioni si
   ricordano: si apre, si preme «Vai live», tre secondi per mettersi in posa.
6. **Si dice quello che il telefono non sa fare**, invece di provarci male.

**Gli scenari** (`SCENARI` in `studio-modello.js`). Si sceglie cosa si fa, e
la regia si prepara di conseguenza:

| scenario | fotocamera | audio | scene pronte | chat |
|---|---|---|---|---|
| In giro (IRL) | dietro | voce: riduzione del rumore ed eco | In giro, Pausa, Privacy | sullo schermo, e a voce in cuffia se la si accende |
| In camera (chiacchiere) | davanti | voce | In camera, Torno subito | grande sullo schermo |
| Mani al lavoro (cucina, disegno, creazioni) | dietro | voce | Il lavoro, Io, Pausa | a voce di serie: le mani sono occupate |
| Musica dal vivo | davanti | **senza filtri**: niente riduzione del rumore, niente eco, niente guadagno automatico, che rovinano strumenti e voce cantata | Sul palco, Pausa | sullo schermo |
| Gioco sul telefono | — | — | — | — |

**Il gioco sul telefono non si può fare dal browser**, e la regia lo dice
invece di far finta: il browser del telefono non condivide lo schermo
(Android non in modo affidabile, iPhone mai), e appena si passa al gioco il
telefono ferma la pagina. Le strade vere: giocare sul computer e andare in
diretta dallo Studio lì; collegare il telefono al computer con una scheda di
acquisizione o la sua app di mirroring, e lo Studio lo vede come una
fonte; oppure l'app ufficiale della piattaforma, sapendo che lì l'overlay non
c'è (chat, comandi e alert del bot invece sì).

**Le scene pronte.** Se le scene sono ancora vuote, scegliere uno scenario le
crea. Se lo streamer le ha già fatte (anche dal computer) restano le sue: le
pronte si aggiungono solo se le chiede. Dal computer si aggiungono con «Scene
pronte» nel pannello Scene, così le prepara con calma prima di uscire. Ogni
scena pronta ha le posizioni giuste in tutti e due i formati: la fotocamera
riempie la tela, le scritte stanno al centro, l'overlay sopra. Una scena può
**spegnere il microfono** finché è in onda (Pausa, Torno subito): lo spegne la
scena, non un tasto da ricordare, e si riaccende tornando alla scena di
prima.

**La regia, dall'alto in basso.**
- In alto, piccolo: lo stato (pronto, o in diretta col tempo), gli spettatori,
  la rete in tre tacche (rossa quando va in onda la riserva), la batteria.
- Al centro il programma, a tutto schermo. Scorrendo col dito a destra o a
  sinistra si cambia scena; con due dita si fa lo zoom e, spostandole insieme,
  si sposta l'inquadratura; due tocchi girano la fotocamera.
- A destra, sopra le scene, due tasti tondi: lo zoom a tocchi (1×, 2×, 3× e di
  nuovo 1×) e il foglio «Fotocamera».
- In basso a sinistra la chat, con le scritte grandi e un fondo che si legge
  anche al sole; la si ingrandisce con un tocco, e può leggerla una voce in
  cuffia. Gli alert compaiono in alto e il telefono vibra, dove si può.
- Sopra la barra, le scene come pulsanti grandi.
- La barra del pollice: microfono, gira la fotocamera, **Vai live** (in
  diretta diventa ■, da tenere premuto), chat, «Altro».
- «Chat»: la chat intera, la grandezza delle scritte, la voce che la legge,
  e se tenerla sullo schermo.
- «Fotocamera»: gira, specchia, l'obiettivo, lo zoom, l'inquadratura, la luce
  e la torcia (vedi sotto).
- «Altro»: la fotocamera, blocca i tocchi, clip (Twitch), vibrazione agli
  alert, quale formato guardare (con tutti e due accesi), scenario e
  destinazioni (prima di partire), lo Studio completo, l'overlay della scena,
  il microfono (quello del telefono, le cuffie col filo, gli AirPods, uno
  esterno), e «Chiudi la diretta…» con la conferma, per chi non può tenere
  premuto.
- I messaggi della regia passano da un posto solo, sotto la riga in alto:
  sopra ai fogli aperti, mai sopra ai tasti.
- La pressione lunga non apre il menù del telefono, e il clic che certi
  browser mandano al rilascio non fa ripartire niente.

**Prima di partire** la regia chiede, una volta: cosa fai (lo scenario), il
formato, dove va la diretta, e titolo e categoria (con le categorie giuste
dello scenario a portata di tocco: IRL, Just Chatting, Music, Food & Drink,
Art). Poi controlla quello che può: fotocamera e microfono, codifica del
telefono, batteria. Twitch non riceve il verticale: se il formato è solo
verticale e Twitch è fra le destinazioni, lo dice.

**Cosa legge e cosa no.** Batteria e tipo di rete li legge il telefono, dove
il browser li dà (Android sì, iPhone no), e non lasciano il dispositivo. La
voce che legge la chat è quella del telefono, non passa da noi; va usata
con le cuffie, perché dall'altoparlante finirebbe nel microfono.

**Cose del telefono da sapere.**
- Schermo intero e orientamento bloccato ci sono su Android; sull'iPhone
  il browser non li concede, e l'aiuto suggerisce «Aggiungi alla schermata
  Home», che apre il sito senza barre.
- Sull'iPhone serve iOS 26 o più recente: prima Safari non codificava l'audio.
- Lo schermo non si spegne durante la diretta (Wake Lock). Se si passa a
  un'altra app il telefono ferma la pagina: va in onda la riserva fino al
  ritorno, entro i minuti scelti, e la regia lo dice prima di partire.

**La regia rivista sul telefono** (dopo le prove vere in orizzontale):
- **La tela sta nell'area libera**, mai sotto i comandi: in verticale fra la
  barra in alto e la striscia delle scene, di lato a sinistra della colonna
  dei tasti e sopra le scene. Le misure sono una sola (`--p-su`, `--p-giu`,
  `--p-sx`, `--p-dx` su `.tel`) e le usano tela e cartello insieme, quindi non
  possono andare fuori passo. Sopra la tela restano solo la chat e i tasti della
  fotocamera, voluti.
- **Il riassunto** («In giro · Verticale · Kick») non galleggia sulla tela: è
  il primo pezzo della striscia delle scene, fermo, e le scene scorrono accanto.
- **Il formato segue come tieni il telefono**, fuori diretta: di lato è
  orizzontale, dritto è verticale. Con un vincolo: il cambio non deve far
  perdere destinazioni (`escluse()` del modello). Con Twitch, che prende solo
  l'orizzontale, dritto resta orizzontale e lo dice. In «Prima di partire» si
  può fissare un formato; «Come tieni il telefono» torna all'automatico.
- **Il microfono dice lo stato a parole**: «Mic attivo», «Mic muto», «Scena
  muta», «Mic spento», con una lancetta del livello dentro il tasto. La
  lancetta c'è anche fuori diretta (una spia sul solo microfono, nello stesso
  contesto audio che poi userà la diretta), così si vede che il microfono
  funziona prima di partire. Muto vuol dire zero anche sulla lancetta.
- **La tela vuota si dice**: fotocamera spenta, schermo non condiviso, file
  non su questo dispositivo, scena vuota. È un cartello dell'interfaccia, mai
  nel programma, e si calcola con la stessa funzione che disegna
  (`studioElFonte`): quello che il disegno non trova, il cartello lo dice.
- **In diretta**: titolo e categoria si cambiano dal foglio «Altro», come
  dall'app della piattaforma; la **salute della diretta** sta nello stesso
  foglio; gli alert arrivati restano nell'elenco **Attività** del foglio Chat.

### La salute della diretta, come la barra di stato di OBS

Un modello solo (`studioSaluteMisura`, ogni 3 secondi col controllo dello
stato), due viste: la barra sotto il programma sul computer e il foglio
«Altro» sul telefono. Per ogni formato in onda:
- **Mbps** che arrivano davvero al server, giudicati contro quanto si sta
  mandando e contro la qualità scelta (se la qualità si è abbassata da sola,
  la rete è debole anche se arriva tutto);
- **fps** veri, contati sui fotogrammi codificati;
- **scarti**: i fotogrammi saltati perché il codificatore era indietro, in
  percentuale (oltre il 2% attenzione, oltre il 10% guasto);
- **invio**: il ritardo della spedizione;
- il **margine**: quanta diretta è già arrivata al server e aspetta il suo
  turno, contro il margine scelto (sotto la metà attenzione, sotto un quinto
  guasto);
- le **riserve**: quante volte è entrata la riserva e di chi era il buco (la
  linea, il server, il dispositivo), e quanto è durata l'ultima (o da quanto
  dura). Non abbassa le tacche della rete: è la storia, non l'adesso
  (sezione «Il margine»);
- la **riserva** in onda, se il segnale non arriva.
Gli stessi giudizi danno le tacche della rete sul telefono. Il tempo di
diretta passa alle ore (1:02:03) quando serve.

### Tracce audio e VOD

Nel mixer si **aggiungono tracce audio** oltre ai canali fissi (microfono,
audio dello schermo, audio dei video, effetti): **un'applicazione**, un **file
audio** (la musica, con «In giro» per ricominciare) o un **ingresso audio** (un
secondo microfono, una scheda audio). Al più dodici. I file restano su questo
dispositivo, come immagini e video, e la pulizia dell'archivio locale li conta
fra quelli usati.

**Quando si aggiunge si dice subito dove va** (`js/studio-audio.js`): «Solo live»
o «Live e VOD». Spotify, YouTube e simili partono da «Solo live». Se restano nel
VOD c'è un consiglio sui diritti, e basta: decide lo streamer, e niente si ferma.

**Ogni canale va dove vuoi, in quattro posti**: live, VOD, registrazione e
cuffia. Si cambia dal menu del canale, anche in onda. «Solo live» è la «Twitch
VOD Track» di OBS: la musica si sente in diretta e non resta nel VOD. In cuffia
si sente quello che si è scelto di sentire, sull'uscita che si vuole. Volumi e
scelte restano dove li hai messi.

Come arriva a Twitch (verificato, non supposto):
- Twitch prende **al più due tracce audio**: la prima, classica, è il live; la
  seconda, in FLV «enhanced» (Enhanced RTMP) con **numero di traccia 1**, è
  quella che finisce nel VOD. È la disposizione che usa OBS dalla 30.2.
- **ffmpeg la scrive così dalla 7.1**: con due tracce AAC, la prima esce
  classica e la seconda come `AudioPacketTypeMultitrack`, `OneTrack`, `mp4a`,
  traccia 1 (sorgente di `libavformat/flvenc.c`, e provato con la 8.0: 441 Hz
  sulla traccia 0, 885 sulla traccia 1). Prima della 7.1 scriverebbe due tracce
  classiche mischiate e l'audio si romperebbe: il server legge la versione del
  suo ffmpeg all'avvio e apre la traccia del VOD solo se basta (sul server c'è
  la 9.0.2). Se non basta, il mixer lo dice e il VOD resta uguale al live.
- La traccia va **solo a Twitch**: con la tee ogni destinazione sceglie i suoi
  flussi (`select='v,a'` per Twitch, `select='v,a:0'` per le altre), quindi
  YouTube, Kick e le altre ricevono il live, come prima.
- **Dall'app ffmpeg non c'è**: i due messaggi della traccia 1 li scrive
  `src/features/diretta-rtmp.js`, stesso formato, e solo verso Twitch.

**Il VOD è il gemello del live, per costruzione.**
- Nel mixer ogni canale va al master (il live) e, attraverso un suo «invio»,
  al bus del VOD. L'invio vale 1 o 0: il commutatore cambia solo quel numero,
  quindi funziona anche a diretta in corso. Il bus del VOD prende lo stesso
  volume del master.
- Il dispositivo cattura i due mix **nello stesso campione** (un nodo a quattro
  canali: live sinistra e destra, VOD sinistra e destra), li codifica con due
  codificatori identici con gli stessi tempi, e li mette in coda **a coppie**:
  prima il live, poi il suo gemello (pacco di tipo 3).
- Il server fa uscire il gemello **nell'istante del suo live, o non lo fa
  uscire**; la riserva (il silenzio) riempie le due tracce negli stessi
  istanti. Il VOD non ha mai un buco che il live non ha.
- La traccia del VOD si decide alla partenza: c'è se Twitch è fra le
  destinazioni, se almeno un canale è «Solo live» e se il server la sa fare. Se
  una diretta parte senza, un commutatore cambiato dopo vale dalla prossima, e
  il mixer lo dice.

Le prove: il formato dei pacchi e le coppie (`diretta-dispositivo.test.mjs`);
il gemello allo stesso istante, l'orfano scartato, la riserva sulle due tracce
e la scelta per destinazione (`diretta.test.mjs`); da capo a fondo con ffmpeg
vero e con Google Chrome, dove il live porta voce (440 Hz) e musica (880 Hz) e
il VOD solo la voce (servono ffmpeg dalla 7.1, `SB_FFMPEG_MULTI`, e Chrome,
`SB_CHROME`); nel browser, il bus del VOD che non sente la traccia esclusa e la
risente appena rientra (`verifica-studio-diretta.mjs`); dall'app, i messaggi RTMP
riletti byte per byte (`diretta-rtmp.test.mjs`).

### L'audio di una sola applicazione

Nell'app, su Windows 10 dalla 2004 e su macOS dalla 14.2 (`app/audio-app.js`): si
sceglie dall'elenco delle applicazioni aperte e si prende solo il suo audio, senza
cavi virtuali. Nel browser si passa dal riquadro del browser, che sa dare una
scheda o tutto il computer.

- **Se l'applicazione si chiude la traccia resta** al suo posto e lo dice; quando
  si riapre si ricollega da sola. Lo stesso per microfono, fotocamera e finestre
  condivise che si staccano.
- **Niente doppioni**: se la stessa applicazione si sente anche nell'audio dello
  schermo intero il mixer avvisa, e un tasto zittisce lo schermo. Se la musica è
  «Solo live» ma lo schermo va nel VOD, dice anche quello.
- **La pagina non sceglie processi**: nomina una chiave dell'elenco che le ha dato
  l'app, e la sorgente la compone il processo principale.
- **Una richiesta alla volta, e nessuna può bloccare le altre** (`creaFila` in
  `studio-modello.js`): l'app tiene pronta una risposta sola. Se il sistema non
  risponde entro 75 secondi la traccia lo dice e tocca alla prossima; quel che
  arriva tardi si chiude. Chi sta scegliendo una finestra ha tutto il tempo che vuole.
- **Quello che non serve si spegne**: tolta l'ultima fonte che la usa, la
  fotocamera si spegne davvero, spia compresa. L'audio dei video va in onda solo
  se la loro scena c'è.

Lo guarda `scripts/verifica-studio-audio.mjs`.

### I filtri dell'audio

Il tasto «fx» di ogni canale del mixer (o «Filtri…» nel suo menu) apre la
finestra dei filtri: rumore, toni, volume, limite e ritardo. Il suono si vede
scorrere, prima e dopo.

- **Si parte da un risultato, non dalle manopole.** «Regola sul mio microfono»
  ascolta tre secondi di silenzio e sette di voce, e mette soglia e livello su
  misura. Oppure si sceglie una ricetta. Le manopole restano tutte.
- **La musica si abbassa quando parli.** Vale per ogni canale, e la voce che
  comanda può essere il microfono, un telefono collegato o un ingresso segnato
  «Qui dentro parla qualcuno». Un microfono muto non abbassa niente.
- **Ci si ascolta senza andare in onda.** «Ascoltati in cuffia» manda il canale
  solo in cuffia, e tenendo premuto l'altro tasto si sente senza filtri. Sul
  telefono non c'è: dalle casse tornerebbe nel microfono.
- **Quello che il browser fa da sé** (eco, rumore, volume) si spegne dalla stessa
  finestra. Prima era sempre acceso e non lo diceva nessuno.

I conti li fa `js/studio-voce-conti.js` in un AudioWorklet; `js/studio-voce-giro.js`
lo mette in mezzo solo dove serve. Il suono ha sempre **una strada sola aperta**: i
filtri partono neutri, e quando dicono di essere pronti le due strade si scambiano
allo stesso istante. Quindi accenderli in diretta non lascia buchi né raddoppi, e se
non partono il canale va avanti com'era.

Le scelte stanno nel documento dello Studio (`scelte.audio.filtri`, `voci`,
`pulizia`), quindi si ritrovano anche sull'altro computer. Lo prova
`scripts/verifica-studio-suono.mjs`, misurando il suono che parte per la diretta.

Dal telefono ci si arriva dalla regia: «Altro», «Filtri della voce». Gli effetti
della fotocamera stanno in «Fotocamera». Ascoltarsi in cuffia lì non c'è: il telefono
suonerebbe dalla cassa e il microfono lo riprenderebbe.

### Titolo e categoria

Nella barra in alto c'è sempre scritto cosa vede chi arriva sul canale: titolo e
categoria. Un tocco e si cambiano, prima e durante la diretta; chi li vuole
sempre aperti accende il pannello omonimo. Sono la stessa bozza: quello che
scrivi nel pannello lo ritrovi nella finestra.

- Si manda solo quello che è cambiato, alla porta della Regia
  (`/api/streamer/regia/canale`), che aggiorna Twitch e Kick ciascuna col suo
  permesso. Se Kick ha un altro titolo lo si dice, e si allinea solo se lo chiedi.
- Prima di «Vai live» si ricontrolla: titolo e categoria dell'ultima diretta,
  da confermare o cambiare lì. Non lo chiede se li hai cambiati nell'ultima ora,
  se la diretta va solo dove il titolo non arriva, se manca il permesso, o se
  l'hai spento (nella finestra stessa, o in Impostazioni → Dove va la diretta).
- **Non può impedire di partire**: se la piattaforma non risponde entro quattro
  secondi, o rifiuta il titolo, la diretta parte lo stesso e lo Studio lo dice.
- Gli ultimi sei usati stanno col documento dello Studio, quindi seguono il
  canale su ogni computer.

`js/studio-canale.js`; lo prova `scripts/verifica-studio-canale.mjs`.

### I pannelli di chi sta in onda

Quello che serve durante la diretta sta nello Studio, in pannelli da comporre
(`js/studio-pannelli.js`):

| Pannello | Cosa mostra | Da dove |
|---|---|---|
| Attività | follow, abbonamenti, Bit, Kicks, raid, donazioni, dal più recente | `features/attivita.js`: gli eventi già scritti fra i messaggi e il registro delle donazioni, ultimi tre giorni |
| Come va | spettatori e numeri della serata, o dell'ultima | `/api/streamer/adesso`, ogni minuto se si vede |
| Obiettivi | quanto manca | `/api/streamer/obiettivi`, poi il messaggio `goal` del flusso |
| Tasti | la plancia di CONSOLify | la stessa plancia, le stesse regole |
| Azioni rapide | segna il momento, clip, pubblicità, raid, solo emote, prova un avviso | le porte della Regia |

- **Il cenno senza nomi.** Quando succede qualcosa il flusso dell'overlay porta
  solo `{tipo:'attivita'}`: lo Studio rilegge dalla porta autenticata. Le
  donazioni le vede il proprietario, non chi modera.
- **Rimandare un avviso** lo fa rivedere e basta: niente conti, niente effetti
  (`alerts.rimanda`). Se quell'avviso è spento, lo si dice.
- **Più follow vicini sono una riga sola**, altrimenti una raffica spinge via
  il raid e l'abbonamento appena arrivati.
- **A schede.** Ogni posto (`sx`, `dx`, `giu`) contiene pannelli in vista;
  `sotto` dice chi gli sta dietro, `davanti` quale si vede. `normalizza` mette
  ogni pannello in un posto solo, qualunque cosa ci sia salvata: chi aveva la sua
  disposizione la ritrova, coi nuovi a scheda dietro i vecchi. Un pannello nuovo
  dietro un altro si segna con un punto finché non lo si guarda.
- **Le disposizioni salvate** stanno nel browser, al massimo otto.
- **I tasti comandano lo Studio.** Se OBS non è collegato, i passi «scena» e
  «muto» valgono per le scene e l'audio dello Studio, anche quando si preme dal
  telefono o da una tastiera fisica: passano dal ponte della Regia.
- **Ogni voce si nasconde** dal menù del pannello, e la scelta viaggia con le
  scene (`scelte.pannelli`).

### Registrare

«Avvia registrazione» salva sul computer quello che è in onda, con o senza una
diretta (`js/studio-registra.js`). I fotogrammi li scandisce l'orologio
dell'audio, come nella diretta: a finestra coperta la registrazione continua. Se
c'è una diretta usa la stessa tela e lo stesso audio, e nessuna delle due ferma
l'altra. MP4 dove il browser lo sa fare, altrimenti WebM. Si sceglie la qualità
rispetto alla diretta; nell'app anche di registrare ogni volta che si va in onda
(nel browser no: «Salva con nome» vuole un gesto).

Dove finisce: nel browser lo chiede la finestra «Salva con nome» (senza, il file
si scarica alla fine); nell'app va in `Video/SocialBot Studio`, o nella cartella
scelta, un pezzo al secondo (`app/registra.js`). Nome e cartella li decide
l'app, mai la pagina, e un file che c'è già non si tocca. La cartella che si
mostra esiste: l'app la crea quando la nomina, e lo spazio libero è quello di quel
disco («non lo so» non diventa mai «zero»). Una registrazione fermata prima del
primo secondo non lascia un file vuoto.

### Lo Studio sul sito è quello dell'app

Aprendo Studio Web sul computer la pagina diventa la regia intera, con gli stessi
pannelli, le stesse disposizioni e gli stessi temi dell'app (`studioRegia()`). Il
guscio attorno è descritto in `docs/MENU.md`, «La barra di icone».

### Lo Studio in una finestra a parte

Sul computer lo Studio si **stacca in una finestra sua** («Stacca in una
finestra», in alto a destra): sempre a portata, e il sito resta navigabile.

**L'invariante: una regia sola per browser.** Due finestre con lo Studio
vorrebbero dire due fotocamere aperte, due microfoni, e le scene salvate da
due parti (conflitti di versione). Le finestre dello stesso account si
parlano su un `BroadcastChannel`:
- chi ha la regia si annuncia ogni 2 secondi (in diretta o no, la scena in
  onda, da quando);
- chi apre lo Studio **in una finestra a parte** chiede la regia; chi l'aveva
  salva le scene, spegne fotocamera, microfono e overlay e risponde. Solo
  dopo la risposta la finestra nuova carica le scene: un solo scrittore alla
  volta, per costruzione;
- una **scheda normale** che apre lo Studio mentre un'altra finestra ce l'ha
  **non se lo prende**: mostra il cartello «Lo Studio è in una finestra a
  parte», con «Mostra la finestra» e «Riportalo qui». Prenderlo è sempre una
  scelta esplicita;
- **in diretta il passaggio non stacca il canale**: chi prende la regia
  riapre fotocamera e microfono e riparte con `riprendi` (la stessa strada
  della ripresa dopo un aggiornamento); il server passa il turno, la finestra
  di prima riceve «altrove», si ferma e spegne tutto. Vale nei due versi.

**Il sito se ne accorge.** In ogni scheda c'è una pillola in alto: «● LIVE
12:34» mentre la finestra è in diretta, «Studio» quando è aperta. Un clic la
porta davanti. Se la finestra si chiude in diretta il sito lo dice («Diretta
senza regia») e offre «Riprendi la diretta qui»: intanto sul canale c'è la
scritta di riserva. Se la finestra smette di annunciarsi (si blocca) per 6
secondi, vale come chiusa.

**Dentro la finestra** c'è solo lo Studio: niente barre del sito. Un link a
un'altra scheda si apre nella finestra principale; il titolo della finestra
dice «● LIVE 12:34 · Studio», così si ritrova fra le finestre aperte.
«Rimettilo nel sito» la riporta indietro.

**Tasti sul computer**, come i tasti rapidi di OBS: **1–9** mandano in onda
le scene (in modalità studio le mettono in anteprima), **M** zittisce e
riaccende il microfono, **T** fa la transizione in modalità studio. Mentre
si scrive in un campo i tasti non fanno niente. In Impostazioni, «Scorciatoie»,
se ne scelgono altri per diretta, registrazione, audio, transizione e scene
(`js/studio-tasti.js`); nell'app valgono anche con un gioco davanti. Una lettera
da sola e le combinazioni del sistema (copia, incolla, chiudi) non si possono
prendere.

### La fotocamera del telefono

**Il difetto da cui si parte.** Andando in verticale dal telefono la
fotocamera usciva ingrandita tre volte. Lo Studio chiedeva l'immagine coi
numeri del verticale (720×1280). Ma i browser applicano i vincoli sempre come
il sensore, in orizzontale: Safari su iOS 26, chiesto il verticale, rende il
formato orizzontale del sensore senza girarlo (WebKit 323550). E lo Studio
disegnava ogni fotocamera «a riempire»: un 16:9 dentro un 9:16 lascia vedere
il 32% della larghezza, cioè uno zoom di 3,16 volte.

**Corretto per costruzione.**
- La fotocamera si chiede sempre coi numeri orizzontali: è il telefono a
  girarla come lo si tiene. Non ci si fida di quello che la traccia dice di
  sé: si disegna dal frame vero, a ogni fotogramma, e quando il frame cambia
  forma (si gira il telefono) il `<video>` lo dice e la tela si ridisegna.
- Una geometria sola, pura, nel modello: `inquadra(frame, riquadro,
  inquadratura, {zoom, specchio})`. Garantisce, e il collaudo lo prova su
  migliaia di casi: la parte presa sta dentro il frame, il disegno sta dentro
  il riquadro, le proporzioni restano quelle vere (niente stirato).
- Tre modi, per ogni fonte e per ogni formato, salvati con la scena:
  **Automatica** (di serie) riempie il riquadro, ma se per riempirlo dovesse
  tagliare più di un terzo dell'immagine la mostra intera; **Riempi** taglia i
  bordi sempre; **Intera** non taglia mai. Le bande che restano sono lo stesso
  video, sfumato e scurito, come fanno le app dei social; per le immagini
  restano trasparenti (un logo PNG non prende un fondo).
- Dove l'immagine è tagliata o ingrandita si sceglie quale parte si vede: con
  due dita sulla regia, coi cursori nelle Proprietà sul computer. Il centro non
  esce mai dal frame, e dove non c'è margine non si muove (uno zoom dopo non
  salta al bordo).

**Lo zoom è della fotocamera, come nell'app Fotocamera:** vale in tutte le
scene e in tutti e due i formati. Se la fotocamera ha uno zoom suo (molti
Android, alcuni iPhone) lo Studio usa quello, e l'immagine resta nitida; se
non ce l'ha, o lo rifiuta, ingrandisce lo Studio, fino a 3×, e lo dice (oltre
2× si sgrana). Lo zoom non resta mai senza effetto. Torna a 1× quando si
cambia fotocamera, come nel telefono.

**L'obiettivo.** Il foglio «Fotocamera» elenca le fotocamere coi nomi che dà
il telefono, già nella sua lingua (grandangolo, ultra grandangolo,
teleobiettivo, frontale); quelli di Android («camera2 0, facing back») si
leggono «Dietro 1», «Davanti 2». L'obiettivo scelto si ricorda per il suo lato:
girando e tornando dietro torna quello. Se un obiettivo ricordato non c'è più
(un altro telefono, un permesso tolto) si apre quello di serie, senza errori,
e lo si dimentica. Scelte e specchio stanno nel browser del dispositivo, non
sul server.

**Specchia** vale per la fotocamera davanti: anche il pubblico vede come allo
specchio, e le scritte escono al contrario; di serie è spento.

**Luce e torcia** compaiono solo dove la fotocamera le sa fare (la luce è la
compensazione dell'esposizione di Chrome su Android).

**Il telefono storto.** Se la diretta è verticale e il telefono è tenuto di
lato (o il contrario), l'immagine si vede intera con le bande sfumate e la
regia dice come tenerlo; raddrizzato, l'avviso sparisce da solo.

**Sul computer** le Proprietà di ogni webcam, schermo, video o immagine
hanno «L'immagine nel riquadro» e i due cursori per spostarla; sotto la
scelta della fotocamera, lo zoom e lo specchio. Un microfono o una fotocamera
attaccati dopo compaiono da soli.

### Più dispositivi, una regia

Chi fa IRL, o vuole cambiare stanza senza portarsi dietro il computer, collega
alla regia il telefono: anche più di uno, un tablet, un altro computer. Il
computer con lo Studio aperto fa il lavoro pesante: compone le scene, codifica,
manda alle piattaforme. I dispositivi mandano solo il loro video e la loro
voce, e diventano:

- **un'inquadratura in più**: la fonte «Telefono o altro dispositivo», in
  qualunque scena, che si sposta, si inquadra e si zooma come una webcam;
- **il protagonista**: «Fallo protagonista» crea (o ritrova) la sua scena, col
  suo video a tutta tela sotto l'overlay e la sua voce, e la manda in onda. In
  quella scena il microfono del computer tace. È una scena come le altre: lo
  streamer la cambia come vuole, e i microfoni di ogni scena si scelgono.

Il controllo resta alla regia del computer, in tutti e due i casi.

**Il modello.** Tre ruoli. La REGIA è una finestra dello Studio del
proprietario, una per canale. Il DISPOSITIVO manda video e audio alla regia e
non codifica niente per le piattaforme. COMANDA è un diritto in più: dal
dispositivo si cambia anche scena, si prende la scena, si legge la chat, si
chiude la diretta tenendo premuto. Ce l'ha di serie il telefono dello
streamer entrato col suo account; non ce l'ha chi entra col QR (un amico che
fa da operatore); si cambia dalla regia, dispositivo per dispositivo.

**Come si collega.**
- Dalla regia, «Collega un telefono» mostra un QR, un link e un codice di sei
  cifre: valgono una volta e per dieci minuti. Il telefono inquadra il QR (o
  apre `socialbot.live/cam` e scrive il codice), si dà un nome e si collega.
  Da quel momento si ricorda: torna con un tocco, senza codice.
- Il telefono dello streamer, già entrato col suo account: lo Studio aperto
  sul telefono, se la regia è sul computer, propone «Collega come
  fotocamera». Niente codice, e riusa la sua chiave: ricollegarlo non crea un
  dispositivo nuovo.

**Cosa vede chi è inquadrato.** Bordo rosso e «IN ONDA» quando la sua
immagine è nella scena in onda (in uno dei formati che vanno in diretta),
verde e «IN ANTEPRIMA» nella modalità studio, niente altrimenti; il telefono
vibra quando entra in onda. Poi la qualità della rete, la batteria, lo
schermo che resta acceso, e i tasti: microfono, gira, zoom (il suo, o quello
della regia se la fotocamera non ne ha uno), obiettivo, torcia. Il foglio
«Altro» stacca la fotocamera (con «Ricollega» per tornare) o la dimentica.

**I microfoni della scena.** Ogni scena dice quali microfoni vanno in onda:
quello del computer (di serie), quelli dei dispositivi che si vedono nella
scena, tutti e due, o nessuno (pausa). Un dispositivo che non si vede in
scena non parla. Il mixer ha un canale per dispositivo, col suo volume.

**Se il protagonista si perde.** Resta l'ultimo fotogramma; dopo 5 secondi
senza segnale si torna alla scena di prima (o alla prima scena senza di lui),
e la regia lo dice. Quando torna, e in onda c'è ancora la scena di ripiego,
dopo 2 secondi di segnale buono si torna a lui da soli. Se intanto lo
streamer ha scelto un'altra scena, vale la sua scelta.

**Un tunnel che sappiamo solo noi due** (`js/tunnel.js`). Il video è cifrato da
sempre, ma i due si scambiano i certificati attraverso il nostro server: chi
stesse lì in mezzo potrebbe darne uno suo a ognuno. Perciò il saluto si firma,
con una chiave che il server non vede mai:
- **dal QR.** Il segreto nasce nel browser della regia e sta nel link dopo il
  cancelletto, la parte che un browser non manda a nessuno. Vale per un telefono
  solo e per un quarto d'ora;
- **dalla passkey.** Il telefono dello streamer su `/cam?io` entra con la passkey,
  e lo stesso tocco crea la chiave (estensione PRF, con un sale suo: non è la
  chiave della bolla). Il computer la chiede una volta, poi ogni dispositivo con
  quella passkey entra già confermato. Dentro l'app per Mac le passkey non vanno:
  lì c'è il QR.

Il telefono firma la sua offerta; la regia risponde firmando insieme la risposta e
l'offerta. Confermato una volta, non si torna indietro: un saluto senza firma, o con
una sbagliata, la regia lo ferma e il telefono non manda niente. Le chiavi stanno
nel browser, usabili ma non leggibili (`extractable: false`), e un dispositivo tolto
perde la sua. Chi entra col codice di sei cifre resta «non confermato»: si vede, si
conferma col QR della sua riga, e con «Solo dispositivi confermati» aspetta. Un
computer nuovo il telefono non lo conosce: lo si conferma, o «Manda lo stesso» per
quella volta.

Da cosa protegge: da chi sta in mezzo, cioè i segnali, il ponte, l'archivio del
server. Da cosa no: da un sito che servisse codice cambiato apposta. Prove:
`test/unita/tunnel.test.mjs`, e `scripts/verifica-studio-tunnel.mjs`, dove il server
ci prova davvero.

**La tenuta, corretta per costruzione.** Il video va da pari a pari; il
server passa solo i segnali per trovarsi. Da qui gli invarianti:
- un buco dei segnali (il server che si riavvia, un proxy, il telefono che
  cambia antenna per un attimo) non tocca un collegamento vivo. Il telefono,
  se la regia sparisce dai segnali ma il video passa, aspetta 10 secondi
  prima di chiudere; la regia non chiude un collegamento vivo perché il
  telefono è sparito dai segnali;
- ogni regia ha un suo «giro»: la stessa finestra che si ricollega tiene il
  suo, una finestra nuova (pagina ricaricata, altra scheda) ne ha uno nuovo,
  e i dispositivi rifanno il collegamento da capo. Un riavvio del
  collegamento (ICE restart) verso una regia che quella sessione non l'ha
  mai vista girerebbe a vuoto: non si fa;
- una regia in diretta non si ruba: un'altra finestra aspetta. Ferma, la
  regia passa all'ultima finestra aperta, e la vecchia lo dice col tasto
  «Fai la regia da qui»;
- un collegamento che cade con la stessa regia si riprende da solo (ICE
  restart dopo 4 secondi di silenzio); se in 20 secondi non riparte, si
  rifà da capo e il telefono dice di provare la stessa Wi-Fi del computer;
- i segnali arrivano per il flusso di sempre del sito (`flusso.js`: riapre
  dopo un 502, sente il battito ogni 25 secondi e si accorge di un
  collegamento rimasto appeso); il telefono a ogni apertura chiede un
  biglietto nuovo, monouso, perché la sua chiave non stia in un indirizzo.

**Cosa si vede sul telefono.** La propria fotocamera, dal vivo e senza ritardo,
perché è presa lì e non fa il giro dal computer. Sopra, la chat: il tasto «Chat»
la apre e la chiude, in «Altro» si sceglie la grandezza delle scritte, e il
telefono se lo ricorda. La vede ogni dispositivo, anche chi non fa regia; dal
computer si toglie a chi si vuole («Vede la chat», `scelte.senzaChat`). Aprendola
arrivano le ultime venti righe; chiusa, o col telefono in un'altra app, non si
manda niente. Passa dal canale cifrato fra i due, non dal server, e un messaggio
tolto dai moderatori sparisce anche lì. L'immagine finita della regia non torna
sul telefono: fra andata, composizione e ritorno arriverebbe troppo in ritardo
per inquadrarsi.

**Quanti.** Ricordati fino a 8 per canale, collegati insieme fino a 4; il
nono prende il posto di quello visto meno di recente e non collegato. Il
computer decodifica un video per dispositivo: quattro 720p a 30 fotogrammi
stanno in un portatile recente. La qualità (720p o 1080p) si sceglie dalla
regia, dispositivo per dispositivo.

**Sicurezza e dati.**
- La chiave del dispositivo sta solo nel suo browser: il server ne tiene
  l'impronta (sha256), il nome dato al dispositivo (cifrato), se comanda, e
  quando è stato creato e visto. Togliere un dispositivo spegne subito la sua
  chiave, e il telefono lo dice.
- Il video è cifrato da un capo all'altro (DTLS-SRTP). Di solito non passa dal
  server; quando le reti non si parlano passa dal ponte, che non può vederlo e
  non registra niente.
- I segnali passano solo fra la regia di un canale e i dispositivi di quel
  canale; messaggi piccoli (24 KB), a numero limitato.
- Inviti e biglietti per ascoltare stanno solo in memoria: monouso, dieci
  minuti e un minuto. I codici sbagliati hanno un tetto per indirizzo (10 al
  minuto) e in tutto (200 al minuto): chi prova da mille indirizzi non
  indovina un codice di sei cifre nei dieci minuti in cui vale.
- Batteria e rete del telefono vanno alla regia per il canale diretto, non al
  server. Cancellare l'account dimentica dispositivi, inviti e collegamenti.

**Quando le reti non si parlano.** Quasi sempre telefono e computer si
trovano da soli, coi server STUN pubblici (Google, Cloudflare). Alcune reti
mobili o aziendali non lo permettono, e allora si passa dal **ponte**: un
ripetitore TURN nostro (RFC 8656, `src/ponte/`), senza librerie, in un
container tutto suo sulla porta 3478, UDP e TCP.

È l'idea di Tailscale, che prova la strada dritta e tiene un ripetitore di
riserva, senza far installare una VPN: il telefono apre una pagina e basta. Una
VPN vera chiederebbe un'app da scaricare e il permesso di instradare tutto il
traffico del telefono, per portare un video che sa già andare da solo.

**La porta è di chi è entrato.** È la regola del padrone di casa: se sei
autenticato passi, se no no. Il portinaio (`creaPortinaio`, in
`src/features/ponte.js`) mette in lista l'indirizzo di chi è collegato adesso:
la regia con la sua sessione, il telefono con la sua chiave. In lista c'è un
segno dell'indirizzo, mai l'indirizzo, e vale per il canale di chi l'ha portato.

- **Di serie è spento.** Serve solo a chi usa il telefono come camera fuori dalla
  rete di casa: finché lo streamer non lo accende («Uso il telefono come camera
  anche fuori casa») il server non mette in lista nessuno e non firma permessi.
  La scelta sta nello Studio e la fa rispettare il salotto, non la pagina.
  Spento, chi era dentro esce subito; chiuso lo Studio, niente permessi nuovi.
- Se in lista non c'è nessuno, il ponte non ascolta nemmeno.
- Se c'è qualcuno, a tutti gli altri non risponde: in UDP niente, nemmeno un no;
  in TCP il collegamento cade appena nato, prima di leggere un byte. Chi fa una
  scansione può accorgersi che lì c'è qualcosa, non cosa.
- Essere in lista non basta: serve anche il permesso firmato, qui sotto.
- La lista si rinnova finché dispositivo e regia sono collegati al sito e scade
  da sola due minuti dopo. Un dispositivo tolto esce subito, col video che aveva.
- Capita che il video esca da un indirizzo diverso da quello con cui si apre il
  sito (reti mobili, relay della privacy). Quello lo dice il dispositivo, da
  autenticato, nei messaggi con cui si presenta: al massimo quattro.
- Se la lista manca o è rovinata, non passa nessuno.

Due apparecchi dietro lo stesso indirizzo pubblico per il ponte sono uguali: un
vicino di rete può vedere che risponde, ma senza il permesso non entra.

Per il resto il ponte è chiuso per costruzione:

- **Non sa niente.** Non vede né il `.env` né i dati: ha in comune col bot una
  cartella con la lista e una parola, che il bot inventa la prima volta. Il bot ci
  firma permessi a tempo (sei ore), il ponte li riconosce. Del canale ci sta
  scritto un segno, non il nome: il permesso viaggia in chiaro, e su una rete
  aperta nessuno deve poter legare un indirizzo a uno streamer. I pacchetti che
  gli passano sono già cifrati fra i due dispositivi (DTLS-SRTP): non può vederli.
- **Non è una porta verso internet.** Gli indirizzi che dà sono finti
  (192.0.2.1, quelli dei manuali): esistono solo dentro il ponte, e portano solo
  da un dispositivo all'altro **dello stesso canale**. Verso ogni altro
  indirizzo, compresi quelli della rete del server, risponde no.
- **Ha dei tetti** (`LIMITI_PONTE`): 64 collegamenti e 5 MB/s per canale (una
  decina di 1080p), 4000 e 25 MB/s in tutto, 40 risposte al secondo per
  indirizzo a chi è in lista ma non si è ancora presentato. A canale pieno si libera il posto
  fermo da più tempo, perché un telefono che cambia rete non saluta. Un messaggio
  che lo fa inciampare non lo spegne agli altri.
- **Se manca non si ferma niente.** Sta in un profilo suo e parte dopo che il
  bot è già su: se la porta è occupata l'aggiornamento finisce lo stesso, e lo
  dice. Chi lo ferma a mano lo ritrova fermo.

Nello Studio, accanto al segnale di ogni dispositivo, si legge la strada che fa
il video: «stessa rete», «dritto», «dal ponte». Il pannello prova il ponte dalla
rete dello streamer, perché dal server non si vedrebbe un firewall che lo
chiude, e dice se risponde. La spunta «Uso il telefono come camera anche
fuori casa» lo accende. Chi se la dimentica non resta a piedi: se dopo 12 secondi
il video non ha trovato la strada, la riga del dispositivo chiede se è fuori casa
e lo accende con un tocco. Dal telefono c'è «Sono fuori casa»: con un dispositivo
che può fare regia il ponte si accende da solo, con gli altri il computer lo dice
e decide lo streamer. Coi dati del telefono
un 720p consuma circa 1,1 GB l'ora, un 1080p circa 2, dritto o dal ponte che sia.

Quello che resta fuori: le reti che lasciano passare solo la 443. Lì il ponte
non risponde, e la regia dice di usare la stessa Wi-Fi.

Chi ha già un coturn può usare il suo: con `TURN_URL` e `TURN_SEGRETO` nel
`.env` (`use-auth-secret`, e la stessa parola in `static-auth-secret`) i
dispositivi passano da quello, e il nostro non serve. Gli intervalli privati
vanno negati a mano, con `denied-peer-ip`: coturn di suo porta ovunque.

**Dove sta.** Il salotto dei segnali in `src/features/studio-dispositivi.js`
(puro, provato in `test/unita/studio-dispositivi.test.mjs`); le rotte in
`src/web/rotte-dispositivi.js`; la pagina del telefono `cam.html`, `cam.js`
e `js/studio-camera-remota.js`; la regia in `js/studio-remoti.js` e nello
Studio. Il ponte in `src/ponte/` (il protocollo in `ripetitore.js`, puro, provato
in `test/unita/ripetitore.test.mjs`; la rete in `avvio.js`), la parola in
`src/features/ponte.js`, e `verifica-studio-ponte.mjs` che ci fa passare due
telefoni senza altra strada. Il modello (fonte `remota`, microfoni della scena, protagonista,
tally, ripiego) in `studio-modello.js`.

**Il collaudo** (`scripts/verifica-studio-dispositivi.mjs`): una regia e dei
telefoni veri, con la fotocamera finta di Chromium, in WebRTC attraverso le
rotte vere e l'archivio cifrato. Misura il video che arriva e si disegna,
il bordo rosso, il protagonista con la sua voce e il computer muto, chi
comanda, la caduta e il ritorno, i buchi dei segnali (si tagliano dal
server) che non staccano il video, la regia che passa a un'altra finestra,
il telefono dello streamer che non si moltiplica, la revoca, e la pagina del
telefono in verticale e di lato. Con `--selftest` rimette un difetto per
promessa e li vuole rossi tutti.

## Dopo: le scene dell'Overlay Studio

Il passo dopo: lo Studio della diretta parte anche dalle scene che lo
streamer ha già fatto nell'Overlay Studio, oltre alle sue. Una scena è l'overlay di sempre più le sorgenti
(schermo, camera, immagini) messe sotto o sopra i suoi elementi, con lo stesso
ordine dei livelli. Una scena, un posto dove si modifica: quello che va in OBS
come sorgente browser e quello che va in onda dallo Studio sono la stessa cosa.

**Come si compone senza pesare.** La scena è una pagina: le sorgenti sono
elementi video, l'overlay è quello che è già. A comporla è il browser stesso,
con la scheda video, come fa con qualunque pagina; poi si cattura l'elemento
della scena già composto (Element Capture o Region Capture di Chrome) e si
codifica. Nessun fotogramma passa dal JavaScript, e la trasparenza non serve
perché la composizione è già fatta.

Scene speciali, fatte nello stesso editor: «sta per iniziare», «pausa»,
«torno subito», «fine». La scena «torno subito» è anche quella che va in onda
quando il dispositivo sparisce: si codifica prima di partire (vedi sopra).

Cambio di scena: a mano, con un tasto, dal telefono (regia), o da solo con gli
automatismi della regia che ci sono già (eventi, pubblicità, raid). Transizioni
a taglio, dissolvenza o con un video.

## Le sorgenti

| sorgente | come | limiti veri |
|---|---|---|
| schermo, finestra, scheda | `getDisplayMedia` | il browser chiede ogni volta quale |
| camera, schede di acquisizione (Elgato e simili) | `getUserMedia`: le schede di acquisizione si vedono come camere | |
| microfoni | `getUserMedia`, con riduzione del rumore ed eco | |
| il telefono come camera | il telefono entra da un QR e manda il video al pc da pari a pari (WebRTC); il server fa solo da tramite per presentarli | |
| immagini, video, testi, widget | elementi della scena | |
| pagine web | iframe nella scena | i siti che vietano di farsi incorniciare non si vedono |
| audio del gioco | audio di sistema da `getDisplayMedia` | intero sistema solo su Windows e ChromeOS; su macOS solo l'audio di una scheda; mai di una sola applicazione (lo fa OSify con PipeWire) |

## L'audio: un mixer vero

Ogni sorgente audio è un canale del mixer (Web Audio): volume, muto, misuratore,
ascolto in cuffia. Per canale: porta del rumore, compressore, equalizzatore,
limitatore (AudioWorklet, sul dispositivo) e abbassamento automatico della musica
quando lo streamer parla: ci sono, vedi «I filtri dell'audio». Manca ancora il
premi-per-parlare. I suoni degli alert e degli effetti passano dal mixer come un
canale, non da un'uscita a parte.

Mix diversi per uscite diverse: per esempio la traccia per i VOD di Twitch
senza musica (il problema dei diritti), e la diretta con. Il dispositivo
codifica due tracce audio, che costano poco.

## Le uscite

Per ogni piattaforma: accesa o spenta anche a diretta in corso, la qualità
(una versione per piattaforma se serve), il mix audio. In più la registrazione
sul dispositivo, a qualità piena, mai sul server.

## Prima di andare in onda

Un controllo che dice in un colpo d'occhio: permessi di camera, microfono e
schermo; codifica con la scheda video sì o no; prova della banda in uscita e
qualità consigliata; scena e sorgenti pronte. Una tenda per la privacy: si
cattura una finestra e non lo schermo intero, e una scena «coperta» con un
tasto, per le notifiche e le password.

## Quello che resta a OBS

Il browser non sa: plugin VST, NDI, camera virtuale; e l'audio di una sola
applicazione e i tasti globali li ha solo l'app. Per ora lo Studio tiene una
webcam e una cattura per volta, senza filtri sull'audio. Per chi gioca su
un pc solo con giochi pesanti OBS resta una strada buona, e con la strada 3
prende comunque multistream e immagine di riserva da SocialBot. Lo Studio non
promette di sostituire OBS per tutti: promette di non servire per la maggior
parte.

## Più potenza dall'hardware: tre livelli, non uno

Il browser ha un tetto (sopra). Per chi vuole tutto l'hardware ci sono tre
strade, in ordine di costo:

1. **OBS come motore, comandato da SocialBot.** Il ponte della regia
   (docs/REGIA-PONTE.md) parla già con OBS dal websocket pubblico, stabile fra
   le versioni. Da lì SocialBot può creare e tenere allineate le scene (le
   stesse dell'Overlay Studio, con l'overlay come sorgente browser), i filtri
   audio e l'uscita verso il tramite con un gettone della sessione: la chiave
   della piattaforma resta sul server. OBS porta tutto quello che il browser
   non ha (audio di una sola applicazione su Windows, NVENC/QSV/AMF/VideoToolbox,
   VST, NDI, camera virtuale, scorciatoie globali) e lo streamer non configura
   niente a mano. Costo basso: nessun binario nostro da firmare e mantenere.
2. **Un'applicazione nostra sul dispositivo** («il ponte di SocialBot»), solo
   se le misure diranno che serve: per esempio l'unione di più connessioni
   (wifi e telefono insieme) per le dirette in giro, o l'audio di una sola
   applicazione su macOS senza OBS. Regole se si fa: si collega lei al server
   (nessuna porta aperta sul pc), si abbina con una passkey o un codice breve,
   esegue solo un elenco chiuso di comandi, si aggiorna da sola con firma
   verificata. Costo vero: tre sistemi, firma su Windows e notarizzazione su
   macOS, manutenzione a ogni sistema nuovo.
3. **OSify**, dove tutto questo è già di casa (PipeWire, codificatori, QoS).

In tutti e tre i casi il dispositivo dice al pannello cosa sa fare (scheda
video, codificatori, audio per applicazione, camere) e lo Studio sceglie da
sé: lo streamer non deve sapere cos'è NVENC. E il server resta un tramite:
nessuna di queste strade gli aggiunge lavoro.

## Cose da verificare prima del codice (fase 0)

- che cosa accettano davvero le tre piattaforme: codec (H.264, HEVC, AV1),
  1440p e 4K, bitrate massimi, RTMPS, un header di sequenza nuovo a metà
  diretta (serve per cucire il giro dell'immagine);
- WebCodecs sui dispositivi veri: codifica con la scheda video, AAC (su Linux
  Chromium non c'è: serve un codificatore AAC in WebAssembly sul dispositivo);
- Element Capture / Region Capture: su quali Chrome, e se la scheda catturata
  continua a disegnare quando lo streamer è nella finestra del gioco (una
  finestra a parte o il Picture-in-Picture del documento la tengono viva);
- tracce audio multiple attraverso il tramite (la traccia VOD di Twitch);
- WebTransport: Caddy oggi non lo inoltra. Si parte da WebSocket con controllo
  del flusso fatto da noi; QUIC dopo;
- la chiave di trasmissione: Twitch la dà col permesso già previsto, YouTube
  dalle sue API, Kick da verificare (altrimenti la incolla lo streamer). Resta
  cifrata sul server e non arriva mai al browser.

## Le prove

Un browser senza schermo trasmette a un ricevitore RTMP locale, con la rete
sporcata apposta (`tc netem`: perdite, cali, interruzioni). Si misura:
- che il server non decodifichi mai (nessun `-c:v` che non sia `copy`, CPU
  piatta);
- audio e video allineati, fotogramma chiave ogni 2 secondi;
- il giro dell'immagine entra entro N secondi e la diretta non cade;
- la diretta riprende al ritorno del dispositivo;
- la banda rispetta il tetto del piano.

Ogni garanzia si prova rompendola.
