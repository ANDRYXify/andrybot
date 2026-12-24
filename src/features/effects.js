// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// EffectsEngine: il motore di "Effetti & Suoni".
// Tiene il registro degli overlay collegati (browser source di OBS) via SSE,
// riconosce i comandi in chat (es. !airhorn) rispettando ruoli e cooldown, e
// spinge l'effetto verso l'overlay giusto. Lo stato (chi può usare cosa) vive
// nel DB; qui c'è solo la parte "in tempo reale" e in memoria.
import crypto from 'node:crypto';
import { config } from '../config.js';
import { effects as effectsDb, streamers } from '../db.js';
import { makeLog } from '../logger.js';
import { normDisegno } from '../web/stile.js';
import { payloadLancio, durataLancio } from './lanci.js';
import { normChroma, chromaDi } from './chroma.js';

// Tetti ai collegamenti SSE (overlay + tracking): per canale e in tutto.
export const MAX_SSE_CANALE = 32;
export const MAX_SSE_TOTALE = 4000;

// Un flusso che cade e torna da solo in pochi secondi e' la rete, non un guasto:
// si annota senza far suonare l'allarme. Diventa un errore quando l'overlay e'
// rimasto cieco abbastanza a lungo da perdere degli alert (docs/OVERLAY.md).
export const FERMO_GRAVE_MS = 60_000;
export function livelloGuaio(dove, fermoMs = 0) {
  if (dove === 'flusso-caduto') return 'warn';
  if (dove === 'flusso-tornato') return fermoMs >= FERMO_GRAVE_MS ? 'error' : 'warn';
  return 'error';
}

const log = makeLog('effects');

// Un utente è VIP se ha il badge 'vip/' oppure il tag vip=1.
function isVip(msg) {
  const badges = msg?.tags?.badges || '';
  return badges.includes('vip/') || msg?.tags?.vip === '1';
}

const norm = (s) => String(s || '').toLowerCase();

// Lo scontorno di un video (green screen): sta in chroma.js, che lo legge anche
// la pagina di Pewpewify senza tirarsi dietro il motore.
export { normChroma, chromaDi };

// quanto vale un «pronto» di un overlay, e quante istanze si tengono per canale
const PRONTO_MS = 45_000;
const ISTANZE_MAX = 20;

export class EffectsEngine {
  constructor() {
    this._clients = new Map();    // channel → Set<res> (connessioni SSE degli overlay)
    this._trkClients = new Map(); // channel → Set<res> (overlay TRACKING: canale a parte)
    this._cooldown = new Map();   // 'channel|comando' → epoch ms di fine cooldown
    // IL NUMERO D'ORDINE di quello che esce verso gli overlay. Ogni messaggio
    // ne porta uno, e il tema riletto porta quello che c'era quando lo stato e'
    // stato letto (seqOra). La pagina tiene, per ogni pezzo, il dato piu' nuovo:
    // un tema partito prima di un evento e arrivato dopo non lo cancella
    // (docs/OVERLAY.md, «Vince il dato piu' nuovo»). Parte dall'ora di avvio
    // per mille, cosi' cresce anche fra un riavvio e l'altro: una pagina rimasta
    // aperta non scambia i numeri del processo nuovo per numeri vecchi.
    this._seq = Date.now() * 1000;
    this._durature = new Map();        // canale → [{ fino, payload }]: vedi emitDuraturo
  }

  seqOra() { return this._seq; }

  // ------------------------------------------------------ registro overlay (SSE)

