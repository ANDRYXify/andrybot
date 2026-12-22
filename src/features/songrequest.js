// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Richieste musicali in chat (SongRequest) via Spotify. Gli spettatori mettono
// un brano nella coda del broadcaster con !sr; !song mostra cosa sta suonando.
// Fa parte dell'add-on "Richieste Musicali": se il piano non lo include, o se lo
// streamer non ha collegato Spotify, i comandi restano inerti (con un avviso).
//
// Comandi:
//   !sr <canzone o artista>   aggiunge un brano alla coda
//   !song / !brano            mostra il brano in riproduzione
import { streamers, points, statoVivo } from '../db.js';
import * as economia from './economia.js';
import { canaleHa } from './accesso.js';
import * as spotify from './spotify.js';
import { makeLog } from '../logger.js';
import { aChi, aChiPuo, eStaff } from './risposte.js';
import { nomeIn } from './comandi-registro.js';
import { avvisaStreamer } from './recapito.js';

const log = makeLog('songrequest');

const taglia = (s) => String(s || '').trim();

// Scelte in sospeso per la disambiguazione ("intendi 1, 2 o 3?"). Chiave
// canale|utente → { candidati, ts, modo, costo }. In memoria, effimere.
const inSospeso = new Map();
const SCELTA_TTL = 90_000;                                     // 90s per scegliere
const chiaveScelta = (ch, u) => `${ch}|${String(u || '').toLowerCase()}`;

// Toglie dalla mappa le scelte scadute (solo quando cresce, per non sprecare).
function pulisciScadute() {
  if (inSospeso.size < 200) return;
  const ora = Date.now();
  for (const [k, v] of inSospeso) if (ora - v.ts > SCELTA_TTL) inSospeso.delete(k);
}

// Normalizza un titolo per confrontarlo: minuscolo, via (feat…)/[live] e le code
// tipo " - Remastered 2011", via la punteggiatura. Così "Flowers", "Flowers
// (Demo)" e "Flowers - Live" contano come lo stesso titolo.
// I BIT NON SI PERDONO. Un Cheer e' gia' speso quando il messaggio arriva: se
// la canzone poi non entra in coda (titolo mancante, non trovata, Spotify
// fermo, scelta scaduta), quei bit restano a chi li ha dati come una richiesta
// GIA' PAGATA, per un giorno. Il credito nasce appena arriva il Cheer e si
// consuma solo quando una canzone entra davvero: fra le due cose non c'e'
// nessuna strada che li perda. Sta su disco, cosi' un riavvio non lo cancella.
export const CREDITO_MS = 24 * 3600_000;
const CHIAVE_CREDITI = 'crediti-sr';
function crediti(channel, ora = Date.now()) {
  const c = statoVivo.leggi(channel, CHIAVE_CREDITI) || {};
  return Object.fromEntries(Object.entries(c).filter(([, v]) => v && v.n > 0 && Number(v.ts) > ora - CREDITO_MS));
}
export function creditoDi(channel, user, ora = Date.now()) {
  return crediti(channel, ora)[String(user || '').toLowerCase()]?.n || 0;
}
function daiCredito(channel, user, ora = Date.now()) {
  const c = crediti(channel, ora);
  const u = String(user || '').toLowerCase();
  c[u] = { n: (c[u]?.n || 0) + 1, ts: ora };
  statoVivo.scrivi(channel, CHIAVE_CREDITI, c);
}
function usaCredito(channel, user, ora = Date.now()) {
  const c = crediti(channel, ora);
  const u = String(user || '').toLowerCase();
  if (!c[u]) return false;
  c[u] = { ...c[u], n: c[u].n - 1 };
  if (c[u].n <= 0) delete c[u];
  statoVivo.scrivi(channel, CHIAVE_CREDITI, c);
  return true;
}
const NOTA_CREDITO = (cmd) => ` I tuoi bit valgono ancora per una canzone: riprova con !${cmd} e il titolo, entro 24 ore.`;

