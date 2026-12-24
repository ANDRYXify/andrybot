// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ATTIVITA' DEL CANALE, per lo Studio (docs/DIRETTA.md, «I pannelli di chi sta
// in onda»): chi ha seguito, si e' abbonato, ha lanciato bit, fatto un raid o
// donato, dal piu' recente. Non e' un registro nuovo: gli eventi li scrive gia'
// il bot fra i messaggi, le donazioni stanno nel loro registro.
import { db, registroDonazioni } from '../db.js';

const GIORNI = 3, TETTO = 60;
const n = (v) => Math.max(0, Math.round(Number(v) || 0));
const nome = (d, ...altri) => String([d.user_name, d.user_login, ...altri].find(Boolean) || '').slice(0, 60);

// Un evento come si legge nell'elenco, o null se non e' una riga. Ogni
// abbonamento regalato arriva anche da solo (is_gift): si mostra la raffica,
// che dice chi l'ha fatta.
export function voceDa(tipo, d = {}) {
  const v = (cosa, quanto = 0, extra = {}) => ({ cosa, chi: d.is_anonymous ? '' : nome(d), quanto: n(quanto), ...(d.piattaforma && d.piattaforma !== 'twitch' ? { da: String(d.piattaforma).slice(0, 12) } : {}), ...extra });
  const testo = (x) => String(x || '').slice(0, 200);
  switch (tipo) {
    case 'channel.follow': return v('follow');
    case 'channel.subscribe': return d.is_gift ? null : v('sub', 1);
    case 'channel.subscription.message': return v('sub', d.cumulative_months ?? d.duration_months ?? 1, { testo: testo(d.message?.text ?? d.message) });
    case 'channel.subscription.gift': return v('regalo', d.total || 1);
    case 'channel.cheer': return v('bit', d.bits, { testo: testo(d.message) });
    case 'kicks.gifted': return v('kicks', d.kicks, { testo: testo(d.message) });
    case 'channel.raid': return { ...v('raid', d.viewers), chi: nome({}, d.from_broadcaster_user_name, d.from_broadcaster_user_login) };
    default: return null;
  }
}

function leggi(riga) {
  const t = String(riga?.text || ''), i = t.indexOf(' ');
  let dati = {};
  try { dati = JSON.parse(t.slice(i + 1)) || {}; } catch { /* troppo lunga: resta il tipo */ }
  return { tipo: i > 0 ? t.slice(0, i) : t, dati };
}

// `donazioni`: solo per il proprietario. Un moderatore vede il resto.
export function elenco(login, { ora = Date.now(), donazioni = false } = {}) {
  const ch = String(login || '').toLowerCase(), da = ora - GIORNI * 864e5;
  const voci = db.prepare("SELECT id, ts, text FROM messages WHERE channel=? AND ts>=? AND user='[evento]' ORDER BY ts DESC, id DESC LIMIT 400").all(ch, da)
    .map((r) => { const e = leggi(r), v = voceDa(e.tipo, e.dati); return v && { id: 'e' + r.id, ts: Number(r.ts) || 0, ...v }; }).filter(Boolean);
  if (donazioni) for (const r of registroDonazioni.elenco(ch, { n: TETTO })) {
    if (r.pagata_at >= da && !r.rimborsata_at) voci.push({ id: 'd' + r.id, ts: r.pagata_at, cosa: 'dono', chi: r.nome || '', quanto: r.importo / 100, valuta: r.valuta, testo: r.messaggio || '' });
  }
  return voci.sort((a, b) => b.ts - a.ts).slice(0, TETTO);
}

// L'evento di quel canale dietro a una voce, per rimandarne l'avviso.
export function evento(login, id) {
  const m = /^e(\d{1,15})$/.exec(String(id || ''));
  const r = m && db.prepare("SELECT text FROM messages WHERE id=? AND channel=? AND user='[evento]'").get(Number(m[1]), String(login || '').toLowerCase());
  return r ? leggi(r) : null;
}
