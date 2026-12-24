// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'USCITA RTMP SENZA FFMPEG (docs/DIRETTA.md, «L'app per il computer»).
//
// I pacchetti sono gia' H.264 (forma AVCC) e AAC: per una piattaforma basta
// vestirli da FLV e spedirli su RTMP. Farlo qui toglie dall'app un programma da
// centinaia di MB, e ogni destinazione ha la sua connessione, la sua coda e i
// suoi tentativi: una che rallenta o cade non tocca le altre.
//
// Una connessione comincia sempre da un fotogramma chiave, coi tempi da zero.
//
// La traccia del VOD (docs/DIRETTA.md, «Tracce audio e VOD») viaggia accanto
// all'audio della diretta come seconda traccia dell'RTMP «enhanced», la stessa
// forma di OBS e di ffmpeg. La riceve solo chi la capisce.
import net from 'node:net';
import tls from 'node:tls';
import { randomBytes } from 'node:crypto';
import { VOD_DESTINAZIONI } from './diretta.js';

const PEZZO = 4096;
export const ATTESA_MS = 10_000;
export const RIPROVA_OGNI_MS = 2_000;
// Mai riuscita: di solito e' la chiave, e si dice presto. Se invece riceveva
// gia', si insiste a lungo: e' la rete, e torna.
export const PROVE_MAI = 5;
export const INSISTE_MS = 10 * 60_000;
// Oltre questi secondi di diretta fermi nel tubo si butta il video fino alla
// prossima chiave: chi guarda preferisce un salto a un ritardo che cresce.
export const TUBO_MS = 4_000;
// Il tubo pieno che non si muove da cosi' tanto e' una connessione morta.
export const FERMO_MS = 12_000;
// Chi finisce apposta aspetta che la linea porti via la coda e il saluto: si
// arrende se per cinque secondi non passa niente, o dopo venti in tutto.
export const CONGEDO = Object.freeze({ fermoMs: 5_000, maxMs: 20_000 });

// ── AMF0 ─────────────────────────────────────────────────────────────────
const testo = (s) => { const b = Buffer.from(String(s)), l = Buffer.alloc(2); l.writeUInt16BE(b.length); return Buffer.concat([l, b]); };
export function amf(...valori) {
  const uno = (v) => {
    if (v === null || v === undefined) return Buffer.from([5]);
    if (typeof v === 'number') { const b = Buffer.alloc(9); b.writeDoubleBE(v, 1); return b; }
    if (typeof v === 'boolean') return Buffer.from([1, v ? 1 : 0]);
    if (typeof v === 'string') return Buffer.concat([Buffer.from([2]), testo(v)]);
    return Buffer.concat([Buffer.from([3]), ...Object.entries(v).flatMap(([k, x]) => [testo(k), uno(x)]), Buffer.from([0, 0, 9])]);
  };
  return Buffer.concat(valori.map(uno));
}
export function leggiAmf(b) {
  let i = 0;
  const stringa = () => { const n = b.readUInt16BE(i); i += 2 + n; return b.toString('utf8', i - n, i); };
  const campi = () => { const o = {}; for (;;) { const k = stringa(); if (!k && b[i] === 9) { i++; return o; } o[k] = uno(); } };
  const uno = () => {
    const t = b[i++];
    if (t === 0) { i += 8; return b.readDoubleBE(i - 8); }
    if (t === 1) return b[i++] !== 0;
    if (t === 2) return stringa();
    if (t === 3) return campi();
    if (t === 5 || t === 6) return null;
    if (t === 8) { i += 4; return campi(); }
    if (t === 10) { const n = b.readUInt32BE(i); i += 4; return Array.from({ length: Math.min(n, 1000) }, uno); }
    if (t === 11) { i += 10; return null; }
    if (t === 12) { const n = b.readUInt32BE(i); i += 4 + n; return b.toString('utf8', i - n, i); }
    throw new Error('amf');
  };
  const fuori = [];
  try { while (i < b.length) fuori.push(uno()); } catch { /* quello che si e' letto basta */ }
  return fuori;
}

