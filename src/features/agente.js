// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL BOT CHE AGISCE (docs/AGENTE.md).
//
// Un'azione dell'agente e' un comando «!» del canale scritto dal bot al posto di
// chi ha chiesto. Qui si decide QUALI comandi: quelli che lo streamer ha
// spuntato, fra quelli che quella persona potrebbe scrivere da se'. Se poi la
// persona puo' davvero, lo decide la strada dei comandi quando lo esegue: e' la
// stessa di un comando scritto a mano, e qui non se ne scrive una copia.
//
// Questo file non esegue niente. Prepara l'elenco da offrire al cervello
// (strumentiPer) e filtra quello che torna (comandiDa): il cervello propone, e
// una proposta che non sta nell'elenco di adesso non diventa un comando.
import { streamers, commands, effects as effettiDb, modules as moduliDb } from '../db.js';
import { elenco as elencoPronti, puoUsare, LIVELLI } from './comandi-registro.js';
import { linguaChat } from './lingua-canale.js';

export const MAX_AZIONI = 2;
export const MAX_ARGOMENTI = 120;
export const MAX_SCELTI = 200;
const MAX_OFFERTI = 30;

const FONTI = ['suo', 'modulo', 'effetto', 'pronto'];   // in quest'ordine vince chi ha la stessa parola
const CHIAVE = /^(suo|modulo|effetto|pronto):[a-z0-9_\-àèéìòù]{1,40}$/;
const CHI_CERVELLO = { tutti: 'tutti', sub: 'abbonati', vip: 'vip', mod: 'mod' };

const parolaPulita = (p) => String(p || '').toLowerCase().replace(/^!/, '').trim();

function impostazioni(channel) {
  try { return streamers.get(channel)?.settings?.agente || {}; } catch { return {}; }
}

// TUTTI i comandi del canale che l'agente potrebbe usare, uno per parola: quello
// che scatta davvero quando la si scrive. «Quello che ti sei costruito vince»
// (bot.js): un comando suo o un Modulo con la stessa parola di un comando pronto
// nasconde il pronto, e l'elenco mostra quello che risponderebbe.
export function catalogo(channel) {
  const lingua = Math.max(0, ['it', 'en', 'es'].indexOf(linguaChat(channel)));
  const voci = [];
  try {
    for (const c of commands.list(channel)) {
      const testo = String(c.response || '').replace(/\s+/g, ' ').trim();
      voci.push({ chiave: 'suo:' + c.name, fonte: 'suo', parola: parolaPulita(c.name), titolo: '!' + c.name,
        cosa: testo.slice(0, 140), chi: 'tutti' });
    }
  } catch { /* nessun comando suo */ }
  try {
    for (const m of moduliDb.list(channel)) {
      if (!m.attivo || m.trigger?.tipo !== 'comando') continue;
      const parola = parolaPulita(m.trigger.comando);
      if (!parola) continue;
      voci.push({ chiave: 'modulo:' + m.id, fonte: 'modulo', parola, titolo: String(m.nome || '!' + parola).slice(0, 80),
        cosa: '', chi: 'tutti' });
    }
  } catch { /* nessun modulo */ }
  try {
    for (const e of effettiDb.list(channel)) {
      if (!e.attivo) continue;
      const parola = parolaPulita(e.comando);
      if (!parola) continue;
      voci.push({ chiave: 'effetto:' + parola, fonte: 'effetto', parola, titolo: '!' + parola,
        cosa: String(e.tipo || ''), chi: LIVELLI.includes(e.tier) ? e.tier : 'tutti' });
    }
  } catch { /* nessun effetto */ }
  try {
    for (const c of elencoPronti(channel)) {
      if (!c.vivo) continue;
      voci.push({ chiave: 'pronto:' + c.id, fonte: 'pronto', parola: c.nomi[0], titolo: c.titolo?.[lingua] || c.nomi[0],
        cosa: c.cosa?.[lingua] || '', chi: c.chi });
    }
  } catch { /* registro non leggibile */ }
  const viste = new Map();
  for (const v of voci.sort((a, b) => FONTI.indexOf(a.fonte) - FONTI.indexOf(b.fonte))) {
    if (v.parola && !viste.has(v.parola) && CHIAVE.test(v.chiave)) viste.set(v.parola, v);
  }
  return [...viste.values()];
}

// Quello che si offre al cervello per QUESTA persona, adesso: agente acceso,
// comando spuntato, e un livello che la persona raggiunge. L'ultimo filtro non e'
// la sicurezza (quella sta nella strada dei comandi): e' non proporre al
// cervello una cosa che finirebbe in un «e' riservato ai moderatori».
export function strumentiPer(channel, msg) {
  const cfg = impostazioni(channel);
  if (cfg.attivo !== true) return [];
  const scelti = new Set(Array.isArray(cfg.comandi) ? cfg.comandi : []);
  if (!scelti.size) return [];
  return catalogo(channel)
    .filter((v) => scelti.has(v.chiave) && puoUsare(v.chi, msg || {}))
    .slice(0, MAX_OFFERTI)
    .map((v) => ({
      nome: v.parola,
      descrizione: [v.titolo, v.cosa].filter(Boolean).join(': ').slice(0, 220),
      argomenti: { testo: `facoltativo, una riga, al massimo ${MAX_ARGOMENTI} caratteri` },
      chi: CHI_CERVELLO[v.chi] || 'tutti',
    }));
}

// Da quello che il cervello ha proposto ai comandi da scrivere, gia' pronti.
// `offerti` e' l'elenco che gli si era dato: un nome che li' non c'era non passa,
// anche se esiste. Gli argomenti diventano il resto della riga del comando, e una
// riga e' una riga: con un a capo o un carattere di controllo la proposta si
// scarta intera, non si «aggiusta» — un argomento riparato e' un argomento che
// nessuno ha chiesto.
export function comandiDa(azioni, offerti) {
  if (!Array.isArray(azioni) || !Array.isArray(offerti) || !offerti.length) return [];
  const nomi = new Set(offerti.map((s) => s.nome));
  const out = [];
  for (const a of azioni) {
    if (out.length >= MAX_AZIONI) break;
    const nome = parolaPulita(a?.nome);
    if (!nomi.has(nome)) continue;
    const grezzi = a?.argomenti;
    const arg = typeof grezzi === 'string' ? grezzi
      : (grezzi && typeof grezzi === 'object' && typeof grezzi.testo === 'string') ? grezzi.testo : '';
    if (/[\u0000-\u001f\u007f]/.test(arg)) continue;
    const resto = arg.trim();
    if (resto.length > MAX_ARGOMENTI) continue;
    out.push('!' + nome + (resto ? ' ' + resto : ''));
  }
  return out;
}

// Le impostazioni come arrivano dal pannello: acceso o no, e le chiavi spuntate.
// Una chiave scritta male non entra; una di un comando che oggi non c'e' si', e
// non fa niente finche' quel comando non torna (lo streamer non perde la spunta
// perche' ha spento un Modulo per un giorno).
export function pulisci(grezza) {
  const g = grezza && typeof grezza === 'object' ? grezza : {};
  const comandi = Array.isArray(g.comandi)
    ? [...new Set(g.comandi.map((c) => String(c || '').toLowerCase().trim()).filter((c) => CHIAVE.test(c)))].slice(0, MAX_SCELTI)
    : [];
  return { attivo: g.attivo === true, comandi };
}
