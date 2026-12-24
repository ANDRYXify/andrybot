// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL RAPPORTO DI FINE DIRETTA: com'e' andata, in poche righe, allo streamer in
// privato, appena chiude.
//
// Niente cervello e niente aggettivi: numeri. Quello che il bot ha gia' in casa
// (messaggi, eventi, clip, presenze, donazioni) si legge dal database al momento
// di chiudere, con la finestra della diretta; quello che passa e non resta (gli
// spettatori a ogni giro) si tiene in memoria durante la diretta. Cosi' un
// riavvio del bot a meta' serata perde al massimo il picco, non il rapporto.
//
// L'inizio della diretta e' l'istante in cui il bot l'ha vista partire; se e'
// ripartito a diretta in corso, e' l'inizio della diretta corrente delle
// presenze (dirette_viste), che sopravvive ai riavvii. La fine e' adesso.
import { db, streamers, presenze as store, padroneDi, statoVivo } from '../db.js';
import { config } from '../config.js';
import { migliaia as migliaiaBit, chiHaCheerato } from './bit.js';
import { regaliDaRaffica } from './regali.js';
import { guscioHtml, rigaHtml, numeriHtml, podioHtml, sezioneHtml, cartaLinkHtml, tastoHtml, dueColonneHtml, codiceDi, codiceTesto } from './posta.js';

const norm = (s) => String(s || '').toLowerCase().trim();
// canale → la serata: { inizio, picco, giri, categorie, piattaforme }, e in
// `piattaforme` una diretta per piattaforma: { primo, inizio, fine, prima,
// picco, somma, giri, ultimo } (`prima`: il tempo in onda dei tratti gia'
// finiti, se la piattaforma si e' fermata ed e' ripartita dentro la serata)
const sessioni = new Map();

// UNA SERATA, PIU' PIATTAFORME (docs/STATISTICHE.md, «Una serata, piu'
// piattaforme»). Chi trasmette insieme su Twitch e su Kick fa UNA serata: si
// apre col primo «in onda» e si chiude con l'ultimo «fine». Dentro, ogni
// piattaforma tiene i suoi numeri, e quelli della serata si ricavano da quelli,
// non si contano due volte:
//  · il PICCO e' il massimo della SOMMA presa nello stesso momento (l'ultimo
//    numero di ogni piattaforma in onda, se e' di questo giro), non la somma dei
//    picchi, che possono essere a ore diverse;
//  · la MEDIA e' la somma delle medie, ognuna pesata sul tempo che quella
//    piattaforma e' stata in onda: con una sola piattaforma e' la sua media.
export const PIATTAFORMA_DI_SERIE = 'twitch';
export const FRESCO_MS = 6 * 60_000;
const normP = (p) => norm(p) || PIATTAFORMA_DI_SERIE;
const NOMI_PIATTAFORMA = { twitch: 'Twitch', kick: 'Kick', youtube: 'YouTube' };
export const nomePiattaforma = (p) => NOMI_PIATTAFORMA[normP(p)] || normP(p);

// Dove va il rapporto: Telegram di serie (se la chat privata c'e'), la mail
// solo se lo streamer l'ha accesa. `attivo` e' il nome della prima versione.
//
// E QUANDO (docs/RAPPORTO.md, «A attività finita»): «attivita», di serie,
// aspetta che tutti i canali restino spenti per `pausaMin` minuti, e una
// ripartenza nel frattempo e' la stessa attività; «avvio» scrive un rapporto
// per ogni partenza, come prima. Sotto `minimoMin` minuti in onda il rapporto
// non si scrive: e' una prova. `riannuncia` rimanda l'«è live» a ogni ripartenza.
export const PAUSA_MIN = 10, MINIMO_MIN = 2;
const entro = (v, da, a, base) => (v == null || v === '' || !Number.isFinite(Number(v)) ? base : Math.min(a, Math.max(da, Math.round(Number(v)))));
export function normalizza(b) {
  const r = (b && typeof b === 'object') ? b : {};
  return {
    telegram: (r.telegram ?? r.attivo) !== false,
    mail: r.mail === true,
    quando: r.quando === 'avvio' ? 'avvio' : 'attivita',
    pausaMin: entro(r.pausaMin, 2, 60, PAUSA_MIN),
    minimoMin: entro(r.minimoMin, 0, 30, MINIMO_MIN),
    riannuncia: r.riannuncia === true,
  };
}
export const cfg = (channel) => normalizza(streamers.get(norm(channel))?.settings?.rapporto);
// Quanto si aspetta chi cade prima di dirlo finito.
export const attesaMs = (channel) => { const c = cfg(channel); return c.quando === 'avvio' ? 0 : c.pausaMin * 60_000; };

// DA QUANDO E' COMINCIATA non e' una cosa che ci ricordiamo noi: e' una cosa
// che sappiamo. La dice la piattaforma quando va in onda, e quando non ce
// l'abbiamo sotto mano la sanno le presenze, che quella data la scrivono sul
// disco. La nostra memoria e' l'ultima delle tre, non la prima: se fosse la
// prima, un riavvio farebbe ricominciare la serata da adesso.
function daQuando(ch, inizio, ora) {
  if (inizio > 0 && inizio <= ora) return inizio;
  const vista = Number(store.diretta(ch)?.corrente_ts) || 0;
  return (vista > 0 && vista <= ora) ? vista : ora;
}

