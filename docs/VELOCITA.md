<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Velocita e reattivita della pagina

Numeri presi sul banco (Chromium headless, 1440x900, rete locale, nessun
rallentamento artificiale). Non sono stime: sono misure ripetibili con gli
script in `scratchpad/` (`perf.mjs`, `cls.mjs`, `perf2.mjs`).

| metrica | prima | dopo | soglia "buono" |
| --- | ---: | ---: | ---: |
| FCP (primo disegno) | 12 696 ms | **104 ms** | < 1800 ms |
| LCP (elemento piu grande) | 12 812 ms | **1 104 ms** | < 2500 ms |
| CLS (scarti di layout) | 0,1536 | **0,0029** | < 0,1 |
| tempo di blocco totale | 205 ms | **199 ms** | < 200 ms |

## 1. Il primo disegno non e piu ostaggio di Google

`index.html` caricava i tre caratteri con un `<link rel="stylesheet">` verso
`fonts.googleapis.com`. Un foglio di stile esterno **blocca il rendering**:
finche non risponde, il browser non dipinge niente. Sul banco (rete chiusa)
questo significava 12,7 secondi di schermo bianco; in produzione sono qualche
centinaio di millisecondi, ma restano **sul percorso critico e in mano a un
terzo**. In piu l'indirizzo IP di ogni visitatore europeo arrivava a Google
prima ancora che la pagina esistesse.

Ora i caratteri stanno in `/vendor/font/`, serviti da noi. Sono stati presi
**solo i sottoinsiemi `latin` e `latin-ext`**: Zen Kaku Gothic New e un
carattere giapponese e l'intera famiglia pesa decine di MB, mentre il sito
parla italiano, inglese e spagnolo. Totale sul disco: 320 KB per 14 file, e il
browser ne scarica solo quelli che gli servono davvero (`unicode-range`).
`font.css` ripete le stesse `@font-face` puntando in locale, e la licenza
OFL-1.1 dei tre caratteri e riportata in `vendor/font/LICENSE.txt` come la
licenza richiede.

`archivo-...-latin.woff2` (il carattere del titolo) e in `preload`: e l'unico
che serve al primo schermo.

**Attenzione:** `font.css` deve stare nell'elenco `VETRINA` di `server.js`,
altrimenti a chi non e loggato risponde 404 e la pagina resta senza caratteri.

## 2. Lo scarto di layout non c'e piu

`body.vetrina` lo metteva `app.js` dopo la risposta di `/api/me`. Nel frattempo
la pagina aveva gia disegnato la colonna **stretta** della dashboard (640 px)
e poi si allargava a quella della vetrina (1180 px): un salto orizzontale da
0,15 CLS, sopra la soglia buona.

Chi e loggato e chi no **lo sa il server**, in sessione, a costo zero. Adesso
e lui a scrivere `<body class="vetrina">` nel primo HTML (`serviGuscio` in
`server.js`, con `Vary: Cookie`), e la larghezza e giusta al primo disegno.
`app.js` continua a fare il `toggle`, ma trova la classe gia al posto giusto:
serve solo se la sessione cambia mentre la pagina e aperta.

Lo scarto che resta, 0,0029, e il testo che si assesta di 9 px quando entra il
carattere vero (`font-display: swap`): trascurabile.

## 3. Il parser non aspetta piu un megabyte

`app.js` pesa circa 1 MB e veniva caricato con un `<script>` sincrono: il
parser si fermava li. Ora i cinque script del guscio hanno `defer`. L'ordine
resta identico (gli script `defer` girano in ordine di documento) ma il
documento finisce di essere letto subito e il preload scanner puo prendere
tutto in parallelo. FCP da 220 a 104 ms.

Caddy ora comprime con `zstd gzip` invece del solo `gzip`: su un file da 1 MB
si sente. I font hanno `Cache-Control: immutable` per un anno.

## 4. Navigazione istantanea

`index.html` dichiara delle **Speculation Rules** con `eagerness: moderate`:
il browser prefetcha una pagina interna quando ci passi sopra col mouse, cosi
il click e istantaneo. Sono escluse tutte le rotte con effetti collaterali
(`/entra`, `/accedi`, `/auth/*`, `/api/*`, gli overlay, i webhook) e tutti i
link che aprono in una nuova scheda.

## 5. La cache: l'impronta nel nome

