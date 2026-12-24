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
import { join } from 'node:path';
import { creaAmmessi, creaRipetitore, creaTaglio } from './ripetitore.js';

const CODA = 1 << 19;        // un video in ritardo di mezzo mega non serve piu' a nessuno
const PRESENTATI = 20_000;   // chi in venti secondi non e' entrato, esce

export function apriPonte({ segreto, ammessi, regno, porta = 3478, indirizzo = '0.0.0.0', presentati = PRESENTATI }) {
  const R = creaRipetitore({ segreto, ammessi, regno });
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
    s.on('error', zitto);
    if (!ammessi.passa(s.remoteAddress)) { s.resetAndDestroy(); return; }
    const c = {
      chiave: `t${++conta}`, ip: s.remoteAddress || '0.0.0.0', porta: s.remotePort || 0,
      manda: (x) => { if (s.writable && s.writableLength < CODA) s.write(x[0] & 0xc0 && x.length % 4 ? Buffer.concat([x, Buffer.alloc(-x.length & 3)]) : x); },
    };
    const taglia = creaTaglio((x) => ricevi(c, x));
    const attesa = setTimeout(() => { if (!R.dentro(c)) s.destroy(); }, presentati);
    s.setTimeout(700_000, () => s.destroy());
    s.on('data', (x) => { if (!taglia(x)) s.destroy(); });
    s.ammesso = () => ammessi.passa(c.ip);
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
  const ripassa = () => { R.pulisci(); for (const s of presi) if (!s.ammesso()) s.destroy(); };
  return { pronto, stato: R.stato, ripassa, chiudi() { clearInterval(giro); tcp.close(); for (const s of presi) s.destroy(); udp.close(); } };
}

// La porta sta aperta solo finche' c'e' qualcuno dentro. La lista la scrive il
// sito a ogni ingresso e a ogni uscita; qui si rilegge quattro volte al secondo.
export function sorveglia({ cartella, porta, indirizzo, ogni = 250, dico = () => {}, suGuasto = () => {} }) {
  const leggi = (nome) => { try { return readFileSync(join(cartella, nome), 'utf8'); } catch { return ''; } };
  let parola = '', ammessi = null, ponte = null, prima = '', fino = Promise.resolve();
  async function giro() {
    const p = leggi('ponte');
    if (p !== parola) {
      let x = null;
      try { x = JSON.parse(p); } catch { /* non c'e' ancora, o e' a meta' */ }
      ponte?.chiudi(); ponte = null; parola = p; prima = '';
      ammessi = x?.segreto ? Object.assign(creaAmmessi({ segreto: x.segreto }), { x }) : null;
    }
    if (!ammessi) return;
    const l = leggi('ammessi');
    if (l !== prima) { prima = l; try { ammessi.metti(JSON.parse(l)); } catch { ammessi.metti(null); } }
    const serve = ammessi.qualcuno();
    if (serve && !ponte) {
      const nuovo = apriPonte({ ...ammessi.x, ammessi, porta, indirizzo });
      try { const [udp, tcp] = await nuovo.pronto; ponte = nuovo; dico(`aperto: UDP ${udp}, TCP ${tcp}`); } catch (e) { nuovo.chiudi(); suGuasto(e); }
    } else if (!serve && ponte) { ponte.chiudi(); ponte = null; dico('chiuso: non c\'e\' nessuno'); }
    ponte?.ripassa();
  }
  const orologio = setInterval(() => { fino = fino.then(giro, giro); }, ogni);
  return { aperto: () => !!ponte, stato: () => ponte?.stato() || null, async chiudi() { clearInterval(orologio); await fino.catch(() => {}); ponte?.chiudi(); } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  sorveglia({
    cartella: process.env.PONTE_CARTELLA || '/parola', porta: Number(process.env.PONTE_PORTA) || 3478, dico: (x) => console.log('il ponte e\' ' + x),
    // la porta presa da un altro non si libera da sola in mezzo secondo: si esce, e Docker ci riprova piu' piano
    suGuasto: (e) => { console.error('la porta non si apre:', e.message); process.exit(1); },
  });
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));
}