  // UN TETTO AI COLLEGAMENTI APERTI. Una connessione SSE resta su per ore e
  // costa un descrittore e un pezzo di memoria: senza tetto, chi ha il link di
  // un overlay puo' aprirne migliaia e affogare il processo. Il limite per
  // canale e' generoso (una regia vera ne apre una manciata), e quando si supera
  // si chiude la PIU' VECCHIA, non la nuova: cosi' la sorgente appena aperta dal
  // programma di regia entra sempre, e chi accumula perde le sue.
  // Il tetto totale e' l'ultimo argine: oltre, la porta risponde 503 prima di
  // aprire il flusso (vedi postoLibero).
  _tettoCanale(set, quanti) {
    while (set.size >= quanti) {
      const vecchio = set.values().next().value;
      set.delete(vecchio);
      try { vecchio.end(); } catch { /* gia' chiuso */ }
    }
  }
  _totaleClient() {
    let n = 0;
    for (const [, s] of this._clients) n += s.size;
    for (const [, s] of this._trkClients) n += s.size;
    return n;
  }
  postoLibero() { return this._totaleClient() < MAX_SSE_TOTALE; }

  // Registra una connessione SSE dell'overlay per un canale.
  addClient(channel, res) {
    const ch = norm(channel);
    let set = this._clients.get(ch);
    if (!set) { set = new Set(); this._clients.set(ch, set); }
    this._tettoCanale(set, MAX_SSE_CANALE);
    set.add(res);
    this._raccontaAChiTorna(ch, res);
    log.debug(`overlay collegato a #${ch} (ora ${set.size})`);
  }

  // UNA NOTIZIA CHE CHI TORNA DEVE SAPERE. Un overlay che perde la linea tiene a
  // schermo quello che c'era: se intanto un messaggio e' stato tolto dalla chat,
  // al ritorno lo si toglie anche li'. Si ricorda per poco e in poche.
  emitDuraturo(channel, payload, { ora = Date.now(), perMs = 10 * 60_000, max = 40 } = {}) {
    const ch = norm(channel);
    const vive = (this._durature.get(ch) || []).filter((x) => x.fino > ora);
    vive.push({ fino: ora + perMs, payload });
    this._durature.set(ch, vive.slice(-max));
    this.emit(ch, payload);
  }
  _raccontaAChiTorna(ch, res) {
    const ora = Date.now(), vive = (this._durature.get(ch) || []).filter((x) => x.fino > ora);
    if (vive.length) this._durature.set(ch, vive); else this._durature.delete(ch);
    for (const x of vive) { try { res.write(`data: ${JSON.stringify(x.payload)}\n\n`); } catch { /* gia' chiuso */ } }
  }

  // Rimuove una connessione SSE (chiamata alla chiusura della richiesta).
  // Quanti overlay sono collegati adesso, in tutto e per canale. Serve a una
  // domanda che prima non aveva risposta: un alert è partito verso NESSUNO?
  quantiClient() {
    let totale = 0, canali = 0;
    for (const [, set] of this._clients) { if (set.size) { canali++; totale += set.size; } }
    return { totale, canali };
  }

  // Gli overlay aperti adesso su un canale (anche quelli del tracciamento).
  collegati(channel) {
    const ch = norm(channel);
    return (this._clients.get(ch)?.size || 0) + (this._trkClients.get(ch)?.size || 0);
  }

  removeClient(channel, res) {
    const ch = norm(channel);
    const set = this._clients.get(ch);
    if (!set) return;
    set.delete(res);
    if (!set.size) this._clients.delete(ch);
  }

  // Manda un payload a TUTTI gli overlay di quel canale (riga SSE `data: ...`).
  emit(channel, payload) {
    const ch = norm(channel);
    const set = this._clients.get(ch);
    if (!set || !set.size) return;
    const riga = `data: ${JSON.stringify({ ...payload, seq: ++this._seq })}\n\n`;
    for (const res of set) {
      try { res.write(riga); } catch { /* client morto: verrà tolto su 'close' */ }
    }
  }

