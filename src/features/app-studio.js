// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'APP PER IL COMPUTER, IN BETA (docs/DIRETTA.md, «L'app per il computer»).
//
// Chi vuole provarla compila un modulo; da li' scarica l'app, la abbina al suo
// canale e dopo ogni diretta dice com'e' andata. Qui sta la memoria di queste
// tre cose, tutta in una riga del canale (stato_vivo): se ne va col canale, ed
// esce nel suo scarico dei dati.
//
// L'abbinamento e' quello delle app da computer (RFC 8252 con PKCE): l'app apre
// il browser vero, la persona dice di si' dove e' gia' entrata, e un codice da
// un minuto torna SOLO all'app su questo computer. Il codice da solo non basta:
// serve il segreto che l'app non ha mai mandato. Del gettone teniamo l'impronta.
import crypto from 'node:crypto';
import { statoVivo } from '../db.js';

const DOVE = 'app-studio';
export const SISTEMI = ['windows', 'macos'];
export const SCHEDE = ['nvidia', 'amd', 'intel', 'apple', 'nonso'];
export const LINEE = ['meno10', '10-20', 'piu20', 'nonso'];
export const ORA_CON = ['obs', 'streamlabs', 'browser', 'altro', 'mai'];
export const VOTI = ['bene', 'cosi', 'male'];
export const COSE = ['blocchi', 'scatti', 'audio', 'caduta', 'ritardo', 'qualita', 'crash', 'gioco', 'altro'];
export const MAX_DIRETTE = 60;
export const MAX_DISPOSITIVI = 5;
// Sotto il minuto e' una prova: non c'e' niente da raccontare.
export const MINIMO_MS = 60_000;
// L'app batte ogni mezzo minuto: zitta da cosi' tanto, la diretta e' finita male.
export const MUTA_MS = 3 * 60_000;
export const CODICE_MS = 60_000;
// Il diario tecnico si tiene tre mesi: serve a capire i guasti, non a fare storia.
export const TENUTA_MS = 90 * 86_400_000;
export const FATTI = ['riserva', 'riprova', 'tornata', 'caduta', 'qualita', 'codificatore', 'rifatto', 'lento', 'spedizione'];
export const MAX_FATTI = 150;

