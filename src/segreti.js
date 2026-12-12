// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
//
// I SEGRETI A RIPOSO. Il criterio, e il perche' di ogni pezzo, stanno in
// docs/SEGRETI.md. Qui c'e' il meccanismo.
//
// Un database o un backup rubato dev'essere INUTILE senza il segreto del
// server. E se una chiave trapela, deve valere per UNA COSA SOLA.
//
// LA BUSTA (formato v2)
//   enc:2:<kid>:<chiave-avvolta>:<iv>:<tag>:<testo>
//
// Ogni valore ha una chiave sua, casuale, usata per quel valore e per
// nient'altro. Quella chiave non si conserva in chiaro: e' chiusa in una
// seconda busta con la chiave maestra. Due giri, uno dentro l'altro — e la
// maestra non tocca mai il testo del segreto. Rompere una busta non apre le
// altre: e' il motivo per cui la chiave e' per valore e non per tutti.
//
// DOVE ABITA
//   La busta e' legata al suo posto (tabella, colonna, riga) come dato
//   autenticato. Una busta spostata da una riga all'altra non si apre. Senza
//   questo, chi puo' scrivere nel database si copia il token di un altro nella
//   propria riga e diventa lui, senza rompere nessuna cifratura.
//
// L'ANELLO
//   Le chiavi maestre hanno un numero (`kid`) e si ricavano dal segreto del
//   server piu' quel numero. La piu' recente cifra; le precedenti aprono solo
//   quello che avevano chiuso. Ruotare = alzare il numero.
//
// LA BUSTA DOPPIA (formato v3, con SEGRETI_RADICE)
//   enc:3:<kid>:<coppia-avvolta>:<testo>
//
// Stessa idea, due algoritmi uno dentro l'altro: AES-256-GCM dentro,
// ChaCha20-Poly1305 fuori, ognuno con la sua chiave. La coppia del valore fa
// 512 bit ed e' chiusa con una maestra di 512 bit, a sua volta in due strati.
// Un computer quantistico dimezza la forza di una chiave simmetrica (Grover):
// 256 bit restano 128, fuori portata. Il secondo strato serve al giorno in cui
// uno dei due algoritmi si rompe: l'altro tiene. Non fa «1024 bit», e non lo
// diciamo da nessuna parte.
//
// La maestra v3 non viene dal segreto delle sessioni ma da una radice sua,
// 64 byte casuali in SEGRETI_RADICE: cambiare il segreto delle sessioni non
// rende piu' illeggibili i dati, e la catena e' forte quanto la sua radice.
// Senza radice si continua a scrivere v2. Persa la radice, il v3 non si apre:
// va custodita fuori dal server come il resto del .env.
//
// COSA NON FA
//   Non lancia mai. Una decifratura fallita torna stringa vuota: il chiamante
//   la tratta come «segreto mancante» e rifa' login/refresh. Un bot che cade
//   per colpa della cifratura sarebbe un modo elegante di spegnere il servizio.
import crypto from 'node:crypto';
import { config } from './config.js';

const SEGRETO = String(config.sessionSecret || '');
const ATTIVA = SEGRETO.length >= 16;

// Il numero dell'anello con cui si CIFRA adesso. Le chiavi precedenti restano
// buone in lettura. Si alza da .env quando si vuole voltare pagina.
const KID = Math.max(1, Math.min(999, parseInt(process.env.SEGRETI_KID || '1', 10) || 1));

const PREF1 = 'enc:1:';
const PREF2 = 'enc:2:';
const PREF3 = 'enc:3:';

// 128 cifre esadecimali o 86+ caratteri base64url: almeno 64 byte. Una radice
// piu' corta non si usa (meglio il v2 dichiarato che un v3 finto).
const RADICE_SCRITTA = String(process.env.SEGRETI_RADICE || '').trim();
const RADICE = (() => {
  const r = RADICE_SCRITTA;
  if (!r) return null;
  const b = /^[0-9a-f]+$/i.test(r) && r.length % 2 === 0 ? Buffer.from(r, 'hex') : Buffer.from(r, 'base64url');
  return b.length >= 64 ? b : null;
})();
const DOPPIA = !!RADICE;