  // PRONTO PER I COLPI (docs/COLPI.md): un overlay che mostra gli effetti, in
  // onda (in OBS la sorgente e' attiva in programma, in un browser la scheda si
  // vede), lo dice ogni 20 secondi. Un colpo si fa pagare solo se un overlay
  // l'ha detto da poco: «collegato» non basta, un overlay puo' avere gli
  // effetti spenti o stare in una scena che non va in onda.
  // Il pronto e' PER ISTANZA (docs/COLPI.md, «L'overlay dei Pew»): ogni
  // overlay aperto ha il suo nome, inventato all'apertura. Con uno solo per
  // canale vinceva l'ultimo che parlava, e un overlay in una scena nascosta
  // diceva «no» sopra quello in onda. Il canale e' pronto se lo e' una
  // qualunque istanza, da meno di PRONTO_MS. Un overlay vecchio, senza nome,
  // e' l'istanza «».
  segnaPronto(channel, si, ora = Date.now(), istanza = '') {
    const ch = norm(channel);
    if (!this._pronti) this._pronti = new Map();
    const ist = this._pronti.get(ch) || new Map();
    const k = String(istanza || '').slice(0, 40);
    if (si) ist.set(k, ora); else ist.delete(k);
    for (const [n, t] of ist) if (ora - t >= PRONTO_MS) ist.delete(n);
    while (ist.size > ISTANZE_MAX) ist.delete(ist.keys().next().value);
    if (ist.size) this._pronti.set(ch, ist); else this._pronti.delete(ch);
  }
  prontoColpi(channel, ora = Date.now()) {
    const ist = this._pronti?.get(norm(channel));
    if (!ist || !this.hasClients(channel)) return false;
    for (const t of ist.values()) if (ora - t < PRONTO_MS) return true;
    return false;
  }

  // True se c'è almeno un client SSE (overlay OBS o Studio Web) collegato a
  // questo canale. Serve a evitare lavoro inutile quando nessuno ascolta.
  hasClients(channel) {
    const set = this._clients.get(norm(channel));
    return !!(set && set.size);
  }

  // Il BATTITO, ogni ~15 s (lo chiama index.js). Tiene viva la connessione
  // dietro il reverse proxy, e agli overlay arriva come EVENTO, non come
  // commento: un commento SSE il browser non lo mostra alla pagina, e una pagina
  // che non sente niente non puo' distinguere una linea viva da una morta a
  // meta' (il socket resta aperto, i dati non passano piu'). Con un evento che
  // ha un tipo suo, la pagina sa quando l'ultimo battito e' arrivato e riapre il
  // flusso quando tace troppo (flusso.js, «silenzio»). Al canale del tracking
  // resta il commento: i suoi comandi vanno a un gestore che non ha un tipo da
  // ignorare.
  // Il battito porta l'ora del server: e' l'orologio di tutti i conti in scena
  // (docs/OVERLAY.md, «Un orologio solo, quello del server»).
  ping() {
    const riga = `data: ${JSON.stringify({ tipo: 'battito', ora: Date.now() })}\n\n`;
    for (const set of this._clients.values()) {
      for (const res of set) {
        try { res.write(riga); } catch { /* ignora: il close pulirà */ }
      }
    }
    for (const set of this._trkClients.values()) {
      for (const res of set) {
        try { res.write(': ping\n\n'); } catch { /* ignora: il close pulirà */ }
      }
    }
  }

  // ---------------------------------------------- canale TRACKING (minigiochi)
  // Stesso meccanismo SSE degli overlay, ma su un registro a parte: i comandi dei
  // giochi (avvio da chat, sfide) NON devono finire nell'overlay principale.
  addTrkClient(channel, res) {
    const ch = norm(channel);
    let set = this._trkClients.get(ch);
    if (!set) { set = new Set(); this._trkClients.set(ch, set); }
    this._tettoCanale(set, MAX_SSE_CANALE);
    set.add(res);
  }
  removeTrkClient(channel, res) {
    const ch = norm(channel);
    const set = this._trkClients.get(ch);
    if (!set) return;
    set.delete(res);
    if (!set.size) this._trkClients.delete(ch);
  }
  emitTrk(channel, payload) {
    const set = this._trkClients.get(norm(channel));
    if (!set || !set.size) return;
    const riga = `data: ${JSON.stringify(payload)}\n\n`;
    for (const res of set) { try { res.write(riga); } catch { /* pulirà il close */ } }
  }
  hasTrkClients(channel) {
    const set = this._trkClients.get(norm(channel));
    return !!(set && set.size);
  }

