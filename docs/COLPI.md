<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Pewpewify: i colpi degli spettatori

Nel prodotto si chiama **Pewpewify** (pagina, vetrina, chat); nel pannello la
scheda è **Pew**. Nel codice resta `colpi` / `colpo`, e così l'indirizzo lungo
(`/u/<canale>/colpo`): è già condiviso, e un nome cambiato non deve rompere un
link. Quello da dare in giro è **`pew.socialbot.live/<canale>`** («L'indirizzo
corto», sotto).

Chiesto così: «un "viewer attack" ma senza che servano estensioni twitch? tipo
che basta aprire un link che apre la live su socialbot e, grazie all'overlay,
il viewer può fare attacchi precisi dove vuole e come vuole pagando bit?
(però vorrei evitare che si mandino bit sulla chat, non possiamo integrare il
pagamento in bit anche direttamente sul sito?)». Scelti tutti e tre i modi di
pagare: euro sul sito, punti canale, Bit con un codice.

## Il vincolo dei Bit

I Bit si spendono solo dentro Twitch: in chat (cheer), nei Power-up e nelle
Estensioni (Bits in Extensions). Nessuna API lascia a un sito esterno
incassare Bit. Quindi, senza estensione, i Bit passano dalla chat: la pagina
dà un **codice** e il cheer lo porta nel messaggio. Gli euro invece si pagano
sul sito, sul conto dello streamer (come le donazioni, docs/DONAZIONI.md), e
i punti canale col premio che SocialBot crea su Twitch.

Quello che il sito può fare è tenere il conto dei Bit **già mandati** al
canale: i «Bit da spendere» (sotto) sono un saldo di SocialBot, non Bit di
Twitch. Si spendono solo sulla pagina, e tornano solo lì.

## Il modello (src/features/colpi.js)

- **Colpo** = un effetto del canale (immagine o video che si posa in un punto;
  niente tutto schermo, niente disegni) sparato nell'overlay nel punto mirato,
  col nome di chi lo manda.
- **Listino** (`settings.colpi`): `attivo`, `pausa`, `voci` (id, comando, nome,
  prezzi `euro` in centesimi / `punti` / `bit`, `scala`, `attiva`, e i campi
  del premio che scrive solo SocialBot), `zone` protette in % del quadro,
  `attesaSec` per spettatore, `alMinuto` per canale, `conNome`.
- **Mira** (tabella `colpi`): codice di 5 caratteri senza ambigui (sempre
  almeno una cifra e una lettera: una parola del messaggio non è mai un
  codice), punto, prezzi del momento, stato `attesa → sparata | scaduta`.

Le invarianti, per costruzione:

1. **Il punto si decide alla mira.** Il server lo controlla allora (nel quadro,
   fuori dalle zone) e lo tiene: chi paga dopo non lo sposta.
2. **Il punto è il centro.** L'overlay riceve `posizione.centro` e posa il
   colpo col suo centro lì (`translate(-50%,-50%)`), non con la «corsa» delle
   posizioni dell'Overlay Studio.
3. **Una mira parte una volta sola**: `UPDATE … WHERE stato='attesa'`, vince
   uno solo, qualunque cosa paghi.
4. **Il prezzo è quello della mira**: cambiare il listino non cambia le mire
   aperte.
5. **Una mira si paga in un modo.** Aperto un pagamento in euro la mira è
   legata a quella donazione (`riferimento`) e il codice non vale più per
   punti o Bit. La presa `apre:<id>` si prende prima di chiamare Stripe o
   Satispay: un doppio tocco non apre due pagamenti; se il pagamento non si
   apre la presa si rilascia.
6. **Chi paga vede il suo colpo, o riavrà i soldi.** Vedi «La consegna».

Scadenze: una mira non pagata scade dopo 15 minuti; una con dei Bit già
arrivati aspetta il resto fino a un giorno; una legata a un pagamento in euro
segue la sua donazione (scade quando scade quella).

## La consegna

Chiesto così: «cerca di essere sicuro al 100% che l'utente se paga avrà
l'effetto, in caso non lo avesse dovrà essere rimborsato o semplicemente dovrà
venire fermato dal pagare/mandare bit».

Stati: `attesa → pagata → sparata`, oppure `pagata → rimborsata`; `attesa →
scaduta`. «Pagata» vuol dire soldi arrivati; «sparata» vuol dire MOSTRATA.

1. **Si paga solo un colpo consegnabile adesso** (`servizio.consegnabile`):
   colpi accesi e non in pausa, diretta in onda, un overlay PRONTO, l'effetto
   che c'è ancora. Lo guardano la mira, il tasto «Paga» (`porta.paga`) e il
   riscatto dei punti (che altrimenti si annulla subito, punti restituiti). La
   pagina chiede lo stato ogni 3 secondi (`pagabile`, `fermo`) e toglie cheer,
   premio e «Paga» appena il colpo smette di essere consegnabile.
2. **Pronto non è collegato.** Un overlay collegato può avere gli effetti
   spenti, o stare in una scena che non va in onda. Ogni overlay dichiara ogni
   20 secondi se è pronto (`/overlay/<login>/colpo/pronto`): effetti accesi,
   in OBS la sorgente attiva in programma (`obsSourceActiveChanged`), in un
   browser la scheda visibile. Vale 45 secondi (`effects.prontoColpi`).
3. **Consegnato vuol dire mostrato.** Il colpo va all'overlay col suo id; quando
   l'overlay lo mette a schermo risponde `/overlay/<login>/colpo/<id>/visto`, e
   solo allora diventa `sparata` (coi punti, il riscatto diventa FULFILLED). La
   ronda (ogni 5 s, nel server) rimanda ogni 20 s i colpi pagati e non visti:
   l'overlay riconosce quelli già in fila o già mostrati e non li mostra due
   volte (a un rinvio di uno già mostrato risponde di nuovo «visto»).
4. **Se non si vede, si restituisce.** Dopo 10 minuti (`CONSEGNA_MS`) un colpo
   pagato e mai mostrato si rimborsa da solo: gli euro con il rimborso sul
   conto dello streamer (Stripe o Satispay), i punti col riscatto CANCELED. Un
   rimborso che non riesce resta da fare e si ritenta a ogni giro: un colpo
   pagato non finisce mai nel nulla.
5. **Gli euro solo da un conto che sa rimborsare.** Satispay rimborsa sempre;
   Stripe solo con il permesso «Refunds», che si prova alla verifica della
   chiave con un rimborso di un pagamento che non esiste (`puoRimborsare`: 403 =
   no, «resource_missing» = sì). Senza, gli euro con Stripe non si offrono.
6. **I Bit non si possono restituire** (nessuno, fuori da Twitch). La garanzia
   è la prevenzione: la pagina chiede il cheer solo quando il colpo è
   consegnabile. Se i Bit arrivano quando non lo è più, il colpo resta pagato
   in coda e parte appena un overlay è pronto, anche alla diretta dopo; il bot
   lo dice in chat.

## L'overlay dei Pew: solo nelle scene che scegli

Chiesto così: «inserirei anche un overlay a se stante, così se qualcuno non
volesse i pew sempre ma solo in alcune scene potrebbe averli, tipo "duplica
questa scena e crea la scena con i pew attivi"».

**Il modello.** Un overlay è già un layout: ogni link (`?o=<id>`) ha il suo
`mostra`, cosa ci compare (docs/OVERLAY.md). I colpi stavano dentro
«effetti»: chi spegneva gli effetti in una scena spegneva anche i Pew, e chi
voleva i Pew in una scena sola non poteva. Ora **i colpi sono una voce loro**
(`mostra.pew`, «Pew» nei livelli): un colpo, una presenza e la loro prova li mostra solo un
overlay con `pew` acceso; gli altri effetti restano di `effetti`. Finché un
overlay non la scrive, la voce vale quanto `effetti` (la stessa eredità del
boss e della scritta): niente cambia per chi non tocca niente.

**L'overlay dei Pew** è un overlay come gli altri, con acceso solo `pew`:
si crea dalla scheda Pew con un tasto, e ha il suo link. Lo stesso tasto può
spegnere i Pew negli altri overlay, così un colpo non compare due volte in
una scena che li ha tutti e due.

