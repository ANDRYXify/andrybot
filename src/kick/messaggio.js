// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// DA EVENTO KICK A MESSAGGIO DEL BOT.
//
// L'idea che tiene in piedi tutto il multipiattaforma: il bot non deve sapere
// da dove arriva un messaggio. Comandi, moduli, antispam, punti, ore guardate,
// memoria — tutto legge la STESSA forma. Se un messaggio di Kick entra con
// quella forma, tutte le funzioni che già esistono funzionano il primo giorno,
// senza toccarle.
//
// Quindi qui non c'è logica di prodotto: c'è una traduzione, e basta. È pura,
// così si prova senza rete e senza Kick.

// I "badge" di Kick che contano per i permessi. Su Kick il proprietario del
// canale ha il badge `broadcaster`; i moderatori `moderator`; gli abbonati
// `subscriber`; `og` e `vip` sono i riconoscimenti del canale.
const distintivi = (sender) => new Set(
  (sender?.identity?.badges || []).map((b) => String(b?.type || b || '').toLowerCase()).filter(Boolean),
);

// LE EMOTE DI KICK. Kick le scrive nel testo come `[emote:ID:NOME]`: lasciate
// cosi', la chat a schermo mostrava il codice, l'antispam contava le parentesi
// come simboli e la lunghezza come testo, e la memoria della chat ricordava
// codici invece di parole. Si fa come Twitch: nel testo resta il NOME (quello
// che la persona ha scelto), e le emote viaggiano a parte, nel tag
// `kick-emote` («id:nome,id:nome»), da cui l'overlay ricava l'immagine. Un
// nome solo una volta: a schermo conta che nome porta a quale immagine.
const EMOTE_KICK = /\[emote:(\d{1,20}):(\w{1,100})\]/g;
export function senzaCodiciEmote(testo) {
  const emote = new Map();
  const pulito = String(testo ?? '').replace(EMOTE_KICK, (_, id, nome) => {
    if (!emote.has(nome)) emote.set(nome, id);
    return nome;
  });
  return { testo: pulito, emote: [...emote].map(([nome, id]) => `${id}:${nome}`).join(',') };
}

// `canale` è il login con cui lo streamer è registrato DA NOI: le funzioni del
// bot ragionano per canale nostro, non per id di piattaforma.
export function daChatMessage(payload, { canale, loginBot = '' } = {}) {
  const p = payload || {};
  const { testo, emote } = senzaCodiciEmote(p.content);
  const sender = p.sender || {};
  const utente = String(sender.username || '').toLowerCase();
  if (!canale || !utente || !testo) return null;

  const b = distintivi(sender);
  const isBroadcaster = b.has('broadcaster')
    || (p.broadcaster?.user_id != null && String(p.broadcaster.user_id) === String(sender.user_id ?? ''));

  return {
    piattaforma: 'kick',
    channel: String(canale).toLowerCase(),
    user: utente,
    display: String(sender.username || utente),
    text: testo,
    id: String(p.message_id || ''),
    userId: String(sender.user_id ?? ''),
    isMod: b.has('moderator') || isBroadcaster,
    isBroadcaster,
    isSub: b.has('subscriber') || b.has('founder'),
    isVip: b.has('vip') || b.has('og'),
    isSelf: !!loginBot && utente === String(loginBot).toLowerCase(),
    // Su Kick non ci sono i "tag" di Twitch: si tiene il grezzo utile, mai tutto
    // il payload (finirebbe nella memoria della chat e nei log).
    tags: {
      'kick-badges': [...b].join(','),
      'kick-colore': String(sender.identity?.username_color || ''),
      'kick-emote': emote,
      'kick-risposta-a': String(p.replies_to?.message_id || ''),
    },
  };
}

