// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Una piattaforma finta che parla RTMP quanto basta: accetta chi trasmette e
// tiene il conto di quello che arriva. La usano le prove dell'uscita
// (test/unita/diretta-rtmp.test.mjs) e quella dell'app vera (app/prova.mjs).
import net from 'node:net';
import { Duplex } from 'node:stream';
import { amf, creaLettore, leggiAmf, messaggio } from '../src/features/diretta-rtmp.js';

export async function piattaforma({ lentaAPartire = 0 } = {}) {
  // `saluto`: quanti fotogrammi erano arrivati quando chi trasmette ha detto «ho
  // finito»; `chiuse`: le connessioni finite, ognuna col suo saluto o senza.
  const p = { video: 0, audio: 0, vod: 0, prese: 0, chiave: '', intestazioni: 0, traccia: null, saluto: null, chiuse: [], chiudeDopo: 0 };
  const aperte = new Set();
  // `chiudeDopo`: quanto ci mette a chiudere dalla sua parte, letto tutto.
  const srv = net.createServer({ allowHalfOpen: true }, (s) => {
    let salutato = '';
    s.on('end', () => setTimeout(() => s.end(), p.chiudeDopo));
    aperte.add(s);
    s.on('close', () => { aperte.delete(s); p.chiuse.push(salutato); });
    let mano = 0, b = Buffer.alloc(0);
    const di = (...x) => s.write(messaggio(3, 20, 0, 0, amf(...x)));
    const leggi = creaLettore((tipo, corpo) => {
      if (tipo === 20) {
        const [nome, n, , a] = leggiAmf(corpo);
        if (nome === 'connect') di('_result', n, { fmsVer: 'finta' }, { code: 'NetConnection.Connect.Success' });
        if (nome === 'createStream') di('_result', n, null, 1);
        if (nome === 'FCUnpublish') salutato = 'chiave:' + a;
        if (nome === 'deleteStream') { salutato += ' flusso:' + a; p.saluto = p.video; }
        if (nome === 'publish') { p.prese++; p.chiave = a; setTimeout(() => di('onStatus', 0, null, { level: 'status', code: 'NetStream.Publish.Start' }), lentaAPartire); }
      }
      if (tipo === 9) { if (corpo[1] === 0) p.intestazioni++; else p.video++; }
      if (tipo !== 8) return;
      // «enhanced», a piu' tracce: una sola, il codec, il suo numero
      if (corpo[0] === 0x95) { if (corpo[1] === 0) p.traccia = { codec: corpo.toString('latin1', 2, 6), numero: corpo[6], config: corpo.subarray(7) }; else p.vod++; } else if (corpo[1] === 0) p.intestazioni++; else p.audio++;
    });
    s.on('error', () => {});
    s.on('data', (d) => {
      if (mano === 2) return leggi(d);
      b = Buffer.concat([b, d]);
      if (mano === 0 && b.length >= 1537) { s.write(Buffer.concat([Buffer.from([3]), Buffer.alloc(1536), b.subarray(1, 1537)])); b = b.subarray(1537); mano = 1; }
      if (mano === 1 && b.length >= 1536) { mano = 2; const r = b.subarray(1536); b = Buffer.alloc(0); if (r.length) leggi(r); }
    });
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  return { p, porta: srv.address().port, chiudi: () => { srv.close(); for (const s of aperte) s.destroy(); } };
}

// Una linea di casa: porta `alSecondo` byte, e quello che non passa resta in
// coda da questa parte. `ferma()` la blocca: niente esce piu', come con la rete
// caduta.
export function lineaLenta(alSecondo) {
  let ferma = false;
  return {
    ferma() { ferma = true; },
    apri(a) {
      const s = net.connect({ host: a.host, port: a.porta });
      let scritti = 0;
      const d = new Duplex({
        read() {},
        write(dati, _c, ok) {
          scritti += dati.length;
          const giro = (da) => {
            if (d.destroyed) return ok();
            if (ferma) return void setTimeout(giro, 20, da);
            const pezzo = dati.subarray(da, da + alSecondo / 50);
            if (!pezzo.length) return ok();
            s.write(pezzo);
            setTimeout(giro, 20, da + pezzo.length);
          };
          giro(0);
        },
        final(ok) { s.end(ok); },
        destroy(e, ok) { s.destroy(); ok(e); },
      });
      Object.defineProperty(d, 'bytesWritten', { get: () => scritti });
      s.on('connect', () => d.emit('connect'));
      s.on('data', (x) => d.push(x));
      s.on('error', (e) => d.destroy(e));
      s.on('close', () => { d.push(null); d.destroy(); });
      return d;
    },
  };
}