**Chi è pronto.** Un colpo si fa pagare solo se un overlay che lo può mostrare
è in onda (la sorgente attiva in programma in OBS). Il server teneva **un solo**
«pronto» per canale: con due overlay vinceva l'ultimo che parlava, e un
overlay in una scena nascosta poteva dire «no» sopra quello in onda (o il
contrario). Ora il pronto è **per istanza** (ogni overlay aperto ha il suo
nome, inventato all'apertura): il canale è pronto se una qualunque istanza
con `pew` acceso è in onda da meno di 45 secondi. Quindi i Pew solo in alcune
scene funzionano per costruzione: fuori da quelle scene nessuno è pronto, e i
colpi non si fanno pagare.

**La scena coi Pew, in OBS.** Il pannello parla già con OBS dal computer della
regia (obs-websocket sul loopback, `regia-esterna.js`). Nella scheda Pew:
- **«Crea la scena coi Pew»**: scelta una scena, ne fa una nuova («<scena> ·
  Pew») con le **stesse fonti** (riferimenti, come «Duplica» di OBS: filtri e
  impostazioni sono delle fonti, quindi restano), nello stesso ordine, con la
  stessa posizione, grandezza, taglio, rotazione, visibilità, blocco e modo di
  fusione; e in cima la fonte browser dell'overlay dei Pew, grande quanto la
  tela. Un gruppo OBS non si può copiare da fuori (obs-websocket non lo
  permette): se la scena ne ha uno lo si dice col nome, e si propone l'altra
  strada.
- **«Aggiungi i Pew a una scena»**: la fonte dei Pew in cima a una scena che
  c'è già (anche una duplicata a mano in OBS).
La fonte dei Pew è una sola («SocialBot · Pew»): se c'è già si riusa, non se ne
crea un'altra. Il nome della scena nuova, se è preso, prende un numero.

## Il link in chat da solo

Chiesto così: «quando sono attivi i pew, un timer automatico che faccia uscirne
il link».

`colpi.annuncio`, tutto dello streamer, acceso di serie quando i Pew sono
accesi: ogni `ogniMin` minuti (di serie 20) il bot scrive in chat il link della
pagina, ma **solo se** la diretta è in onda e in chat sono passati almeno
`messaggi` messaggi (di serie 10) dall'ultima volta: in una chat ferma non si
parla da soli. Su Twitch e su Kick (`piattaforme`), dove il canale è in onda. Il
testo è dello streamer (`{pagina}`, `{canale}`); vuoto, quello di serie nella
lingua della chat. Il primo parte dopo `ogniMin` dall'inizio della diretta, non
appena si accende. Il conto dei messaggi e dell'ultima volta sta in memoria:
dopo un riavvio, al peggio, il primo arriva un giro dopo.

## «!pew» da solo, e la scritta nell'overlay dei Pew

Chiesto così: «non c'è un comando per accedere alla pagina dei colpi? Magari
lo inserirei nell'overlay del pew (chiamiamolo pew non colpi), così a schermo
c'è "Attacca lo streamer entrando nella pagina che esce scrivendo !pew"».

- **«!pew» da solo** (il comando dello streamer, di serie `pew`) risponde col
  link della pagina (`colpi.link`): accesa di serie, al massimo una risposta
  ogni `attesaSec` secondi nel canale (di serie 30: il link è di tutti, e dieci
  «!pew» di fila non fanno dieci risposte), testo dello streamer con `{nome}`,
  `{pagina}`, `{canale}`. Su Twitch e su Kick, nella chat da cui arriva. È un
  ramo della stessa catena dei colpi: la frase della presenza viene prima, il
  lancio «!pew <colpo>» dopo.
- **La scritta nell'overlay dei Pew**: «Attacca {canale}: scrivi !pew in chat
  ed entra nella pagina» (nella lingua dell'overlay; il comando è quello dello
  streamer). È una voce del layout (`pewInvito`), con un posto suo come gli
  altri elementi: accesa nell'overlay dei Pew quando lo si crea, spenta negli
  altri. Testo e aspetto sono dello streamer.

## Lo slogan

Sotto il sottotitolo della pagina, una riga: «Perché pewpew is the new
ka-chow» (ka-chow è quello che dice Saetta McQueen in Cars; in italiano il
doppiaggio dice «ka-ciao»). Il gioco è nelle due lingue: in inglese «Because
pewpew è il nuovo ka-chow», in spagnolo «Porque pewpew is the new ka-chow».
Acceso di serie; lo streamer lo spegne o scrive il suo (`colpi.slogan`,
`colpi.sloganAcceso`).

## I tre modi di pagare

- **Euro**: `POST /u/<login>/colpo/paga/<id>` apre il Checkout di Stripe o il
  pagamento Satispay sul conto dello streamer, con `ritorno: 'colpo'`. È una
  donazione a tutti gli effetti (avviso, obiettivo, registro). Quando la
  donazione arriva (ritorno, webhook Satispay o ronda) `donazioneArrivata`
  chiama `colpi.daPagamento`, che spara.
- **Punti canale**: per ogni voce con un prezzo in punti SocialBot crea il
  premio «Colpo: <nome>» (o, se il canale non ha posto, un premio per prezzo:
  sotto, «I premi su Twitch») con testo obbligatorio (`colpi-premi.js`), e lo
  rifà se cambiano prezzo o nome. Il riscatto col codice giusto spara e diventa
  FULFILLED; un codice sbagliato lo rende CANCELED (i punti tornano) e il bot
  lo dice in chat. Le riconciliazioni vanno una alla volta per canale, e
  scrivono solo i campi del premio sulle impostazioni del momento.
- **Bit**: il cheer col codice nel messaggio. I Bit si sommano (`versati`):
  chi ne manda meno sente in chat quanti ne mancano.

Con l'accesso a Twitch (sotto) il codice non serve: la mira porta l'id
Twitch dello spettatore (`colpi.spettatore`) e `registro.apertaDi` trova la
sua ultima mira aperta. Un suo cheer senza codice la paga **solo se da solo
copre quello che manca**: un cheer più piccolo, fatto magari per altro, non
si somma di nascosto (col codice sì, come prima). Un suo riscatto del premio
di quella voce la paga qualunque cosa scriva. Il codice resta e vince: se c'è
nel messaggio, vale quello.

### I premi su Twitch: dentro il tetto, e da soli

Segnalato così: nel pannello «Premio a punti canale non creato: Pomodoro:
Helix POST /channel_points/custom_rewards → 400 … CREATE_CUSTOM_REWARD_TOO_…»,
per Pomodoro, Fragole e panna, Torta in faccia e Pizza. E: «rendiamo
automatico questo».

**Perché.** Twitch tiene al massimo **50 premi per canale**, contati tutti:
quelli fatti a mano, quelli di altre app, i nostri. Un premio per colpo (e uno
in più per il modo misto) arriva al tetto con un listino normale su un canale
che ne ha già. E si ritentava solo al salvataggio successivo: l'errore restava
lì finché lo streamer non toccava qualcosa.

**Il modello.** Un premio non dice *quale* colpo, dice *quanto si paga*. Il colpo
lo dice la mira (il codice, o l'ultima mira aperta di chi ha fatto l'accesso),
che esisteva già. Quindi un premio può servire **più voci** (`voce.premio`
uguale su più voci): il riscatto paga una mira se la sua voce è fra quelle del
premio e il costo coincide. È lo stesso controllo di prima, su un insieme invece
che su una voce sola.

Due forme, una regola:
- **un premio per colpo**, «Colpo: <nome>», com'era: il nome si vede su Twitch;
- **un premio per prezzo**, «Colpo da <punti>» (e «Colpo da <punti> + monete»
  per il misto): tutte le voci con quel prezzo in punti lo condividono. I premi
  sono tanti quanti i prezzi diversi, non quante le voci.

`colpi.premiModo` è dello streamer: `auto` (di serie), `colpo` o `prezzo`. Con
`auto` si conta **prima** di creare: i posti liberi sono 50 meno i premi del
canale che non sono nostri (`listaRewardsTutti`); se i premi per colpo ci
stanno, per colpo; se no, per prezzo. Lo stesso calcolo ogni volta: due passate
di fila danno lo stesso risultato, e nessuna crea premi per poi toglierli.

**L'ordine.** Prima si tolgono i nostri premi che non servono più (liberano
posti), poi si creano quelli che mancano. Un premio nostro che ha già il titolo
e il costo giusti si tiene, anche se passa da una voce all'altra.

**I titoli.** Twitch non accetta due premi con lo stesso titolo nel canale. Un
titolo già preso da un premio non nostro prende un numero («Colpo da 500 · 2»):
scelto prima, non scoperto dall'errore.

**Quando non basta.** Se nemmeno i premi per prezzo ci stanno, si creano quelli
che ci stanno (i più economici prima: sono quelli che si riscattano di più) e
l'errore dice la cosa vera, in una frase: «Twitch tiene al massimo 50 premi per
canale: ne hai N non di Pewpewify, ne servono ancora M. Togline M su Twitch: li
creo da solo appena c'è posto». Gli altri errori di Twitch si traducono allo
stesso modo (il canale non è affiliato o partner; manca il permesso).

**Da solo.** Un canale coi premi in sospeso (`premiErrori` non vuoto) si
riprova da solo ogni 10 minuti, una passata alla
volta per canale (la stessa coda del salvataggio). Quando lo streamer libera un
posto su Twitch, il premio arriva senza che lui tocchi niente.

**Su Twitch che legge.** Se l'elenco dei premi non si può leggere (Twitch giù),
non si indovina: si crea per colpo come prima, e se Twitch risponde
`TOO_MANY_REWARDS` la stessa passata riparte per prezzo. Il conto è il piano,
l'errore di Twitch la conferma.

## I lanci

Il colpo più naturale è un **lancio** (docs/LANCI.md): un pomodoro, una
ciabatta, una bomba… o un **adesivo** animato, o uno **spavento**, presi dal
catalogo con «Lanci e adesivi». Un lancio arriva da chi guarda, colpisce col
centro nel punto mirato e lascia il segno; il «visto» parte all'impatto (per un
adesivo, quando compare). Nella pagina l'anteprima e l'ombra sono il suo
disegno, lo stesso file che usa l'overlay.

## La pagina (`/u/<login>/colpo`)

