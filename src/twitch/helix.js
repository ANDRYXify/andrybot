// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Wrapper minimale dell'API Helix di Twitch (https://api.twitch.tv/helix)
// basato su fetch globale. Di default usa il token applicazione; le
// chiamate che richiedono permessi utente (es. creare clip) passano
// esplicitamente il token del broadcaster.
import { config } from '../config.js';
import { makeLog } from '../logger.js';
import { streamers } from '../db.js';
import { programmaDa } from '../features/pubblicita.js';
import { VOCI } from '../features/sondaggi.js';
import { inOnda } from '../in-onda.js';

const log = makeLog('helix');

const BASE = 'https://api.twitch.tv/helix';
const RETE_MS = 15_000;

// Che cosa vuol dire un errore sulla lista dei follower. `conCursore`: se la
// pagina chiesta veniva da un segnaposto, un 400 vuol dire che il segnaposto
// non vale piu' (e si riparte da capo), non che la domanda era storta.
export function erroreDiPagina(e, conCursore = false) {
  const st = Number(e?.status) || 0;
  if (st === 401 || st === 403) return { ok: false, motivo: 'permesso' };
  if (st === 429) return { ok: false, motivo: 'troppe', riprova: e.reset || 0 };
  if (st === 400 && conCursore) return { ok: false, motivo: 'cursore' };
  return { ok: false, motivo: 'twitch', dettaglio: String(e?.message || e).slice(0, 200) };
}

export class Helix {
  constructor({ auth }) {
    this.auth = auth;
  }

  // Richiesta generica verso Helix.
  // opts: { query: oggetto → querystring, body: oggetto → JSON, token: access token da usare }
  // Se non ok lancia un Error con .status e il testo della risposta.
  async _request(method, path, { query, body, token } = {}) {
    const tok = token || await this.auth.appToken();
    let url = BASE + path;
    if (query) url += '?' + new URLSearchParams(query).toString();

    const headers = {
      'Client-Id': config.twitchClientId,
      'Authorization': 'Bearer ' + tok,
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    // Una chiamata che non risponde non e' lenta: e' morta. Senza un limite
    // resta appesa per sempre, e con lei il giro che l'aspettava (sincronia dei
    // canali, ore guardate, ascolti): il bot «si e' fermato» senza un errore.
    const res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(RETE_MS),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      const err = new Error(`Helix ${method} ${path} → ${res.status} ${text}`.trim());
      err.status = res.status;
      // Quando Twitch dice «troppe richieste» dice anche quando il secchio si
      // riempie (secondi dall'epoca): chi aspetta, aspetta il giusto.
      const reset = Number(res.headers?.get?.('ratelimit-reset'));
      if (Number.isFinite(reset) && reset > 0) err.reset = reset * 1000;
      throw err;
    }
    if (res.status === 204) return null;          // nessun contenuto
    return res.json().catch(() => null);
  }

  // Utente per login → oggetto utente Helix (id, login, display_name, ...) o null.
  async getUserByLogin(login) {
    const j = await this._request('GET', '/users', { query: { login: String(login).toLowerCase() } });
    return j?.data?.[0] || null;
  }

  // LE EMOTE DI TWITCH: quelle del canale (abbonamento, bit, follower) e le
  // globali. Bastano il token dell'app e l'id del canale. Ogni emote: id, nome,
  // e se e' animata.
  async getEmote(broadcasterId) {
    const via = (j) => (Array.isArray(j?.data) ? j.data : []).filter((e) => e && e.id && e.name)
      .map((e) => ({ id: String(e.id), nome: String(e.name), animata: Array.isArray(e.format) && e.format.includes('animated') }));
    const [canale, globali] = await Promise.all([
      /^\d+$/.test(String(broadcasterId || '')) ? this._request('GET', '/chat/emotes', { query: { broadcaster_id: String(broadcasterId) } }).then(via) : Promise.resolve([]),
      this._request('GET', '/chat/emotes/global').then(via),
    ]);
    return { canale, globali };
  }

  // Stream in corso per login → oggetto stream (title, game_name, viewer_count, ...) o null se offline.
  async getStream(login) {
    const j = await this._request('GET', '/streams', { query: { user_login: String(login).toLowerCase() } });
    return j?.data?.[0] || null;
  }

  // Le dirette in corso di PIU' canali in una chiamata sola: Helix ne accetta
  // cento per volta. Serve alla vetrina, dove una chiamata per canale sarebbe
  // cresciuta col numero di clienti fino a diventare un problema di quelli che
  // si scoprono quando il prodotto va bene.
  async getStreams(logins) {
    const lista = [...new Set((logins || []).map((l) => String(l || '').toLowerCase()).filter(Boolean))].slice(0, 100);
    if (!lista.length) return [];
    const j = await this._request('GET', '/streams', { query: lista.map((l) => ['user_login', l]) });
    return j?.data || [];
  }

  // Informazioni canale (titolo, categoria, ...) per broadcaster_id → oggetto o null.
  async getChannelInfo(broadcasterId) {
    const j = await this._request('GET', '/channels', { query: { broadcaster_id: broadcasterId } });
    return j?.data?.[0] || null;
  }

  // Cerca categorie/giochi Twitch per nome (basta il token applicazione).
  // Ritorna [{ id, name, boxArt }] (i primi risultati, per rilevanza).
  async searchCategories(query, { first = 15 } = {}) {
    const q = String(query || '').trim();
    if (!q) return [];
    const j = await this._request('GET', '/search/categories', { query: { query: q, first } });
    return (j?.data || []).map((c) => ({ id: c.id, name: c.name, boxArt: c.box_art_url }));
  }

  // Una categoria per id → { id, name, boxArt } o null. `boxArt` e' l'indirizzo
  // della copertina come lo da' Twitch, con {width}x{height} da riempire: per i
  // giochi piu' nuovi il nome del file non e' solo l'id.
  async getGame(id) {
    const j = await this._request('GET', '/games', { query: { id: String(id) } });
    const g = j?.data?.[0];
    return g ? { id: String(g.id), name: String(g.name || ''), boxArt: String(g.box_art_url || '') } : null;
  }

  // Imposta la categoria (game_id) e/o il titolo del canale. Richiede il token
  // del broadcaster con scope channel:manage:broadcast. Ritorna true; lancia un
  // Error con .status 401/403 se il permesso non è stato concesso.
  async setChannelInfo(channelLogin, { gameId, title, tags, language } = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return false;
    const body = {};
    if (gameId !== undefined && gameId !== null) body.game_id = String(gameId);
    if (title !== undefined) body.title = String(title).slice(0, 140);
    if (Array.isArray(tags)) body.tags = tags.map((t) => String(t).slice(0, 25)).filter(Boolean).slice(0, 10);
    if (language) body.broadcaster_language = String(language).slice(0, 8);
    if (!Object.keys(body).length) return false;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    await this._request('PATCH', '/channels', { query: { broadcaster_id: s.user_id }, body, token });
    return true;
  }

