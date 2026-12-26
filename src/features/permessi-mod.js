// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// COSA PUO' FARE UN MODERATORE (docs/MODERATORI.md, «I permessi»).
//
// Lo decide chi ha il canale, persona per persona, area per area. Tre gradini:
//   0 no      non vede la scheda e il server non gli risponde
//   1 usa     le cose di tutti i giorni (le rotte con requireLogin)
//   2 gestisce  anche quelle nate per il solo streamer (requireOwner)
// Ogni porta del pannello ha la sua area QUI, e una porta che non c'e' e' chiusa
// ai moderatori: dimenticarsene fa un rosso, non un buco.
//
// Tre cose non si danno a nessuno, perche' chi le ha puo' prendersi il resto: chi
// modera e con che permessi, i pagamenti, i dati e l'account dello streamer.

// `solo`: area senza via di mezzo. `da`: com'era prima dei permessi, tranne per
// gli account collegati, che a un moderatore adesso vanno dati apposta.
export const AREE = [
  { id: 'chat', da: 1 }, { id: 'moderazione', da: 1 }, { id: 'bot', da: 1 }, { id: 'gioco', da: 1 }, { id: 'scena', da: 1 },
  { id: 'diretta', da: 2, solo: true }, { id: 'studio', da: 1 }, { id: 'vetrina', da: 1 }, { id: 'community', da: 1 },
  { id: 'numeri', da: 2, solo: true }, { id: 'strumenti', da: 1 }, { id: 'servizi', da: 0, solo: true }, { id: 'soldi', da: 0, solo: true },
];
const PER_ID = new Map(AREE.map((a) => [a.id, a]));
export const DI_SERIE = Object.freeze(Object.fromEntries(AREE.map((a) => [a.id, a.da])));
export const TUTTO = Object.freeze(Object.fromEntries(AREE.map((a) => [a.id, 2])));

// Da quello che c'e' scritto (o arriva dal pannello) a un elenco intero. Quello
// che manca vale `base`: un'area nata dopo parte da com'e' di serie.
export function normalizza(x, base = DI_SERIE) {
  let p = x;
  if (typeof x === 'string') { try { p = x ? JSON.parse(x) : {}; } catch { p = {}; } }
  if (!p || typeof p !== 'object' || Array.isArray(p)) p = {};
  return Object.fromEntries(AREE.map((a) => {
    const v = Object.hasOwn(p, a.id) && [0, 1, 2].includes(p[a.id]) ? p[a.id] : base[a.id];
    return [a.id, a.solo && v === 1 ? 0 : v];
  }));
}

export const puo = (permessi, area, livello = 1) => area === 'sempre' || (PER_ID.has(area) && Number(permessi?.[area] || 0) >= livello);

// `sempre`: cose della persona, o stati che servono a disegnare il pannello.
// `streamer`: mai di un moderatore. Vince il pezzo piu' lungo.
const VIE = {
  sempre: `cambia-canale mod/cambia-canale ingresso notifiche novita passkey persona richiesta richieste-moderatore sicurezza versione
    discord/stato instagram/stato spotify/stato tiktok/stato seventv/stato tgapp/stato tgapp/login-stato streamer/piattaforme streamer/adesso
    streamer/giro streamer/impostazioni streamer/google-fonts streamer/quanti`,
  streamer: `/app /auth abbonamento account app bolla moderatori recensione streamer/apikey streamer/avvisi streamer/cancella streamer/codici-posta
    streamer/esporta streamer/invito streamer/posta streamer/preferenze streamer/resti streamer/studio-beta streamer/ascolta`,
  chat: `contatori streamer/citazioni streamer/comandi-pronti streamer/comandi streamer/moduli streamer/timer streamer/premi streamer/negozio streamer/per-conto
    streamer/compleanni musica/premi musica/premio streamer/amici streamer/persone streamer/prova-generale`,
  moderazione: 'antibot follower elenchi',
  bot: `streamer/agente streamer/autonomia streamer/battute streamer/corpus streamer/forgia streamer/guide streamer/knowledge streamer/memoria streamer/modi
    streamer/preaddestra streamer/quaderno streamer/rete streamer/toggle streamer/voce`,
  gioco: `giveaway monete penitenze predizioni sondaggi morti streamer/classifica streamer/giochi streamer/morti streamer/partita streamer/punti colpi/presenza`,
  scena: `alert colpi muro seventv tracking streamer/alerts streamer/effetti streamer/effetti-eventi streamer/emote streamer/emote-pezzi streamer/goal streamer/obiettivi
    streamer/font streamer/libreria streamer/occasione streamer/overlay streamer/overlay-url streamer/overlays streamer/sfondi`,
  diretta: 'streamer/regia streamer/subathon streamer/walkon streamer/console streamer/azione',
  studio: 'diretta studio studio-scene cam',
  vetrina: `linkpage paginanegozio paginacarta paginacarta.png streamer/automatiche streamer/feed streamer/grafiche streamer/instagram streamer/settimana streamer/tiktok
    streamer/youtube instagram/controlla tiktok/prova`,
  community: 'discord paginatelegram streamer/dcserver streamer/discord streamer/ruoli streamer/telegram tgapp',
  numeri: 'streamer/attivita streamer/recapiti streamer/rapporti streamer/statistiche',
  strumenti: 'paginapannello streamer/kit streamer/pannelli tavolo',
  servizi: `/auth/instagram spotify/config spotify/connect spotify/disconnect instagram/connect instagram/disconnect tiktok/connect tiktok/disconnect seventv/connect seventv/disconnect
    discord/disconnect streamer/telegram/token streamer/telegram/collega streamer/telegram/scollega tgapp/collega tgapp/scollega`,
  soldi: 'donazioni paginadona',
};
// Scollegare il bot di Telegram e' un DELETE sulla stessa via che si legge.
const CON_METODO = { 'DELETE streamer/telegram': 'servizi' };
const AREA_DI = new Map(Object.entries(VIE).flatMap(([area, vie]) => vie.split(/\s+/).map((v) => [v, area])));

