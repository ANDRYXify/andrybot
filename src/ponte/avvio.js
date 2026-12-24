// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL PONTE FRA DISPOSITIVI, che gira nel suo container (docker-compose.yml, `ponte`).
//
// Sta su internet, quindi non sa niente: non vede ne' il .env ne' i dati, solo
// la parola che il bot gli lascia in una cartella tutta sua. Se la parola non
// c'e' ancora (primo avvio) aspetta.
import dgram from 'node:dgram';
import net from 'node:net';
import { readFileSync } from 'node:fs';
import { creaRipetitore, creaTaglio } from './ripetitore.js';

const CODA = 1 << 19;        // un video in ritardo di mezzo mega non serve piu' a nessuno
const PRESENTATI = 20_000;   // chi in venti secondi non e' entrato, esce

export function apriPonte({ segreto, regno, porta = 3478, indirizzo = '0.0.0.0', presentati = PRESENTATI }) {
  const R = creaRipetitore({ segreto, regno });
  // IPv4 e basta: dentro Docker arriva tutto da li', anche chi da fuori usa l'IPv6
  const udp = dgram.createSocket({ type: 'udp4', recvBufferSize: 4 << 20, sendBufferSize: 4 << 20 });
  const zitto = () => {};
  // I byte arrivano da chiunque: un messaggio che fa inciampare non spegne il ponte agli altri.
  let inciampi = 0;
  const ricevi = (c, b) => { try { R.ricevi(c, b); } catch (e) { if (!inciampi++) console.error('messaggio non capito:', e.message); } };
  udp.on('message', (b, da) => ricevi({ chiave: `u${da.address}|${da.port}`, ip: da.address, porta: da.port, manda: (x) => udp.send(x, da.port, da.address, zitto) }, b));
  let conta = 0;
  const presi = new Set();
  const tcp = net.createServer({ noDelay: true }, (s) => {
    const c = {
      chiave: `t${++conta}`, ip: s.remoteAddress || '0.0.0.0', porta: s.remotePort || 0,
      manda: (x) => { if (s.writable && s.writableLength < CODA) s.write(x[0] & 0xc0 && x.length % 4 ? Buffer.concat([x, Buffer.alloc(-x.length & 3)]) : x); },
    };
    const taglia = creaTaglio((x) => ricevi(c, x));
    const attesa = setTimeout(() => { if (!R.dentro(c)) s.destroy(); }, presentati);
    s.setTimeout(700_000, () => s.destroy());
    s.on('data', (x) => { if (!taglia(x)) s.destroy(); });
    s.on('error', zitto);
    presi.add(s);
    s.on('close', () => { clearTimeout(attesa); presi.delete(s); R.via(c); });
  });
  tcp.maxConnections = 1000;
  const giro = setInterval(R.pulisci, 30_000);
  giro.unref();
  const pronto = Promise.all([
    new Promise((ok, no) => { udp.once('error', no); udp.bind(porta, indirizzo, () => { udp.off('error', no); udp.on('error', zitto); ok(udp.address().port); }); }),
    new Promise((ok, no) => { tcp.once('error', no); tcp.listen(porta, indirizzo, () => { tcp.off('error', no); tcp.on('error', zitto); ok(tcp.address().port); }); }),
  ]);
  return { pronto, stato: R.stato, chiudi() { clearInterval(giro); tcp.close(); for (const s of presi) s.destroy(); udp.close(); } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.env.PONTE_PAROLA || '/parola/ponte';
  const leggi = () => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; } };
  let x;
  while (!(x = leggi())?.segreto) await new Promise((ok) => setTimeout(ok, 5000));
  const ponte = apriPonte({ segreto: x.segreto, regno: x.regno, porta: Number(process.env.PONTE_PORTA) || 3478 });
  const [udp, tcp] = await ponte.pronto;
  console.log(`il ponte ascolta: UDP ${udp}, TCP ${tcp}`);
  // la parola e' cambiata (dati rimessi da una copia): si riparte con quella
  setInterval(() => { const y = leggi(); if (y?.segreto && y.segreto !== x.segreto) process.exit(0); }, 60_000).unref();
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));
}
