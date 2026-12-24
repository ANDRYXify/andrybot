#!/usr/bin/env bash
# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
# ============================================================
#  SocialBot — aggiornamento del server (Hetzner)
#
#  Da eseguire come root, sul server:
#      cd /opt/andrybot && bash server/aggiorna.sh
#
#  PERCHÉ ESISTE. Prima l'unico modo di aggiornare era `git pull` più
#  `docker compose up -d --build`: nessuno provava niente, quindi un commit
#  rotto diventava live e basta. Il collaudo su GitHub non copre questo caso —
#  gira su una macchina che non è questa, e può essere fermo per motivi che non
#  c'entrano col codice (una carta scaduta, per dire).
#
#  L'ORDINE CONTA. Si prova PRIMA di toccare quello che gira: se le prove sono
#  rosse il container in esecuzione non viene sfiorato, e il sito resta su con
#  la versione di prima. Un aggiornamento che fallisce deve lasciare le cose
#  come stavano, non a metà.
#
#  IL BOT CHE GIRA NON DEVE ACCORGERSENE. Due cose lo toccavano:
#   · il collaudo (prove e cancelli con Chromium, mezz'ora) gira sulla stessa
#     macchina, e a piena potenza rubava la CPU al bot vivo: risposte in chat
#     lente, overlay che scattano. Adesso gira con la priorita' piu' bassa
#     (nice 19, e ionice idle se c'e'): quando il bot chiede, il bot passa
#     avanti, e il collaudo ci mette solo di piu';
#   · il cambio del container, qualche secondo in cui chat, avvisi e overlay
#     sono giu' (e quello che succede li' si perde). Adesso, di base, il cambio
#     ASPETTA che nessuno sia in diretta: lo dice il bot stesso, in
#     data/.in-onda. Si controlla ogni minuto; --subito non aspetta.
#  Un collaudo verde vale per quel commit: si ricorda (data/.collaudato), cosi'
#  un aggiornamento rimandato non rifa' mezz'ora di prove al giro dopo.
#
#  Opzioni:
#      --prova       fa tutto tranne fermare/ricostruire il container
#      --salta-prove salta il collaudo (emergenza vera: sai cosa stai facendo)
#      --subito      riavvia anche se qualcuno e' in diretta (emergenza); se un
#                    giro e' gia' partito glielo passa, e non aspetta piu' lui
#  Variabile:
#      ATTESA_MAX_MIN  quanto aspettare al massimo la fine delle dirette (di base 360)
#
#  DA SOLO. server/aggiorna-da-solo.sh installa un timer che lancia questo
#  script ogni quarto d'ora (docs/AGGIORNARE.md, «Il server si aggiorna da
#  solo»): mai con --subito o --salta-prove. AGGIORNA_DA_SOLO=0 in .env lo
#  spegne. L'esito di ogni giro che ha fatto qualcosa va in data/aggiorna.json,
#  e il pannello dell'amministratore lo mostra.
# ============================================================
set -euo pipefail

PROVA=0; SALTA=0; SUBITO=0
for a in "$@"; do
  case "$a" in
    --prova) PROVA=1 ;;
    --salta-prove) SALTA=1 ;;
    --subito) SUBITO=1 ;;
    *) echo "opzione sconosciuta: $a" >&2; exit 2 ;;
  esac
done

PASSO_ORA="l'avvio"
passo() { PASSO_ORA="$*"; echo; echo "==== $* ===="; }
muori() { echo; echo "FERMO: $*" >&2; scrivi_esito fermo "$*"; exit 1; }

# ---- L'ESITO SI SCRIVE, COMUNQUE FINISCA --------------------
# Il giro che parte da solo non lo guarda nessuno: quello che ha fatto deve
# restare scritto, e il pannello dell'amministratore lo legge (data/aggiorna.json).
# Si scrive ogni giro che ha fatto qualcosa: «aggiornato», «tornato indietro»
# col motivo, «aspetta una diretta», «fermo» col motivo. Il giro che non trova
# niente di nuovo esce prima e non scrive niente. La prova a vuoto non scrive.
# Un'uscita che nessuno aveva previsto (un comando rosso sotto set -e) la
# scrive la trappola d'uscita: non c'e' un modo di finire senza esito.
ESITO_FINALE=0
json_testo() {
  local t="$1"
  t="${t//\\/\\\\}"; t="${t//\"/\\\"}"
  t="$(printf '%s' "$t" | tr -d '\000-\037')"
  printf '"%s"' "$t"
}
scrivi_esito() {   # esito motivo [in-corso]
  [ "${PROVA:-0}" = "1" ] && return 0
  [ -n "${RADICE:-}" ] || return 0
  local esito="$1" motivo="${2:-}" dove tmp bot_da bot_a lia="null" come="a mano" rim=0
  [ -n "${RIMANDATO_FILE:-}" ] && rim="$(cat "$RIMANDATO_FILE" 2>/dev/null || true)"
  case "$rim" in ''|*[!0-9]*) rim=0 ;; esac
  dove="$RADICE/data/aggiorna.json"
  bot_da="${PRIMA:-$(git rev-parse HEAD 2>/dev/null || true)}"
  bot_a="${BOT_A:-$(git rev-parse HEAD 2>/dev/null || true)}"
  if [ "${SERVE_LIA:-0}" = "1" ]; then
    lia="{\"da\":$(json_testo "${LIA_PRIMA:-}"),\"a\":$(json_testo "${LIA_A:-${LIA_PRIMA:-}}")}"
  fi
  [ "${AGGIORNA_GIRO_DA_SOLO:-0}" = "1" ] && come="da solo"
  mkdir -p "$RADICE/data" 2>/dev/null || return 0
  tmp="$dove.$$"
  if printf '{"quando":%s,"come":%s,"esito":%s,"motivo":%s,"bot":{"da":%s,"a":%s},"cervello":%s,"rimandatoDa":%s}\n' \
      "$(json_testo "$(date -u +%Y-%m-%dT%H:%M:%SZ)")" "$(json_testo "$come")" "$(json_testo "$esito")" "$(json_testo "$motivo")" \
      "$(json_testo "$bot_da")" "$(json_testo "$bot_a")" "$lia" "$rim" > "$tmp" 2>/dev/null; then
    mv -f "$tmp" "$dove" 2>/dev/null || rm -f "$tmp"
  else
    rm -f "$tmp"
  fi
  [ "${3:-}" = "in-corso" ] || ESITO_FINALE=1
  return 0
}
alla_fine() {
  local codice="${ESITO_USCITA:-0}"
  if [ "$codice" != "0" ] && [ "$ESITO_FINALE" != "1" ]; then
    scrivi_esito fermo "lo script si è fermato durante «$PASSO_ORA» (uscita $codice): il racconto intero è nel giornale del servizio"
  fi
}
trap 'ESITO_USCITA=$?; alla_fine' EXIT

