#!/bin/bash
# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
# Rifà le scene dietro la pagina (docs/ASPETTO.md, «I mondi»). Si lancia da una cartella
# vuota, con un Python 3.11 che ha bpy, numpy, scipy, pillow e OpenEXR:
#   PY=/dove/python bash assets/mondi/gira.sh citta aurora
# In `out/` restano gli strati, le lastre vanno al loro posto nel sito.
set -e
qui=$(cd "$(dirname "$0")" && pwd); dove="$qui/../../src/web/public/img/mondi"; mkdir -p "$dove"
for x in "${@:-citta orbita abisso lanterne aurora pioggia}"; do for n in $x; do
  "${PY:-python3}" "$qui/$n.py" -- w="${W:-1600}" c="${C:-32}" strati=amb,key,alt,giorno,prof > /dev/null
  "${PY:-python3}" "$qui/piastre.py" "$n" 1600 "$dove/$n.webp" "${Q:-88}"
done; done
