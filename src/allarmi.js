// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// GLI ALLARMI DEL SERVER, all'amministratore (docs/ALLARMI.md).
//
// Un guasto si dice UNA volta quando comincia e una volta quando finisce: un
// backup che fallisce ogni otto ore non deve diventare un messaggio ogni otto
// ore, e un guasto rientrato va saputo, se no resta il dubbio. Gli allarmi
// aperti si ricordano su disco (stati vivi), cosi' un riavvio non li riapre;
// se il disco e' proprio il guasto (il database non si scrive), la memoria del
// processo basta finche' il processo vive.
import { statoVivo } from './db.js';
import { avvisaAdmin } from './features/recapito.js';
import { makeLog } from './logger.js';

const log = makeLog('allarmi');
const CASA = '_server';
let _aperti = null;
function aperti() {
  if (_aperti) return _aperti;
  _aperti = new Map();
  try { for (const [k, v] of Object.entries(statoVivo.leggi(CASA, 'allarmi') || {})) _aperti.set(k, Number(v) || 0); } catch { /* disco giu': si parte da zero */ }
  return _aperti;
}
function salva() {
  try { statoVivo.scrivi(CASA, 'allarmi', Object.fromEntries(aperti())); } catch { /* resta in memoria */ }
}
export const aperto = (chiave) => aperti().has(chiave);
export function elenco() { return [...aperti()].map(([chiave, da]) => ({ chiave, da })); }

// Apre un allarme e avvisa; se era gia' aperto non dice niente. Ritorna true se ha avvisato.
export async function allarme(chiave, { oggetto, testo }, { avvisa = avvisaAdmin, ora = Date.now() } = {}) {
  if (aperti().has(chiave)) return false;
  aperti().set(chiave, ora); salva();
  log.warn(`allarme «${chiave}»: ${testo}`);
  await avvisa({ oggetto: '⚠️ SocialBot: ' + oggetto, testo }).catch(() => {});
  return true;
}
// Chiude un allarme aperto e lo dice; uno non aperto si ignora.
export async function rientro(chiave, { oggetto, testo }, { avvisa = avvisaAdmin } = {}) {
  if (!aperti().has(chiave)) return false;
  aperti().delete(chiave); salva();
  log.info(`allarme «${chiave}» rientrato`);
  await avvisa({ oggetto: '✅ SocialBot: ' + oggetto, testo }).catch(() => {});
  return true;
}

// L'ESITO DELL'AGGIORNAMENTO AUTOMATICO (data/aggiorna.json) in allarmi. Pura:
// riceve l'esito letto e dice cosa aprire e cosa chiudere. Un giro tornato
// indietro o fermo e' un allarme per quel giro (la chiave porta il suo
// istante); un'attesa di una diretta che dura piu' di ATTESA_MAX_MS e' un
// allarme anche lei: con un canale sempre in onda l'aggiornamento non
// arriverebbe mai, e nessuno lo saprebbe.
export const ATTESA_MAX_MS = 48 * 3600_000;
export function giudicaAggiornamento(e, ora = Date.now()) {
  if (!e?.esito || !e.quando) return { apri: null, chiudi: e?.esito === 'aggiornato' ? 'aggiorna-attesa' : null };
  if (e.esito === 'tornato indietro' || e.esito === 'fermo') {
    return { apri: { chiave: 'aggiorna-' + e.quando, oggetto: `l'aggiornamento è ${e.esito}`, testo: `L'aggiornamento automatico è ${e.esito}${e.motivo ? `: ${e.motivo}` : ''}. Il server gira sulla versione di prima; guarda il pannello admin.` }, chiudi: null };
  }
  if (e.esito === 'aspetta una diretta' && ora - e.quando > ATTESA_MAX_MS) {
    return { apri: { chiave: 'aggiorna-attesa', oggetto: 'gli aggiornamenti aspettano da troppo', testo: `Da più di ${Math.round(ATTESA_MAX_MS / 3600_000)} ore l'aggiornamento aspetta che nessuno sia in onda. C'è un canale sempre in diretta: aggiorna a mano in un momento tranquillo.` }, chiudi: null };
  }
  return { apri: null, chiudi: e.esito === 'aggiornato' ? 'aggiorna-attesa' : null };
}
export async function vediAggiornamento(e, opz = {}) {
  const g = giudicaAggiornamento(e, opz.ora);
  if (g.chiudi) await rientro(g.chiudi, { oggetto: 'aggiornamento fatto', testo: 'Il server si è aggiornato: l\'allarme è rientrato.' }, opz);
  if (g.apri) await allarme(g.apri.chiave, g.apri, opz);
  return g;
}