**Il difetto, misurato sul sito vero.** Ogni file statico usciva con
`Cache-Control: public, max-age=0`:

| file | compresso | cache-control |
|---|---|---|
| `app.js` | 464 KB | `public, max-age=0` |
| `style.css` | 30 KB | `public, max-age=0` |
| `anime.css` | 23 KB | `public, max-age=0` |
| `overlay-skin.css` | 12,5 KB | `public, max-age=0` |
| `cerca.js` | 12 KB | `public, max-age=0` |

`max-age=0` vuol dire: a ogni apertura il browser RICHIEDE tutti e dieci i file
per sentirsi dire «non e' cambiato». Una decina di andate-e-ritorni prima di
disegnare qualcosa, anche a una settimana dall'ultima pubblicazione. Da telefono
e' proprio il mezzo secondo che si sente.

**La cura non e' alzare i tempi.** Quella e' una scommessa, e si perde il giorno
che pubblichi: chi ha in cache la versione di ieri se la tiene finche' scade. E'
legare il NOME al CONTENUTO.

`src/web/impronte.js` calcola l'impronta di ogni file servito (sha1 del
contenuto, otto caratteri) e marca i riferimenti nei gusci HTML:
`app.js` → `app.js?v=1a2b3c4d`. Poi `immutable` (un anno, e «non chiedere
nemmeno se ricarico») si da' **solo a chi chiede con l'impronta giusta**. Chi
arriva con una vecchia, o senza, riceve quello di prima — cosi' un indirizzo
salvato nei preferiti un anno fa non resta incastrato su una pagina morta.

Non e' una promessa che manteniamo stando attenti: `app.js?v=1a2b3c4d` o e'
quel file li', o non esiste. E sparisce anche il `?v=` scritto a mano sulle
icone, che era la stessa cosa fatta a memoria — e la memoria e' la parte che si
rompe.

**Dove entra.** Nei gusci, che il server costruisce come stringhe all'avvio
(`gusciaDi`, `PANNELLO`). Quindi niente passo di build da ricordarsi, e nessuna
cartella `dist` che possa andare fuori sincrono coi sorgenti.

**Un solo Cache-Control per risposta.** Sui caratteri ne uscivano due in
contraddizione — `immutable` messo da Caddy e `max-age=0` messo da noi: due
risposte alla stessa domanda, e quale vinca lo decide il parser di turno. La
regola di Caddy e' stata tolta: la cache la dichiara l'origine, che e' l'unico
posto che sa cosa sta servendo.

**Gli script non erano mai eterni, e il server si fermava.** Due difetti nel
minificatore (`src/web/minifica.js`), trovati sul sito vero quando «su molti
browser» il pannello restava sulla copertina e dopo venticinque secondi diceva
«ci sta mettendo piu' del solito»:

- il minificatore rispondeva da se' e scriveva `max-age=0` a mano, scavalcando
  l'impronta: i fogli di stile uscivano `immutable`, nessuno script mai;
- la sua cache teneva UN file (ogni file nuovo la svuotava). Il pannello chiede
  venticinque script, quindi `app.js` si rifaceva quasi a ogni apertura. E
  rifarlo costa circa dieci secondi di terser sul filo principale: in quei
  secondi il server non fa un giro, misurato (0 giri su 961 attesi). Non si
  fermava il pannello: si fermava tutto, overlay in onda e bot in chat compresi.

Misura con lo stesso carico di un'apertura (52 script chiesti insieme, tre
volte): prima 12-15 secondi a ogni apertura e il server fermo fino a 12,9 secondi
di fila; dopo 0,1-0,4 secondi, e il server fermo al massimo 0,09 secondi.

Le regole adesso, e nessuna dipende da quanto e' veloce la macchina:

- **una richiesta non aspetta mai la minificazione**: se la versione finale di
  quel contenuto non e' pronta esce il sorgente (che fa la stessa cosa), senza
  `immutable`, e intanto la minificazione parte, una volta sola;
- **il lavoro gira in un altro filo** (`minifica-lavoro.js`), e all'avvio si
  preparano tutti i nostri script;
- **un posto per file**, che si rifa' solo quando cambia quel file;
- **`immutable` lo decide l'impronta**, in un posto solo, anche per gli script;
- **i fogli di stile escono stretti** (`stringiCss`): via gli spazi inutili e i
  commenti, in pochi millesimi e quindi alla prima richiesta. Che dicano le
  stesse regole lo controlla un browser vero in `verifica-minificazione.mjs`;
