<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Il bot che agisce

In chat il bot non risponde e basta: capisce cosa vuole chi scrive, decide cosa
fare e, se lo streamer lo permette, **fa** la cosa invece di spiegare come farla.
«mi metti questa canzone?» diventa la richiesta in coda, non «scrivi !sr».

Il cervello decide, il bot esegue. Questa pagina dice cosa il bot gli offre, cosa
accetta indietro e perché non c'è modo di fargli fare più di quanto dovrebbe.

## Un'azione è un comando scritto per conto di chi ha chiesto

Il bot non ha azioni sue da dare al cervello. Ha i comandi «!» del canale: quelli
pronti, quelli che lo streamer si è scritto, i suoi effetti, i suoi Moduli.
Un'azione è **uno di quei comandi, scritto dal bot al posto della persona**, con
la sua identità (abbonata, VIP, moderatrice, streamer).

Da qui vengono le tre garanzie. Nessuna è un controllo in più: sono la forma
della cosa.

1. **L'agente non può fare più di quanto la persona possa fare da sé.** Il
   comando passa dallo stesso vaglio (spento, famiglia spenta, riservato) e dagli
   stessi gestori di un comando scritto a mano, con la stessa persona. Non esiste
   un secondo elenco di permessi da tenere allineato al primo: «banna X» chiesto
   da chi non modera arriva a un gestore che risponde quello che risponde a lui.
2. **Lo streamer decide quali comandi, e chi può chiederli.** Spento
   all'inizio. Lo streamer accende l'agente e spunta i comandi uno per uno
   (Personalità → «Il bot agisce»); per ognuno può alzare chi può chiederlo al
   bot (chiunque, abbonati, VIP, moderatori, solo lui), mai sotto il livello del
   comando. Un comando non spuntato per il cervello non esiste: non gli viene
   offerto, e se torna lo stesso viene scartato.
3. **Il cervello propone, il bot dispone.** Quello che torna si ricontrolla qui,
   contro quello che si era mandato **e** contro quello che vale adesso per la
   stessa persona: un nome che non era fra quelli mandati, argomenti fuori dai
   limiti, un ruolo che non basta, più di due azioni — fuori.

Il comando scritto per conto **non è un messaggio**: non si registra come detto
dalla persona, non dà monete, non conta parole, non torna al cervello. Passa
solo da dove passano i comandi.

Si offre **solo quello che esiste e funziona**: un comando acceso che nel canale
non può andare (`!sr` senza Spotify collegato) non si offre, e il pannello dice
cosa manca. Altrimenti il cervello direbbe «te la metto in coda» per una canzone
che non entra.

## Cosa si manda al cervello

Accanto a quello che c'è già (docs/CONOSCENZA.md), la richiesta a `/bot` porta due
campi facoltativi.

`strumenti`, l'elenco dei comandi che **questa** persona può far fare **adesso**:

```json
"strumenti": [
  { "nome": "sr", "descrizione": "mette un brano nella coda di Spotify.",
    "argomenti": { "canzone": "testo, max 100" }, "chi": "tutti" }
]
```

- `nome`: la parola del comando, `[A-Za-z0-9_-]`, al massimo 40 caratteri (gli
  accenti si tolgono, il resto diventa `_`). Il bot tiene accanto la parola vera,
  fuori dal JSON.
- `descrizione`: comincia col verbo di quello che fa; il cervello la confronta
  con le parole del messaggio.
- `argomenti`: un limite per nome. I tipi sono `testo, max N`, `numero A-B`,
  `utente`, `uno di a|b|c`; con `facoltativo` si può omettere. I limiti dei
  comandi pronti stanno nel loro registro (`comandi-registro.js`, campo
  `argomenti`); un comando che non legge argomenti ha `{}`, uno di cui non si
  sanno dà un `testo, max 120, facoltativo`. **La stessa stringa** va al cervello
  e si rilegge al ritorno: quello che gli si dice e quello che si accetta non
  possono divergere.