export function statoCifratura() {
  return {
    formato: DOPPIA ? 3 : (ATTIVA ? 2 : 0),
    radice: DOPPIA ? 'ok' : (RADICE_SCRITTA ? 'corta' : 'manca'),
  };
}

// Le maestre si ricavano, non si conservano: una per numero d'anello. `info`
// diverso da quello che firma le sessioni, cosi' le due chiavi non coincidono
// mai nemmeno per sbaglio.
const _maestre = new Map();
function maestra(kid) {
  if (!ATTIVA) return null;
  if (!_maestre.has(kid)) {
    _maestre.set(kid, Buffer.from(crypto.hkdfSync(
      'sha256', Buffer.from(SEGRETO, 'utf8'), Buffer.alloc(0),
      Buffer.from('andrybot:segreti:maestra:v2:' + kid), 32)));
  }
  return _maestre.get(kid);
}

const _maestre3 = new Map();
function maestra3(kid) {
  if (!DOPPIA) return null;
  if (!_maestre3.has(kid)) {
    _maestre3.set(kid, Buffer.from(crypto.hkdfSync(
      'sha512', RADICE, Buffer.alloc(0), Buffer.from('andrybot:segreti:maestra:v3:' + kid), 64)));
  }
  return _maestre3.get(kid);
}

// I due strati. `k` sono 64 byte: i primi 32 per AES, gli altri per ChaCha.
// Fuori: nonce AES (12) | nonce ChaCha (12) | testo | sigillo ChaCha (16),
// e dentro il testo c'e' quello di AES col suo sigillo: 56 byte in piu'.
const SOPRA = 56;
function chiudiDoppia(k, dati, aad) {
  const na = crypto.randomBytes(12), nc = crypto.randomBytes(12);
  const a = crypto.createCipheriv('aes-256-gcm', k.subarray(0, 32), na);
  a.setAAD(aad);
  const dentro = Buffer.concat([a.update(dati), a.final(), a.getAuthTag()]);
  const c = crypto.createCipheriv('chacha20-poly1305', k.subarray(32, 64), nc, { authTagLength: 16 });
  c.setAAD(aad);
  return Buffer.concat([na, nc, c.update(dentro), c.final(), c.getAuthTag()]);
}
function apriDoppia(k, b, aad) {
  if (b.length < SOPRA) throw new Error('busta corta');
  const c = crypto.createDecipheriv('chacha20-poly1305', k.subarray(32, 64), b.subarray(12, 24), { authTagLength: 16 });
  c.setAAD(aad);
  c.setAuthTag(b.subarray(b.length - 16));
  const dentro = Buffer.concat([c.update(b.subarray(24, b.length - 16)), c.final()]);
  const a = crypto.createDecipheriv('aes-256-gcm', k.subarray(0, 32), b.subarray(0, 12));
  a.setAAD(aad);
  a.setAuthTag(dentro.subarray(dentro.length - 16));
  return Buffer.concat([a.update(dentro.subarray(0, dentro.length - 16)), a.final()]);
}
const aad3 = (cosa, dove) => Buffer.from('v3|' + cosa + '|' + posto(dove), 'utf8');

// La chiave del formato vecchio, che serve ancora ad aprire quello che c'e' gia'.
const CHIAVE_V1 = ATTIVA
  ? Buffer.from(crypto.hkdfSync('sha256', Buffer.from(SEGRETO, 'utf8'), Buffer.alloc(0), Buffer.from('andrybot:token-at-rest:v1'), 32))
  : null;

export function eCifrato(v) {
  return typeof v === 'string' && (v.startsWith(PREF3) || v.startsWith(PREF2) || v.startsWith(PREF1));
}

// Il posto in cui la busta abita, in una forma stabile. Se cambia il posto,
// cambia il conto: la busta non si apre.
function posto(dove) {
  if (!dove) return 'senza-posto';
  if (typeof dove === 'string') return dove;
  return [dove.tabella || '', dove.colonna || '', dove.riga == null ? '' : String(dove.riga)].join('|');
}