- `vendor/` esce com'e': sono librerie di altri, gia' minificate, e rifarle
  costava secondi per niente.

Il collaudo e' `test/contratto/minifica-servire.test.mjs`: fra le altre cose
misura che mentre si minifica il filo principale continua a girare.

**Il service worker resta com'era, ed e' una scelta.** Con l'impronta, farlo
rispondere dalla cache sarebbe stato difendibile — quell'indirizzo non puo'
cambiare contenuto. Ma non pagava il prezzo che chiedeva: la velocita' la danno
gia' gli header (con `immutable` quei file il browser non li chiede proprio), e
il worker ci avrebbe aggiunto solo l'offline, in cambio di un'eccezione a una
regola nata da un danno vero — una copia locale che vinceva sulla rete aveva
congelato il logo vecchio nella linguetta e nell'app installata, col file nuovo
li' sul server e nessun errore da nessuna parte. Vedi
`scripts/verifica-service-worker.mjs`, che quella regola la tiene.

Il ragionamento sta scritto anche nel collaudo, perche' e' la parte che si
perde: fra sei mesi la cache-first sembrera' di nuovo una buona idea a qualcuno
che non sa del logo viola.

Il collaudo (`test/contratto/impronte.test.mjs`) monta un'app Express vera con
la STESSA funzione del server (`montaStatici`): un collaudo su una copia che gli
somiglia non dice niente su quello che gira.

## 2 bis. Il carattere che arriva tardi non sposta più niente

Sul telefono con rete lenta le guide e i manuali si disegnano a 0,7 s, e i due
caratteri (Archivo per il testo, Permanent Marker per i titoli) arrivano a
1,8-1,9 s. Fino ad allora il testo esce col carattere di sistema, che ha altre
larghezze: quando arriva quello vero le righe vanno a capo in un altro punto e
tutto scivola. Misurato sul sito: 0,17 su guide e manuali, 0,065 sulle novità,
con la soglia buona di Google a 0,1.

Il difetto si riproduce in locale facendo arrivare i caratteri due secondi dopo
la pagina (è la condizione vera, non una media): prima della correzione 0,17 e
0,27 sulla guida principale, 0,17 sul manuale dei giochi.

La correzione è un carattere di riserva **con le misure di quello vero**
(`'Archivo Riserva'` e `'Mano Riserva'` in `font.css`, subito dopo il carattere
vero in ogni pila). È Arial, o Helvetica, o Liberation Sans, che hanno le
stesse metriche, stretto o allargato con `size-adjust` perché occupi la stessa
larghezza, e con ascendenti e discendenti riportati a quelli del carattere
vero. I numeri non sono a occhio: vengono dalle tabelle dei due caratteri
(`hmtx`, `hhea`, `OS/2`), e la larghezza è quella di tutto il testo delle guide
e dei manuali (143.000 caratteri), ai pesi usati davvero (Archivo è variabile e
il suo peso di base è 600, non 400):

| riserva | per | size-adjust | ascent | descent |
| --- | --- | --- | --- | --- |
| Archivo Riserva, normale | testo | 98,05% | 89,54% | 21,42% |
| Archivo Riserva, grassetto | testo | 97,71% | 89,85% | 21,49% |
| Mano Riserva | titoli (misurata sui 219 titoli veri) | 113,7% | 97,57% | 27,91% |

**Dall'11 dicembre 2026** il carattere di tutto il sito è SocialBot Mano, il
font fatto dalla mano dello streamer (`scripts/font-mano/`): i titoli come
`'SocialBot Mano'`, il testo come `'SocialBot Testo'`, che è lo stesso file con
`size-adjust: 112%` (a parità di corpo la scrittura a mano esce più piccola e
più chiara di un carattere da testo). Le riserve di Archivo sono uscite con
Archivo. Le nuove si misurano allo stesso modo, ma nel browser vero
(`measureText` su canvas, quindi con legature e varianti), su 615.000
caratteri di guide e manuali, contro Liberation Sans (le metriche di Arial).
Una cosa misurata e non supposta: `size-adjust` **scala anche** gli
`*-override`, quindi gli override di una riserva sono il valore voluto diviso
per il suo `size-adjust`. La riga finale di tutte è 0,95 sopra e 0,35 sotto,
quella del font (`hhea`):

