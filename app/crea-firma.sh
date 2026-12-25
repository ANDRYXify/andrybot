#!/bin/bash
# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
# Crea la chiave con cui si firma l'app per Mac e la mette nei segreti di GitHub.
# Si lancia una volta sola, dal proprio Mac: la chiave non passa da nessun'altra parte.
# Tienine una copia: se si perde, il Mac richiede i permessi un'altra volta a tutti.
set -euo pipefail
CASA="$HOME/.socialbot-firma"; CHIAVE="$CASA/chiave.pem"
command -v gh >/dev/null || { echo "Manca gh: brew install gh, poi gh auth login"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Prima entra in GitHub: gh auth login"; exit 1; }
umask 077; mkdir -p "$CASA"
if [ ! -s "$CHIAVE" ]; then
  openssl req -x509 -newkey rsa:3072 -nodes -keyout "$CASA/k" -out "$CASA/c" -days 7300 -subj "/CN=SocialBot Studio" \
    -addext "keyUsage=critical,digitalSignature" -addext "extendedKeyUsage=critical,codeSigning" -addext "basicConstraints=critical,CA:false" 2>/dev/null
  cat "$CASA/k" "$CASA/c" > "$CHIAVE"; rm -f "$CASA/k" "$CASA/c"
fi
gh secret set FIRMA_APP --repo ANDRYXify/andrybot < "$CHIAVE"
echo "Fatto. La chiave è in $CHIAVE: tienine una copia al sicuro."
