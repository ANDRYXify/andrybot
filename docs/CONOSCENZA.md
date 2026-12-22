<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Quello che il bot sa — e che decide lo streamer

## Tre materie diverse, non una

Sembrano tutte «cose che il bot sa», ma rispondono a domande diverse, e per
questo stanno in posti diversi e arrivano al prompt in blocchi diversi.

| materia | risponde a | dove si scrive |
|---|---|---|
| **La scheda** | *chi è lo streamer* | Conoscenza → «La tua scheda» |
| **La conoscenza** | *cosa deve saper rispondere* | Conoscenza → domanda/risposta |
| **Le linee guida** | *come deve comportarsi* | Personalità → Linee guida |
| **Il quaderno** | *come rispondere in situazione* | Conoscenza → «Il quaderno» |

Vanno tenute separate. Un fatto messo fra le regole il bot lo esegue; una regola
messa fra i fatti la racconta in chat.

## I difetti che questo chiude

**1. La conoscenza arrivava per data.** Al cervello andavano le prime sei voci in
ordine di inserimento (`slice(0, 6)`). Chi ne scriveva quaranta ne vedeva usare
sei, sempre le stesse, e non se ne accorgeva: il bot rispondeva comunque. Ora le
voci si ordinano per quanto c'entrano col messaggio, e le fissate entrano
sempre.

**2. Le tue frasi non arrivavano.** «Le tue frasi / battute» esisteva da sempre
nella personalità, con scritto sotto che il bot le avrebbe usate per suonare come
te. Nessuno le mandava al cervello: lo stile veniva solo dalla voce in diretta e
dai messaggi in chat. Ora vengono per prime, perché sono le uniche che hai
scelto tu.

**3. Non c'era modo di dire «questo solo in diretta».** Il codice sconto vale
finché sei live; l'orario della prossima diretta serve quando sei offline. Ora
ogni voce ha un **quando**.

**4. Non c'era modo di dire «questo di me non dirlo».** Ora c'è, ed è nel blocco
delle regole del canale — quello che nel prompt sovrasta tutto il resto.

**5. Entravano anche le voci che non c'entravano.** Ordinate per pertinenza, le
prime sei arrivavano lo stesso anche a punteggio zero: a «che pc usi?» il
cervello leggeva anche orari, codice sconto e Discord, e a volte parlava di
quelli. Ora, quando c'è un messaggio, entrano le fissate e le voci con almeno un
aggancio vero; senza un messaggio restano le fissate e le più recenti.

**6. Il discorso in corso non aveva un inizio.** Le ultime otto righe potevano
essere di mezz'ora prima, e il bot riprendeva un discorso chiuso. Ora il
discorso finisce dove la chat è stata zitta per dieci minuti, e non va oltre la
mezz'ora (`DISCORSO_PAUSA_MS`, `DISCORSO_MAX_MS` in `src/ai/brain.js`).

**7. La riga a cui si risponde si perdeva.** Chi usa «rispondi» su una riga del
bot parla di quella; in una chat veloce era già uscita dalle ultime otto, e il
bot riceveva «sì, proprio quello» senza sapere cosa. Ora quella riga, presa dal
messaggio di Twitch, entra in testa al discorso se non c'è già.

**8. Una parola in comune bastava.** «che cam usi?» riceveva la risposta delle
cuffie, perché tutte e due le domande hanno «usi». E «mic?» restava senza, perché
la voce dice «microfono». Ora si guarda di cosa parla la domanda: le parole di
contorno («usi», «dimmi», «trovo») non bastano mai da sole, una cosa vale con
tutti i suoi nomi e anche per quello a cui serve («cosa usi per la voce?»). Se
chiede altro (quando invece di quale), nega, o parla anche di cose che la voce non
sa, la voce c'entra ma non è la risposta: arriva al cervello, non in chat da sola.

**9. Le alternative con «/» erano una frase sola.** Il campo suggerisce «che pc
usi? / setup / configurazione», e a «setup?» il bot non rispondeva. Ora ogni pezzo
vale da solo.

**10. Con l'IA accesa la regola era un'altra**, basata sulla somiglianza fra le
parole della chat, e non guardava il «quando». Ora è una sola.

**11. Fra «lo so» e «non lo so» non c'era niente.** A «cosa hai per la voce?» il bot
taceva, perché non era abbastanza sicuro. Una persona chiede: «intendi il
microfono?». Ora lo fa anche lui (`src/ai/intesa.js`):

- **Chiede solo se ha senso.** La cosa non è stata nominata (detta per quello a cui
  serve, storpiata di una lettera, o era nelle righe di prima: «che modello è?»),
  oppure le risposte possibili sono due. A chi ha scritto «microfono» non si chiede
  se intende il microfono. Con tre o più possibilità tace.