// ── I MESSAGGI ───────────────────────────────────────────────────────────
export function messaggio(canale, tipo, flusso, ms, dati) {
  const t = Math.max(0, Math.round(ms)) >>> 0, esteso = t >= 0xffffff;
  const testa = Buffer.alloc(esteso ? 16 : 12);
  testa[0] = canale;
  testa.writeUIntBE(esteso ? 0xffffff : t, 1, 3);
  testa.writeUIntBE(dati.length, 4, 3);
  testa[7] = tipo;
  testa.writeUInt32LE(flusso, 8);
  if (esteso) testa.writeUInt32BE(t, 12);
  const parti = [testa, dati.subarray(0, PEZZO)];
  for (let i = PEZZO; i < dati.length; i += PEZZO) {
    const seguito = Buffer.alloc(esteso ? 5 : 1);
    seguito[0] = 0xc0 | canale;
    if (esteso) seguito.writeUInt32BE(t, 1);
    parti.push(seguito, dati.subarray(i, i + PEZZO));
  }
  return Buffer.concat(parti);
}
// Un pezzo della traccia 1: «audio esteso, a piu' tracce» (0x95), una traccia
// sola con intestazione (0) o suono (1), il codec, il numero della traccia.
const daVod = (cosa, dati) => Buffer.concat([Buffer.from([0x95, cosa]), Buffer.from('mp4a'), Buffer.from([1]), dati]);
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };

// Chi legge quello che manda la piattaforma: poco, ma va capito tutto, o ci si
// perde nel flusso.
export function creaLettore(quando) {
  let b = Buffer.alloc(0), pezzo = 128;
  const canali = new Map();
  return (dati) => {
    b = b.length ? Buffer.concat([b, dati]) : dati;
    for (;;) {
      if (b.length < 1) return;
      let i = 1, id = b[0] & 63;
      const forma = b[0] >> 6;
      if (id === 0) { if (b.length < 2) return; id = 64 + b[1]; i = 2; } else if (id === 1) { if (b.length < 3) return; id = 64 + b[1] + b[2] * 256; i = 3; }
      const c = canali.get(id) || { lungo: 0, tipo: 0, tempo: 0, parti: [], presi: 0 };
      const testa = [11, 7, 3, 0][forma];
      if (b.length < i + testa) return;
      const nuovo = { ...c };
      if (testa >= 3) nuovo.tempo = b.readUIntBE(i, 3);
      if (testa >= 7) { nuovo.lungo = b.readUIntBE(i + 3, 3); nuovo.tipo = b[i + 6]; }
      i += testa;
      if (nuovo.tempo === 0xffffff) { if (b.length < i + 4) return; i += 4; }
      if (nuovo.lungo > 1 << 20) throw new Error('messaggio troppo grande');
      const n = Math.min(pezzo, nuovo.lungo - c.presi);
      if (b.length < i + n) return;
      nuovo.parti = [...c.parti, b.subarray(i, i + n)];
      nuovo.presi = c.presi + n;
      b = b.subarray(i + n);
      if (nuovo.presi >= nuovo.lungo) {
        const corpo = Buffer.concat(nuovo.parti);
        nuovo.parti = []; nuovo.presi = 0;
        if (nuovo.tipo === 1 && corpo.length >= 4) pezzo = Math.max(1, corpo.readUInt32BE(0) & 0x7fffffff);
        else quando(nuovo.tipo, corpo);
      }
      canali.set(id, nuovo);
    }
  };
}

export function smontaIndirizzo(url) {
  const m = /^(rtmps?):\/\/([^/:]+)(?::(\d+))?\/([^/]+)\/(.+)$/i.exec(String(url || ''));
  if (!m) return null;
  const sicura = m[1].toLowerCase() === 'rtmps';
  return { sicura, host: m[2], porta: Number(m[3]) || (sicura ? 443 : 1935), app: m[4], chiave: m[5], tcUrl: `${m[1].toLowerCase()}://${m[2]}${m[3] ? ':' + m[3] : ''}/${m[4]}` };
}

export function motivoRete(e) {
  const t = `${e?.code || ''} ${e?.message || e || ''}`;
  if (/ENOTFOUND|EAI_AGAIN/.test(t)) return 'nome';
  if (/CERT|SSL|TLS|self.signed/i.test(t)) return 'tls';
  if (/ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|ENETDOWN|tempo/i.test(t)) return 'irraggiungibile';
  if (/ECONNRESET|EPIPE|chiusa|rifiutata/i.test(t)) return 'rifiutata';
  return 'altro';
}

// Si chiude quando l'altro ha avuto tutto: e' lui che, letto il saluto, chiude.
function congeda(s, { fermoMs, maxMs }) {
  return new Promise((ok) => {
    let coda = -1, mosso = 0;
    const dal = Date.now(), giro = setInterval(() => {
      const adesso = Date.now();
      if (s.writableLength !== coda) { coda = s.writableLength; mosso = adesso; }
      if (adesso - mosso > fermoMs || adesso - dal > maxMs) s.destroy();
    }, Math.min(200, fermoMs / 4));
    s.once('close', () => { clearInterval(giro); ok(); });
    s.end();
  });
}