| riserva | per | size-adjust | ascent | descent |
| --- | --- | --- | --- | --- |
| Mano Riserva, normale | titoli ed etichette (Mano 400) | 99,23% | 95,74% | 35,27% |
| Mano Riserva, grassetto | titoli (Mano 800) | 96,09% | 98,87% | 36,42% |
| Testo Riserva, normale | testo (Mano 400 a 112%) | 111,14% | 85,48% | 31,49% |
| Testo Riserva, grassetto | testo (Mano 800 a 112%) | 107,62% | 88,27% | 32,52% |

La faccia `'SocialBot Testo'` stessa porta `ascent-override: 84,82%` e
`descent-override: 31,25%` (0,95 e 0,35 divisi per 1,12): ingrandisce le
lettere, non la riga.

Dopo: 0 su sei pagine su otto, 0,015 e 0,046 sulle altre due, dove una riga al
limite va a capo una parola prima. Lo zero assoluto si avrebbe solo senza
scambio (`font-display: optional`): al primo accesso il testo resterebbe in
Arial e i titoli perderebbero il pennarello. Non vale la pena.

La home chiede in anticipo (`preload`) il file del testo, `socialbot-mano-400.woff`, al posto di Archivo. Il carattere non si chiede in anticipo nelle guide: provato, lo
spostamento non cambia e il primo disegno arriva 90 ms dopo.

## Cosa NON e stato fatto, e perche

`content-visibility: auto` sulle sezioni sotto la piega e il consiglio standard
per risparmiare lavoro di layout. **Qui e sbagliato:** applica
`contain: paint`, che ritaglia il contenuto al proprio riquadro — e ci
rimangiremmo esattamente le luci e le ombre appena liberate (vedi
`docs/LUCI.md`). Il guadagno non vale il difetto.

## Quello che resta grosso: app.js in un file solo

1,45 MB minificati (464 compressi) in un unico file: il pannello non puo'
disegnare niente finche' non e' arrivato tutto. Adesso almeno lo scarica una
volta sola invece che a ogni apertura, ma resta il pezzo piu' pesante del sito.
Spezzarlo vuol dire decidere cosa serve al primo disegno e cosa puo' arrivare
dopo, ed e' un lavoro a se'.

## La vetrina non paga il conto del pannello

Misura sul sito vero, prima: **554 kB** sulla home per chi non e entrato, di
cui **434 kB di solo `app.js`** — il pannello intero, con lo Studio, l'editor
dell'overlay, la ricerca e il ponte con la regia. Piu il contorno: la veste
dell'overlay, il generatore di QR, l'avatar 3D, i preset, la plancia, il
pilota. Tutta roba che sulla home non ha niente da fare.

Il difetto non era un file di troppo: era che i due inquilini condividevano
l'elenco. `index.html` e uno solo — ed e giusto, e la stessa pagina, con la
stessa testata, lo stesso pie e la stessa filigrana — ma dentro ci abitano un
programma e un volantino. Finche l'elenco degli script e stato uno, il
volantino ha pagato il conto del programma. E non solo in byte: la vetrina che
il server aveva gia scritto restava sotto il velo di caricamento finche quel
megabyte non aveva finito di girare, perche il velo lo toglieva `app.js`.

Ora i gusci sono due, e li compone `src/web/vetrina-vista.js`:

- `guscioVetrina(...)` — la vetrina gia disegnata (listino compreso), la
  larghezza giusta al primo disegno, e **solo le risorse elencate in
  `RISORSE_VETRINA`**;
- `guscioPannello(...)` — tutto il resto, per chi e dentro e per la demo.

Il verso conta. L'elenco e **corto e positivo**: la vetrina tiene solo quello
che nomina, e tutto il resto e del pannello per definizione. Uno script nuovo
aggiunto domani non arriva alla home perche qualcuno si e ricordato di
escluderlo: non ci arriva perche non e in quell'elenco. Un elenco di cose da
togliere ha gia fallito due volte altrove (vedi `src/web/vetrina.js`), e per
costruzione non poteva fare altro.

