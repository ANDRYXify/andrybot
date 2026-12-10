// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ORA CON MENO DIRETTE. Ogni CAMPIONE_MS si conta quanti canali sono in onda
// e si somma nell'ora UTC di adesso. Per ogni ora si tiene la somma e quanti
// campioni: la media dice quanto e' affollata. Ogni campione fa sbiadire
// appena tutto il resto (SBIADISCE), cosi' conta di piu' quello delle ultime
// settimane. Le ore mai viste non sono «quiete»: non hanno voto.
//
// Il risultato sta in data/.ore-dirette ({ quieta, medie, ts }): lo legge
// server/aggiorna.sh quando la versione nuova aspetta da troppo (il tetto).
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';

export const CAMPIONE_MS = 10 * 60_000;
export const SBIADISCE = 0.9995;
export const QUIETA_DI_BASE = 5;

export const vuoto = () => ({ somme: Array(24).fill(0), campioni: Array(24).fill(0) });

export function campiona(st, quanti, ora = Date.now()) {
  const h = new Date(ora).getUTCHours();
  const somme = st.somme.map((x) => x * SBIADISCE);
  const campioni = st.campioni.map((x) => x * SBIADISCE);
  somme[h] += Math.max(0, Number(quanti) || 0);
  campioni[h] += 1;
  return { somme, campioni };
}

// La media di ogni ora (null se mai vista) e l'ora con la media piu' bassa; a
// parita' vince la prima dopo la mezzanotte UTC, cosi' l'esito non dipende dal caso.
export function quieta(st) {
  const medie = st.campioni.map((c, h) => (c > 0.5 ? st.somme[h] / c : null));
  let migliore = -1;
  for (let h = 0; h < 24; h++) if (medie[h] !== null && (migliore < 0 || medie[h] < medie[migliore] - 1e-9)) migliore = h;
  return { quieta: migliore < 0 ? QUIETA_DI_BASE : migliore, medie: medie.map((m) => (m === null ? null : Math.round(m * 100) / 100)) };
}

function leggi(file) {
  try {
    const d = JSON.parse(readFileSync(file, 'utf8'));
    const ok = (a) => Array.isArray(a) && a.length === 24 && a.every((x) => Number.isFinite(x) && x >= 0);
    if (ok(d?.somme) && ok(d?.campioni)) return { somme: d.somme, campioni: d.campioni };
  } catch { /* primo giro, o file guasto: si riparte da zero */ }
  return vuoto();
}

// Un giro: legge, aggiunge il campione, riscrive (accanto e poi rinomina).
export function giro({ dataDir, canali, ora = Date.now() }) {
  const file = join(dataDir, '.ore-dirette');
  const st = campiona(leggi(file), canali().length, ora);
  const { quieta: q, medie } = quieta(st);
  writeFileSync(file + '.tmp', JSON.stringify({ quieta: q, medie, ...st, ts: ora }));
  renameSync(file + '.tmp', file);
  return q;
}

export function avviaOreDirette({ dataDir, canali, log = null }) {
  const fai = () => { try { giro({ dataDir, canali }); } catch (e) { log?.debug?.('ore delle dirette: ' + (e?.message || e)); } };
  fai();
  return setInterval(fai, CAMPIONE_MS).unref();
}