// UNA CONNESSIONE: la stretta di mano, connect, createStream, publish. Poi e'
// «pronta» e prende i pacchetti.
function connessione(dest, { video, audio, vod, pronta, caduta, apri, congedo }) {
  const a = smontaIndirizzo(dest.url);
  if (!a) { setImmediate(() => caduta(new Error('indirizzo'))); return { chiudi() {}, abbatti() {}, manda() {}, pieno: () => 0, passati: () => 0 }; }
  let finita = false, fase = 'mano', attesa = Buffer.alloc(0), flusso = 0, ricevuti = 0, detti = 0;
  const giu = (e) => { if (finita) return; finita = true; clearTimeout(scade); s.destroy(); caduta(e); };
  const s = apri ? apri(a) : a.sicura ? tls.connect({ host: a.host, port: a.porta, servername: a.host }) : net.connect({ host: a.host, port: a.porta });
  s.setNoDelay?.(true);
  const scade = setTimeout(() => giu(new Error('tempo')), ATTESA_MS);
  const manda = (...x) => { if (!finita && s.writable) s.write(messaggio(...x)); };
  const comando = (nome, n, ...resto) => manda(3, 20, nome === 'publish' ? flusso : 0, 0, amf(nome, n, ...resto));
  const lettore = creaLettore((tipo, corpo) => {
    if (tipo === 4 && corpo.length >= 6 && corpo.readUInt16BE(0) === 6) manda(2, 4, 0, 0, Buffer.concat([Buffer.from([0, 7]), corpo.subarray(2, 6)]));
    if (tipo !== 20 && tipo !== 17) return;
    const [nome, n, , info] = leggiAmf(tipo === 17 ? corpo.subarray(1) : corpo);
    if (nome === '_error' && (n === 1 || n === 4)) return giu(new Error('rifiutata'));
    if (nome === '_result' && n === 1) {
      comando('releaseStream', 2, null, a.chiave);
      comando('FCPublish', 3, null, a.chiave);
      comando('createStream', 4, null);
    } else if (nome === '_result' && n === 4) {
      flusso = Number(info) || 1;
      comando('publish', 5, null, a.chiave, 'live');
    } else if (nome === 'onStatus') {
      if (info?.code === 'NetStream.Publish.Start') {
        clearTimeout(scade);
        fase = 'pronta';
        manda(4, 18, flusso, 0, amf('@setDataFrame', 'onMetaData', { width: video.larghezza, height: video.altezza, framerate: video.fps, videocodecid: 7, audiocodecid: 10, audiosamplerate: audio.frequenza, stereo: audio.canali > 1, encoder: 'SocialBot Studio' }));
        manda(6, 9, flusso, 0, Buffer.concat([Buffer.from([0x17, 0, 0, 0, 0]), video.config]));
        manda(4, 8, flusso, 0, Buffer.concat([Buffer.from([0xaf, 0]), audio.config]));
        if (vod) manda(4, 8, flusso, 0, daVod(0, audio.config));
        pronta();
      } else if (info?.level === 'error') giu(new Error('rifiutata'));
    }
  });
  s.once(a.sicura ? 'secureConnect' : 'connect', () => {
    const c1 = randomBytes(1536);
    c1.fill(0, 0, 8);
    s.write(Buffer.concat([Buffer.from([3]), c1]));
  });
  s.on('data', (d) => {
    try {
      if (fase === 'mano') {
        attesa = Buffer.concat([attesa, d]);
        if (attesa.length < 3073) return;
        if (attesa[0] !== 3) return giu(new Error('rifiutata'));
        s.write(attesa.subarray(1, 1537));
        d = attesa.subarray(3073);
        fase = 'comandi';
        manda(2, 1, 0, 0, u32(PEZZO));
        comando('connect', 1, { app: a.app, type: 'nonprivate', flashVer: 'FMLE/3.0 (compatible; SocialBot)', tcUrl: a.tcUrl });
      }
      ricevuti += d.length;
      if (ricevuti - detti > 100_000) { detti = ricevuti; manda(2, 3, 0, 0, u32(ricevuti)); }
      if (d.length) lettore(d);
    } catch (e) { giu(e); }
  });
  s.on('error', giu);
  s.on('close', () => giu(new Error('chiusa')));
  return {
    pieno: () => s.writableLength,
    passati: () => s.bytesWritten - s.writableLength,
    manda(tipo, ms, chiave, dati) {
      if (fase !== 'pronta') return;
      if (tipo === 'video') manda(6, 9, flusso, ms, Buffer.concat([Buffer.from([chiave ? 0x17 : 0x27, 1, 0, 0, 0]), dati]));
      else if (tipo === 'audio') manda(4, 8, flusso, ms, Buffer.concat([Buffer.from([0xaf, 1]), dati]));
      else if (vod) manda(4, 8, flusso, ms, daVod(1, dati));
    },
    abbatti: giu,
    // Senza saluto la piattaforma vede una caduta, e tiene il canale acceso per
    // chi torna (docs/DIRETTA.md, «Finire»).
    chiudi(saluta) {
      if (finita) return;
      const congedata = saluta && flusso;
      if (congedata) { comando('FCUnpublish', 6, null, a.chiave); comando('deleteStream', 7, null, flusso); }
      finita = true;
      clearTimeout(scade);
      if (congedata) return congeda(s, congedo);
      s.destroy();
    },
  };
}

