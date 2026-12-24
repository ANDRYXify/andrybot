<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Lavorarci sopra

Per chi ha l'autorizzazione a farlo (vedi `LICENSE`).

```bash
npm install
cp .env.example .env      # le credenziali dell'app Twitch
npm start                 # http://localhost:8090
```

Il bot parte anche a configurazione incompleta: il pannello dice cosa manca. Il
database e la memoria stanno in `data/`, ignorata da git. Per l'interfaccia bastano
i file in `src/web/public/` e la demo (`/?demo=1`).

Ogni parte ha il suo documento in questa cartella. Da dove cominciare:
`PIATTAFORMA.md`, `SEZIONI.md`, `COLLAUDO.md`, `moduli.md`; le estensioni
dell'operatore in `../plugins/README.md`.

Sul server si lancia una volta `server/setup-hetzner.sh`, poi si aggiorna con
`server/aggiorna.sh` (`AGGIORNARE.md`). I dati della macchina non stanno in questo
repository, che è pubblico.