  // ------------------------------------------------------ chiavi e URL overlay

  // Chiave casuale per canale, salvata in streamers.settings.overlayKey.
  // Protegge l'overlay (chi ha il link può vederne gli effetti). Se manca,
  // la genera e la salva mergiando le impostazioni esistenti.
  overlayKey(channel) {
    const login = norm(channel);
    const s = streamers.get(login);
    const attuale = s?.settings?.overlayKey;
    if (attuale) return attuale;
    const key = crypto.randomBytes(16).toString('hex');
    streamers.setSettings(login, { ...(s?.settings || {}), overlayKey: key });
    return key;
  }

  // LA CHIAVE SI RINNOVA. Il link dell'overlay finisce nelle sorgenti del
  // programma di regia, e da li' in un video, in uno screenshot, in una chat:
  // e' il segreto che si perde piu' spesso. Senza un modo di cambiarla, la
  // sola difesa sarebbe non sbagliare mai. Con questa, si cambia e basta:
  // il link vecchio muore all'istante e quello nuovo va rimesso nelle sorgenti.
  nuovaChiave(channel) {
    const login = norm(channel);
    const s = streamers.get(login);
    const key = crypto.randomBytes(16).toString('hex');
    streamers.setSettings(login, { ...(s?.settings || {}), overlayKey: key });
    return key;
  }

  // URL completo dell'overlay da incollare in OBS (con la chiave).
  overlayUrl(channel) {
    const login = norm(channel);
    return `${config.baseUrl}/overlay/${login}?key=${this.overlayKey(login)}`;
  }

  // URL del media di un singolo effetto (usato nel payload verso l'overlay).
  mediaUrl(channel, file) {
    const login = norm(channel);
    return `${config.baseUrl}/overlay/${login}/media/${file}?key=${this.overlayKey(login)}`;
  }

  // L'indirizzo di un pezzo scelto al posto dei coriandoli, delle stelle...: un
  // media della libreria (immagine, GIF o video) o un'emote, che passa dal
  // nostro server. Relativo: l'overlay lo chiede alla sua stessa origine, la
  // sola da cui la CSP gli lascia leggere i byte (servono per animare una GIF).
  // Un comando che non c'e' piu', o che non e' un'immagine, non diventa niente.
  urlPezzo(channel, x) {
    const login = norm(channel);
    const chiave = encodeURIComponent(this.overlayKey(login));
    if (x?.fonte === 'mio') {
      const e = effectsDb.get(login, x.comando);
      return e && e.file && (e.tipo === 'immagine' || e.tipo === 'video') ? `/overlay/${login}/media/${encodeURIComponent(e.file)}?key=${chiave}` : '';
    }
    if (x?.fonte === '7tv' || x?.fonte === 'twitch') return `/overlay/${login}/emote/${x.fonte}/${encodeURIComponent(x.id)}?key=${chiave}`;
    return '';
  }