export function cifra(testo, dove) {
  const s = String(testo == null ? '' : testo);
  if (!s || eCifrato(s)) return s;
  if (DOPPIA) {
    const coppia = crypto.randomBytes(64);             // la coppia DI QUESTO valore
    const corpo = chiudiDoppia(coppia, Buffer.from(s, 'utf8'), aad3('testo', dove));
    const avvolta = chiudiDoppia(maestra3(KID), coppia, aad3('chiave', dove));
    return PREF3 + KID + ':' + avvolta.toString('base64url') + ':' + corpo.toString('base64url');
  }
  if (!ATTIVA) return s;
  const chiave = crypto.randomBytes(32);              // la chiave DI QUESTO valore
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', chiave, iv);
  c.setAAD(Buffer.from(posto(dove), 'utf8'));
  const ct = Buffer.concat([c.update(s, 'utf8'), c.final()]);

  // la chiave del valore, chiusa a sua volta
  const ivk = crypto.randomBytes(12);
  const w = crypto.createCipheriv('aes-256-gcm', maestra(KID), ivk);
  w.setAAD(Buffer.from('chiave|' + posto(dove), 'utf8'));
  const wrapped = Buffer.concat([ivk, w.update(chiave), w.final(), w.getAuthTag()]);

  return PREF2 + KID + ':' + wrapped.toString('base64url') + ':'
    + iv.toString('base64url') + ':' + c.getAuthTag().toString('base64url') + ':'
    + ct.toString('base64url');
}

function apriV1(s) {
  try {
    const p = s.split(':');
    const d = crypto.createDecipheriv('aes-256-gcm', CHIAVE_V1, Buffer.from(p[2], 'base64url'));
    d.setAuthTag(Buffer.from(p[3], 'base64url'));
    return Buffer.concat([d.update(Buffer.from(p[4], 'base64url')), d.final()]).toString('utf8');
  } catch { return ''; }
}

export function decifra(v, dove) {
  const s = String(v == null ? '' : v);
  if (!eCifrato(s)) return s;
  if (s.startsWith(PREF3)) {
    try {
      const p = s.split(':');
      const m = maestra3(parseInt(p[2], 10));
      if (!m || p.length !== 5) return '';
      const coppia = apriDoppia(m, Buffer.from(p[3], 'base64url'), aad3('chiave', dove));
      return apriDoppia(coppia, Buffer.from(p[4], 'base64url'), aad3('testo', dove)).toString('utf8');
    } catch { return ''; }
  }
  if (!ATTIVA) return '';
  if (s.startsWith(PREF1)) return apriV1(s);
  try {
    const p = s.split(':');
    const kid = parseInt(p[2], 10);
    const m = maestra(kid);
    if (!m) return '';
    const wrapped = Buffer.from(p[3], 'base64url');
    const ivk = wrapped.subarray(0, 12);
    const tagk = wrapped.subarray(wrapped.length - 16);
    const ck = wrapped.subarray(12, wrapped.length - 16);
    const dw = crypto.createDecipheriv('aes-256-gcm', m, ivk);
    dw.setAAD(Buffer.from('chiave|' + posto(dove), 'utf8'));
    dw.setAuthTag(tagk);
    const chiave = Buffer.concat([dw.update(ck), dw.final()]);

    const d = crypto.createDecipheriv('aes-256-gcm', chiave, Buffer.from(p[4], 'base64url'));
    d.setAAD(Buffer.from(posto(dove), 'utf8'));
    d.setAuthTag(Buffer.from(p[5], 'base64url'));
    return Buffer.concat([d.update(Buffer.from(p[6], 'base64url')), d.final()]).toString('utf8');
  } catch { return ''; }
}

// Il numero d'anello di una busta, o 0 se non e' una busta v2 o v3.
export function anello(v) {
  const s = String(v == null ? '' : v);
  if (!s.startsWith(PREF2) && !s.startsWith(PREF3)) return 0;
  const n = parseInt(s.split(':')[2], 10);
  return Number.isFinite(n) ? n : 0;
}

export const anelloCorrente = KID;