Il listino se lo disegna il server. Prima la home apriva un buco vuoto,
chiedeva `/api/abbonamento/piani` e ci scriveva dentro le schede a risposta
arrivata: un giro di rete in piu e un pezzo di pagina che compariva dopo. I
prezzi il server li ha gia in mano, quindi entrano nei gusci insieme al resto,
e i gusci si rifanno quando il listino **cambia davvero** — la stessa ronda che
aggiorna le dirette in vetrina. Al browser resta il conto del configuratore:
`src/web/public/vetrina-app.js`, che legge prezzi e frasi da `data-conto` e non
contiene una parola di copia.

| | prima | dopo |
| --- | ---: | ---: |
| home, HTML + CSS + JS (gzip) | 554 kB | **82 kB** |
| script caricati | 17 | **5** |
| velo di caricamento | via dopo `/api/me` | via subito |

Il cancello che la tiene ferma: `node scripts/verifica-dieta.mjs`
(`--selftest`). Apre la home in un browser vero, pesa ogni cosa che chiede,
controlla che non chieda niente che non sia suo, che stia sotto il tetto di
120 kB, che il velo se ne sia andato — e che la demo, che il pannello lo e
davvero, continui ad averlo tutto. Se un domani il tetto si sfora, la domanda
giusta non e "alzo il tetto?": e "cosa e rientrato dalla finestra?".

Resta da fare, e vale un'altra fetta: `style.css` e `anime.css` sono ancora
interi (52 kB gzip sui 82), e per buona parte sono stile del pannello.

### La seconda fetta: le animazioni che non la riguardano

Misura, non stima: la vetrina usa **44 regole su 856** di `anime.css`. Il resto
e' lo Studio, la ricerca, le tabelle, le schede del pannello. Novanta per cento
di roba che a chi passa a leggere non serve.

Per toglierla c'erano due strade, e la differenza sta tutta in chi rischia.
**Spostare** le regole comuni in un file terzo sarebbe la cosa pulita, ma
cambia l'ORDINE in cui le regole si sovrascrivono per il pannello — e
sull'ordine si regge il suo aspetto. **Copiarle** in un file della vetrina non
tocca i file del pannello nemmeno di un byte: li' non puo' rompersi niente per
definizione. Il prezzo e' che quelle regole esistono in due posti.

Si e' scelto di copiare, e di far sorvegliare le copie. `anime-vetrina.css` sta
nello STESSO punto della catena in cui stava `anime.css` — prima di
`vetrina.css` — quindi per la vetrina l'ordine non cambia di una virgola.

Il cancello (`scripts/verifica-dieta.mjs`) guarda le copie in tre modi:

1. **Ogni regola copiata esiste identica in `anime.css`.** Confronto testuale,
   con i `@media` normalizzati (due media annidati e un media solo con la «and»
   dicono la stessa cosa e devono dare la stessa chiave).
2. **Rimettendo `anime.css` sulla vetrina non cambia niente.** Si confronta lo
   stile calcolato di ogni elemento, coi suoi due strati disegnati, in tre stati:
   a riposo, con tutto acceso (avviso, toast, domande aperte, pacchetti scelti) e
   sul telefono. Le animazioni si spengono da tutte e due le parti: non e' una
   scorciatoia, e' l'unico modo di avere due misure confrontabili, perche' la
   stessa animazione fotografata due volte da' due valori diversi anche quando la
   regola e' identica.
3. **Le animazioni vive sono le stesse.** Spente le animazioni, un `@keyframes`
   dimenticato nella copia non si vedrebbe piu': la regola `animation: respiro …`
   resta scritta uguale ma non anima niente. Quindi si confronta anche l'ELENCO
   delle animazioni attive — su quale elemento, con che nome.

