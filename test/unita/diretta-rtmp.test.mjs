// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'USCITA RTMP SENZA FFMPEG (src/features/diretta-rtmp.js): la stessa diretta
// del tramite, ma spedita da noi. Il ricevitore e' un ffmpeg vero, che rifiuta
// un flusso storto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from 'node:net';
import { creaTramite } from '../../src/features/diretta.js';
import { creaUscitaRtmp, creaLettore, messaggio, amf, leggiAmf, smontaIndirizzo } from '../../src/features/diretta-rtmp.js';
import { scriviPacchi } from '../../src/features/diretta-mkv.js';
import { creaRisorse } from '../../src/risorse.js';
import { FFMPEG, materiale, pacchetti, sonda } from '../aiuto-diretta.mjs';
import { piattaforma } from '../aiuto-rtmp.mjs';

const risorse = () => creaRisorse({ misura: () => ({ ritardoMs: 0, cpuPsi: 0, memPsi: 0, memLibera: 0.9, caricoPerCore: 0 }), cacheMs: 0 });
const tramite = (piu = {}) => creaTramite({ risorse: risorse(), ogniMs: 50, creaUscita: (o) => creaUscitaRtmp({ ...o, riprovaMs: 300, ...piu }), sondaVod: async () => false, sondaCapacita: async () => null });
const portaLibera = () => new Promise((ok) => { const s = createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
const dormi = (ms) => new Promise((ok) => setTimeout(ok, ms));
const figli = new Set();
process.on('exit', () => { for (const f of figli) f.kill('SIGKILL'); });
function ricevi(porta, file) {
  const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-listen', '1', '-f', 'flv', '-i', `rtmp://127.0.0.1:${porta}/live/prova`, '-c', 'copy', '-flush_packets', '1', '-f', 'mpegts', '-y', file]);
  figli.add(p); p.on('exit', () => figli.delete(p));
  return p;
}
const dest = (porte) => porte.map((p, i) => ({ id: `d${i}`, nome: `D${i}`, url: `rtmp://127.0.0.1:${p}/live/prova` }));
async function manda(t, turno, m, ogni = () => {}) {
  const tutti = [...m.video, ...m.audio].sort((a, b) => a.us - b.us), inizio = Date.now();
  let n = 0;
  for (let i = 0; i < tutti.length;) {
    const fino = tutti[i].us + 100_000, lotto = [];
    while (i < tutti.length && tutti[i].us < fino) lotto.push(tutti[i++]);
    await dormi(Math.max(0, inizio + lotto[0].us / 1000 - Date.now()));
    await ogni(Date.now() - inizio);
    t.pacchi('mario', n++, scriviPacchi(lotto), turno);
  }
}

test('i messaggi si leggono come si scrivono, a pezzi e coi tempi lunghi', () => {
  const visti = [];
  const leggi = creaLettore((tipo, corpo) => visti.push([tipo, corpo]));
  const corpo = Buffer.alloc(10_000, 7), info = { code: 'NetStream.Publish.Start', n: 3, si: true, no: null };
  const flusso = Buffer.concat([messaggio(2, 1, 0, 0, Buffer.from([0, 0, 0x10, 0])), messaggio(6, 9, 1, 0xffffff + 5, corpo), messaggio(3, 20, 0, 0, amf('onStatus', 0, null, info))]);
  for (let i = 0; i < flusso.length; i += 77) leggi(flusso.subarray(i, i + 77));
  assert.equal(visti.length, 2);
  assert.ok(visti[0][1].equals(corpo));
  assert.deepEqual(leggiAmf(visti[1][1]), ['onStatus', 0, null, info]);
});

test('l\'indirizzo: applicazione e chiave, porta di serie secondo la connessione', () => {
  assert.deepEqual(smontaIndirizzo('rtmps://x.live-video.net/app/sk_a?b=1/2'), { sicura: true, host: 'x.live-video.net', porta: 443, app: 'app', chiave: 'sk_a?b=1/2', tcUrl: 'rtmps://x.live-video.net/app' });
  assert.equal(smontaIndirizzo('rtmp://a.b/app/k').porta, 1935);
  assert.equal(smontaIndirizzo('http://a.b/app/k'), null);
});

test('da capo a fondo: arriva tutto, coi tempi giusti, a un ricevitore vero', { skip: !FFMPEG && 'serve ffmpeg (SB_FFMPEG)', timeout: 40_000 }, async () => {
  const m = materiale({ secondi: 5, gop: 60 }), porta = await portaLibera(), file = join(mkdtempSync(join(tmpdir(), 'rtmp-')), 'a.ts');
  const r = ricevi(porta, file);
  await dormi(800);
  const t = tramite(), e = t.avvia('mario', { destinazioni: dest([porta]), ...m.config, kbps: 3000, margineMs: 1000 });
  assert.equal(e.ok, true, JSON.stringify(e));
  await manda(t, e.turno, m);
  t.ferma('mario');
  await new Promise((ok) => r.on('exit', ok));
  assert.deepEqual(sonda(file).streams.map((x) => x.codec_name).sort(), ['aac', 'h264']);
  const v = pacchetti(file, 'v'), a = pacchetti(file, 'a'), salti = (xs) => xs.slice(1).map((p, i) => p.t - xs[i].t);
  assert.ok(v.length >= m.video.length - 1, `fotogrammi: ${v.length} su ${m.video.length}`);
  assert.ok(Math.max(...salti(v)) < 0.1 && Math.max(...salti(a)) < 0.1, 'nessun buco');
  assert.ok(Math.abs(v[0].t - a[0].t) < 0.1, 'video e voce insieme');
});

test('una che si pianta non ferma l\'altra, e una che cade si ricollega da sola', { skip: !FFMPEG && 'serve ffmpeg (SB_FFMPEG)', timeout: 40_000 }, async () => {
  const m = materiale({ secondi: 8, gop: 30 }), porte = [await portaLibera(), await portaLibera()], dir = mkdtempSync(join(tmpdir(), 'rtmp-'));
  const file = ['sana', 'prima', 'dopo'].map((n) => join(dir, n + '.ts'));
  ricevi(porte[0], file[0]);
  const primo = ricevi(porte[1], file[1]);
  await dormi(800);
  const t = tramite(), e = t.avvia('mario', { destinazioni: dest(porte), ...m.config, kbps: 3000, margineMs: 1000 });
  let cade = false, riapre = false, visto = false;
  await manda(t, e.turno, m, async (ms) => {
    if (ms > 3000 && !cade) { cade = true; primo.kill('SIGKILL'); }
    if (ms > 4200 && !riapre) { visto = t.stato('mario').stati[1].riprova; riapre = true; ricevi(porte[1], file[2]); }
  });
  await dormi(600);
  const st = t.stato('mario').stati;
  t.ferma('mario');
  await dormi(1200);
  assert.equal(visto, true, 'mentre riprova lo dice');
  assert.deepEqual(st.map((x) => x.ok), [true, true], 'alla fine ricevono tutte e due');
  assert.ok(pacchetti(file[0], 'v').length >= m.video.length - 2, 'la sana non ha perso niente');
  const dopo = pacchetti(file[2], 'v');
  assert.ok(dopo.length > 30 && dopo[0].chiave, `quella caduta riprende da una chiave: ${dopo.length} fotogrammi`);
});

test('chi non risponde mai si dice caduto, e se cadono tutte la diretta si chiude', { timeout: 20_000 }, async () => {
  const t = tramite({ riprovaMs: 50 }), conf = { video: { codec: 'avc1', config: Buffer.from([1, 77, 0, 31]), larghezza: 320, altezza: 180, fps: 30 }, audio: { codec: 'aac', config: Buffer.from([17, 144]), frequenza: 48000, canali: 2 } };
  t.avvia('mario', { destinazioni: dest([await portaLibera()]), ...conf, kbps: 1000 });
  for (let i = 0; i < 60 && t.attiva('mario'); i++) await dormi(50);
  assert.equal(t.stato('mario').ultimaFine?.motivo, 'uscita');
});

test('la traccia del VOD viaggia accanto alla diretta, e solo verso Twitch', { timeout: 20_000 }, async () => {
  const [tw, yt, solo] = await Promise.all([piattaforma(), piattaforma(), piattaforma()]);
  const config = Buffer.from([0x11, 0x90]), video = { codec: 'avc1', config: Buffer.from([1, 77, 0, 31]), larghezza: 320, altezza: 180, fps: 30 }, audio = { codec: 'aac', config, frequenza: 48000, canali: 2 };
  const d = (id, x) => ({ id, nome: id, url: `rtmp://127.0.0.1:${x.porta}/live/prova` });
  const con = creaUscitaRtmp({ destinazioni: [d('twitch', tw), d('youtube', yt)], video, audio, vod: true }), senza = creaUscitaRtmp({ destinazioni: [d('twitch', solo)], video, audio });
  try {
    for (let i = 0; i < 100 && ![...con.stati(), ...senza.stati()].every((x) => x.pronta); i++) await dormi(20);
    for (const u of [con, senza]) {
      u.pacco('video', 0, true, Buffer.alloc(50));
      for (let n = 0; n < 20; n++) for (const t of ['audio', 'vod']) u.pacco(t, n * 21, true, Buffer.alloc(30, n));
    }
    await dormi(200);
    assert.deepEqual([tw.p.audio, tw.p.vod, yt.p.audio, yt.p.vod, solo.p.audio, solo.p.vod], [20, 20, 20, 0, 20, 0]);
    assert.deepEqual([tw.p.traccia.codec, tw.p.traccia.numero], ['mp4a', 1]);
    assert.ok(tw.p.traccia.config.equals(config), 'con la sua intestazione AAC');
    assert.deepEqual([yt.p.traccia, solo.p.traccia], [null, null]);
  } finally { con.chiudi(); senza.chiudi(); for (const x of [tw, yt, solo]) x.chiudi(); }
});