// Gli altri eventi diventano la stessa forma che il bot usa per gli eventi
// Twitch (seguito, abbonamento, regalo): così alert, moduli e notifiche non
// devono sapere da dove arrivano.
export function daEvento(tipo, payload, { canale, id: idEvento = '' } = {}) {
  const p = payload || {};
  const chi = String(p.follower?.username || p.subscriber?.username || p.gifter?.username || p.sender?.username || p.redeemer?.username || p.user?.username || '');
  // l'id di Kick della persona: serve a chi modera su Kick (un timeout da un
  // modulo); un regalo anonimo non ce l'ha
  const id = p.follower?.user_id ?? p.subscriber?.user_id ?? p.gifter?.user_id ?? p.sender?.user_id ?? p.redeemer?.user_id ?? p.user?.user_id;
  // l'id del messaggio di Kick: chi conta denaro (i Kicks da spendere) lo usa
  // come riferimento, cosi' lo stesso evento non conta due volte nemmeno dopo un riavvio
  const base = { piattaforma: 'kick', channel: String(canale || '').toLowerCase(), utente: chi, ...(id != null ? { utenteId: String(id) } : {}), ...(idEvento ? { idEvento: String(idEvento).slice(0, 120) } : {}) };
  switch (tipo) {
    case 'channel.followed':
      return { ...base, tipo: 'seguito' };
    case 'channel.subscription.new':
      return { ...base, tipo: 'abbonamento', mesi: 1 };
    case 'channel.subscription.renewal':
      return { ...base, tipo: 'abbonamento', mesi: Math.max(1, Number(p.duration) || 1) };
    case 'channel.subscription.gifts':
      return { ...base, tipo: 'regali', quanti: Math.max(1, (p.giftees || []).length || Number(p.quantity) || 1) };
    // l'inizio vero della diretta: e' anche il suo nome, per non annunciarla
    // due volte quando la vede anche il giro (bot.js, _setLiveAltrove)
    // I KICKS: il sostegno di Kick. Non sono Bit e non si sommano ai Bit
    // (docs/PIATTAFORME.md, «I Kicks»): hanno un tipo loro, dappertutto.
    case 'kicks.gifted':
      return { ...base, tipo: 'kicks', quanti: Math.max(0, Math.floor(Number(p.gift?.amount) || 0)), messaggio: String(p.gift?.message || '').slice(0, 300) };
    // UN RISCATTO DI UN PREMIO DEL CANALE. Kick manda lo stesso evento quando
    // nasce e a ogni cambio di stato: quale sia la nascita lo decide il bot
    // (kick/riscatti.js), qui si dice solo cosa e' arrivato.
    case 'channel.reward.redemption.updated':
      if (!p.id || !p.reward?.id) return null;
      return {
        ...base, tipo: 'riscatto',
        riscatto: {
          id: String(p.id), stato: String(p.status || ''),
          testo: String(p.user_input || '').slice(0, 500),
          premio: { id: String(p.reward.id), titolo: String(p.reward.title || '').slice(0, 100), costo: Math.max(0, Number(p.reward.cost) || 0), descrizione: String(p.reward.description || '').slice(0, 200) },
        },
      };
    // titolo e categoria cambiati: la stessa vista che il giro rilegge ogni due
    // minuti, subito (bot.js, _vistaKick)
    case 'livestream.metadata.updated':
      return { ...base, tipo: 'metadati', titolo: String(p.metadata?.title || ''), categoria: String(p.metadata?.category?.name || '') };
    case 'livestream.status.updated':
      return { ...base, tipo: p.is_live ? 'live' : 'fine-live', titolo: String(p.title || ''), inizio: p.is_live ? (Date.parse(String(p.started_at || '')) || 0) : 0 };
    // bando o pausa, chiunque l'abbia dato: con la scadenza e' una pausa
    case 'moderation.banned': {
      const b = p.banned_user || {}, m = p.metadata || {};
      const fine = Date.parse(String(m.expires_at || '')), da = Date.parse(String(m.created_at || ''));
      return {
        ...base, tipo: 'tolto', utente: String(b.username || ''), utenteId: String(b.user_id ?? ''),
        cosa: fine ? 'timeout' : 'ban', durata: fine && da && fine > da ? Math.round((fine - da) / 1000) : 0,
      };
    }
    default:
      return null;
  }
}