  // Costruisce il payload standard di un effetto (riusato da trigger e "prova").
  // Un effetto DISEGNATO non ha file: viaggiano i suoi parametri, gia'
  // normalizzati, e il suo suono (uno pronto, o un audio del canale).
  // Un media a tutto schermo non ha posizione: l'overlay non riceve mai le due
  // cose insieme (docs/EFFETTI-SCHERMO.md, «Dove appare un effetto visivo»).
  payload(channel, eff) {
    if (eff.tipo === 'disegno') {
      let grezzo = {};
      try { grezzo = JSON.parse(eff.disegno || '{}'); } catch { grezzo = {}; }
      return this.payloadDisegno(channel, grezzo, eff.volume, eff.comando);
    }
    // Un LANCIO (docs/LANCI.md): l'oggetto risolto per intero dal catalogo, e
    // il punto come per un'immagine (dall'Overlay Studio, o quello mirato).
    if (eff.tipo === 'lancio') {
      let grezzo = {};
      try { grezzo = JSON.parse(eff.disegno || '{}'); } catch { grezzo = {}; }
      const lancio = payloadLancio(grezzo);
      // il suono caricato dallo streamer al posto di quello di serie
      if (lancio.audio) {
        const a = effectsDb.get(channel, lancio.audio);
        if (a && a.tipo === 'audio' && a.file) lancio.suono = this.mediaUrl(channel, a.file);
      }
      return {
        comando: eff.comando, tipo: 'lancio', lancio, volume: eff.volume, durata: durataLancio(lancio),
        posizione: eff.posx != null && eff.posy != null ? { x: eff.posx, y: eff.posy, s: eff.scala != null ? eff.scala : 100, r: 0, centro: true } : null,
      };
    }
    const visivo = eff.tipo === 'immagine' || eff.tipo === 'video';
    const schermo = visivo && (eff.schermo === 'riempi' || eff.schermo === 'intero') ? eff.schermo : '';
    const p = {
      comando: eff.comando,
      tipo: eff.tipo,
      url: this.mediaUrl(channel, eff.file),
      volume: eff.volume,
      durata: eff.durata,
      schermo,
      // posizione a schermo (dall'Overlay Studio): {x,y,s,r} o null = centrato
      posizione: (!schermo && eff.posx != null && eff.posy != null)
        ? { x: eff.posx, y: eff.posy, s: eff.scala != null ? eff.scala : 100, r: eff.rot || 0 }
        : null,
    };
    // COMBO: immagine/video con un suono abbinato → parte insieme al media.
    if (eff.suono_file && (eff.tipo === 'immagine' || eff.tipo === 'video')) {
      p.suonoUrl = this.mediaUrl(channel, eff.suono_file);
    }
    // il green screen salvato sul video (un premio puo' sempre metterne uno suo)
    const chroma = eff.tipo === 'video' ? chromaDi(eff) : null;
    if (chroma) p.chroma = chroma;
    return p;
  }

  // Un effetto disegnato, coi suoi parametri: quello salvato con un comando e
  // quello scelto per un evento passano tutti e due da qui, quindi suonano e
  // durano allo stesso modo. Il suono e' uno pronto o un audio del canale.
  payloadDisegno(channel, grezzo, volume, comando = '') {
    const disegno = normDisegno(grezzo);
    const p = { comando, tipo: 'disegno', disegno, volume, durata: disegno.durata * 1000 };
    const immagini = disegno.pezzi.map((x) => this.urlPezzo(channel, x)).filter(Boolean);
    if (immagini.length) p.immagini = immagini;
    const audio = /^effetto:(.+)$/.exec(disegno.suono);
    if (audio) {
      const a = effectsDb.get(channel, audio[1]);
      if (a && a.tipo === 'audio' && a.file) p.suonoUrl = this.mediaUrl(channel, a.file);
    } else if (disegno.suono) p.suonoPreset = disegno.suono;
    return p;
  }

  // ------------------------------------------------------ trigger dalla chat

  // Verifica il tier (ruolo minimo) rispetto al messaggio.
  _autorizzato(tier, msg) {
    const mod = msg.isMod || msg.isBroadcaster;
    switch (tier) {
      case 'mod': return !!mod;
      case 'vip': return isVip(msg) || !!mod;
      case 'sub': return !!msg.isSub || !!mod;
      case 'tutti':
      default: return true;
    }
  }