const nuovaPiattaforma = (inizio) => ({ primo: inizio, inizio, fine: 0, prima: 0, picco: 0, somma: 0, giri: 0, ultimo: null });
// `ferma`: da quando nessuna piattaforma e' in onda (0 se qualcuna lo e');
// `pause`: i buchi gia' chiusi da una ripartenza; `riavvio`: la pausa l'ha
// messa un riavvio del bot, non lo streamer, e se riparte non e' un buco.
const nuovaSerata = (inizio) => ({ id: 'att:' + inizio, inizio, picco: 0, giri: 0, categorie: new Map(), piattaforme: new Map(), pause: [], ferma: 0, riavvio: false });
const altreInOnda = (s, p) => [...s.piattaforme].some(([q, x]) => q !== p && !x.fine);

// L'ATTIVITA' SOPRAVVIVE AI RIAVVII: la sessione si scrive sul disco a ogni
// giro e a ogni pausa (stato_vivo, «attivita»), e all'avvio si rimette in piedi
// come una pausa cominciata l'ultima volta che il bot l'ha vista. Se la diretta
// c'e' ancora, il primo giro la riprende; se e' finita mentre il bot era
// spento, allo scadere dell'attesa il rapporto si scrive lo stesso.
export const RIAVVIO_MS = 10 * 60_000;
function ricorda(ch, s, ora = Date.now()) {
  statoVivo.scrivi(ch, 'attivita', { ...s, visto: ora, categorie: [...s.categorie], piattaforme: [...s.piattaforme] });
}
export function ripristina(channel, d) {
  const ch = norm(channel);
  if (!ch || !d || !Number(d.inizio) || sessioni.has(ch)) return null;
  const visto = Number(d.visto) || Number(d.inizio);
  const s = { ...nuovaSerata(Number(d.inizio)), ...d, categorie: new Map(d.categorie || []), piattaforme: new Map(d.piattaforme || []), pause: d.pause || [] };
  if (!s.ferma) {
    s.ferma = visto; s.riavvio = true;
    for (const x of s.piattaforme.values()) if (!x.fine) x.fine = visto;
  }
  delete s.visto;
  sessioni.set(ch, s);
  return s;
}
export function ripristinaTutte() {
  return statoVivo.tutti('attivita', 7 * 86_400_000).filter((r) => ripristina(r.channel, r.dato)).map((r) => r.channel);
}

// Tutti i canali spenti: l'attività aspetta. Quanto, lo dice lo streamer; dopo
// un riavvio almeno due giri, per dare al primo il tempo di rivederla.
export function sospendi(channel, { ora = Date.now() } = {}) {
  const ch = norm(channel);
  const s = sessioni.get(ch);
  if (!s || s.ferma || [...s.piattaforme.values()].some((x) => !x.fine)) return false;
  s.ferma = ora;
  ricorda(ch, s, ora);
  return true;
}
export const inPausa = (channel) => !!sessioni.get(norm(channel))?.ferma;
export function scadenza(channel) {
  const ch = norm(channel);
  const s = sessioni.get(ch);
  if (!s?.ferma) return 0;
  const attesa = attesaMs(ch);
  return s.ferma + (s.riavvio ? Math.max(attesa, RIAVVIO_MS) : attesa);
}
export const scaduta = (channel, ora = Date.now()) => inPausa(channel) && ora >= scadenza(channel);
// UNA PIATTAFORMA SOLA CHE CADE, con le altre ancora in onda: l'attività non va in
// pausa, ma l'attesa e' la stessa. Fino a quando la si aspetta (0 se e' in onda,
// se non c'e' o se non si aspetta nessuno), e se quella che torna e' in tempo.
export function scadenzaDi(channel, piattaforma) {
  const ch = norm(channel), fine = sessioni.get(ch)?.piattaforme.get(normP(piattaforma))?.fine, attesa = attesaMs(ch);
  return fine && attesa ? fine + attesa : 0;
}
export const tornata = (channel, piattaforma, ora = Date.now()) => ora < scadenzaDi(channel, piattaforma);
// L'attività in corso, per chi deve dire «è la stessa diretta» (le presenze).
export const idAttivita = (channel) => sessioni.get(norm(channel))?.id || '';
// Le attività in onda adesso, col loro inizio: per quello che si deve a una diretta
// finche' c'e' (la storia di Instagram).
export const inOndaAdesso = () => [...sessioni].filter(([, s]) => !s.ferma).map(([canale, s]) => ({ canale, inizio: s.inizio }));

