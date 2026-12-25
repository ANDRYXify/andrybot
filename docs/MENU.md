<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Il menu e le sottosezioni

## Il difetto, misurato

Per arrivare a una cosa c'erano fino a cinque livelli: il gruppo del menu, la
voce, la barra della famiglia (pagine sorelle che dal menu non si vedevano),
la barra dei fratelli del gruppo (il menu ripetuto dentro la pagina) e la
barra delle parti della pagina, con la stessa veste della precedente,
impilata sotto. «Giochi» e «Comandi» avevano due barre uguali una sopra
l'altra.

La stessa cosa aveva più nomi: menu «Giochi», titolo «Giochi», barra
«Giochi & classifiche», manuale «Chat e pubblico → Giochi». Lo scudo era «Lo
scudo», «Scudo anti-bot» e «Scudo»; il registro «Registro» e «Registro dello
scudo». Quattro tabelle di nomi (T_SCHEDA, NOMI_SCHEDA, T_PARTE, FAM_ETI), e
FAM_ETI con famiglie che non esistevano più.

Le famiglie mettevano insieme cose diverse: Sondaggi, Giveaway e Penitenze
«dentro» Giochi, Clip e Musica «dentro» Regia, Comandi vocali «dentro»
Comandi. Il gruppo «Il tuo bot» aveva una voce sola, «Il bot».

Cambiare parte di una pagina faceva rientrare di nuovo tutte le carte, una
dopo l'altra: il rimbalzo.

## Le regole

1. **Un nome per ogni posto, uguale ovunque.** T_SCHEDA è il nome della
   pagina; T_FAMIGLIA è il nome della voce che apre una famiglia; T_GRUPPO il
   nome del gruppo. Il menu, la testata, le barre, la barra in basso del
   telefono e i percorsi scritti nel pannello (`percorso(id)`) li leggono da
   lì. Niente articoli né possessivi nei nomi; in italiano «e», non «&».
2. **Al massimo una barra per pagina, mai una che ripete il menu a schermo.**
   O le parti della pagina (linguette), o le parti della sua famiglia
   (pillole). Le sorelle del gruppo compaiono solo quando il menu non è a
   schermo: sul telefono, in una striscia in cima, e a tutto schermo.
3. **Una famiglia sono le parti di una cosa sola.** Restano due famiglie: «Il
   bot» (Personalità, Conoscenza, Memoria, Comandi vocali) e «Discord» (Ruoli,
   Avvisi, Server, Chi entra, Filtro). Le cose diverse sono voci del menu.
4. **Un gruppo con una voce sola è una voce**, col nome della voce.
5. **Un cambio, un movimento.** Cambiare parte o sorella scambia il contenuto
   con una dissolvenza sola: le carte non rientrano e il titolo non si
   riscrive parola per parola. Chi chiede meno movimento non ha neanche la
   dissolvenza.

Gli id delle schede non cambiano: i link, le righe delle novità con
`[vai: x]` e i manuali restano buoni. L'unica scheda nuova è `partite`, che
prima era una carta dentro Giveaway.

## Il menu

Questo elenco è quello di `GRUPPI` nel pannello, e un contratto lo tiene uguale
(`menu-nomi.test.mjs`): era rimasto indietro di quattro voci senza che niente
lo dicesse.

- Stato
- In diretta: Regia, Studio Web, Clip, Musica, Subathon, Walk-on, CONSOLify
- Scena e overlay: Overlay Studio, Effetti e suoni, Emote (7TV)
- Il bot
- Chat: Comandi, Moderazione, Sondaggi e predizioni, Giveaway
- Monete e giochi: Presenza, Monete, Giochi, Partite, Negozio, Pew, Penitenze
- Scudo e attacchi: Scudo anti-bot, Attacchi, Follower, Registro
- Vetrina: Pagina link, Donazioni, Settimana, Media kit
- Grafica: Grafiche social, QR su misura, Emote e badge, Pannelli
- Community: Social, Telegram, Discord
- Numeri: Statistiche, Dirette
- Account: Accesso e dati, Personalizzazione, Abbonamento

### Tre momenti

Chiesto così: «ordiniamo le schede, con questa nuova visualizzazione rischiamo di
incasinare tutto se no». Con undici icone in fila non si legge più un elenco di
titoli: si va a memoria di posto. L'ordine quindi segue la serata, e una linea
divide i tre momenti (`momento` in `GRUPPI`):