  // Dato un messaggio di chat, se è un comando effetto lo attiva.
  // Ritorna:
  //   false → non è un comando effetto (lascia proseguire gli altri gestori)
  //   true  → comando riconosciuto (autorizzato o no, in cooldown o no: sempre silenzioso)
  tryTrigger(msg, _say) {
    if (!msg || typeof msg.text !== 'string' || !msg.text.startsWith('!')) return false;
    const channel = norm(msg.channel);
    const comando = (msg.text.slice(1).trim().split(/\s+/)[0] || '').toLowerCase();
    if (!comando) return false;

    const eff = effectsDb.get(channel, comando);
    if (!eff) return false;   // non è un effetto di questo canale

    // (i) controllo ruolo/tier: se non autorizzato, silenzio (niente spam in chat)
    if (!this._autorizzato(eff.tier, msg)) return true;

    // (ii) cooldown per (canale, comando): se non è ancora scaduto, silenzio
    const chiave = channel + '|' + comando;
    const ora = Date.now();
    if (ora < (this._cooldown.get(chiave) || 0)) return true;
    this._cooldown.set(chiave, ora + (eff.cooldown || 0) * 1000);

    // (iii) via all'overlay
    this.emit(channel, this.payload(channel, eff));
    log.debug(`effetto !${comando} su #${channel}`);
    return true;
  }

  // Emette un effetto per comando SALTANDO tier e cooldown. Lo usano i Moduli
  // (azione "effetto") e l'ingresso via API: la decisione di sparare l'effetto
  // è già stata presa altrove, qui si spinge e basta. Ritorna true se l'effetto
  // esiste ed è attivo su quel canale.
  fire(channel, comando, extra = null) {
    const ch = norm(channel);
    const eff = effectsDb.get(ch, comando);
    if (!eff) return false;
    // CHI L'HA MANDATO viaggia col payload: e' l'unico modo perche' un overlay
    // possa dire «io i tasti della plancia non li accetto» senza spegnere anche
    // gli effetti che arrivano dalla chat. Senza questo, i due sono la stessa
    // cosa vista da li' e non si possono separare.
    this.emit(ch, extra ? { ...this.payload(ch, eff), ...extra } : this.payload(ch, eff));
    log.debug(`fire effetto !${eff.comando} su #${ch}`);
    return true;
  }

  // Come fire(), ma con OPZIONI per-riscatto (premio a punti canale): posizione a
  // schermo (xy) e green screen (chroma) che sovrascrivono/aggiungono al payload.
  fireConOpzioni(channel, comando, opzioni = {}) {
    const ch = norm(channel);
    const eff = effectsDb.get(ch, comando);
    if (!eff) return false;
    const p = this.payload(ch, eff);
    // Un colpo di uno spettatore (docs/COLPI.md) porta il nome di chi l'ha
    // mandato, e col suo punto (xy.centro) si posa col centro dove ha mirato.
    if (opzioni.attacco) p.attacco = opzioni.attacco;
    if (p.tipo === 'disegno') { this.emit(ch, p); return true; }
    if (opzioni.xy && opzioni.xy.x != null && !p.schermo) p.posizione = opzioni.xy;
    if (opzioni.chroma && opzioni.chroma.attivo) p.chroma = normChroma(opzioni.chroma);
    this.emit(ch, p);
    log.debug(`fire effetto !${eff.comando} (opzioni) su #${ch}`);
    return true;
  }

  // Spinge un SUONO PRESET (sintetizzato nell'overlay, nessun file) verso gli
  // overlay del canale. `etichetta` è il testo mostrato nella pillola (di solito
  // il titolo del premio a punti canale). Volume 0..100.
  firePreset(channel, preset, etichetta = '', volume = 100) {
    const ch = norm(channel);
    if (!preset) return false;
    this.emit(ch, { tipo: 'preset', preset: String(preset), comando: String(etichetta || ''), volume });
    log.debug(`fire preset "${preset}" su #${ch}`);
    return true;
  }
}
