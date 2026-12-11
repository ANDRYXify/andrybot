// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I DATI DI UNO SPETTATORE: vederli, scaricarli, cancellarli (/miei-dati).
//
// Lo spettatore entra con Twitch o con Kick, e da li' si sa chi e': la
// piattaforma, l'id e il login. Ogni tabella lo chiama a modo suo, e il modo e'
// scritto qui, tabella per tabella (CHIAVI): il login, la «persona» dei Pew e
// dei walk-on (l'id su Twitch, k:<id> su Kick), la coppia piattaforma:id degli
// arrivi e dei follow, i nomi dei presenti. Si tocca solo la colonna scritta,
// solo con le chiavi di quel tipo: niente regole a indovinare.
//
// CANCELLARE vuol dire togliere le righe. Fanno eccezione le righe che sono
// anche dello streamer — un ordine del negozio da consegnare, un colpo pagato —
// che restano senza il nome (ANONIMIZZA). Le tabelle con una colonna «di
// persona» che qui non si toccano hanno il loro perche' in NEGATE: una prova
// pretende che ogni tabella di quel genere stia in uno dei due elenchi.
import { db } from '../db.js';

export const CHIAVI = {
  login: (c) => [c.login],
  persona: (c) => [c.p === 'kick' ? 'k:' + c.id : c.id],
  pid: (c) => [`${c.p}:${c.id}`, `${c.p}:${c.login}`],
  presenti: (c) => [`${c.p}:${c.id}`, `${c.p}:@${c.login}`],
};

// tabella → { col, chiave, anonimizza? (colonne da svuotare invece di togliere la riga) }
export const TABELLE = {
  points: { col: 'user', chiave: 'login' },
  monete_lotti: { col: 'user', chiave: 'login' },
  monete_mov: { col: 'user', chiave: 'login' },
  messages: { col: 'user', chiave: 'login' },
  presenze: { col: 'user', chiave: 'login' },
  watchtime: { col: 'user', chiave: 'login' },
  user_memories: { col: 'user', chiave: 'login' },
  friends: { col: 'user', chiave: 'login' },
  arena_emote: { col: 'user', chiave: 'login' },
  vips: { col: 'user', chiave: 'login' },
  negozio_borsa: { col: 'user', chiave: 'login' },
  negozio_bozze: { col: 'user', chiave: 'login' },
  negozio_acquisti: { col: 'user', chiave: 'login', anonimizza: { user: '', display: '' } },
  discord_link: { col: 'login', chiave: 'login' },
  walkon: { col: 'persona', chiave: 'persona' },
  walkon_entrate: { col: 'persona', chiave: 'persona' },
  walkon_posta: { col: 'persona', chiave: 'persona' },
  walkon_registro: { col: 'persona', chiave: 'persona' },
  pew_bit: { col: 'chi', chiave: 'persona' },
  pew_bit_lotti: { col: 'chi', chiave: 'persona' },
  pew_bit_mov: { col: 'chi', chiave: 'persona' },
  pew_serie: { col: 'chi', chiave: 'persona' },
  pew_zaino: { col: 'chi', chiave: 'persona' },
  colpi: { col: 'spettatore', chiave: 'persona', anonimizza: { spettatore: '' } },
  seguiti: { col: 'chi', chiave: 'pid' },
  arrivi: { col: 'chi', chiave: 'pid' },
  presenti: { col: 'chi', chiave: 'presenti' },
};

export const NEGATE = {
  accessi: 'chi e\' l\'amministratore che ha deciso, non uno spettatore',
  accessi_storia: 'chi e\' l\'amministratore che ha deciso, non uno spettatore',
  dcserver_giri: 'chi e\' lo streamer o un suo moderatore che ha sistemato il server Discord',
  effects: 'l\'autore e\' chi ha fatto l\'effetto per il canale: e\' contenuto dello streamer',
  quotes: 'le citazioni le salva il canale come suo contenuto; chi vuole togliere una sua frase lo chiede allo streamer',
  morti_schede: 'le schede dei giochi: autore e versione sono di chi le scrive, non di chi gioca',
  subathon_righe: 'il conto del tempo della subathon dello streamer: toglierne una riga cambierebbe il suo totale',
  follower_elenco: 'l\'elenco dei follower lo rifa\' Twitch a ogni giro: toglierlo qui non servirebbe, si smette di seguire da Twitch',
  ingresso_aiuti: 'le richieste di aiuto per entrare sono di chi ha un conto, non degli spettatori',
  streamers: 'i conti degli streamer: si cancellano dal pannello',
  tokens: 'gli accessi degli streamer alle piattaforme: si cancellano dal pannello',
  seventv_tokens: 'il collegamento 7TV dello streamer',
  tiktok_tokens: 'il collegamento TikTok dello streamer',
  telegram_login: 'l\'accesso con Telegram degli streamer',
  tg_membri: 'i membri del gruppo Telegram: la chiave e\' l\'id di Telegram, che da Twitch o Kick non si sa',
};