// L'USCITA, con la forma che vuole il tramite (features/diretta.js): riceve i
// pacchetti nell'ordine e nel tempo giusti, e dice come sta ogni destinazione.
export function creaUscitaRtmp({ destinazioni, video, audio, vod = false, kbps = 6000, avvisa = {}, ora = () => Date.now(), apri = null, riprovaMs = RIPROVA_OGNI_MS, congedo = CONGEDO, dopo = null }) {
  if (audio.codec !== 'aac') throw new Error('audio');
  const conf = { video: { ...video, config: Buffer.from(video.config) }, audio: { ...audio, config: Buffer.from(audio.config) } };
  const tetto = Math.max(1 << 20, kbps * 1000 / 8 * (TUBO_MS / 1000));
  let chiusa = false;
  const rami = destinazioni.map((dest, i) => {
    const r = { i, dest, c: null, pronta: false, riuscita: false, prove: 0, dal: 0, base: null, saltati: 0, salta: false, passati: -1, mossoA: 0, morta: false };
    r.collega = () => {
      if (chiusa || r.morta) return;
      r.base = null; r.pronta = false; r.salta = false; r.passati = -1;
      r.c = connessione(dest, { ...conf, vod: vod && VOD_DESTINAZIONI.includes(dest.id), apri, congedo,
        pronta: () => { r.pronta = true; r.riuscita = true; r.prove = 0; r.dal = 0; avvisa.tornata?.(i); avvisa.serveChiave?.(); },
        caduta: (e) => {
          r.pronta = false; r.c = null;
          if (chiusa) return;
          r.prove++; r.dal ||= ora();
          const motivo = motivoRete(e);
          if (r.riuscita ? ora() - r.dal > INSISTE_MS : r.prove >= PROVE_MAI) {
            r.morta = true;
            avvisa.caduta?.(i, motivo);
            if (rami.every((x) => x.morta)) avvisa.finita?.();
            return;
          }
          avvisa.inciampo?.(i, motivo);
          r.timer = setTimeout(r.collega, riprovaMs);
        },
      });
    };
    return r;
  });
  // Chi riparte subito aspetta che la diretta di prima abbia salutato: la
  // chiave e' la stessa, e quel saluto spegnerebbe quella nuova.
  Promise.resolve(dopo).then(() => rami.forEach((r) => r.collega()));
  return {
    // `ultimi`: la coda che esce prima di chiudere. Non entra piu' niente
    // dietro, quindi non c'e' ritardo da recuperare e non si butta.
    pacco(tipo, ms, chiave, dati, ultimi = false) {
      for (const r of rami) {
        if (!r.pronta) continue;
        const pieno = r.c.pieno();
        // lenta non vuol dire morta: conta se qualcosa passa, non quanto e' pieno
        if (!pieno || r.c.passati() !== r.passati) { r.passati = r.c.passati(); r.mossoA = ora(); }
        if (ora() - r.mossoA > FERMO_MS) { r.c.abbatti(new Error('tempo')); continue; }
        if (r.base == null) { if (tipo !== 'video' || !chiave) continue; r.base = ms; }
        if (pieno > tetto && !ultimi) r.salta = true;
        if (r.salta) {
          if (tipo === 'video' && chiave && (ultimi || pieno < tetto / 2)) r.salta = false;
          else if (tipo === 'video' || pieno > tetto * 2) { r.saltati++; continue; }
        }
        if (ms >= r.base) r.c.manda(tipo, ms - r.base, chiave, dati);
      }
    },
    stati: () => rami.map((r) => ({ pronta: r.pronta, saltati: r.saltati })),
    // Si avvera quando ogni piattaforma ha avuto il saluto, o non lo puo' avere.
    chiudi({ saluta = true } = {}) { chiusa = true; return Promise.all(rami.map((r) => { clearTimeout(r.timer); return r.c?.chiudi(saluta); })); },
  };
}