- **Solo a chi sta parlando con lui**, mai a nome dello streamer, mai davanti a una
  cosa seria. Il «sì» arriva anche senza richiamarlo, entro due minuti e dalla stessa
  persona. Dopo un «no» con quella persona non riprova per dieci minuti.
- **Dalla risposta impara.** Resta la frase ridotta all'osso (`firma`) e di cosa
  parlava, mai chi l'ha scritta. Un «sì» vale 2 su 3 (regola di Laplace) e basta per
  rispondere subito la volta dopo; un «sì» e un «no» tornano un dubbio. Impara anche
  da «no, intendevo le cuffie», e da chi si spiega quando lui non sapeva.
- **Il nome vince sempre.** Quello che ha imparato conta solo sui modi vaghi: un «no»
  non spegne la risposta a «che microfono usi?».
- **Fra i canali** passa un modo di dire confermato da almeno tre, e solo per le cose
  che hanno tutti (`DETTE` in attinenza.js). Il canale ha l'ultima parola.

Nel pannello: «Prova a chiederglielo», l'interruttore `chiediDubbio` e l'elenco di
quello che ha imparato, da cui si toglie tutto.

Le prove sono in `test/contratto/conoscenza.test.mjs`,
`test/unita/attinenza.test.mjs`, `test/unita/intesa.test.mjs` e
`test/unita/intesa-brain.test.mjs`.

## La scheda

Sei campi corti, sempre presenti nel prompt in un blocco loro. Non competono con
la conoscenza: sono il fondo su cui tutto il resto si appoggia.

- **chi sei** — due righe, come ti presenteresti
- **cosa fai in diretta** — il contenuto, non il curriculum
- **quando sei live** — gli orari, come li diresti a voce
- **dove ti trovano** — social e sito. Il bot lo riporta alla lettera, così gli
  indirizzi restano giusti.
- **come chiamarti** — il nome con cui parla di te in chat
- **cosa non dire mai di te** — finisce fra le regole, non fra i fatti

## Come si sceglie cosa entra nel prompt

1. Si scartano le voci fuori tempo (`quando` che non corrisponde a live/offline)
   e quelle imparate dalla chat (sono messaggi veri di altre persone).
2. Le **fissate** entrano per prime, sempre.
3. Le altre si ordinano per quanto c'entrano (`src/ai/attinenza.js`).
4. Si taglia a sei.

Lo stesso punteggio decide anche la scorciatoia: se una voce c'entra molto
(≥ 0.5) il bot la usa come risposta e la riformula. Se contiene un link esce
identica.

## La sua pagina link, letta viva

Su `/u/<login>` lo streamer ha già scritto quello che il bot dovrebbe sapere:
titolo e sottotitolo, i blocchi di testo, i link e i social con la loro
etichetta, i conti alla rovescia — e i blocchi **FAQ**, che sono già domande e
risposte fatte da lui.

Prima il bot ne vedeva solo i link, e li vedeva come li aveva trovati il
pre-addestramento: una fotografia vecchia di settimane, mentre la pagina lui la
cambia di continuo.

Ora `_vociDallaPagina` la legge **al momento della risposta** e ne ricava voci
di conoscenza che entrano nella stessa graduatoria delle altre. Non sono
salvate da nessuna parte: sono una lettura, non una copia. Percio' non hanno un
id, nella dashboard si vedono ma non si cancellano (si cambia la pagina), e il
pre-addestramento non le duplica piu' nel database — copiarle voleva dire avere
due verità, e quella copiata invecchiava dal giorno dopo.

Una pagina spenta non parla: se non è pubblica, il bot non la usa.

## Il quaderno

È il file del bot: quello che gli è stato insegnato a **fare** (non a sapere).
Lo scrivi tu, e ci può scrivere anche il cervello del sito. In elenco vedi da chi
viene ogni riga, e puoi toglierne una che non ti convince, anche se l'ha messa
lui. Il perché del verso unico sta nel repository del cervello.

## Due dettagli che stanno solo qui

**L'ambito si cambia sul posto.** Nell'elenco, «quando» è un menù e «fissata» un
bottone. Sbagliare il quando capita spesso, e se per correggerlo bisogna
riscrivere la voce intera non lo corregge nessuno.

**Le righe del quaderno che valgono ovunque si vedono ma non si tolgono dalla
dashboard.** Non appartengono a quel canale: le ha messe chi tiene il sito, o
il cervello. Il bottone «Togli» compare solo dove funziona davvero.
