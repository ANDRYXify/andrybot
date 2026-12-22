// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA VOCE NON RIPARTE DA ZERO.
//
// Quando ha parlato l'ultima volta, cosa aveva detto da solo, perche' aveva
// taciuto, quali frasi toccano adesso: stava tutto in memoria, e a ogni
// pubblicazione il bot tornava a non sapere niente di se'. Ora ogni canale tiene
// il suo stato in `stato_vivo` (docs/RIAVVIO.md) e all'avvio lo si rilegge.
//
// Dentro non ci sono nomi di spettatori ne' righe loro: solo istanti, motivi e
// quello che ha detto il bot. Con chi stava parlando non si salva: e' un filo che
// dopo due minuti si chiude da solo.
import { statoVivo } from '../db.js';
import { esportaTurno, importaTurno } from '../ai/turno.js';

export const CHIAVE = 'voce-bot';
const TURNO = 'voce-turno';
const CASA = '[proprieta]';
export const SCADE_MS = 365 * 24 * 60 * 60_000;

const istante = (n, ora) => { const v = Number(n) || 0; return v > 0 && v <= ora ? v : 0; };
const lista = (l, max) => (Array.isArray(l) ? l.filter((v) => v && Number(v.ts) > 0).slice(-max) : []);

// I riposi si salvano come tempo gia' riposato, non come istanti: il tempo in cui
// il bot e' spento non e' un silenzio scelto e non fa credito (docs/AUTONOMIA.md).
// Oltre tre ore non serve contare: e' l'intervallo piu' lungo che c'e'.
const MINUTO = 60_000;
const RIPOSI = ['spontanea', 'battuta', 'promo'];
export const riposato = (ts, ora) => (ts > 0 ? Math.min(180, Math.max(0, Math.floor((ora - ts) / MINUTO))) : null);
export const daRiposato = (min, ora) => ora - min * MINUTO;

// Un istante nel futuro (l'orologio del server spostato indietro) terrebbe zitto
// il bot finche' non arriva: vale come non saputo.
export function pulita(d, ora = Date.now()) {
  const o = d && typeof d === 'object' ? d : {};
  return {
    risposta: istante(o.risposta, ora), sua: istante(o.sua, ora),
    riposi: Object.fromEntries(RIPOSI.filter((k) => Number.isInteger(o.riposi?.[k]) && o.riposi[k] >= 0).map((k) => [k, Math.min(180, o.riposi[k])])),
    tipo: String(o.tipo || '').slice(0, 20),
    dette: lista(o.dette, 30), scelte: lista(o.scelte, 30),
    autonomia: o.autonomia && typeof o.autonomia === 'object' ? o.autonomia : {},   // la ripulisce ai/autonomia.js
  };
}

export class MemoriaVoce {
  constructor() { this.scritte = Object.create(null); this.turno = ''; }

  // { canale: stato } di tutti i canali che ne hanno uno
  leggi() {
    try { importaTurno(statoVivo.leggi(CASA, TURNO)?.ordine); } catch { /* si riparte dalla prima frase */ }
    const out = {};
    for (const { channel, dato } of statoVivo.tutti(CHIAVE, SCADE_MS)) out[channel] = pulita(dato);
    return out;
  }

  // Si scrive solo quello che e' cambiato: un canale fermo non tocca il disco.
  scrivi(channel, stato) {
    const s = JSON.stringify(stato);
    if (this.scritte[channel] === s) return false;
    statoVivo.scrivi(channel, CHIAVE, stato);
    this.scritte[channel] = s;
    return true;
  }

  scriviTurno() {
    const ordine = esportaTurno(), s = ordine.join();
    if (s === this.turno) return;
    statoVivo.scrivi(CASA, TURNO, { ordine });
    this.turno = s;
  }

  scorda(channel) { statoVivo.togli(channel, CHIAVE); delete this.scritte[channel]; }
}
