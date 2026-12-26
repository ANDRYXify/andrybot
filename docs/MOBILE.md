<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Il telefono

I file del sito non hanno commenti: quello che spiegherebbero sta qui.

## Il difetto: la generosita del desktop diventa un muro

Il pannello su desktop e **una pagina** — c'e spazio per titolo grande, guida aperta e controlli
tutti insieme. Su un telefono da 844 px quella stessa generosita significava che, aprendo una
sezione, il **primo controllo toccabile stava a 870 px**: piu di una schermata intera di preambolo
(banner, occhiello, titolo, sottotitolo, «Come funziona» aperto, «Apri/Riduci tutto», suggerimento)
prima di vedere una sola cosa per cui eri entrato. Il tema non c'entrava: era la gerarchia.

Misurato: primo controllo da **870 px a 528 px**, altezza della sezione da **4062 px a 3708 px**.

## La postura mobile: un'app, non una pagina

Sotto i **720 px** e con `body.con-nav` (solo il pannello, mai la vetrina):

**Barra in basso** (`.barra-giu`, generata da `barraGiuHtml`). Cinque voci sotto il pollice:
Stato · Bot · Chat · Diretta · Altro. Le tre di mezzo sono i gruppi di `GRUPPI` e portano alla loro
prima scheda sbloccata; «Altro» apre il cassetto con tutto il resto e si accende quando la sezione
corrente non e in nessuna delle quattro — cosi sei **sempre** da qualche parte. Icone prese da
`ICONA` della prima scheda del gruppo: nessun set nuovo da mantenere. `env(safe-area-inset-bottom)`,
z-index 49 (sotto il velo del cassetto, che e 50: la barra si oscura col resto).

**Capo compatto.** `--top-h` scende da 60 a 54 px. Quando l'`h1` grande esce dallo schermo, un
`IntersectionObserver` mette `body.titolo-via`: il nome della sezione compare nella barra in alto e
la scritta del marchio si ritira. Un osservatore solo, nessun lavoro per fotogramma. L'hamburger
sparisce: la voce «Altro» fa gia quel lavoro.

**La guida chiusa di default.** `guidaSchedaHtml` apriva sempre. Su schermo stretto parte chiusa
(la scelta di chi la apre resta ricordata come prima). E il risparmio piu grande: ~600 px per
sezione, su ogni sezione.

**Chi possiede lo stato.** `aggiornaBarraGiu()` e `osservaTitolo()` si chiamano da dentro
`aggiornaTestataPagina()`, non da `render()`: `vaiAScheda` non passa da `render()`, e agganciandoli
li la barra e il capo non possono restare indietro rispetto al titolo — sono lo stesso stato.

**Densita e dettagli.** Carte piu strette, titolo a 1.42rem, «Apri/Riduci tutto» ridotti e allineati
a destra, il suggerimento nascosto. La coppia bottone + spiegazione (`p:has(> .btn):has(>
.suggerimento)`) si impila invece di far tracimare il testo fuori dalla carta. La riga
dell'interruttore manda le pillole a capo invece di spezzare «Bot acceso». Il banner dei cookie e la
lente si alzano sopra la barra. La plancia non ha un pulsante, da nessuna parte: si apre con Ctrl+G,
col tasto menu di un controller o dalla ricerca.

**Copy che sa dov'e.** `tocco()` (`pointer: coarse`) trasforma «Clicca il titolo» in «Tocca il
titolo».

## Cosa NON e cambiato

Sopra i 720 px non c'e la barra in basso: la guida e aperta, la plancia c'e, e il menu e
l'hamburger o, dai 1024 px, il menu di lato (sotto).

## Il menu: uno solo, due modi di mostrarlo

Prima in alto c'era una barra a tendine, che si ritirava nel cassetto quando le
voci non ci stavano. Misurandolo su un computer vero, pero, non ci stavano quasi
mai: sotto i 1280 px il cassetto c'era per regola, a 1366 px perche le voci non
entravano, e con otto gruppi la barra si vedeva solo sugli schermi piu larghi.
Sul computer ogni scheda costava due clic, e dove eri lo diceva solo il titolo.

Adesso il menu e **uno**: l'elenco del cassetto (`navDrawerHtml`). Cambia solo
come si presenta:

