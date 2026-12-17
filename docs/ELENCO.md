<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# L'elenco di chi segui

Chiesto così: «una directory su telegram.socialbot.live, pew.socialbot.live etc
che in base al login dell'utente [mostri] chi segue su Twitch», poi «non voglio
che siano visibili se non sotto login, le varie pagine devono rimandare ad una
pagina esplicativa del servizio» e «un toggle per dare allo streamer la
possibilità di rimuovere questa funzione, attivo nativamente».

## Cosa si vede

La radice di `pew.`, `telegram.`, `negozio.`, `discord.` e `dona.` non rimanda
più al sito: è `/elenco/<servizio>` (`alElenco` in `src/web/server.js`).

- **Senza accesso** la pagina spiega il servizio e offre «Accedi con Twitch».
  Nessun nome di canale: chi tasta la radice non scopre chi usa SocialBot.
- **Con l'accesso** compaiono gli streamer che segui su Twitch, solo quelli che
  hanno quel servizio acceso e non si sono tolti dall'elenco. Ogni voce porta
  alla pagina del canale su quel sottodominio.

Senza i sottodomini configurati le stesse pagine stanno su
`<sito>/elenco/<servizio>`.

## L'accesso

Un permesso solo, `user:read:follows`. Su Twitch è l'unico modo di sapere chi
segue una persona: `GET /channels/followed` vuole il token di quella persona.

1. Sul sottodominio `/elenco/<s>/accedi` mette un segno nella sessione di quel
   sottodominio e manda al sito, perché Twitch torna solo a `/auth/callback`.
2. Il sito apre il giro OAuth (`elencoFlow` nella sessione).
3. Al ritorno `giroElenco.ritorno` legge tutte le pagine dei seguiti (al massimo
   25 da 100: Twitch ferma i follow a 2000), **ritira il token in ogni caso**
   (`finally`) e tiene la lista in memoria.
4. La chiave della lista torna al sottodominio col ponte dei colpi
   (`creaPonti`): il biglietto vale una volta e solo col segno del browser che
   era partito.

Su un sottodominio vale solo il suo servizio: `pew.…/elenco/telegram` è un 404.
Si esce con `/elenco/<s>/esci`, un link come `/auth/logout`: da un altro sito
(`Sec-Fetch-Site: cross-site`) non fa uscire nessuno.

## Cosa resta e dove

La lista dei seguiti sta **solo in memoria** (`creaListe`): scade dopo sei ore,
sparisce a ogni riavvio e non va mai su disco né nel database. Nella sessione
c'è solo la chiave. Il token non resta da nessuna parte.

## Lo streamer

Nel pannello, Account → «Negli elenchi di chi ti segue»: un interruttore per
servizio, acceso di partenza. Spento, salva `settings.elenchi.<servizio> =
false` e il canale sparisce da quell'elenco. Un servizio spento non compare
comunque, e la scheda lo dice.

Perché acceso di partenza: ti vede solo chi ti segue già e ha fatto
l'accesso, cioè chi sa già chi sei. L'elenco non mostra niente a chi non ti
conosce.

## Limiti

- Solo Twitch. YouTube ha un'API delle iscrizioni e si può aggiungere; Kick non
  ha un modo pubblico per sapere chi segue chi.
- Ogni sottodominio ha il suo cookie: chi entra su `pew.` e poi apre
  `telegram.` rifà l'accesso.

Test: `test/contratto/elenco.test.mjs`.
