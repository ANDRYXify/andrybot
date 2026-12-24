<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Le parole che si muovono

Il pannello è un fumetto: quando succede qualcosa, cade una parola da manga e dà
la botta al comando che l'ha fatta succedere. L'idea del metodo viene da
[Loud UI](https://github.com/finktheartist/loud-ui) (MIT, © 2026 Justin
Finkelman); codice, parole e carattere qui sono altri.

| Quando | Parola | Si legge | Cosa fa |
|---|---|---|---|
| salvato | ドン! | don | preme il tasto; se cade sulla barra del salvataggio, la butta giù |
| interruttore acceso | カチッ | kachi | inclina la levetta |
| arriva una notifica | リンリン | rin rin | scuote la campanella |
| volume di un avviso | ドーン | dōn | si allunga sul cursore fino al pomello |
| copiato | ペタッ | peta | preme il tasto, come un adesivo |
| quattro o cinque stelle | キラッ | kira | brilla sulle stelle |

## Regole

1. **La parola lavora.** Se togliendola il comando non perde niente, non ci va.
2. **Quanto è grande dice qualcosa**: quante cose hai salvato, quante notifiche
   ci sono, quanto è alto il volume.
3. **Non festeggia i guai.** Un salvataggio fallito tace, come un interruttore
   spento o un voto basso.
4. **Non fa aspettare.** Il comando ha già agito quando la parola cade: è una
   scena sopra, e un secondo gesto la manda via.
5. **Poche**: al massimo tre insieme. Un posto nuovo si aggiunge solo se succede
   qualcosa che oggi non si vede.
6. **Nell'app e nello Studio tace**, di serie: lì si resta ore accanto al gioco.
   Chi le vuole anche lì sceglie «Piano» o «Forte».
7. **Con «riduci movimento»** o col movimento leggero si legge ferma, per meno di
   un secondo, e il comando non si sposta.
8. I lettori di schermo la saltano: lo stato lo dice già il comando.

## Dove sta

- `public/parole.js`: la scena, il vocabolario (`VOCI`), gli agganci di
  interruttori, volume e stelle. `app.js` chiama `SB_PAROLE.di(momento, dove,
  quanto)` per salvataggio, campanella e copia.
- `public/anime.css`, in fondo: il carattere e il contorno. I katakana sono di
  Reggae One (OFL), 4 KB: solo quelli. Il resto usa il carattere dei titoli.
- Le parole hanno `data-dg-no`: il motore del disegno altrimenti le ritaglia
  mentre le traccia.
- Le scelte stanno nell'aspetto della persona (`docs/ASPETTO.md`): quanto si
  fanno sentire, in che scrittura, e le sei parole una per una.

Cancello: `node scripts/verifica-parole.mjs` (`--foto <cartella>`, `--selftest`).