| larghezza | il menu |
|---|---|
| fino a 720 px | la barra in basso, e «Altro» apre il cassetto |
| da 721 a 1023 px | l'hamburger apre il cassetto |
| da 1024 px (64rem) | il cassetto sta fermo a sinistra, sempre aperto; a tutto schermo torna cassetto |

I 1024 px non sono un numero a occhio: sono il menu (15rem) piu la colonna piu
stretta in cui le carte stanno ancora comode accanto a lui (49rem). Da li in su
c'e posto per tutti e due.

Di lato, il cassetto perde quello che serviva solo al cassetto: la testata con
la X, il velo dietro, l'hamburger. Gli strumenti (lingua, suono, tema, aiuto,
cambio canale, esci) tornano nella barra in alto, dove adesso c'e spazio.

**A tutto schermo il menu torna cassetto.** Nelle pagine di lavoro larghe
(Overlay Studio, Grafiche, Pagina link, Donazioni) la testata ha il tasto
«Tutto schermo»: il menu lascia il lato e si apre dall'hamburger, che sta
accanto agli strumenti in alto, e la pagina prende tutta la larghezza. Non è lo
schermo intero del browser: si toglie solo il menu. Lo sceglie chi lavora, e la
scelta si ricorda **per ogni pagina** (`schermoPieno:<scheda>`); nelle altre
pagine il menu torna di lato da solo (`body.tutto-schermo`, `SCHEDE_LARGHE` in
`app.js`). Prima la scelta era una sola per tutte: acceso il tutto schermo in
Donazioni, si accendeva anche in Pagina link, che chi la usava voleva col menu
di lato. Una scelta fatta in una pagina non cambia le altre. Nello Studio conta
di più: di lato il menu si prende 240 px, e a 1440 la tela passa da 491 a 785.
Le misure e il resto dello spazio della tela stanno in `docs/BANCO.md`.

Tre cose che valgono per come e fatto, non per un controllo in piu:

- **Nessun secondo elenco da tenere allineato.** Le tendine in alto avevano il
  loro HTML, i loro tasti e la loro misura: sono sparite, insieme a
  `misuraBarraTop` e `barra-stretta`.
- **La voce accesa ha una regola sola**, `voceAttiva`. La usano il disegno del
  menu e il cambio di scheda, e accende la voce anche quando sei in una scheda
  sorella della stessa famiglia. La voce accesa ha `aria-current="page"`, cosi
  anche chi usa un lettore di schermo sa dove si trova.
- **Di lato il cassetto non si apre.** Se la finestra si allarga col cassetto
  aperto, si chiude da solo (`matchMedia`), e di lato il velo non esiste. Uno
  stato che li non ha senso non puo restare acceso.

Con trenta voci a sinistra, arrivare al contenuto con la tastiera voleva dire
premere Tab trenta volte: il primo Tab della pagina fa comparire «Vai al
contenuto».

### I gruppi si chiudono, come vignette

Trenta voci aperte erano un elenco da scorrere ogni volta. Adesso ogni gruppo è
una vignetta, col bordo a mano e la didascalia nera come le carte della pagina,
e la didascalia è un bottone (`aria-expanded`) che apre e chiude il gruppo.
Resta aperto **il gruppo della scheda in cui sei**: cambiando scheda si apre
il suo e si chiudono gli altri (`apriGruppiDi`), e quelli aperti a mano restano
aperti finché non cambi scheda. Un gruppo di una voce sola col nome del gruppo
(«Stato») non ha didascalia e non si chiude.

Due cose tenute per costruzione:

- **La voce accesa non sta mai in un gruppo chiuso**: il cambio di scheda apre
  il suo gruppo nello stesso passo in cui accende la voce (`aggiornaStatoNav`).
- **Una novità non si perde in un gruppo chiuso**: la didascalia mostra lo
  scoppio «!» finché il gruppo è chiuso, e lo nasconde quando lo apri, perché
  allora si vede sulla voce. Le voci di un gruppo chiuso sono `hidden`: non si
  raggiungono col Tab e il lettore di schermo non le legge.