// GLI STATI VIVI CON DENTRO DEGLI SPETTATORI: liste { voci: [...] } per canale.
// Per ognuna, come si riconosce una voce di questa persona.
export const STATI = {
  'per-conto': (v, c) => String(v?.chi || '').toLowerCase() === c.login,      // features/per-conto.js
  'sr-richieste': (v, c) => String(v?.user || '').toLowerCase() === c.login,  // songrequest.js, !coda e !annulla
};
const righeStati = (chiave) => db.prepare('SELECT channel, dato FROM stato_vivo WHERE chiave=?').all(chiave);
const vociDi = (r) => { try { const d = JSON.parse(r.dato); return Array.isArray(d?.voci) ? d.voci : []; } catch { return []; } };

// Le colonne che fanno di una tabella una tabella «di persona».
export const COLONNE_PERSONA = ['user', 'utente', 'persona', 'spettatore', 'chi', 'autore', 'user_id', 'username', 'da'];
const COLONNE_SEGRETE = /^(access_token|refresh_token|secret|password|token|apikey|api_key|busta|impronta|segreto)$/i;

const esiste = (t) => !!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(t);
const colonneDi = (t) => db.pragma(`table_info(${t})`).map((c) => c.name);

export function chiDa({ p, id, login }) {
  const pp = p === 'kick' ? 'kick' : 'twitch';
  const i = String(id || '').trim(), l = String(login || '').trim().toLowerCase();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(i) || !/^[a-z0-9_.-]{1,40}$/.test(l)) return null;
  return { p: pp, id: i, login: l };
}

function chiaviPer(chi, tab) {
  return [...new Set(CHIAVI[tab.chiave](chi).filter(Boolean))];
}

// Le righe di questa persona, tabella per tabella (senza colonne segrete).
export function leggi(chi, { limite = 5000 } = {}) {
  const out = {};
  for (const [t, tab] of Object.entries(TABELLE)) {
    if (!esiste(t)) continue;
    const ch = chiaviPer(chi, tab);
    const tieni = colonneDi(t).filter((c) => !COLONNE_SEGRETE.test(c));
    const righe = db.prepare(`SELECT ${tieni.map((c) => `"${c}"`).join(', ')} FROM "${t}" WHERE "${tab.col}" IN (${ch.map(() => '?').join(',')}) LIMIT ?`).all(...ch, limite);
    if (righe.length) out[t] = righe;
  }
  for (const [k, suo] of Object.entries(STATI)) {
    const righe = righeStati(k).flatMap((r) => vociDi(r).filter((v) => suo(v, chi)).map((v) => ({ channel: r.channel, ...v })));
    if (righe.length) out['stato:' + k] = righe;
  }
  return out;
}

// Il riepilogo per la pagina: quante righe e in quali canali.
export function riepilogo(chi) {
  const out = [];
  for (const [t, righe] of Object.entries(leggi(chi, { limite: 100_000 }))) {
    const canali = [...new Set(righe.map((r) => r.channel || r.login).filter(Boolean))].sort();
    out.push({ tabella: t, righe: righe.length, canali: canali.slice(0, 50) });
  }
  return out;
}

// Toglie (o svuota del nome) tutto quello che e' di questa persona. In una
// transazione: o tutto, o niente.
export function cancella(chi) {
  const fatto = {};
  db.transaction(() => {
    for (const [t, tab] of Object.entries(TABELLE)) {
      if (!esiste(t)) continue;
      const ch = chiaviPer(chi, tab);
      const dove = `"${tab.col}" IN (${ch.map(() => '?').join(',')})`;
      const r = tab.anonimizza
        ? db.prepare(`UPDATE "${t}" SET ${Object.keys(tab.anonimizza).map((c) => `"${c}"=?`).join(', ')} WHERE ${dove}`).run(...Object.values(tab.anonimizza), ...ch)
        : db.prepare(`DELETE FROM "${t}" WHERE ${dove}`).run(...ch);
      if (r.changes) fatto[t] = r.changes;
    }
    for (const [k, suo] of Object.entries(STATI)) {
      for (const r of righeStati(k)) {
        const voci = vociDi(r);
        const resta = voci.filter((v) => !suo(v, chi));
        if (resta.length === voci.length) continue;
        db.prepare('UPDATE stato_vivo SET dato=? WHERE channel=? AND chiave=?').run(JSON.stringify({ voci: resta }), r.channel, k);
        fatto['stato:' + k] = (fatto['stato:' + k] || 0) + voci.length - resta.length;
      }
    }
  })();
  return fatto;
}

export function esporta(chi) {
  return {
    formato: 1,
    chi: { piattaforma: chi.p, id: chi.id, login: chi.login },
    generato: new Date().toISOString(),
    nota: 'I tuoi dati in SocialBot, in tutti i canali in cui sei passato. Non contiene i messaggi di altre persone.',
    dati: leggi(chi),
  };
}
