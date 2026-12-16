#!/usr/bin/env bash
# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
# TLS 1.2 SI SPEGNE DA SOLO (docs/TLS.md). TLS 1.2 non ha lo scambio di chiavi
# post-quantistico. Caddy registra ogni richiesta (versione, metodo, percorso:
# niente IP ne' cookie) in /data/accessi-tls.log. Dopo 24 ore di registro, se
# nessuna richiesta che serve al bot e' arrivata in 1.2 (overlay, webhook,
# pagamenti, API, accessi: tutto quello che non e' una pagina o un file letto),
# TLS_MINIMO=tls1.3 nel .env e Caddy riparte. Il registro resta acceso.
#   bash server/tls13.sh              un giro (lo fa aggiorna.sh a ogni passaggio)
#   bash server/tls13.sh --riaccendi  rimette TLS 1.2 e riparte da capo
# L'esito sta in data/tls.json.
set -uo pipefail
cd "$(dirname "$0")/.."
ENV=.env; STATO=data/tls.json; DA=data/.tls-osservo-da
ORE="${TLS_OSSERVA_ORE:-24}"
ADESSO="${TLS_ADESSO:-$(date +%s)}"   # l'ora la puo' dare chi prova lo script
# Quello che serve al bot: tutto tranne GET/HEAD/OPTIONS, e le GET di overlay,
# API, webhook, pagamenti e accessi.
IMPORTANTE='"method":"(POST|PUT|PATCH|DELETE)"|"uri":"/(api|overlay|won|tracking|telegram|tg|tgapp|stripe|kick|dona|sostieni|auth|u/)'
minimo() { sed -n 's/^TLS_MINIMO=//p' "$ENV" 2>/dev/null | tail -n1; }
imposta() {
  if grep -q '^TLS_MINIMO=' "$ENV"; then sed -i "s/^TLS_MINIMO=.*/TLS_MINIMO=$1/" "$ENV"; else echo "TLS_MINIMO=$1" >> "$ENV"; fi
  docker compose up -d caddy >/dev/null
}
scrivi() { printf '{"minimo":"%s","esito":"%s","quando":"%s"}\n' "$1" "$2" "$(date -u +%FT%TZ)" > "$STATO"; echo "tls: $2"; }

if [ "${1:-}" = "--riaccendi" ]; then
  imposta tls1.2; rm -f "$DA"; scrivi tls1.2 "TLS 1.2 riacceso a mano: si osserva di nuovo per $ORE ore"; exit 0
fi
[ "$(minimo)" = "tls1.3" ] && exit 0
[ -f "$DA" ] || echo "$ADESSO" > "$DA"
[ $(( ADESSO - $(cat "$DA") )) -ge $(( ORE * 3600 )) ] || exit 0
REG="$(docker compose exec -T caddy sh -c 'cat /data/accessi-tls.log* 2>/dev/null' 2>/dev/null || true)"
if [ -z "$REG" ]; then scrivi tls1.2 "il registro e' vuoto o illeggibile: TLS 1.2 resta"; exit 0; fi
TUTTE12="$(printf '%s\n' "$REG" | grep -c '"version":771' || true)"
IMP="$(printf '%s\n' "$REG" | grep '"version":771' | grep -E "$IMPORTANTE" || true)"
if [ -n "$IMP" ]; then
  PERC="$(printf '%s\n' "$IMP" | sed -n 's/.*"uri":"\([^"]*\)".*/\1/p' | sort | uniq -c | sort -rn | sed -n '1,5p' | tr -s ' \n' ' ')"
  scrivi tls1.2 "richieste importanti in TLS 1.2 ($PERC): TLS 1.2 resta"
  exit 0
fi
imposta tls1.3
scrivi tls1.3 "in $ORE ore nessuna richiesta importante in TLS 1.2 ($TUTTE12 in tutto, pagine e file): spento"
