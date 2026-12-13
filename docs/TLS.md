<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
# TLS 1.2 che si spegne da solo

TLS 1.3 con Caddy recente scambia le chiavi in modo post-quantistico
(`X25519MLKEM768`); TLS 1.2 no. Spegnerlo alla cieca può fermare in silenzio un
webhook (Kick, Satispay, Telegram) che parla ancora 1.2. Quindi si guarda prima.

- **Il registro.** Caddy scrive ogni richiesta in `/data/accessi-tls.log` (volume
  `caddy_data`): versione TLS, host, metodo, percorso. Niente IP, intestazioni
  (cookie) o query (le chiavi degli overlay). Quattro file da 5 MiB, poi ruota.
  Resta sempre acceso.
- **La decisione** (`server/tls13.sh`, a ogni giro di `aggiorna.sh`). Dopo 24 ore
  di registro (`TLS_OSSERVA_ORE`), se nessuna richiesta *importante* è arrivata in
  1.2, mette `TLS_MINIMO=tls1.3` nel `.env` e fa ripartire Caddy. Importante è
  tutto quello che non è una pagina o un file letto: POST/PUT/PATCH/DELETE, e le
  GET di overlay, API, webhook, pagamenti e accessi. Se ce n'è, resta 1.2 e
  l'esito dice quali percorsi.
- **L'esito** sta in `data/tls.json`.
- **Tornare indietro:** `bash server/tls13.sh --riaccendi` rimette 1.2 e riparte
  da capo con le 24 ore.
- **Guardare il registro:** `docker compose exec caddy sh -c 'cat /data/accessi-tls.log*' | grep -c '"version":771'`.