1. **mentre sei in diretta** (`live`): come va, i comandi della serata, quello che
   si vede a schermo;
2. **in chat** (`chat`): chi parla, cosa fa la chat, cosa ci guadagna, chi la
   protegge;
3. **fuori dalla diretta** (`fuori`): quello che resta quando spegni.

Una scheda sta dove la si cerca, non dove è comodo il codice:

* **Negozio** e **Pew** stanno con le Monete, perché sono i posti dove si spendono;
* **Sondaggi e predizioni** e **Giveaway** stanno in Chat, perché è la chat che
  risponde;
* tutto quello che si disegna e si scarica sta in **Grafica**, prima diviso fra
  Vetrina e Strumenti; il **Media kit** sta in Vetrina, perché si manda in giro;
* **Social** sta con Telegram e Discord: sono i posti dove esci con un avviso.

La barra non inventa nomi: un nome corto è un pezzo di quello intero («Giochi»
per «Monete e giochi»), mai un'altra parola. «Attrezzi» e «Gruppi» erano due nomi
in più per la stessa cosa. Gli id dei gruppi e delle schede non cambiano: chi si è
sistemato il menù lo ritrova com'era, con le schede spostate al loro posto nuovo.
I permessi dei moderatori restano sulla scheda (`SCHEDA_PERMESSO`), non sul gruppo:
spostarla nel menù non apre e non chiude niente a nessuno.

## Come si misura

`test/contratto/menu-nomi.test.mjs` legge le tabelle vere del pannello e
controlla le regole su quello che ne esce: nomi uguali, nessuna ripetizione,
nessun articolo, gruppi da una voce, famiglie, una barra sola, ogni id di
prima ancora raggiungibile, un movimento solo, e nessun nome vecchio nel
pannello e nei manuali. `scripts/verifica-sorelle.mjs` apre il pannello e
guarda le barre davvero.

## La barra di icone: il sito fa l'app

Chiesto così: «direi che potremmo renderlo più simile alla app desktop sul sito
piuttosto che il contrario», e «lo studio web: è orribilmente gestito, rendiamolo
come quello desktop».

**Il modello.** Un guscio solo, `js/app-guscio.js`, per l'app e per il sito. Sul
computer (da 64rem) il pannello ha a sinistra lo Studio e un'icona per gruppo, in
alto le pagine del gruppo, in fondo la lente, la campanella e «Tu»: account,
canali, aiuto, lingua, tema, uscita. Sono gli stessi pezzi di prima spostati, non
copie: spegnendo il guscio tornano al loro posto.

Quello che cambia fra i due:

- sul sito le scorciatoie restano del browser (⌘2 cambia scheda del browser, non
  sezione) e «indietro» è quello del browser;
- fuori dallo Studio il sito tiene il suo disegno; l'app parte dalla veste sobria;
- la barra di stato in basso c'è solo nello Studio.

**Lo Studio è la regia intera**, con gli stessi pannelli dell'app, anche per chi
preferisce l'elenco. La finestra staccata resta la sola regia.

**Chi preferisce l'elenco lo riprende** in Personalizzazione («Il menù sul
computer»): `forma: 'elenco'` fra le scelte della persona. Da lì in poi valgono le
regole di questo documento per il menù di lato.

**Sul telefono** resta la barra in basso. Il titolo della pagina sta nella barra in
alto e le pagine del gruppo si scorrono in una striscia sotto: è il menù che lì non
è a schermo, quindi vale la regola 2. Girato in orizzontale
(da 721 px di larghezza, alto al massimo 560) ha la barra di icone anche lui, e così i
tablet: conta lo spazio, non il dito. Come si misura la barra dipende da con cosa la
si usa (`docs/CONTROLLER.md`, «Dita, mouse o controller»). Lo Studio lì resta
quello del telefono, dentro una pagina normale. In demo `?menu=elenco` apre l'elenco.

Lo prova `scripts/verifica-sito-app.mjs`.

## Presenza, monete e giochi: una strada sola

Chiesto così: «ordiniamo un po' la parte di giochi, punti etc, è scomodissimo
ora, sinceramente non so più dove trovare la gestione dei punti (monete
inteso), ci arrivo cercandolo dalla lente», e «colleghiamo il tutto, perché la
presenza di pew ora è la presenza in generale (!presente), quindi non può
essere sotto a pew».

