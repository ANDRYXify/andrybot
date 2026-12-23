// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA REGISTRAZIONE SUL DISCO (docs/DIRETTA.md, «Registrare»). La pagina manda i
// pezzi del video; nome e cartella li decide l'app, e un file che c'e' gia' non
// si tocca. Ogni pezzo va sul disco appena arriva: se salta la corrente, quello
// che c'era fin li' resta.
import { mkdir, open, statfs } from 'node:fs/promises';
import { join } from 'node:path';

const PEZZO_MAX = 64 * 1024 * 1024, due = (n) => String(n).padStart(2, '0');
export const nomeFile = (d, est, n = 0) => `SocialBot ${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())} ${due(d.getHours())}-${due(d.getMinutes())}-${due(d.getSeconds())}${n ? ` (${n})` : ''}.${est}`;

export function creaRegistrazione({ cartella, ora = () => new Date() }) {
  let file = null, coda = Promise.resolve();
  const infila = (fai) => { const p = coda.then(fai); coda = p.catch(() => {}); return p; };
  const chiudi = () => infila(async () => { const f = file; file = null; await f?.close(); return { ok: true }; });
  return {
    inCorso: () => !!file,
    libero: async () => { try { const s = await statfs(cartella()); return s.bavail * s.bsize; } catch { return null; } },
    chiudi,
    async chiama(cosa, dato) {
      try {
        if (cosa === 'apri') {
          if (!['mp4', 'webm'].includes(dato)) return { ok: false };
          await chiudi();
          return await infila(async () => {
            await mkdir(cartella(), { recursive: true });
            const d = ora();
            for (let n = 0; n < 100; n++) {
              const nome = nomeFile(d, dato, n);
              try { file = await open(join(cartella(), nome), 'wx'); return { ok: true, nome }; } catch (e) { if (e.code !== 'EEXIST') throw e; }
            }
            return { ok: false };
          });
        }
        if (cosa === 'pezzo') {
          if (!(dato instanceof Uint8Array) || dato.length > PEZZO_MAX) return { ok: false };
          return await infila(async () => { if (!file) return { ok: false }; await file.writeFile(dato); return { ok: true }; });
        }
        if (cosa === 'chiudi') return await chiudi();
      } catch { /* disco pieno, cartella che non c'e' piu' */ }
      return { ok: false };
    },
  };
}
