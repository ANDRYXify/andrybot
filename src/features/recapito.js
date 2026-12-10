// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL RECAPITO DEGLI AVVISI: dove una notizia raggiunge una persona.
//
// Lo streamer ha due strade sue, scelte da lui: il Telegram privato (il bot
// suo che gli scrive in privato, se non l'ha spento) e la mail confermata dei
// rapporti. Un avviso parte su tutte e due quelle che ci sono, nella lingua del
// suo canale, e dice quali ha usato: chi chiama sa se la notizia e' arrivata o
// se resta solo nel pannello. L'amministratore e' uno streamer come gli altri:
// le sue strade sono le stesse, del primo login di ADMIN_LOGINS.
//
// Lo stesso avviso, nello stesso giorno, non parte due volte: chi chiama da'
// una `chiave` (per esempio l'id dell'evento di Stripe) e la ricordiamo.

import { tgConf, postaStreamer, statoVivo } from '../db.js';
import * as telegram from './telegram.js';
import * as posta from './posta.js';
import { linguaChat } from './lingua-canale.js';
import { config } from '../config.js';
import { makeLog } from '../logger.js';

const log = makeLog('recapito');
const LINGUE = ['it', 'en', 'es'];
const RICORDO_MS = 24 * 3600_000;
const MAX_RICORDI = 200;

export const tgPrivato = (login) => { const c = tgConf.get(login); return c?.token && c.owner_tg_id && (c.dm_modo || 'me') !== 'off' ? c : null; };
export const mailDi = (login) => { const p = postaStreamer.get(login); return p?.confermata && p.email && posta.attiva() ? p.email : ''; };
export const adminLogin = () => String(config.adminLogins?.[0] || '').toLowerCase();

// Un testo in tre lingue ({it,en,es}) o già scelto (stringa): quello della lingua giusta.
export function nellaLingua(t, lingua) {
  if (t == null) return '';
  if (typeof t === 'string') return t;
  return String(t[LINGUE.includes(lingua) ? lingua : 'it'] ?? t.it ?? '');
}

function giaDetto(login, chiave, ora) {
  if (!chiave) return false;
  const r = statoVivo.leggi(login, 'recapiti') || {};
  return Number(r[chiave]) > ora - RICORDO_MS;
}
function ricorda(login, chiave, ora) {
  if (!chiave) return;
  const r = statoVivo.leggi(login, 'recapiti') || {};
  r[chiave] = ora;
  const vive = Object.entries(r).filter(([, t]) => Number(t) > ora - RICORDO_MS).sort((a, b) => b[1] - a[1]).slice(0, MAX_RICORDI);
  statoVivo.scrivi(login, 'recapiti', Object.fromEntries(vive));
}

// Avvisa lo streamer. `oggetto` e `testo` sono testi semplici (niente HTML),
// in tre lingue o già scelti; `link` si aggiunge in fondo. Ritorna
// { telegram, mail, gia } — gia=true se quell'avviso era già partito.
export async function avvisaStreamer(login, { oggetto, testo, link = '', chiave = '' } = {}, { ora = Date.now() } = {}) {
  const l = String(login || '').toLowerCase();
  const esito = { telegram: false, mail: false, gia: false };
  if (!l) return esito;
  if (giaDetto(l, chiave, ora)) return { ...esito, gia: true };
  const lingua = linguaChat(l);
  const ogg = nellaLingua(oggetto, lingua).trim();
  const corpo = [nellaLingua(testo, lingua).trim(), link].filter(Boolean).join('\n\n');
  const tg = tgPrivato(l);
  if (tg) {
    esito.telegram = await telegram.inviaMessaggio(tg.token, tg.owner_tg_id, telegram.escHtml([ogg, corpo].filter(Boolean).join('\n\n')), { anteprima: false })
      .then((r) => { if (!r?.ok) log.warn(`#${l} avviso su Telegram:`, r?.errore || 'non partito'); return !!r?.ok; })
      .catch((e) => { log.warn(`#${l} avviso su Telegram:`, e?.message || e); return false; });
  }
  const m = mailDi(l);
  if (m) {
    esito.mail = await posta.invia({ a: m, oggetto: ogg || 'SocialBot', testo: corpo })
      .then(() => true).catch((e) => { log.warn(`#${l} avviso via mail:`, e?.message || e); return false; });
  }
  if (esito.telegram || esito.mail) ricorda(l, chiave, ora);
  return esito;
}

// Avvisa l'amministratore: stesse strade, sue.
export function avvisaAdmin(msg, opz) {
  const a = adminLogin();
  if (!a) return Promise.resolve({ telegram: false, mail: false, gia: false });
  return avvisaStreamer(a, msg, opz);
}