function normTitolo(s) {
  return String(s || '').toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\s-\s.*$/, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

// Dai candidati, se ci sono ≥2 brani con lo STESSO titolo ma artisti diversi (e
// la query non citava già l'artista giusto), ritorna quelli da far scegliere
// (max 3). Altrimenti null: nessuna ambiguità → si mette in coda il migliore.
function daScegliere(cands, q) {
  if (!Array.isArray(cands) || cands.length < 2) return null;
  const top = cands[0];
  const ql = String(q || '').toLowerCase();
  if (top.artista1 && ql.includes(top.artista1.toLowerCase())) return null;   // query già precisa
  const t = normTitolo(top.nome);
  if (!t) return null;
  const stessoTitolo = cands.filter((c) => normTitolo(c.nome) === t);
  const artisti = new Set(stessoTitolo.map((c) => (c.artista1 || '').toLowerCase()).filter(Boolean));
  return (stessoTitolo.length >= 2 && artisti.size >= 2) ? stessoTitolo.slice(0, 3) : null;
}

// Configurazione richieste musicali del canale: come si "paga" una richiesta.
//  · libero  → gratis, per tutti (default)   · sub    → riservato ai sub
//  · monete  → costa N monete del bot         · bit    → serve un Cheer ≥ N bit
//  · punti   → si richiede riscattando un premio a punti canale (vedi redemption)
function configMusica(channel) {
  const m = streamers.get(channel)?.settings?.musica || {};
  return {
    modo: ['libero', 'sub', 'monete', 'bit', 'punti'].includes(m.modo) ? m.modo : 'libero',
    costo: Math.max(0, Math.round(Number(m.costo)) || 0),
    premio: String(m.premio || '').trim(),
    disambigua: m.disambigua !== false,   // default: chiedi se più brani hanno lo stesso titolo
  };
}

// Mette in coda un brano GIÀ scelto (uri noto). Ritorna un messaggio per la chat.
// Aprire Spotify o ricollegarlo lo puo' fare solo lo streamer: il rimedio va a
// lui e ai mod, a chi ha chiesto la canzone si dice perche' non e' entrata.
async function accodaUri(channel, brano, prefissoOk, dalloStaff = false) {
  const r = await spotify.aggiungiInCoda(channel, brano.uri).catch(() => ({ ok: false, status: 0 }));
  if (r.ok) return { ok: true, msg: `${prefissoOk}${brano.nome} — ${brano.artisti} 🎶`, brano };
  if (r.status === 404) {
    return { ok: false, msg: aChiPuo(dalloStaff, {
      staff: '🎵 Nessun dispositivo Spotify attivo: apri Spotify e avvia la riproduzione.',
      pubblico: '🎵 Spotify del canale adesso è fermo: la canzone non è entrata in coda.',
    }) };
  }
  if (r.status === 401) {
    // il collegamento si ricuce solo dal pannello: lo streamer lo sappia anche
    // se in chat l'ha chiesto uno spettatore (una volta al giorno)
    avvisaStreamer(channel, {
      chiave: 'spotify-' + new Date().toISOString().slice(0, 10),
      vai: 'musica', oggetto: { it: 'Spotify si è scollegato', en: 'Spotify got disconnected', es: 'Spotify se ha desconectado' },
      testo: { it: 'Qualcuno ha chiesto una canzone ma il collegamento con Spotify è scaduto, quindi non è entrata in coda. Ricollegalo dal pannello, scheda Musica.',
        en: 'Someone requested a song but the Spotify connection expired, so it did not go into the queue. Reconnect it from the panel, Music tab.',
        es: 'Alguien pidió una canción pero la conexión con Spotify caducó, así que no entró en la cola. Vuelve a conectarla desde el panel, pestaña Música.' },
    }).catch(() => {});
    return { ok: false, msg: aChiPuo(dalloStaff, {
      staff: '🎵 Collegamento Spotify scaduto: ricollegalo dal pannello.',
      pubblico: '🎵 Spotify del canale adesso non risponde: la canzone non è entrata in coda.',
    }) };
  }
  return { ok: false, msg: '🎵 Non è stato possibile aggiungere il brano, riprova.' };
}

// Cerca un brano su Spotify e lo mette in coda. Ritorna un messaggio per la chat.
async function accoda(channel, q, prefissoOk, dalloStaff = false) {
  const brano = await spotify.cerca(channel, q).catch(() => null);
  if (!brano) return { ok: false, msg: `🎵 Non ho trovato "${q}" su Spotify.` };
  return accodaUri(channel, brano, prefissoOk, dalloStaff);
}

// LE RICHIESTE ENTRATE IN CODA, per !coda (chi l'ha chiesta) e !annulla.
// Spotify non toglie un brano dalla coda: una richiesta annullata si segna, la
// sentinella la salta quando arriva il suo turno, e le monete pagate tornano
// subito. Si tengono le ultime RICH_MAX delle ultime RICH_MS.
export const RICH_MAX = 50;
export const RICH_MS = 6 * 3600_000;
export const SENTINELLA_MS = 15_000;
const RICH = 'sr-richieste';
export function richiesteDi(channel, ora = Date.now()) {
  return (statoVivo.leggi(channel, RICH)?.voci || []).filter((r) => ora - r.ts < RICH_MS);
}
function scriviRichieste(channel, voci) { statoVivo.scrivi(channel, RICH, { voci: voci.slice(0, RICH_MAX) }); }
export function ricordaRichiesta(channel, brano, msg, costo = 0, ora = Date.now()) {
  if (!brano?.uri) return;
  scriviRichieste(channel, [{ uri: brano.uri, nome: brano.nome || '', artisti: brano.artisti || '', user: String(msg.user || '').toLowerCase(), display: msg.display || msg.user || '', costo: Math.max(0, Number(costo) || 0), ts: ora, annullata: false, saltata: false }, ...richiesteDi(channel, ora)]);
}

// La sentinella: una per canale, accesa solo finche' c'e' un'annullata da saltare.
const sentinelle = new Map();
export async function guardaAnnullate(channel, ora = Date.now()) {
  const voci = richiesteDi(channel, ora);
  const attese = voci.filter((r) => r.annullata && !r.saltata);
  if (!attese.length) return 'niente';
  const np = await spotify.oraSuona(channel).catch(() => null);
  const uri = np?.id ? 'spotify:track:' + np.id : '';
  const questa = attese.find((r) => r.uri === uri);
  if (!questa) return 'aspetta';
  // la stessa canzone chiesta di nuovo da qualcun altro, e non annullata: resta
  const ancoraVoluta = voci.some((r) => r.uri === uri && !r.annullata && r.ts > questa.ts);
  questa.saltata = true;
  scriviRichieste(channel, voci);
  if (ancoraVoluta) return 'voluta';
  await spotify.salta(channel).catch(() => false);
  return 'saltata';
}
function accendiSentinella(channel) {
  if (sentinelle.has(channel)) return;
  const fine = Date.now() + 2 * 3600_000;
  const t = setInterval(async () => {
    const e = await guardaAnnullate(channel).catch(() => 'aspetta');
    if (e === 'niente' || Date.now() > fine) { clearInterval(t); sentinelle.delete(channel); }
  }, SENTINELLA_MS);
  t.unref?.();
  sentinelle.set(channel, t);
}
// Dopo un riavvio le annullate stanno ancora nel database: quando il canale
// torna, la sentinella si riaccende da li', se c'e' ancora qualcosa da saltare.
export function riprendiSentinella(channel, ora = Date.now()) {
  if (!richiesteDi(channel, ora).some((r) => r.annullata && !r.saltata)) return false;
  accendiSentinella(channel);
  return true;
}

// Ritorna true se il messaggio era un comando SongRequest (gestito).
export async function trySongRequest(msg, say) {
  try {
    if (!msg) return false;
    const testo = taglia(msg.text);
    if (!testo.startsWith('!')) return false;
    const sp = testo.indexOf(' ');
    const cmd = (sp < 0 ? testo.slice(1) : testo.slice(1, sp)).toLowerCase();
    const channel = msg.channel;

    if (['sr', 'songrequest', 'richiedi', 'canzone'].includes(cmd)) {
      if (!canaleHa(channel, 'musica')) return true;                 // richiede l'add-on Musica
      const cfg = configMusica(channel);
      // in modo bit: il Cheer pagato diventa subito un credito (vedi CREDITO_MS)
      const aBit = cfg.modo === 'bit';
      if (aBit && (Number(msg.tags?.bits) || 0) >= cfg.costo && cfg.costo > 0) daiCredito(channel, msg.user);
      const conCredito = (t) => (aBit && creditoDi(channel, msg.user) ? t + NOTA_CREDITO(cmd) : t);
      const esitoBit = (esito) => { if (esito.ok && aBit) usaCredito(channel, msg.user); return esito.ok ? esito.msg : conCredito(esito.msg); };
      if (!spotify.collegato(channel)) {
        say(conCredito(aChiPuo(eStaff(msg), {
          staff: '🎵 Richieste musicali non attive: Spotify non è collegato, si collega dal pannello.',
          pubblico: '🎵 Le richieste musicali qui non sono attive.',
        })));
        return true;
      }
      const nome = msg.display || msg.user;
      let q = sp < 0 ? '' : taglia(testo.slice(sp + 1));
      const kScelta = chiaveScelta(channel, msg.user);

      // 0) RISOLUZIONE di una scelta in sospeso: "!sr 2" dopo un "intendi 1,2,3?".
      //    I controlli di permesso/costo sono già stati fatti quando abbiamo
      //    chiesto: qui, per le monete, ricontrolliamo solo il saldo e addebitiamo.
      const pend = inSospeso.get(kScelta);
      if (pend && /^\d+$/.test(q)) {
        inSospeso.delete(kScelta);
        if (Date.now() - pend.ts > SCELTA_TTL) { say(conCredito(`🎵 ${nome}, la scelta è scaduta: rifai la richiesta con !${cmd} <canzone>.`)); return true; }
        const scelto = pend.candidati[parseInt(q, 10) - 1];
        if (!scelto) { say(`🎵 ${nome}, scegli un numero tra 1 e ${pend.candidati.length}.`); return true; }
        if (pend.modo === 'monete') {
          const saldo = points.get(channel, msg.user);
          if (saldo < pend.costo) { say(`🎵 ${nome}, ti servono ${pend.costo} monete (ne hai ${saldo}).`); return true; }
        }
        const esito = await accodaUri(channel, scelto, '🎵 In coda: ', eStaff(msg));
        if (esito.ok && pend.modo === 'monete') economia.togli(channel, msg.user, pend.costo);
        if (esito.ok) ricordaRichiesta(channel, esito.brano, msg, pend.modo === 'monete' ? pend.costo : 0);
        say(esitoBit(esito));
        return true;
      }

      // le richieste a PUNTI CANALE non passano da !sr: si riscatta il premio
      if (cfg.modo === 'punti') { say(`🎵 ${nome}, per richiedere una canzone riscatta il premio a punti canale${cfg.premio ? ` "${cfg.premio}"` : ''} 🎁`); return true; }
      // riservato ai sub
      if (cfg.modo === 'sub' && !(msg.isSub || msg.isMod || msg.isBroadcaster)) { say(`🎵 ${nome}, le richieste musicali sono riservate ai sub.`); return true; }
      // serve un Cheer di almeno N bit nel messaggio
      // (o un credito di bit rimasto da una richiesta che non era entrata)
      if (aBit && !creditoDi(channel, msg.user)) { say(`🎵 ${nome}, servono almeno ${cfg.costo} bit (un Cheer nel messaggio) per richiedere una canzone.`); return true; }
      // in modo "bit" togliamo i cheermote dal testo (es. "Cheer100")
      if (cfg.modo === 'bit') q = q.replace(/\b[A-Za-z]+\d+\b/g, ' ').replace(/\s+/g, ' ').trim();
      if (!q) { aChi(msg, say)(conCredito(`🎵 Si chiede così: !${nomeIn(msg.channel, 'sr')} e il titolo o l'artista, tipo !${nomeIn(msg.channel, 'sr')} Bohemian Rhapsody.`)); return true; }
      // costo in monete: controlla il saldo (l'addebito avviene solo se il brano entra in coda)
      if (cfg.modo === 'monete') {
        const saldo = points.get(channel, msg.user);
        if (saldo < cfg.costo) { say(`🎵 ${nome}, ti servono ${cfg.costo} monete per richiedere (ne hai ${saldo}).`); return true; }
      }

      // DISAMBIGUAZIONE: se più brani hanno lo stesso titolo (artisti diversi),
      // chiediamo quale invece di indovinare. La scelta erediterà modo/costo già
      // validati qui sopra, così "!sr 2" non ripassa dai controlli.
      if (cfg.disambigua) {
        const cands = await spotify.cercaMulti(channel, q, 5).catch(() => []);
        if (!cands.length) { say(conCredito(`🎵 Non ho trovato "${q}" su Spotify.`)); return true; }
        const scelte = daScegliere(cands, q);
        if (scelte) {
          pulisciScadute();
          inSospeso.set(kScelta, { candidati: scelte, ts: Date.now(), modo: cfg.modo, costo: cfg.costo });
          const elenco = scelte.map((c, i) => `${i + 1}) ${c.nome} — ${c.artisti}`).join(' · ');
          const numeri = scelte.map((_, i) => i + 1).join('/');
          say(`🎵 ${nome}, quale intendi? ${elenco} — rispondi con !${cmd} ${numeri} (entro 90s)`);
          return true;
        }
        const esito = await accodaUri(channel, cands[0], '🎵 In coda: ', eStaff(msg));
        if (esito.ok && cfg.modo === 'monete') economia.togli(channel, msg.user, cfg.costo);
        say(esitoBit(esito));
        return true;
      }

      // disambiguazione spenta: comportamento classico (primo risultato Spotify)
      const esito = await accoda(channel, q, '🎵 In coda: ', eStaff(msg));
      if (esito.ok && cfg.modo === 'monete') economia.togli(channel, msg.user, cfg.costo);
      if (esito.ok) ricordaRichiesta(channel, esito.brano, msg, cfg.modo === 'monete' ? cfg.costo : 0);
      say(esitoBit(esito));
      return true;
    }

    if (['song', 'brano', 'nowplaying', 'np'].includes(cmd)) {
      if (!canaleHa(channel, 'musica')) return true;
      if (!spotify.collegato(channel)) return true;
      const np = await spotify.inRiproduzione(channel).catch(() => null);
      say(np ? `🎶 Ora suona: ${np.nome} — ${np.artisti}` : '🎶 Niente in riproduzione al momento.');
      return true;
    }

    // !coda: i prossimi brani, con chi li ha chiesti. Si legge come !song: per tutti.
    if (['coda', 'queue', 'codamusica'].includes(cmd)) {
      if (!canaleHa(channel, 'musica')) return true;
      if (!spotify.collegato(channel)) return true;
      const c = await spotify.coda(channel, 5).catch(() => ({ ok: false }));
      if (!c.ok) { say('🎵 Adesso non riesco a leggere la coda di Spotify.'); return true; }
      const voci = richiesteDi(channel);
      const da = (uri) => { const r = voci.find((x) => x.uri === uri && !x.annullata); return r ? ` (${r.display})` : ''; };
      // una canzone la cui ultima richiesta e' annullata (e non ancora saltata) non si mostra: sta per essere saltata
      const annullataViva = (uri) => { const ultima = voci.find((x) => x.uri === uri); return !!ultima && ultima.annullata && !ultima.saltata; };
      const prossimi = c.prossimi.filter((t) => !annullataViva(t.uri));
      say(prossimi.length
        ? '🎵 In coda: ' + prossimi.map((t, i) => `${i + 1}. ${t.nome} — ${t.artisti}${da(t.uri)}`).join(' · ')
        : `🎵 La coda è vuota: chiedi una canzone con !${nomeIn(channel, 'sr')}.`);
      return true;
    }

    // !annulla: toglie l'ultima propria richiesta ancora in coda. Solo la propria.
    if (['annulla', 'annullasr', 'tolgo'].includes(cmd)) {
      if (!canaleHa(channel, 'musica')) return true;
      if (!spotify.collegato(channel)) return true;
      const nome = msg.display || msg.user;
      const u = String(msg.user || '').toLowerCase();
      const voci = richiesteDi(channel);
      const mie = voci.filter((r) => r.user === u && !r.annullata && !r.saltata);
      if (!mie.length) { say(`🎵 ${nome}, non hai canzoni in coda da togliere.`); return true; }
      const c = await spotify.coda(channel, 50).catch(() => ({ ok: false }));
      if (!c.ok) { say('🎵 Adesso non riesco a leggere la coda di Spotify: riprova fra poco.'); return true; }
      const r = mie.find((x) => c.prossimi.some((t) => t.uri === x.uri));
      if (!r) { say(c.ora?.uri === mie[0].uri ? `🎵 ${nome}, «${mie[0].nome}» sta già suonando.` : `🎵 ${nome}, la tua canzone non è più in coda.`); return true; }
      r.annullata = true;
      scriviRichieste(channel, voci);
      const rese = r.costo ? economia.regala(channel, u, r.costo, 'richiesta musicale annullata') : 0;
      accendiSentinella(channel);
      say(`🎵 ${nome}, tolta: ${r.nome}. Quando arriva il suo turno la salto.${rese ? ` Ti ho reso ${rese} monete.` : ''}`);
      return true;
    }

    return false;
  } catch (e) {
    log.error('trySongRequest:', e?.message || e);
    return false;
  }
}

// Richiesta musicale via PUNTI CANALE: chiamata quando arriva un riscatto. Se il
// canale è in modo "punti" e il premio riscattato ha il nome configurato, il
// testo del riscatto (user_input) è la canzone → la mettiamo in coda.
// Ritorna true se ha gestito il riscatto (per non doppiarlo con altri alert).
//
// `premiatore` ha la forma di helix (aggiornaRedemption): helix su Twitch,
// premiKick su Kick. «Punti rimborsati» si dice solo dove il rifiuto rimborsa
// per documentazione, cioe' su Twitch: Kick non lo dice, e non si promette.
export async function perRedemptionMusica(premiatore, channel, data, say) {
  try {
    const cfg = configMusica(channel);
    if (cfg.modo !== 'punti' || !cfg.premio) return false;
    if (!canaleHa(channel, 'musica') || !spotify.collegato(channel)) return false;
    const titolo = String(data?.reward?.title || '').trim().toLowerCase();
    if (titolo !== cfg.premio.toLowerCase()) return false;
    const chi = data?.user_name || data?.user_login || 'qualcuno';
    const rewardId = data?.reward?.id, redId = data?.id;
    // FULFILLED (consegnato) se il brano entra in coda, CANCELED (=rimborsa i
    // punti) se non lo troviamo o fallisce. Funziona per i premi gestibili
    // dall'app; con un premio creato a mano da Twitch, Twitch non lo consente e
    // il rimborso non avviene (in quel caso non promettiamo un rimborso).
    const segna = async (stato) => {
      if (!premiatore?.aggiornaRedemption || !rewardId || !redId) return false;
      try { return await premiatore.aggiornaRedemption(channel, rewardId, redId, stato); }
      catch { return false; }
    };
    const rimborsa = (data?.piattaforma || 'twitch') === 'twitch';
    const q = taglia(data?.user_input);
    if (!q) {
      const rimb = await segna('CANCELED');
      say(`🎵 ${chi}, scrivi il nome della canzone nel riscatto!${rimb && rimborsa ? ' Punti rimborsati.' : ''}`);
      return true;
    }
    const esito = await accoda(channel, q, `🎵 ${chi} ha messo in coda: `);
    if (esito.ok) { await segna('FULFILLED'); say(esito.msg); }
    else { const rimb = await segna('CANCELED'); say(esito.msg + (rimb && rimborsa ? ' Punti rimborsati.' : '')); }
    return true;
  } catch (e) {
    log.error('perRedemptionMusica:', e?.message || e);
    return false;
  }
}
