<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# I segreti: cosa c'è dentro, e cosa vede chi ruba il database

## Il criterio

Un database o un backup rubato deve essere **inutile**. Non «difficile da usare»:
inutile. E se una chiave dovesse trapelare, deve valere per **una cosa sola** —
non per tutto quello che c'è dentro.

## Cosa c'era, e cosa mancava

Cifrati a riposo: i token OAuth di Twitch e Kick. Basta.

**In chiaro** stavano, e sono i più preziosi:

| dove | cosa | cosa ci fa chi lo ruba |
|---|---|---|
| `telegram.token` | il token del bot Telegram dello streamer | controlla il suo bot: legge il gruppo, scrive a suo nome |
| `telegram.webhook_secret` | il segreto nel percorso del webhook | gli manda eventi finti |
| `spotify_tokens.*` | access, refresh e **client_secret** dell'app | usa il suo Spotify, e la sua app |
| `tiktok_tokens.*` | access e refresh (un anno di vita) | pubblica e legge a suo nome |
| `seventv_tokens.token` | il JWT dell'account 7TV | gestisce le sue emote |
| `moderatori.invite_token` | l'invito non ancora accettato | entra come moderatore |
| `settings.apiKey` | la chiave API in ingresso del canale | comanda i moduli del canale |
| `settings.youtube.apiKey` | la chiave API di YouTube | consuma la sua quota |

E tre difetti di struttura, sotto:

1. **Una chiave sola, per sempre.** Tutto derivava da `SESSION_SECRET` con un
   solo passaggio. Un segreto trapelato apriva ogni riga di ogni tabella, di
   ieri e di domani. Non c'era modo di ruotare senza buttare via tutto.
2. **La chiave API stava in chiaro.** Il confronto era già a tempo costante — su
   quello non c'era niente da correggere — ma la chiave si conservava per intero
   nelle impostazioni del canale, e il database rubato la consegnava funzionante.
3. **I backup erano copie del database.** Il backup rubato vale il database
   rubato.

## Come è fatta adesso

### Una busta per ogni segreto, con la sua chiave

Ogni valore ha una **chiave sua**, casuale, di 32 byte, usata per quel valore e
per nient'altro. Quella chiave non si conserva in chiaro: viene chiusa dentro una
seconda busta, cifrata con la chiave maestra. Nel database finisce solo:

```
enc:2:<kid>:<chiave-avvolta>:<iv>:<tag>:<testo-cifrato>
```

Due giri di cifratura, e sono l'uno dentro l'altro: per leggere il testo serve la
chiave del valore, e per avere quella serve la maestra. La maestra **non tocca
mai** il testo del segreto.

Perché una chiave per valore e non una per tutti: perché rompere una busta non
apre le altre. Con una chiave sola, il lavoro di forzarne una vale per tutte.

### La busta sa dove abita

Ogni busta è legata al suo posto (tabella, colonna, riga) come **dato
autenticato**. Una busta spostata da una riga all'altra non si apre: il conto non
torna. Senza questo, chi può scrivere nel database si copia il token
dell'amministratore nella propria riga e diventa lui — senza rompere nessuna
cifratura.

### Un segreto nuovo entra nell'elenco, non solo nella tabella

`CAMPI_SEGRETI` (con `RIGA_SEGRETI` e `CHIAVE_SEGRETI` accanto) non serve a
cifrare — quello lo fa chi scrive, con `cifra()`. Serve alla **migrazione**: e'
l'elenco di cosa andare a riprendere quando una chiave cambia, o quando in una
riga e' rimasto del chiaro di prima. Una colonna cifrata in scrittura ma assente
da li' e' un segreto che nessuno ripassera' mai piu': funziona oggi e resta
indietro al primo giro d'anello. Ultimo arrivato: `discord_ruoli.token`, il
token del bot Discord che muove i ruoli sul server dello streamer — chi lo ruba
puo' dare e togliere ruoli a casa sua.

### Chiavi che cambiano

Le chiavi maestre sono un **anello**. Ognuna ha un numero (`kid`), e si ricava dal
segreto del server più quel numero. La più recente cifra; le precedenti servono
solo ad aprire quello che avevano chiuso. Ruotare vuol dire aggiungere un anello:
niente si perde, e il nuovo materiale non è più leggibile con la chiave vecchia.
Una passata riavvolge le buste vecchie sulla chiave nuova quando le incontra.

### Due strati, con la radice

