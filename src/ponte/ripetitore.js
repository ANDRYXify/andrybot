// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL RIPETITORE (docs/DIRETTA.md, «Quando le reti non si parlano»).
//
// Telefono e computer di solito si trovano da soli e il video non passa da qui.
// Certe reti mobili non lo permettono: allora i pacchetti fanno tappa su questo
// TURN (RFC 8656), che li passa chiusi come arrivano. La chiave ce l'hanno solo
// i due capi.
//
// E' un ripetitore CHIUSO. Un TURN qualunque manda pacchetti dove gli si dice,
// anche dentro la rete del server: questo collega solo fra loro i dispositivi
// di uno stesso canale. Gli indirizzi che da' non esistono fuori da qui
// (192.0.2.0/24 e' riservata agli esempi), quindi non c'e' un «fuori» da
// raggiungere, e basta una porta sola.
//
// Qui c'e' il protocollo e basta: le porte le apre avvio.js.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const LIMITI_PONTE = Object.freeze({
  perCanale: 64, inTutto: 4000, vita: 600, vitaMax: 3600, permesso: 300, legame: 600, biglietto: 3600, ferma: 30,
  byteCanale: 5_000_000, byteTutti: 25_000_000,   // al secondo: 40 e 200 Mbps
  sconosciuti: 40,                                // risposte al secondo per indirizzo, a chi non e' ancora entrato
});
const MAGIA = 0x2112a442, FINTO = [192, 0, 2, 1], PRIMA = 49152, ULTIMA = 65535;
const T = { trova: 0x001, prendi: 0x003, rinnova: 0x004, manda: 0x016, dati: 0x017, permetti: 0x008, lega: 0x009 };
const A = {
  nome: 0x06, firma: 0x08, errore: 0x09, canale: 0x0c, vita: 0x0d, altro: 0x12, dati: 0x13, regno: 0x14,
  biglietto: 0x15, ripetuto: 0x16, famiglia: 0x17, trasporto: 0x19, visto: 0x20,
};
const ERRORI = { 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 437: 'Allocation Mismatch', 438: 'Stale Nonce', 440: 'Address Family not Supported', 441: 'Wrong Credentials', 442: 'Unsupported Transport Protocol', 486: 'Allocation Quota Reached', 508: 'Insufficient Capacity' };

const quattro = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
const esito = (tipo, bene) => tipo | (bene ? 0x100 : 0x110);

export function leggiStun(b) {
  if (b.length < 20 || b[0] & 0xc0 || b.readUInt32BE(4) !== MAGIA || b.readUInt16BE(2) + 20 !== b.length || b.length % 4) return null;
  const m = { tipo: b.readUInt16BE(0), id: b.subarray(8, 20), attr: new Map(), firmaA: -1 };
  for (let i = 20; i + 4 <= b.length;) {
    const tipo = b.readUInt16BE(i), n = b.readUInt16BE(i + 2);
    if (i + 4 + n > b.length) return null;
    // dopo la firma conta solo l'impronta, che non serve: il resto lo puo' aver messo chiunque
    if (m.firmaA < 0 && !m.attr.has(tipo)) m.attr.set(tipo, b.subarray(i + 4, i + 4 + n));
    if (tipo === A.firma && m.firmaA < 0) m.firmaA = i;
    i += 4 + n + (-n & 3);
  }
  return m;
}

export function scriviStun(tipo, id, attributi, chiave) {
  const pezzi = [];
  for (const [t, v] of attributi) { const h = Buffer.alloc(4); h.writeUInt16BE(t); h.writeUInt16BE(v.length, 2); pezzi.push(h, v, Buffer.alloc(-v.length & 3)); }
  const corpo = Buffer.concat(pezzi), testa = Buffer.alloc(20);
  testa.writeUInt16BE(tipo); testa.writeUInt16BE(corpo.length + (chiave ? 24 : 0), 2); testa.writeUInt32BE(MAGIA, 4); id.copy(testa, 8);
  if (!chiave) return Buffer.concat([testa, corpo]);
  return Buffer.concat([testa, corpo, Buffer.from([0, A.firma, 0, 20]), createHmac('sha1', chiave).update(testa).update(corpo).digest()]);
}

