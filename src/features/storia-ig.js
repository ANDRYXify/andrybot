// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA STORIA DI INSTAGRAM, da un posto solo. La pubblicano «Manda» della
// Settimana, il tasto «Metti nella storia» delle Grafiche e, se lo streamer
// l'ha accesa, la diretta quando comincia: tre strade, un modo solo di farlo.
// Il ragionamento sta in docs/GRAFICHE.md.
//
// Meta scarica l'immagine da un indirizzo pubblico nel momento in cui pubblica:
// nome casuale, cancellata appena pubblicata, e uno spazzino per quelle rimaste
// da un giro interrotto. Pubblica abbastanza per Meta, non per chi prova a
// indovinare.
import crypto from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { config } from '../config.js';
import * as instagram from './instagram.js';
import { credenzialiInstagram } from './instagram-credenziali.js';
import { FIRMA_RE } from './qr-stile.js';

export const PUBBLICO_RE = /^[a-f0-9]{32}\.jpg$/;
const PUBBLICO_VITA_MS = 30 * 60_000;
export const cartellaPubblici = () => join(config.dataDir, 'pubblici');

export function spazzaPubblici(adesso = Date.now()) {
  const dir = cartellaPubblici();
  try {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (adesso - statSync(p).mtimeMs > PUBBLICO_VITA_MS) unlinkSync(p);
    }
  } catch { /* cartella non ancora nata */ }
}

// `pubblica` si cambia solo nelle prove: di serie e' la chiamata vera.
export async function pubblicaStoria(login, byte, { pubblica = instagram.pubblicaStoria } = {}) {
  const ig = credenzialiInstagram(login);
  if (!ig) return { ok: false, errore: 'Instagram non e\' collegato', serve: true };
  spazzaPubblici();
  const dir = cartellaPubblici();
  mkdirSync(dir, { recursive: true });
  const nome = crypto.randomBytes(16).toString('hex') + '.jpg';
  const p = join(dir, nome);
  writeFileSync(p, byte);
  try {
    const r = await pubblica({ ...ig, url: `${config.baseUrl.replace(/\/$/, '')}/pubblici/${nome}` });
    instagram.ricorda(login, r);
    return r;
  } finally { try { unlinkSync(p); } catch { /* gia' andata */ } }
}

// ── la storia della diretta ────────────────────────────────────────────────
// Accesa dallo streamer, la storia e' DOVUTA alla diretta: finche' si e' in onda
// la si deve, e una volta uscita non si deve piu'. Il resto ne discende.
//  · Una per diretta: e' uscita se e' andata bene dopo l'inizio di questa
//    attività (rapporto.js). Una linea che cade e torna e' la stessa diretta.
//  · Una prova andata male si rifa', a tempi sempre piu' larghi (RITENTI_MS),
//    fino a che si e' in onda. Prima si aspettava la diretta dopo.
//  · Un riavvio del bot non la perde: lo stato e' sul disco, e il giro la trova.
//  · Due dirette vicine: quanto tenerle larghe lo sceglie lo streamer (`ogni`).
//    Se e' presto la storia aspetta, e il pannello dice fino a quando.
//  · Accesa a diretta gia' cominciata vale dalla prossima: chi muove una
//    levetta non si aspetta di pubblicare in quell'istante.
//
// L'immagine la prepara il pannello, perche' il server non ha un browser per
// disegnarla: la manda quando la accendi e ogni volta che salvi le grafiche, e
// qui si tiene fino al momento giusto.
//
// L'immagine porta da dove e' nata: la firma dello stile del QR
// (src/features/qr-stile.js) e la versione delle grafiche. Se una delle due
// non e' piu' quella di adesso, e' «da rifare»: parte lo stesso (meglio la
// storia col QR o le scritte di prima che nessuna storia), e il pannello del
// proprietario la riprepara appena si apre.
//
// Lo stato sta accanto all'immagine, in un file per streamer: accesa o no,
// l'ultima volta che e' partita (o perche' no). Niente nelle impostazioni, che
// si riscrivono da altre strade: un interruttore che un salvataggio altrui
// potesse spegnere in silenzio sarebbe peggio di nessun interruttore.
export const OGNI = [0, 1, 3, 12];             // ore fra una storia e l'altra; 0: a ogni diretta
export const OGNI_BASE = 1;
const ogniDi = (s) => (OGNI.includes(s.ogni) ? s.ogni : OGNI_BASE);
export const RITENTI_MS = [60_000, 4 * 60_000, 15 * 60_000];
const RITENTO_LUNGO_MS = 30 * 60_000;
const LOGIN_RE = /^[a-z0-9_]{1,40}$/;
const cartellaLive = () => join(config.dataDir, 'storie-live');
function file(login, est) {
  const l = String(login || '').toLowerCase();
  if (!LOGIN_RE.test(l)) throw new Error('nome non valido');
  return join(cartellaLive(), `${l}.${est}`);
}

function leggiStato(login) {
  try { return JSON.parse(readFileSync(file(login, 'json'), 'utf8')) || {}; } catch { return {}; }
}

function scrivi(p, dati) {
  mkdirSync(cartellaLive(), { recursive: true });
  writeFileSync(p + '.tmp', dati);
  renameSync(p + '.tmp', p);
}

const scriviStato = (login, s) => scrivi(file(login, 'json'), JSON.stringify(s));

