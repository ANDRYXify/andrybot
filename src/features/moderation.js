// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Moderazione dei messaggi: controlli semplici e veloci, senza regex
// complesse. Le regole arrivano dalle impostazioni dello streamer
// (dashboard): per ora l'unica regola è la lista di parole vietate.

// Accenti via, minuscolo: «Nàpoli» e «napoli» sono la stessa cosa per chi
// legge, e devono esserlo anche per il confronto. Vale per tutte e due le
// misure: prima le parole vietate guardavano il testo com'era e le parole da
// non dire lo guardavano senza accenti, cioe' la stessa idea misurata in due
// modi nello stesso file. Bastava un accento per passare da una parte e non
// dall'altra.
const SEGNI = /[\u0300-\u036f]/g;
const piatto = (s) => String(s || '').normalize('NFD').replace(SEGNI, '').toLowerCase();

/**
 * Controlla un messaggio contro le impostazioni del canale.
 * @param {string} text testo del messaggio da valutare
 * @param {object} settings impostazioni dello streamer
 *   (settings.paroleVietate: array di stringhe, default [])
 * @returns {{ok: true} | {ok: false, reason: string}}
 */
export function checkMessage(text, settings = {}) {
  const vietate = Array.isArray(settings?.paroleVietate) ? settings.paroleVietate : [];
  if (!vietate.length) return { ok: true };

  const testo = piatto(text);
  for (const parola of vietate) {
    const p = piatto(parola).trim();
    // confronto come sottostringa, case-insensitive: copre sia la parola
    // isolata sia i tentativi di "incollarla" ad altro testo
    if (p && testo.includes(p)) return { ok: false, reason: 'parola vietata: ' + p };
  }
  return { ok: true };
}

// Il richiamo a chi usa una parola vietata: nella lingua della chat, o la frase
// dello streamer ({user} diventa il nome). richiamoAttivo:false lo tace: il
// messaggio resta comunque senza risposta del bot.
export const RICHIAMO_BASE = {
  it: '@{user} evitiamo questo linguaggio qui 🙏',
  en: '@{user} let’s keep the language clean here 🙏',
  es: '@{user} cuidemos el lenguaje aquí 🙏',
};
export const RICHIAMO_MAX = 200;

export function fraseRichiamo(settings, lingua, nome) {
  if (settings?.richiamoAttivo === false) return null;
  const propria = String(settings?.richiamoVietate || '').replace(/\s+/g, ' ').trim().slice(0, RICHIAMO_MAX);
  const base = propria || RICHIAMO_BASE[lingua] || RICHIAMO_BASE.it;
  return base.replaceAll('{user}', nome).replaceAll('{utente}', nome);
}

// ------------------------------------------------------- risposte del bot

/**
 * Controlla una risposta che sta per dire IL BOT. Piu' severo di checkMessage:
 * oltre alle parole vietate del canale, blocca le parole che lo streamer ha
 * indicato come da non far mai uscire (il cognome, la citta', il nome della
 * scuola). Quelle non moderano nessuno: un utente che scrive il cognome dello
 * streamer non ha fatto niente di male. Per questo stanno in una funzione a
 * parte, che usa solo chi manda in chat le parole del bot.
 *
 * Il motivo del blocco NON contiene la parola: finisce nei log.
 *
 * @param {string} text la risposta che il bot vorrebbe mandare
 * @param {object} settings impostazioni dello streamer (settings.maiDire)
 * @returns {{ok: true} | {ok: false, reason: string}}
 */
export function checkRisposta(text, settings = {}) {
  const base = checkMessage(text, settings);
  if (!base.ok) return base;

  const mai = Array.isArray(settings?.maiDire) ? settings.maiDire : [];
  if (!mai.length) return { ok: true };

  const testo = piatto(text);
  for (const parola of mai) {
    const p = piatto(parola).trim();
    // sottostringa, come per le parole vietate: attaccarla ad altro testo non
    // la rende meno detta.
    if (p && testo.includes(p)) return { ok: false, reason: 'parola che non deve uscire' };
  }
  return { ok: true };
}