const maschera = (id) => Buffer.concat([quattro(MAGIA), id]);
export function scriviIndirizzo(ip, porta, id) {
  const quale = Buffer.isBuffer(ip) ? ip : daIp(ip), m = maschera(id), b = Buffer.alloc(4 + quale.length);
  b[1] = quale.length === 4 ? 1 : 2; b.writeUInt16BE(porta ^ (MAGIA >>> 16), 2);
  for (let i = 0; i < quale.length; i++) b[4 + i] = quale[i] ^ m[i];
  return b;
}
export function leggiIndirizzo(b, id) {
  if (!b || (b[1] === 1 ? b.length !== 8 : b[1] !== 2 || b.length !== 20)) return null;
  const m = maschera(id);
  return { ip: b.subarray(4).map((x, i) => x ^ m[i]), porta: b.readUInt16BE(2) ^ (MAGIA >>> 16) };
}
function daIp(ip) {
  const v4 = /^(?:::ffff:)?(\d+)\.(\d+)\.(\d+)\.(\d+)$/i.exec(ip);
  if (v4) return Buffer.from(v4.slice(1).map(Number));
  const [a, b = ''] = String(ip).split('%')[0].split('::'), x = a ? a.split(':') : [], y = b ? b.split(':') : [];
  const tutti = String(ip).includes('::') ? [...x, ...Array(Math.max(0, 8 - x.length - y.length)).fill('0'), ...y] : x;
  return Buffer.from(tutti.flatMap((h) => { const n = parseInt(h, 16) || 0; return [n >> 8, n & 255]; }));
}
const nostro = (x) => !!x && x.ip.length === 4 && FINTO.every((n, i) => x.ip[i] === n) && x.porta >= PRIMA;

// `cliente` e' chi scrive: { chiave, ip, porta, manda(buffer) }. La chiave e'
// diversa per ogni collegamento, e resta quella finche' dura.
// CHI PUO' BUSSARE. Il sito scrive, accanto alla parola, gli indirizzi di chi in
// questo momento e' entrato: non l'indirizzo, un suo segno, e il canale per cui
// vale. Per tutti gli altri il ponte non c'e': nessuna risposta, nemmeno un no.
// Lista che manca, rovinata o scaduta: non passa nessuno.
export const segnoIp = (segreto, ip) => createHmac('sha256', segreto).update('ip ' + String(ip).replace(/^::ffff:/i, '')).digest('base64url').slice(0, 22);
export function creaAmmessi({ segreto, ora = () => Date.now() }) {
  let lista = {}, noti = new Map();
  const suoi = (ip) => {
    let s = noti.get(ip);
    if (s === undefined) {
      if (noti.size > 20_000) noti = new Map();
      noti.set(ip, s = Object.hasOwn(lista, segnoIp(segreto, ip)) ? lista[segnoIp(segreto, ip)] : null);
    }
    return s;
  };
  const vivo = (scade) => typeof scade === 'number' && scade > ora() / 1000;
  return {
    metti(x) { lista = x && typeof x === 'object' && !Array.isArray(x) ? x : {}; noti = new Map(); },
    passa(ip, gruppo) {
      const s = suoi(ip);
      if (!s || typeof s !== 'object') return false;
      return gruppo === undefined ? Object.values(s).some(vivo) : Object.hasOwn(s, gruppo) && vivo(s[gruppo]);
    },
    qualcuno: () => Object.values(lista).some((s) => s && typeof s === 'object' && Object.values(s).some(vivo)),
  };
}

