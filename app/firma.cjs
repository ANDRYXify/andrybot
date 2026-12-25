// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA FIRMA NOSTRA SUL MAC (docs/DIRETTA.md). Senza, il Mac riconosce solo
// l'impronta di quella versione, e a ogni aggiornamento richiede i permessi.
// Con una chiave sempre uguale l'app resta la stessa. L'avviso della prima
// installazione lo toglie solo il certificato di Apple.
const { execFileSync, spawnSync } = require('node:child_process');
const { join } = require('node:path');

exports.default = ({ electronPlatformName, appOutDir, packager }) => {
  const chiave = process.env.FIRMA_CHIAVE;
  if (electronPlatformName !== 'darwin' || !chiave) return;
  const casa = join(appOutDir, `${packager.appInfo.productFilename}.app`);
  execFileSync('rcodesign', ['sign', '--pem-source', chiave, '--timestamp-url', 'none', casa], { stdio: ['ignore', 'ignore', 'inherit'] });
  execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', casa], { stdio: 'inherit' });
  const { stdout, stderr } = spawnSync('/usr/bin/codesign', ['-d', '-r-', casa], { encoding: 'utf8' });
  if (!/certificate (root|leaf) = H"/.test(stdout + stderr)) throw new Error('la firma non lega l\'app alla chiave');
};
