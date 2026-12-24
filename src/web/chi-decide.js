// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// COSA NON DECIDE UN MODERATORE, dentro le impostazioni (docs/ACCESSO-SICURO.md).
//
// Le impostazioni si salvano da una porta sola, aperta anche ai moderatori. Dove
// arrivano i soldi pero' lo decide solo chi ha il canale: le altre rotte delle
// donazioni lo chiedono gia', e questa le scavalcava.
export const DEL_PROPRIETARIO = ['donazioni'];

const SCARTA = new Set(['importato']);   // un file intero: si prende il resto

// Il salvataggio di un moderatore: false = da rifiutare. Toglie da `b` quello
// che non gli tocca quando arriva da un file.
export function salvabile(b, { proprietario, come = 'salvato' }) {
  if (proprietario) return true;
  const sue = DEL_PROPRIETARIO.filter((k) => b[k] !== undefined);
  if (sue.length && !SCARTA.has(come)) return false;
  for (const k of sue) delete b[k];
  return true;
}

// Tornare a un salvataggio di prima: per un moderatore quelle voci restano come sono adesso.
export function ripristinabile(nuove, adesso, { proprietario }) {
  if (proprietario) return nuove;
  const out = { ...nuove };
  for (const k of DEL_PROPRIETARIO) { if (adesso[k] === undefined) delete out[k]; else out[k] = adesso[k]; }
  return out;
}