export function creaRipetitore({ segreto, ammessi, regno = 'socialbot.live', ora = () => Date.now(), limiti = {} }) {
  const L = { ...LIMITI_PONTE, ...limiti };
  const prese = new Map(), porte = new Map(), conti = new Map(), secchi = new Map();
  const tutti = { resta: L.byteTutti, da: ora() };
  let sconosciuti = new Map(), sconosciutiDa = 0;
  let prossima = PRIMA;
  const secondi = () => Math.floor(ora() / 1000);

  const biglietto = (c, t = secondi()) => `${t.toString(36)}-${createHmac('sha256', segreto).update(t + '|' + c.chiave).digest('base64url').slice(0, 20)}`;
  const vale = (n, c) => { const t = parseInt(n.split('-')[0], 36); return t <= secondi() && t > secondi() - L.biglietto && n === biglietto(c, t); };
  const parola = (nome) => createHash('md5').update(`${nome}:${regno}:${createHmac('sha1', segreto).update(nome).digest('base64')}`).digest();

  // Un indirizzo si puo' fingere: a chi non ha ancora dato la parola si risponde
  // poco, cosi' nessuno usa il ponte per rovesciare traffico addosso ad altri.
  function basta(ip) {
    const t = secondi();
    if (t !== sconosciutiDa) { sconosciuti = new Map(); sconosciutiDa = t; }
    const n = (sconosciuti.get(ip) || 0) + 1;
    sconosciuti.set(ip, n);
    return n > L.sconosciuti;
  }
  const rispondi = (c, m, attributi, chiave) => c.manda(scriviStun(esito(m.tipo, true), m.id, attributi, chiave));
  function rifiuta(c, m, codice, chiave) {
    if (!chiave && basta(c.ip)) return null;
    const testo = Buffer.from(ERRORI[codice]);
    c.manda(scriviStun(esito(m.tipo, false), m.id, [
      [A.errore, Buffer.concat([Buffer.from([0, 0, Math.floor(codice / 100), codice % 100]), testo])],
      ...(codice === 401 || codice === 438 ? [[A.regno, Buffer.from(regno)], [A.biglietto, Buffer.from(biglietto(c))]] : []),
    ], chiave));
    return null;
  }

  // Chi e'? Il nome dice fino a quando vale e di che gruppo e' (il canale, ma con
  // un segno: qui i nomi non arrivano); la parola la sa solo chi l'ha avuta dal
  // sito. Una presa gia' aperta si rinnova anche quando
  // la scadenza e' passata: una diretta lunga non cade per questo.
  function chi(c, m, presa) {
    const [nome, regnoSuo, n] = [A.nome, A.regno, A.biglietto].map((x) => m.attr.get(x)?.toString());
    if (m.firmaA < 0) return rifiuta(c, m, 401);
    if (!nome || !regnoSuo || !n) return rifiuta(c, m, 400);
    if (!vale(n, c)) return rifiuta(c, m, 438);
    const [, scade, gruppo] = /^(\d{1,12}):([^:]{1,64})$/.exec(nome) || [];
    if (!gruppo || !ammessi.passa(c.ip, gruppo) || (!presa && Number(scade) < secondi())) return rifiuta(c, m, 401);
    const chiave = parola(nome), testa = Buffer.from(m.intero.subarray(0, m.firmaA));
    testa.writeUInt16BE(m.firmaA + 4, 2);
    const sua = m.attr.get(A.firma);
    if (sua.length !== 20 || !timingSafeEqual(sua, createHmac('sha1', chiave).update(testa).digest())) return rifiuta(c, m, 401);
    if (presa && presa.nome !== nome) return rifiuta(c, m, 441, chiave);
    return { nome, gruppo, chiave };
  }

  function lascia(p) {
    if (prese.get(p.cliente.chiave) !== p) return;
    prese.delete(p.cliente.chiave); porte.delete(p.porta);
    const n = conti.get(p.gruppo) - 1;
    if (n) conti.set(p.gruppo, n); else { conti.delete(p.gruppo); secchi.delete(p.gruppo); }
  }
  // Un telefono che cambia rete non saluta, e il suo posto resterebbe preso per
  // dieci minuti. Quando il canale e' pieno si libera quello fermo da piu' tempo.
  function liberaFerma(gruppo) {
    let p;
    for (const x of prese.values()) if (x.gruppo === gruppo && x.vivo <= (p?.vivo ?? secondi() - L.ferma)) p = x;
    if (p) lascia(p);
    return !!p;
  }
  function porta() {
    for (let i = PRIMA; i <= ULTIMA; i++) {
      const p = prossima; prossima = p === ULTIMA ? PRIMA : p + 1;
      if (!porte.has(p)) return p;
    }
    return 0;
  }
  const vita = (m) => { const n = m.attr.get(A.vita); return n?.length === 4 ? n.readUInt32BE(0) : L.vita; };
  const presaDi = (c) => { const p = prese.get(c.chiave); if (p && p.scade <= secondi()) { lascia(p); return undefined; } return p; };

  function prendi(c, m, gia) {
    const io = chi(c, m, gia);
    if (!io) return;
    if (gia && !gia.id.equals(m.id)) return rifiuta(c, m, 437, io.chiave);
    const come = m.attr.get(A.trasporto);
    if (come?.length !== 4) return rifiuta(c, m, 400, io.chiave);
    if (come[0] !== 17) return rifiuta(c, m, 442, io.chiave);
    if ((m.attr.get(A.famiglia)?.[0] ?? 1) !== 1) return rifiuta(c, m, 440, io.chiave);
    let p = gia;
    if (!p) {
      if ((conti.get(io.gruppo) || 0) >= L.perCanale && !liberaFerma(io.gruppo)) return rifiuta(c, m, 486, io.chiave);
      const n = prese.size < L.inTutto ? porta() : 0;
      if (!n) return rifiuta(c, m, 508, io.chiave);
      const dura = Math.min(L.vitaMax, Math.max(L.vita, vita(m)));
      p = { cliente: c, nome: io.nome, gruppo: io.gruppo, id: Buffer.from(m.id), porta: n, dura, scade: secondi() + dura, vivo: secondi(), permesso: 0, canali: new Map(), verso: new Map() };
      prese.set(c.chiave, p); porte.set(n, p); conti.set(io.gruppo, (conti.get(io.gruppo) || 0) + 1);
    }
    rispondi(c, m, [[A.ripetuto, scriviIndirizzo(Buffer.from(FINTO), p.porta, m.id)], [A.vita, quattro(p.dura)], [A.visto, scriviIndirizzo(c.ip, c.porta, m.id)]], io.chiave);
  }

  const GESTI = {
    [T.rinnova](c, m, p, io) {
      const n = vita(m), dura = n && Math.min(L.vitaMax, Math.max(L.vita, n));
      if (dura) { p.scade = secondi() + dura; p.dura = dura; } else lascia(p);
      rispondi(c, m, [[A.vita, quattro(dura)]], io.chiave);
    },
    [T.permetti](c, m, p, io) {
      const x = leggiIndirizzo(m.attr.get(A.altro), m.id);
      if (!x) return rifiuta(c, m, 400, io.chiave);
      if (!nostro(x)) return rifiuta(c, m, 403, io.chiave);
      p.permesso = secondi() + L.permesso;
      rispondi(c, m, [], io.chiave);
    },
    [T.lega](c, m, p, io) {
      const x = leggiIndirizzo(m.attr.get(A.altro), m.id), n = m.attr.get(A.canale)?.readUInt16BE(0) || 0;
      if (!x || n < 0x4000 || n > 0x7ffe) return rifiuta(c, m, 400, io.chiave);
      if (!nostro(x)) return rifiuta(c, m, 403, io.chiave);
      if ((p.canali.get(n)?.porta ?? x.porta) !== x.porta || (p.verso.get(x.porta) ?? n) !== n) return rifiuta(c, m, 400, io.chiave);
      p.permesso = secondi() + L.permesso;
      p.canali.set(n, { porta: x.porta, scade: secondi() + L.legame }); p.verso.set(x.porta, n);
      rispondi(c, m, [], io.chiave);
    },
  };

  // Un canale non puo' prendersi tutta la banda del ponte, ne' il ponte quella
  // del sito.
  function riempi(s, tetto) { const t = ora(); s.resta = Math.min(tetto, s.resta + (t - s.da) * tetto / 1000); s.da = t; return s; }
  function passa(gruppo, byte) {
    let s = secchi.get(gruppo);
    if (!s) secchi.set(gruppo, s = { resta: L.byteCanale, da: ora() });
    if (riempi(s, L.byteCanale).resta < byte || riempi(tutti, L.byteTutti).resta < byte) return false;
    s.resta -= byte; tutti.resta -= byte;
    return true;
  }
  function verso(da, porta, dati, intero) {
    const a = porte.get(porta), t = secondi();
    if (!a || a === da || a.gruppo !== da.gruppo || a.scade <= t || a.permesso <= t || da.permesso <= t || !passa(da.gruppo, dati.length)) return;
    a.vivo = da.vivo = t;
    const n = a.verso.get(da.porta);
    if (n && a.canali.get(n).scade > t) {
      const b = intero || Buffer.concat([Buffer.alloc(4), dati]);
      b.writeUInt16BE(n); b.writeUInt16BE(dati.length, 2);
      return a.cliente.manda(b);
    }
    const id = randomBytes(12);
    a.cliente.manda(scriviStun(T.dati, id, [[A.altro, scriviIndirizzo(Buffer.from(FINTO), da.porta, id)], [A.dati, dati]]));
  }

  return {
    ricevi(c, b) {
      if (b.length < 4 || !ammessi.passa(c.ip)) return;
      if ((b[0] & 0xc0) === 0x40) {
        const n = b.readUInt16BE(2), p = presaDi(c), canale = p?.canali.get(b.readUInt16BE(0));
        if (canale && canale.scade > secondi() && 4 + n <= b.length) verso(p, canale.porta, b.subarray(4, 4 + n), b.subarray(0, 4 + n));
        return;
      }
      const m = leggiStun(b);
      if (!m) return;
      if (m.tipo === T.trova) return basta(c.ip) ? undefined : rispondi(c, m, [[A.visto, scriviIndirizzo(c.ip, c.porta, m.id)]]);
      const p = presaDi(c);
      if (m.tipo === T.manda) {
        const x = leggiIndirizzo(m.attr.get(A.altro), m.id), dati = m.attr.get(A.dati);
        if (p && nostro(x) && dati) verso(p, x.porta, dati);
        return;
      }
      m.intero = b;
      if (m.tipo === T.prendi) return prendi(c, m, p);
      const gesto = GESTI[m.tipo];
      if (!gesto) return;
      const io = chi(c, m, p);
      if (!io) return;
      if (!p) return rifiuta(c, m, 437, io.chiave);
      gesto(c, m, p, io);
    },
    via(c) { const p = prese.get(c.chiave); if (p) lascia(p); },
    dentro: (c) => prese.has(c.chiave),
    pulisci() { const t = secondi(); for (const p of [...prese.values()]) if (p.scade <= t || !ammessi.passa(p.cliente.ip, p.gruppo)) lascia(p); },
    stato: () => ({ prese: prese.size, canali: conti.size }),
  };
}

// Su TCP i messaggi arrivano attaccati: si tagliano uno a uno. Un messaggio
// senza capo ne' coda chiude il collegamento.
export function creaTaglio(suMessaggio) {
  let resto = Buffer.alloc(0);
  return (pezzo) => {
    resto = resto.length ? Buffer.concat([resto, pezzo]) : pezzo;
    while (resto.length >= 4) {
      const n = resto.readUInt16BE(2), tipo = resto[0] & 0xc0;
      if (tipo > 0x40) return false;
      const tutto = tipo ? 4 + n + (-n & 3) : 20 + n;
      if (resto.length < tutto) return resto.length <= 65_600;
      suMessaggio(Buffer.from(resto.subarray(0, tipo ? 4 + n : tutto)));
      resto = resto.subarray(tutto);
    }
    return true;
  };
}