Con `SEGRETI_RADICE` nel `.env` la busta diventa doppia (formato v3):

- ogni valore ha una **coppia** di chiavi casuali, 512 bit: il testo passa da
  AES-256-GCM e poi da ChaCha20-Poly1305, ognuno con la sua metà;
- la coppia si chiude con una maestra da **512 bit**, ricavata dalla radice con
  HKDF-SHA-512, di nuovo in due strati;
- vale per tutto: i campi segreti del database, i backup (`SBK3`), i file
  dell'archivio degli effetti (`SBA2`, due sigilli per blocco).

Perché così e non «512 bit sopra 512 bit» alla lettera. Un computer quantistico
dimezza la forza di una chiave simmetrica (Grover): 256 bit restano 128, fuori
portata, quindi la chiave più lunga non serve. Non esiste un cifrario verificato
con chiavi da 512 bit, e inventarne uno è il modo più sicuro di indebolirsi. Due
strati dello *stesso* algoritmo non raddoppiano niente (meet-in-the-middle).
Due algoritmi di **famiglie diverse**, con chiavi indipendenti, servono a una cosa
precisa: se un giorno uno dei due si rompe, l'altro tiene. Non è «1024 bit», e
non va scritto da nessuna parte.

La radice è sua, non il segreto delle sessioni: cambiare quello non rende più
illeggibili i dati. Si crea una volta:

```
openssl rand -hex 64        # → SEGRETI_RADICE=<128 cifre> nel .env, poi riavvio
```

- Va **custodita fuori dal server**, come il resto del `.env`: persa la radice, il
  v3 non si apre più, backup compresi.
- Più corta di 64 byte non si usa: si resta al v2, e il pannello admin lo dice
  («Dati a riposo»). Senza radice si resta al v2, come prima.
- All'avvio la migrazione porta nel v3 quello che trova nel v2. Una busta che
  non si apre resta com'è: riscriverla vuota vorrebbe dire perdere il token.
  I backup e i file dell'archivio già scritti restano nel formato di prima e si
  leggono; i nuovi nascono doppi.

La parte quantistica che conta davvero è un'altra: lo scambio di chiavi HTTPS,
che con RSA e le curve ellittiche un computer quantistico rompe (Shor), e il
traffico registrato oggi si leggerebbe domani. Lo fa Caddy: dalla 2.10 negozia
da solo l'ibrido X25519 + ML-KEM-768. Non lo fissiamo nel `Caddyfile` perché
un'immagine `caddy:2` rimasta vecchia sul server rifiuterebbe la configurazione
e spegnerebbe il sito. Si controlla dal browser: lucchetto → Sicurezza deve dire
`X25519MLKEM768`.

### La chiave API non si conserva

Di una chiave API si conserva **l'impronta** (SHA-256 con un sale per canale),
non la chiave. Chi ruba il database trova impronte: non ci si entra. Il confronto
resta a tempo costante, come già era.

Conseguenza voluta: la chiave si vede **una volta sola**, quando nasce. Se si
perde, se ne fa un'altra — non si può ripescare, e questo è il punto.

### I backup sono cifrati

Il backup è la stessa busta applicata al file intero, con la sua chiave. Un
backup senza il segreto del server è rumore.

### Il database non si serve mai

Il criterio vale anche prima del furto: il database non deve poter uscire da
una porta aperta. La cartella che il sito serve a chiunque è
`src/web/public`, e la cartella dei dati di default si calcola da dove si
parte (`./data`). Uno script lanciato da dentro la cartella pubblica ha fatto
nascere lì `data/andrybot.db`, che il server avrebbe dato a chi chiedeva
`/data/andrybot.db`. Due chiusure, provate in
`test/unita/dati-fuori-dal-pubblico.test.mjs`:

- `config.js` rifiuta di partire con i dati dentro la cartella pubblica, prima
  di creare qualunque cosa (`dentroIlPubblico`);
- il server risponde 404 a qualunque file di database (`.db`, `.sqlite`, con
  `-wal`, `-shm`, `-journal`), ovunque sia finito.

## Il cancello

`node scripts/verifica-segreti.mjs` legge lo schema del database e pretende che
ogni colonna che sa di segreto (`token`, `secret`, `access`, `refresh`, `key`…)
o passi dalla busta, o sia dichiarata non-segreta **con un motivo scritto**. Una
colonna nuova che conserva un segreto in chiaro non può entrare in silenzio.