// Gia' nella busta con cui si scrive adesso (formato e anello). Serve a chi
// riavvolge: si riscrivono solo quelle rimaste indietro.
export function eAttuale(v) {
  const s = String(v == null ? '' : v);
  return s.startsWith(DOPPIA ? PREF3 : PREF2) && anello(s) === KID;
}

// --------------------------------------------------------------- impronte
//
// Di una chiave API non si conserva la chiave: si conserva l'impronta. Chi ruba
// il database trova impronte, e con quelle non entra. Il confronto e' a tempo
// costante: sennò si indovina una lettera per volta guardando quanto ci mette.

export function impronta(valore, sale = '') {
  const s = String(valore == null ? '' : valore);
  if (!s) return '';
  return 'imp:1:' + crypto.createHash('sha256')
    .update(String(sale) + '|' + s + '|' + SEGRETO).digest('base64url');
}

export function eImpronta(v) { return typeof v === 'string' && v.startsWith('imp:1:'); }

// UN SEGNO: un valore breve, stabile, che solo questo server sa produrre.
//
// Non e' una busta (non si riapre) e non e' un'impronta (non serve a
// riconoscere un segreto che qualcuno ripresenta). Serve a firmare una cosa
// PUBBLICA in modo che nessun altro possa rifarla uguale: il codice che
// stampiamo in fondo alle mail, per esempio. Chi lo legge non puo' risalire al
// segreto, e chi non ha il segreto non puo' indovinare il codice della
// settimana prossima.
//
// La chiave si ricava dal segreto del server PER SCOPO: se un giorno un segno
// trapela, non porta con se' niente di quello che sta nelle buste.
export function segno(scopo, valore) {
  const chiave = Buffer.from(crypto.hkdfSync(
    'sha256', Buffer.from(SEGRETO, 'utf8'), Buffer.alloc(0),
    Buffer.from('andrybot:segno:' + String(scopo)), 32));
  return crypto.createHmac('sha256', chiave).update(String(valore)).digest();
}

export function combacia(valore, attesa, sale = '') {
  if (!attesa) return false;
  const a = Buffer.from(impronta(valore, sale));
  const b = Buffer.from(String(attesa));
  if (a.length !== b.length) return false;
  try { return crypto.timingSafeEqual(a, b); } catch { return false; }
}

// ------------------------------------------------------------------ file
//
// La stessa busta, applicata a dei byte invece che a una stringa: serve ai
// backup. Un backup e' una copia del database, quindi vale il database — e
// finora era in chiaro. Formato binario, per non gonfiare il file di un terzo
// passando da base64:
//   "SBK1" | kid (2 byte) | chiave avvolta (60) | iv (12) | tag (16) | testo
const MAGIA = Buffer.from('SBK1', 'ascii');
// v3: "SBK3" | kid (2) | coppia avvolta (56+64) | testo in due strati
const MAGIA3 = Buffer.from('SBK3', 'ascii');
const AVVOLTA3 = SOPRA + 64;

export function cifraBytes(buf, dove) {
  if (DOPPIA) {
    const coppia = crypto.randomBytes(64);
    const testa = Buffer.alloc(2);
    testa.writeUInt16BE(KID);
    return Buffer.concat([MAGIA3, testa, chiudiDoppia(maestra3(KID), coppia, aad3('chiave', dove)),
      chiudiDoppia(coppia, buf, aad3('testo', dove))]);
  }
  if (!ATTIVA) return null;
  const chiave = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', chiave, iv);
  c.setAAD(Buffer.from(posto(dove), 'utf8'));
  const ct = Buffer.concat([c.update(buf), c.final()]);

  const ivk = crypto.randomBytes(12);
  const w = crypto.createCipheriv('aes-256-gcm', maestra(KID), ivk);
  w.setAAD(Buffer.from('chiave|' + posto(dove), 'utf8'));
  const wrapped = Buffer.concat([ivk, w.update(chiave), w.final(), w.getAuthTag()]);   // 12+32+16 = 60

  const testa = Buffer.alloc(2);
  testa.writeUInt16BE(KID);
  return Buffer.concat([MAGIA, testa, wrapped, iv, c.getAuthTag(), ct]);
}