export function apri(channel, { ora = Date.now(), inizio = 0, piattaforma = PIATTAFORMA_DI_SERIE } = {}) {
  const ch = norm(channel);
  if (!ch) return null;
  const p = normP(piattaforma);
  const da = daQuando(ch, Number(inizio) || 0, ora);
  let s = sessioni.get(ch);
  const sua = s?.piattaforme.get(p);
  // Riaprire la STESSA diretta non la ricomincia. Il picco e la media di stasera
  // sono di stasera: un secondo rilevamento della stessa serata — il bot che
  // riparte, il giro che ripassa — non deve azzerarli. Una diretta con un altro
  // inizio sulla stessa piattaforma e' una serata nuova, ma solo se nessun'altra
  // piattaforma e' in onda: se no e' la stessa serata, ripresa li'.
  if (sua && !sua.fine && (sua.inizio === da || altreInOnda(s, p))) return s;
  // In pausa e' la stessa attività che riparte: il buco resta scritto, tranne
  // quello di un riavvio, quando la diretta probabilmente c'era. Scaduta la
  // pausa, chi chiama ha gia' chiuso l'attività (bot.js, _attivitaRiparte).
  if (s?.ferma) {
    if (!s.riavvio) s.pause.push({ da: s.ferma, a: Math.max(s.ferma, Math.min(da, ora)) });
    s.ferma = 0; s.riavvio = false;
  } else if (s && sua && !altreInOnda(s, p)) s = null;
  if (!s) { s = nuovaSerata(da); sessioni.set(ch, s); }
  s.inizio = Math.min(s.inizio, da);
  const gia = s.piattaforme.get(p);
  // ripartita dentro la stessa serata: il tratto di prima resta, col suo tempo
  if (gia) { gia.prima += Math.max(0, gia.fine - gia.inizio); gia.inizio = Math.max(da, gia.fine); gia.fine = 0; }
  else s.piattaforme.set(p, nuovaPiattaforma(da));
  ricorda(ch, s, ora);
  return s;
}