La voce accesa è un timbro: fondo del colore del marchio, bordo e ombra
d'inchiostro, un filo storta. Il nome più lungo dei gruppi («Durante la
diretta», «Durante el directo») con lo scoppio accanto sta su una riga sola di
lato: misurato, 127 px di testo in 129 di posto.

### Le colonne si scelgono sullo spazio che c'è, non sulla finestra

Il menu fermo di lato si prende 15rem (240 px): da 1024 px in su la finestra
non è più lo spazio del contenuto. Una soglia scritta sulla finestra prima del
menu di lato mente di 240 px, e l'editor della pagina link e delle donazioni ci
è cascato: sceglieva tre colonne da 1380 px di finestra, ma a 1440 la sua carta
è larga 946 px, comandi (21rem) e ispettore (26rem) se ne prendevano 752 e
all'anteprima restavano 159. Il telefono schiacciato, una parola per riga.

Adesso l'editor è un contenitore (`.lp-casa`, `container: lp`)
e le colonne le sceglie sulla propria larghezza. Le soglie sono la somma delle
colonne con l'anteprima al suo minimo, cioè il telefono (24rem) con la sua
cornice (0,8rem per lato), 26rem:

| colonne | soglia | conto |
|---|---|---|
| una | sotto 51,1rem | comandi, ispettore e anteprima uno sotto l'altro |
| due | da 51,1rem | 24 + 1,1 + 26 |
| tre | da 75,2rem | 21 + 1,1 + 26 + 1,1 + 26 |

`test/contratto/editor-colonne.test.mjs` legge i numeri dal foglio di stile e
rifà i conti: una colonna cambiata senza la sua soglia è rossa.

Lo spazio largo (il contenuto senza il tetto dei 1080 px, col margine stretto)
lo chiede l'editor, non la scheda: la regola guarda se nella scheda aperta c'è
una casa dell'editor visibile (`.lp-casa:not([hidden] *)`). Prima guardava la
scheda «pagina» per nome, e le Donazioni, che aprono lo stesso editor, restavano
in 1080 px: a 1440 px di finestra un editor di 946 px contro i 1103 della Pagina
link. Poi è arrivato il Negozio, e le regole scritte con gli id (`#lp-box`,
`#lp-box-dona`) non lo conoscevano: lo stesso editor in una colonna sola anche
su uno schermo largo. Adesso ogni casa nasce da `lpCasaHtml(quale)`, che le dà
l'id di `LP_CASA` e la classe `lp-casa`: una casa nuova è un contenitore e
chiede lo spazio largo senza che nessuno debba ricordarsene. Nel Negozio la casa
sta nella sotto-scheda «La pagina del negozio»: quando sei in «Articoli» è
nascosta, e la scheda resta nei suoi 1080 px.

### L'anteprima resta a metà dello schermo

