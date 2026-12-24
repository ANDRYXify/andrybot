// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// UNA PORTA SOLA VERSO GLI INDIRIZZI SCRITTI DA ALTRI (docs/PORTE-DEL-SERVER.md).
//
// I feed, le citazioni da un link, i webhook dei moduli: l'indirizzo lo scrive
// uno streamer, e chi si collega e' il nostro server, che sta in una rete dove
// ci sono altri servizi. Prima ognuno aveva la sua guardia, e due su tre
// controllavano il nome e POI aprivano: fra le due cose il nome puo' cambiare
// indirizzo. Qui il controllo sta dentro la connessione: l'indirizzo guardato e'
// quello a cui ci si collega, a ogni rimando. Un solo posto da tenere giusto.
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import zlib from 'node:zlib';
import { ipPubblico, NOMI_INTERNI } from './diretta-destinazioni.js';

const APRI = { gzip: zlib.createGunzip, 'x-gzip': zlib.createGunzip, deflate: zlib.createInflate, br: zlib.createBrotliDecompress };
const nudo = (h) => String(h || '').replace(/^\[|\]$/g, '').replace(/\.$/, '').toLowerCase();

// L'indirizzo, letto e giudicato per come e' scritto. Il nome si risolve dopo.
export function indirizzoLetto(url, { pubblico = ipPubblico } = {}) {
  let u;
  try { u = new URL(String(url || '').trim()); } catch { throw new Error('indirizzo non valido'); }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('servono http o https');
  const h = nudo(u.hostname);
  if (!h) throw new Error('manca il nome del sito');
  if (net.isIP(h) ? !pubblico(h) : NOMI_INTERNI.test(h) || !h.includes('.')) throw new Error('indirizzo interno non ammesso');
  return u;
}

// `lookup` per la connessione. Basta un indirizzo interno fra le risposte per
// dire no: un sito vero non ne ha.
const cerca = (pubblico, risolvi) => (nome, opzioni, fine) => risolvi(nome, { ...opzioni, all: true }, (e, trovati) => {
  if (e) return fine(e);
  if (!trovati?.length || !trovati.every((x) => pubblico(x.address))) return fine(new Error('indirizzo interno non ammesso'));
  return opzioni?.all ? fine(null, trovati) : fine(null, trovati[0].address, trovati[0].family);
});

function una(u, { metodo, corpo, intestazioni, max, tronca, segnale, lookup }) {
  return new Promise((ok, no) => {
    const req = (u.protocol === 'https:' ? https : http).request({
      method: metodo, hostname: nudo(u.hostname), port: u.port || undefined, path: u.pathname + u.search,
      headers: { ...intestazioni, Host: u.host, ...(corpo ? { 'Content-Length': corpo.length } : {}) },
      agent: false, lookup, signal: segnale, maxHeaderSize: 32768,
    }, (res) => {
      const stato = res.statusCode;
      if (stato >= 300 && stato < 400) { res.destroy(); return ok({ stato, dove: res.headers.location || '' }); }
      const come = String(res.headers['content-encoding'] || '').trim().toLowerCase();
      const flusso = APRI[come] ? res.pipe(APRI[come]()) : res;
      const pezzi = [];
      let peso = 0, finito = false;
      // si conta quello che esce, non quello che arriva: un archivio piccolo puo' gonfiarsi
      const chiudi = (e) => {
        if (finito) return;
        finito = true;
        res.destroy();
        if (e && !tronca) return no(e);
        ok({ stato, testo: Buffer.concat(pezzi).subarray(0, max).toString('utf8') });
      };
      flusso.on('data', (p) => { if (finito) return; pezzi.push(p); peso += p.length; if (peso > max) chiudi(tronca ? null : new Error('troppo grande')); });
      flusso.on('end', () => chiudi());
      flusso.on('error', (e) => (finito ? null : no(e)));
      res.on('error', (e) => { if (!finito) { finito = true; no(e); } });
      res.on('aborted', () => { if (!finito) { finito = true; no(new Error('risposta a meta\'')); } });
    });
    req.on('error', no);
    req.end(corpo || undefined);
  });
}

// Apre un indirizzo scritto da altri. { stato, testo, url } o un errore da
// mostrare. `rimandi`: quanti seguirne (0 = nessuno); ognuno e' giudicato da capo.
export async function apri(url, { metodo = 'GET', corpo = null, intestazioni = {}, max = 2_000_000, tronca = true, tempo = 10_000, rimandi = 3,
  pubblico = ipPubblico, risolvi = dns.lookup } = {}) {
  let u = indirizzoLetto(url, { pubblico });
  const segnale = AbortSignal.timeout(tempo), lookup = cerca(pubblico, risolvi);
  try {
    for (let n = 0; ; n++) {
      const r = await una(u, { metodo, corpo: corpo == null ? null : Buffer.from(corpo), intestazioni, max, tronca, segnale, lookup });
      if (r.dove === undefined) return { ...r, url: u.href };
      if (n >= rimandi || !r.dove) throw new Error('reindirizzamento non ammesso');
      u = indirizzoLetto(new URL(r.dove, u).href, { pubblico });
    }
  } catch (e) {
    if (segnale.aborted) throw new Error('il sito non risponde (troppo lento)');
    throw e?.code === 'ENOTFOUND' || e?.code === 'EAI_AGAIN' ? new Error('nome non risolto') : e;
  }
}
