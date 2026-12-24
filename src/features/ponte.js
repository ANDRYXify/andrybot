// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PAROLA DEL PONTE (docs/DIRETTA.md, «Quando le reti non si parlano»).
//
// Il ponte sta su internet e non vede niente del bot: ne' il .env ne' i dati.
// Hanno in comune una cartella con dentro una parola sola, che il bot inventa la
// prima volta. Con quella il bot firma i permessi a tempo, e il ponte li
// riconosce. Persa la cartella se ne fa un'altra: non c'e' niente da salvare.
import { randomBytes } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function parolaPonte(cartella, regno) {
  if (!cartella) return '';
  const file = join(cartella, 'ponte');
  try { const x = JSON.parse(readFileSync(file, 'utf8')); if (x.segreto?.length >= 32 && x.regno === regno) return x.segreto; } catch { /* la prima volta non c'e' */ }
  const segreto = randomBytes(32).toString('base64url');
  try {
    writeFileSync(file + '.nuovo', JSON.stringify({ segreto, regno }), { mode: 0o644 });
    renameSync(file + '.nuovo', file);
    return segreto;
  } catch (e) { console.warn('[ponte] non riesco a scrivere la parola:', e.code); return ''; }
}

// Il ponte che i dispositivi useranno: quello dichiarato a mano nel .env, se
// c'e', altrimenti il nostro. Prima UDP (il video ci sta meglio), poi TCP per le
// reti che l'UDP non lo fanno passare.
export function ponteDaUsare({ turnUrl, turnSegreto, ponteCartella, baseUrl }) {
  if (turnUrl && turnSegreto) return { url: turnUrl, segreto: turnSegreto };
  const casa = new URL(baseUrl).hostname, segreto = parolaPonte(ponteCartella, casa);
  return segreto ? { url: ['udp', 'tcp'].map((t) => `turn:${casa}:3478?transport=${t}`).join(','), segreto } : null;
}