- `chi`: `tutti`, `abbonati`, `vip`, `mod` o `streamer`: il più alto fra il
  livello del comando e quello scelto dallo streamer.

`preferenze`, come lo streamer vuole le risposte nel suo canale:
`{ frasi: 1-3, lingua: "auto"|"it"|"en"|"es", taci, chiedi }`. Si manda solo
quello che ha scelto; senza, il cervello usa 2 frasi, la lingua del messaggio, e
può tacere e chiedere.

Senza agente acceso, o senza comandi che la persona possa usare, `strumenti` non
c'è. Il cervello che non lo conosce non vede niente di diverso.

## Cosa si accetta indietro

Oltre a `risposta` (e `insegna`, `via`), due campi facoltativi:

- `decisione`: `rispondi`, `chiedi`, `taci` o `passa`.
  - `taci` vuol dire che il cervello ha deciso di non dire niente. Il bot non
    dice niente, nemmeno una risposta scritta lo stesso, non fa niente, e non
    ripiega sulle sue frasi di riserva: le riserve sono per quando il cervello
    **non ha risposto** (spento, lento), non per quando ha risposto «meglio di
    no».
  - Si agisce solo con `rispondi` (o senza decisione, come il cervello di
    prima). Con `chiedi` sta ancora capendo; con `passa` decide il bot.
- `azioni`: al massimo due `{ nome, argomenti, perche }`.
  - `nome` sta fra gli `strumenti` mandati **e** fra quelli di adesso, con gli
    stessi limiti: lo streamer può aver spento uno strumento mentre il cervello
    pensava.
  - `argomenti` è un oggetto per nome, ognuno dentro il suo limite. Un valore
    fuori dai limiti non si ripara: l'azione si scarta intera.
  - La riga del comando è la parola seguita dagli argomenti nell'ordine dei
    limiti: `!sr Bohemian Rhapsody`.

Prima esce la risposta, poi i comandi. **La risposta dice l'intenzione** («ok, te
la metto in coda»), **la conferma la dà il bot**: il comando con la sua frase
(«🎵 In coda: Bohemian Rhapsody — Queen», o «è riservato ai moderatori»). Se il
comando, finite le sue chiamate (Spotify, Twitch), non ha detto niente, il bot
scrive la sua riga: «@Mario, ho scritto !esplodi per te.» — vera per
costruzione, e lo streamer può cambiarla. Se il bot rifiuta l'azione, il testo
del cervello resta vero: diceva solo l'intenzione.

Se il cervello ha proposto azioni valide ma non ha scritto niente, il bot non
ripiega sulle riserve: parla il comando.

## Il «rispondi» di Twitch

La riga a cui si risponde sta **sempre in testa** alla storia mandata al
cervello, anche quando è già fra le ultime otto (si sposta, non entra due
volte): il cervello prende la riga in testa come quella a cui ci si riferisce.

## Dove sta

- `src/features/agente.js`: l'elenco (`catalogo`), quello che si offre
  (`strumentiPer`), i limiti (`leggiTipo`, `argomentiValidi`), quello che si
  accetta (`comandiDa`), le preferenze, la conferma, le impostazioni
  (`pulisci`).
- `src/features/comandi-registro.js`: i limiti degli argomenti dei comandi
  pronti.
- `src/ai/brainpy.js`: porta `strumenti` e `preferenze` e riporta `decisione`
  e `azioni` dentro `esito`, un oggetto per chiamata (niente «ultima risposta»
  globale da leggere in tempo).
- `src/ai/brain.js`, la tappa in cui parla il cervello: offre, rispetta `taci`,
  ricontrolla. E `_storiaRecente`, per la riga del «rispondi».
- `src/features/handler.js`: dopo la risposta esegue i comandi accettati.
- `src/bot.js`, `_comandoPerConto`: la strada dei comandi, la stessa di un
  messaggio con «!», senza la parte che tratta un messaggio come detto; aspetta
  le sue chiamate e, se nessuno ha parlato, conferma.

Prove in `test/contratto/agente.test.mjs`.
