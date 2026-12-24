// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUELLO CHE ESCE DALLA CHAT ESCE DA TUTTI GLI SCHERMI (docs/SCUDO.md, «Tolto
// dalla chat, tolto dagli schermi»). Puro.
//
// Un messaggio cancellato, una pausa o un ban tolgono le righe dalla chat vera.
// Le stesse righe stanno anche sull'overlay, nello Studio, sul telefono e nella
// pagina Pew: qui c'e' la forma della notizia che li raggiunge tutti, e la
// regola che dice quali righe riguarda. Le pagine ne hanno la copia in
// web/public/flusso.js (SB_FLUSSO.tolta); un test le tiene uguali.
const COSE = new Set(['cancellato', 'timeout', 'ban', 'vuota']);
const pulito = (x) => String(x ?? '').trim();

// Senza un id, o senza sapere chi, non c'e' niente da togliere: null, invece di
// una notizia che toglierebbe tutto.
export function tolto({ piattaforma, tipo, id, user, userId, durata } = {}) {
  if (!COSE.has(tipo)) return null;
  const t = {
    tipo: 'chat_tolta', cosa: tipo,
    piattaforma: pulito(piattaforma).toLowerCase() || 'twitch',
    id: pulito(id), chi: pulito(user).toLowerCase(), uid: pulito(userId),
    durata: Math.max(0, Math.round(Number(durata) || 0)),
  };
  if (tipo === 'cancellato' ? !t.id : tipo !== 'vuota' && !t.chi && !t.uid) return null;
  return t;
}

// Il nome non basta (su Kick la moderazione parla per numeri), e il numero non
// c'e' sempre: vale quello dei due che si conosce, mai due vuoti uguali.
export function riguarda(t, { da, mid, chi, uid } = {}) {
  if ((da || 'twitch') !== t.piattaforma) return false;
  if (t.cosa === 'vuota') return true;
  if (t.cosa === 'cancellato') return !!t.id && mid === t.id;
  return (!!t.uid && uid === t.uid) || (!!t.chi && chi === t.chi);
}

// Come si riconosce una riga di chat, da mandare insieme al testo.
export const segnoDi = (msg) => ({ mid: pulito(msg?.id), chi: pulito(msg?.user).toLowerCase(), uid: pulito(msg?.userId) });
