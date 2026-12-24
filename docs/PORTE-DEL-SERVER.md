<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Le porte del server: cosa è aperto, e perché

Una scansione ha trovato tre porte aperte sul server: **22**, **80** e **443**.
Dopo se n'è aggiunta una, voluta: la **3478**, il ponte dello Studio. Questo
documento dice quali devono restare così, quale merita un intervento, e come
farlo senza chiudersi fuori.

## Le quattro porte

| porta | cosa è | va chiusa? |
|---|---|---|
| **443** | HTTPS: il sito | **No.** Chiuderla vuol dire spegnere socialbot.live |
| **80** | HTTP: il rimbalzo su HTTPS e la sfida di Let's Encrypt | **No.** Senza, il certificato scade in tre mesi e il sito diventa irraggiungibile lo stesso |
| **3478** | Il ponte fra i dispositivi dello Studio, UDP e TCP. **Passa solo chi è entrato nel sito** | Si può: chi collega il telefono da fuori casa e ha una rete difficile resta senza. Il resto non se ne accorge |
| **22** | SSH: l'accesso al server | Non si chiude, si **stringe**. È l'unica su cui abbia senso lavorare |

La scansione dava un livello alle tre che c'erano già, medio alla 22 e basso a
443 e 80, ed è corretto: SSH aperto a tutto internet raccoglie tentativi di
accesso in continuazione, giorno e notte, da macchine che provano nomi e
password a caso.

## La notizia vera: nessuna porta per sbaglio

Il bot ascolta sulla 8090, il cervello ha la sua, i dati stanno su disco. Niente
di tutto questo si vede da fuori: sta dentro la rete di Docker, dove da internet
non si bussa. Dal `docker-compose.yml` escono **solo Caddy**, con 80, 443 e
443/udp per HTTP/3, e **il ponte** dello Studio, con la 3478.

Un servizio interno finito su internet per sbaglio è il difetto che fa male
davvero, e non dà nessun segnale: basta una riga `ports:` aggiunta per provare
una cosa al volo, e da quel momento è aperto. Nessun errore, nessun avviso.