# CON PIPEFAIL, `comando | grep -q` e `comando | head` mentono. Chi legge esce
# appena ha quello che gli basta, chi scrive riceve SIGPIPE, e la riga intera
# risulta fallita: una parola che c'e' diventa una parola che non c'e' (la
# copia del database saltata in silenzio, e' successo nel collaudo), e un
# elenco lungo ferma lo script. Qui si legge tutto prima e si guarda dopo:
# nessun tubo ha un lettore che esce prima di chi scrive.
contiene() { local parola="$1" out; shift; out="$("$@" 2>/dev/null)" || true; [[ "$out" == *"$parola"* ]]; }
prime() { local n="$1" righe=(); shift; mapfile -t righe < <("$@"); if (( ${#righe[@]} )); then printf '%s\n' "${righe[@]:0:n}"; fi; }

cd "$(dirname "$0")/.."
# TLS 1.2 si spegne da solo quando nessuno che serve al bot lo usa (docs/TLS.md).
bash server/tls13.sh || true
RADICE="$(pwd)"
[ -d .git ] || muori "qui non c'è un repository git ($RADICE)"

# ---- 0. il giro da solo, e un giro alla volta ----------------
# Il timer di server/aggiorna-da-solo.sh lancia lo script con
# AGGIORNA_GIRO_DA_SOLO=1. Con AGGIORNA_DA_SOLO=0 in .env quel giro esce subito,
# senza fare niente: e' l'interruttore. Un giro lanciato a mano non lo guarda.
if [ "${AGGIORNA_GIRO_DA_SOLO:-0}" = "1" ]; then
  INTERRUTTORE="$( { grep -E '^AGGIORNA_DA_SOLO=' .env 2>/dev/null || true; } | tail -1 | cut -d= -f2- | tr -d "\"' " )"
  if [ "$INTERRUTTORE" = "0" ]; then
    echo "aggiornamento da solo spento (AGGIORNA_DA_SOLO=0 in .env): non faccio niente."
    exit 0
  fi
fi
# Due giri insieme (il timer e uno a mano, o un timer mentre l'altro aspetta la
# fine di una diretta) farebbero due merge e due costruzioni sullo stesso
# repository. Un lucchetto solo, quello del servizio: chi lo trova preso esce.
# Il servizio lo prende gia' lui (flock -n) e lo dice con AGGIORNA_HA_LUCCHETTO;
# chi riparte con le istruzioni nuove (4b) se lo porta dietro.
LUCCHETTO="${AGGIORNA_LUCCHETTO_FILE:-/run/andrybot-aggiorna.lock}"
if [ "${AGGIORNA_HA_LUCCHETTO:-0}" != "1" ] && command -v flock >/dev/null 2>&1 && touch "$LUCCHETTO" 2>/dev/null; then
  exec 9>>"$LUCCHETTO"
  if ! flock -n 9; then
    echo "c'è già un aggiornamento in corso ($LUCCHETTO): non ne parto un secondo."
    # Un --subito detto mentre l'altro giro aspetta una diretta passa a lui.
    if [ "$SUBITO" = "1" ] && [ "$PROVA" != "1" ] && mkdir -p "$RADICE/data" && touch "$RADICE/data/.aggiorna-subito" 2>/dev/null; then
      echo "gli ho passato il tuo --subito: finite le prove riavvia senza aspettare le dirette (se le sta già aspettando, entro un minuto)."
      echo "A che punto è: journalctl -fu andrybot-aggiorna.service"
    fi
    exit 0
  fi
  export AGGIORNA_HA_LUCCHETTO=1
fi

# LE ISTRUZIONI CHE GIRANO SONO QUELLE DEL CODICE CHE ARRIVA (vedi 4b).
# Bash legge lo script mentre lo esegue, e `git merge` non lo riscrive: lo
# sostituisce con un file nuovo. Chi ha lanciato lo script continua quindi con
# le istruzioni VECCHIE fino alla fine. E' successo davvero: il giro che ha
# portato la correzione per la porta d'ingresso l'ha saltata, perche' girava
# con le istruzioni di prima. Si prende l'impronta di quelle che girano adesso;
# se dopo il merge sono cambiate, si riparte con le nuove.
# Chi riparte porta con se' il punto da cui si era partiti: e' li' che si
# torna se qualcosa va storto, non al codice appena arrivato.
QUESTE_ISTRUZIONI="$(sha256sum server/aggiorna.sh | cut -d' ' -f1)"
RIPRESO="${AGGIORNA_RIPRESO_DA:-}"
# un --subito passato a un giro gia' finito non vale per questo
if [ -z "$RIPRESO" ]; then rm -f "$RADICE/data/.aggiorna-subito"; fi
unset AGGIORNA_RIPRESO_DA

# LA PORTA D'INGRESSO E' PARTE DI QUELLO CHE GIRA. Il Caddyfile e' montato come
# FILE nel container di Caddy (vedi 6b): conta quello che Caddy vede, non quello
# che c'e' nel repository. Se Caddy non gira non c'e' niente da mettere in pari.
caddy_gira() { contiene caddy docker compose ps --status running; }
impronta_caddy() { docker compose exec -T caddy sha256sum /etc/caddy/Caddyfile 2>/dev/null | cut -d' ' -f1; }
porta_in_pari() { ! caddy_gira || [ "$(impronta_caddy)" = "$(sha256sum Caddyfile | cut -d' ' -f1)" ]; }

# ---- 1. la copia di lavoro dev'essere pulita ---------------
passo "Controllo la copia di lavoro"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  prime 20 git status --short
  muori "ci sono modifiche non salvate. Committale o annullale prima di aggiornare."
fi
PRIMA="$(git rev-parse HEAD)"
if [ -n "$RIPRESO" ]; then
  git merge-base --is-ancestor "$RIPRESO" HEAD 2>/dev/null || muori "il punto di partenza passato a questo giro ($RIPRESO) non e' un commit che sta prima di questo."
  PRIMA="$RIPRESO"
fi
echo "adesso siamo su $(git rev-parse --short HEAD) — $(git log -1 --format=%s)"
# i segreti li legge solo root, sempre: costa niente ripeterlo a ogni giro
[ -f .env ] && chmod 600 .env

# ---- 2. cosa sta per arrivare ------------------------------
passo "Guardo cosa c'è di nuovo"
git fetch --quiet origin
RAMO="$(git rev-parse --abbrev-ref HEAD)"
NUOVI="$(git rev-list --count HEAD..origin/"$RAMO" 2>/dev/null || echo 0)"
PERSI="$(git rev-list --count origin/"$RAMO"..HEAD 2>/dev/null || echo 0)"
BOT_A="$(git rev-parse "origin/$RAMO" 2>/dev/null || git rev-parse HEAD)"

# ---- 2a. il cervello privato, PRIMA di decidere --------------
# Il codice del cervello vive in un repository a parte (LIA_DIR, di solito la
# cartella accanto a questa). Da quando è così, aggiornare QUESTO senza avere
# QUELLO vorrebbe dire costruire i container del cervello dal nulla: si ferma
# prima, con l'istruzione giusta, invece di scoprirlo a metà del build.
#
# E si guarda QUI, prima della decisione, non dopo. E' successo il 22 novembre:
# il clone del cervello e' stato portato su una storia nuova, e lo script non ha
# aggiornato niente. Decideva guardando solo il bot, e col bot fermo usciva con
# «già aggiornato» prima di arrivare al cervello. E una storia del cervello
# divergente la scopriva al merge, dopo aver gia' portato avanti il bot.
LIA_DIR_CONF="$( { grep -E '^LIA_DIR=' .env 2>/dev/null || true; } | tail -1 | cut -d= -f2- )"
LIA_DIR="${LIA_DIR_CONF:-../lia}"
case "$LIA_DIR" in /*) ;; *) LIA_DIR="$RADICE/$LIA_DIR" ;; esac
# il percorso vero, senza «..»: finisce nei comandi da copiare
if [ -d "$LIA_DIR" ]; then LIA_DIR="$(cd "$LIA_DIR" && pwd)"; fi
SERVE_LIA=0
if contiene 'LIA_DIR' git show "origin/$RAMO:docker-compose.yml"; then SERVE_LIA=1; fi
LIA_NUOVI=0; LIA_PERSI=0
if [ "$SERVE_LIA" = "1" ]; then
  if [ ! -d "$LIA_DIR/.git" ]; then
    echo "Il codice in arrivo si aspetta il cervello privato in $LIA_DIR, e lì non c'è niente."
    echo "Prima adottalo (una volta sola):"
    echo "    cd $RADICE && bash server/adotta-lia.sh"
    muori "senza il cervello privato non aggiorno."
  fi
  if [ -n "$(git -C "$LIA_DIR" status --porcelain --untracked-files=no)" ]; then
    prime 10 git -C "$LIA_DIR" status --short
    muori "il cervello privato ha modifiche non salvate: committale o annullale prima."
  fi
  LIA_PRIMA="${AGGIORNA_LIA_RIPRESO_DA:-$(git -C "$LIA_DIR" rev-parse HEAD)}"
  git -C "$LIA_DIR" fetch --quiet origin
  LIA_RAMO="$(git -C "$LIA_DIR" rev-parse --abbrev-ref HEAD)"
  LIA_NUOVI="$(git -C "$LIA_DIR" rev-list --count HEAD..origin/"$LIA_RAMO" 2>/dev/null || echo 0)"
  LIA_PERSI="$(git -C "$LIA_DIR" rev-list --count origin/"$LIA_RAMO"..HEAD 2>/dev/null || echo 0)"
  LIA_A="$(git -C "$LIA_DIR" rev-parse "origin/$LIA_RAMO" 2>/dev/null || git -C "$LIA_DIR" rev-parse HEAD)"
fi

# UNA FIRMA SOLA DI COSA GIRA: il bot, piu' il cervello quando serve. Si
# calcola qui e basta, e la usano tutti quelli che chiedono «cosa gira?»: il
# confronto col segno qui sotto, il collaudo gia' fatto (5) e il segno che si
# lascia alla fine (7). Prima erano due firme per la stessa domanda, e una
# dimenticava il cervello.
firma_codice() {
  local f
  f="$(git rev-parse HEAD)"
  if [ "$SERVE_LIA" = "1" ]; then f="$f $(git -C "$LIA_DIR" rev-parse HEAD)"; fi
  echo "$f"
}

# COSA GIRA, che non e' la stessa domanda di «c'e' un commit nuovo».
#
# Il caso e' successo: un giro tira giu' il codice, il collaudo va rosso e si
# ferma prima di ricostruire. Il repository resta aggiornato, il container
# resta vecchio. Al giro dopo «commit nuovi: zero» sembrava voler dire «non c'e'
# niente da fare», e si usciva — lasciando il server con codice vecchio e
# nessun modo di accorgersene, perche' lo script diceva «gia' aggiornato».
#
# Il segno di cosa gira davvero lo lascia QUESTO script, e solo quando la
# ricostruzione e' andata a buon fine: finche' quel segno non combacia con
# HEAD, c'e' lavoro da fare anche se git non ha niente da portare.
SEGNO="$RADICE/data/.deployato"
GIRA="$(cat "$SEGNO" 2>/dev/null || echo '')"
ATTESO="$(firma_codice)"
# SI TORNA A QUELLO CHE GIRA, non a quello che c'e' nella cartella. Un giro
# fermato a mano mentre aspetta una diretta lascia qui il codice nuovo: per il
# giro dopo il «prima» era quello, e tornare indietro rimetteva la stessa
# versione che non andava.
if [ -z "$RIPRESO" ] && [ -n "$GIRA" ]; then
  read -r GIRA_BOT GIRA_LIA <<< "$GIRA" || true
  if git merge-base --is-ancestor "$GIRA_BOT" HEAD 2>/dev/null; then PRIMA="$GIRA_BOT"; fi
  if [ "$SERVE_LIA" = "1" ] && [ -n "${GIRA_LIA:-}" ] && git -C "$LIA_DIR" merge-base --is-ancestor "$GIRA_LIA" HEAD 2>/dev/null; then LIA_PRIMA="$GIRA_LIA"; fi
fi
# L'ULTIMO CONTROLLO. Il giro che non trova niente di nuovo non scrive l'esito
# (resta quello dell'ultimo giro che ha fatto qualcosa), ma lascia l'ora: il
# pannello cosi' dice anche che chi controlla e' vivo, e un «fermo» di tre
# giorni fa si legge come vecchio. La prova a vuoto non lo lascia.
if [ "$PROVA" != "1" ]; then
  mkdir -p "$RADICE/data" && date -u +%Y-%m-%dT%H:%M:%SZ > "$RADICE/data/.aggiorna-controllato" 2>/dev/null || true
fi
# IL CODICE BOCCIATO NON SI RIPROVA DA SOLO. Un commit che non passa il
# collaudo resta su GitHub finche' qualcuno non lo corregge: il giro da solo lo
# riproverebbe ogni quarto d'ora, mezz'ora di collaudo ogni volta, per sempre.
# Si ricorda la firma di cio' che e' stato bocciato (data/.bocciato); il giro da
# solo la salta finche' non arriva qualcosa di diverso, quello a mano la riprova.
BOCCIATO="$RADICE/data/.bocciato"
firma_arrivo() {
  local f="$BOT_A"
  if [ "$SERVE_LIA" = "1" ]; then f="$f ${LIA_A:-}"; fi
  echo "$f"
}
#
# E «quello che gira» comprende la porta d'ingresso: un giro di prima puo'
# averla lasciata con un Caddyfile vecchio (e' successo, vedi in cima), e senza
# questo controllo ogni giro dopo direbbe «già aggiornato» per sempre.
if [ -z "$RIPRESO" ] && [ "${AGGIORNA_GIRO_DA_SOLO:-0}" = "1" ] && { [ "$NUOVI" != "0" ] || [ "$LIA_NUOVI" != "0" ]; } \
   && [ "$(cat "$BOCCIATO" 2>/dev/null || true)" = "$(firma_arrivo)" ]; then
  echo "il codice in arrivo ha già fallito il collaudo: da solo non lo riprovo finché non arriva qualcosa di nuovo."
  echo "Per riprovarlo adesso: cd $RADICE && bash server/aggiorna.sh"
  exit 0
fi
if [ -n "$RIPRESO" ]; then
  echo "ripreso con le istruzioni nuove: da $(git rev-parse --short "$PRIMA") a $(git rev-parse --short HEAD)."
elif [ "$NUOVI" = "0" ] && [ "$PERSI" = "0" ] && [ "$LIA_NUOVI" = "0" ] && [ "$LIA_PERSI" = "0" ]; then
  if [ "$GIRA" != "$ATTESO" ]; then
    echo "niente di nuovo da prendere, MA quello che gira non è questo codice:"
    echo "  in esecuzione: ${GIRA:-(mai segnato)}"
    echo "  qui:           $ATTESO"
    # il segno di prima diceva solo il bot: una volta non combacia, poi si'
    if [ "$SERVE_LIA" = "1" ] && [ "$GIRA" = "$(git rev-parse HEAD)" ]; then
      echo "(il segno di cosa gira è del formato di prima, solo il bot: ricostruisco una volta, e da qui in poi dice anche il cervello.)"
    fi
    echo "ricostruisco."
  elif ! porta_in_pari; then
    echo "niente di nuovo da prendere, e il bot gira proprio questo codice, MA la porta"
    echo "d'ingresso (Caddy) legge ancora un Caddyfile diverso da quello qui."
    echo "la rimetto in pari (al momento giusto, come un aggiornamento)."
  else
    echo "già aggiornato: non c'è niente di nuovo, e gira proprio questo."
    [ "$PROVA" = "1" ] || exit 0
  fi
fi

if [ "$PERSI" != "0" ]; then
  echo "La cronologia qui e quella su GitHub sono DIVERSE ($PERSI commit locali non sono là)."
  echo "Succede dopo una riscrittura della cronologia. Se sei sicuro che GitHub abbia ragione:"
  echo "    git -C $RADICE fetch origin && git -C $RADICE reset --hard origin/$RAMO"
  muori "non tiro dritto da solo su una divergenza di cronologia."
fi
# Lo stesso per il cervello, e PRIMA di toccare il bot: una divergenza scoperta
# al merge lasciava il bot avanti e il cervello indietro.
if [ "$LIA_PERSI" != "0" ]; then
  echo "La cronologia del cervello qui e quella su GitHub sono DIVERSE ($LIA_PERSI commit locali non sono là)."
  echo "Succede dopo una riscrittura della cronologia. Se sei sicuro che GitHub abbia ragione:"
  echo "    git -C $LIA_DIR fetch origin && git -C $LIA_DIR reset --hard origin/$LIA_RAMO"
  muori "non tiro dritto da solo su una divergenza di cronologia del cervello. Il bot non l'ho toccato."
fi

echo "$NUOVI commit in arrivo:"
prime 15 git log --oneline HEAD..origin/"$RAMO"

# ---- 2b. il cervello privato -------------------------------
# (letto e controllato in 2a, prima di decidere: qui si dice cosa arriva)
passo "Il cervello privato"
if [ "$SERVE_LIA" = "1" ]; then
  echo "cervello adesso su $(git -C "$LIA_DIR" rev-parse --short HEAD) — $(git -C "$LIA_DIR" log -1 --format=%s)"
  echo "$LIA_NUOVI commit in arrivo per il cervello"
  prime 10 git -C "$LIA_DIR" log --oneline HEAD..origin/"$LIA_RAMO"
else
  echo "il codice in arrivo non lo chiede ancora: niente da fare qui."
fi

# ---- 3. copia di sicurezza del database --------------------
passo "Copia di sicurezza del database"
if [ -n "$RIPRESO" ]; then
  echo "fatta prima di ripartire con le istruzioni nuove."
elif contiene bot docker compose ps --status running; then
  if docker compose exec -T bot node -e "import('./src/backup.js').then(m=>m.backupOra()).then(r=>{console.log(r.ok?'copia fatta e riaperta ok':'copia FALLITA: '+r.errore);process.exit(r.ok?0:1)})"; then
    echo "database al sicuro."
  else
    echo "ATTENZIONE: la copia non è riuscita. Continuo lo stesso, ma sappilo."
  fi
else
  echo "il container non è in esecuzione: salto la copia."
fi

# ---- 4. porto il codice nuovo ------------------------------
passo "Prendo il codice nuovo"
git merge --ff-only "origin/$RAMO"
echo "ora siamo su $(git rev-parse --short HEAD) — $(git log -1 --format=%s)"
if [ "$SERVE_LIA" = "1" ]; then
  git -C "$LIA_DIR" merge --ff-only "origin/$LIA_RAMO"
  echo "cervello ora su $(git -C "$LIA_DIR" rev-parse --short HEAD) — $(git -C "$LIA_DIR" log -1 --format=%s)"
fi

# ---- 4b. le istruzioni sono quelle del codice arrivato -----
# (perché, in cima). Si riparte solo se lo script e' cambiato davvero: al giro
# ripreso l'impronta combacia, e si va avanti.
if [ "$(sha256sum server/aggiorna.sh | cut -d' ' -f1)" != "$QUESTE_ISTRUZIONI" ]; then
  passo "Anche queste istruzioni sono cambiate: riparto con quelle nuove"
  export AGGIORNA_RIPRESO_DA="$PRIMA"
  if [ "$SERVE_LIA" = "1" ]; then export AGGIORNA_LIA_RIPRESO_DA="$LIA_PRIMA"; fi
  exec bash "$RADICE/server/aggiorna.sh" "$@"
fi
unset AGGIORNA_LIA_RIPRESO_DA

# SI TORNA INDIETRO DAVVERO, non si stampa come si farebbe.
#
# Prima qui c'era solo il comando da copiare, e sembrava prudente: «decidi
# tu». Ma lasciava il repository avanti e il container indietro — due cose
# che non combaciano, e nessuno che lo dica. Il giro dopo sembrava tutto a
# posto. Un aggiornamento che fallisce deve lasciare le cose COME STAVANO,
# e «come stavano» comprende anche il repository. E l'esito resta scritto,
# col motivo: il giro da solo non lo guarda nessuno.
torna_indietro() {   # [motivo]
  local motivo="${1:-il codice nuovo non passa il collaudo}"
  echo
  echo "Non aggiorno: $motivo. Quello che gira non è stato toccato."
  echo "Rimetto il repository com'era ($(git rev-parse --short "$PRIMA")), così quello che c'è qui"
  echo "è quello che gira davvero."
  git reset --hard "$PRIMA" >/dev/null
  if [ "$SERVE_LIA" = "1" ]; then git -C "$LIA_DIR" reset --hard "$LIA_PRIMA" >/dev/null; fi
  echo "Per vedere cosa non andava, guarda il racconto qui sopra."
  if [ "${2:-}" = "bocciato" ]; then
    mkdir -p "$RADICE/data" && firma_arrivo > "$BOCCIATO"
    echo "(il giro da solo non riproverà questo codice: aspetta il prossimo commit, o rilancia a mano.)"
  fi
  scrivi_esito "tornato indietro" "$motivo"
  exit 1
}

# ---- 5. il collaudo, PRIMA di toccare quello che gira ------
# La priorita' piu' bassa che c'e': il bot che gira passa sempre avanti.
BASSA=(nice -n 19)
command -v ionice >/dev/null 2>&1 && BASSA+=(ionice -c 3)
# Il collaudo e' una funzione del codice: se questo commit (e quello del
# cervello) e' gia' passato, non si rifa'.
COLLAUDATO="$RADICE/data/.collaudato"
FIRMA_CODICE="$(firma_codice)"
if [ "$SALTA" = "1" ]; then
  echo; echo "collaudo saltato su tua richiesta."
elif [ "$(cat "$COLLAUDATO" 2>/dev/null || true)" = "$FIRMA_CODICE" ]; then
  echo; echo "questo codice ha gia' passato il collaudo: non lo rifaccio."
else
  passo "Collaudo (se è rosso, quello che gira non viene toccato)"
  command -v node >/dev/null || muori "serve Node sul server per il collaudo. Installalo, oppure usa --salta-prove."

  # I CONTROLLI COL BROWSER QUI SI SALTANO, E SI DICE UNA VOLTA SOLA.
  #
  # Su questo server Chromium non c'e' (docs/GUARDIA.md): i cancelli che aprono
  # il pannello in un browser si saltano, perche' li ha gia' passati chi ha
  # pubblicato, prima della spinta. Ognuno pero' scriveva la sua riga, uguale
  # alle altre e senza nome: una schermata di «Chromium non c'e'» che non dice
  # se va bene o male. Le righe si contano e si tolgono, e alla fine se ne
  # scrive una che lo spiega. Tutto il resto passa cosi' com'e'.
  #
  # Il filtro legge soltanto. Sta dietro un tubo col nome, e chi lo lancia ne
  # tiene il numero: si aspetta LUI prima di andare avanti (le ultime righe di
  # un rosso escono prima di «guarda il collaudo qui sopra»), e l'esito che
  # torna e' quello del comando, non del filtro. Niente «$!» di una
  # sostituzione di processo: sotto «set -u» in certi casi non esiste, e lo
  # script morirebbe li'.
  conta_salti() {
    awk -v f="$1" '/^(Playwright|Chromium|Chromium o Playwright) non (c.e.|ci sono).*(salto|saltato)\.$/ { n++; next } { print; fflush() } END { printf "%d\n", n > f }'
  }
  filtra() {
    local conto="$1" casa tubo lettore esito=0
    shift
    # senza awk o senza tubo il comando gira lo stesso, a righe intere: il
    # filtro e' una comodita', e non deve mai fermare un aggiornamento
    casa="$(mktemp -d 2>/dev/null)" || casa=""
    tubo="$casa/tubo"
    if [ -z "$casa" ] || ! command -v awk >/dev/null 2>&1 || ! mkfifo "$tubo" 2>/dev/null; then
      [ -n "$casa" ] && rm -rf -- "${casa:?}"
      "$@" || esito=$?
      return "$esito"
    fi
    conta_salti "$conto" < "$tubo" &
    lettore=$!
    "$@" > "$tubo" 2>&1 || esito=$?
    wait "$lettore" || true
    rm -rf -- "${casa:?}"
    return "$esito"
  }
  salti_di() {
    local n; n="$(cat "$1" 2>/dev/null || true)"
    case "$n" in ''|*[!0-9]*) n=0 ;; esac
    echo "$n"
  }
  collaudo_cervello() {
    # le prove del cervello leggono anche questo repository (sta accanto): ANDRYBOT_DIR glielo dice
    ( cd "$LIA_DIR" && ANDRYBOT_DIR="$RADICE" "${BASSA[@]}" npm test --silent && ANDRYBOT_DIR="$RADICE" "${BASSA[@]}" npm run --silent cancelli )
  }
  SALTI_QUI="$(mktemp)"; SALTI_LIA="$(mktemp)"
  # Chi cade si ripete da solo una volta (scripts/collauda.mjs), e se cade ancora
  # lascia qui il suo nome: l'avviso deve dire quale controllo guardare.
  CADUTO="$(mktemp)"; export CADUTO
  chi_e_caduto() { local c; c="$(head -n 1 "$CADUTO" 2>/dev/null || true)"; rm -f -- "${CADUTO:?}"; [ -z "$c" ] || printf ': %s' "$c"; }

  echo "(a priorita' bassa: il bot che gira non rallenta, il collaudo ci mette quello che serve)"
  "${BASSA[@]}" npm ci --no-audit --no-fund --silent || torna_indietro "le dipendenze del codice nuovo non si installano" bocciato
  "${BASSA[@]}" npm run --silent collauda -- prove || torna_indietro "il codice nuovo non passa le prove$(chi_e_caduto)" bocciato
  filtra "$SALTI_QUI" "${BASSA[@]}" npm run --silent collauda -- cancelli || torna_indietro "il codice nuovo non passa i cancelli$(chi_e_caduto)" bocciato
  if [ "$SERVE_LIA" = "1" ]; then
    filtra "$SALTI_LIA" collaudo_cervello || torna_indietro "il cervello nuovo non passa il suo collaudo" bocciato
  fi
  N_SALTI=$(( $(salti_di "$SALTI_QUI") + $(salti_di "$SALTI_LIA") ))
  rm -f -- "${SALTI_QUI:?}" "${SALTI_LIA:?}" "${CADUTO:?}"
  if [ "$N_SALTI" -gt 0 ]; then
    echo
    echo "$N_SALTI controlli col browser saltati: su questo server Chromium non c'è, ed è previsto."
    echo "Li ha già passati tutti chi ha pubblicato, prima della spinta. Qui hanno girato le prove e i cancelli senza browser."
  fi
  mkdir -p "$(dirname "$COLLAUDATO")" && echo "$FIRMA_CODICE" > "$COLLAUDATO"
  rm -f "$BOCCIATO"
  echo "collaudo verde ✓"
fi

# ---- 6. adesso si sostituisce quello che gira --------------
if [ "$PROVA" = "1" ]; then
  passo "Prova a vuoto: mi fermo qui, non tocco il container"
  echo "per aggiornare davvero, rilancia senza --prova"
  exit 0
fi

# ---- 5b. la versione nuova si costruisce MENTRE la vecchia gira --------
#
# Prima si costruiva DOPO l'attesa delle dirette: i minuti della costruzione
# erano una finestra in cui qualcuno poteva andare in diretta, e il riavvio
# subito dopo lo tagliava (una diretta dallo Studio passa dal server: tagliata
# davvero). Costruendo prima, fra «nessuno in onda» e il riavvio passano pochi
# secondi, e quei pochi secondi li chiude il segnale qui sotto.
passo "Costruisco la versione nuova (quella che gira resta accesa)"
docker compose build || torna_indietro "la versione nuova non si costruisce (docker compose build)"

# ---- 5c. il momento giusto: quando nessuno e' in diretta --------
#
# Il file lo scrive il bot che gira (src/in-onda.js): le dirette delle
# piattaforme e quelle dello Studio, riscritto nello stesso istante in cui una
# comincia o finisce. Senza file (bot fermo, o di una versione che non lo
# scrive ancora) non si sa, e non si aspetta.
#
# IL SEGNALE (data/.riavvio). «Nessuno in onda» letto adesso puo' essere gia'
# falso fra un secondo. Allora: si mette il segnale, si lascia finire chi stava
# partendo proprio in quell'istante, e si RILEGGE. Col segnale il bot non fa
# partire dirette nuove dallo Studio (la pagina riprova da sola, fra pochi
# secondi trova la versione nuova); quelle partite prima del segnale sono gia'
# nel file. Se ce n'e' una, si toglie il segnale e si torna ad aspettare. Il
# segnale vale tre minuti al massimo, e lo toglie il bot nuovo appena parte.
IN_ONDA_FILE="$RADICE/data/.in-onda"
RIAVVIO_FILE="$RADICE/data/.riavvio"
#
# UN BOT CHE CADE NON PROTEGGE NESSUNO. Si aspetta una diretta perche' un
# riavvio ferma per qualche secondo chat, overlay e Studio di chi trasmette.
# Se il bot non e' acceso e sano (riparte in tondo, e' fermo, sta male), a
# quella diretta non sta dando niente: aspettare terrebbe solo giu' il bot
# piu' a lungo. Il file .in-onda poi e' quello che ha scritto l'ultima volta,
# non quello che e' vero adesso. Si guarda a ogni lettura, quindi anche un
# bot che cade mentre si aspetta smette di far aspettare.
bot_serve() { contiene "bot healthy" docker compose ps --status running --format '{{.Service}} {{.Health}}' bot; }
in_onda() {
  [ -f "$IN_ONDA_FILE" ] || return 0
  bot_serve || return 0
  sed -n 's/.*"canali":\[\([^]]*\)\].*/\1/p' "$IN_ONDA_FILE" | tr -d '"' | tr ',' ' '
}
togli_segnale() { rm -f "$RIAVVIO_FILE"; }
# «--subito» arrivato mentre questo giro era gia' partito (vedi il lucchetto)
SUBITO_FILE="$RADICE/data/.aggiorna-subito"
chiesto_subito() {
  [ -f "$SUBITO_FILE" ] || return 1
  rm -f "$SUBITO_FILE"; SUBITO=1
  echo "me l'hai chiesto con --subito: non aspetto le dirette. In onda adesso: $(in_onda)"
}
trap 'ESITO_USCITA=$?; togli_segnale; alla_fine' EXIT
ATTESA_MAX_MIN="${ATTESA_MAX_MIN:-360}"
ASPETTATI=0
# IL TETTO DELLE ATTESE. Un canale sempre in onda rimanderebbe la versione
# nuova per sempre. Il primo rinvio si segna in data/.aggiorna-rimandato; dopo
# ATTESA_TETTO_ORE (di base 48) di rinvii si riavvia nell'ora (UTC) con meno
# dirette, che il bot tiene in data/.ore-dirette (src/ore-dirette.js), anche
# se qualcuno e' in onda. L'esito lo dice, e l'avviso all'admin parte da li'.
RIMANDATO_FILE="$RADICE/data/.aggiorna-rimandato"
ATTESA_TETTO_ORE="${ATTESA_TETTO_ORE:-48}"
FORZATO=0
ora_quieta() { local q; q="$(sed -n 's/.*"quieta":\([0-9][0-9]*\).*/\1/p' "$RADICE/data/.ore-dirette" 2>/dev/null || true)"; echo "${q:-5}"; }
rimandato_da() { local d; d="$(cat "$RIMANDATO_FILE" 2>/dev/null || true)"; case "$d" in ''|*[!0-9]*) echo 0 ;; *) echo "$d" ;; esac; }
oltre_il_tetto() { local da; da="$(rimandato_da)"; [ "$da" -gt 0 ] && [ $(( $(date +%s) - da )) -ge $(( ATTESA_TETTO_ORE * 3600 )) ]; }
ora_di_forzare() { oltre_il_tetto && [ "$((10#$(date -u +%H)))" -eq "$(ora_quieta)" ]; }
aspetta_dirette() {
  if [ -f "$IN_ONDA_FILE" ] && ! bot_serve; then echo "il bot non e' acceso e sano: nessuna diretta da proteggere, non aspetto."; fi
  [ -n "$(in_onda)" ] || return 0
  if chiesto_subito; then return 0; fi
  if ora_di_forzare; then
    FORZATO=1
    echo "in diretta adesso: $(in_onda), ma la versione nuova aspetta da piu' di $ATTESA_TETTO_ORE ore."
    echo "e' l'ora con meno dirette ($(ora_quieta):00 UTC): riavvio adesso, chat e overlay si fermano qualche secondo."
    return 0
  fi
  passo "Aspetto la fine delle dirette"
  echo "in diretta adesso: $(in_onda)"
  echo "la versione nuova e' collaudata e pronta: riavvio appena nessuno e' in onda."
  echo "controllo ogni minuto, al massimo $ATTESA_MAX_MIN minuti. Per non aspettare: --subito"
  scrivi_esito "aspetta una diretta" "in diretta adesso: $(in_onda). La versione nuova è collaudata e pronta" in-corso
  while [ -n "$(in_onda)" ]; do
    if chiesto_subito; then return 0; fi
    if ora_di_forzare; then
      FORZATO=1
      echo "la versione nuova aspetta da piu' di $ATTESA_TETTO_ORE ore ed e' l'ora con meno dirette ($(ora_quieta):00 UTC): riavvio anche con $(in_onda) in onda."
      return 0
    fi
    if [ "$ASPETTATI" -ge "$ATTESA_MAX_MIN" ]; then
      echo
      echo "Dopo $ATTESA_MAX_MIN minuti c'e' ancora qualcuno in diretta ($(in_onda)): non riavvio."
      echo "Rimetto il repository com'era ($(git rev-parse --short "$PRIMA")), cosi' quello che c'e' qui e' quello che gira."
      echo "Il collaudo di questa versione resta valido: rilancia quando vuoi, e non lo rifara'."
      echo "(L'immagine nuova e' gia' costruita: un 'docker compose up -d' a mano metterebbe su quella.)"
      [ "$(rimandato_da)" -gt 0 ] || date +%s > "$RIMANDATO_FILE"
      echo "rinviata la prima volta $(( ($(date +%s) - $(rimandato_da)) / 3600 )) ore fa: dopo $ATTESA_TETTO_ORE ore si riavvia alle $(ora_quieta):00 UTC, l'ora con meno dirette."
      git reset --hard "$PRIMA" >/dev/null
      if [ "$SERVE_LIA" = "1" ]; then git -C "$LIA_DIR" reset --hard "$LIA_PRIMA" >/dev/null; fi
      scrivi_esito "aspetta una diretta" "dopo $ATTESA_MAX_MIN minuti c'era ancora qualcuno in diretta ($(in_onda)): la versione nuova è collaudata, riprovo al giro dopo"
      exit 3
    fi
    sleep 60
    ASPETTATI=$((ASPETTATI + 1))
  done
  echo "nessuno in diretta ($ASPETTATI minuti di attesa)."
}
if [ "$SUBITO" = "1" ]; then
  passo "Riavvio subito, su tua richiesta"
  if [ -n "$(in_onda)" ]; then echo "in diretta adesso: $(in_onda). Per loro chat e overlay si fermano qualche secondo, e una diretta dallo Studio si interrompe."; fi
