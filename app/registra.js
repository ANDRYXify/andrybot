// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA REGISTRAZIONE SUL DISCO (docs/DIRETTA.md, «Registrare»). La pagina manda i
// pezzi del video; nome e cartella li decide l'app, e un file che c'e' gia' non
// si tocca. Ogni pezzo va sul disco appena arriva: se salta la corrente, quello
// che c'era fin li' resta.
import { mkdir, open, statfs, unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const PEZZO_MAX = 64 * 1024 * 1024, due = (n) => String(n).padStart(2, '0');
export const nomeFile = (d, est, n = 0) => `SocialBot ${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())} ${due(d.getHours())}-${due(d.getMinutes())}-${due(d.getSeconds())}${n ? ` (${n})` : ''}.${est}`;

export function creaRegistrazione({ cartella, ora = () => new Date() }) {
  let file = null, coda = Promise.resolve();
  const infila = (fai) => { const p = coda.then(fai); coda = p.catch(() => {}); return p; };
  // Fermata prima del primo pezzo: un video vuoto non resta sul disco.
  const chiudi = () => infila(async () => { const x = file; file = null; await x?.f.close(); if (x && !x.byte) await unlink(x.via); return { ok: true }; });
  return {
    inCorso: () => !!file,
    // Lo spazio del disco si chiede alla cartella, o a quella sopra se non c'e'
    // ancora: «non lo so» (null) non deve mai sembrare «zero».
    async libero() {
      for (let d = cartella(); ; d = dirname(d)) {
        try { const s = await statfs(d); return s.bavail * s.bsize; } catch (e) { if (e.code !== 'ENOENT' || d === dirname(d)) return null; }
      }
    },
    // La cartella che si mostra c'e' davvero: si crea quando la si nomina.
    prepara: () => mkdir(cartella(), { recursive: true }).then(() => true, () => false),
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
              const nome = nomeFile(d, dato, n), via = join(cartella(), nome);
              try { file = { f: await open(via, 'wx'), via, byte: 0 }; return { ok: true, nome }; } catch (e) { if (e.code !== 'EEXIST') throw e; }
            }
            return { ok: false };
          });
        }
        if (cosa === 'pezzo') {
          if (!(dato instanceof Uint8Array) || dato.length > PEZZO_MAX) return { ok: false };
          return await infila(async () => { if (!file) return { ok: false }; await file.f.writeFile(dato); file.byte += dato.length; return { ok: true }; });
        }
        if (cosa === 'chiudi') return await chiudi();
      } catch { /* disco pieno, cartella che non c'e' piu' */ }
      return { ok: false };
    },
  };
}