// Un giro, con gli spettatori di quel momento su una piattaforma. Senza una
// sessione aperta (bot ripartito a diretta in corso) se ne apre una che parte
// dall'inizio che le presenze ricordano.
// La categoria si conta nello stesso giro degli spettatori: la quota di tempo
// di ogni categoria e' la sua parte dei giri, e un giro senza spettatori validi
// non conta per nessuno dei due (docs/STRUMENTI.md, il media kit).
export function osservaGiro(channel, { spettatori = null, categoria = '', ora = Date.now(), piattaforma = PIATTAFORMA_DI_SERIE } = {}) {
  const ch = norm(channel);
  if (!ch) return null;
  const p = normP(piattaforma);
  let s = sessioni.get(ch);
  if (!s || !s.piattaforme.get(p) || s.piattaforme.get(p).fine) s = apri(ch, { ora, piattaforma: p });
  const x = s.piattaforme.get(p);
  // «non lo so» non e' zero: Number(null) fa 0, e un giro senza il numero
  // abbasserebbe la media con una serata vuota che non c'e' stata
  const n = spettatori == null || spettatori === '' ? NaN : Number(spettatori);
  if (Number.isFinite(n) && n >= 0) {
    x.picco = Math.max(x.picco, n); x.somma += n; x.giri++; x.ultimo = { n, ora };
    let insieme = 0;
    for (const q of s.piattaforme.values()) if (!q.fine && q.ultimo && ora - q.ultimo.ora <= FRESCO_MS) insieme += q.ultimo.n;
    s.picco = Math.max(s.picco, insieme);
    s.giri++;
    const c = String(categoria || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (c) s.categorie.set(c, (s.categorie.get(c) || 0) + 1);
  }
  ricorda(ch, s, ora);
  return s;
}

// Una piattaforma ha finito, la serata forse no: i suoi numeri restano, e da
// adesso non conta piu' nella somma di chi e' in onda.
export function chiudiPiattaforma(channel, piattaforma, { ora = Date.now() } = {}) {
  const x = sessioni.get(norm(channel))?.piattaforme.get(normP(piattaforma));
  if (x && !x.fine) x.fine = ora;
  return !!x;
}

// Le piattaforme in onda nella serata aperta, adesso.
export function inOndaSu(channel) {
  const s = sessioni.get(norm(channel));
  return s ? [...s.piattaforme].filter(([, x]) => !x.fine).map(([p]) => p) : [];
}

const categorieDi = (s) => [...(s.categorie || new Map())].map(([nome, giri]) => ({ nome, giri })).sort((a, b) => b.giri - a.giri || (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0));
const mediaDi = (x) => (x.giri ? Math.round(x.somma / x.giri) : 0);

// I numeri di ogni piattaforma e quelli della serata, a un certo istante.
function numeri(s, ora) {
  const fine = s.ferma || ora;
  const durataMs = Math.max(0, fine - s.inizio - s.pause.reduce((t, b) => t + (b.a - b.da), 0));
  const piattaforme = [...s.piattaforme].map(([piattaforma, x]) => {
    const fine = x.fine || ora;
    return { piattaforma, inizio: x.primo, fine, durataMs: x.prima + Math.max(0, fine - x.inizio), picco: x.picco, media: mediaDi(x), giri: x.giri };
  }).sort((a, b) => a.inizio - b.inizio || (a.piattaforma < b.piattaforma ? -1 : 1));
  // la media della serata: ogni media pesata sul suo tempo in onda
  const pesata = durataMs ? piattaforme.reduce((t, q) => t + q.media * q.durataMs, 0) / durataMs : 0;
  const media = piattaforme.length === 1 ? piattaforme[0].media : Math.round(pesata);
  return { inizio: s.inizio, durataMs, picco: s.picco, media, giri: s.giri, piattaforme };
}

// La fine e' l'ultima volta che qualcosa era in onda, non lo scadere dell'attesa.
export function chiudi(channel, { ora = Date.now() } = {}) {
  const ch = norm(channel);
  const s = sessioni.get(ch);
  sessioni.delete(ch);
  statoVivo.togli(ch, 'attivita');
  if (!s) return null;
  const n = numeri(s, ora);
  return { inizio: n.inizio, fine: s.ferma || ora, durataMs: n.durataMs, picco: n.picco, media: n.media, giri: n.giri, categorie: categorieDi(s), piattaforme: n.piattaforme, pause: s.pause };
}

export function aperta(channel) { return sessioni.has(norm(channel)); }

// LA DIRETTA IN CORSO, se ce n'e' una.
//
// Serve a chi fa i numeri del canale: prima una serata esisteva solo dopo che
// era finita — il rapporto si scrive alla chiusura — e mentre eri in onda la
// scheda diceva zero dirette, zero minuti, zero picco. La sessione con dentro
// inizio e picco ce l'ha gia' questo modulo: la si mostra, invece di tenerne un
// secondo conto da qualche altra parte che poi non torna.
export function inCorso(channel, { ora = Date.now() } = {}) {
  const s = sessioni.get(norm(channel));
  if (!s || s.ferma) return null;
  const n = numeri(s, ora);
  return { inizio: n.inizio, durataMs: n.durataMs, picco: n.picco, media: n.media, piattaforme: n.piattaforme };
}

// Quello che e' successo fra inizio e fine, letto dal database. Pura sui dati.
function evento(testo) {
  const t = String(testo || '');
  const i = t.indexOf(' ');
  const tipo = i > 0 ? t.slice(0, i) : t;
  let dati = {};
  if (i > 0) { try { dati = JSON.parse(t.slice(i + 1)); } catch { dati = {}; } }
  return { tipo, dati };
}

export function raccogli(channel, { inizio, fine, picco = 0 }) {
  const ch = norm(channel);
  const da = Number(inizio) || 0, a = Number(fine) || Date.now();
  const chat = db.prepare(`SELECT COUNT(*) n, COUNT(DISTINCT user) p FROM messages
    WHERE channel=? AND ts>=? AND ts<=? AND from_bot=0 AND user NOT LIKE '[%'`).get(ch, da, a);
  // «chi ha scritto di piu'» e' il pubblico: lo streamer nella classifica della
  // propria serata e' una riga che non dice niente a chi la legge
  const top = db.prepare(`SELECT user, MAX(display) display, COUNT(*) n FROM messages
    WHERE channel=? AND ts>=? AND ts<=? AND from_bot=0 AND user<>? AND user NOT LIKE '[%'
    GROUP BY user ORDER BY n DESC, user LIMIT 3`).all(ch, da, a, padroneDi(ch)).map((r) => ({ user: r.display || r.user, n: r.n }));
  const out = { messaggi: chat.n | 0, persone: chat.p | 0, top, follow: 0, sub: 0, regali: 0, raid: 0, raidSpettatori: 0, treni: 0, trenoLivello: 0, trenoChi: '',
    bit: 0, bitChi: '', bitChiQuanti: 0, kicks: 0, kicksChi: '', kicksChiQuanti: 0 };
  // Chi ne ha messi di piu' STASERA: e' un conto della serata, non la
  // classifica del mese — quella e' di Twitch e non la rifacciamo noi.
  const bitPerChi = new Map(), kicksPerChi = new Map();
  for (const r of db.prepare(`SELECT text FROM messages WHERE channel=? AND user='[evento]' AND ts>=? AND ts<=?`).all(ch, da, a)) {
    const { tipo, dati } = evento(r.text);
    if (tipo === 'channel.follow') out.follow++;
    else if (tipo === 'channel.subscribe') { out.sub++; if (dati.is_gift) out.regali++; }
    // I REGALI SI CONTANO UNA VOLTA. Twitch manda un channel.subscribe per ogni
    // abbonamento regalato (is_gift), gia' contato qui sopra, piu' la raffica,
    // che e' l'annuncio: contarla vorrebbe dire contare ogni regalo due volte.
    // Kick manda solo la raffica, e li' e' l'unico conto che c'e'.
    else if (tipo === 'channel.subscription.gift') { if (regaliDaRaffica(dati)) { const n = Number(dati.total) || 1; out.sub += n; out.regali += n; } }
    else if (tipo === 'channel.raid') { out.raid++; out.raidSpettatori += Number(dati.viewers) || 0; }
    // Un cheer ANONIMO conta nei Bit e non conta nel nome: la regola sta in
    // bit.js, qui si usa e basta.
    else if (tipo === 'channel.cheer') {
      const q = Number(dati.bits) || 0;
      out.bit += q;
      const chi = chiHaCheerato(dati);
      if (chi && q > 0) bitPerChi.set(chi, (bitPerChi.get(chi) || 0) + q);
    }
    // I Kicks di Kick: un conto loro, con la stessa regola dell'anonimo
    else if (tipo === 'kicks.gifted') {
      const q = Number(dati.kicks) || 0;
      out.kicks += q;
      const chi = chiHaCheerato(dati);
      if (chi && q > 0) kicksPerChi.set(chi, (kicksPerChi.get(chi) || 0) + q);
    }
    // L'HYPE TRAIN: si conta solo quando FINISCE. Twitch manda un evento a ogni
    // contributo, e il livello che conta e' quello a cui il treno si e' fermato;
    // sommare i passaggi vorrebbe dire raccontare dieci treni al posto di uno.
    else if (tipo === 'channel.hype_train.end') {
      out.treni++;
      const liv = Number(dati.level) || 0;
      if (liv > out.trenoLivello) {
        out.trenoLivello = liv;
        const primo = Array.isArray(dati.top_contributions) ? dati.top_contributions[0] : null;
        out.trenoChi = String(primo?.user_name || primo?.user_login || '').slice(0, 40);
      }
    }
  }
  for (const [chi, q] of bitPerChi) if (q > out.bitChiQuanti) { out.bitChi = chi; out.bitChiQuanti = q; }
  for (const [chi, q] of kicksPerChi) if (q > out.kicksChiQuanti) { out.kicksChi = chi; out.kicksChiQuanti = q; }
  const d = store.diretta(ch);
  out.presenti = d?.corrente
    ? db.prepare('SELECT COUNT(*) c FROM presenze WHERE channel=? AND ultima=?').get(ch, d.corrente).c
    : db.prepare('SELECT COUNT(*) c FROM presenze WHERE channel=? AND ultima_ts>=? AND ultima_ts<=?').get(ch, da, a).c;
  out.primeVolte = db.prepare('SELECT COUNT(*) c FROM presenze WHERE channel=? AND prima_ts>=? AND prima_ts<=?').get(ch, da, a).c;
  out.clip = db.prepare('SELECT COUNT(*) c FROM clips WHERE channel=? AND ts>=? AND ts<=?').get(ch, da, a).c;
  // LE CLIP PER INTERO, non solo quante. Un numero non si riguarda; un elenco di
  // titoli con il loro link si riapre la sera dopo, ed e' il pezzo del rapporto
  // che vale di piu': l'unico che si puo' rivedere.
  out.clipElenco = db.prepare('SELECT clip_id, url, reason, ts FROM clips WHERE channel=? AND ts>=? AND ts<=? ORDER BY ts LIMIT 8')
    .all(ch, da, a).map((c) => ({ id: String(c.clip_id || ''), url: String(c.url || ''), motivo: String(c.reason || ''), ts: Number(c.ts) || 0 }))
    .filter((c) => c.url);
  // Un picco non dice niente da solo: dice qualcosa confrontato con le altre
  // sere. Il massimo di prima si legge dai rapporti gia' salvati, e questo non
  // c'e' ancora fra quelli: percio' non puo' fare da record a se stesso.
  const alto = db.prepare("SELECT MAX(json_extract(dati,'$.picco')) m FROM rapporti WHERE channel=? AND fine<?").get(ch, a)?.m;
  out.piccoRecord = Number(picco) > 0 && Number(picco) > (Number(alto) || 0);
  const don = db.prepare(`SELECT COUNT(*) n, COALESCE(SUM(importo),0) s FROM donazioni
    WHERE login=? AND stato='pagata' AND pagata_at>=? AND pagata_at<=? AND rimborsata_at=0`).get(ch, da, a);
  out.donazioni = don.n | 0; out.donazioniCent = don.s | 0;
  return out;
}

// COSA C'E' DENTRO QUELLA CLIP, e chi lo sa.
//
// Di una clip sapevamo l'indirizzo e il MOTIVO per cui l'avevamo fatta — una
// parola nostra, tecnica: «modulo», «comando esterno». Nel rapporto quel motivo
// finiva dov'e' il titolo, e uno leggeva «modulo» sette volte di fila senza
// sapere cosa stesse per riaprire.
//
// Il titolo, la durata e l'anteprima non sono cose che possiamo dedurre: sono di
// Twitch, che le fa nascere dopo. Si chiedono. Il motivo resta, ma al suo posto:
// una nota accanto all'ora, non il nome della cosa.
//
// Qui c'e' solo l'unione, che e' pura e si puo' provare: chi va a chiederle sta
// fuori, e se non risponde l'elenco resta quello di prima — un rapporto senza
// titoli e' peggio di uno con, ma un rapporto che non si salva e' peggio di
// tutti e due.
// COME SI CHIAMA UNA CLIP, e cosa le sta accanto. Una regola sola, perche' il
// rapporto lo leggono in tre posti — il pannello, la mail, Telegram — e tre copie
// di «cosa ci scrivo sopra» sono tre modi di divergere.
//
// Il nome e' il TITOLO, quello di Twitch. Il motivo — «modulo», «momento hype» —
// e' perche' e' nata, e sta nella nota: quando manca il titolo vale da nome,
// perche' un nome sbagliato e' meglio di nessun nome, ma solo allora.
export const nomeClip = (c) => String(c?.titolo || '').trim() || String(c?.motivo || '').trim() || 'Clip della diretta';
export const notaClip = (c) => {
  const d = Math.round(Number(c?.durata) || 0);
  const motivo = String(c?.motivo || '').trim();
  return [d > 0 ? `${d}s` : '', String(c?.titolo || '').trim() ? motivo : ''].filter(Boolean).join(' · ');
};

export function unisciClip(elenco, dettagli) {
  const per = new Map();
  for (const d of (Array.isArray(dettagli) ? dettagli : [])) if (d?.id) per.set(String(d.id), d);
  return (Array.isArray(elenco) ? elenco : []).map((c) => {
    const d = c?.id ? per.get(String(c.id)) : null;
    if (!d) return c;
    return {
      ...c,
      titolo: String(d.titolo || '').trim(),
      durata: Number(d.durata) || 0,
      anteprima: String(d.anteprima || '').replace('%{width}x%{height}', '480x272'),
    };
  });
}

export function durata(ms) {
  const min = Math.max(0, Math.round(ms / 60_000));
  const h = Math.floor(min / 60);
  return h ? `${h}h ${String(min % 60).padStart(2, '0')}m` : `${min}m`;
}
// Le ripartenze di un'attività: quante riprese, e le pause in mezzo
// («40s e 4m»: una pausa di venti secondi non e' «0m»).
export const riprese = (d) => (Array.isArray(d?.pause) ? d.pause.length : 0) + 1;
export function pauseDette(d) {
  const p = (Array.isArray(d?.pause) ? d.pause : []).map((b) => { const ms = Math.max(0, b.a - b.da); return ms < 60_000 ? `${Math.round(ms / 1000)}s` : durata(ms); });
  return p.length > 1 ? `${p.slice(0, -1).join(', ')} e ${p[p.length - 1]}` : (p[0] || '');
}
const euro = (cent) => (cent / 100).toFixed(2).replace('.', ',') + ' €';
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------------------------------------------------------------- COME SI RACCONTA
// Un elenco di numeri non e' un racconto: e' un tabulato, e si legge una volta
// sola. Percio' la mail apre con UNA riga che dice la cosa che salta all'occhio
// di quella sera. Non e' un aggettivo buttato li' e non e' un dado: si guarda
// cos'e' successo davvero e si sceglie il fatto piu' notevole, in un ordine
// fisso. La stessa serata darebbe sempre la stessa riga — e serate diverse
// danno righe diverse, che e' esattamente il punto.
const PIU_NOTEVOLE = [
  [(d) => d.piccoRecord, (d) => `Mai visti tanti insieme: ${d.picco} spettatori nello stesso momento.`],
  [(d) => d.raid > 1, (d) => `Sono arrivati ${d.raid} raid, ${d.raidSpettatori} persone in tutto.`],
  [(d) => d.raid === 1, (d) => `È arrivato un raid, con ${d.raidSpettatori} persone al seguito.`],
  [(d) => d.bit >= 1000, (d) => `${migliaiaBit(d.bit)} Bit stasera${d.bitChi ? `, e ${d.bitChi} ne ha messi ${migliaiaBit(d.bitChiQuanti)}` : ''}.`],
  [(d) => d.kicks >= 1000, (d) => `${migliaiaBit(d.kicks)} Kicks stasera${d.kicksChi ? `, e ${d.kicksChi} ne ha regalati ${migliaiaBit(d.kicksChiQuanti)}` : ''}.`],
  [(d) => d.donazioniCent >= 500, (d) => `Qualcuno ha voluto ringraziare: ${euro(d.donazioniCent)} in donazioni.`],
  [(d) => d.primeVolte >= 3, (d) => `${d.primeVolte} facce nuove in chat, mai viste prima.`],
  [(d) => d.follow >= 10, (d) => `${d.follow} persone hanno premuto segui mentre eri in onda.`],
  [(d) => d.sub > 0, (d) => `${d.sub === 1 ? 'Un abbonamento nuovo' : `${d.sub} abbonamenti nuovi`}, stasera.`],
  [(d) => d.messaggi >= 200, () => 'La chat non si è fermata un attimo.'],
  [(d) => d.messaggi > 0, (d) => `${d.messaggi === 1 ? 'Un messaggio' : `${d.messaggi} messaggi`} in chat.`],
  [() => true, () => 'Diretta tranquilla.'],
];
// L'hype train, detto come lo direbbe una persona: il livello a cui e'
// arrivato, e chi ce l'ha portato. Se ne sono passati piu' d'uno si dice
// quanti, perche' due treni in una sera sono una sera diversa da una con uno.
export function trenoValore(d) {
  const liv = `livello ${d.trenoLivello || 1}`;
  return d.treni > 1 ? `${d.treni} treni, il migliore al ${liv}` : liv;
}
export function trenoDetto(d) {
  return `Hype train: ${trenoValore(d)}${d.trenoChi ? ` — l'ha spinto ${esc(d.trenoChi)}` : ''}`;
}

export function apertura(dati) {
  const d = dati || {};
  return (PIU_NOTEVOLE.find(([quando]) => quando(d)) || [])[1](d);
}

// La seconda riga tiene insieme la serata: quanto sei stato in onda e quante
// persone sono passate. Sempre quella, perche' e' la cornice, non la notizia.
// Le piattaforme si nominano quando dicono qualcosa: con una sola, la serata e'
// quella e basta; con piu' d'una, si dice dove, e ognuna ha i suoi numeri.
const piuDiUna = (d) => Array.isArray(d.piattaforme) && d.piattaforme.length > 1;
export function dove(d) {
  if (!piuDiUna(d)) return '';
  const n = d.piattaforme.map((x) => nomePiattaforma(x.piattaforma));
  return ` su ${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}`;
}
export function perPiattaforma(d) {
  if (!piuDiUna(d)) return [];
  return d.piattaforme.map((x) => ({ nome: nomePiattaforma(x.piattaforma), detto: `${durata(x.durataMs || 0)}${x.giri > 0 ? `, picco ${x.picco}, in media ${x.media}` : ''}` }));
}
export function cornice(dati) {
  const d = dati || {};
  const p = d.persone === 1 ? 'una persona' : `${d.persone | 0} persone`;
  const volte = riprese(d) > 1 ? `, in ${riprese(d)} riprese` : '';
  return `Sei stato in onda ${durata(d.durataMs || 0)}${dove(d)}${volte}, e in chat sono passate ${p}.`;
}

// «martedì sera», «domenica pomeriggio»: come lo direbbe uno, non una data.
const PARTI = [[5, 'notte'], [12, 'mattina'], [18, 'pomeriggio'], [24, 'sera']];
export function quandoParlato(ts) {
  const q = new Date(Number(ts) || 0);
  if (!Number.isFinite(q.getTime()) || !ts) return '';
  const giorno = q.toLocaleDateString('it-IT', { weekday: 'long', timeZone: 'Europe/Rome' });
  const ora = Number(q.toLocaleString('it-IT', { hour: 'numeric', hour12: false, timeZone: 'Europe/Rome' }));
  const parte = (PARTI.find(([fino]) => ora < fino) || PARTI[3])[1];
  return `${giorno} ${parte === 'notte' ? 'notte' : parte}`;
}

// L'oggetto E' la riga d'apertura: e' la cosa che si legge nell'elenco della
// posta, ed e' l'unica che decide se la mail si apre. Un «Diretta finita: 3h
// 41m» lo si archivia senza guardarlo.
export const oggetto = (dati) => apertura(dati);

const dominioDi = (u) => { try { return new URL(u).host; } catch { return ''; } };
const ORA_IT = (ts) => new Date(Number(ts) || 0).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });

