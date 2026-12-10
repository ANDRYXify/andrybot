// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA STORIA DELLE IMPOSTAZIONI, E «TORNA A COM'ERA».
//
// Una voce per salvataggio dal pannello: l'ora e, per ogni chiave che quel
// salvataggio ha CAMBIATO, il valore di prima (assente = la chiave non c'era).
// Tornare a com'era rimette quelle chiavi e niente altro: quello che il bot
// scrive da se' (la lingua letta da Twitch, gli inviti visti…) e quello che
// altri salvataggi hanno toccato su altre chiavi resta com'e'. Il ritorno e' a
// sua volta un salvataggio, quindi si annulla allo stesso modo.
//
// I SEGRETI NON VIAGGIANO NEL TEMPO. Le parti segrete (SEGRETI) non si
// scrivono nella storia e non si rimettono: una chiave cambiata perche' era
// trapelata non deve poter tornare con un clic. Restano sempre quelle di adesso.
import { statoVivo } from '../db.js';

export const MAX = 30;
export const UNISCI_MS = 60_000;
const CHIAVE = 'impostazioni-storia';
// chiave di primo livello → le sue parti segrete ('' = tutta la chiave)
export const SEGRETI = {
  apiKey: [''], overlayKey: [''],
  giochiSito: ['secret', 'endpoint'], youtube: ['apiKey'], instagram: ['token'], donazioni: ['kofiImp'],
};

const uguale = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const copia = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

// Il valore senza le parti segrete (per la storia).
function senzaSegreti(k, v) {
  const parti = SEGRETI[k];
  if (!parti || v == null) return copia(v);
  if (parti.includes('')) return undefined;
  if (typeof v !== 'object') return copia(v);
  const o = copia(v);
  for (const p of parti) delete o[p];
  return o;
}
// Il valore da rimettere, con le parti segrete di adesso.
function conSegretiDiAdesso(k, vecchio, adesso) {
  const parti = SEGRETI[k];
  if (!parti) return copia(vecchio);
  if (parti.includes('')) return copia(adesso);
  if (vecchio == null || typeof vecchio !== 'object') return copia(vecchio);
  const o = copia(vecchio);
  for (const p of parti) { if (adesso && adesso[p] !== undefined) o[p] = adesso[p]; else delete o[p]; }
  return o;
}

// Le chiavi cambiate fra prima e dopo, col valore di prima (senza segreti).
// `{ chiave: { c: <c'era?>, v: <valore> } }`; vuoto se non e' cambiato niente.
export function differenze(prima = {}, dopo = {}) {
  const out = {};
  for (const k of new Set([...Object.keys(prima || {}), ...Object.keys(dopo || {})])) {
    if (SEGRETI[k]?.includes('')) continue;
    const a = senzaSegreti(k, prima?.[k]), b = senzaSegreti(k, dopo?.[k]);
    if (uguale(a, b)) continue;
    out[k] = k in (prima || {}) ? { c: true, v: a } : { c: false };
  }
  return out;
}

export const elenco = (login) => statoVivo.leggi(login, CHIAVE)?.voci || [];

// Un salvataggio: si scrive una voce, o si unisce alla precedente se e' di un
// minuto fa (chi salva tre volte di fila vuole tornare a prima di tutte e tre).
export function annota(login, prima, dopo, { chi = '', ora = Date.now(), come = 'salvato' } = {}) {
  const d = differenze(prima, dopo);
  if (!Object.keys(d).length) return null;
  const voci = elenco(login);
  const ultima = voci[0];
  if (ultima && ultima.come === come && ora - ultima.ts < UNISCI_MS && ultima.chi === chi) {
    ultima.prima = { ...d, ...ultima.prima };
    ultima.ts = ora;
  } else {
    voci.unshift({ id: ora.toString(36) + Math.floor(ora % 997).toString(36), ts: ora, chi, come, prima: d });
  }
  statoVivo.scrivi(login, CHIAVE, { voci: voci.slice(0, MAX) });
  return voci[0];
}

// Le impostazioni come erano prima della voce `id`: solo le sue chiavi.
export function comeEra(adesso, voce) {
  const out = { ...adesso };
  for (const [k, x] of Object.entries(voce?.prima || {})) {
    if (SEGRETI[k]?.includes('')) continue;   // un segreto intero non si muove mai, in nessun verso
    if (x.c) out[k] = conSegretiDiAdesso(k, x.v, adesso?.[k]);
    else delete out[k];
  }
  return out;
}

// Per il pannello: niente valori, solo quando, chi e quali chiavi.
export const vista = (login) => elenco(login).map((v) => ({ id: v.id, ts: v.ts, chi: v.chi, come: v.come, chiavi: Object.keys(v.prima) }));

// Da un file esportato (o da un oggetto di impostazioni) alle impostazioni.
export function daFile(j) {
  const s = j?.dati?.streamers?.[0]?.settings ?? j?.settings ?? (j && typeof j === 'object' && !j.formato ? j : null);
  if (typeof s === 'string') { try { return JSON.parse(s); } catch { return null; } }
  return s && typeof s === 'object' && !Array.isArray(s) ? s : null;
}