  // ── Regia: comandi diretta ─────────────────────────────────────────────────
  // Ognuno usa il token del broadcaster con lo scope indicato. Ritornano oggetti
  // { ok, ... } con un 'motivo' leggibile in caso di errore (niente eccezioni al chiamante).

  // Pubblicità (ad-break) di N secondi. Serve essere LIVE + scope 'channel:edit:commercial'.
  // L'esito porta un `codice` oltre al `motivo`: il motivo e' la frase per chi
  // legge in italiano, il codice e' quello che il pannello traduce.
  async startCommercial(channelLogin, length) {
    const no = (codice, motivo) => ({ ok: false, codice, motivo });
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return no('canale', 'canale sconosciuto');
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const len = Math.max(30, Math.min(180, Math.round(Number(length) || 60)));
    try {
      const j = await this._request('POST', '/channels/commercial', { body: { broadcaster_id: s.user_id, length: len }, token });
      const d = j?.data?.[0] || {};
      return { ok: true, length: d.length || len, retry: d.retry_after || 0, messaggio: d.message || '' };
    } catch (e) {
      // Un 400 di Twitch vuol dire due cose diverse, e lo dice il suo messaggio:
      // la pausa di prima non ha ancora finito il suo tempo, o non sei in diretta.
      if (e.status === 400 && /cooldown|another commercial/i.test(e.message)) return no('presto', 'troppo presto per un\'altra pubblicità');
      if (e.status === 400 && /live|streaming/i.test(e.message)) return no('offline', 'devi essere in diretta per lanciare una pubblicità');
      if (e.status === 400) return no('rifiutata', 'Twitch non ha accettato la pubblicità');
      if (e.status === 401 || e.status === 403) return no('permesso', 'permesso mancante (ri-concedi i permessi)');
      if (e.status === 429) return no('presto', 'troppo presto per un\'altra pubblicità');
      return no('errore', 'errore Twitch');
    }
  }

