<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Le sorgenti del marchio

Qui stanno i disegni **originali**, a sfondo trasparente:

- `faccina.png` — il **segno**: il robottino della «o» del logo. È quello che
  diventa l'icona dell'app, la favicon e il bollo nelle pagine.
- `socialbot.png` — il **logo esteso**: la parola intera. Sta dove c'è
  larghezza — l'immagine di anteprima social, e ovunque serva il nome per
  disteso.
- `sbot.png` — il segno di prima, la S e «bot». Non genera più niente.

Non stanno in `src/web/public/` di proposito: quella cartella la serve il
browser, e qui dentro ci sono i file **da cui si generano** gli altri, non
quelli da scaricare. Da questi due nasce tutto il resto:

```
node scripts/marchio.mjs
```

Se un giorno il disegno cambia, si sostituisce il PNG qui e si rilancia lo
script: tutte le misure si rifanno da sole, e nessuna resta indietro.
