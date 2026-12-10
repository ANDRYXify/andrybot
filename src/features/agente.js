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
// (strumentiPer) e ricontrolla quello che torna (comandiDa): il cervello propone,
// e una proposta che non sta nell'elenco di adesso, o che esce dai limiti scritti
// nell'elenco, non diventa un comando.
//
// I LIMITI DI UN ARGOMENTO SONO UNA STRINGA SOLA («testo, max 100», «numero 1-10»,
// «utente», «uno di a|b|c», con «facoltativo» se si puo' omettere). La stessa
// stringa va al cervello e qui si rilegge per controllare cio' che torna: quello
// che gli si dice e quello che si accetta non possono andare ognuno per conto suo.
import { streamers, commands, effects as effettiDb, modules as moduliDb } from '../db.js';
import { elenco as elencoPronti, puoUsare, LIVELLI } from './comandi-registro.js';
import { linguaChat } from './lingua-canale.js';
import { canaleHa } from './accesso.js';
import * as spotify from './spotify.js';

export const MAX_AZIONI = 2;
export const MAX_TESTO = 120;
export const MAX_SCELTI = 200;
const MAX_OFFERTI = 30;
const MAX_CONFERMA = 160;

const FONTI = ['suo', 'modulo', 'effetto', 'pronto'];   // in quest'ordine vince chi ha la stessa parola
const CHIAVE = /^(suo|modulo|effetto|pronto):[a-z0-9_\-àèéìòù]{1,40}$/;
const NOME = /^[A-Za-z0-9_-]{1,40}$/;
// I livelli dell'agente: quelli dei comandi, piu' «streamer» (solo chi possiede
// il canale). Lo streamer ne sceglie uno per strumento; vale il piu' alto fra il
// suo e quello del comando.
export const LIVELLI_AGENTE = [...LIVELLI, 'streamer'];
const CHI_CERVELLO = { tutti: 'tutti', sub: 'abbonati', vip: 'vip', mod: 'mod', streamer: 'streamer' };
const LIBERO = `testo, max ${MAX_TESTO}, facoltativo`;

export const DECISIONI_CHE_AGISCONO = ['rispondi'];
export const LINGUE_RISPOSTA = ['auto', 'it', 'en', 'es'];

// La riga che il bot scrive dopo un comando che di suo non ha detto niente: e'
// la conferma, ed e' vera per costruzione (il comando l'ha scritto davvero).
export const CONFERMA = {
  it: '{utente}, ho scritto {comando} per te.',
  en: '{utente}, I ran {comando} for you.',
  es: '{utente}, he escrito {comando} por ti.',
};

// «Solo le azioni che esistono»: un comando acceso che nel canale non puo'
// funzionare non si offre. !sr senza Spotify collegato tace (o dice che non e'
// attivo), e il cervello direbbe «ok, te la metto» per una canzone che non entra.
// Qui c'e' quello che serve, famiglia per famiglia, e cosa dire allo streamer.
const SERVE = {
  musica: (ch) => (canaleHa(ch, 'musica') && spotify.collegato(ch)) ? null
    : ['collega Spotify', 'connect Spotify', 'conecta Spotify'],
};

const parolaPulita = (p) => String(p || '').toLowerCase().replace(/^!/, '').trim();
const rango = (l) => LIVELLI_AGENTE.indexOf(l);
const piuAlto = (a, b) => (rango(a) >= rango(b) ? a : b);
const basta = (livello, msg) => (livello === 'streamer' ? !!msg?.isBroadcaster : puoUsare(livello, msg || {}));

// Il nome che il cervello vede: la parola del comando, senza accenti e con un
// «_» al posto di quello che il contratto non ammette.
export function nomeStrumento(parola) {
  const n = String(parola || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 40);
  return /[A-Za-z0-9]/.test(n) ? n : '';
}

function impostazioni(channel) {
  try { return streamers.get(channel)?.settings?.agente || {}; } catch { return {}; }
}

// ---- I limiti di un argomento ------------------------------------------------