  // Marker nel VOD (per ritrovare i momenti). Serve essere LIVE + scope 'channel:manage:broadcast'.
  async createStreamMarker(channelLogin, description = '') {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return { ok: false, motivo: 'canale sconosciuto' };
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      const j = await this._request('POST', '/streams/markers', { body: { user_id: s.user_id, description: String(description || '').slice(0, 140) }, token });
      const d = j?.data?.[0] || {};
      return { ok: true, id: d.id, position: d.position_seconds };
    } catch (e) {
      if (e.status === 404) return { ok: false, motivo: 'devi essere in diretta per mettere un marker' };
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante (ri-concedi i permessi)' };
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Avvia una RAID verso un altro canale (per login). Serve essere LIVE + scope 'channel:manage:raids'.
  async startRaid(fromLogin, toLogin) {
    const s = streamers.get(fromLogin);
    if (!s?.user_id) return { ok: false, motivo: 'canale sconosciuto' };
    const target = await this.getUserByLogin(toLogin);
    if (!target?.id) return { ok: false, motivo: 'canale di destinazione non trovato' };
    if (target.id === s.user_id) return { ok: false, motivo: 'non puoi raidare te stesso' };
    const token = await this.auth.getToken('broadcaster', fromLogin);
    try {
      await this._request('POST', '/raids', { query: { from_broadcaster_id: s.user_id, to_broadcaster_id: target.id }, token });
      return { ok: true, target: target.display_name || target.login };
    } catch (e) {
      if (e.status === 409) return { ok: false, motivo: 'c\'è già una raid in corso' };
      if (e.status === 400) return { ok: false, motivo: 'devi essere in diretta per fare una raid' };
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante (ri-concedi i permessi)' };
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Annulla una raid in preparazione. Scope 'channel:manage:raids'.
  async cancelRaid(fromLogin) {
    const s = streamers.get(fromLogin);
    if (!s?.user_id) return { ok: false, motivo: 'canale sconosciuto' };
    const token = await this.auth.getToken('broadcaster', fromLogin);
    try {
      await this._request('DELETE', '/raids', { query: { broadcaster_id: s.user_id }, token });
      return { ok: true };
    } catch (e) {
      if (e.status === 404) return { ok: true, nonCera: true };
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante' };
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Annuncio in chat (/announce): messaggio evidenziato, con colore opzionale.
  // Scope 'moderator:manage:announcements'. color ∈ blue|green|orange|purple|primary.
  async announce(channelLogin, message, color = 'primary') {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return { ok: false, motivo: 'canale sconosciuto' };
    const msg = String(message || '').slice(0, 500).trim();
    if (!msg) return { ok: false, motivo: 'messaggio vuoto' };
    const col = ['blue', 'green', 'orange', 'purple', 'primary'].includes(color) ? color : 'primary';
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      await this._request('POST', '/chat/announcements', {
        query: { broadcaster_id: s.user_id, moderator_id: s.user_id },
        body: { message: msg, color: col }, token,
      });
      return { ok: true };
    } catch (e) {
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante (ri-concedi i permessi)' };
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Shoutout ufficiale (/shoutout): il banner che rimanda a un altro canale.
  // Scope 'moderator:manage:shoutouts'. Serve essere LIVE; Twitch limita la frequenza.
  async shoutout(fromLogin, toLogin) {
    const s = streamers.get(fromLogin);
    if (!s?.user_id) return { ok: false, motivo: 'canale sconosciuto' };
    const target = await this.getUserByLogin(toLogin);
    if (!target?.id) return { ok: false, motivo: 'canale non trovato' };
    if (target.id === s.user_id) return { ok: false, motivo: 'non puoi fare shoutout a te stesso' };
    const token = await this.auth.getToken('broadcaster', fromLogin);
    try {
      await this._request('POST', '/chat/shoutouts', {
        query: { from_broadcaster_id: s.user_id, to_broadcaster_id: target.id, moderator_id: s.user_id }, token,
      });
      return { ok: true, target: target.display_name || target.login };
    } catch (e) {
      if (e.status === 429) return { ok: false, motivo: 'shoutout troppo ravvicinati (aspetta un po\')' };
      if (e.status === 400) return { ok: false, motivo: 'devi essere in diretta per lo shoutout' };
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante (ri-concedi i permessi)' };
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Chi è in chat adesso (login). Scope 'moderator:read:chatters'. Pagina fino a
  // 1000 alla volta; per canali normali basta la prima pagina. Ritorna [] se manca
  // lo scope o il canale è offline (Twitch dà comunque i presenti, ma noi contiamo
  // le ore solo in live). Non lancia mai.
  async getChatters(channelLogin, { max = 1000 } = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return [];
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const out = [];
      let cursor = '';
      do {
        const query = { broadcaster_id: s.user_id, moderator_id: s.user_id, first: 1000 };
        if (cursor) query.after = cursor;
        const j = await this._request('GET', '/chat/chatters', { query, token });
        for (const c of (j?.data || [])) if (c?.user_login) out.push(c.user_login.toLowerCase());
        cursor = j?.pagination?.cursor || '';
      } while (cursor && out.length < max);
      return out;
    } catch { return []; }
  }

  // Badge (stemmi) di chat: globali e del canale. Bastano il token applicazione.
  // Ritornano [{ set_id, versions:[{id, image_url_1x/2x/4x}] }].
  async badgeGlobali() {
    const j = await this._request('GET', '/chat/badges/global', {});
    return j?.data || [];
  }
  async badgeCanale(broadcasterId) {
    if (!broadcasterId) return [];
    const j = await this._request('GET', '/chat/badges', { query: { broadcaster_id: broadcasterId } });
    return j?.data || [];
  }

  // Stream key RTMP del canale (Studio Web). Scope 'channel:read:stream_key'.
  // Segretissima: resta sul server, non va MAI al browser. Ritorna la chiave o null.
  async getStreamKey(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      const j = await this._request('GET', '/streams/key', { query: { broadcaster_id: s.user_id }, token });
      return j?.data?.[0]?.stream_key || null;
    } catch { return null; }
  }

  // Programmazione pubblicità (prossimo ad-break, snooze). Scope 'channel:read:ads'.
  // Ritorna { prossima, durata, ultima, snooze } (istanti in millisecondi,
  // durata in secondi, 0 se non si sa) o null (niente scope / errore). Come si
  // leggono i campi di Twitch lo sa `programmaDa`, e solo lei.
  async getAdSchedule(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      const j = await this._request('GET', '/channels/ads', { query: { broadcaster_id: s.user_id }, token });
      return programmaDa(j?.data?.[0]);
    } catch { return null; }
  }

  // ---- Il Programma del canale (scope 'channel:manage:schedule') ----
  // Tornano sempre { ok, ... } e non lanciano: il giro che li chiama deve poter
  // dire cosa non e' andato, segmento per segmento, invece di fermarsi al primo.
  async _programmaChiama(channelLogin, fare) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return { ok: false, errore: 'canale sconosciuto' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      return { ok: true, ...(await fare(s.user_id, token)) };
    } catch (e) {
      if (e?.status === 401 || e?.status === 403) return { ok: false, errore: 'manca il permesso di scrivere il Programma', permesso: true };
      if (e?.status === 404) return { ok: false, errore: 'quel segmento non c\'e\' piu\'', assente: true };
      const testo = String(e?.message || e).replace(/^Helix \S+ \S+ → /, '');
      return { ok: false, errore: testo.slice(0, 160) || 'Twitch irraggiungibile' };
    }
  }

  // I segmenti dei prossimi `giorni` giorni. Un canale senza Programma per
  // Twitch e' un 404: per noi e' un Programma vuoto, non un errore.
  async programma(channelLogin, { da = new Date(), giorni = 7 } = {}) {
    const fino = da.getTime() + giorni * 86400000;
    const r = await this._programmaChiama(channelLogin, async (id, token) => {
      const segmenti = [];
      let dopo = '';
      for (let pagina = 0; pagina < 8; pagina++) {
        const query = { broadcaster_id: id, start_time: da.toISOString(), first: '25' };
        if (dopo) query.after = dopo;
        let j;
        try { j = await this._request('GET', '/schedule', { query, token }); } catch (e) {
          if (e?.status === 404) break;
          throw e;
        }
        const qui = j?.data?.segments || [];
        let oltre = false;
        for (const x of qui) {
          if (new Date(x.start_time).getTime() >= fino) { oltre = true; break; }
          segmenti.push(x);
        }
        dopo = j?.pagination?.cursor || '';
        if (oltre || !dopo || !qui.length) break;
      }
      return { segmenti };
    });
    return r;
  }

  async creaSegmento(channelLogin, { inizio, fuso, dura, titolo = '', categoria = '' }) {
    return this._programmaChiama(channelLogin, async (id, token) => {
      const body = { start_time: inizio.toISOString(), timezone: fuso, duration: String(dura), is_recurring: true };
      if (titolo) body.title = String(titolo).slice(0, 140);
      if (categoria) body.category_id = String(categoria);
      const j = await this._request('POST', '/schedule/segment', { query: { broadcaster_id: id }, body, token });
      return { id: String(j?.data?.segments?.[0]?.id || '') };
    });
  }

  async sistemaSegmento(channelLogin, segmento, { titolo, categoria, dura } = {}) {
    return this._programmaChiama(channelLogin, async (id, token) => {
      const body = {};
      if (titolo) body.title = String(titolo).slice(0, 140);
      if (categoria) body.category_id = String(categoria);
      if (dura) body.duration = String(dura);
      await this._request('PATCH', '/schedule/segment', { query: { broadcaster_id: id, id: segmento }, body, token });
      return {};
    });
  }

  async togliSegmento(channelLogin, segmento) {
    const r = await this._programmaChiama(channelLogin, async (id, token) => {
      await this._request('DELETE', '/schedule/segment', { query: { broadcaster_id: id, id: segmento }, token });
      return {};
    });
    // Un segmento che non c'e' piu' e' un segmento tolto: e' quello che volevamo.
    return r.assente ? { ok: true } : r;
  }

  // ---- Punti canale: ricompense personalizzate (Custom Rewards) ----
  // Crea un premio a punti canale. Ritorna {id, title, cost} o lancia (es. 403
  // se manca lo scope channel:manage:redemptions, 400 se il titolo è duplicato).
  async creaReward(channelLogin, { titolo, costo, prompt, userInput } = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const body = {
      title: String(titolo || '').slice(0, 45),
      cost: Math.max(1, Math.round(Number(costo) || 100)),
      is_enabled: true,
    };
    // la descrizione si vede anche senza testo da scrivere
    if (prompt) body.prompt = String(prompt).slice(0, 200);
    if (userInput) body.is_user_input_required = true;
    const j = await this._request('POST', '/channel_points/custom_rewards', {
      query: { broadcaster_id: s.user_id }, body, token,
    });
    const r = j?.data?.[0];
    return r ? { id: r.id, title: r.title, cost: r.cost } : null;
  }

  // Elenca i premi GESTIBILI da noi (quelli creati dal nostro client).
  async listaRewards(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return [];
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const j = await this._request('GET', '/channel_points/custom_rewards', {
      query: { broadcaster_id: s.user_id, only_manageable_rewards: 'true' }, token,
    });
    return (j?.data || []).map((r) => ({ id: r.id, title: r.title, cost: r.cost, enabled: r.is_enabled }));
  }

  // Elenca TUTTI i premi a punti canale del canale (anche quelli non nostri): utile
  // per far vedere allo streamer quanti ne ha già e i nomi occupati.
  async listaRewardsTutti(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return [];
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const j = await this._request('GET', '/channel_points/custom_rewards', {
      query: { broadcaster_id: s.user_id }, token,
    });
    return (j?.data || []).map((r) => ({ id: r.id, title: r.title, cost: r.cost, enabled: r.is_enabled, richiedeTesto: !!r.is_user_input_required, descrizione: String(r.prompt || '') }));
  }

  // Elimina un premio (solo quelli creati da noi).
  async eliminaReward(channelLogin, rewardId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !rewardId) return false;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    await this._request('DELETE', '/channel_points/custom_rewards', {
      query: { broadcaster_id: s.user_id, id: rewardId }, token,
    });
    return true;
  }

  // Segna un riscatto come completato/annullato (solo per i premi nostri): così
  // nella coda Twitch non resta "in sospeso". Best-effort.
  async aggiornaRedemption(channelLogin, rewardId, redemptionId, status) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !rewardId || !redemptionId) return false;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    await this._request('PATCH', '/channel_points/custom_rewards/redemptions', {
      query: { broadcaster_id: s.user_id, reward_id: rewardId, id: redemptionId },
      body: { status: status === 'CANCELED' ? 'CANCELED' : 'FULFILLED' }, token,
    });
    return true;
  }

  // ── Sondaggi (Polls) ──────────────────────────────────────────────────────
  // Richiedono lo scope 'channel:manage:polls' sul token del broadcaster.
  // Crea un sondaggio; ritorna { id, titolo } o null.
  async creaSondaggio(channelLogin, { titolo, opzioni, durata }) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const j = await this._request('POST', '/polls', {
      body: {
        broadcaster_id: s.user_id,
        title: String(titolo || '').slice(0, 60),
        choices: (opzioni || []).slice(0, VOCI.sondaggio.max).map((t) => ({ title: String(t).slice(0, 25) })),
        duration: Math.min(1800, Math.max(15, Math.round(durata || 120))),
      }, token,
    });
    const p = j?.data?.[0];
    return p ? { id: p.id, titolo: p.title } : null;
  }

