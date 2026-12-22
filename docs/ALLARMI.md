<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Gli allarmi: quando qualcosa va storto, qualcuno lo sa

Il sistema sapeva già quasi tutto quello che andava storto: lo scriveva nel log o nel
pannello admin. Il guaio era che non lo diceva a nessuno. Questa pagina descrive le strade
con cui una notizia raggiunge una persona.

## Il recapito (`src/features/recapito.js`)

Un modulo solo per tutti gli avvisi a una persona:

- **il pannello** lo dice sempre, nella campanella (docs/NOTIFICHE.md);
- **lo streamer** ha due strade sue: il Telegram privato (il suo bot che gli scrive in
  privato, se non l'ha spento) e la mail confermata dei rapporti. Un avviso parte su tutte e
  due quelle che ci sono, nella lingua del canale, e dice quali ha usato;
- **l'amministratore** è uno streamer come gli altri: le sue strade sono quelle del primo
  login di `ADMIN_LOGINS`;
- **mai due volte**: chi chiama dà una `chiave` (l'id dell'evento di Stripe, la data del
  giorno, il login di chi chiede) e lo stesso avviso con la stessa chiave non riparte per un
  giorno.

Chi lo usa: i pagamenti (docs/PIANI.md), il permesso Twitch scaduto, l'antispam che non
riesce a cancellare, Spotify scollegato durante una richiesta, le cose da approvare
(walk-on, consegne del negozio, richieste dei moderatori), gli avvisi persi su Telegram e
Discord, le richieste di accesso.

## Gli allarmi del server (`src/allarmi.js`)

Un guasto si dice **una volta quando comincia e una volta quando finisce**. Gli allarmi
aperti stanno negli stati vivi, così un riavvio non li riapre; se il guasto è proprio il
disco, basta la memoria del processo. Oggi suonano:

| allarme | quando si apre | quando rientra |
|---|---|---|
| `backup` | il backup automatico fallisce | il primo backup riuscito |
| `backup-prova` | il backup si salva ma non si riapre | il primo che si riapre |
| `backup-fuori` | la copia fuori dal server non parte | la prima copia riuscita |
| `database` | la vigilanza vede il database non scrivibile | torna scrivibile |
| `aggiorna-<istante>` | l'aggiornamento automatico è tornato indietro o fermo | (uno per giro) |
| `aggiorna-attesa` | l'aggiornamento aspetta una diretta da più di 48 ore (contate dal **primo** rinvio, `rimandatoDa`) | il primo aggiornamento fatto |
| `vigila-rinuncia` | il bot non risponde e `server/vigila.sh` l'ha già riavviato 3 volte nell'ultima ora | il bot riparte e risponde |

L'esito dell'aggiornamento si legge ogni dieci minuti da `data/aggiorna.json`
(`giudicaAggiornamento`, pura). Un riavvio fatto da `server/vigila.sh` non è un
allarme ma un avviso, uno per riavviato (`giudicaVigila`, pura, da `data/.vigila.json`).

### Il bot «malato» (`server/vigila.sh`)

`restart: unless-stopped` rimette su il bot solo se il processo muore. Il vigile, un
timer di systemd che gira ogni minuto (`bash server/vigila.sh --installa`, da root),
lo riavvia quando il controllo di salute di Docker fallisce **6 volte di fila** (tre
minuti). Non lo fa mentre l'aggiornamento riavvia lui (`data/.riavvio` fresco), né più
di **3 volte in un'ora**: poi apre `vigila-rinuncia` e lo lascia com'è, da guardare.
`VIGILA_SOGLIA` e `VIGILA_MAX_ORA` cambiano i due numeri.

### Il canale sempre in onda

Un aggiornamento rinviato per una diretta segna il primo rinvio in
`data/.aggiorna-rimandato`. Dopo `ATTESA_TETTO_ORE` (48) si riavvia nell'ora UTC con
meno dirette, che il bot misura ogni dieci minuti (`src/ore-dirette.js`, in
`data/.ore-dirette`), anche con qualcuno in onda; l'esito lo dice e l'allarme rientra
con quel motivo.

## Il backup fuori (`src/backup-fuori.js`)

Un backup sullo stesso disco del database muore con lui. Ogni backup **già cifrato** va
anche in uno spazio esterno compatibile S3 (lo Object Storage di Hetzner, R2, B2, S3), con
una PUT firmata AWS Signature V4 scritta qui, senza librerie. La firma è provata sugli
esempi pubblicati da AWS (`test/unita/allarmi.test.mjs`). Il file in chiaro non esce mai.

    BACKUP_FUORI_URL      https://<regione>.your-objectstorage.com/<bucket>
    BACKUP_FUORI_CHIAVE   la chiave d'accesso
    BACKUP_FUORI_SEGRETO  il suo segreto
    BACKUP_FUORI_REGIONE  facoltativa (default us-east-1)

Quante copie tenere lo decide lo spazio esterno, con una regola di scadenza sul bucket. Da
qui si scrive soltanto: una chiave rubata al server non basta a cancellare le copie (dai
alla chiave il solo permesso di scrivere). Senza le variabili il pannello admin lo dice:
«le copie stanno solo su questo server».

## La diretta cominciata a bot spento

Al primo sguardo dopo un avvio il bot non rifà gli eventi di una diretta già in corso
(alert, overlay, storia), ma l'**avviso** sì, se non era stato mandato: il ricordo delle
dirette annunciate sta su disco (`dirette.gia`, per id). Senza l'id della diretta non si
può sapere se era già annunciata, e allora si tace: meglio un avviso in meno che uno doppio.

## Gli errori delle porte

Gli errori di Kick, YouTube e Discord all'ingresso non viaggiano più nell'indirizzo
(`/?accesso=<testo>`): un testo libero lì lo può scrivere chiunque in un link, e la pagina
lo mostrerebbe come se fosse nostro. Si tengono in sessione e `/api/me` li consegna una
volta (`avvisoPorta`).