// La mail, col guscio del prodotto. Prima la voce, poi i tre numeri che si
// guardano per primi, poi chi ha scritto, il resto, e in fondo le clip: quelle
// si aprono una per una, ed e' la ragione per cui questa mail si riapre.
export function html(dati, { display = '', quando = '', codice = '' } = {}) {
  const d = dati || {};
  // Le voci corte: in due colonne lo spazio e' poco, e «54, di cui 7 alla prima
  // volta» andrebbe a capo male. Dice la stessa cosa in meta' larghezza.
  const resto = [];
  if (d.giri > 0) resto.push(rigaHtml('In media', `${d.media} spettatori`));
  if (pauseDette(d)) resto.push(rigaHtml(d.pause.length === 1 ? 'Pausa' : 'Pause', pauseDette(d)));
  for (const x of perPiattaforma(d)) resto.push(rigaHtml(x.nome, x.detto));
  if (d.sub) resto.push(rigaHtml('Sub', `${d.sub}${d.regali ? ` (${d.regali} regalat${d.regali === 1 ? 'o' : 'i'})` : ''}`));
  if (d.raid) resto.push(rigaHtml('Raid', `${d.raid} (${d.raidSpettatori} person${d.raidSpettatori === 1 ? 'a' : 'e'})`));
  if (d.bit) resto.push(rigaHtml('Bit', `${migliaiaBit(d.bit)}${d.bitChi ? ` · ${d.bitChi}` : ''}`));
  if (d.kicks) resto.push(rigaHtml('Kicks', `${migliaiaBit(d.kicks)}${d.kicksChi ? ` · ${d.kicksChi}` : ''}`));
  if (d.presenti) resto.push(rigaHtml('Presenti', `${d.presenti}${d.primeVolte ? ` (${d.primeVolte} nuov${d.primeVolte === 1 ? 'o' : 'i'})` : ''}`));
  if (d.treni) resto.push(rigaHtml('Hype train', trenoValore(d)));
  if (d.donazioni) resto.push(rigaHtml('Donazioni', `${d.donazioni} · ${euro(d.donazioniCent || 0)}`));

  const clip = (d.clipElenco || []).filter((c) => c?.url);
  // Quando si e' cominciato, non quando si e' finito: una diretta di martedì
  // sera che chiude alle 00:46 resta «martedì sera», perche' e' cosi' che la
  // chiama chi l'ha fatta. Con la fine diventava «mercoledì notte».
  const quandoDetto = quando || quandoParlato(d.inizio || d.fine);
  const corpo = `<p style="margin:0 0 4px;">${esc(apertura(d))}</p>
<p class="sb-tenue" style="margin:0 0 20px;font-size:15px;">${esc(cornice(d))}</p>
${numeriHtml([
    d.giri > 0 ? { n: d.picco, che: 'al picco' } : null,
    { n: d.messaggi | 0, che: d.messaggi === 1 ? 'messaggio' : 'messaggi' },
    { n: `+${d.follow | 0}`, che: 'follower' },
  ])}
${dueColonneHtml(
    d.top?.length ? sezioneHtml('Chi ha scritto di più') + podioHtml(d.top, { che: 'messaggi' }) : '',
    resto.length ? sezioneHtml('Il resto della diretta') + `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">${resto.join('')}</table>` : '',
  )}
