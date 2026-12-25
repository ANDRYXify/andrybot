<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# La campanella

> «modificherei anche il "cosa c'è di nuovo": ora come ora è troppo blando e molto
> invadente, le cose importanti le farei arrivare come notifiche, inserirei anche il
> pannello notifiche in cui inserire, appunto, notifiche importanti e non ma ordinate
> in modo smart»

## Quello che è fermo

Una funzione accesa che non può lavorare è peggio di una spenta: chi l'ha accesa ci conta.
Quando succede si vede da ogni scheda, in una striscia rossa sopra il titolo, col tasto
che rimedia. La campanella la mette per prima. L'elenco è uno solo e lo calcola il server
(`src/features/fermi.js`, `fermiDi` in `server.js`), così i due posti non si contraddicono:

- `permessi`, `chat`: Twitch non ha dato i permessi, o li ha tolti;
- `difesa-twitch`, `difesa-kick`: una difesa della chat è accesa e il bot non può togliere
  i messaggi. Conta anche quella contro chi vende visualizzazioni, accesa di serie;
- `kick-voce`: l'ultima risposta su Kick non è partita;
- `youtube-chat`: la chat è accesa e manca il permesso di leggerla.

Le donazioni ferme per la bolla chiusa stanno nella stessa striscia. Solo le due difese si
possono lasciare così («Su Kick va bene così», in `settings.avvisi`): quando il permesso
arriva la risposta si cancella, e se si perde di nuovo lo si ridice. Un moderatore non vede
niente, perché non può rimediare.

Chi non apre il pannello lo sa lo stesso. Se il bot riconosce uno spam e non può toglierlo,
lo scrive allo streamer una volta al giorno (`src/features/inerme.js`), e non risponde a
quel messaggio.

**Una cosa nuova che può fermarsi** va aggiunta lì: un fatto in `fermiDi`, una riga in
`fermi.js`, le parole in `FERMI_DICE`. Un avviso scritto dentro una scheda non basta.
Lo prova `scripts/verifica-fermi.mjs`.

## Com'era

Tre cose diverse finivano in tre posti:

- **quello che è successo** (il bot fuori dalla chat, Spotify scollegato, un pagamento
  andato male) partiva su Telegram e per mail. Chi non aveva né l'uno né l'altra non
  lo sapeva, e il pannello non ne teneva traccia;
- **quello che aspetta una risposta** (un moderatore che chiede di entrare, un acquisto da
  consegnare, un walk-on, il permesso che chiede il bot) stava nella sua scheda, e
  bisognava passarci;
- **quello che è cambiato** apriva una finestra in mezzo allo schermo a ogni ingresso.

## Il modello

Una campanella nella barra in alto, un pannello che si apre quando la tocchi, e
al massimo un foglietto in basso. L'ordine non è l'ora: è **quanto ti riguarda**.

1. **Aspettano te.** Non sono messaggi, sono domande aperte: `attese()` in
   `src/features/notifiche.js` guarda se ci sono *adesso*. Non se ne salva una copia,
   quindi non può restare una notifica di una cosa già fatta. Al permesso del bot
   si risponde da lì.
