// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Prima di aprire o impacchettare l'app: copia dal sito il tramite, cosi' la
// diretta dal computer e quella dal server sono lo stesso codice.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url)), SRC = join(QUI, '..', 'src');
rmSync(join(QUI, 'tramite'), { recursive: true, force: true });
for (const f of ['risorse.js', 'features/diretta.js', 'features/diretta-mkv.js', 'features/diretta-rtmp.js', 'web/public/js/diretta-pacchi.js', 'web/public/js/studio-tasti.js']) {
  mkdirSync(dirname(join(QUI, 'tramite', f)), { recursive: true });
  cpSync(join(SRC, f), join(QUI, 'tramite', f));
}
for (const f of ['socialbot-mano-400.woff', 'socialbot-mano-800.woff']) cpSync(join(SRC, 'web/public/vendor/font', f), join(QUI, 'tramite', f));
cpSync(join(SRC, 'web/public/icons/marchio.png'), join(QUI, 'tramite', 'marchio.png'));
cpSync(join(SRC, 'web/public/icons/icon-512.png'), join(QUI, 'icona.png'));