Chiesto così: «la schermata di anteprima si fermi a metà dello schermo se si
scrolla verso il basso (all'interno della sezione della pagina), che sia
donazioni o link».

L'editor era una scatola alta quanto lo schermo, con comandi e ispettore che
scorrevano dentro e l'anteprima che la riempiva: scorrendo la pagina, se ne
andava tutta insieme, anteprima compresa. E con una colonna sola (finestra
stretta, o zoom del browser) l'anteprima stava in fondo, sotto tutti i campi:
per vedere cosa cambiavi dovevi scendere fino alla fine.

Ora l'anteprima è **agganciata** (`position: sticky`), e il suo posto si
calcola, non si aggiusta:

- **Con due o tre colonne** comandi e ispettore prendono la loro altezza e si
  scorrono con la pagina. L'anteprima ha un'altezza sua,
  `--ant-h = min(50rem, 100dvh − barra − 2rem)`, e si ferma a
  `barra + (100dvh − barra − --ant-h) / 2`: il suo centro è il centro dello
  spazio visibile sotto la barra, qualunque sia lo schermo. Un elemento
  agganciato non esce dalla sua area della griglia, quindi resta ferma finché
  sei nella sezione dell'editor e se ne va con lei. Con tre colonne è
  agganciato anche l'ispettore, in cima, alto al massimo quanto lo spazio
  visibile e con lo scorrimento suo: i campi del pezzo scelto si vedono sempre,
  anche se il pezzo sta in fondo all'elenco.
- **Con una colonna sola** l'anteprima va in cima e si aggancia sotto la barra,
  alta il 45% dello spazio visibile, come l'anteprima delle Grafiche sul
  telefono: i campi scorrono sotto, e «Salva e pubblica», che sta con
  l'anteprima, resta sempre a portata.

### «Telefono» e «Schermo»: il posto e il vetro

Segnalato così: «un po' rotto l'editor se metto schermo». In «Schermo»
l'anteprima è una pagina larga 1280 punti mostrata rimpicciolita
(`transform: scale`). Il rimpicciolimento è solo a vista: per l'impaginazione la
pagina restava larga 1280, la colonna dell'anteprima si allargava fino a lei,
la cornice usciva dal riquadro e «Salva e pubblica» finiva sopra i tasti dei
pezzi. E la scala si misurava sulla cornice già gonfiata: 1280 / 1280 = 1, cioè
la misura confermava lo sbaglio invece di correggerlo.

Adesso le parti sono tre, e ognuna prende la misura da quella che la contiene,
mai da quella che contiene:

- **il posto** (`#lp-cornice`, `.lp-posto`) è lo spazio che resta nel riquadro
  fra il titolo e «Salva e pubblica»; è un contenitore di misura
  (`container-type: size`), quindi niente di quello che ha dentro lo può
  allargare;
- **il vetro** (`.lp-telefono`) sta nel posto: in «Telefono» largo al massimo
  24rem e alto quanto il posto; in «Schermo» un 16:10 grande quanto ci sta,
  `min(100cqw − bordi, (100cqh − bordi) × 1,6)`, cioè tocca il posto in
  larghezza o in altezza;
- **la pagina** sta sopra il vetro (`position: absolute`), larga 1280 e alta
  800, e non conta nell'impaginazione. La scala è `larghezza del vetro / 1280`,
  ricalcolata da un `ResizeObserver` sul vetro: il vetro non dipende dalla
  scala, quindi la misura non può più girare in tondo.

La vista scelta è dell'editor (`LP.vista`), non dei tasti: quando l'editor si
ridisegna (un tema scelto, per esempio) torna com'era, invece di ripartire da
«Telefono» con la pagina ancora rimpicciolita.

`node scripts/verifica-anteprima-pagina.mjs` apre i tre editor (pagina link,
donazioni, negozio) a 390, 1000, 1440 e 1920 px. In «Telefono» e in «Schermo»
pretende che:

- il riquadro e la casa non cambino larghezza passando a «Schermo»;
- il vetro stia nel posto, il posto nel riquadro, e lo schermo sia grande quanto
  ci sta;
- la pagina rimpicciolita sia esattamente il vetro, in 16:10;
- «Salva e pubblica» stia nel riquadro e non tocchi comandi e ispettore;
- alla stessa larghezza i tre editor abbiano le stesse colonne;
- la vista resti «Schermo» dopo che l'editor si ridisegna.

Con `--selftest` rimette la cornice vecchia e toglie il contenitore al negozio,
e vuole vedere tutte e due le cose rosse.

### Il collaudo

```
node scripts/verifica-barra.mjs
```

Apre un browser vero e prova quattordici larghezze da 390 a 2560 px, tre lingue,
con e senza i poteri da amministratore. A ogni combinazione pretende che:

- il menu si raggiunga in **un modo solo** (la barra in basso, l'hamburger o il
  menu di lato: mai nessuno, mai due);
- nella barra in alto il logo e gli strumenti non si tocchino;
- il menu di lato non copra il contenuto, niente esca dai suoi bordi, e l'ultima
  voce si raggiunga scorrendo, **coi gruppi tutti aperti** (il caso più lungo;
  li apre e li richiude col clic vero sulle didascalie). E che il menu scorra
  davvero: `scrollTop` sposta anche un elemento con `overflow: hidden`, che la
  persona invece non può scorrere, e prima il collaudo non se ne accorgeva;
- una voce sola sia quella accesa, ed e quella della scheda in cui sei, in un
  gruppo aperto;
- un gruppo chiuso con dentro una novità mostri lo scoppio sulla didascalia.

Dove c'e il cassetto lo apre, controlla che niente ne esca e che si chiuda
cliccando fuori. E allarga la finestra col cassetto aperto, per vedere che si
chiuda da solo.

## Il cassetto si chiude cliccando fuori

Un menu che copre mezzo schermo e si chiude solo con la X è una trappola. Il
velo dietro il cassetto (`.backdrop`) è quello che intercetta il clic fuori —
c'era, ma **acceso da una media query a 1280px**.

Nel frattempo la barra ha smesso di ritirarsi «sotto una larghezza decisa» ed è
passata a ritirarsi **quando non ci sta** (`body.barra-stretta`, misurata). Le
due regole decidevano la stessa cosa — «adesso il menu è un cassetto» — in due
modi diversi, e sopra i 1280px non erano d'accordo: compariva l'hamburger, si
apriva il cassetto, e il velo non c'era. Cliccare fuori non faceva niente.

Ora il velo segue **lo stesso stato che apre il cassetto** (`body.menu-aperto`),
non la larghezza della finestra: una regola sola, e non possono più divergere.

`scripts/verifica-barra.mjs` lo prova in un browser vero a ogni larghezza,
lingua e ruolo: dove c'è il cassetto, lo apre, clicca fuori e pretende che si
chiuda. Oggi la barra a tendine non c'è più e di lato il cassetto non si apre,
ma la regola resta quella: il velo segue `body.menu-aperto`, e nient'altro.

## Nel cassetto non ci vanno tendine

Il cassetto scorre (`overflow-y: auto`), quindi **ritaglia**: una tendina aperta
lì dentro viene tagliata. Succedeva col «?» — si apriva un menu più largo del
cassetto e sul telefono si leggeva mezza parola: «de», «nuali», «vità» al posto
di Guide, Manuali, Novità.

La cura non è spostare la tendina di qualche pixel, è che **dentro un elenco non
ci vanno tendine**: il cassetto è già un elenco, e l'aiuto e il cambio canale ci
stanno come righe. Stesso contenuto della barra, stessa fonte (`vociAiuto()`),
nessun secondo posto da tenere allineato.

`scripts/verifica-barra.mjs` lo misura: a cassetto aperto, **nessun elemento
esce dal riquadro del cassetto**, a ogni larghezza, lingua e ruolo.

E lo misura **a cassetto fermo**: l'animazione ha un rimbalzo, quindi si aspetta
che la trasformazione sia tornata l'identità invece di contare i millisecondi.
Mentre scivola, il riquadro del cassetto e quelli dei figli si arrotondano in
modo diverso e si leggono due pixel di troppo che non esistono — la prima
versione del controllo segnalava ventiquattro difetti immaginari per questo.

## Quello che si tocca si prende col dito

Una «×» di 19 per 16 pixel accanto al nome che toglie è un tasto che si
sbaglia: col dito si prende il nome, o il vicino, o niente. Stava negli amici di
Telegram e di Discord e nelle fonti dei post nuovi.

La regola è quella delle WCAG (2.5.8, livello AA): un bersaglio è grande almeno
24 per 24 pixel, oppure ha spazio intorno, cioè un cerchio da 24 centrato su di
lui non tocca un altro bersaglio. Le «×» adesso sono almeno 24 pixel, e 30 dove
c'è il dito (`pointer: coarse`), come quelle dello scudo.

`scripts/verifica-bersagli.mjs` apre il pannello a 390 px col dito e misura
ogni scheda. Due precisazioni che vengono dalla regola, non da comodità: il
bersaglio di una casella comprende la sua etichetta (toccando la scritta si
spunta), e un collegamento dentro una frase non conta, perché è testo. La prima
misura non lo sapeva e segnalava ventotto caselle che si prendevano benissimo:
una misura sbagliata non si corregge spostando le caselle. `--selftest` mette una
«×» da 16 pixel accanto a un tasto e pretende che si veda.

Il controllo della larghezza gira a 360 px, non più a 390: è la larghezza più
comune fra i telefoni Android, e chi ci sta a 360 ci sta anche a 390.

## La pagina non scorre di lato

Segnalato da un iPhone, con una foto: la home si trascinava verso destra e il
titolo restava tagliato a metà.

**La causa, misurata.** Le due decorazioni della scena in cima alla home (la
trama cinetica e il retino, `.vt-scena::before` e `::after`) sbordano di mezzo
schermo per lato, `inset: … -50vw`, apposta: così arrivano ai bordi anche su uno
schermo largo, e le loro maschere radiali sono disegnate su quella misura. La
pagina contava su `html { overflow-x: clip }` per nascondere l'eccedenza, e sul
computer basta. Sul telefono no: il valore della radice diventa quello del
viewport, e il browser del telefono allarga lo stesso il viewport fino al
contenuto. Aperta come da un telefono, la home era larga 567 px su uno schermo
da 390, e si trascinava di 177. Allargato il viewport, anche il banner dei
cookie (fisso, largo quanto il viewport) finiva col tasto «Ho capito» fuori
dallo schermo. E il colpevole non era un elemento ma uno pseudo-elemento, che il
controllo della larghezza di allora non guardava: guardava solo le schede del
pannello, e solo gli elementi.

**La regola.** Il body di ogni pagina ritaglia davvero:
`position: relative; overflow-x: clip`. A differenza della radice, un clip sul
body ritaglia sul serio, e a differenza di `hidden` non fa del body un
contenitore che scorre, quindi le barre appiccicate (`sticky`) continuano a
funzionare. `position: relative` serve perché ritagli anche gli elementi
assoluti che dipendono dalla pagina intera; oggi sono solo il «salta al
contenuto» e i testi per i lettori di schermo, e restano dove sono perché il
body parte da 0,0 senza margini. Gli strati fissi grandi quanto lo schermo (lo
sfondo animato, lo splash) ritagliano allo schermo. Vale in ogni guscio: il
pannello e la home (`style.css`, e la sua copia a dieta), le pagine statiche
(`pagina.css`), le guide e i manuali (`guide.js`), le pagine di servizio, la
pagina link e quella delle donazioni.

Le decorazioni non sono state toccate: la parte che si vede è la stessa, al
pixel. Stringerle ai bordi dello schermo avrebbe cambiato il loro disegno,
perché le maschere sono proporzionate alla scatola.

**Il testo va a capo.** Nella pagina link un indirizzo lungo incollato in un
testo non andava a capo: su un telefono arrivava a 627 px. Nella pagina link e
nella sua informativa ogni parola, per quanto lunga, va a capo quando non ci sta
(`overflow-wrap: anywhere`). Etichette e sottotitoli dei link restano su una
riga e finiscono coi tre puntini, come prima.

**Il collaudo** (`scripts/verifica-larghezza.mjs`) misura due cose, perché un
ritaglio nasconde: con il ritaglio acceso, «la pagina scorre?» sarebbe sempre
no, anche con un titolo tagliato a metà.

1. *Il telefono.* Ogni pagina si apre come da un telefono. Da quando il
   documento è letto il viewport non si allarga mai, e la pagina non scorre.
   Prima di allora il telefono usa i suoi 980 px di serie, perché non ha ancora
   letto il `<meta name="viewport">`: la prima versione della misura li contava
   e dava tutto rosso. Se il viewport si allarga, si nomina chi sborda,
   pseudo-elementi compresi, letti dal protocollo di Chromium perché la pagina
   non li vede.
2. *Niente di tagliato.* Nessun testo, link, tasto, campo o immagine esce dal
   bordo dello schermo, a meno che non stia in una scatola che ritaglia o
   scorre per conto suo: una scritta che scorre, un'etichetta coi tre puntini,
   una tabella larga nel suo riquadro. Le decorazioni senza testo possono
   uscire: il ritaglio le taglia apposta.

Il collaudo guarda le 37 schede del pannello a 360 px, e 26 pagine pubbliche a
320, 360, 390 e 430 px: la home in tre lingue dal suo guscio vero, le guide, la
pagina che non c'è, le pagine statiche e la pagina link in ogni stile, con i
blocchi che uno streamer scrive davvero, indirizzo lungo compreso. Prima di
misurare scorre tutta la pagina, così le entrate che aspettano di essere viste
sono al loro posto. `--selftest` rompe tre cose e pretende il rosso per la
ragione giusta: una scheda del pannello più larga dello schermo, il body che
smette di ritagliare (la home deve tornare larga e il colpevole nominato deve
essere `section.vt-scena::before`), un titolo che non va a capo (il ritaglio lo
nasconderebbe, la seconda misura lo trova).