else
  while :; do
    aspetta_dirette
    touch "$RIAVVIO_FILE"
    sleep 2
    if [ "$FORZATO" = "1" ] || [ "$SUBITO" = "1" ]; then break; fi
    [ -n "$(in_onda)" ] || break
    togli_segnale
    echo "e' appena partita una diretta ($(in_onda)): aspetto anche questa."
  done
  if [ "$FORZATO" = "1" ]; then echo "riavvio nell'ora con meno dirette, con $(in_onda) in onda: dopo $ATTESA_TETTO_ORE ore di rinvii."
  elif [ "$SUBITO" = "1" ]; then echo "riavvio subito, su tua richiesta."
  else echo "riavvio: nessuno in onda, e le dirette nuove dallo Studio aspettano qualche secondo."; fi
fi

passo "Riavvio"
FERMO_DA="$(date +%s)"
docker compose up -d

# ---- 6b. LA PORTA D'INGRESSO RILEGGE LA SUA CONFIGURAZIONE ----
#
# Il Caddyfile e' montato come FILE dentro il container. Cambiarne il contenuto
# non cambia la definizione del container, quindi `docker compose up -d` non lo
# ricrea: Caddy continua a servire la configurazione che aveva letto all'avvio.
#
# Il risultato non somiglia a un guasto. Il sito sta su, tutto risponde, e
# soltanto il nome NUOVO non esiste — per lui Caddy non ha mai chiesto il
# certificato, quindi il browser dice «connessione non sicura» e chi guarda
# pensa a un problema di certificati. E' successo davvero con sostieni.
#
# Si ricarica sempre, non solo quando il file e' cambiato: una ricarica a vuoto
# non costa niente, e «ricordarsi di farla quando serve» e' esattamente la cosa
# che non si ricorda. Prima si VALIDA: se la configurazione nuova e' rotta non
# si ricarica niente, e quella di prima resta a servire il sito.
passo "La porta d'ingresso rilegge la configurazione"
# MA UNA RICARICA DA SOLA NON BASTA. Il Caddyfile e' montato come FILE, e un
# montaggio di file segue l'inode: `git pull` il Caddyfile non lo riscrive, lo
# SOSTITUISCE con un file nuovo. Il container continua a vedere il vecchio, e
# la ricarica di Caddy rilegge quello, dicendo pure «riletta ✓». E' successo con la
# CSP di StreamElements: il codice nuovo c'era, la porta no, e il browser
# rifiutava la chiamata («Failed to fetch»). Percio' si MISURA: l'impronta del
# Caddyfile del repository contro quella che vede Caddy. Se sono diverse, il
# file nuovo si valida in un Caddy usa e getta (che lo monta com'e' adesso) e
# solo se e' valido si riavvia quello vero: un riavvio rilegge il montaggio.
# Un paio di secondi di porta chiusa, solo quando il Caddyfile e' cambiato; i
# certificati stanno nel volume e restano.
# (impronta_caddy e caddy_gira stanno in cima: le usa anche il «già aggiornato»)
if caddy_gira; then
  QUI_CADDY="$(sha256sum Caddyfile | cut -d' ' -f1)"
  if [ "$(impronta_caddy)" != "$QUI_CADDY" ]; then
    if docker compose run --rm --no-deps -T caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1; then
      # (con set -e un riavvio fallito chiuderebbe lo script qui, prima del
      # controllo che il bot sia su e del ritorno indietro: lo si dice e si va avanti)
      docker compose restart caddy || echo "ATTENZIONE: il riavvio di Caddy non e' riuscito."
      sleep 2
      if [ "$(impronta_caddy)" = "$QUI_CADDY" ]; then
        echo "Caddyfile nuovo caricato ✓ (la porta si e' riavviata: un paio di secondi)"
      else
        echo "ATTENZIONE: dopo il riavvio Caddy vede ancora un Caddyfile diverso da quello del repository."
        echo "    docker compose up -d --force-recreate --no-deps caddy"
      fi
    else
      echo "ATTENZIONE: il Caddyfile nuovo NON e' valido, quindi non l'ho caricato."
      echo "Il sito resta su con quello di prima. Per vedere l'errore:"
      echo "    docker compose run --rm --no-deps caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile"
    fi
  elif docker compose exec -T caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1; then
    if docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then
      echo "configurazione riletta ✓ — un nome nuovo ci mette qualche secondo a prendersi il certificato."
    else
      echo "ATTENZIONE: la ricarica non e' riuscita. Il sito gira con la configurazione di prima."
    fi
  else
    echo "ATTENZIONE: il Caddyfile nuovo NON e' valido, quindi non l'ho caricato."
    echo "Il sito resta su con quello di prima. Per vedere l'errore:"
    echo "    docker compose exec caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile"
  fi
