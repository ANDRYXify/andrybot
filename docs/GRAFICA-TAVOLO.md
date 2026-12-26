<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Il tavolo: fare una grafica da zero

«Grafiche social» riempie tre locandine. Il tavolo è l'altra metà: una tela, dei
livelli, quello che uno vuole. Chi lo apre di solito ha dieci minuti prima della
diretta e un telefono dove la gente guarderà il risultato.

La cosa che deve ricordarsi: **apre e trova già i suoi colori, il suo nome e la
sua faccia**, e una grafica fatta una volta esce in tutte le misure.

**Sta solo nell'app.** Sul sito non c'è, nemmeno come voce spenta: nel browser il
menù, la ricerca e gli indirizzi non lo conoscono. Lo stesso varrà per il
montaggio. Quindi si disegna per mouse, tastiera e finestra larga, non per il
telefono.

Nel menù dell'app sta in **Produzione**, dove arriverà anche il montaggio. La
sezione Grafica del sito (grafiche social, QR, emote, pannelli) lì non c'è: due
posti per disegnare si confondono. Le sue schede si aprono ancora dalla ricerca e
dai rimandi, perché è lì che si regolano le storie automatiche.

## 1. Il documento è la sola verità

`grafica-modello.js` non tocca la pagina. Un documento è una tela `w × h` e una
lista di livelli, dal fondo alla cima. Un livello è testo, immagine o forma, e
sta nel foglio col suo **centro**, la sua misura e il suo giro. Anteprima, PNG e
miniature passano dalla stessa `disegna(ctx, doc, k)`: quello che si vede è
quello che esce, perché è la stessa funzione.

Ogni documento che entra (dal disco, da un file, da un modello) passa da
`normalizza`: numeri nei limiti, scelte fra quelle note, livelli sconosciuti via.

## 2. Garanzie che vengono dalla forma dei conti

- **Tirare una maniglia non sposta quella opposta.** La misura nuova si calcola
  dal punto fermo, non dal centro, e il centro ne discende. Vale a ogni giro.
- **Cambiare formato non fa sbattere niente e non separa niente.** Quello che si
  tocca, o quasi, è una **famiglia** e si muove unito: il biglietto con la sua ora,
  il fumetto con la sua frase. Le famiglie si uniscono finché i loro riquadri non
  si toccano più. Poi `adatta` scala tutto col rapporto più piccolo dei due lati
  e sposta le famiglie: chi sta nel primo terzo resta legato a
  quel bordo, chi sta in mezzo al centro, chi sta in fondo all'altro bordo. Lo
  spostamento non diminuisce mai andando avanti, quindi l'ordine resta e le
  distanze possono solo crescere: due cose che non si toccavano non si toccano,
  e chi era dentro resta dentro. I fondi coprono; le fasce si allungano.
- **Da largo ad alto quello che sta di fianco si impila.** In fila, una miniatura
  messa in una storia diventa una strisciolina. Se il foglio si divide in due
  blocchi affiancati, `impila` li mette uno sopra l'altro, ma solo quando così
  tutto cresce almeno del 10%: altrimenti restano di fianco.
- **Annulla torna esattamente a prima.** I documenti non si modificano: ogni
  gesto ne fa uno nuovo. Trascinare è un gesto solo.

## 3. Dove stanno le cose

Tutto sul computer di chi disegna (IndexedDB). Le foto si
tengono come nello Studio, per impronta (la stessa foto usata dieci volte occupa
una volta), ma in un archivio loro: le pulizie dello Studio non le toccano. Il server non vede né le foto né le grafiche. Per spostarle c'è un file
`.socialbot`, che dentro ha tutto.

## 4. I motori automatici (seconda consegna)

Per ora «Togli lo sfondo» usa il riconoscitore dello Studio, che gira nel processore.
Qui sotto c'è come diventerà.

Un lavoro automatico (togliere lo sfondo, ingrandire, trovare i volti; poi i
sottotitoli e i tagli per il montaggio) si chiede sempre nello stesso modo:
`motori.fai('persona', immagine)`. Chi lo fa lo decide il motore, in quest'ordine:

1. **NPU**: WebNN, che sul Mac è Core ML e su Windows è Windows ML. Nei browser è
   ancora una prova chiusa; nell'app l'accendiamo noi;
2. **scheda video**;
3. **processore**, che c'è sempre.

Un gradino vale solo se ha **passato la prova su quel computer**: si fa girare il
lavoro su un'immagine nota, si confronta il risultato con quello atteso e si
prende il tempo. Una NPU che risponde sbagliato o più piano non si usa. Se il
processo cade durante la prova, il segno lasciato prima resta, e al giro dopo
quel gradino è scartato: un driver rotto si paga una volta sola.

