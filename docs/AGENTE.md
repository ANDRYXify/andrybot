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
2. **Lo streamer decide quali comandi.** Spento all'inizio. Lo streamer accende
   l'agente e spunta i comandi uno per uno (Personalità → «Il bot agisce»). Un
   comando non spuntato per il cervello non esiste: non gli viene offerto, e se
   torna lo stesso viene scartato.
3. **Il cervello propone, il bot dispone.** Quello che torna si ricontrolla qui,
   per la persona che ha scritto e per l'elenco di adesso: un nome che non era
   fra quelli offerti, argomenti su più righe o troppo lunghi, più di due azioni
   — fuori.

Il comando scritto per conto **non è un messaggio**: non si registra come detto
dalla persona, non dà monete, non conta parole, non torna al cervello. Passa
solo da dove passano i comandi.

## Cosa si manda al cervello

Accanto a quello che c'è già (docs/CONOSCENZA.md), la richiesta porta
`strumenti`, l'elenco dei comandi che **questa** persona può far fare **adesso**:

```json
"strumenti": [
  { "nome": "sr", "descrizione": "Mette una canzone in coda.",
    "argomenti": { "testo": "facoltativo, una riga, al massimo 120 caratteri" },
    "chi": "tutti" }
]
```

Senza agente acceso, o senza comandi spuntati che la persona possa usare,
`strumenti` non c'è. Il cervello che non lo conosce non vede niente di diverso.

## Cosa si accetta indietro

Oltre a `risposta`, due campi facoltativi:

- `decisione`: `rispondi`, `chiedi`, `taci` o `passa`.
  - `taci` vuol dire che il cervello ha deciso di non dire niente. Il bot non
    dice niente, e non ripiega sulle sue frasi di riserva: le riserve sono per
    quando il cervello **non ha risposto** (spento, lento), non per quando ha
    risposto «meglio di no».
  - Le altre decisioni lasciano la risposta com'è.
- `azioni`: al massimo due `{ nome, argomenti, perche }`.
  - `nome` deve essere uno degli `strumenti` offerti.
  - `argomenti` è il testo dopo il comando: una riga, al massimo 120 caratteri.

Prima esce la risposta, poi i comandi. La risposta dice l'intenzione («te la
metto in coda»), il comando conferma con la sua frase. Se il comando è in
attesa, spento nel frattempo o riservato, risponde lui come a chiunque.

Se il cervello ha proposto azioni valide ma non ha scritto niente, il bot non
ripiega sulle riserve: parla il comando.

## Dove sta

- `src/features/agente.js`: l'elenco (`catalogo`), quello che si offre
  (`strumentiPer`), quello che si accetta (`comandiDa`), le impostazioni
  (`pulisci`).
- `src/ai/brainpy.js`: porta `strumenti` e riporta `decisione` e `azioni` dentro
  `esito`, un oggetto per chiamata (niente «ultima risposta» globale da leggere
  in tempo).
- `src/ai/brain.js`, la tappa in cui parla il cervello: offre, rispetta `taci`,
  valida.
- `src/features/handler.js`: dopo la risposta esegue i comandi accettati.
- `src/bot.js`, `_comandoPerConto`: la strada dei comandi, la stessa di un
  messaggio con «!», senza la parte che tratta un messaggio come detto.

Prove in `test/contratto/agente.test.mjs`.