${clip.length ? sezioneHtml(`${clip.length === 1 ? 'La clip della diretta' : `Le clip della diretta (${clip.length})`}`)
    + clip.map((c) => cartaLinkHtml({ titolo: nomeClip(c), link: c.url, nota: [ORA_IT(c.ts), notaClip(c), dominioDi(c.url)].filter(Boolean).join(' · ') })).join('') : ''}
<div style="margin-top:22px;">${tastoHtml('Apri le tue dirette', `${config.baseUrl}/#dirette`)}</div>`;
  return guscioHtml({
    codice,
    titolo: `Com’è andata${quandoDetto ? ` ${quandoDetto}` : ''}`,
    cappello: display || '',
    occhiello: `${d.giri > 0 ? `${d.picco} al picco, ` : ''}${d.messaggi | 0} messaggi, ${d.follow | 0} follower nuovi`,
    corpo,
    piede: `Ricevi questa mail perché hai confermato l’indirizzo nella scheda Dirette di SocialBot${display ? ` per il canale ${esc(display)}` : ''}. La togli da lì quando vuoi. SocialBot · socialbot.live`,
  });
}

// La versione senza HTML, per chi legge la posta in testo. I link delle clip
// restano per esteso: senza HTML un titolo cliccabile non esiste.
export function testoPiano(dati, { codice = '' } = {}) {
  const d = dati || {};
  const righe = [testo(d).replace(/<a href="([^"]+)">([^<]*)<\/a>/g, '$2: $1').replace(/<[^>]+>/g, '')];
  return righe.join('\n') + codiceTesto(codice);
}

// Il messaggio, in HTML di Telegram. Solo le righe che hanno qualcosa da dire.
export function testo(dati) {
  const d = dati || {};
  const righe = [`<b>${apertura(d)}</b>`, cornice(d)];
  if (d.giri > 0) righe.push(`Spettatori: picco ${d.picco}, in media ${d.media}`);
  if (pauseDette(d)) righe.push(`${d.pause.length === 1 ? 'Pausa' : 'Pause'}: ${pauseDette(d)}`);
  const sue = perPiattaforma(d);
  if (sue.length) righe.push(sue.map((x) => `${x.nome}: ${x.detto}`).join(' · '));
  righe.push(`Chat: ${d.messaggi | 0} messaggi da ${d.persone | 0} ${d.persone === 1 ? 'persona' : 'persone'}`);
  if (d.top?.length) righe.push('Più attivi: ' + d.top.map((t) => `${esc(t.user)} (${t.n})`).join(', '));
  const conto = [`Nuovi follower: ${d.follow | 0}`, `Sub: ${d.sub | 0}${d.regali ? ` (${d.regali} regalat${d.regali === 1 ? 'o' : 'i'})` : ''}`];
  if (d.raid) conto.push(`Raid: ${d.raid} (${d.raidSpettatori} spettatori)`);
  if (d.bit) conto.push(`Bit: ${migliaiaBit(d.bit)}${d.bitChi ? ` (più di tutti ${esc(d.bitChi)}, ${migliaiaBit(d.bitChiQuanti)})` : ''}`);
  if (d.kicks) conto.push(`Kicks: ${migliaiaBit(d.kicks)}${d.kicksChi ? ` (più di tutti ${esc(d.kicksChi)}, ${migliaiaBit(d.kicksChiQuanti)})` : ''}`);
  righe.push(conto.join(' · '));
  if (d.presenti) righe.push(`Presenti: ${d.presenti}${d.primeVolte ? `, di cui ${d.primeVolte} alla prima volta` : ''}`);
  if (d.treni) righe.push(trenoDetto(d));
  const extra = [];
  if (d.clip) extra.push(`Clip: ${d.clip}`);
  if (d.donazioni) extra.push(`Donazioni: ${d.donazioni} (${euro(d.donazioniCent || 0)})`);
  if (extra.length) righe.push(extra.join(' · '));
  // Le clip: qui i link si possono aprire, quindi si aprono. Su Telegram sono
  // la parte che si riguarda, come nella mail.
  for (const c of (d.clipElenco || []).filter((x) => x?.url)) {
    const nota = notaClip(c);
    righe.push(`<a href="${esc(c.url)}">${esc(nomeClip(c))}</a>${nota ? ` — ${esc(nota)}` : ''}`);
  }
  return righe.join('\n');
}