// Com'e' la storia della diretta. `daRifare` c'e' solo se chi chiede dice la
// firma del QR di adesso (e, se la sa, la versione delle grafiche): senza, non
// lo si puo' sapere. Da rifare vuol dire che un'immagine c'e', ma non e' nata
// da quelle di adesso, o non si sa da quali (un'immagine di prima della
// firma); se l'immagine non c'e', non e' pronta, e lo dice `pronta`.
export function statoLive(login, attuali = {}, adesso = Date.now()) {
  const s = leggiStato(login);
  let pronta = false;
  try { pronta = existsSync(file(login, 'jpg')); } catch { pronta = false; }
  const st = { attiva: !!s.attiva, pronta, ultima: s.ultima || null, ogni: ogniDi(s), aspetta: s.aspetta > adesso ? s.aspetta : 0, riprova: s.prove?.prossima > adesso ? s.prove.prossima : 0 };
  if (attuali?.firmaQr !== undefined) {
    const vecchia = !s.firmaQr || String(s.firmaQr) !== String(attuali.firmaQr || '')
      || (attuali.rev !== undefined && Number(s.rev) !== Number(attuali.rev));
    st.daRifare = pronta && vecchia;
  }
  return st;
}

// Accenderla vuol dire avere l'immagine, con la firma del QR e la versione
// delle grafiche da cui e' nata. Una firma storta vale come nessuna firma.
export function accendiLive(login, byte, { firmaQr = '', rev = 0, adesso = Date.now() } = {}) {
  scrivi(file(login, 'jpg'), byte);
  const s = leggiStato(login);
  scriviStato(login, {
    ...s, attiva: true, accesa: s.attiva ? s.accesa || 0 : adesso, preparata: adesso,
    ...(s.prove ? { prove: { ...s.prove, prossima: 0 } } : {}),   // una grafica nuova si prova subito
    firmaQr: FIRMA_RE.test(String(firmaQr || '')) ? String(firmaQr) : '', rev: Math.max(0, Math.round(Number(rev)) || 0),
  });
  return statoLive(login);
}

export function scegliOgni(login, ore) {
  if (OGNI.includes(Number(ore))) scriviStato(login, { ...leggiStato(login), ogni: Number(ore), aspetta: 0 });
}

// L'immagine che partira', cosi' com'e': il pannello la mostra a chi vuole
// vederla prima, e i collaudi la rileggono.
export function immagineLive(login) {
  try { return readFileSync(file(login, 'jpg')); } catch { return null; }
}

export function spegniLive(login) {
  try { unlinkSync(file(login, 'jpg')); } catch { /* non c'era */ }
  scriviStato(login, { ...leggiStato(login), attiva: false });
  return statoLive(login);
}

// La storia di questa diretta, se e' ancora da fare. La chiama il passaggio in
// onda, e poi il giro finche' si e' in onda: `inizio` e' quello dell'attività, e
// `daCapo` dice che questa ripartenza si annuncia come una diretta nuova.
// Dice cosa ha fatto, e `dillo` quando lo streamer lo deve sapere: subito se
// tocca a lui (l'account, un permesso, la grafica), se no quando le prove
// ravvicinate sono finite. Una volta per diretta.
const _inCorso = new Set();
export async function storiaDellaDiretta(login, { inizio, daCapo = false, adesso = Date.now(), pubblica } = {}) {
  const s = leggiStato(login), chi = String(login).toLowerCase();
  if (!s.attiva) return { fatto: false, motivo: 'spenta' };
  if (daCapo) scriviStato(login, { ...s, daCapo: s.daCapo = adesso });
  const da = Math.max(inizio, s.daCapo || 0);
  if (s.accesa > da) return { fatto: false, motivo: 'dalla prossima' };
  if (s.riuscita >= da) return { fatto: false, motivo: 'gia\' fatta' };
  const presto = s.riuscita ? s.riuscita + ogniDi(s) * 3600_000 : 0;
  if (adesso < presto) {
    if (s.aspetta !== presto) scriviStato(login, { ...s, aspetta: presto });
    return { fatto: false, motivo: 'presto', fino: presto };
  }
  const p = s.prove?.da === da ? s.prove : { n: 0, prossima: 0 };
  const rimediato = p.serve && !instagram.problema(login);   // ricollegato: non si aspetta l'ora
  if (_inCorso.has(chi) || (adesso < p.prossima && !rimediato)) return { fatto: false, motivo: 'fra poco' };
  _inCorso.add(chi);
  try {
    let byte = null;
    try { byte = readFileSync(file(login, 'jpg')); } catch { byte = null; }
    const r = byte
      ? await pubblicaStoria(login, byte, pubblica ? { pubblica } : {})
      : { ok: false, errore: 'la grafica non e\' pronta: apri le Grafiche, si prepara da sola', serve: true };
    const ultima = { ts: adesso, ok: !!r.ok, errore: r.ok ? '' : String(r.errore || '') };
    if (r.ok) { scriviStato(login, { ...leggiStato(login), ultima, riuscita: adesso, prove: undefined }); return { fatto: true, ...ultima }; }
    const n = p.n + 1, serve = !!r.serve || ['collegamento', 'permesso'].includes(instagram.classifica(r)?.tipo);
    const dillo = !p.detto && (serve || n > RITENTI_MS.length);
    scriviStato(login, { ...leggiStato(login), ultima, prove: { da, n, serve, detto: !!p.detto || dillo, prossima: adesso + (RITENTI_MS[n - 1] ?? RITENTO_LUNGO_MS) } });
    return { fatto: true, ...ultima, dillo };
  } finally { _inCorso.delete(chi); }
}