export function eBytesCifrati(buf) {
  return Buffer.isBuffer(buf) && buf.length > 4 && (buf.subarray(0, 4).equals(MAGIA) || buf.subarray(0, 4).equals(MAGIA3));
}

export function decifraBytes(buf, dove) {
  if (!eBytesCifrati(buf)) return null;
  if (buf.subarray(0, 4).equals(MAGIA3)) {
    try {
      const m = maestra3(buf.readUInt16BE(4));
      if (!m) return null;
      const coppia = apriDoppia(m, buf.subarray(6, 6 + AVVOLTA3), aad3('chiave', dove));
      return apriDoppia(coppia, buf.subarray(6 + AVVOLTA3), aad3('testo', dove));
    } catch { return null; }
  }
  if (!ATTIVA) return null;
  try {
    const kid = buf.readUInt16BE(4);
    const m = maestra(kid);
    if (!m) return null;
    const wrapped = buf.subarray(6, 66);
    const dw = crypto.createDecipheriv('aes-256-gcm', m, wrapped.subarray(0, 12));
    dw.setAAD(Buffer.from('chiave|' + posto(dove), 'utf8'));
    dw.setAuthTag(wrapped.subarray(44, 60));
    const chiave = Buffer.concat([dw.update(wrapped.subarray(12, 44)), dw.final()]);

    const d = crypto.createDecipheriv('aes-256-gcm', chiave, buf.subarray(66, 78));
    d.setAAD(Buffer.from(posto(dove), 'utf8'));
    d.setAuthTag(buf.subarray(78, 94));
    return Buffer.concat([d.update(buf.subarray(94)), d.final()]);
  } catch { return null; }
}

// ------------------------------------------------------------- chiavi chiuse
//
// La chiave di una cosa grande (un file dell'archivio degli effetti,
// features/archivio.js) chiusa con la maestra di adesso. Si riapre solo con lo
// stesso `dove`. null senza segreto del server, o se la busta non si apre.
//  · 32 byte (v2): 2 byte di numero d'anello + 60 (iv, chiave, tag) = 62;
//  · 64 byte, una coppia (v3, solo con la radice): 2 + 56 + 64 = 122.
export const chiaveDoppia = DOPPIA;
export function chiudiChiave(chiave, dove) {
  if (Buffer.isBuffer(chiave) && chiave.length === 64) {
    if (!DOPPIA) return null;
    const testa = Buffer.alloc(2);
    testa.writeUInt16BE(KID);
    return Buffer.concat([testa, chiudiDoppia(maestra3(KID), chiave, aad3('chiave', dove))]);
  }
  if (!ATTIVA || !Buffer.isBuffer(chiave) || chiave.length !== 32) return null;
  const ivk = crypto.randomBytes(12);
  const w = crypto.createCipheriv('aes-256-gcm', maestra(KID), ivk);
  w.setAAD(Buffer.from('chiave|' + posto(dove), 'utf8'));
  const testa = Buffer.alloc(2);
  testa.writeUInt16BE(KID);
  return Buffer.concat([testa, ivk, w.update(chiave), w.final(), w.getAuthTag()]);
}
export function apriChiave(buf, dove) {
  if (Buffer.isBuffer(buf) && buf.length === 2 + SOPRA + 64) {
    try {
      const m = maestra3(buf.readUInt16BE(0));
      return m ? apriDoppia(m, buf.subarray(2), aad3('chiave', dove)) : null;
    } catch { return null; }
  }
  if (!ATTIVA || !Buffer.isBuffer(buf) || buf.length !== 62) return null;
  try {
    const m = maestra(buf.readUInt16BE(0));
    if (!m) return null;
    const d = crypto.createDecipheriv('aes-256-gcm', m, buf.subarray(2, 14));
    d.setAAD(Buffer.from('chiave|' + posto(dove), 'utf8'));
    d.setAuthTag(buf.subarray(46, 62));
    return Buffer.concat([d.update(buf.subarray(14, 46)), d.final()]);
  } catch { return null; }
}
