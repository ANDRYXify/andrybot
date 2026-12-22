// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// A TURNO, NON A CASO. Fra frasi che vanno bene tutte si prende quella detta
// meno di recente: varia di piu' di un sorteggio, che due volte di fila la
// stessa la tira fuori eccome.
//
// Di ogni frase si tiene un'impronta corta, non il testo: basta a riconoscerla, e
// l'ordine si puo' salvare e riprendere dopo un riavvio (features/memoria-voce.js).
import crypto from 'node:crypto';

const MASSIMO = 3000;
const dette = new Map();   // impronta → giro, dalla detta da piu' tempo alla piu' recente
let giro = 0;
const impronta = (v) => crypto.createHash('sha256').update(String(v)).digest('base64url').slice(0, 8);

function segna(k) {
  dette.delete(k);
  dette.set(k, ++giro);
  if (dette.size > MASSIMO) dette.delete(dette.keys().next().value);
}

export function aTurno(lista) {
  const voci = Array.isArray(lista) ? lista : [];
  if (!voci.length) return undefined;
  let scelta = voci[0], sua = impronta(scelta);
  for (const v of voci) { const k = impronta(v); if ((dette.get(k) || 0) < (dette.get(sua) || 0)) { scelta = v; sua = k; } }
  segna(sua);
  return scelta;
}

export const esportaTurno = () => [...dette.keys()];
export function importaTurno(ordine) {
  dette.clear();
  for (const k of Array.isArray(ordine) ? ordine : []) if (typeof k === 'string') segna(k);
}