**Il difetto, misurato.** Le monete stavano in Giochi, sotto-scheda «Monete e
classifica»: una cosa di tutto il canale (le spendono il negozio, i Pew, i
giochi) dentro una delle cose che le usano. La presenza aveva tre nomi in tre
posti: «Presenze e saluti» (Giochi, chi c'è da dieci minuti), le monete «mentre
guardano» (Giochi), e «!presente» con la sua porta (Pew), che decide se monete,
Bit e giochi valgono — una regola del canale messa dentro un modo di spenderle.

**Il modello.** Le cose stanno nell'ordine in cui succedono a chi guarda:

1. **Presenza** (scheda nuova, `presenza`): ci sei. «!presente» con la porta e
   la serie, e «Presenze e saluti». Una regola del canale: vale anche con i
   Pew spenti e senza il piano dei giochi.
2. **Monete** (scheda nuova, `monete`): ne guadagni e ne perdi. Il nome delle
   monete (che stava nella prima carta di Giochi), l'economia, il registro,
   la classifica e i VIP: le carte che erano in «Monete e classifica».
3. **Giochi**, **Partite**, **Negozio**, **Pew**: le spendi. Ognuno dice da
   dove vengono le monete con un tasto che porta lì.

Il gruppo del menu (oggi «Monete e giochi») è quello di questa strada, nello
stesso ordine. Gli id di prima restano tutti raggiungibili: `giochi` apre i
giochi, e un vecchio indirizzo alla sotto-scheda delle monete porta alla
scheda Monete.

**Il pezzo della presenza che resta ai Pew** è solo l'effetto a schermo
(quale effetto, dove, quanto grande, quanti al minuto): è un colpo, e sta coi
colpi. Frase, porta, serie, ricordo e conferma sono della scheda Presenza
(`settings.presente`). Una configurazione salvata prima li ha dentro
`colpi.presenza`: si leggono da lì finché lo streamer non salva la scheda
nuova, e da quel momento vale la scheda nuova.

**Due scelte, e perché.** L'id è `monete`, non `monete-canale`: i cancelli
(verifica-sezioni, le tabelle lette dai contratti) riconoscono una scheda come
`[a-z0-9]+`, e una scheda col trattino sarebbe nata invisibile proprio a chi
controlla che non nasca registrata a metà. Il vecchio `monete` era solo il
nome di una parte di Giochi, che non c'è più. Il nome nel menu è «Monete», non
quello che il canale dà alle sue: un posto ha un nome solo (menu, titolo,
giro, manuale, ricerca, «Novità»), e un nome scelto dallo streamer non si può
tenere uguale in tutti, né garantire che non ripeta un'altra voce. Il nome
del canale compare dentro la scheda, dove si sceglie.

**La presenza del canale, nel codice.** `src/features/presente.js`, puro, ha
l'accessore `presenteDi(settings)` (la scheda nuova o la forma di prima) e
tutto quello che prima stava nei Pew: la frase, la porta, la serie, la
risposta. La porta, il bot, i giochi e il server leggono solo da lì. Due cose
che il modello non diceva, e che il codice ha dovuto decidere:
- **la serie sale solo in onda**: prima la contava l'effetto, che parte solo
  in onda; staccata dall'effetto, fuori onda la chiave sarebbe il giorno e la
  serie (con le sue monete) salirebbe a canale spento;
- **una risposta sola**: prima la serie rispondeva quando partiva l'effetto e
  la conferma negli altri casi; adesso la serie c'è sempre, e risponde lei
  quando ha qualcosa in più da dire (monete, o un testo dello streamer), se no
  la conferma (docs/COLPI.md, «La serie della presenza»).

**Gli strumenti in alto a destra** (canale, lingua, «?», tema, suono) ci
stavano già, ma al primo cambio di sezione saltavano accanto al logo: la
pillola dello Studio entra nella barra (nascosta) quando si cambia scheda, e
la regola che le cedeva il margine valeva anche da nascosta. Ora il margine lo
cede solo una pillola che si vede (`.studio-pillola:not([hidden]) +
.top-strumenti`), e un contratto lo tiene fermo.

## Il menu su misura: sopra la fabbrica, il livello di chi lo usa

Chiesto così: «dici che servirebbe una gestione migliore dei
menu/sottomenu/navigazione in generale? sì? la configuri e la lanci?».

**Il difetto, misurato** (pannello di prova, 1280×800 e 390×844).

- 42 voci in 12 gruppi, due da 7. I nomi reggono (uno per posto, nessun
  doppione, i cancelli li tengono): **i gruppi non sono il difetto.**
- Da Stato, 40 voci su 42 costano due clic (apri il gruppo, scegli), e aprire
  un gruppo chiude quello di prima. Sul telefono 30 su 42 ne costano tre
  (Altro, gruppo, voce).
- La barra in basso del telefono ha quattro voci decise da noi, uguali per
  tutti.
- Non c'è niente di «mio»: chi usa sei pagine le cerca ogni volta fra 42, e chi
  non ha Discord, Kick o una subathon se li vede davanti lo stesso.
- Con un gruppo da 7 aperto il menu è più alto di uno schermo da 768 (930 px
  contro 708): Stato scorre via.
- L'elenco «Il menu» di questo documento era rimasto a quattro voci fa.

**Il modello.** Due livelli, e il secondo non tocca il primo.

6. **La fabbrica è una sola** (`GRUPPI`). I nomi e i gruppi sono quelli che
   dicono i manuali, la lente, le novità e i percorsi scritti nel pannello: non
   si rinominano, e una voce non cambia gruppo. Così «In diretta → Musica» è
   vero per tutti, qualunque cosa uno abbia fatto al suo menu.
7. **Sopra c'è il menu di chi usa il pannello**: una funzione pura,
   `menuSuMisura(fabbrica, scelte)`, che dalla fabbrica e dalle scelte della
   persona dà il menu da disegnare. Le scelte:
   - **«Le mie»**: fino a 12 voci, nell'ordine che vuole lui, in cima al menu e
     sempre aperte. Il nome del gruppo lo sceglie lui (di serie «Le mie»). Una
     voce fra le mie resta anche nel suo gruppo: è una scorciatoia, non uno
     spostamento.
   - **Nascoste**: le voci che non usa escono dal menu e stanno in fondo, in
     una riga chiusa «Nascoste». Non spariscono mai: la lente, i link e le
     novità le aprono lo stesso, e la voce in cui ci si trova si vede finché
     ci si sta. Stato non si nasconde: è dove arrivano gli avvisi.
   - **Ordine** dei gruppi, e delle voci dentro ogni gruppo.
   - **Barra in basso del telefono**: fino a quattro voci a scelta. «Altro» c'è
     sempre, perché è la porta di tutto il resto.
   - **Gruppi**: uno aperto alla volta (di serie), come li lascio, o tutti
     aperti.
   - **Righe**: comode o fitte (fitte: il menu intero con un gruppo da 7
     aperto sta in 768). Vale col mouse: sul telefono le righe restano alte
     quanto un dito.
   - **Lato del menu sul computer**: a sinistra (di serie) o a destra. La
     lente e la plancia, che stanno fisse in basso a destra, passano a
     sinistra: con il menu a destra le coprirebbe. Sul telefono il menu si
     apre sempre da destra, dov'è il pollice: lì il lato non si sceglie.
   - **Pagina d'apertura**: Stato, l'ultima usata, o una voce a scelta. Un
     indirizzo con la sua pagina vince sempre.
   - **Rimetti il menù di serie**: toglie tutte le scelte.
8. **Gli invarianti stanno nella funzione, non nei controlli attorno.** Ogni
   voce di fabbrica esce una volta sola, nel suo gruppo o fra le nascoste. Una
   voce nata dopo (un aggiornamento) compare al suo posto di fabbrica anche in
   un menu già riordinato; un gruppo nato dopo va in coda. Un id che non esiste
   più si scarta. Un gruppo senza voci visibili non si disegna. Una scelta
   guasta vale «di serie». Quello che la persona non può aprire (piano, conto
   solo Discord, admin) si toglie dopo, con le stesse regole di prima.
9. **Le scelte sono della persona, non del canale**: chi modera il canale di un
   altro si porta dietro il suo menu. Stanno sul server (`settings.menu` del
   conto di chi è entrato) e arrivano con `/api/me`, così il telefono e il
   computer hanno lo stesso menu; chi non ha un conto suo le tiene nel
   browser. Il server le ripulisce con le stesse regole del pannello
   (`src/features/menu-persona.js`), e un contratto tiene le due ripuliture
   uguali.
10. **Dove si fa.** Una stella accanto al titolo di ogni pagina («Mettila fra
    le mie»): il gesto più frequente costa un clic, dove sei. Tutto il resto
    nella carta «Menù su misura» (Account → Personalizzazione, `docs/ASPETTO.md`), a cui porta anche
    il tasto «Sistema il menù» in fondo al menu. Ogni gesto vale subito, e il
    menu accanto è l'anteprima. Il tasto porta la carta in vista e la segue
    finché la pagina non ha finito di caricarsi: le carte sopra crescono
    mentre arrivano i loro dati, e una carta lasciata appena sotto lo schermo
    non si disegna.
    **Il tasto non è una voce.** Chiesto così: «"sistema il menù" mettiamolo
    separato, così è brutto e sembra incoerente con il resto». Era scritto come
    una voce del menu, in coda all'elenco, più chiara e con un altro carattere:
    sembrava una pagina venuta male. Ma non è una pagina, è lo strumento che
    cambia l'elenco, quindi sta fuori dall'elenco: un piede in fondo alla barra
    del menu, con una riga piena sopra e un tasto fatto come gli altri tasti
    del pannello. Sul computer il piede resta in fondo alla barra anche col
    menu più lungo dello schermo (l'elenco scorre sotto e si ferma alla riga);
    sul telefono viene dopo l'elenco, prima del tuo nome e dei canali.
    Nel piede, accanto, c'è il tasto con la tavolozza che porta alla carta
    «Aspetto su misura» (`docs/ASPETTO.md`): stessa famiglia, strumenti che
    cambiano il pannello e non pagine.
11. **Le sorelle seguono il menu**: sul telefono la barra delle voci del
    gruppo ha l'ordine scelto e non mostra le nascoste (tranne quella in cui
    ci si trova).

**Quello che non si può fare, e perché.** Rinominare i gruppi di fabbrica o
spostare una voce da un gruppo all'altro: i nomi dei posti sono quelli con cui
il pannello, i manuali e l'assistenza li chiamano (regola 1). Chi vuole le sue
cose insieme, col suo nome e nel suo ordine, ha «Le mie».

**Le ultime usate** c'erano già: la lente (Ctrl+K, o `/`) apre con le pagine
più usate in cima.

**Come si misura.** `test/contratto/menu-misura.test.mjs` prova la funzione
sulle tabelle vere (gli invarianti del punto 8, uno per uno, e le due
ripuliture a confronto). `scripts/verifica-menu-misura.mjs` apre il pannello e
fa i gesti: stella, nascondi, ordine, barra del telefono, righe fitte in 768,
ritorno al menu di serie; con `--selftest` rompe la funzione e pretende il
rosso.

## La barra in basso di serie

Chi non ha scelto la sua barra in «Sistema il menù» trova cinque voci: Stato,
Comandi, Regia, Overlay (lo Studio) e Altro. Sono le pagine del primo minuto di
uno streamer, e ognuna porta dritta alla sua pagina, non a un gruppo. Prima la
barra di serie era Stato / Il bot / Chat / In diretta / Altro: tre gruppi, e per
arrivare all'Overlay Studio servivano tre tocchi (Altro, Scena e overlay,
Overlay Studio).

- Una barra scelta a mano non si tocca: vale quella (`menuMio().barra`).
- Una voce che il canale non può usare non compare: Regia è solo di Twitch, e
  per un moderatore una pagina bloccata resta fuori (`schedaNonUsabile`).
- Se restano meno di tre voci, o il canale è solo Discord (o solo mail), la
  barra torna quella a gruppi: una barra di due voci dirette e «Altro» direbbe
  meno di quella a gruppi.
- La voce accesa ha `aria-current="page"`, oltre al colore.

Le preferenze del menù stanno sul server, e non c'è un segno affidabile che
distingua un canale nuovo da uno che la barra non l'ha mai cambiata: la barra di
serie nuova vale per tutti quelli che non ne hanno scelta una. La prova sta in
`scripts/verifica-primo-minuto.mjs`.


## L'indice della scheda

Da 1180 px in su, una scheda con almeno tre carte ha a sinistra l'elenco delle
sue parti: i titoli delle carte, presi dalla pagina e mai scritti due volte.
Accesa è quella che si sta leggendo. Manca nello Studio e nell'Overlay Studio,
che hanno già i loro pannelli, e si toglie dal tasto destro sulla barra. Lo prova
`scripts/verifica-app-sezioni.mjs`.