const impronta = (x) => crypto.createHash('sha256').update(String(x)).digest('base64url');
const uguali = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const riga = (x, max) => String(x ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const fra = (x, elenco, serie = '') => (elenco.includes(x) ? x : serie);
const scelte = (x, elenco) => elenco.filter((v) => Array.isArray(x) && x.includes(v));
const numero = (x, max) => { const n = Math.round(Number(x)); return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0; };

export const leggi = (login, ora = Date.now()) => { const s = statoVivo.leggi(login, DOVE) || {}; return { iscritto: s.iscritto || null, scaricata: s.scaricata || 0, dispositivi: s.dispositivi || [], dirette: (s.dirette || []).filter((d) => ora - d.da < TENUTA_MS) }; };
const scrivi = (login, s) => statoVivo.scrivi(login, DOVE, s);

// ── IL MODULO ────────────────────────────────────────────────────────────
export function iscrizioneDa(b, ora = Date.now()) {
  const sistemi = scelte(b?.sistemi, SISTEMI);
  if (!sistemi.length) return { errore: 'sistemi' };
  if (b?.impegno !== true) return { errore: 'impegno' };
  return { iscritto: { quando: ora, sistemi, scheda: fra(b.scheda, SCHEDE, 'nonso'), linea: fra(b.linea, LINEE, 'nonso'), oraCon: fra(b.oraCon, ORA_CON, 'altro'), note: riga(b.note, 500) } };
}
export function iscrivi(login, iscritto) {
  const s = leggi(login);
  scrivi(login, { ...s, iscritto: { ...iscritto, quando: s.iscritto?.quando || iscritto.quando } });
}
// Uscire toglie anche i computer abbinati: chi non e' nella beta non trasmette.
export const esci = (login) => scrivi(login, { ...leggi(login), iscritto: null, dispositivi: [], scaricata: 0 });
// Iscritto e con l'app presa: e' a chi la usa che interessano le sue novita'.
export function presa(login, ora = Date.now()) { const s = leggi(login); if (s.iscritto && !s.scaricata) scrivi(login, { ...s, scaricata: ora }); }
export const laUsa = (login) => { const s = leggi(login); return !!s.iscritto && !!(s.scaricata || s.dispositivi.length); };

// ── L'ABBINAMENTO ────────────────────────────────────────────────────────
const codici = new Map();
export const sfidaBuona = (x) => /^[A-Za-z0-9_-]{43}$/.test(String(x || ''));
export function nuovoCodice(login, { sfida, nome, sistema }, ora = Date.now()) {
  for (const [k, v] of codici) if (ora - v.ora > CODICE_MS) codici.delete(k);
  if (!sfidaBuona(sfida)) return null;
  const codice = crypto.randomBytes(24).toString('base64url');
  codici.set(impronta(codice), { login, sfida, nome: riga(nome, 40), sistema: fra(sistema, SISTEMI), ora });
  return codice;
}
// Un codice vale una volta, anche sbagliata.
export function scambia(codice, verificatore, ora = Date.now()) {
  const k = impronta(codice), c = codici.get(k);
  codici.delete(k);
  if (!c || ora - c.ora > CODICE_MS || !uguali(impronta(verificatore), c.sfida)) return null;
  const id = crypto.randomBytes(5).toString('hex'), segreto = crypto.randomBytes(32).toString('base64url');
  const s = leggi(c.login);
  if (!s.iscritto) return null;
  const nuovo = { id, impronta: impronta(segreto), nome: c.nome || 'Computer', sistema: c.sistema, creato: ora, visto: ora };
  scrivi(c.login, { ...s, dispositivi: [nuovo, ...s.dispositivi].slice(0, MAX_DISPOSITIVI) });
  return { login: c.login, gettone: `${Buffer.from(c.login).toString('base64url')}.${id}.${segreto}` };
}
// Chi bussa col gettone: il canale e il computer, o niente.
export function chiGettone(gettone, ora = Date.now()) {
  const [l, id, segreto] = String(gettone || '').split('.');
  if (!l || !id || !segreto) return null;
  const login = Buffer.from(l, 'base64url').toString('utf8');
  const s = leggi(login), d = s.dispositivi.find((x) => x.id === id);
  if (!s.iscritto || !d || !uguali(impronta(segreto), d.impronta)) return null;
  if (ora - (d.visto || 0) > 3_600_000) { d.visto = ora; scrivi(login, s); }
  return { login, id, nome: d.nome };
}
export function togliDispositivo(login, id) {
  const s = leggi(login), dispositivi = s.dispositivi.filter((d) => d.id !== id);
  if (dispositivi.length === s.dispositivi.length) return false;
  scrivi(login, { ...s, dispositivi });
  return true;
}

// ── LE DIRETTE E COM'E' ANDATA ───────────────────────────────────────────
// Solo misure della macchina e della linea: mai immagini, chat o chiavi.
const tecnicaDa = (t = {}) => ({
  versione: riga(t.versione, 20), sistema: riga(t.sistema, 60), gpu: riga(t.gpu, 80), codificatore: fra(t.codificatore, ['scheda', 'processore']),
  modo: fra(t.modo, ['qualita', 'prontezza']), scelta: fra(t.scelta, ['auto', 'scheda', 'processore']), velocita: numero(t.velocita, 10_000),
  qualita: riga(t.qualita, 20), kbps: numero(t.kbps, 50_000), fotogrammi: numero(t.fotogrammi, 1e8), saltati: numero(t.saltati, 1e8),
  tardi: numero(t.tardi, 1e8), overlay: numero(t.overlay, 20), parte: numero(t.parte, 20), foto: numero(t.foto, 10_000),
  ricollegate: numero(t.ricollegate, 10_000), riserve: numero(t.riserve, 10_000), riserveMs: numero(t.riserveMs, 1e9),
  cause: Object.fromEntries(['linea', 'server', 'dispositivo'].filter((k) => t.cause?.[k]).map((k) => [k, numero(t.cause[k], 10_000)])),
  destinazioni: (Array.isArray(t.destinazioni) ? t.destinazioni : []).slice(0, 8).map((x) => fra(x, ['twitch', 'kick'], 'altra')),
});
// Cosa e' successo e quando, in codici: niente testo libero, niente nomi.
const codice = (x) => (/^[a-z-]{1,24}$/.test(String(x || '')) ? x : '');
const fattiDa = (f) => (Array.isArray(f) ? f : []).filter((x) => FATTI.includes(x?.che)).slice(0, MAX_FATTI)
  .map((x) => ({ s: numero(x.s, 1e6), che: x.che, ...(x.dove ? { dove: fra(x.dove, ['twitch', 'kick'], 'altra') } : {}), ...(codice(x.perche) ? { perche: x.perche } : {}), ...(numero(x.v, 1e6) ? { v: numero(x.v, 1e6) } : {}) }));
export function diretta(login, { id, fase, tecnica, motivo, fatti } = {}, { ora = Date.now(), app = false } = {}) {
  if (!/^[a-f0-9]{16}$/.test(String(id || '')) || !['inizio', 'battito', 'fine'].includes(fase)) return false;
  const s = leggi(login, ora);
  let d = s.dirette.find((x) => x.id === id);
  if (!d) {
    if (fase !== 'inizio') return false;
    d = { id, da: ora, app };
    s.dirette = [d, ...s.dirette].slice(0, MAX_DIRETTE);
  }
  if (d.fine) return true;
  d.battito = ora;
  if (tecnica) d.tecnica = tecnicaDa(tecnica);
  if (fatti) d.fatti = fattiDa(fatti);
  if (fase === 'fine') { d.fine = ora; d.motivo = riga(motivo, 30) || 'fermata'; }
  scrivi(login, s);
  return true;
}
// Quando e' finita: detto dall'app, o l'ultimo battito se l'app e' sparita.
const fineDi = (d, ora) => d.fine || (ora - (d.battito || d.da) > MUTA_MS ? d.battito || d.da : 0);
export function daRaccontare(login, ora = Date.now()) {
  const s = leggi(login, ora);
  for (const d of s.dirette) {
    if (d.esito || (d.app && !s.iscritto)) return null;
    const fine = fineDi(d, ora);
    if (fine && fine - d.da >= MINIMO_MS) return { id: d.id, da: d.da, durata: fine - d.da, interrotta: !d.fine };
  }
  return null;
}
export function esitoDa(b, ora = Date.now()) {
  const voto = fra(b?.voto, VOTI);
  if (!voto) return { errore: 'voto' };
  return { esito: { voto, cose: voto === 'bene' ? [] : scelte(b.cose, COSE), note: riga(b.note, 1000), quando: ora } };
}
export function racconta(login, id, esito) {
  const s = leggi(login, esito.quando), d = s.dirette.find((x) => x.id === id);
  if (!d) return false;
  d.esito = esito;
  scrivi(login, s);
  return true;
}

// Le dirette oltre i tre mesi se ne vanno davvero, anche da chi non torna piu'.
export function pulisci(ora = Date.now()) {
  for (const { channel, dato } of statoVivo.tutti(DOVE)) {
    const s = leggi(channel, ora);
    if (s.dirette.length === (dato?.dirette || []).length) continue;
    if (s.iscritto || s.dirette.length) scrivi(channel, s); else statoVivo.togli(channel, DOVE);
  }
}

// ── PER CHI TIENE LA BETA ────────────────────────────────────────────────
export function riassunto(ora = Date.now()) {
  const canali = statoVivo.tutti(DOVE).map((r) => ({ channel: r.channel, dato: leggi(r.channel, ora) })).filter(({ dato }) => dato.iscritto || dato.dirette.length).map(({ channel, dato }) => {
    // corte si', ma quelle mai partite sono proprio quelle da guardare
    const dirette = dato.dirette.filter((d) => { const f = fineDi(d, ora); return !f || f - d.da >= MINIMO_MS || d.motivo?.startsWith('non-partita'); });
    return { canale: channel, iscritto: dato.iscritto, abbinati: dato.dispositivi.length,
      dirette: dirette.map((d) => ({ da: d.da, durata: (fineDi(d, ora) || ora) - d.da, inCorso: !fineDi(d, ora), interrotta: !d.fine && !!fineDi(d, ora), motivo: d.motivo || '', app: !!d.app, fatti: d.fatti || [], tecnica: d.tecnica || null, esito: d.esito || null })) };
  }).sort((a, b) => (b.dirette[0]?.da || b.iscritto?.quando || 0) - (a.dirette[0]?.da || a.iscritto?.quando || 0));
  const tutte = canali.flatMap((c) => c.dirette.filter((d) => !d.inCorso));
  return { canali, conti: { iscritti: canali.filter((c) => c.iscritto).length, dirette: tutte.length, senza: tutte.filter((d) => !d.esito).length, ...Object.fromEntries(VOTI.map((v) => [v, tutte.filter((d) => d.esito?.voto === v).length])) } };
}
