// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// CHI E' APPENA ARRIVATO IN CHAT. Lo chiedono in due: lo scudo, che di uno
// sconosciuto legge il discorso intero e non la frase sola (docs/SCUDO.md, «Il
// bot dei consigli»), e l'overlay, che lo fa aspettare un momento prima di
// mostrarlo a tutti (docs/OVERLAY.md, «Prima di finire in onda»).
//
// Nuovo e' chi ha scritto qui per la prima volta nelle ultime ventiquattr'ore e
// non e' ancora arrivato a dieci righe: dopo dieci righe normali non e' piu' uno
// sconosciuto. Twitch dice da solo qual e' la prima riga; altrove vale la
// memoria della chat, chiesta una volta per persona. Mod, VIP, abbonati e
// streamer non sono mai nuovi.
//
// In memoria: dopo un riavvio chi era nuovo passa per uno di casa, che e' lo
// sbaglio che non fa danno a nessuno.
export const NUOVO_MS = 24 * 3600_000;
export const DI_CASA = 10;
const TAGLIA = 4000;
const RIGA_MAX = 500;

const nuovi = new Map();   // 'canale|piattaforma|nome' → { da, righe: [{ testo, id }] }
const visti = new Set();   // chi, fuori da Twitch, ha gia' scritto: non si richiede
const norm = (x) => String(x || '').trim().toLowerCase();
const chiaveDi = (channel, piattaforma, user) => norm(channel) + '|' + (norm(piattaforma) || 'twitch') + '|' + norm(user);

function dimagrisci(m) {
  if (m.size <= TAGLIA) return;
  let n = m.size - TAGLIA * 0.8;
  for (const k of m.keys()) { m.delete(k); if (--n <= 0) break; }
}

const DI_CASA_GIA = Object.freeze({ nuovo: false, prima: Object.freeze([]) });

// → { nuovo, prima: le sue righe di prima, [{ testo, id }] }
// `scriveva(channel, user)`: ha gia' scritto qui? Lo sa la memoria della chat.
export function segna(msg, { ora = Date.now(), scriveva = () => true } = {}) {
  const k = chiaveDi(msg?.channel, msg?.piattaforma, msg?.user);
  if (!norm(msg?.channel) || !norm(msg?.user)) return DI_CASA_GIA;
  if (msg.isSelf || msg.isBroadcaster || msg.isMod || msg.isVip || msg.isSub) { nuovi.delete(k); return DI_CASA_GIA; }
  let v = nuovi.get(k);
  if (!v) {
    const twitch = (norm(msg.piattaforma) || 'twitch') === 'twitch';
    let primo = msg.isFirst === true;
    if (!twitch && !visti.has(k)) { primo = !scriveva(norm(msg.channel), norm(msg.user)); visti.add(k); dimagrisci(visti); }
    if (!primo) return DI_CASA_GIA;
    v = { da: ora, righe: [] };
    nuovi.set(k, v); dimagrisci(nuovi);
  }
  if (ora - v.da > NUOVO_MS || v.righe.length >= DI_CASA) { nuovi.delete(k); return DI_CASA_GIA; }
  const prima = [...v.righe];
  v.righe.push({ testo: String(msg.text || '').slice(0, RIGA_MAX), id: String(msg.id || '') });
  return { nuovo: true, prima };
}

// Bannato: se torna ha gia' scritto, e per Twitch non e' la prima volta.
export const scorda = (channel, piattaforma, user) => { nuovi.delete(chiaveDi(channel, piattaforma, user)); };
export function _azzera() { nuovi.clear(); visti.clear(); }
