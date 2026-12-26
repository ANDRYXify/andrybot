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

## 5. A tappe

1. Tavolo: livelli, testo, foto, forme, modelli, formati, PNG/JPG. Sfondo tolto
   col motore che lo Studio ha già.
2. Motori con NPU, sfondo tolto ai capelli, ingrandimento.
3. Pennello, maschere a mano, pacchetto di tutte le misure, mandare a Telegram,
   Discord, pannelli e overlay senza scaricare.

## Chi controlla

`test/unita/grafica-modello.test.mjs` per i conti, `scripts/verifica-tavolo.mjs`
per l'editor aperto davvero (e per il sito, dove non deve esserci).