// L'area di una porta, dal suo indirizzo com'e' scritto nel codice. '' = non si sa.
export function areaDi(metodo, via) {
  const v = String(via || '').replace(/^\/api\//, '');
  const conMetodo = CON_METODO[`${String(metodo).toUpperCase()} ${v}`];
  if (conMetodo) return conMetodo;
  for (let p = v; p; p = p.slice(0, Math.max(0, p.lastIndexOf('/')))) { const a = AREA_DI.get(p); if (a) return a; }
  return '';
}

// ── Le impostazioni: una porta sola per tutte, quindi si guarda voce per voce ──
const VOCI = {
  chat: 'arrivi cambioCategoria cambioTitolo comandiBase comandiChat permessi watchtime',
  moderazione: 'antibot antispam paroleVietate',
  bot: `adattaCanale agente ascoltoLive ascoltoSensibilita carattere chiediDubbio frasi genere ia iaLocale imparaVoce internet maiDire modalita momentoSerio
    proattivoSoloLive rispostaMenzioni scheda tono voce`,
  gioco: 'formaMonete giochi giochiConf giochiSito morti nomeMonete penitenze premioVip presente presenze punti',
  scena: `alerts chatOverlay colpi fontPersonali overlayArena overlayBit overlayBoss overlayCartelli overlayCss overlayEtichetta overlayGoals overlayInvito overlayMuro
    overlayMusica overlayPubblicita overlayScritta overlaySubathon overlaySubathonRegole overlayTempi overlayTimer overlayTreno overlayWalkon overlayWidget overlays tracking`,
  diretta: 'clipAuto clipAutoSensibilita clipAutoSoglia musica subathon walkon',
  vetrina: 'avvisiSmart grafiche instagram notifiche tiktok vetrinaLive youtube',
  community: 'proattivoTg',
  numeri: 'rapporto',
  strumenti: 'kit pannelli qr qrUsato',
  soldi: 'donazioni',
};
const AREA_VOCE = new Map(Object.entries(VOCI).flatMap(([area, voci]) => voci.split(/\s+/).map((v) => [v, area])));
export const areaVoce = (k) => AREA_VOCE.get(k) || '';
const toccaVoce = (permessi, k) => puo(permessi, areaVoce(k), areaVoce(k) === 'soldi' ? 2 : 1);

// Un salvataggio: le voci che non gli toccano. Da un file si tolgono e si prende
// il resto, dal pannello si dice di no. `permessi` null = lo streamer.
export function vietate(b, permessi) { return permessi ? Object.keys(b).filter((k) => b[k] !== undefined && !toccaVoce(permessi, k)) : []; }

// Tornare a un salvataggio di prima: quelle voci restano come sono adesso.
export function ripristinabile(nuove, adesso, permessi) {
  if (!permessi) return nuove;
  const out = { ...nuove };
  for (const k of new Set([...Object.keys(nuove), ...Object.keys(adesso)])) {
    if (toccaVoce(permessi, k)) continue;
    if (adesso[k] === undefined) delete out[k]; else out[k] = adesso[k];
  }
  return out;
}