  // Sondaggio ATTIVO in corso (per chiuderlo senza conoscerne l'id) o null.
  async sondaggioAttivo(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const j = await this._request('GET', '/polls', { query: { broadcaster_id: s.user_id, first: 1 }, token });
    const p = j?.data?.[0];
    return p && p.status === 'ACTIVE' ? { id: p.id, titolo: p.title } : null;
  }

  // Termina un sondaggio (TERMINATED = mostra il risultato, ARCHIVED = nascondi).
  async chiudiSondaggio(channelLogin, pollId, { archivia = false } = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !pollId) return false;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    await this._request('PATCH', '/polls', { body: { broadcaster_id: s.user_id, id: pollId, status: archivia ? 'ARCHIVED' : 'TERMINATED' }, token });
    return true;
  }

  // ── Predizioni (Predictions) ──────────────────────────────────────────────
  // Richiedono lo scope 'channel:manage:predictions' sul token del broadcaster.
  // Crea una predizione; ritorna { id, titolo, esiti:[{id,titolo}] } o null.
  async creaPredizione(channelLogin, { titolo, esiti, finestra }) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const j = await this._request('POST', '/predictions', {
      body: {
        broadcaster_id: s.user_id,
        title: String(titolo || '').slice(0, 45),
        outcomes: (esiti || []).slice(0, VOCI.predizione.max).map((t) => ({ title: String(t).slice(0, 25) })),
        prediction_window: Math.min(1800, Math.max(30, Math.round(finestra || 120))),
      }, token,
    });
    const p = j?.data?.[0];
    return p ? { id: p.id, titolo: p.title, esiti: (p.outcomes || []).map((o) => ({ id: o.id, titolo: o.title })) } : null;
  }

  // Predizione ATTIVA o BLOCCATA in corso (con gli esiti, per risolverla) o null.
  async predizioneAttiva(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const j = await this._request('GET', '/predictions', { query: { broadcaster_id: s.user_id, first: 1 }, token });
    const p = j?.data?.[0];
    return p && (p.status === 'ACTIVE' || p.status === 'LOCKED')
      ? { id: p.id, titolo: p.title, stato: p.status, esiti: (p.outcomes || []).map((o) => ({ id: o.id, titolo: o.title })) }
      : null;
  }

  // Risolve una predizione su un esito vincente (esitoId). Senza esitoId → annulla.
  async risolviPredizione(channelLogin, predId, esitoId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !predId) return false;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const body = esitoId
      ? { broadcaster_id: s.user_id, id: predId, status: 'RESOLVED', winning_outcome_id: esitoId }
      : { broadcaster_id: s.user_id, id: predId, status: 'CANCELED' };
    await this._request('PATCH', '/predictions', { body, token });
    return true;
  }

  // Crea una clip sul canale indicato usando il token del broadcaster.
  // Ritorna { id, url, editUrl } oppure null se lo streamer non è live
  // (Twitch risponde 404 in quel caso) o se manca lo user_id.
  async createClip(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) {
      log.warn(`createClip: streamer ${channelLogin} sconosciuto o senza user_id`);
      return null;
    }
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      const j = await this._request('POST', '/clips', {
        query: { broadcaster_id: s.user_id },
        token,
      });
      const clip = j?.data?.[0];
      if (!clip) return null;
      return {
        id: clip.id,
        url: 'https://clips.twitch.tv/' + clip.id,
        editUrl: clip.edit_url,
      };
    } catch (e) {
      // 404 = canale offline: non è un errore, semplicemente niente clip
      if (e.status === 404) {
        log.debug(`createClip: ${channelLogin} non è live, clip saltata`);
        return null;
      }
      throw e;
    }
  }

  // COS'E' QUELLA CLIP. Quando la si crea, Twitch risponde con un id e basta: il
  // titolo, la durata, il gioco e l'anteprima nascono dopo, e sono suoi. Noi
  // salvavamo l'id e il MOTIVO per cui l'avevamo fatta — «modulo», «chat» — e nel
  // rapporto quel motivo finiva al posto del titolo: una parola tecnica dove uno
  // si aspetta di leggere cosa c'e' dentro.
  //
  // Cento per volta, come le dirette: un rapporto ne ha al massimo otto, ma
  // chiederle una per una sarebbe stata una chiamata per clip per ogni serata.
  async dettagliClip(ids) {
    const lista = [...new Set((ids || []).map((x) => String(x || '').trim()).filter(Boolean))].slice(0, 100);
    if (!lista.length) return [];
    const j = await this._request('GET', '/clips', { query: lista.map((i) => ['id', i]) });
    return (j?.data || []).map((c) => ({
      id: String(c.id || ''),
      titolo: String(c.title || '').trim(),
      durata: Number(c.duration) || 0,
      gioco: String(c.game_id || ''),
      anteprima: String(c.thumbnail_url || ''),
      visite: Number(c.view_count) || 0,
      autore: String(c.creator_name || ''),
    }));
  }

  // ------------------------------------------------------------- VIP
  // Richiedono lo scope 'channel:manage:vips' sul token del broadcaster.

  // Assegna il VIP. Ritorna { ok, gia?, motivo? }.
  async addVip(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return { ok: false, motivo: 'dati mancanti' };
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      await this._request('POST', '/channels/vips', { query: { broadcaster_id: s.user_id, user_id: userId }, token });
      return { ok: true };
    } catch (e) {
      if (e.status === 409) return { ok: true, gia: true };                       // è già VIP
      if (e.status === 422) return { ok: false, motivo: 'non ci sono più slot VIP liberi' };
      if (e.status === 401) return { ok: false, motivo: 'permesso mancante (ri-concedi i permessi)' };
      if (e.status === 400) return { ok: false, motivo: 'non posso (forse è mod o sei tu)' };
      log.warn('addVip:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Toglie il VIP. Ritorna { ok, motivo? }.
  async removeVip(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return { ok: false, motivo: 'dati mancanti' };
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      await this._request('DELETE', '/channels/vips', { query: { broadcaster_id: s.user_id, user_id: userId }, token });
      return { ok: true };
    } catch (e) {
      if (e.status === 404 || e.status === 422) return { ok: true, nonEra: true }; // non era VIP: ok lo stesso
      if (e.status === 401) return { ok: false, motivo: 'permesso mancante' };
      log.warn('removeVip:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Elenco MODERATORI del canale → [{ user_id, user_login, user_name }].
  // Serve lo scope 'moderation:read' sul token del broadcaster. Ritorna null (non
  // []) quando non si e' potuto chiedere: "nessun moderatore" e "non lo so" sono
  // risposte diverse, e chi legge deve poterle distinguere prima di riscrivere
  // qualcosa in base a questo elenco.
  async getModerators(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const fuori = [];
    let cursore = '';
    try {
      for (let giro = 0; giro < 10; giro++) {
        const query = { broadcaster_id: s.user_id, first: 100 };
        if (cursore) query.after = cursore;
        const j = await this._request('GET', '/moderation/moderators', { query, token });
        for (const m of j?.data || []) fuori.push(m);
        cursore = j?.pagination?.cursor || '';
        if (!cursore) break;
      }
      return fuori;
    } catch (e) {
      log.debug('getModerators:', e?.message || e);
      return null;
    }
  }

  // Elenco VIP attuali → [{ user_id, user_login, user_name }], oppure `null`
  // quando NON LO SAPPIAMO (permesso mancante, Twitch muto). Sono due cose
  // diverse: un elenco vuoto vuol dire «non c'e' nessun VIP», `null` vuol dire
  // «non l'ho potuto chiedere». Chi le confonde, la prima volta che Twitch
  // tossisce, tratta mezzo canale come se avesse perso il VIP.
  async getVips(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      const j = await this._request('GET', '/channels/vips', { query: { broadcaster_id: s.user_id, first: 100 }, token });
      return j?.data || [];
    } catch (e) { log.debug('getVips:', e?.message || e); return null; }
  }

  // UNA PERSONA E' ABBONATA, E A CHE LIVELLO (docs/WALKON.md). { sub, livello }
  // (livello 1, 2, 3; 0 se non e' sub), o null se Twitch non l'ha detto: un
  // «non lo so» non e' un «no».
  async abbonamento(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    const id = String(userId || '');
    if (!s?.user_id || !/^\d{1,20}$/.test(id)) return null;
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/subscriptions', { query: { broadcaster_id: s.user_id, user_id: id }, token });
      const r = (j?.data || []).find((x) => String(x?.user_id) === id);
      if (!r) return { sub: false, livello: 0 };
      const t = Number(r.tier) || 1000;
      return { sub: true, livello: t >= 3000 ? 3 : t >= 2000 ? 2 : 1 };
    } catch (e) { log.debug('abbonamento:', e?.message || e); return null; }
  }

  // CHI, FRA QUESTI, E' ABBONATO. Scope 'channel:read:subscriptions'.
  // Si chiede in blocchi da cento: una domanda sola per cento persone, invece
  // di cento domande. Torna un insieme di id, o `null` se non l'abbiamo potuto
  // chiedere — mai un insieme vuoto per dire «boh».
  async abbonati(channelLogin, userIds = []) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const ids = [...new Set((userIds || []).map((x) => String(x || '')).filter(Boolean))];
    if (!ids.length) return new Set();
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const fuori = new Set();
    try {
      for (let i = 0; i < ids.length; i += 100) {
        const params = new URLSearchParams();
        params.append('broadcaster_id', s.user_id);
        for (const id of ids.slice(i, i + 100)) params.append('user_id', id);
        const j = await this._request('GET', '/subscriptions?' + params.toString(), { token });
        for (const r of j?.data || []) if (r?.user_id) fuori.add(String(r.user_id));
      }
      return fuori;
    } catch (e) { log.debug('abbonati:', e?.message || e); return null; }
  }

  // CHI, FRA QUESTI, TI SEGUE. Scope 'moderator:read:followers'.
  // Twitch la fa chiedere una persona alla volta, e qui sta il punto: se UNA
  // chiamata cade, non si torna una fotografia a meta'. Una fotografia a meta'
  // si leggerebbe come «questi non ti seguono», e chi la usa per dare o
  // togliere ruoli farebbe un danno. O si sa di tutti, o non si sa.
  async seguono(channelLogin, persone = []) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const lista = (persone || []).map((p) => ({ login: String(p?.login || '').toLowerCase(), id: String(p?.id || '') }))
      .filter((p) => p.login && p.id);
    if (!lista.length) return new Set();
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const fuori = new Set();
    try {
      for (const p of lista) {
        const j = await this._request('GET', '/channels/followers', { query: { broadcaster_id: s.user_id, user_id: p.id }, token });
        if (j?.data?.[0]?.followed_at) fuori.add(p.login);
      }
      return fuori;
    } catch (e) { log.debug('seguono:', e?.message || e); return null; }
  }

  // LA FOTOGRAFIA DI TWITCH per un gruppo di persone: chi segue, chi e'
  // abbonato, chi e' VIP, chi e' moderatore. Un fatto che manca non c'e'
  // proprio: chi legge questa fotografia deve poter distinguere «no» da «non
  // lo so», e l'unico modo perche' non le confonda e' che il «non lo so» sia
  // l'assenza della chiave.
  async ruoliDi(channelLogin, gente = []) {
    const foto = {};
    const persone = (gente || []).map((g) => ({
      login: String(g?.login || '').toLowerCase(),
      id: String(g?.user_id || g?.userId || ''),
    })).filter((p) => p.login);
    if (!persone.length) return foto;

    const senza = persone.filter((p) => !p.id).map((p) => p.login);
    if (senza.length) {
      const trovati = await this.getUsersByLogin(senza);
      const mappa = new Map((trovati || []).map((u) => [String(u.login || '').toLowerCase(), String(u.id || '')]));
      for (const p of persone) if (!p.id) p.id = mappa.get(p.login) || '';
    }

    const mods = await this.getModerators(channelLogin);
    if (mods) foto.mod = new Set(mods.map((m) => String(m?.user_login || '').toLowerCase()).filter(Boolean));
    const vip = await this.getVips(channelLogin);
    if (vip) foto.vip = new Set(vip.map((v) => String(v?.user_login || '').toLowerCase()).filter(Boolean));
    const sub = await this.abbonati(channelLogin, persone.map((p) => p.id));
    if (sub) foto.sub = new Set(persone.filter((p) => p.id && sub.has(p.id)).map((p) => p.login));
    const seg = await this.seguono(channelLogin, persone);
    if (seg) foto.follower = seg;
    return foto;
  }

  // ------------------------------------------------------------- MODERAZIONE
  // Richiedono, sul token del broadcaster, gli scope 'moderator:manage:chat_messages'
  // (elimina) e 'moderator:manage:banned_users' (timeout). Il moderatore è il
  // broadcaster stesso (parliamo col suo account).

  // Elimina un singolo messaggio della chat. Ritorna { ok } o { ok:false, motivo }.
  async deleteMessage(channelLogin, messageId) {
    inOnda.segnaLavoro(channelLogin);
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !messageId) return { ok: false, motivo: 'dati mancanti' };
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      await this._request('DELETE', '/moderation/chat', {
        query: { broadcaster_id: s.user_id, moderator_id: s.user_id, message_id: messageId }, token,
      });
      return { ok: true };
    } catch (e) {
      if (e.status === 404) return { ok: true, giaVia: true };   // già sparito
      // 401 e' la chiave senza il permesso, 403 il conto che non modera il
      // canale: per chi deve rimediare e' la stessa cosa, un permesso da ridare.
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante (ri-concedi i permessi)' };
      // 400: il messaggio e' dello streamer o di un moderatore, o ha piu' di sei ore.
      if (e.status === 400) return { ok: false, motivo: 'non si può cancellare (è di un moderatore o dello streamer, o è troppo vecchio)' };
      if (e.status === 429) return { ok: false, motivo: 'troppe richieste' };
      log.debug('deleteMessage:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Da quanto un utente segue il canale → data ISO 'followed_at' o null.
  // Richiede lo scope 'moderator:read:followers' sul token del broadcaster.
  async getFollowAge(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return null;
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      const j = await this._request('GET', '/channels/followers', { query: { broadcaster_id: s.user_id, user_id: userId }, token });
      return j?.data?.[0]?.followed_at || null;
    } catch { return null; }
  }

  // LA CLASSIFICA DEI BIT, quella di Twitch. Scope 'bits:read'.
  // `periodo`: day | week | month | year | all (all ignora la data di inizio).
  //
  // Torna `null` quando NON LO SAPPIAMO — permesso mancante, Twitch muto — e un
  // elenco vuoto quando non ha cheerato nessuno. Sono due cose diverse: la prima
  // va detta, la seconda e' una risposta. Confonderle vorrebbe dire scrivere
  // «non ha ancora cheerato nessuno» a un canale che invece ci ha appena speso
  // duemila Bit, solo perche' manca un permesso.
  async getClassificaBit(channelLogin, { periodo = 'month', quanti = 10 } = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const p = ['day', 'week', 'month', 'year', 'all'].includes(periodo) ? periodo : 'month';
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/bits/leaderboard', {
        query: { count: Math.min(100, Math.max(1, Math.round(quanti) || 10)), period: p },
        token,
      });
      return (j?.data || []).map((r) => ({
        login: String(r.user_login || '').toLowerCase(),
        nome: String(r.user_name || r.user_login || '').slice(0, 40),
        posto: Math.max(1, Math.round(Number(r.rank) || 1)),
        bit: Math.max(0, Math.round(Number(r.score) || 0)),
      })).filter((r) => r.login);
    } catch (e) {
      log.debug(`getClassificaBit #${channelLogin}:`, e?.message || e);
      return null;
    }
  }

  // LE TRE LETTURE DEI REQUISITI DEL NEGOZIO (features/negozio-requisiti.js).
  // Tutte e tre distinguono «no» da «non lo so»: il secondo e' `null`, e chi
  // legge non lo scambia mai per un no.
  //
  // Il tier di una persona adesso: 0 = non e' abbonata, 1..3 il tier. Scope
  // 'channel:read:subscriptions'.
  async tierDi(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return null;
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/subscriptions', { query: { broadcaster_id: s.user_id, user_id: String(userId) }, token });
      const riga = (j?.data || []).find((r) => String(r?.user_id) === String(userId));
      if (!riga) return 0;
      const t = Math.round(Number(riga.tier) / 1000);
      return t >= 1 && t <= 3 ? t : null;
    } catch (e) { log.debug('tierDi:', e?.message || e); return null; }
  }

  // Da quando una persona segue il canale, in ms; 0 = non lo segue. Scope
  // 'moderator:read:followers'.
  async seguitoDal(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return null;
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/channels/followers', { query: { broadcaster_id: s.user_id, user_id: String(userId) }, token });
      const quando = Date.parse(j?.data?.[0]?.followed_at || '');
      return Number.isFinite(quando) && quando > 0 ? quando : 0;
    } catch (e) { log.debug('seguitoDal:', e?.message || e); return null; }
  }

  // I Bit di una persona nella classifica di sempre: la stessa di «!bit
  // sempre», chiesta per lei sola. Una classifica senza di lei vuol dire che
  // non ha mai cheerato. Scope 'bits:read'.
  async bitDi(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return null;
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/bits/leaderboard', { query: { count: 1, period: 'all', user_id: String(userId) }, token });
      const riga = (j?.data || []).find((r) => String(r?.user_id) === String(userId));
      if (riga) return Math.max(0, Math.round(Number(riga.score) || 0));
      return (j?.data || []).length ? null : 0;
    } catch (e) { log.debug('bitDi:', e?.message || e); return null; }
  }

  // Follower recenti del canale (dai più nuovi). [{ user_id, user_login, user_name, followed_at }].
  // Richiede lo scope 'moderator:read:followers' sul token del broadcaster.
  async getRecentFollowers(channelLogin, { first = 100, dopo = '' } = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return [];
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      const query = { broadcaster_id: s.user_id, first: Math.min(100, Math.max(1, first)) };
      if (dopo) query.after = dopo;
      const j = await this._request('GET', '/channels/followers', { query, token });
      const arr = j?.data || [];
      arr.cursore = j?.pagination?.cursor || '';
      arr.totale = j?.total || 0;
      return arr;
    } catch (e) { log.debug('getRecentFollowers:', e?.message || e); return []; }
  }

  // UNA PAGINA DELLA LISTA DEI FOLLOWER, per chi la scorre tutta (la scheda «I
  // tuoi follower»). A differenza di getRecentFollowers non tace gli errori:
  // un permesso che manca, Twitch che chiede di rallentare, un segnaposto
  // scaduto e Twitch giu' sono quattro cose da trattare in quattro modi, e
  // «nessuno» non e' una di queste.
  async paginaFollower(channelLogin, { dopo = '' } = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return { ok: false, motivo: 'canale' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const query = { broadcaster_id: s.user_id, first: 100 };
      if (dopo) query.after = dopo;
      const j = await this._request('GET', '/channels/followers', { query, token });
      return { ok: true, righe: j?.data || [], cursore: j?.pagination?.cursor || '', totale: Number(j?.total) || 0 };
    } catch (e) { return erroreDiPagina(e, !!dopo); }
  }

  // GLI ABBONATI, tutti: l'elenco di Twitch a pagine da cento. Serve a
  // proteggere chi ti sostiene prima di una pulizia in massa: costa una
  // chiamata ogni cento abbonati, invece di una ogni cento follower. Torna un
  // insieme di id, o null se non si e' potuto chiedere (mai un insieme vuoto
  // per dire «non lo so»).
  async elencoAbbonati(channelLogin, { pagineMax = 500 } = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    const fuori = new Set();
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      let cursore = '';
      for (let i = 0; i < pagineMax; i++) {
        const query = { broadcaster_id: s.user_id, first: 100 };
        if (cursore) query.after = cursore;
        const j = await this._request('GET', '/subscriptions', { query, token });
        for (const r of j?.data || []) if (r?.user_id && String(r.user_id) !== String(s.user_id)) fuori.add(String(r.user_id));
        cursore = j?.pagination?.cursor || '';
        if (!cursore) return fuori;
      }
      return fuori;
    } catch (e) { log.debug('elencoAbbonati:', e?.message || e); return null; }
  }

  // Quanti seguono il canale, adesso. Serve a far partire un obiettivo da dove
  // sei gia' arrivato invece che da zero. null = non si sa (permesso mancante).
  async quantiFollower(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/channels/followers', { query: { broadcaster_id: s.user_id, first: 1 }, token });
      return Number.isFinite(Number(j?.total)) ? Number(j.total) : null;
    } catch (e) { log.debug('quantiFollower:', e?.message || e); return null; }
  }

  // Quanti sono abbonati, adesso (e quanti punti valgono, che e' il numero che
  // Twitch usa per i traguardi). Richiede lo scope channel:read:subscriptions.
  async quantiSub(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/subscriptions', { query: { broadcaster_id: s.user_id, first: 1 }, token });
      return Number.isFinite(Number(j?.total)) ? Number(j.total) : null;
    } catch (e) { log.debug('quantiSub:', e?.message || e); return null; }
  }

  // Utenti in blocco per id (fino a 100). Basta il token applicazione.
  // [{ id, login, display_name, created_at, profile_image_url, description }].
  async getUsersByIds(ids) {
    const arr = (ids || []).filter(Boolean).map(String).slice(0, 100);
    if (!arr.length) return [];
    const params = new URLSearchParams();
    for (const id of arr) params.append('id', id);
    try {
      const j = await this._request('GET', '/users?' + params.toString());
      return j?.data || [];
    } catch (e) { log.debug('getUsersByIds:', e?.message || e); return []; }
  }

  // I PROFILI, dicendo se la domanda e' andata. getUsersByIds tace gli errori,
  // e qui non si puo': un id che manca dalla risposta vuol dire «Twitch non lo
  // trova piu'» (account chiuso o sospeso) solo se la risposta c'e' stata.
  async profiliPerId(ids) {
    const arr = [...new Set((ids || []).filter(Boolean).map(String))].slice(0, 100);
    if (!arr.length) return { ok: true, utenti: [] };
    const params = new URLSearchParams();
    for (const id of arr) params.append('id', id);
    try {
      const j = await this._request('GET', '/users?' + params.toString());
      return { ok: true, utenti: j?.data || [] };
    } catch (e) { return erroreDiPagina(e); }
  }

  // Questa persona segue il canale, e da quando? { ok, segue, quando } oppure
  // { ok:false } quando non si e' potuto chiedere.
  async seguitoDa(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return { ok: false, motivo: 'canale' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/channels/followers', { query: { broadcaster_id: s.user_id, user_id: String(userId) }, token });
      const r = j?.data?.[0];
      return { ok: true, segue: !!r?.followed_at, quando: r?.followed_at ? Date.parse(r.followed_at) || 0 : 0 };
    } catch (e) { return erroreDiPagina(e); }
  }

  // Utenti in blocco per login (fino a 100, che e' il tetto dell'endpoint).
  // Serve allo scudo: guardare cento profili con una chiamata invece che con
  // cento, perche' il secchio del rate limit e' per client e per utente e
  // durante un'ondata va speso per le difese, non per le anagrafiche.
  async getUsersByLogin(logins) {
    const arr = [...new Set((logins || []).filter(Boolean).map((l) => String(l).toLowerCase()))].slice(0, 100);
    if (!arr.length) return [];
    const params = new URLSearchParams();
    for (const l of arr) params.append('login', l);
    try {
      const j = await this._request('GET', '/users?' + params.toString());
      return j?.data || [];
    } catch (e) { log.debug('getUsersByLogin:', e?.message || e); return []; }
  }

  // Revoca un ban/timeout. Ritorna { ok } o { ok:false, motivo }.
  async unbanUser(channelLogin, userId) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return { ok: false, motivo: 'dati mancanti' };
    const token = await this.auth.getToken('broadcaster', channelLogin);
    try {
      await this._request('DELETE', '/moderation/bans', { query: { broadcaster_id: s.user_id, moderator_id: s.user_id, user_id: userId }, token });
      return { ok: true };
    } catch (e) {
      if (e.status === 400 || e.status === 404) return { ok: true, nonEra: true };  // non era bannato: ok
      if (e.status === 401) return { ok: false, motivo: 'permesso mancante' };
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Timeout (o ban se durataSec = 0) di un utente. Ritorna { ok } o { ok:false }.
  async timeoutUser(channelLogin, userId, durataSec = 60, reason = '') {
    inOnda.segnaLavoro(channelLogin);
    const s = streamers.get(channelLogin);
    if (!s?.user_id || !userId) return { ok: false, motivo: 'dati mancanti' };
    const token = await this.auth.getToken('broadcaster', channelLogin);
    const data = { user_id: String(userId), reason: String(reason || '').slice(0, 500) };
    if (durataSec > 0) data.duration = Math.min(1209600, Math.max(1, Math.round(durataSec))); // max 14 giorni
    try {
      await this._request('POST', '/moderation/bans', {
        query: { broadcaster_id: s.user_id, moderator_id: s.user_id }, token, body: { data },
      });
      return { ok: true };
    } catch (e) {
      // «Gia' bannato» Twitch lo dice con un 400 e le sue parole; il 409 e'
      // un'altra cosa: qualcuno sta cambiando proprio adesso lo stato di quella
      // persona, e si riprova. Scambiarli voleva dire dare per fatto un ban
      // mai avvenuto.
      if (e.status === 400 && /already banned/i.test(e?.message || '')) return { ok: true, gia: true };
      if (e.status === 400) return { ok: false, motivo: 'non posso (forse è mod/VIP o sei tu)' };
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante' };
      if (e.status === 429) return { ok: false, motivo: 'troppe richieste' };
      log.debug('timeoutUser:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // BLOCCO. Non è un ban: è la voce "blocca" del profilo, ed è l'unica cosa che
  // TOGLIE il follow. Un account bannato resta follower — il numero gonfiato dal
  // follow-bot resta gonfiato — mentre uno bloccato sparisce dalla lista follower
  // e non può più seguire. Contro i follow-bot è questa l'arma, non il ban.
  // PUT /helix/users/blocks, scope user:manage:blocked_users. Il blocco è a nome
  // dello streamer, non del canale: usa il suo token.
  async bloccaUtente(channelLogin, userId, motivo = 'follow-bot') {
    if (!userId) return { ok: false, motivo: 'dati mancanti' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      await this._request('PUT', '/users/blocks', {
        query: { target_user_id: String(userId), reason: 'spam', source_context: 'chat' }, token,
      });
      return { ok: true };
    } catch (e) {
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante' };
      if (e.status === 400) return { ok: false, motivo: 'non posso bloccarlo' };
      if (e.status === 429) return { ok: false, motivo: 'troppe richieste', riprova: e.reset || 0 };
      log.debug('bloccaUtente:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  async sbloccaUtente(channelLogin, userId) {
    if (!userId) return { ok: false, motivo: 'dati mancanti' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      await this._request('DELETE', '/users/blocks', { query: { target_user_id: String(userId) }, token });
      return { ok: true };
    } catch (e) {
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante' };
      if (e.status === 429) return { ok: false, motivo: 'troppe richieste', riprova: e.reset || 0 };
      log.debug('sbloccaUtente:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Shield Mode: la difesa nativa di Twitch, quella che lo streamer alzerebbe a
  // mano dalla dashboard quando è sotto attacco. Un solo interruttore che porta
  // con sé tutte le restrizioni che il canale ha configurato lì.
  // PUT /helix/moderation/shield_mode, scope moderator:manage:shield_mode.
  async shieldMode(channelLogin, attivo) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return { ok: false, motivo: 'dati mancanti' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      await this._request('PUT', '/moderation/shield_mode', {
        query: { broadcaster_id: s.user_id, moderator_id: s.user_id }, token,
        body: { is_active: !!attivo },
      });
      return { ok: true };
    } catch (e) {
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante' };
      log.debug('shieldMode:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Lo Shield Mode è già su? null se non si sa (permesso o rete).
  async shieldAcceso(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      const j = await this._request('GET', '/moderation/shield_mode', { query: { broadcaster_id: s.user_id, moderator_id: s.user_id }, token });
      return j?.data?.[0]?.is_active === true;
    } catch { return null; }
  }

  // Chat lenta: un messaggio ogni N secondi. Da sola non ferma un raid, ma
  // strozza il volume mentre le altre difese fanno effetto.
  async chatLenta(channelLogin, attivo, secondi = 10) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return { ok: false, motivo: 'dati mancanti' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      await this._request('PATCH', '/chat/settings', {
        query: { broadcaster_id: s.user_id, moderator_id: s.user_id }, token,
        body: { slow_mode: !!attivo, slow_mode_wait_time: Math.min(120, Math.max(3, Math.round(secondi))) },
      });
      return { ok: true };
    } catch (e) {
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante' };
      log.debug('chatLenta:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Le impostazioni della chat come sono adesso: servono a non spegnere alla
  // fine di un tempo quello che non avevamo acceso noi. null se non si sa.
  async leggiChat(channelLogin) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return null;
    try {
      const j = await this._request('GET', '/chat/settings', { query: { broadcaster_id: s.user_id } });
      return j?.data?.[0] || null;
    } catch { return null; }
  }

  // Cambia una o piu' impostazioni della chat (emote_mode, unique_chat_mode,
  // subscriber_mode, ...). Scope moderator:manage:chat_settings. Ritorna { ok }.
  async impostaChat(channelLogin, campi = {}) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return { ok: false, motivo: 'dati mancanti' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      await this._request('PATCH', '/chat/settings', {
        query: { broadcaster_id: s.user_id, moderator_id: s.user_id }, token, body: campi,
      });
      return { ok: true };
    } catch (e) {
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante' };
      log.debug('impostaChat:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }

  // Chat ai soli follower (o la riapre): la "serranda" durante un attacco
  // follow-bot. minMinuti = da quanto devono seguire (0 = anche appena seguiti).
  // Richiede lo scope moderator:manage:chat_settings. Ritorna { ok }.
  async chatSoloFollower(channelLogin, attivo, minMinuti = 0) {
    const s = streamers.get(channelLogin);
    if (!s?.user_id) return { ok: false, motivo: 'dati mancanti' };
    try {
      const token = await this.auth.getToken('broadcaster', channelLogin);
      await this._request('PATCH', '/chat/settings', {
        query: { broadcaster_id: s.user_id, moderator_id: s.user_id }, token,
        body: { follower_mode: !!attivo, follower_mode_duration: Math.max(0, Math.round(minMinuti)) },
      });
      return { ok: true };
    } catch (e) {
      if (e.status === 401 || e.status === 403) return { ok: false, motivo: 'permesso mancante' };
      log.debug('chatSoloFollower:', e?.message || e);
      return { ok: false, motivo: 'errore Twitch' };
    }
  }
}
