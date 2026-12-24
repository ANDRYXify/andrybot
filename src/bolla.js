// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA BOLLA DI SICUREZZA (docs/BOLLA.md): una chiave per ogni utente che sul
// server non sta mai scritta in chiaro.
//
// La busta doppia (segreti.js) protegge i dati da chi copia il database, ma la
// sua chiave sta nel .env: chi entra nel server, persona o programma, li apre.
// La bolla aggiunge un terzo strato, dentro la busta, chiuso con una chiave
// tutta dell'utente. Quella chiave sul disco c'e' solo incartata da un segreto
// che porta l'utente: la sua passkey (l'estensione PRF di WebAuthn), la parola
// della bolla o il codice di riserva. Si apre quando l'utente la apre e resta
// in memoria fino al riavvio o finche' lui non la richiude.
//
// Qui solo la crittografia e la memoria: dove stanno le righe e cosa entra
// nella bolla lo decide db.js.
import crypto from 'node:crypto';

const PREFISSO = 'bolla:1:';
const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export class BollaChiusa extends Error {
  constructor() { super('La bolla di sicurezza è chiusa: aprila dal pannello.'); this.codice = 'bolla-chiusa'; }
}

const b64 = (b) => Buffer.from(b).toString('base64url');
const da64 = (s) => Buffer.from(String(s || ''), 'base64url');

// I dati chiusi nella bolla portano dentro il posto da cui vengono (lo stesso
// `dove` della busta) e il nome dell'utente: un valore copiato su un'altra riga
// o sotto un altro utente non si apre.
const aad = (login, dove) => Buffer.from(JSON.stringify([String(login).toLowerCase(), dove]));

function chiudi(chiave, chiaro, extra) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', chiave, iv);
  c.setAAD(extra);
  const ct = Buffer.concat([c.update(chiaro), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]);
}

function apri(chiave, buf, extra) {
  if (buf.length < 29) return null;
  try {
    const d = crypto.createDecipheriv('aes-256-gcm', chiave, buf.subarray(0, 12));
    d.setAAD(extra);
    d.setAuthTag(buf.subarray(12, 28));
    return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
  } catch { return null; }
}

export const eSigillato = (v) => typeof v === 'string' && v.startsWith(PREFISSO);

export function sigilla(chiave, login, chiaro, dove) {
  return PREFISSO + b64(chiudi(chiave, Buffer.from(String(chiaro), 'utf8'), aad(login, dove)));
}

export function dissigilla(chiave, login, v, dove) {
  const out = apri(chiave, da64(v.slice(PREFISSO.length)), aad(login, dove));
  if (!out) throw new Error('bolla: valore manomesso o fuori posto');
  return out.toString('utf8');
}

// ---------------------------------------------------------------- le serrature
// Ogni modo di aprire la bolla e' una serratura: la chiave della bolla incartata
// da una chiave che nasce dal segreto dell'utente. Il segreto non si conserva.
// 'parola' e 'riserva' le sa la persona; 'passkey' e 'dispositivo' (con un id)
// li tiene il dispositivo: il primo chiede il dito, il secondo apre da solo.
function chiaveDi(tipo, segreto, sale) {
  if (tipo === 'parola') return crypto.scryptSync(String(segreto).normalize('NFKC'), sale, 32, SCRYPT);
  return Buffer.from(crypto.hkdfSync('sha256', da64(segreto), sale, 'socialbot-bolla-' + tipo, 32));
}

const aadSerratura = (login, tipo, id) => Buffer.from(['bolla', String(login).toLowerCase(), tipo, id || ''].join('|'));

export function serratura(login, chiave, tipo, segreto, id = '', altro = {}) {
  const sale = crypto.randomBytes(16);
  return { ...altro, t: tipo, id, s: b64(sale), w: b64(chiudi(chiaveDi(tipo, segreto, sale), chiave, aadSerratura(login, tipo, id))) };
}

export function provaSerratura(login, s, segreto) {
  try {
    const k = apri(chiaveDi(s.t, segreto, da64(s.s)), da64(s.w), aadSerratura(login, s.t, s.id));
    return k && k.length === 32 ? k : null;
  } catch { return null; }
}

// Il codice di riserva: 20 lettere (100 bit), a gruppi di quattro, senza le
// lettere che si confondono. Si mostra una volta sola.
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function nuovoCodiceRiserva() {
  const b = crypto.randomBytes(20);
  const s = Array.from(b, (x) => ALFABETO[x % 31]).join('');
  return s.match(/.{4}/g).join('-');
}
// la forma con cui il codice diventa chiave: maiuscole, senza trattini ne' spazi
export const segretoRiserva = (codice) => b64(Buffer.from(String(codice || '').toUpperCase().replace(/[^A-Z0-9]/g, '')));

export const nuovaChiave = () => crypto.randomBytes(32);
export const nuovoSale = () => b64(crypto.randomBytes(32));

// ---------------------------------------------------------------- la memoria
// Le bolle aperte stanno solo qui: un riavvio le richiude tutte. Quelle che ha
// chiuso la persona, durante una live, non le riapre un suo dispositivo da solo.
const aperte = new Map();
const chiuseApposta = new Set();
export const memoria = {
  metti(login, chiave) {
    const l = String(login).toLowerCase();
    chiuseApposta.delete(l);
    aperte.set(l, Buffer.from(chiave));
  },
  chiave(login) { return aperte.get(String(login).toLowerCase()) || null; },
  togli(login, { apposta = false } = {}) {
    const l = String(login).toLowerCase();
    aperte.get(l)?.fill(0);
    aperte.delete(l);
    if (apposta) chiuseApposta.add(l); else chiuseApposta.delete(l);
  },
  apposta(login) { return chiuseApposta.has(String(login).toLowerCase()); },
  dimentica(login) { chiuseApposta.delete(String(login).toLowerCase()); },
};