Disegnata da `colpi-pagina.js` con l'aspetto della pagina link, nella lingua
del browser (it/en/es); i dati vivi li risponde `colpi-porta.js` (le stesse
funzioni servono le rotte e il cancello). La diretta di Twitch si carica solo
quando lo spettatore lo chiede (o l'ha già accettato sulla pagina link:
`sb-consenso`). Sopra c'è lo strato di mira 16:9, che prende i clic solo dopo
aver scelto un colpo: prima il lettore resta usabile. Le zone protette si
vedono a righe; il mirino e l'ombra del colpo stanno dove si tocca, e l'ombra
è grande come sarà in un overlay 1920×1080 (file × grandezza). Si mira anche
con le frecce (un pixel del quadro; Maiusc per passi dell'1%) e Invio. L'anteprima dei media passa
da `/u/<login>/colpo/anteprima/<voce>`: gli indirizzi dell'overlay portano la
sua chiave e non escono mai.

La diretta nella pagina arriva qualche secondo dopo: il colpo cade nel punto
del quadro, e la pagina lo dice.

La pagina è un blocco dentro `renderLinkPage`, come la pagina link dello
streamer: stesso stile, stesso tema (sfondo, carattere, accento, angoli), la
stessa testata e lo stesso consenso per il lettore di Twitch (`.chiedi-b` di
`pagina-link.js`). Il blocco usa solo le variabili del tema (`--acc`,
`--suacc`, `--r`, `--fd`, `--btxt`…): un tema nuovo vale anche qui senza
toccarlo.

### Due schede e una barra

Chiesto così: «ad oggi è complicatissimo e controintuitivo per un utente
gestire attacchi, scegliere o prendere l'attacco voluto in tempo reale o da
mettere nello zaino», con Viewer Attack come esempio. Viewer Attack funziona
perché fa una cosa per volta: una griglia di riquadri grandi (immagine, nome,
un prezzo), comprare e lanciare separati (si compra, finisce in «i tuoi
attacchi», da lì si lancia), e il lancio è un tocco sulla diretta. La pagina
prima era quattro passi numerati che cambiavano numero e nome secondo
l'accesso e la strada, con «lancia subito» nascosto sotto «compra per dopo».

Adesso:

- **A destra uno scaffale con due schede**, «Compra» e «I tuoi …» (col numero
  di quelli che hai). Un riquadro: anteprima, nome, **un prezzo solo**, quello
  che puoi spendere davvero (il tuo saldo se hai fatto l'accesso, se no il
  primo fra euro, monete, Bit, punti); «×N» se ne hai. «I tuoi» c'è sempre
  quando hai qualcosa, con qualunque strada: prima con `flusso: 'subito'` la
  pagina nascondeva lo zaino anche a chi ci aveva dentro qualcosa.
- **Sotto la diretta una barra d'azione**, sempre nello stesso posto: il
  colpo scelto, una riga sola che dice cosa fare o perché non si può, e i
  tasti. Sul telefono, con un colpo scelto, la barra resta fissa in fondo
  allo schermo: prima «Lancia» finiva sotto la chat e sotto tutto l'elenco.
- **Un tocco su un riquadro decide l'azione**, senza passi:
  - in «I tuoi»: mira, poi «Lancia»;
  - in «Compra», con l'accesso, la strada `zaino` e un colpo che si tiene:
    «Compra · 50 Bit». Comprato, la pagina passa da sola a «I tuoi» col colpo
    pronto: tocchi la diretta e lanci;
  - negli altri casi (senza accesso, strada `subito`, colpo che non si tiene):
    mira, poi «Lancia · 50 Bit» col saldo o «Paga e lancia» col codice.
- **Ogni tasto spento ha il suo perché nella barra**: diretta spenta, in
  pausa, «non riceve colpi adesso» (l'overlay non c'è: la parola «overlay»
  allo spettatore non dice niente), punto protetto, «puoi lanciare di nuovo
  fra 20 s», «ti mancano 20 Bit».
- **Il pagamento col codice sta nella barra**: il codice, il primo modo di
  pagare, e gli altri dentro «Altri modi di pagare», invece del muro di
  istruzioni di prima.
- **Saldi, «I tuoi» e lo stato della diretta si aggiornano da soli** ogni 15
  secondi: un cheer o un premio riscattato si vedono senza ricaricare.
- **Comprare è sempre libero**: l'attesa fra due colpi (`attesaSec`) e il
  tetto al minuto (`alMinuto`) proteggono la diretta, quindi valgono per
  lanciare. Un acquisto per dopo non li tocca (`colpi-servizio.js`, `mira`;
  `registro.aperteDa` conta solo i lanci): «compro e lo lancio subito» non si
  sente più dire «riprova fra 30 s».

### La parola

«Pew» è il nome della funzione; come la pagina chiama la cosa che si lancia lo
decide lo streamer (`colpi.parola`: `uno`, `tanti`, `genere`), nella carta «La
pagina»: «pew», «attacco», «torta». Vuota, la pagina dice «colpo», «hit» o
«golpe» nella lingua di chi legge; scritta, usa quella in tutte le lingue.
`parole(lingua, parola)` in `colpi-pagina.js` ne ricava articoli e accordi
(il/lo/l'/la, un/uno/un'/una, i/gli/le, «comparso» o «comparsa»; el/la in
spagnolo; a/an in inglese), e ogni testo della pagina la usa al posto di
«colpo». Un test fallisce se un testo nomina «colpo» scritto a mano.

## L'indirizzo corto (`pew.<dominio>/<canale>`)

Come `negozio` e `telegram`: il nome sta nel Caddyfile (validato con Caddy vero
e registrato in `Caddyfile.validato`), il server bussa in HTTPS e accende
`config.pewHost` quando risponde; `PEW_HOST` lo sceglie o lo spegne (`no`).
L'indirizzo lungo vale sempre. `urlPaginaColpo` (colpi.js) è l'unico posto che
lo scrive: il pannello, il premio a punti canale, i ritorni di Stripe e
Satispay, il canonico della pagina.

Sul nome corto il server traduce solo `/<canale>` in `/u/<canale>/colpo`
(query compresa, così il ritorno `?dona=` di un pagamento arriva); la radice
rimanda al sito, l'informativa passa. La pagina chiama le sue rotte con
indirizzi interi (`/u/<canale>/colpo/dati`, `/mira`, `/chat`…), che lì valgono
uguali. Il lettore di Twitch vuole tra i `parent` anche il nome corto, se no
rifiuta di partire: `htmlPaginaColpo` lo riceve come `corto`.

**L'accesso passa da un ponte.** Twitch torna solo su `/auth/callback` del
sito, e il cookie della sessione vale per un nome solo (allargarlo a tutti i
sottodomini porterebbe la sessione del pannello anche sulle pagine
pubbliche: no). Allora:

1. su `pew`, `/accedi` mette in sessione un **segno** casuale e manda a
   `/accedi?segno=…` del sito;
2. il sito fa il giro con Twitch come sempre (lo state nella sua sessione) e si
   porta il segno nel `colpoFlow`;
3. al ritorno, la chiave dello spettatore non va nella sessione del sito ma in
   un **biglietto** (`creaPonti`, colpi-accesso.js): una volta sola, due
   minuti, per quel canale e per quel segno; si torna su
   `pew…/u/<canale>/colpo/entra?b=…`;
4. `entra` dà la chiave solo se il segno nella sessione di `pew` è quello del
   biglietto, e il biglietto si brucia comunque.

Un biglietto preso da un altro non fa entrare nessuno, perché il segno che
serve sta solo nel browser che è partito: nessuno può farti entrare col suo
account mandandoti un link.

## Le categorie

Chiesto così: «aggiungiamo anche la divisione per tipologia di attacchi,
personalizzabile dallo streamer (sempre tutto personalizzabile dev'essere)».

Il listino si divide in categorie (`colpi.categorie`, al massimo 10: `{ id,
nome }`), nell'ordine che sceglie lo streamer. Finché non le tocca valgono
quelle di serie, una per tipo: **Lanci**, **Adesivi**, **Spaventi**,
**Immagini e video** (`CATEGORIE_SERIE`). Il nome di una di serie può restare
vuoto: si legge nella lingua di chi guarda. Una nuova vuole un nome.

Ogni colpo va nella categoria che gli sceglie lo streamer (`voce.categoria`);
senza, in quella del suo tipo, se c'è; se no nella prima (`categoriaDi`). Il
tipo viene dall'effetto: un lancio dalla libreria del catalogo (adesivi,
spaventi, gli altri sono lanci), un'immagine o un video è «media». Senza
categorie la pagina mostra tutto insieme.

Sulla pagina, con almeno due categorie che hanno colpi, sopra il listino ci
sono i filtri («Tutti» e le categorie); quelle vuote non si vedono. Nel
pannello: l'elenco delle categorie (nome, su e giù, togli, aggiungi) e, su ogni
colpo, «Categoria» («Secondo il tipo» o una delle categorie).

## Le monete del canale

Chiesto così: «colleghiamo poi tutto ai punti del canale, così creiamo proprio
un sistema vivo». Un colpo ha un quarto prezzo: le monete del canale
(docs/ECONOMIA.md), `voce.monete`.

- **Dalla pagina**, con l'accesso a Twitch: «Paga N monete». Le monete sono di
  chi scrive in chat, quindi senza accesso non si sa di chi sono; e si paga
  solo la propria mira (`spettatore` vuoto o il proprio).
- **Dalla chat**: `!pew CODICE` (il comando lo sceglie lo streamer,
  `colpi.comando`), per chi non ha fatto l'accesso, anche su Kick e YouTube.
  Il bot risponde: pagato, quante ne mancano, codice che non vale, colpo fermo.
- **Le stesse regole degli altri modi**: si paga solo un colpo che adesso può
  comparire; una mira con un pagamento in euro aperto no; una volta sola.
- **Tutte o niente, con la ricevuta**: si spendono con `economia.punta`, che
  dà i lotti spesi; la ricevuta sta nella mira (`colpi.ricevuta`). Se in dieci
  minuti il colpo non compare, la ronda la rende tale e quale
  (`economia.rendi`): tornano le stesse monete, con le loro scadenze. Se la
  mira nel frattempo fosse già pagata, la ricevuta torna subito.
- Le monete si muovono solo da `economia.js`: il servizio riceve `punta`,
  `rendi` e `saldo`, e senza non offre il prezzo in monete.

E la presenza dà monete in serie («La serie della presenza», sotto).

## I modi misti

Chiesto così: «colleghiamo anche la possibilità di usare le monete del canale
ma anche monete più bit o monete più punti canale». Una voce può avere, oltre
ai prezzi pieni, due prezzi misti (`voce.misti`):

- `misti.bit = { monete, bit }`: le monete e poi i Bit;
- `misti.punti = { monete, punti }`: le monete e poi i punti canale, con un
  secondo premio su Twitch, «Colpo: <nome> + monete» (`voce.premioMisto`), che
  `colpi-premi.js` tiene allineato come il primo.

Niente euro misti: un rimborso a metà fra il conto dello streamer e le monete
non si fa in un passaggio solo.

**Prima le monete, sempre.** Sono l'unica parte che si può rendere da qui con
certezza, quindi si pagano per prime: l'**acconto** (`colpi.acconto`,
`{ modo, monete, resto, user, ricevuta }`), una volta sola, su una mira aperta
e senza un pagamento in euro in corso (`registro.acconto`). Dalla pagina con
l'accesso, o in chat con `!pew CODICE bit` / `!pew CODICE punti`
(`pagaInChat`). Da lì:

- **monete + Bit**: il cheer col codice (o, con l'accesso, senza) paga il
  resto, `bitServe(m) = acconto.resto`. I Bit arrivati prima delle monete non
  vanno persi: restano in `versati`, e l'acconto che arriva dopo fa partire il
  colpo subito. Il metodo è `monete+bit`.
- **monete + punti**: il riscatto del premio misto vale solo con l'acconto di
  quella mira; senza, i punti tornano (CANCELED) e il bot dice cosa manca. Il
  metodo è `monete+punti`; i punti pieni su una mira con un acconto sono
  rifiutati.

**I rimborsi.** Un acconto lasciato a metà (la mira scade, o un giorno passa
coi Bit a metà) torna dalla ronda (`registro.accontiScaduti`, una volta sola:
prima `scadi`, poi `rendi`). Un colpo `monete+punti` che non compare torna
tutto: il riscatto CANCELED e, dopo, le monete. Un colpo `monete+bit` resta in
coda come uno a Bit (vedi «Il vincolo dei Bit»), salvo il saldo in Bit
(«I Bit da spendere», sotto). `pulisci` non tocca una mira con un acconto: la
chiude la ronda, che rende le monete.

## Con l'accesso, un tocco

Chiesto così: «a che serve il codice se il saldo è fittizio? Dai la
possibilità all'utente di fare direttamente tutto senza troppi rigiri, ha già
fatto il login». Il codice serve solo a legare la pagina a qualcosa che
succede **fuori**: un cheer nella chat di Twitch, un riscatto dei punti
canale, `!pew CODICE` per chi non ha l'accesso. Le monete del canale e i Bit
da spendere sono un saldo nostro: con l'accesso non serve.

- Scelto il colpo e toccato il punto, il passo 2 mostra un tasto per ogni
  saldo che lo paga: «Lancia · 20 Bit», «Lancia · 40 monete», «Lancia · 10
  monete + 30 Bit» (il modo misto coi Bit, pagato tutto dal saldo). Spento se
  il saldo non basta. «Prendi la mira» diventa «Altri modi di pagare»: cheer,
  punti, euro, col codice come prima.
- `POST /u/<login>/colpo/lancia` (`porta.lancia`): chi paga è chi ha
  l'accesso (la sessione, mai il corpo). Prima si guarda il saldo: un tocco
  che non può riuscire non apre nemmeno la mira. Poi la mira e
  `servizio.subito`, insieme.
- **Niente a metà.** Se il pagamento non va (il colpo intanto non può
  comparire, il saldo è cambiato), la mira si chiude (`scadi`, una volta) e
  quello che era già stato preso torna: nel modo misto, le monete
  dell'acconto. Il colpo pagato segue la strada di sempre (consegna, rinvii,
  rimborso se non compare).

## I Bit da spendere

Chiesto così: «in base ai bit spesi dall'utente, su pew.socialbot.live ci
saranno pari bit da poter spendere (come fosse una valuta assieme a punti
canale e monete)». Il saldo sta in `pew_bit` (per canale e per **id**
Twitch: il nome si cambia, l'id no), e ogni movimento in `pew_bit_mov` col
suo riferimento, unico per canale (`db.pewBit.muovi`).

**Un Bit vale una volta.** Il cheer passa prima dalla mira (`cheerSuMira`):
sulla mira va solo quello che serve (`usati`, mai oltre il prezzo); il resto
del cheer, o tutto se non paga niente (nessun codice, codice sbagliato), è
saldo. Così un colpo pagato a Bit non dà anche saldo, e un cheer più grande
del prezzo non perde niente. Il saldo è `bitResi(resa, bit)` =
⌊bit × resa / 100⌋: la **resa** la sceglie lo streamer (`bitPew.resa`, da 1 a
1000 ogni 100 Bit; di serie 100, alla pari). Spenti (`bitPew.attivo: false`)
o con la pagina spenta, i Bit restano solo al canale. Un cheer anonimo non è
di nessuno.

**Una volta per cheer.** Twitch consegna «almeno una volta»: il cheer porta
l'id del messaggio di EventSub (`ev.id`, da `events.js`), e il riferimento
`cheer:<id>` non entra due volte, nemmeno dopo un riavvio (gli id visti in
memoria non sopravvivono, il registro sì).

**Chi ha mandato cosa.** Ogni Bit su una mira ha un nome: `colpi.versanti`,
in ordine di arrivo, `[[id, bit, da]]` (`'-'` per gli anonimi, `da = 'p'` per
quelli presi dal saldo). Da qui tornano:

- **una mira mai pagata** (scade coi Bit dentro: un giorno, o l'acconto che
  la ronda chiude): `registro.svuota` la prende una volta, e i Bit tornano a
  chi li ha mandati (`persi:<mira>:<i>`). `pulisci` non cancella una mira
  scaduta coi Bit dentro finché la ronda non li ha resi (al massimo una
  settimana);
- **un colpo a Bit che non compare** (`bit` o `monete+bit`, dopo
  `CONSEGNA_MS`): prima `rimborsata` (una volta sola), poi i Bit tornano —
  quelli del saldo tali e quali, quelli dei cheer con la resa scritta sulla
  mira (`prezzi.resa`, quella di quando è nata) — e le monete dell'acconto.
  Solo se si sa di chi è **ogni** Bit della mira (`tracciati`): con anche un
  Bit anonimo, o una mira nata a Bit da spendere spenti, il colpo resta in
  coda come sempre (vedi «Il vincolo dei Bit»);
- **i Bit di troppo di un modo misto**: un cheer più grande del resto prima
  dell'acconto. Sono gli **ultimi arrivati** (`togliUltimi`): tornano a chi li
  ha mandati (`avanzo:<mira>:<i>`), e sulla mira restano quelli che l'hanno
  pagata (`registro.riparti`), così un rimborso dopo rende solo quelli.

**Spendere.** Dalla pagina, con l'accesso a Twitch (`POST /paga/<id>` con
`mezzo: 'bitpew'`): il saldo paga quello che manca (`bitServe(m)` meno i Bit
già arrivati), tutto o niente (`muovi` non va mai sotto zero), una volta per
mira (`spesa:<mira>`), con le regole degli altri modi: una mira aperta e
propria, senza un pagamento in euro in corso, e un colpo che adesso può
comparire. Un modo misto coi Bit si finisce col saldo dopo l'acconto in
monete. Il metodo resta `bit` / `monete+bit`; il riferimento è
`bitpew:<id>`.

**I lotti.** Il saldo è la somma dei lotti vivi (`pew_bit_lotti`, uno per
scadenza): un lotto scaduto non c'è più dall'istante in cui scade, senza
aspettare la pulizia (che lo toglie dal disco una volta al giorno). Si spende
prima quello che scade prima, tutto o niente, e la spesa dà la **ricevuta**
dei lotti (`spendi`), che sta sulla mira (il quarto elemento della voce `p`):
se il colpo non compare, tornano gli stessi lotti con le loro scadenze
(`rendi`). Un lotto che intanto è scaduto vale ancora per le «ore minime».

### Quando scadono