Tre rotture di prova (una regola che sparisce, una che dice un'altra cosa, i
fotogrammi che non ci sono piu') sono viste tutte e tre.

| | prima | dopo la prima fetta | dopo la seconda |
| --- | ---: | ---: | ---: |
| home, HTML + CSS + JS (gzip) | 554 kB | 82 kB | **65 kB** |

Resta `style.css`: 118 regole usate su 1230, cioe' altri 25 kB. Li' le regole
che servono sono SPARSE — l'ultima utile e' la numero 1007 su 1230 — quindi non
esiste un punto dove tagliare, e la copia sarebbe di centoventi regole invece di
quarantaquattro. Si e' preferito fermarsi: e' una scelta, non una dimenticanza.

### La terza fetta: style.css

Il 24 settembre 2026 la home ha toccato il tetto (80,0 kB), e le recensioni in
vetrina stavano per aggiungere altro. La domanda del cancello è «cosa è
rientrato dalla finestra?», non «alzo il tetto?»: e la fetta grossa rimasta era
proprio questa. Adesso la vetrina carica `style-vetrina.css`: 143 regole su
1374, 4,5 kB compressi invece di 28.

Le regole sono sparse, quindi a mano sarebbe stato un lavoro da sbagliare. Le
sceglie `scripts/copia-vetrina.mjs`. Una regola si tiene se il suo selettore
trova un elemento della vetrina, in uno qualunque degli stati: a riposo o con
tutto acceso, a 1280 e a 390 px, in tema chiaro e scuro, in modalità leggera e
no, nelle tre lingue. Il selettore si cerca senza gli stati del puntatore e
senza gli strati: il `:hover` di un tasto si tiene se il tasto c'è. I
fotogrammi si tengono se li nomina una regola tenuta o un altro foglio della
vetrina. Le regole si copiano come sono scritte, nello stesso ordine e dentro
gli stessi `@media`, e il file sta nella catena dove stava `style.css`.

Il cancello della dieta la sorveglia come la copia di `anime.css`: ogni regola
esiste identica in `style.css`, e rimettendo `style.css` sulla vetrina, nei tre
stati, lo stile calcolato di ogni elemento e l'elenco delle animazioni vive non
cambiano. La prima prova ha trovato proprio un buco dello strumento: i
fotogrammi `shonen-entra` stanno in `style.css` ma li usa `vetrina.css`, e la
copia non li aveva. Se domani il pannello cambia una regola che la vetrina usa,
il cancello diventa rosso e dice di rilanciare lo strumento.

Cosa ha dato, misurato:

| | prima | dopo |
| --- | ---: | ---: |
| home, HTML + CSS + JS (gzip) | 80,0 kB | **56,9 kB** |
| byte che bloccano il primo disegno | +24 kB | — |
| thread occupato da stile e impaginazione, telefono 4× | ~450 ms | ~450 ms |

Il tempo del thread non si muove: dipende da quanti elementi ha la vetrina e da
come sono disegnati, non da quanto pesa il foglio. Quello che cambia è quanto si
scarica prima di poter disegnare: su una 4G lenta sono circa 0,12 s.

### Le due voci di «Strumenti»

Il 26 settembre 2026 le due voci nuove in vetrina (il QR su misura, le emote
alle misure di Twitch) hanno portato la home da 59,7 a 60,0 kB, sul tetto. Non
era rientrato niente dalla finestra: era contenuto nuovo. Si è pagato col
contenuto stesso, senza alzare il tetto:

- il modello di ogni funzione non porta più a capo e rientri fra un tag e
  l'altro. Stanno dentro contenitori flex, dove non si vedono, e le funzioni
  sono 64. Lo spazio prima del numero delle funzioni dell'area resta, perché
  quello si vede;
- le due descrizioni nuove sono più corte, e dicono la stessa cosa.

La home è tornata a 59,9 kB. L'aria sotto il tetto adesso è un decimo di kB:
la prossima voce della vetrina dovrà trovarsi il posto da sola.

### Il rientro dei template

Il 27 settembre la home era a 60,0 kB con 14 byte d'aria, e la voce dei
pannelli di Twitch non ci stava. Il posto l'ha trovato la pagina stessa: usciva
col rientro dei template che la scrivono, un a capo e otto, dieci spazi davanti
a ogni riga. `senzaRientro` (in `vetrina-vista.js`) toglie spazi e tabulazioni
attorno a ogni a capo e lascia l'a capo, uno per uno, fuori da script, stili,
`pre` e `textarea`.

Si legge uguale per costruzione. Dove lo spazio bianco si comprime, un a capo
con gli spazi attorno e un a capo da solo diventano lo stesso spazio. Dove gli
a capo contano (`white-space: pre-line`, il testo delle recensioni) gli spazi
attorno a un a capo li butta il browser, e gli a capo restano tutti. Nella
vetrina non c'è nessun `pre`, nessun attributo che vada a capo, nessuno script
che legga gli spazi. La prova (`test/unita/vetrina-rientro.test.mjs`) controlla
stessi tag, stesso testo letto nei due modi, script e stili identici.

Sono 170 byte compressi per lingua: l'aria torna a 0,18 kB.