Per questo il patto adesso si controlla da solo:
`scripts/verifica-esposizione.mjs` legge il compose e pretende che le porte
aperte siano solo quelle dichiarate, col servizio che le apre, che l'elenco non
marcisca (una porta dichiarata che non c'è più è rossa come una di troppo), e
che nessun servizio usi `network_mode: host`, che toglierebbe di mezzo la
mappatura e metterebbe tutto sulla scheda di rete del server. Il suo collaudo rimette i guasti uno per volta.

### La 3478, l'unica che non passa da Caddy

Il ponte parla un protocollo suo e Caddy non può fargli da portiere. Quindi ha
regole più strette di tutti gli altri:

- **passa solo chi è autenticato**: se nessuno ha lo Studio aperto il ponte non
  ascolta, e se c'è qualcuno agli altri indirizzi non risponde. Come fa sta in
  `docs/DIRETTA.md`; lo provano `verifica-studio-ponte.mjs`, che bussa da
  estraneo, e `test/unita/ponte.test.mjs`;
- **non sa niente**: niente `.env`, niente variabili, niente dati. Vede una
  cartella con la parola e la lista che il bot gli lascia, e solo in lettura;
- **sta da solo**: una rete tutta sua. Da dentro il ponte il bot, il cervello e
  i dati non si raggiungono;
- **non può scrivere né alzare i permessi**: disco in sola lettura, nessuna
  capacità, un utente qualunque, memoria e processi contati;
- **non porta fuori**: gli indirizzi che dà esistono solo dentro di lui
  (`docs/DIRETTA.md`, «Quando le reti non si parlano»).

Per chiuderla: `docker compose stop ponte`. Resta chiusa anche dopo gli
aggiornamenti, e lo Studio dice da solo che il ponte non risponde.

## Se rimandi

Rimandare va bene: il livello «medio» della scansione descrive una porta
aperta, non una falla trovata. Quello che tiene fuori i tentativi automatici,
finché la chiave non c'è, è la password del server. Se è lunga e casuale
tiene. Se è corta, o la usi anche altrove, quello è il buco vero.

Il minimo che costa due minuti e non può chiuderti fuori è `fail2ban`
(punto 3). Non cambia il modo in cui entri.

Da controllare senza modificare niente:

```
sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication|usepam)'
```

Se `PermitRootLogin` è `yes`, i tentativi si concentrano lì. Non toccarlo
prima di avere la chiave che funziona: se entri come root, cambiarlo ti chiude
fuori.

**Non leggere `sshd_config` col grep.** Il file comincia quasi sempre con
`Include /etc/ssh/sshd_config.d/*.conf`, e quando due righe dicono cose diverse
vince la prima letta, cioè quella dell'incluso — dove su Ubuntu cloud-init
scrive volentieri `PasswordAuthentication yes`. Il file può dire `no` mentre il
servizio accetta password. `sshd -T` stampa la configurazione risolta, quella
che il demone applica davvero.

## Stringere la 22, in ordine di valore reale

### 1. Solo chiave, niente password

È la mossa che vale di più e costa niente: senza password da indovinare, i
tentativi automatici finiscono contro un muro il primo giorno.

#### 1a. La chiave nasce sul computer da cui entri

Questo è il punto su cui si sbaglia. La chiave privata deve stare **sul tuo
computer**, non sul server. Il computer tiene un segreto, il server tiene la
metà pubblica che gli permette di riconoscerlo. Una coppia creata sul server
non serve a entrare sul server: serve al server per entrare altrove.

Quindi, **sul tuo computer**:

```
ssh-keygen -t ed25519 -C "portatile"
```

Accetta il percorso che propone. Poi chiede una passphrase: è la password che
cifra il **file** della chiave, e non ha niente a che vedere con la password
del server. Mettila. Se qualcuno ti porta via il portatile, senza quella il
file è carta straccia.

Escono due file in `~/.ssh`:

| file | cos'è | dove va |
|---|---|---|
| `id_ed25519` | la privata (nessuna estensione) | resta sul computer, non si copia da nessuna parte |
| `id_ed25519.pub` | la pubblica | va sul server, in `~/.ssh/authorized_keys` |

#### 1b. La pubblica sale sul server

```
ssh-copy-id utente@server
```

Chiede la password del server: è l'ultima volta. Se `ssh-copy-id` non c'è sulla
tua macchina, la stessa cosa a mano:

```
cat ~/.ssh/id_ed25519.pub | ssh utente@server \
  'mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys'
```

Su macOS, per non ridigitare la passphrase a ogni accesso:

```
ssh-add --apple-use-keychain ~/.ssh/id_ed25519
```

#### 1c. La prova, prima di toccare la configurazione

Verifica di poter entrare **con la sola chiave**. Se non puoi, il passo dopo ti
chiude fuori:

```
ssh -o PasswordAuthentication=no -o PreferredAuthentications=publickey utente@server
```

Se questo comando ti fa entrare, procedi. Se ti rifiuta, fermati qui e sistema
la chiave. In `/etc/ssh/sshd_config`:

```
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
```

`KbdInteractiveAuthentication` va messa insieme all'altra. Con PAM attivo è una
seconda strada che chiede comunque una password, e resta aperta anche con
`PasswordAuthentication no`. È la riga che si dimentica.

Se esiste `/etc/ssh/sshd_config.d/`, guarda anche lì: le righe incluse vengono
lette per prime e vincono su quelle del file principale.

Poi, **senza chiudere la sessione che hai aperta**:

```
sudo sshd -t          # controlla la sintassi: se sbaglia, NON riavviare
sudo systemctl reload ssh
sudo sshd -T | grep -E '^(passwordauthentication|kbdinteractiveauthentication|permitrootlogin)'
```

L'ultima riga è quella che conferma: stampa la configurazione risolta, non
quella scritta.

E adesso la parte che conta: **apri un secondo terminale e prova a entrare**.
Solo quando il secondo accesso funziona, chiudi il primo. Se qualcosa è andato
storto, quella sessione ancora aperta è la tua via di rientro.

### 2. Il firewall di Hetzner, se il tuo indirizzo è fermo

Il Cloud Firewall di Hetzner è gratuito e sta **fuori dalla macchina**: filtra
prima che il pacchetto arrivi, quindi vale anche se sul server sbagli qualcosa.
Regola: 80 e 443 da tutti, 3478 (UDP e TCP) da tutti (chi passa lo decide
il ponte), 22 solo dal tuo indirizzo.
Se la regola c'è già da prima del ponte, la 3478 va aggiunta a mano: il server
da solo non può, e il ponte sembrerebbe acceso senza che nessuno ci arrivi.

Il rischio è chiaro e va detto: **se il tuo indirizzo di casa cambia, resti
fuori**. La via di scampo c'è ed è la console web di Hetzner, che passa dalla
tastiera virtuale e non da SSH — da lì rimetti a posto la regola. Se la tua
linea non ha un indirizzo fisso, questa mossa è più fastidio che guadagno:
fermati alla prima e alla terza.

### 3. fail2ban

Legge il registro degli accessi e banna per un po' chi sbaglia troppe volte di
fila. Con la chiave sola i tentativi non passano comunque, ma smette di
riempirti i log:

```
sudo apt install fail2ban
sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd
```

### 4. Cambiare la porta: no

Spostare SSH dalla 22 alla 2222 toglie righe dai log, e basta. Chi cerca
davvero scansiona tutte le porte in pochi secondi. Non è sicurezza, è
disordine in più da ricordarsi.

## Cosa NON fare

- **Non chiudere la 80** «tanto c'è HTTPS»: Let's Encrypt la usa per rinnovare
  il certificato, e il rinnovo fallito non avvisa nessuno finché il sito non si
  ferma.
- **Non generare la chiave sul server.** La privata deve stare sulla macchina
  da cui parti, altrimenti al momento di entrare non hai niente da mostrare.
- **Non copiare mai `id_ed25519`** (quella senza estensione) su un'altra
  macchina, né per mail né altrove. Si copia solo il `.pub`.
- **Non toccare `sshd_config` senza una seconda sessione aperta.** È il modo
  classico di restare chiusi fuori da casa propria.
- **Non aggiungere `ports:` a un servizio per fare una prova.** Se serve
  guardare dentro, si usa `docker compose exec` o un tunnel SSH, che non apre
  niente a nessuno.

## Una porta pubblica non consegna un segreto

C'era una scorciatoia, `/o/:login/:slug`, pubblica con tanto di motivo scritto
nell'elenco del cancello: «rimanda al link con la chiave». Bastava il nome di
uno streamer — che è pubblico per definizione — per farsi dare il link del suo
overlay **con la chiave dentro**: cioè la porta per far comparire cose sul suo
schermo in diretta, leggere il flusso dei suoi alert, far partire i suoi effetti.
Il pannello lo chiamava «link bello per OBS», e la pagina lo nascondeva come una
password mentre il server lo regalava a chiunque.

Il motivo nell'elenco **descriveva il buco**, e l'elenco lo benediceva: un
guardiano che si fida della dichiarazione non guarda cosa fa la porta. Quindi
la regola è cambiata, per costruzione: una rotta senza guardiano **non può
nemmeno nominare** una funzione che produce o compone una chiave
(`overlayKey`, `overlayUrl`, `mediaUrl`, `nuovaChiave`, `consolle.chiave`).
`scripts/verifica-porte.mjs` lo controlla, e l'autoprova inietta proprio una
porta che regala una chiave per vedere il cancello diventare rosso.

Il link che si incolla nelle sorgenti del programma di regia porta la chiave
in sé — è l'unico modo in cui un link è un segreto — e la chiave **si rinnova**
dal pannello: il link vecchio muore all'istante, quello nuovo si rimette nelle
sorgenti. Prima non c'era modo di cambiarla: la sola difesa era non sbagliare
mai, e un link nelle sorgenti di regia finisce in un video prima o poi.

## Chi bussa senza sessione

Davanti a ogni rotta ci sono due controlli, uno dopo l'altro. Il primo è il
cancello della sessione (`src/web/vetrina.js`): a chi non è entrato risponde
404, tranne che per quello che è dichiarato aperto. Il secondo è il guardiano
della rotta, che decide se chi è arrivato fin lì la può usare.

Il guardiano dice anche **chi** bussa. `requireLogin` e i suoi fratelli
pretendono la sessione: parlano solo a chi è entrato, e per loro il cancello
non conta. Tutti gli altri parlano anche a chi non è entrato. Una chiave o una
firma vuol dire OBS, una tastiera, un gioco, una piattaforma che manda i suoi
eventi; una rotta che legge la sessione senza pretenderla è scritta apposta
per servire anche chi non ce l'ha. Per loro il cancello deve essere aperto,
se no la porta c'è, è guardata bene, ed è morta proprio per chi deve usarla.

Ogni collaudo guardava la sua rotta, e nessuno il cancello davanti. È successo
quattro volte, e ogni volta si è scoperto dopo:

- **Kick** si collegava e poi non mandava niente: il suo webhook riceveva 404;
- **la tastiera di CONSOLify**: il guardiano con la chiave del canale c'era,
  la documentazione diceva «non chiede una sessione», e ogni tasto premuto da
  una tastiera fisica riceveva 404. Anche le icone dei tasti;
- **i giochi che dicono da soli quando muori** mandavano il loro stato a una
  porta chiusa, e il contatore non saliva;
- **l'immagine della settimana**, che Meta scarica per la storia di Instagram,
  avrebbe ricevuto 404.

Adesso `scripts/verifica-porte.mjs` guarda le due cose insieme. Ricostruisce il
cancello da vetrina.js e dalle pagine che il server gli dichiara, e per ogni
porta che non pretende la sessione chiede se passa. Le eccezioni si scrivono
col motivo (`SOLO_DENTRO`): i file dell'editor della carta e l'uscita, che a
chi non è entrato non servono. L'elenco dei guardiani che pretendono la
sessione è quello corto, così un guardiano nuovo nasce dalla parte di chi
bussa da fuori. Le rotte di Kick e di YouTube stanno in un file loro, e si
leggono come le altre: un file che registra rotte senza che il controllo lo
legga è rosso. L'autoprova aggiunge una porta a chiave che il cancello tiene
chiusa, e il controllo diventa rosso.

Aprire una porta a chi non è entrato ha due conseguenze, sistemate insieme:

- **non deve dire quali canali esistono.** Dalla porta della tastiera, un
  canale che non c'è e una chiave sbagliata adesso rispondono uguale, come già
  a quella dei giochi;
- **il tetto che conta è quello di chi conosce il ritmo.** Il gioco manda un
  messaggio ogni mezzo secondo, e il suo tetto è 400 al minuto per canale.
  L'argine davanti, che senza sessione conta per indirizzo, ne lasciava 180 in
  scrittura, e dallo stesso indirizzo bussa anche la tastiera. I giochi adesso
  stanno nella classe del tempo reale, come il tracking, dove il tetto generale
  sta sopra il loro.

## I tetti: quante, non solo quali

Le porte dicono *chi* può bussare. Ma una connessione che resta aperta e un
file che resta sul disco sono risorse, e le risorse finiscono per tutti.

- **Collegamenti SSE** (overlay e tracking): al massimo 32 per canale e 4000 in
  tutto. Oltre il tetto del canale si chiude la connessione **più vecchia**, non
  la nuova — così la sorgente appena aperta dal programma di regia entra sempre
  e chi accumula perde le sue. Oltre il tetto totale la porta risponde 503 prima
  di aprire il flusso. Lo stesso per i ponti della regia: 8 per canale.
- **Spazio su disco**: ogni canale ha un tetto (`SPAZIO_CANALE_MB`, 500 di
  default) sulla somma di effetti, media dei tasti, font, icone e immagini
  della pagina link. Il limite al singolo file c'era; quello alla somma no, e
  un disco pieno è un sintomo che arriva a chi non ha fatto niente. Il pannello
  dice quanto se ne usa, e il rifiuto dice cosa fare.

## Le porte verso fuori

Feed, citazioni da un link e webhook dei moduli aprono indirizzi scritti da uno
streamer, dal nostro server, che accanto ha altri servizi. Passano tutti da
`src/features/porta-fuori.js`, e uno nuovo deve passare da lì:

- l'indirizzo si giudica **dentro la connessione**, non prima: guardare il nome e
  poi collegarsi lascia il tempo di cambiarlo;
- basta un indirizzo interno fra le risposte per dire di no;
- ogni rimando si giudica da capo, e sono contati;
- peso e tempo hanno un tetto, e il peso è quello **dopo** aver scompattato.

Si prova con `test/unita/porta-fuori.test.mjs`.