// Da «testo, max 100, facoltativo» a { tipo, ..., facoltativo }. Una stringa che
// non si sa leggere e' null: chi la scrive (il registro, questo file) sbaglia, e
// un argomento senza limiti chiari non si offre.
export function leggiTipo(s) {
  const parti = String(s || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const facoltativo = parti.includes('facoltativo');
  const resto = parti.filter((x) => x !== 'facoltativo');
  const [base, ...altro] = resto;
  let t = null;
  if (base === 'testo') {
    const m = altro.length === 1 && /^max (\d{1,4})$/.exec(altro[0]);
    if (m && Number(m[1]) >= 1) t = { tipo: 'testo', max: Number(m[1]) };
  } else if (!altro.length) {
    const n = /^numero (-?\d{1,9})-(-?\d{1,9})$/.exec(base || '');
    const u = /^uno di (.+)$/.exec(base || '');
    if (n && Number(n[1]) <= Number(n[2])) t = { tipo: 'numero', min: Number(n[1]), max: Number(n[2]) };
    else if (base === 'utente') t = { tipo: 'utente' };
    else if (u) {
      const scelte = u[1].split('|').map((x) => x.trim()).filter(Boolean);
      if (scelte.length && scelte.every((x) => /^[\p{L}\p{N}_-]{1,30}$/u.test(x))) t = { tipo: 'scelta', scelte };
    }
  }
  return t ? { ...t, facoltativo } : null;
}

// Il valore che il cervello ha messo, com'entra nella riga del comando; null se
// esce dai limiti. Un valore fuori posto non si ripara: un argomento aggiustato e'
// un argomento che nessuno ha chiesto.
function valore(t, v) {
  if (t.tipo === 'testo') {
    if (typeof v !== 'string' || /[\u0000-\u001f\u007f]/.test(v)) return null;
    const s = v.trim();
    return s && [...s].length <= t.max ? s : null;
  }
  if (t.tipo === 'numero') {
    const n = typeof v === 'number' ? v : (typeof v === 'string' && /^-?\d{1,9}$/.test(v.trim()) ? Number(v) : NaN);
    return Number.isInteger(n) && n >= t.min && n <= t.max ? String(n) : null;
  }
  if (t.tipo === 'utente') {
    const m = typeof v === 'string' && /^@?([A-Za-z0-9_]{1,25})$/.exec(v.trim());
    return m ? '@' + m[1] : null;
  }
  if (t.tipo === 'scelta') {
    const s = typeof v === 'string' ? v.trim().toLowerCase() : '';
    const i = t.scelte.findIndex((x) => x.toLowerCase() === s);
    return i >= 0 ? t.scelte[i] : null;
  }
  return null;
}

// Gli argomenti di un'azione, gia' in fila per la riga del comando; null se uno
// solo non va: manca quando serve, esce dai limiti, o non era fra quelli offerti.
export function argomentiValidi(spec, dati) {
  if (dati !== undefined && dati !== null && (typeof dati !== 'object' || Array.isArray(dati))) return null;
  const d = dati || {};
  const nomi = Object.keys(spec || {});
  if (Object.keys(d).some((k) => !nomi.includes(k))) return null;
  const out = [];
  for (const k of nomi) {
    const t = leggiTipo(spec[k]);
    if (!t) return null;
    const v = d[k];
    if (v === undefined || v === null || v === '') {
      if (!t.facoltativo) return null;
      continue;
    }
    const x = valore(t, v);
    if (x === null) return null;
    out.push(x);
  }
  return out;
}

// ---- Cosa c'e' nel canale -----------------------------------------------------

// TUTTI i comandi del canale che l'agente potrebbe usare, uno per parola: quello
// che scatta davvero quando la si scrive. «Quello che ti sei costruito vince»
// (bot.js): un comando suo o un Modulo con la stessa parola di un comando pronto
// nasconde il pronto, e l'elenco mostra quello che risponderebbe.
//
// `cosa` comincia col verbo di quello che fa: il cervello la confronta con le
// parole del messaggio. `argomenti` sono i limiti, uno per nome.
export function catalogo(channel) {
  const lingua = Math.max(0, ['it', 'en', 'es'].indexOf(linguaChat(channel)));
  const V = (it, en, es) => [it, en, es][lingua];
  const voci = [];
  try {
    for (const c of commands.list(channel)) {
      const testo = String(c.response || '').replace(/\s+/g, ' ').trim();
      // un comando suo risponde con la sua frase e basta: non legge argomenti
      voci.push({ chiave: 'suo:' + c.name, fonte: 'suo', parola: parolaPulita(c.name), titolo: '!' + c.name,
        cosa: V('scrive in chat la frase del comando', 'writes the command\'s line in chat', 'escribe en el chat la frase del comando')
          + (testo ? ': «' + testo.slice(0, 120) + '»' : ''),
        chi: 'tutti', argomenti: {} });
    }
  } catch { /* nessun comando suo */ }
  try {
    for (const m of moduliDb.list(channel)) {
      if (!m.attivo || m.trigger?.tipo !== 'comando') continue;
      const parola = parolaPulita(m.trigger.comando);
      if (!parola) continue;
      const nome = String(m.nome || '!' + parola).slice(0, 80);
      voci.push({ chiave: 'modulo:' + m.id, fonte: 'modulo', parola, titolo: nome,
        cosa: V('fa partire il Modulo', 'starts the Module', 'pone en marcha el Módulo') + ' «' + nome + '»',
        chi: 'tutti', argomenti: { testo: LIBERO } });
    }
  } catch { /* nessun modulo */ }
  try {
    for (const e of effettiDb.list(channel)) {
      if (!e.attivo) continue;
      const parola = parolaPulita(e.comando);
      if (!parola) continue;
      voci.push({ chiave: 'effetto:' + parola, fonte: 'effetto', parola, titolo: '!' + parola,
        cosa: V('fa partire l\'effetto in scena', 'plays the on-screen effect', 'lanza el efecto en pantalla') + (e.tipo ? ' (' + e.tipo + ')' : ''),
        chi: LIVELLI.includes(e.tier) ? e.tier : 'tutti', argomenti: { testo: LIBERO } });
    }
  } catch { /* nessun effetto */ }
  try {
    for (const c of elencoPronti(channel)) {
      if (!c.vivo) continue;
      const cosa = String(c.cosa?.[lingua] || '').trim();
      let manca = null;
      try { manca = SERVE[c.modulo]?.(channel) || null; } catch { manca = ['non disponibile', 'not available', 'no disponible']; }
      voci.push({ chiave: 'pronto:' + c.id, fonte: 'pronto', parola: c.nomi[0], titolo: c.titolo?.[lingua] || c.nomi[0],
        cosa: cosa ? cosa[0].toLowerCase() + cosa.slice(1) : '', chi: c.chi,
        argomenti: c.argomenti || { testo: LIBERO }, ...(manca ? { manca: manca[lingua] } : {}) });
    }
  } catch { /* registro non leggibile */ }
  const viste = new Map();
  const nomi = new Set();
  for (const v of voci.sort((a, b) => FONTI.indexOf(a.fonte) - FONTI.indexOf(b.fonte))) {
    if (!v.parola || viste.has(v.parola) || !CHIAVE.test(v.chiave)) continue;
    const nome = nomeStrumento(v.parola);
    if (!NOME.test(nome) || nomi.has(nome)) continue;
    if (!Object.values(v.argomenti).every(leggiTipo)) continue;
    nomi.add(nome);
    viste.set(v.parola, { ...v, nome });
  }
  return [...viste.values()];
}

// ---- Andata --------------------------------------------------------------------

// Quello che si offre al cervello per QUESTA persona, adesso: agente acceso,
// comando spuntato, e un livello che la persona raggiunge — il piu' alto fra
// quello del comando e quello scelto dallo streamer per lo strumento. Il filtro
// del livello non e' l'unica sicurezza (la strada dei comandi ricontrolla): e'
// non proporre al cervello una cosa che finirebbe in un «e' riservato ai
// moderatori».
//
// La parola vera del comando resta attaccata alla voce ma fuori dal JSON
// (non enumerabile): al cervello va il contratto, al bot serve la parola.
export function strumentiPer(channel, msg) {
  const cfg = impostazioni(channel);
  if (cfg.attivo !== true) return [];
  const scelti = new Set(Array.isArray(cfg.comandi) ? cfg.comandi : []);
  if (!scelti.size) return [];
  const sceltiChi = cfg.chi && typeof cfg.chi === 'object' ? cfg.chi : {};
  const out = [];
  for (const v of catalogo(channel)) {
    if (!scelti.has(v.chiave) || v.manca) continue;
    const chi = piuAlto(LIVELLI.includes(v.chi) ? v.chi : 'tutti', LIVELLI_AGENTE.includes(sceltiChi[v.chiave]) ? sceltiChi[v.chiave] : 'tutti');
    if (!basta(chi, msg)) continue;
    const s = {
      nome: v.nome,
      descrizione: (v.cosa || v.titolo).slice(0, 220),
      argomenti: { ...v.argomenti },
      chi: CHI_CERVELLO[chi],
    };
    Object.defineProperty(s, 'parola', { value: v.parola, enumerable: false });
    out.push(s);
    if (out.length >= MAX_OFFERTI) break;
  }
  return out;
}

// Come lo streamer vuole che il cervello risponda nel suo canale. Solo i campi
// scelti: un campo che manca vale quello di base del cervello (2 frasi, la lingua
// del messaggio, puo' tacere, puo' chiedere).
export function preferenzeDi(channel) {
  const p = pulisciPreferenze(impostazioni(channel).preferenze);
  return Object.keys(p).length ? p : undefined;
}

// ---- Ritorno -------------------------------------------------------------------

// Da quello che il cervello ha proposto alle righe di comando da scrivere.
// `offerti` e' l'elenco che gli si era dato, `adesso` quello che vale ora per la
// stessa persona (lo streamer puo' aver spento uno strumento mentre il cervello
// pensava): un'azione passa solo se il suo nome sta in tutti e due con gli stessi
// limiti, e se i suoi argomenti stanno in quei limiti. Le azioni si fanno solo
// quando il cervello ha deciso di rispondere: con «chiedi» sta ancora capendo,
// con «passa» e «taci» non c'e' niente da fare.
export function comandiDa(azioni, offerti, adesso = offerti, decisione = 'rispondi') {
  if (decisione != null && !DECISIONI_CHE_AGISCONO.includes(decisione)) return [];
  if (!Array.isArray(azioni) || !Array.isArray(offerti) || !Array.isArray(adesso)) return [];
  const per = (elenco) => new Map(elenco.filter((s) => s && s.parola).map((s) => [s.nome, s]));
  const prima = per(offerti);
  const ora = per(adesso);
  const out = [];
  for (const a of azioni.slice(0, MAX_AZIONI)) {
    const nome = typeof a?.nome === 'string' ? a.nome.trim().replace(/^!/, '') : '';
    const s = ora.get(nome);
    const p = prima.get(nome);
    if (!s || !p || s.parola !== p.parola || JSON.stringify(s.argomenti) !== JSON.stringify(p.argomenti)) continue;
    const args = argomentiValidi(s.argomenti, a.argomenti);
    if (!args) continue;
    out.push(['!' + s.parola, ...args].join(' '));
  }
  return out;
}

// La frase di base, nella lingua della chat: il pannello la mostra come esempio.
export const confermaBase = (channel) => CONFERMA[linguaChat(channel)] || CONFERMA.it;

// La conferma del bot dopo un comando muto, nella frase dello streamer o nella
// nostra. I segnaposti sono due e soli: {utente} e {comando}.
export function confermaPer(channel, utente, comando) {
  const sua = String(impostazioni(channel).conferma || '').trim();
  return (sua || confermaBase(channel)).replaceAll('{utente}', '@' + String(utente || '').replace(/^@/, ''))
    .replaceAll('{comando}', String(comando || '')).slice(0, 300);
}

// ---- Dal pannello ------------------------------------------------------------

export function pulisciPreferenze(grezza) {
  const g = grezza && typeof grezza === 'object' ? grezza : {};
  const p = {};
  const f = Number(g.frasi);
  if (Number.isInteger(f) && f >= 1 && f <= 3) p.frasi = f;
  if (LINGUE_RISPOSTA.includes(g.lingua)) p.lingua = g.lingua;
  if (typeof g.taci === 'boolean') p.taci = g.taci;
  if (typeof g.chiedi === 'boolean') p.chiedi = g.chiedi;
  return p;
}

// Le impostazioni come arrivano dal pannello. Una chiave scritta male non entra;
// una di un comando che oggi non c'e' si', e non fa niente finche' quel comando
// non torna (lo streamer non perde la spunta perche' ha spento un Modulo per un
// giorno). Lo stesso per il livello scelto per uno strumento.
export function pulisci(grezza) {
  const g = grezza && typeof grezza === 'object' ? grezza : {};
  const comandi = Array.isArray(g.comandi)
    ? [...new Set(g.comandi.map((c) => String(c || '').toLowerCase().trim()).filter((c) => CHIAVE.test(c)))].slice(0, MAX_SCELTI)
    : [];
  const chi = {};
  if (g.chi && typeof g.chi === 'object') {
    for (const [k, v] of Object.entries(g.chi).slice(0, MAX_SCELTI)) {
      const c = String(k || '').toLowerCase().trim();
      if (CHIAVE.test(c) && LIVELLI_AGENTE.includes(v) && v !== 'tutti') chi[c] = v;
    }
  }
  const conferma = String(g.conferma || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, MAX_CONFERMA);
  return { attivo: g.attivo === true, comandi, chi, preferenze: pulisciPreferenze(g.preferenze), conferma };
}
