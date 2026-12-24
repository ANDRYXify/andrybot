<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# La bolla di sicurezza

Facoltativa, una per utente (proprietario del canale). Sta nella
campanella fra le cose «con calma», finché lo streamer non la crea o dice che
non gli interessa; si crea, si apre e si gestisce da «Il tuo account» su
telefono, tablet o computer.

## Il modello

- La busta doppia (`src/segreti.js`, `docs/SEGRETI.md`) protegge da chi copia
  il database. La sua chiave sta nel `.env`: chi entra nel server, persona o
  programma (anche un'IA), apre la busta.
- La bolla aggiunge un terzo strato **dentro** la busta: AES-256-GCM con una
  chiave di 256 bit dell'utente (`src/bolla.js`). Il dato porta con sé utente
  e posto (AAD): copiato su un'altra riga o sotto un altro utente non si apre.
- La chiave della bolla sul disco c'è solo incartata dalle **serrature**:
  - `passkey`: il segreto dell'estensione PRF di WebAuthn (sale per bolla),
    passato da HKDF;
  - `parola`: la parola della bolla, passata da scrypt (N=2^15);
  - `riserva`: un codice di 100 bit mostrato una volta sola.
  - `dispositivo`: la chiave di un browser o dell'app, per aprirla da sola
    (qui sotto, «Si apre da sola»).
  Nessuno di questi segreti si conserva. Senza uno di loro la bolla non si
  apre: nemmeno noi.
- Aperta, la chiave sta solo in memoria fino al riavvio del processo o finché
  l'utente non la chiude. Il limite onesto: chi controlla il server mentre la
  bolla è aperta può leggerne la memoria. La bolla protegge i dati a riposo
  (disco, backup, `.env` + database copiati).

## Cosa entra (`IN_BOLLA` in `src/db.js`)

| livello | dati |
|---|---|
| base | le chiavi delle destinazioni della diretta (`diretta_dest.chiave`) |
| extra, a scelta | le chiavi dei pagamenti (`conti_donazioni`, `conti_satispay`) |

Mai dentro: i token delle piattaforme e tutto ciò che serve al bot e a Lia
per lavorare in chat e imparare, i fattori d'ingresso (servono prima che la
bolla si possa aprire).

## Il comportamento

- Lettura: decide il valore, non il registro. Un valore sigillato a bolla
  chiusa si legge vuoto e il conto conta come «non pronto».
- Scrittura a bolla chiusa: un valore che non cambia resta con la sua busta
  intatta; uno nuovo si rifiuta (`BollaChiusa`, HTTP 423) invece di finire
  fuori dalla bolla di nascosto.
- Dirlo: si richiude a ogni aggiornamento del server, quindi un avviso a ogni
  chiusura vorrebbe dire a quasi ogni ingresso. Si dice **dove serve**: nello Studio,
  prima di partire, con i nomi delle destinazioni che restano fuori; in
  Donazioni, al posto del «collega»; nella campanella, che si accende solo se la
  bolla ferma le donazioni (`laBolla` in `src/features/notifiche.js`). Una diretta
  che riprende da sola non aspetta la bolla: parte con le altre destinazioni.
- Creare, cambiare l'extra e togliere la bolla rifanno i sigilli di tutte le
  righe dell'utente in una transazione; servono a bolla aperta.
- Le prove: `test/contratto/bolla.test.mjs`.

## Si apre da sola

Una live non deve partire senza Twitch perché nessuno ha aperto la bolla.
Quindi all'inizio della live la apre un dispositivo che lo streamer ha
scelto, senza chiedere niente.

- **La chiave del dispositivo** (`src/web/public/js/bolla-qui.js`) è una chiave
  HMAC che il browser crea **non esportabile** e tiene in IndexedDB: nemmeno la
  pagina la può leggere, la può solo usare. Al server va `HMAC(chiave, login +
  sale della bolla)`, che apre la serratura `dispositivo` con quell'id e niente
  altro. Il server tiene la serratura, il nome («Chrome su Windows») e la data.
- **Si sceglie**: la casella è già spuntata quando si crea o si apre la bolla,
  e si toglie da «Quando comincia una live». Al massimo dieci dispositivi: l'undicesimo
  prende il posto del più vecchio. «Togli» lo spegne subito.
- **Quando apre.** Con «Vai live», dall'app o dal browser, prima di leggere le
  chiavi delle destinazioni. Se la diretta parte da OBS o da un'altra parte, la
  apre la prima pagina di SocialBot aperta su un dispositivo scelto, appena
  sa che il canale è in onda.
- **Chi l'ha chiusa apposta comanda.** Chiusa a mano durante una live, nessun
  dispositivo la riapre da solo fino alla live dopo. «Vai live» invece è un gesto
  della persona, e la apre.
- **Richiudila quando la live finisce** (`settings.bollaFine`): spenta di
  serie, la chiude il bot quando il canale va offline.
- Un dispositivo tolto che riprova non conta fra i tentativi sbagliati: ci
  proverebbe a ogni live, e chiuderebbe fuori la persona.
- **Il limite onesto.** Chi ha in mano quel dispositivo, sbloccato e con
  l'accesso a SocialBot aperto, apre anche la bolla: è il prezzo di non dover
  fare niente. Per questo si sceglie dispositivo per dispositivo.