else
  echo "Caddy non sta girando: salto."
fi

# ---- 7. è tornato su davvero? ------------------------------
# Se non torna su, si TORNA INDIETRO DA SOLI: chi aggiorna da una console
# scomoda non deve battere a mano un comando lungo con il sito giù.
PORTA="${PORTA_BOT:-8090}"
aspetta_sano() {   # esce 0 se entro 60 secondi il bot risponde sano o degradato
  for i in $(seq 1 30); do
    RISP="$(docker compose exec -T bot node -e "require('http').get('http://127.0.0.1:$PORTA/health',r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>{console.log(d);process.exit(0)})}).on('error',()=>process.exit(1))" 2>/dev/null || true)"
    case "$RISP" in
      *'"stato":"sano"'*)      echo "sano ✓"; echo "$RISP"; return 0 ;;
      *'"stato":"degradato"'*) echo "in piedi ma degradato — guarda /api/admin/salute"; echo "$RISP"; return 0 ;;
    esac
    sleep 2
  done
  return 1
}

# Il ponte fra i dispositivi dello Studio sta in un profilo suo del
# docker-compose.yml: si accende qui, a bot gia' sano, cosi' un ponte che non
# parte (la porta gia' presa, l'immagine che non si scarica) non ferma niente.
# Spento a mano (docker compose stop ponte) resta spento.
accendi_ponte() {
  passo "Il ponte fra i dispositivi dello Studio"
  if contiene ponte docker compose --profile ponte ps -a --status exited --format '{{.Service}}' ponte; then
    echo "e' spento a mano, e resta spento (per riaccenderlo: docker compose up -d ponte)"
  elif timeout 600 docker compose up -d --build --no-deps ponte; then
    echo "acceso ✓ (porta 3478, UDP e TCP: se davanti al server c'e' un firewall, va aperta anche li')"
  else
    echo "ATTENZIONE: il ponte non e' partito. Il resto non ne risente; per capire: docker compose logs ponte"
  fi
}

