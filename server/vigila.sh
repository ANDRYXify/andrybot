#!/usr/bin/env bash
# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
# ============================================================
#  SocialBot — il bot «malato» si riavvia da solo
#
#  `restart: unless-stopped` rimette su il bot solo se il processo muore. Un bot
#  vivo ma bloccato (non risponde a /health) resta li': Docker lo segna
#  «unhealthy» e basta. Questo script, lanciato ogni minuto da un timer di
#  systemd, lo riavvia quando il controllo di Docker fallisce da
#  VIGILA_SOGLIA volte di fila (di base 6: tre minuti, con un controllo ogni 30
#  secondi).
#
#  Non riavvia:
#   - mentre aggiorna.sh sta riavviando lui (il segnale data/.riavvio e' fresco);
#   - piu' di VIGILA_MAX_ORA volte in un'ora (di base 3): un bot che si ammala a
#     ogni partenza non migliora a forza di riavvii, e lo si lascia com'e' per
#     guardarlo. Ogni riavvio, e la rinuncia, si scrivono in data/.vigila.json:
#     il bot quando riparte lo legge e avvisa l'amministratore (src/allarmi.js).
#
#  Uso, sul server, come root:
#      bash server/vigila.sh --installa   mette il timer (ogni minuto)
#      bash server/vigila.sh --togli      lo toglie
#      bash server/vigila.sh --stato      dice se c'e'
#      bash server/vigila.sh              un giro (quello che fa il timer)
# ============================================================
set -euo pipefail

NOME="andrybot-vigila"
CARTELLA="${VIGILA_SYSTEMD_DIR:-/etc/systemd/system}"
SOGLIA="${VIGILA_SOGLIA:-6}"
MAX_ORA="${VIGILA_MAX_ORA:-3}"

cd "$(dirname "$0")/.."
RADICE="$(pwd)"
DATI="$RADICE/data"
FILE="$DATI/.vigila.json"

COSA="giro"
for a in "$@"; do
  case "$a" in
    --installa) COSA="installa" ;;
    --togli) COSA="togli" ;;
    --stato) COSA="stato" ;;
    *) echo "opzione sconosciuta: $a" >&2; exit 2 ;;
  esac
done

# ---- le unita' di systemd -----------------------------------
if [ "$COSA" != "giro" ]; then
  if [ -z "${VIGILA_SYSTEMD_DIR:-}" ] && [ "$(id -u)" != "0" ]; then echo "serve root: le unità di systemd stanno in $CARTELLA." >&2; exit 1; fi
  SERVIZIO="$CARTELLA/$NOME.service"; TIMER="$CARTELLA/$NOME.timer"
  case "$COSA" in
    togli)
      systemctl disable --now "$NOME.timer" 2>/dev/null || true
      rm -f "$SERVIZIO" "$TIMER"; systemctl daemon-reload 2>/dev/null || true
      echo "timer tolto: un bot bloccato resta bloccato finché non lo riavvii a mano."; exit 0 ;;
    stato)
      if [ -f "$TIMER" ]; then systemctl list-timers "$NOME.timer" --all --no-pager || true; else echo "il timer non c'è."; fi
      exit 0 ;;
  esac
  PERCORSO=""
  for strumento in docker; do
    dove="$(command -v "$strumento" || true)"
    [ -n "$dove" ] || { echo "manca $strumento." >&2; exit 1; }
    PERCORSO="$(dirname "$dove")"
  done
  PERCORSO="$PERCORSO:/usr/local/bin:/usr/bin:/bin"
  mkdir -p "$CARTELLA"
  printf '%s' "[Unit]
Description=SocialBot: riavvia il bot se non risponde
After=docker.service

[Service]
Type=oneshot
WorkingDirectory=$RADICE
Environment=PATH=$PERCORSO
ExecStart=/bin/bash $RADICE/server/vigila.sh
TimeoutStartSec=5min
" > "$SERVIZIO"
  printf '%s' "[Unit]
Description=SocialBot: guarda ogni minuto se il bot risponde

[Timer]
OnBootSec=2min
OnUnitActiveSec=1min
AccuracySec=10s
Unit=$NOME.service

[Install]
WantedBy=timers.target
" > "$TIMER"
  systemctl daemon-reload
  systemctl enable --now "$NOME.timer"
  echo "Ogni minuto guardo se il bot risponde: dopo $SOGLIA controlli falliti di fila lo riavvio (al massimo $MAX_ORA volte l'ora)."
  exit 0
fi

# ---- un giro ----------------------------------------------------
ADESSO="$(date +%s)"
ID="$(docker compose ps -q bot 2>/dev/null || true)"
[ -n "$ID" ] || exit 0
SALUTE="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}} {{.State.Health.FailingStreak}}{{end}}' "$ID" 2>/dev/null || true)"
STATO="${SALUTE%% *}"
STRISCIA="${SALUTE##* }"
case "$STRISCIA" in ''|*[!0-9]*) STRISCIA=0 ;; esac
[ "$STATO" = "unhealthy" ] && [ "$STRISCIA" -ge "$SOGLIA" ] || exit 0

if [ -f "$DATI/.riavvio" ] && [ $(( ADESSO - $(date -r "$DATI/.riavvio" +%s) )) -lt 180 ]; then
  echo "il bot non risponde, ma lo sta riavviando l'aggiornamento: non tocco niente."
  exit 0
fi

# i riavvii dell'ultima ora, dal file (secondi, separati da virgole)
PRIMA=""
[ -f "$FILE" ] && PRIMA="$(sed -n 's/.*"riavvii":\[\([0-9,]*\)\].*/\1/p' "$FILE")"
RECENTI=""
CONTA=0
IFS=',' read -r -a LISTA <<< "$PRIMA"
for t in "${LISTA[@]:-}"; do
  case "$t" in ''|*[!0-9]*) continue ;; esac
  if [ $(( ADESSO - t )) -lt 3600 ]; then RECENTI="${RECENTI:+$RECENTI,}$t"; CONTA=$((CONTA + 1)); fi
done

mkdir -p "$DATI"
if [ "$CONTA" -ge "$MAX_ORA" ]; then
  echo "il bot non risponde da $STRISCIA controlli, ma l'ho già riavviato $CONTA volte nell'ultima ora: lo lascio com'è."
  printf '{"riavvii":[%s],"ultimo":{"quando":%s,"striscia":%s,"esito":"rinuncia"}}\n' "$RECENTI" "$ADESSO" "$STRISCIA" > "$FILE.tmp"
  mv -f "$FILE.tmp" "$FILE"
  exit 0
fi

echo "il bot non risponde da $STRISCIA controlli di fila: lo riavvio."
RECENTI="${RECENTI:+$RECENTI,}$ADESSO"
printf '{"riavvii":[%s],"ultimo":{"quando":%s,"striscia":%s,"esito":"riavviato"}}\n' "$RECENTI" "$ADESSO" "$STRISCIA" > "$FILE.tmp"
mv -f "$FILE.tmp" "$FILE"
docker compose restart bot