Chiesto così: «il saldo in bits non deve essere perenne, lo streamer può
aggiungere scadenze settimanali, giornaliere, mensili o anche annuali, con
tutto ciò che potrebbe usare come variabili». Tutto in `bitPew.scadenza`,
sempre nel fuso del canale (`preferenze.fuso`), e l'orologio è uno
(`scadenzaBit` in colpi.js, con `istanteNelFuso` di economia-regole.js: le
mezzanotti giuste anche quando cambia l'ora):

- `mai`;
- `dopo`: `quanti` × `unita` (ore esatte; giorni, settimane, mesi, anni fino
  alla fine del giorno, come le monete; un mese dal 31 gennaio vale tutto il
  28 febbraio);
- `fine`: al prossimo rintocco `ogni` giorno / settimana (`giorno` 1-7, da
  lunedì) / mese (`giorno` 1-31: l'ultimo, se il mese è corto) / anno
  (`mese` e `giorno`), all'ora `ora`, ma almeno `grazia` ore dopo: un Bit
  arrivato un minuto prima del rintocco va al rintocco dopo;
- `inattivo`: come `dopo`, e ogni movimento (un cheer, una spesa, un Bit che
  torna) porta tutti i suoi lotti alla scadenza nuova.

`grazia` (ore minime, 0-720) vale anche per i lotti che tornano; `avviso`
(giorni, 0-90): la pagina e la risposta in chat dicono quanti Bit scadono e
quando, se scadono entro quei giorni (`scadonoBit`, `quandoScade`: «fino al
31 ottobre», o «29 ottobre alle 06:00»).

### Tutto il resto, dello streamer

- `resa` (1-1000 ogni 100), `minimo` (un cheer conta da N Bit: quello che
  avanza da un colpo sotto il minimo resta al canale), `tetto` (saldo
  massimo a testa, 0 = nessuno: oltre, non entra);
- `rendiColpi`, `rendiMire`: se tornano i Bit dei cheer di un colpo che non
  compare, e quelli di una mira mai pagata. Si scrivono sulla mira quando
  nasce, come la resa. Quelli spesi dal saldo tornano sempre;
- la risposta a `!pew bit`: `rispondi`, `attesaSec` (fra due risposte alla
  stessa persona), `risposta` coi segnaposto {nome} {saldo} {pagina} {scade}
  {quanti} {quando} (vuota: quella di serie, nella lingua della chat);
- la correzione a mano di un saldo dal pannello (`POST /api/colpi/bit`,
  `pewBit.imposta`): in su nasce un lotto con la scadenza di adesso, in giù si
  toglie prima quello che scade prima.

**Vederlo.** La pagina chiede `GET /saldi` (solo con l'accesso) e scrive
«Hai N Bit da spendere qui.» accanto al nome; chi non ha fatto l'accesso
legge che i suoi Bit si spendono anche lì. In chat `!pew bit` (col comando
dello streamer) risponde a chi scrive, su Twitch, una volta al minuto. Il
pannello mostra quanti ne girano e chi ne ha di più, coi nomi.

## Lo zaino

Chiesto così: «aggiungi la possibilità di comprare effetti da lanciare
successivamente, l'utente deve poter comprare gli effetti e ritrovarseli
sempre disponibili, ma non fra canali, ogni canale deve avere il proprio
storage», e «magari rendiamo anche quello con eventuali scadenze che verranno
decise dallo streamer».

**Il modello.** Comprare per dopo è una mira **senza punto** e segnata `dopo`
(`colpi.dopo`): le stesse strade di pagamento di un colpo (il saldo in un
tocco; cheer, punti ed euro col codice), le stesse garanzie (una volta sola,
tutto o niente). Quando il pagamento arriva (`incassa`), la mira passa a
`zaino` e l'oggetto nasce in `pew_zaino`, **nello stesso passaggio**
(`registroColpi.nelloZaino`): niente va all'overlay, niente si consegna,
quindi niente da rimborsare. Se il passaggio si interrompe, la ronda ritrova
la mira «pagata e per dopo» e la mette nello zaino, mai in diretta.

- **Di quel canale e di quella persona**: `channel` + `chi` (l'id Twitch).
  Serve l'accesso: lo zaino è di qualcuno.
- **Anche a diretta spenta**: per dopo basta la pagina accesa, lo zaino acceso
  per quella voce e l'effetto che c'è (`comprabile`), non la diretta né
  l'overlay.
- **Il massimo** (`zaino.massimo` in tutto, `zaino.massimoVoce` per colpo)
  conta anche gli acquisti ancora aperti (`registroColpi.dopoAperte`): un
  pagamento che arriva dopo non lo supera mai.
- **Con cosa** si compra per dopo lo sceglie lo streamer (`zaino.con`:
  monete, Bit da spendere, modi misti, cheer, punti, euro): `pronta(m, mezzo)`
  lo chiede a ogni strada di pagamento; un cheer su una mira per dopo che non
  si paga col cheer diventa Bit da spendere come uno senza codice.
- **Lanciare dallo zaino** è una mira normale (col punto, in diretta, con
  l'overlay) pagata col metodo `zaino`: `pewZaino.prendi` consuma un oggetto
  di quella voce, il primo che scade (`riferimento = zaino:<oggetto>`). Se il
  colpo non compare in `CONSEGNA_MS`, la ronda lo segna `rimborsata` e
  l'oggetto torna `pieno` (una volta: vale solo per la mira che l'aveva
  preso), e vale almeno le ore minime.
- **Quando scadono**: lo stesso orologio dei Bit da spendere
  («Quando scadono»), in `zaino.scadenza`; ogni voce può averne una sua
  (`voce.zaino.modo`: `come` gli altri, `no` non si compra per dopo, `mai`,
  `dopo` N unità). Con `inattivo`, ogni acquisto e ogni lancio sposta in
  avanti tutti i colpi di quella persona (`pewZaino.rinnova`, solo quelli
  ancora vivi). Uno scaduto non c'è più dall'istante in cui scade; la ronda lo
  segna `scaduto` (una volta) e, se lo streamer vuole (`zaino.rendi`), tornano
  i **saldi** con cui era stato comprato: le monete con la loro ricevuta, i Bit
  da spendere coi loro lotti, quelli dei cheer come Bit da spendere se lo
  streamer li rende. Punti ed euro no: il colpo era stato consegnato, nello
  zaino.
- **Vederlo**: la pagina mostra «Il tuo zaino» (quanti per colpo, e fin quando
  vale il primo che scade, con «Lancia» per ognuno), «Lancia dallo zaino (N)»
  fra i tasti della mira e il passo «Compralo» con un tasto per saldo e «Altri
  modi per comprarlo» (sotto, «Compro, ce l'ho, lo lancio»). In
  chat `!pew zaino` (testo, attesa e accensione dello streamer); un colpo per
  dopo pagato col cheer, coi punti o con `!pew CODICE` lo dice in chat. Il
  pannello mostra quanti colpi ci sono negli zaini.

## Compro, ce l'ho, lo lancio

Chiesto così: «il "colpo da", perché non lo rendiamo (quando lo riscatti dai
punti canale) semplicemente automaticamente in zaino? Io compro quello, poi
quando entro nella pagina di pew posso lanciarlo quando voglio», e poi:
«tutta la logica dei pew deve essere, compro, lo ho nello zaino, lo lancio,
l'utente può anche decidere di "comprare per lanciare" e non quello standard
che glielo mette subito nello zaino, così con quel pulsante a se stante può
subito usarlo».

**Il modello.** Lo zaino non è più un'aggiunta: è la strada. Comprare e
lanciare sono due gesti, e fra i due c'è lo zaino. Prima un colpo si mirava
e poi si pagava, e lo zaino era un ripiego da accendere; adesso di serie un
colpo si compra (finisce nello zaino) e si lancia quando si vuole. «Compra e
lancia» resta, come tasto a sé: è la strada di prima (mira, paga, parte).

- **Lo streamer sceglie la strada** (`colpi.flusso`): `zaino` (di serie) o
  `subito` (solo «compra e lancia», com'era). Si compra per lo zaino **se e
  solo se** la strada è `zaino` (`zaino.attivo` non si scrive più: si deduce):
  una scelta sola, niente combinazioni senza senso («strada zaino, zaino
  spento»). Una configurazione salvata prima, senza `flusso`, prende la strada
  di serie: lo chiede chi ha la pagina. Un colpo che lo streamer non vuole
  nello zaino (`voce.zaino.modo = 'no'`) si compra solo «compra e lancia».
- **La pagina**: due schede, «Compra» e «I tuoi», e una barra d'azione sotto
  la diretta (vedi «Due schede e una barra»). Lo zaino della pagina è la
  scheda «I tuoi».
- **Senza accesso** lo zaino non c'è (è di qualcuno): «Compralo» dice di
  entrare con Twitch o Kick, e «Compra e lancia» funziona col codice come
  prima.
- **Quello che uno ha resta suo.** Se lo streamer passa a `subito`, non si
  compra più per lo zaino, ma chi ha qualcosa dentro lo vede e lo lancia
  (pagina e chat) finché non scade: lo zaino si mostra a chi non è vuoto.

### I premi a punti canale finiscono nello zaino

Un riscatto di un premio dei colpi senza una mira da pagare (nessun codice
valido, nessuna mira aperta di chi riscatta) prima si annullava (i punti
tornavano). Con la strada `zaino` **è un acquisto**: il colpo va nello zaino
di chi ha riscattato — Twitch (o Kick) dice sempre chi è (`user_id`, la
persona di Kick `k:<id>`) — e lo trova appena entra nella pagina con lo
stesso account. Il riscatto si chiude subito (FULFILLED): il colpo è
consegnato, nello zaino. Una mira aperta di chi riscatta vince ancora: ha
mirato, il colpo parte («compra e lancia»).

- **Per colpo** («Colpo: Torta»): nello zaino c'è una Torta.
- **Per prezzo** («Colpo da 500»): il premio non dice quale colpo, e non lo
  deve dire. Nello zaino c'è un **buono da 500 punti** (`voce = '@punti:500'`,
  come la presenza ha `@presenza`: non è una voce del listino). Si lancia
  scegliendo **un colpo che costa al massimo 500 punti** (il prezzo in punti
  della piattaforma di chi lo ha: Twitch o Kick) al momento del lancio: lo
  streamer può cambiare i prezzi nel frattempo, e il buono vale quanto è
  stato pagato, non un elenco fissato allora. Al lancio vale prima un colpo
  di quella voce, se c'è; se no il buono più piccolo che basta, il primo che
  scade.
- **Quando non si può**: zaino pieno (`massimo`, `massimoVoce`; un buono conta
  nel `massimo`), i punti non fra i modi dello zaino (`zaino.con.punti`), la
  pagina spenta o in pausa, il colpo non comprabile per dopo: il riscatto si
  annulla come prima, e il bot lo dice.
- **Il misto coi punti** («… + monete») non cambia: le monete si pagano prima,
  su una mira; senza, i punti tornano.
- **Il testo del premio** segue la strada: con `zaino` il premio **non chiede
  niente** (il codice non serve: chi riscatta lo dice Twitch), e la
  descrizione dice che il colpo finisce nello zaino e da dove si lancia; con
  `subito` chiede il codice come prima. La riconciliazione confronta anche
  questo: un premio che chiede (o non chiede) il testo, o con la descrizione
  vecchia, si rifà. All'avvio una passata per ogni canale con dei premi li
  mette in pari (quelli fatti prima chiedevano il codice); dopo la prima volta
  li trova giusti e non tocca niente.

### Garanzie

- Un riscatto, un oggetto nello zaino: lo stesso riscatto (`premio:<id>`) non
  entra due volte (la mira del riscatto ha l'id del riscatto: la seconda non
  si apre).
- Un buono si consuma una volta (`pewZaino.prendi` in una transazione); se il
  colpo non compare torna pieno come ogni oggetto dello zaino.

## Dalla chat, nel punto dello streamer

Chiesto così: «l'utente deve poter mirare preciso sullo stream, preciso al mm;
se invece fa "!pew" dalla chat andrà direttamente nel punto che imposta come
predefinito lo streamer».

**Il modello.** `!pew <colpo> [come]` (il comando dei colpi, poi la parola del
colpo, poi, se si vuole, come pagarlo) lancia il colpo nel **punto della chat**:
quello del colpo, se lo streamer gliene ha dato uno, se no quello di tutti
(`cfg.chat.x/y`). Paga chi scrive, coi saldi che ha già: niente pagina, niente
codice.

- La parola del colpo è il suo comando (`parolaChat`). Non lo è mai una parola
  che ha già un altro significato: la forma di un codice (`!pew K7QX3` paga
  una mira, come prima), `bit`, `zaino`, la frase della presenza. Il pannello
  lo dice accanto al colpo. Così un messaggio ha **un** significato, deciso
  dalla forma e non dall'ordine dei controlli.
- Come si paga in chat lo decide lo streamer (`cfg.chat.con`): quali mezzi e in
  che ordine, fra zaino, monete, Bit da spendere e misto (monete + Bit). Senza
  `[come]` vale il primo dell'ordine che basta (lo zaino prima, di serie: è già
  pagato); con `[come]` solo quello, se lo streamer lo permette.
- La mira e il pagamento sono quelli della pagina (`servizio.mira` +
  `servizio.subito`): stessi controlli (diretta, overlay, zone protette, pausa,
  colpi al minuto), stesso «niente a metà».
- **L'attesa è della persona, non della porta.** Una mira porta le sue chiavi
  d'attesa (l'indirizzo per chi non ha l'accesso; la persona di Twitch per chi
  ce l'ha, dalla pagina e dalla chat): passare dalla pagina alla chat non salta
  l'attesa.
- Il punto della chat deve stare fuori dalle zone protette: il pannello non lo
  lascia posare dentro, e se una zona nuova lo copre, la chat risponde che il
  punto è protetto (lo dice anche il pannello).
- La risposta in chat: accesa o no, con quattro testi dello streamer (lanciato,
  saldo che non basta, attesa, non si può), di serie nella lingua della chat,
  e al massimo una ogni `attesaSec` a testa per i rifiuti.
- Per colpo: in chat sì (punto di tutti), sì col punto suo, o no.
- Il pannello: la scheda «Dalla chat» (accesa o no, il punto sul quadro o in
  pixel, con le frecce al pixel; i mezzi con l'ordine; le risposte), il
  formato del quadro accanto alle zone protette (1920×1080, 4K, verticale,
  21:9, 4:3 o a mano: cambiarlo tiene i punti dove sono nel quadro e riconta
  i pixel), e in ogni colpo del listino «Dalla chat» con X e Y suoi e la
  parola che lo lancia (o perché non ce l'ha). Il pannello non salva un punto
  della chat in una zona protetta, né la chat accesa senza mezzi.
- Su Twitch, per ora: la persona dei saldi è quella di Twitch. Kick arriva
  con la sua valuta.

**Al pixel, sulla pagina.** Il punto è in percentuale del quadro con due
decimali: 1/100 di % su un quadro largo L px è L/10.000 px, meno di mezzo pixel
per ogni quadro fino a 8192 px (il tetto). Quindi «un pixel in più» resta un
pixel esatto anche dopo l'arrotondamento: si lavora in pixel (`px = round(x ×
L / 100)`), e la percentuale ne deriva.

- Il quadro è quello dello streamer (`cfg.quadro`, di serie 1920×1080, anche
  verticale o 21:9): la pagina ha le sue proporzioni, così il lettore di
  Twitch lo riempie senza bande e il clic cade dove cadrà l'effetto.
- Col dito: si tocca e si trascina (il mirino segue), e il ritocco ←↑↓→ sposta
  di un pixel del quadro (tenuto premuto, di seguito), con le coordinate in
  pixel accanto. Il ritocco sta **subito sotto il quadro**: al telefono il
  mirino si vede mentre lo sposti (lontano, nella colonna dei passi, finiva
  850 px più giù). Con la tastiera: le frecce un pixel (tenute, di seguito),
  Maiusc l'1%.

## L'anteprima

Chiesto così: «riusciamo ad inserire un'anteprima degli attacchi se l'utente
volesse vederli? in più riusciamo anche ad inserire un'anteprima prima di
lanciarli».

- **Guarda** (il ▶ su ogni colpo del listino): il colpo parte al centro della
  diretta, sulla pagina.
- **Prova qui** (al passo 2, e al passo 3 finché la mira è da pagare): parte
  nel punto mirato.

È lo stesso colpo che vedrebbe l'overlay, per costruzione: un lancio passa
dallo stesso disegnatore (`public/lanci.js`) col suo payload; un'immagine o un
video è il file dell'anteprima, grande come l'ombra (che è grande come
nell'overlay), e un video col green screen passa dallo stesso scontorno
(`public/scontorno.js`, che ora usa anche l'overlay). Suona col volume
dell'effetto; i suoni caricati dallo streamer arrivano da
`/u/<login>/colpo/anteprima/<voce>/suono`, perché gli indirizzi dell'overlay
portano la sua chiave e non escono. Sotto compare il posto del nome come
nell'overlay (il nome scritto, quello di Twitch o «Il tuo nome»).

L'anteprima la vede solo chi guarda, e la pagina lo scrive sopra la diretta.
All'overlay non arriva niente e nessuna mira si apre; si guarda anche a
diretta spenta.

## Su Kick: i Kicks, l'accesso, i saldi, lo zaino e la chat

Chiesto così: «rendi il tutto disponibile anche per Kick (lo shop con i
Kicks e tutto il resto)».

**Cosa dà Kick** (docs.kick.com, «Event types»): `kicks.gifted` col mittente,
la quantità e un **messaggio** (`gift.message`), come un cheer col suo testo;
`channel.reward.redemption.updated`, i premi del canale come i punti di
Twitch, coi premi che si creano dall'API; la chat; l'accesso OAuth con
`user:read`. Il bot li riceve già (src/kick).

**Il modello.**
- **Le persone.** Su Twitch la persona dei saldi è il suo id (come oggi); su
  Kick è `k:<id>`. Non c'è modo che due persone di piattaforme diverse
  diventino una: un id di Kick numerico potrebbe essere uguale a uno di Twitch,
  e il prefisso lo rende diverso per costruzione. Le monete restano del nome,
  come il bot le dà già in chat sulle due piattaforme.
- **Una valuta per persona.** I Kicks sono di chi è su Kick, i Bit di chi è su
  Twitch: il saldo «da spendere» di `k:…` è in Kicks, quello di un id Twitch in
  Bit. Le stesse tabelle, separate dalla persona. Non si sommano mai
  (docs/PIATTAFORME.md, «I Kicks»).
- **Una valuta per mira.** Il prezzo in Kicks è suo (`voce.kicks`, e il misto
  monete + Kicks). Quello che una mira raccoglie a pezzi (`versati`) è in **una**
  valuta, scritta sulla mira al primo versamento (`valuta`): un pezzo dell'altra
  valuta non ci entra e va al saldo di chi l'ha mandato. Così un conto non
  mescola mai Bit e Kicks, e il rimborso torna nella valuta giusta con la resa
  scritta sulla mira per quella valuta.
- **Il regalo paga.** Un `kicks.gifted` col codice nel messaggio paga quella
  mira come un cheer (anche a pezzi); chi ha mirato con l'accesso a Kick la paga
  senza codice; quello che avanza diventa Kicks da spendere, se lo streamer li
  accende (`kicksPew`, con le stesse regole e scadenze dei Bit da spendere,
  tutte sue).
- **La pagina**: «Accedi con Kick» accanto a Twitch, solo se il canale è
  collegato a Kick e Kick è configurato sul server. Kick non ha un permesso
  per la sola chat: si chiedono `user:read` (chi sei) e `chat:write`
  (scrivere a nome tuo), niente di più. Il giro è PKCE nella sessione e torna
  dall'indirizzo registrato su Kick (`/auth/kick/callback`), che riconosce il
  giro dello spettatore prima di qualunque cosa dello streamer; dal nome corto
  `pew.<dominio>` passa dal ponte col segno, come Twitch. Con l'accesso a Kick
  la persona è `k:<id>`: i tasti dicono Kicks (e mai Bit), monete e zaino di
  quella persona, e si paga solo nella propria valuta, anche nei modi misti.
  La chat della pagina scrive nella chat di Kick, col token dello spettatore
  (Kick applica i suoi ban). Il lettore: «Guarda su Kick» accanto a «Guarda su
  Twitch», col nome del canale su Kick (solo lettere, cifre, `_` e `-`: uno
  slug storto non entra nella pagina).
- **La chat di Kick**: `!pew CODICE` (monete), `!pew kicks` (il saldo),
  `!pew zaino`, `!pew <colpo>` (dalla chat, coi Kicks e lo zaino di quella
  persona), la presenza.
- **I premi del canale su Kick**: un prezzo suo, in punti del canale di Kick
  (`voce.puntiKick`: i punti di Kick non sono quelli di Twitch, e ognuno ha
  il suo prezzo). I premi si tengono allineati come su Twitch, con la stessa
  passata (`colpi-premi.js`, «I premi su Twitch»): uno per colpo o uno per
  prezzo, i titoli presi col numero, i più economici prima, il nuovo tentativo
  da solo; cambiano solo chi li crea (`premiKick`), i campi sulla voce
  (`premioKick…`) e il titolo, che su Kick arriva a 50 caratteri. Kick non
  dice un tetto di premi: si conta solo quando Kick dice di no. Il riscatto
  passa dalla stessa porta (`_riscatto`): il codice, o l'ultima mira aperta
  della persona di Kick, e il costo che coincide. **Chi chiude il riscatto lo
  riconosce dall'id** (ULID su Kick, UUID su Twitch): un riscatto di Kick si
  accetta o si rifiuta su Kick, mai su Twitch. Kick non documenta che un
  riscatto rifiutato renda i punti: su Kick non lo si promette, né in chat né
  sulla pagina. Niente modo misto coi punti di Kick per ora: il misto coi punti
  è di Twitch.
- **Il pannello**: la colonna Kicks nel listino, la scheda «I Kicks da
  spendere», «Crea il premio su Kick».

**Lo stato.** Fatto tutto quello che c'è sopra. Nel pannello, solo per un
canale collegato a Kick: le colonne «Kicks» e «Punti Kick» nel listino, il
misto monete + Kicks, la scheda «I Kicks da spendere» con le sue regole, e
«Kicks da spendere» e «Regalo di Kicks» fra i modi dello zaino; a un canale
non collegato non si mostrano, e i valori salvati restano. Il salvataggio del
pannello non scrive mai gli id dei premi, né di Twitch né di Kick
(`CAMPI_PREMIO`, un elenco solo): uno dimenticato sarebbe un premio che ogni
salvataggio scorda, orfano sulla piattaforma.

## La presenza

Chiesto così: «riusciamo anche ad inserire un "presenza"? magari in chat da
scrivere "!pew presente" o una roba comunque personalizzata dallo streamer»;
scelto: compare in diretta.

Chi scrive in chat la frase della presenza del canale (di serie `!presente`)
fa comparire l'effetto scelto dallo streamer, nel punto scelto dallo
streamer, con sotto «Marta è presente» (o la scritta dello streamer, con
`{nome}`, `{serie}` e `{monete}`; vuota, quella di serie nella lingua della
chat). È gratis e vale una volta per diretta.

**Ai Pew sta solo l'effetto** (`colpi.presenza`: `attiva`, `comando`, `x`,
`y`, `scala`, `testo`, `alMinuto`). La frase, la porta, la serie e le risposte
sono della presenza del canale (`settings.presente`, `src/features/presente.js`,
più sotto e in docs/MENU.md, «Presenza, monete e giochi: una strada sola»):
esserci è un fatto del canale, l'effetto è un modo di festeggiarlo. Il
servizio dei colpi riceve dalla presenza `serie` e `monete` già decise, solo
per la scritta: che l'effetto parta o no, la presenza è già contata.

- **La frase** è quella della presenza del canale: si confronta intera,
  maiuscole e spazi non contano, «ciao !presente» non vale. Su Twitch, Kick e
  YouTube.
- **Le stesse domande di un colpo**: pagina accesa e non in pausa, diretta in
  onda, un overlay pronto, l'effetto che c'è e si posa in un punto, il punto
  fuori dalle zone protette (anche se le zone cambiano dopo). Se no, niente:
  non si salva nulla e il bot tace.
- **Una per diretta**, per spettatore: la riga del registro ha il riferimento
  `presenza:<diretta>:<piattaforma>:<id>`, e un indice unico tiene una sola
  riga in arrivo o mostrata. La diretta è la chiave delle accoglienze
  (`arrivi.occasioneDiretta`: l'inizio della diretta su Twitch, o su Kick, o
  il giorno), che regge un riavvio.
- **La strada dei colpi**: nasce da consegnare, l'overlay la mostra in fila
  (mai sopra un altro effetto) e dice «visto»; la ronda la rimanda. Non c'è
  niente da rimborsare: se in tre minuti non si vede, il momento è passato
  (`scaduta`) e chi l'ha scritta la può rifare.
- **Un tetto suo** (di serie 6 al minuto): un raid che si presenta non
  riempie la diretta, e non toglie posto a chi paga (le presenze non contano
  nel tetto dei colpi).
Nel pannello, scheda Pew, «La presenza a schermo»: accesa, scritta, effetto
(anche dai lanci e adesivi), grandezza, tetto, il punto toccando il quadro, e
«Prova nell'overlay», che la manda subito col nome dello streamer, senza
registro (la scritta col primo gradino della serie del canale). Un tasto porta
alla scheda Presenza.

## La presenza come porta: «!presente»

Chiesto così: «senza la presenza non parte neanche il guadagno dei punti se lo
streamer non la modifica di conseguenza, e senza presenza i bit non vengono
registrati e quindi non vengono salvati nel salvadanaio»; «anche ai giochi, se
non si fa !presente (rimuoviamolo il pew presente, solo presente) non si
guadagna nulla anche se si vince […] chi non fa la presenza non potrà neanche
interagire con i giochi (si può anche disattivare però)».

**La frase** di serie è `!presente`. Chi aveva la vecchia di serie (`!pew
presente`) passa alla nuova; una frase scritta dallo streamer resta sua.

**Essere presenti** è un fatto, non un effetto sullo schermo: chi scrive la
frase è presente a **questa diretta** (`arrivi.occasioneDiretta`; fuori
diretta, il giorno), sulla sua piattaforma. Si segna **sempre**, anche con
Pewpewify spento, la pagina in pausa, l'overlay chiuso o nessun effetto
scelto: la porta non può dipendere da un overlay che non si apre. Conta fra
le presenze della diretta senza aspettare i due giri (docs/PRESENZE.md). La
serie (sotto) sale in onda; l'effetto (sopra) parte quando ci sono le sue
condizioni. Si segna in
`presenti(channel, chi, occasione)`, una riga per persona e canale, con due
nomi: `piattaforma:id` (i Bit, i giochi) e `piattaforma:@login` (il giro delle
monete, che di chi guarda sa solo il login). La riga regge un riavvio.

**La porta** (`presente.porta`, tutta dello streamer, accesa di serie):
- `monete`: le monete **dei messaggi** e **del tempo guardato** solo a chi è
  presente (le monete degli eventi, un sub, un cheer, restano: sono un grazie
  per un sostegno vero);
- `bit`: i Bit (e i Kicks) di un cheer che non paga un colpo vanno **da
  spendere** solo a chi è presente. Il cheer arriva lo stesso allo streamer;
  quelli che pagano un colpo col codice e i rimborsi non c'entrano;
- `giochi`: `blocca` (di serie: chi non è presente non gioca, quindi non vince
  niente) o `libero`. Bloccato vuol dire tutto quello che è un gioco: i
  comandi dei giochi, le risposte alle manche, l'arena, la conta, la catena.
  Restano liberi quelli che non lo sono: `!giochi`, `!monete`, `!classifica`,
  `!regala`, `!sblocca` e quelli dello staff (`!perdona`, `!doppio`). Lo
  streamer non passa dalla porta.
- `ricorda`: chi trova la porta chiusa lo sa, **una volta per diretta**, con
  la frase da scrivere: al primo gioco rifiutato, al primo cheer che non va da
  spendere, al primo messaggio che avrebbe dato monete. Il testo è dello
  streamer (`testoRicorda`, con `{nome}`, `{frase}`, `{cosa}`); vuoto, quello di serie
  nella lingua della chat; `{cosa}` dice solo quello che la porta chiede
  davvero: «guadagni monete, puoi giocare e i tuoi Bit vanno nel
  salvadanaio», meno i pezzi spenti). Al più un ricordo ogni 20 secondi nel
  canale: a inizio diretta non diventa un muro.
- `conferma`: la conferma «presente» (`testoConferma`, con `{nome}`). Quale
  risposta sente chi si presenta lo dice «La serie della presenza», sotto.

Spenta la porta (`attiva: false`), la presenza non chiude niente: la serie,
la risposta e l'effetto restano.

**Dove sta la regola.** Una funzione sola legge la presenza del canale,
`presenteDi(settings)` (`src/features/presente.js`, pura): `settings.presente`
se c'è, se no la forma di prima dentro `settings.colpi.presenza`, così chi
l'aveva configurata nei Pew non perde niente. Tutti passano da lì: la porta
(`presenza-porta.cfgDi`), il bot, i giochi, il server che la manda al
pannello già letta. Quando le impostazioni si salvano, `presenteDaSalvare`
decide: la scheda Presenza la scrive (il salvato sotto, quello che arriva
sopra); chi salva i Pew prima di averla mai salvata la ferma in
`settings.presente` da quella di prima, perché i Pew ormai mandano solo
l'effetto e quella vecchia andrebbe persa.

**Dove sta.** Un posto solo dice chi è presente (`src/features/presenza-porta.js`),
e chi lo chiede chiede lì: le monete (`games.accredita`, `games.giroMonete`), i
giochi (`games.tryGame`: ogni `case` è in `COMANDI_GIOCO` o in
`COMANDI_LIBERI`, e una prova lo controlla), i Bit (`colpi-servizio`, `dono`).
La diretta di adesso la consegna il bot all'avvio (`usa`); senza, la porta
resta **aperta**: chiusa, non ci si potrebbe nemmeno presentare. I giveaway e
le partite con la chat non sono giochi della porta: sono eventi dello streamer.

La frase conta anche senza effetto (`eFrasePresente`); e resta sua anche per
«!pew <colpo>» e «!pew» da solo: nel giro dei Pew la frase si ferma al ramo
della presenza, e `lancioInChat` riceve la frase e non la lancia mai.

## La serie della presenza

Chiesto così: «quando si fa la presenza colleghiamo quella presenza al
riscatto delle monete (ogni giorno si può aggiungere quante monete, tipo alla
prima presenza 1, poi 5, poi 10 poi 15 fino a che non si salta una presenza,
però personalizzabile, sia quanto la combo massima sia quanti punti sia
tutto)».

- **I gradini** (`presente.premi`, fino a 30): le monete della prima presenza
  di fila, della seconda, e così via. Dopo l'ultimo gradino si resta lì o si
  ricomincia dal primo (`presente.dopo`). Tutti a zero, niente monete
  (`premioSerie`).
- **Solo in onda.** La serie la conta `contaSerie` quando il canale è in onda
  (lo stesso `inOnda` dei colpi). Fuori diretta la chiave della presenza è il
  giorno: farla salire, o pagarne le monete, metterebbe nell'elenco delle
  dirette un giorno senza diretta. Fuori onda la frase vale per la porta, e
  basta.
- **Di fila vuol dire diretta dopo diretta.** La serie (`pew_serie`, per
  spettatore) sale se la sua ultima presenza era alla diretta subito prima di
  questa, se no riparte da 1 (`serieDopo`). «Subito prima» lo dice l'elenco
  delle dirette del canale (`pew_dirette`): ogni diretta ci entra dal giro
  delle ore guardate, ogni cinque minuti in onda, e a ogni presenza, con la
  stessa chiave della presenza (`arrivi.occasioneDiretta`). Così una diretta
  in cui nessuno si è presentato c'è lo stesso, e chi l'ha saltata riparte. Una
  diretta più corta di cinque minuti senza presenze non entra: non conta come
  saltata.
- **Le monete una volta per diretta**: una presenza rifatta perché la prima non
  si è vista compare di nuovo, ma non ridà le monete. Sono un premio scelto
  dallo streamer (`economia.premio`): nascono «da un premio», vanno nel
  registro delle monete (motivo `presenza`), e i bot, gli esclusi e lo
  streamer non le ricevono.
- **La scritta** sull'overlay e **la risposta** in chat possono dire `{serie}`
  e `{monete}` (la risposta anche `{moneta}`, il nome delle monete).
- **Una risposta sola**, alla prima presenza della diretta
  (`rispostaPresenza`): quella della serie quando ha qualcosa da dire in più
  di «presente» (le monete del gradino, o un testo scritto dallo streamer); se
  no la conferma della porta; se la conferma è spenta, quella della serie
  senza monete. Ognuna si spegne da sola; vuota, è quella di serie nella
  lingua della chat. Prima la serie rispondeva solo quando partiva l'effetto,
  e la conferma negli altri casi: adesso la serie c'è sempre, e la regola
  sceglie la voce più ricca.

Nel pannello, scheda Presenza, carta «La presenza dichiarata»: la frase, i
gradini separati da virgole, cosa succede dopo l'ultimo, una riga che rilegge
la serie coi numeri, la porta, il ricordo, la risposta e la conferma.

## Il regalo delle presenze: dopo N dirette, un colpo nello zaino

Chiesto così: «dopo la presenza in tot live si vince un effetto a caso, che
ovviamente rimane nello zaino dello spettatore, e il numero di presenze le
decide lo streamer (può anche disattivarlo)».

**Il modello.** Il regalo è della presenza del canale (`settings.presente.regalo`)
e finisce nello zaino dei Pew, dove sta ogni colpo comprato: si lancia dalla
pagina quando si vuole, come gli altri.

- **Di chi è la scelta**: acceso o spento (di serie **spento**: un regalo non
  lo deve trovare nessuno che non l'ha scelto), ogni quante presenze (`ogni`,
  da 2 a 100, di serie 5), se si contano **tutte** le dirette con la presenza
  o solo quelle **di fila** (la serie), se si ripete (alla 5ª, alla 10ª, alla
  15ª…) o vale una volta sola, fra quali colpi si pesca (vuoto: tutti quelli
  che si comprano per lo zaino), e la frase in chat.
- **Il conto**: `pew_serie` tiene anche il **totale** delle dirette con la
  presenza (una volta per diretta, come la serie: `contaSerie`). Il regalo
  scatta solo alla prima presenza di una diretta, e solo in onda, come le
  monete della serie.
- **A caso, fra quelli che si possono avere**: un colpo che si compra per lo
  zaino (`zainoDi`), con l'effetto che c'è, fra quelli scelti. Nessuno così,
  o Pew spenti: niente regalo e niente messaggio — non si promette quello che
  non si può dare.
- **Una volta sola** per quella diretta e quella persona: la mira del regalo
  ha l'id che viene dalla presenza (`presenza:<diretta>:<persona>`), e la
  seconda non si apre.
- **Di chi ha un account**: lo zaino è di chi entra nella pagina con Twitch o
  Kick (l'id Twitch, `k:<id>` su Kick). Una presenza senza id (o da un'altra
  piattaforma) non ha uno zaino dove mettere il regalo.
- **Scade e si lancia** come ogni colpo dello zaino; alla scadenza non torna
  niente (era gratis).
- **A caso, ma senza dado**: il colpo lo sceglie l'hash della presenza
  (diretta e persona, `scegliRegalo`): presenze diverse pescano colpi diversi,
  e la stessa presenza riprovata pesca lo stesso.
- **Lo zaino pieno** (i massimi dello streamer) vale anche per i regali: niente
  regalo, come per un acquisto. Pew in pausa: niente regalo.
- **Nel registro** il regalo e' una mira per lo zaino col metodo `dono`, senza
  prezzi: nessun rimborso puo' mai partire da li'.
- **Chi c'era gia'**: il totale nuovo parte dalla serie di ognuno, il minimo
  sicuro di quante presenze ha fatto.

Nel pannello, scheda Presenza, carta «La presenza dichiarata», sezione «Il
regalo delle presenze»: acceso, ogni quante, quali contano, quante volte, fra
quali colpi, una riga che rilegge la regola, la frase in chat ({nome}, {n},
{colpo}, {link}).

## La chat

`colpi-chat.js`: le righe che il bot riceve già dalla chat di Twitch del
canale (solo coi colpi accesi), girate alla pagina con un flusso SSE
(`GET /u/<login>/colpo/chat`) e le ultime 40 per chi arriva. È la chat
pubblica del canale, niente di più. Le emote (di Twitch e del canale) viaggiano
come nome → indirizzo https; la pagina scrive il testo con `textContent`, e un
messaggio con dell'HTML resta testo. Tetti: 300 lettori per canale, 3000 in
tutto; un commento ogni 25 s tiene viva la linea dietro i proxy. Le righe
stanno solo in memoria: un riavvio le perde, e la pagina riparte dai nuovi.

## L'accesso con Twitch

Un permesso solo: `user:write:chat` (scrivere in chat a nome tuo). Chi è lo
dice Twitch col token (validate), senza chiedere l'email né altro. Niente
permessi per Bit o punti: **Twitch non lascia spenderli fuori da Twitch**,
né con le API né con la chat incorporata, quindi chiederli spaventerebbe e
basta.

- `GET /u/<login>/colpo/accedi` mette nella sessione `colpoFlow` (state,
  canale, ora) e manda su Twitch. Il ritorno passa da `/auth/callback`,
  l'unico indirizzo registrato, che riconosce il flusso **dallo state**: un
  accesso lasciato a metà non ruba il ritorno al login dello streamer.
- Il token sta **solo nella memoria del server** (`colpi-accesso.js`): il
  cookie della sessione è firmato ma si legge, quindi lì va solo una chiave
  casuale. Rinnovo a 5 minuti dalla scadenza; la chiave dura un giorno; al
  massimo 5000 spettatori. Un riavvio li perde: si rientra con un clic.
- `POST /u/<login>/colpo/chat` scrive col token dello spettatore e l'API
  `Send Chat Message`: ban, AutoMod, chat per follower li applica Twitch, e
  la pagina mostra il suo motivo. Tetto per spettatore. Un 401 chiude
  l'accesso.
- `POST /u/<login>/colpo/esci` toglie chiave e token. Il cookie è
  `SameSite=lax`: un altro sito non può né scrivere né far uscire.
- Con l'accesso la pagina non chiede il nome: il colpo porta il nome Twitch
  (se lo streamer mostra i nomi).

## Il pannello

Scheda «Pew» in «Scena e overlay»: pagina aperta e pausa,
indirizzo da copiare, listino, regole, zone protette disegnate trascinando sul
quadro, gli ultimi colpi e gli avvisi (conto per gli euro mancante, premi che
Twitch non ha creato, col motivo).

Il riquadro «La pagina» dice da dove viene l'aspetto (la pagina link) con un
tasto che apre direttamente la sua scheda «Aspetto», e ha titolo e
sottotitolo (`colpi.titolo`, `colpi.dida`, 80 e 200 caratteri). Vuoti, la
pagina usa quelli di serie nella lingua di chi la apre; il sottotitolo di
serie promette «col tuo nome» solo se i nomi sono accesi. Il premio a punti
canale dice anche che con l'accesso a Twitch va bene qualunque testo.

## Collaudo

- `test/unita/colpi.test.mjs`: modello, servizio sul registro vero, porta.
- `scripts/verifica-colpi.mjs` (`--selftest`, `--rompi=N`): nel browser,
  dalla pagina all'overlay. I difetti: strato che prende sempre i clic, pagina
  che non guarda le zone, ombra senza grandezza, overlay che non centra, che
  non dice «visto», che mostra due volte un rinvio, pagina che lascia pagare a
  diretta ferma, chat che scrive l'HTML di un messaggio, modulo per scrivere
  a chi non ha l'accesso. Ognuno, da solo, fa rosso. Prova anche il tema
  (l'accento è quello della pagina link), l'accesso, la mira legata allo
  spettatore e il suo cheer senza codice.
- `test/unita/colpi-chat-accesso.test.mjs`: la riga (colore, emote https),
  i tetti della chat, la chiave dell'accesso (rinnovo, scadenza, niente token
  in `chi`), il messaggio verso l'API di Twitch e i suoi rifiuti; il ponte
  (una volta sola, scadenza, canale e segno giusti).
- `test/unita/colpi.test.mjs` prova anche `urlPaginaColpo`, il canonico e il
  `parent` del lettore col nome corto; `test/contratto/colpi-pew.test.mjs`
  fissa come il server li usa: la traduzione di `/<canale>` e di niente altro,
  la radice, la sonda e il nome nel Caddyfile, l'accesso che parte dal sito col
  segno e torna col biglietto, il segno preso dalla sessione e mai dalla
  richiesta, l'indirizzo scritto in un posto solo. Il giro dell'accesso fra due
  nomi veri (con un certificato per ciascuno) non si prova qui: si prova in
  produzione, appena il nome risponde.
- Le categorie e le monete: `colpi.test.mjs` (le categorie di serie e quelle
  dello streamer, la categoria di un colpo, il comando in chat; le monete
  tutte o niente, solo a colpo consegnabile, una volta sola, rese tali e quali
  se il colpo non compare; la porta che le chiede con l'accesso e solo per la
  propria mira), e `verifica-colpi.mjs` nel browser (i filtri, il comando
  scritto senza accesso, «Paga» che toglie le monete e fa partire il colpo),
  con un difetto suo (la categoria che non filtra).
- Su Kick: `test/unita/colpi-kick-pagina.test.mjs` (l'accesso che ricorda la
  piattaforma e rinnova sulla sua, la chat verso l'API di Kick coi suoi
  rifiuti, i soli permessi dello spettatore, il lettore con lo slug pulito, i
  Kicks solo su un canale collegato e solo se un colpo ci si paga, si paga solo
  nella propria valuta anche nei misti); `test/contratto/colpi-kick-accesso.test.mjs`
  (la rotta, il ritorno che riconosce lo spettatore prima dello streamer, la
  chat e il rinnovo sulla piattaforma giusta); `verifica-colpi.mjs` nel browser
  (i due accessi, i due lettori coi loro nomi, il prezzo in Kicks solo dove
  c'è, il saldo in Kicks e mai in Bit per chi è entrato con Kick; con
  `--foto=<cartella>` le pagine fotografate), con due difetti suoi (il tasto
  di Kick che manca, il saldo detto in Bit).
- L'anteprima e la presenza: `colpi.test.mjs` (il modello della presenza, il
  servizio sul registro vero: una per diretta, il tetto suo, le stesse domande
  di un colpo, la ronda che la lascia; la porta che dà all'anteprima quello che
  avrebbe l'overlay, senza la sua chiave), `presenze.test.mjs` (la presenza
  dichiarata conta al giro dopo, sulla diretta di quel giro),
  `test/contratto/colpi-presenza.test.mjs` (il bot e il server), e
  `verifica-colpi.mjs` nel browser, con due difetti suoi (anteprima che ignora
  il punto, anteprima che non dice di essere un'anteprima).

- Dalla chat e al pixel: `test/unita/colpi-chat-pew.test.mjs` (un messaggio
  un significato, il punto, l'ordine dei mezzi, il mezzo chiesto, niente a
  metà, l'attesa della persona fra pagina e chat, la parola e il quadro alla
  pagina, e il pixel che resta pixel per ogni lato fino a 8192, provato tutto),
  e `verifica-colpi.mjs` nel browser (trascinare, il ritocco tenuto e a un
  pixel, le frecce, il pixel che arriva all'overlay, il quadro verticale,
  «!pew pomodoro» nel punto della chat), con cinque difetti suoi.

## Limiti noti

- L'ombra presume l'overlay a 1920×1080 (la misura di OBS e dello Studio).
- «Mostrato» lo dice l'overlay: se in OBS la sorgente è attiva ma coperta da
  un'altra, o il programma non trasmette, l'overlay non lo può sapere.
- Fuori da OBS (altri programmi di regia) «pronto» vuol dire scheda visibile.
- I Bit e i punti restano su Twitch (vincolo di Twitch): l'accesso toglie il
  codice, non il passaggio dalla chat o dal premio.
- Un riavvio fa rientrare gli spettatori (il token non si salva, apposta).