Si vede chi ha lavorato («fatto dalla NPU in 40 ms»), e si può scegliere a mano.
Durante una diretta i motori non toccano la scheda video se la sta usando il
codificatore: NPU o processore, oppure si aspetta.

Modelli: solo con licenza che permette l'uso commerciale, scaricati dal nostro
sito la prima volta che servono, con l'impronta controllata.

## 5. Dipingere e ritoccare

Un disegno è un livello `immagine` con `disegno: true`; una foto ritoccata tiene
la foto intera in `img` e quella ritoccata in `scontorno`, con `dipinto: true`.
Per questo «Torna alla foto intera» e la gomma «Rimetti» ci sono sempre: niente
di quello che si cancella è perso.

- **Il tratto** (`grafica-pennello.js`) non sa niente di tele: riceve punti e
  pressione, restituisce timbri a passo fisso. Lo stesso tratto fatto piano o in
  fretta dà gli stessi timbri. «Mano ferma» è un filo: la punta si muove solo
  quando il filo è teso.
- **I pixel** (`grafica-pittura.js`) stanno in tegole da 256 che non cambiano mai.
  Un colpo di pennello rifà solo le tegole toccate, le altre sono le stesse nella
  storia: tenere cinquanta passi costa quanto quello che è cambiato. Oltre
  384 MB la storia si accorcia dal fondo.
- **La zona scelta** (`grafica-selezione.js`) è una maschera grande come il
  foglio. Tutto quello che dipinge ci passa in mezzo (`recinto`), quindi non
  esiste uno strumento che se la dimentica.
- **Gli strumenti** (`grafica-strumenti.js`) traducono la mano in uno dei quattro
  gesti: colore, gomma, sorgente (timbro, ritocco, rimetti) e sbavatura.
- Le chiavi `p-…` vivono solo in memoria. Al salvataggio diventano PNG con
  l'impronta, in un magazzino separato dalle foto (`disegni-…`), che si ripulisce
  chiudendo il lavoro.

## 6. Il tablet come tavoletta

Un iPad, un tablet o un telefono inquadra il QR dell'editor e ci disegna sopra. La
pagina `/tavoletta` si apre nel browser del dispositivo, ma da sola non fa niente:
vive finché nell'app c'è una grafica aperta.

- **Il computer resta l'unico a dipingere.** Il dispositivo manda i punti del foglio
  (posto e pressione), il computer li passa agli stessi strumenti del mouse
  (`arnesi.penna`): un tratto è un Annulla, la selezione vale, i livelli pure.
- **Il tratto si vede subito.** Il dispositivo lo disegna da sé con gli stessi
  pennelli, sopra l'ultimo foglio arrivato. Ogni tratto ha un numero: il foglio nuovo
  dice fin dove è compreso, e quelli dopo si ridisegnano sopra. Così non sparisce e
  non raddoppia.
- **Il palmo non disegna.** Dalla prima volta che si usa una penna, le dita spostano e
  ingrandiscono e basta. Senza penna un dito disegna, e il secondo dito ritira il
  tratto appena cominciato. Due dita che toccano annullano, tre rifanno.
- **Stanza sua** (`rotte-tavoletta.js`): il salotto è lo stesso codice di quello dei
  telefoni dello Studio, ma un'altra istanza. Chi disegna non entra nella regia della
  diretta. È della persona e non del canale: chi modera ha il suo tablet, non vede
  quello dello streamer. Il ponte da fuori casa qui non c'è, quindi si sta sulla stessa Wi-Fi.
- **Niente resta.** L'elenco dei dispositivi vive in memoria: al riavvio del server si
  inquadra di nuovo il QR. I tratti vanno da un capo all'altro cifrati, e il segreto
  del QR conferma che dall'altra parte c'è proprio quel computer.

## 7. A tappe

1. Tavolo: livelli, testo, foto, forme, modelli, formati, PNG/JPG. Sfondo tolto
   col motore che lo Studio ha già. Pennelli, selezioni, ritaglio e ritocchi.
2. Motori con NPU, sfondo tolto ai capelli, ingrandimento.
3. Penna vettoriale, curve e livelli, pacchetto di tutte le misure, mandare a Telegram,
   Discord, pannelli e overlay senza scaricare.

## Chi controlla

`test/unita/grafica-modello.test.mjs` e `grafica-strumenti.test.mjs` per i conti, `scripts/verifica-tavolo.mjs`
per l'editor aperto davvero (e per il sito, dove non deve esserci).
La tavoletta: `test/contratto/tavoletta.test.mjs` per le porte, `scripts/verifica-tavoletta.mjs` con un
tablet vero di browser, penna e dita comprese.