passo "Controllo che sia tornato su"
if aspetta_sano; then
  echo "il bot e' rimasto giu' circa $(( $(date +%s) - FERMO_DA )) secondi."
  # Il segno si lascia QUI e solo qui: dopo che il container e' stato
  # ricostruito E ha risposto sano. Scriverlo prima vorrebbe dire dichiarare
  # deployata una versione che magari non parte.
  mkdir -p "$(dirname "$SEGNO")" && firma_codice > "$SEGNO"
  rm -f "$RIMANDATO_FILE"
  if [ "$FORZATO" = "1" ]; then scrivi_esito aggiornato "riavviato con qualcuno in diretta: la versione nuova aspettava da più di $ATTESA_TETTO_ORE ore"; else scrivi_esito aggiornato ""; fi
  accendi_ponte
  echo "aggiornato a $(git rev-parse --short HEAD) — se nei log c'è «chiavi degli overlay rinnovate», i link degli overlay vanno rimessi nelle sorgenti di regia."
  exit 0
fi

echo
echo "Il bot non risponde sano dopo 60 secondi: TORNO ALLA VERSIONE DI PRIMA ($(git rev-parse --short "$PRIMA"))."
echo "Ultime righe di log della versione nuova, per capire:"
docker compose logs --tail=40 bot 2>/dev/null || true
git reset --hard "$PRIMA" >/dev/null
[ "$SERVE_LIA" = "1" ] && git -C "$LIA_DIR" reset --hard "$LIA_PRIMA" >/dev/null
docker compose up -d --build

passo "Controllo che la versione di prima sia tornata su"
if aspetta_sano; then
  echo "tornati alla versione di prima. L'aggiornamento NON è passato: guarda i log qui sopra."
  scrivi_esito "tornato indietro" "la versione nuova non rispondeva sana dopo 60 secondi: gira di nuovo quella di prima"
  exit 1
fi
echo
echo "Nemmeno la versione di prima risponde. Guarda i log:"
echo "    docker compose logs --tail=100 bot"
scrivi_esito "tornato indietro" "la versione nuova non rispondeva sana, e nemmeno quella di prima risponde: guarda i log del bot"
exit 1