2. **Da sapere.** Quello che è successo e non hai ancora letto. Il rapporto dell'ultima
   diretta e gli attacchi nuovi si leggono dal canale, come le attese: si spengono
   quando apri la loro scheda (prima erano due avvisi volanti, uno sopra l'altro).
3. **Da provare.** Le novità importanti: la prima per intero, le altre a un tocco.
4. Chiuso, a un tocco: le piccole cose cambiate, quello che è da sistemare con
   calma (`stato.avvisi`, e le attese segnate `calma`, che non accendono niente), le già lette, le novità di poco fa, le scelte.

5. **SocialBot Studio, in beta.** Le sue novità interessano a chi lo prova. Chi è iscritto
   alla beta e ha preso l'app (`appStudio.laUsa`) le trova in mezzo alle altre; per tutti
   gli altri sono un diario chiuso in fondo, con il modo di provarlo, che non accende il
   numero né il foglietto. In «Cosa vuoi sapere» ognuno decide per sé, e la sua scelta
   vale più di tutto (`comeStudio`).

Nell'app, fra le cose da sapere c'è anche la versione nuova pronta, col suo tasto.

Il numero sulla campanella conta le domande aperte e le cose non lette dei generi
che hai messo su «Avvisami». Leggere azzera le seconde, non le prime: quelle si
spengono rispondendo.

## La prima volta

Le novità stavano in un riquadro che si apriva da solo. Per dire dove sono finite, una volta
per account (`settings.campanellaVista`) il pannello delle novità esce in basso, e dopo sei
secondi, o al tocco, vola nella campanella: lei suona, e un fumetto dice «Le novità ora stanno
qui». Toccarlo le apre. Aspetta il suo turno se sei in diretta o c'è un altro riquadro aperto,
e con «riduci movimento» non vola. Aprire la campanella vale come averlo visto.
Prova: `scripts/verifica-campanella.mjs`.

## Una versione grande

Una versione che segna un prima e un dopo ha una finestra sua, una volta per account:
la «1.0» in mezzo allo schermo, con uno dei mondi dietro. Lo sceglie chi guarda, e «Entra»
passa dallo schermo del bot e lascia il pannello con quel mondo addosso. Chiudere con la X
o con Esc rimette tutto com'era.

- Si apre dopo che le notifiche sono arrivate, e mai in diretta, sopra un altro riquadro o
  sopra il giro guidato (`presentaVersione` in `app.js`, che chiede a `occupatoPerInvito`).
- `VERSIONE` in `src/features/uscita.js` dice nome e ora d'uscita: chi si iscrive dopo
  non la vede, perché per lui non è cambiato niente. Aperta una volta, resta scritto in
  `settings.versioneVista`, su tutti i dispositivi.
- Si spegne in «Cosa vuoi sapere» e si rivede da «Rivedi la 1.0», in fondo alla campanella.
- Al primo accesso, prima della finestra, passa il filmato di com'è nato (`js/film.js`), a tutto
  schermo e saltabile. Ci sono due tagli in `img/versione/`: `storia-larga.mp4` (16:9) e
  `storia-alta.mp4` (9:16). `inquadra` prende quello che riempie meglio lo schermo e non taglia
  mai la parte centrale, qualunque sia la proporzione. Se il filmato tarda più di nove secondi
  la finestra si apre senza.
- «Guarda com'è nato» resta nella finestra fino a `VERSIONE.raccontoFino`, poi sparisce da solo.
- Con «riduci movimento» il mondo sta fermo, non c'è il tuffo e il filmato non parte da solo:
  resta il tasto. Lo stesso col risparmio dati acceso.

### Prima solo tu, poi tutti

Con `VERSIONE.esce` a 0 la versione è sul server ma la vede solo chi gestisce il sito
(`ADMIN_LOGINS`): la finestra, col suo «Per ora la vedi solo tu», «Rivedi la 1.0», la riga
di `NOVITA.md` marcata `[anteprima]` e l'app da `VERSIONE.app` in su, che si aggiorna da
sola solo sul computer suo. Gli altri restano dov'erano, e la home non ha il film.

L'aggiornamento che la rende pubblica scrive in `esce` la data: da quel momento è di tutti,
senza tasti da premere. L'ordine conta: prima questo sul server, poi il pacchetto nuovo
dell'app, o il sito di prima lo offrirebbe a chiunque. La pagina dei rilasci su GitHub resta
comunque leggibile da chi la va a cercare: qui si decide cosa offre il sito.

La prossima volta basta cambiare `VERSIONE` e i disegni in `img/versione/`.
Prova: `scripts/verifica-uno.mjs`.

## Da dove arrivano

`avvisaStreamer` (`src/features/recapito.js`) è l'unica porta degli avvisi a una persona:
scrive anche nella campanella, sempre, prima di provare Telegram e mail. Chi avvisa dice
tre cose in più:

- `gruppo`, la **cosa** di cui parla (di base, l'inizio della `chiave`). È lui che decide se
  è una riga nuova o la stessa: Spotify scollegato tre volte è una riga con «×3», e risale.
  La stessa `chiave` ridetta non conta due;
- `genere`: `canale`, `conto` (pagamenti e account), `server` (l'amministratore) o `attese`.
  Le attese non si scrivono: le trova `attese()`;
- `vai`, la scheda dove si rimedia, o un indirizzo nostro.

Quando la cosa si aggiusta da sola, `risolvi(canale, gruppo)` la toglie: il bot che
rientra in chat, Spotify ricollegato, il pagamento riuscito.

Le novità restano in `NOVITA.md`, con la loro memoria di cosa hai visto
(docs/NOVITA.md): il pannello le chiede a `/api/novita/da-vedere`.

## Di chi è

Lo streamer sceglie, genere per genere, fra «Avvisami», «Solo qui, in silenzio» e «No»
(`settings.notifiche`, `normScelte`), e se vuole il foglietto. Pagamenti e account non si
spengono: chi non ha Telegram né mail non avrebbe altro modo di saperlo. Un moderatore
vede tutto tranne i conti e chi chiede di entrare nella squadra, e non cancella niente.

## Il foglietto

Una riga sola, in basso, che non copre e se ne va da sola dopo nove secondi (si ferma
se ci passi sopra o ci arrivi con la tastiera). Dice la cosa più importante e quante
altre ce ne sono. Ogni cosa la dice una volta (`sb-notifiche-dette`, nel browser). Non
esce se sei in diretta, se c'è già un altro riquadro aperto (`occupatoPerInvito`) o se
l'hai spento.

## Col dito

Con il pannello aperto si muove solo la lista. Finita la lista, o partendo dal titolo, dal
piede o da fuori, il dito non trascina la pagina che sta sotto. Vale per ogni riquadro del
pannello (ricerca, menù, domande, giro guidato, regia dal telefono) e per la rotella del
mouse: `fermaSotto` in `app.js` si aggancia da sola a tutto quello che sta in `STRATI`,
anche ai riquadri che nasceranno domani. Il solo `overflow: hidden` sulla pagina non
basterebbe: su iPhone smette di valere con la barra del browser rimpicciolita o con la
tastiera aperta. Prova: `scripts/verifica-sotto-fermo.mjs`, con dita vere.

## Quanto resta

Sessanta righe per canale, novanta giorni. All'amministratore si salva solo il titolo: il
testo può portare il messaggio di chi ha scritto dal sito.

Prove: `test/unita/notifiche.test.mjs`, `test/unita/fermi.test.mjs`, `test/contratto/notifiche.test.mjs`.
