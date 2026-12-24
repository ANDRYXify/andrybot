// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { scriviPacchi, decidi, livelloH264 } from './diretta-pacchi.js';

const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms));
const copia = (x) => { const b = x instanceof ArrayBuffer ? x : (x.buffer ? x.buffer.slice(x.byteOffset, x.byteOffset + x.byteLength) : x); return new Uint8Array(b.slice(0)); };
const base64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); };

const apple = () => /Mac|iPhone|iPad/.test(globalThis.navigator?.platform || '') || /Mac OS X/.test(globalThis.navigator?.userAgent || '');
export const MARGINE_PROVA = 1.3;

export async function candidati({ larghezza, altezza, fps, kbps, chi = 'auto', modo = 'auto', mela = apple() }) {
  const livello = livelloH264(larghezza, altezza, fps), out = [];
  const lente = (modo === 'auto' ? mela : modo === 'qualita') ? ['quality', 'realtime'] : ['realtime', 'quality'];
  for (const hw of chi === 'processore' ? ['prefer-software', 'no-preference'] : ['prefer-hardware', 'prefer-software', 'no-preference']) {
    for (const latencyMode of lente) for (const bitrateMode of ['constant', 'variable']) {
      for (const [profilo, vincoli] of [['64', '00'], ['4d', '00'], ['42', 'e0']]) {
        const cfg = { codec: `avc1.${profilo}${vincoli}${livello}`, width: larghezza, height: altezza, bitrate: kbps * 1000, framerate: fps, hardwareAcceleration: hw, latencyMode, bitrateMode, avc: { format: 'avc' } };
        let r; try { r = await VideoEncoder.isConfigSupported(cfg); } catch { }
        if (r?.supported) { out.push({ cfg, hardware: hw === 'prefer-hardware' }); break; }
      }
    }
  }
  return out;
}

const PROVA = 45, CALDI = 10;
export async function provaVideo(cfg, { tempoMaxMs = 4000 } = {}) {
  if (typeof OffscreenCanvas === 'undefined') return null;
  const { width: W, height: H, framerate: fps } = cfg, tela = new OffscreenCanvas(W, H), g = tela.getContext('2d', { alpha: false });
  const usciti = [];
  let guasto = null, conta = 0, da = 0, scaduta = false, sveglia = null;
  const enc = new VideoEncoder({ output: (c, m) => { usciti.push(c.timestamp); if (m?.decoderConfig?.description) conta++; }, error: (e) => { guasto = e; sveglia?.(); } });
  enc.ondequeue = () => sveglia?.();
  const limite = new Promise((ok) => setTimeout(() => { scaduta = true; sveglia?.(); ok(); }, tempoMaxMs));
  try {
    enc.configure(cfg);
    for (let i = 0; i < PROVA && !guasto && !scaduta; i++) {
      if (i === CALDI) da = performance.now();
      g.fillStyle = `hsl(${i * 8} 60% 40%)`; g.fillRect(0, 0, W, H);
      for (let k = 0; k < 24; k++) { g.fillStyle = `hsl(${k * 15} 80% 60%)`; g.fillRect((k * 97 + i * (k + 3)) % W, (k * 53 + i * 5) % H, W / 9, H / 7); }
      const f = new VideoFrame(tela, { timestamp: Math.round(i * 1e6 / fps) });
      enc.encode(f, { keyFrame: i === 0 }); f.close();
      while (enc.encodeQueueSize > 2 && !guasto && !scaduta) await new Promise((ok) => { sveglia = ok; });
    }
    if (!guasto && !scaduta) await Promise.race([enc.flush(), limite]);
  } catch (e) { guasto ||= e; }
  const ms = performance.now() - da;
  try { enc.close(); } catch { }
  if (guasto || scaduta || !conta || usciti.length !== PROVA || usciti.some((t, i) => i && t <= usciti[i - 1])) return null;
  return { velocita: Math.round((PROVA - CALDI) / (ms / 1000)) };
}

const giaProvati = new Map();
export async function scegliVideo(richiesta, prova = provaVideo) {
  const lista = await candidati(richiesta), serve = richiesta.fps * MARGINE_PROVA * (richiesta.insieme || 1);
  let meglio = null;
  for (const c of lista) {
    const p = await prova(c.cfg); if (!p) continue;
    const v = { ...c, velocita: p.velocita, tiene: p.velocita >= serve };
    if (v.tiene) return v;
    if (!meglio || v.velocita > meglio.velocita) meglio = v;
  }
  return meglio || (lista[0] ? { ...(lista.find((c) => c.cfg.latencyMode === 'realtime' && c.cfg.bitrateMode === 'variable') || lista[0]), velocita: 0, tiene: true } : null);
}

export async function supporto(richiesta) {
  if (typeof VideoEncoder === 'undefined' || typeof AudioEncoder === 'undefined' || typeof VideoFrame === 'undefined' || typeof AudioData === 'undefined') return { ok: false, motivo: 'webcodecs' };
  const chiave = JSON.stringify(richiesta);
  if (!giaProvati.has(chiave)) giaProvati.set(chiave, scegliVideo(richiesta));
  const video = await giaProvati.get(chiave);
  if (!video) { giaProvati.delete(chiave); return { ok: false, motivo: 'h264' }; }
  let audio = null;
  for (const cfg of [
    { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 160000, aac: { format: 'aac' } },
    { codec: 'opus', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 },
  ]) {
    try { const r = await AudioEncoder.isConfigSupported(cfg); if (r.supported) { audio = { cfg, nome: cfg.codec === 'opus' ? 'opus' : 'aac' }; break; } } catch { }
  }
  if (!audio) return { ok: false, motivo: 'audio' };
  return { ok: true, video, audio };
}

export const RISERVA_TIMER = 5;
export const TEMPO_INVIO_MS = 5000;

export function tagliaLotto(lotto) {
  let m = Math.floor(lotto.length / 2);
  while (m < lotto.length && lotto[m].tipo === 'vod') m++;
  if (m >= lotto.length) m = Math.floor(lotto.length / 2);
  return [lotto.slice(0, m), lotto.slice(m)];
}

export function creaSpedizione({ url = '/api/diretta/pacchi', formato = 'o', ogniMs = 200, tempoMaxMs = TEMPO_INVIO_MS, quandoFinisce, quandoRitenta, quandoChiave, fetch: manda = (...a) => fetch(...a) } = {}) {
  const coda = [];
  let n = 0, inVoloDa = 0, fermata = false, turno = '', sveglia = null, ultimoBattito = 0, invio = null;
  const aspetta = () => new Promise((ok) => {
    sveglia = ok;
    setTimeout(ok, ogniMs * RISERVA_TIMER);
  });
  const leggi = async (r) => { try { return await r.json(); } catch { return null; } };
  async function invia(parte) {
    const corpo = scriviPacchi(parte);
    for (let tentativo = 0; !fermata; tentativo++) {
      const ac = typeof AbortController === 'function' ? new AbortController() : null;
      invio = { da: performance.now(), ac };
      const scade = setTimeout(() => ac?.abort(), tempoMaxMs);
      try {
        const r = await manda(`${url}?f=${formato === 'v' ? 'v' : 'o'}&t=${encodeURIComponent(turno)}&n=${n}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: corpo, credentials: 'same-origin', signal: ac?.signal });
        if (r.ok) {
          const dati = await leggi(r);
          n++;
          if (dati && dati.chiave) quandoChiave?.();
          return 'ok';
        }
        if (r.status === 413) return 'grande';
        if (r.status === 401) {
          const dati = await leggi(r);
          fermata = true;
          quandoFinisce?.({ ...(dati || {}), motivo: 'accesso' });
          return 'fine';
        }
        if (r.status === 409 || r.status === 403 || r.status === 400) {
          const dati = await leggi(r);
          fermata = true;
          quandoFinisce?.(dati);
          return 'fine';
        }
      } catch { } finally { clearTimeout(scade); invio = null; }
      if (fermata) break;
      quandoRitenta?.(tentativo + 1);
      await attendi(Math.min(4000, 250 * 2 ** tentativo));
    }
    return 'fine';
  }
  const giro = (async () => {
    while (!fermata) {
      await aspetta();
      sveglia = null;
      if (!coda.length) continue;
      const parti = [coda.splice(0, coda.length)];
      while (parti.length && !fermata) {
        const parte = parti.shift();
        inVoloDa = parte[0].t;
        if (await invia(parte) === 'grande' && parte.length > 1) parti.unshift(...tagliaLotto(parte));
      }
      inVoloDa = 0;
    }
  })();
  return {
    usaTurno(t) { turno = String(t || ''); },
    batti(adesso = performance.now()) {
      if (invio && adesso - invio.da > tempoMaxMs) invio.ac?.abort();
      if (adesso - ultimoBattito < ogniMs || !sveglia) return;
      ultimoBattito = adesso;
      const s = sveglia; sveglia = null; s();
    },
    aggiungi(p) { if (!fermata) coda.push({ ...p, t: performance.now() }); },
    ritardoMs() { const piuVecchio = inVoloDa || (coda[0] && coda[0].t) || 0; return piuVecchio ? performance.now() - piuVecchio : 0; },
    togliVideo() { for (let i = coda.length - 1; i >= 0; i--) if (coda[i].tipo === 'video') coda.splice(i, 1); },
    ferma() { fermata = true; invio?.ac?.abort(); if (sveglia) { const s = sveglia; sveglia = null; s(); } return giro; },
  };
}

export function creaPuntualita(fps) {
  let solito = null, minimo = Infinity, tardi = 0;
  return {
    batte(us, passo) {
      minimo = Math.min(minimo, us);
      if (passo && solito !== null && us - solito > 1.2e6 * passo / fps) tardi++;
    },
    secondo() { solito = minimo; minimo = Infinity; return solito; },
    get tardi() { return tardi; },
  };
}

export const ATTESA_GEMELLI = 64;

export function creaCoppie(consegna) {
  const inAttesa = { audio: new Map(), vod: new Map() };
  return function accoppia(p) {
    const altro = p.tipo === 'audio' ? 'vod' : 'audio', gemello = inAttesa[altro].get(p.us);
    if (gemello) {
      inAttesa[altro].delete(p.us);
      if (p.tipo === 'audio') { consegna(p); consegna(gemello); } else { consegna(gemello); consegna(p); }
      return;
    }
    inAttesa[p.tipo].set(p.us, p);
    if (inAttesa[p.tipo].size > ATTESA_GEMELLI) {
      for (const x of inAttesa.audio.values()) consegna(x);
      inAttesa.audio.clear(); inAttesa.vod.clear();
    }
  };
}

export async function creaCodifica({ supporto: sup, canvas, contestoAudio, nodoAudio, nodoVod = null, fps, kbps, riserva, spedizione, quandoCambia, quandoErrore, disegna }) {
  let configVideo = null, configAudio = null, verso = 'riserva', soloAudio = false, chiaveForzata = true, fermato = false, scarto = 0, rifatti = 0;
  const raccoltaRiserva = [];
  const consegna = (p) => { if (verso === 'riserva') raccoltaRiserva.push(p); else spedizione.aggiungi(scarto ? { ...p, us: Math.round(p.us + scarto) } : p); };
  const accoppia = creaCoppie(consegna);
  const uguali = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  function nuovoVideo(rifatto) {
    let primo = rifatto, buono = true;
    const v = new VideoEncoder({
      output: (chunk, meta) => {
        if (v !== ve || !buono) return;
        const nuova = meta && meta.decoderConfig && meta.decoderConfig.description ? copia(meta.decoderConfig.description) : null;
        if (nuova && !configVideo) configVideo = nuova;
        if (primo) { primo = false; if (nuova && !uguali(nuova, configVideo)) { buono = false; rotto = true; quandoErrore && quandoErrore(new Error('codificatore-diverso')); return; } }
        const d = new Uint8Array(chunk.byteLength); chunk.copyTo(d);
        consegna({ tipo: 'video', chiave: chunk.type === 'key', us: chunk.timestamp, dati: d });
      },
      error: (e) => {
        if (v !== ve || fermato) return;
        if (verso !== 'diretta' || ++rifatti > 3) { rotto = true; quandoErrore && quandoErrore(e); return; }
        try { ve = nuovoVideo(true); ve.configure({ ...sup.video.cfg, bitrate: kbpsOra * 1000 }); chiaveForzata = true; quandoCambia && quandoCambia({ kbps: kbpsOra, soloAudio, rifatto: rifatti }); }
        catch (x) { rotto = true; quandoErrore && quandoErrore(x); }
      },
    });
    return v;
  }
  let rotto = false, kbpsOra = kbps, ve = null;
  ve = nuovoVideo(false);
  ve.configure({ ...sup.video.cfg, bitrate: kbps * 1000 });
  const ae = new AudioEncoder({
    output: (chunk, meta) => {
      if (meta && meta.decoderConfig && meta.decoderConfig.description && !configAudio) configAudio = copia(meta.decoderConfig.description);
      const d = new Uint8Array(chunk.byteLength); chunk.copyTo(d);
      const p = { tipo: 'audio', chiave: true, us: chunk.timestamp, dati: d };
      if (aeVod && verso === 'diretta') accoppia(p); else consegna(p);
    },
    error: (e) => quandoErrore && quandoErrore(e),
  });
  ae.configure(sup.audio.cfg);
  const aeVod = nodoVod ? new AudioEncoder({
    output: (chunk) => {
      if (verso !== 'diretta') return;
      const d = new Uint8Array(chunk.byteLength); chunk.copyTo(d);
      accoppia({ tipo: 'vod', chiave: true, us: chunk.timestamp, dati: d });
    },
    error: (e) => quandoErrore && quandoErrore(e),
  }) : null;
  if (aeVod) aeVod.configure(sup.audio.cfg);

  const passoUs = 1e6 / fps;
  for (let i = 0; i < fps * 2; i++) {
    const f = new VideoFrame(riserva, { timestamp: Math.round(i * passoUs) });
    ve.encode(f, { keyFrame: i === 0 });
    f.close();
  }
  for (let i = 0; i < 47; i++) {
    const silenzio = new Float32Array(1024 * 2);
    const a = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: 1024, numberOfChannels: 2, timestamp: Math.round(i * 1024 * 1e6 / 48000), data: silenzio });
    ae.encode(a); a.close();
  }
  await ve.flush(); await ae.flush();
  if (!configVideo) throw new Error('il codificatore video non ha dato la sua configurazione');

  const inizioUs = 2_000_000 + 1;
  let cattura = null, muto = null, unisci = null, separa = [];
  const gop = Math.max(1, Math.round(fps * 2));
  let daChiave = 0, fotogrammi = 0, saltati = 0, passo = 1;
  const ritmo = creaPuntualita(fps);

  let ultimoCambio = performance.now(), calmaDa = performance.now();
  async function parti() {
    verso = 'diretta';
    await contestoAudio.audioWorklet.addModule('/js/diretta-cattura.js');
    if (contestoAudio.sampleRate !== 48000) throw new Error('audio-48k');
    const canali = aeVod ? 4 : 2;
    cattura = new AudioWorkletNode(contestoAudio, 'diretta-cattura', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: canali, channelCountMode: 'explicit', channelInterpretation: 'discrete', processorOptions: { canali, fps } });
    muto = contestoAudio.createGain();
    muto.gain.value = 0;
    if (aeVod) {
      unisci = contestoAudio.createChannelMerger(4);
      [nodoAudio, nodoVod].forEach((n, k) => {
        const sp = contestoAudio.createChannelSplitter(2);
        n.connect(sp); sp.connect(unisci, 0, k * 2); sp.connect(unisci, 1, k * 2 + 1);
        separa.push([n, sp]);
      });
      unisci.connect(cattura);
    } else nodoAudio.connect(cattura);
    cattura.connect(muto);
    muto.connect(contestoAudio.destination);
    const freq = contestoAudio.sampleRate, us = (campioni) => Math.round(inizioUs + campioni * 1e6 / freq);
    const blocco = (a, b, ts) => { const dati = new Float32Array(2048); dati.set(a, 0); dati.set(b, 1024); return new AudioData({ format: 'f32-planar', sampleRate: freq, numberOfFrames: 1024, numberOfChannels: 2, timestamp: ts, data: dati }); };
    const suona = (pcm) => {
      const ts = us(campioni), a = blocco(pcm[0], pcm[1], ts);
      try { ae.encode(a); } catch { }
      a.close();
      if (aeVod) { const v = blocco(pcm[2], pcm[3], ts); try { aeVod.encode(v); } catch { } v.close(); }
      campioni += 1024;
    };
    let campioni = 0, t0 = null, prossimoGiro = 0, saltatiPrima = 0, male = 0;
    cattura.port.onmessage = ({ data }) => {
      if (fermato) return;
      const adesso = performance.now();
      if (data.pcm) suona(data.pcm);
      spedizione.batti?.(adesso);
      if (data.battito === undefined) return;
      if (t0 === null) { t0 = adesso; prossimoGiro = adesso + 1000; }
      const immagine = !soloAudio && !rotto && data.battito % passo === 0;
      ritmo.batte((adesso - t0) * 1000 - data.a * 1e6 / freq, immagine && passo);
      if (immagine) {
        if (ve.encodeQueueSize > 2) saltati++;
        else {
          if (disegna) disegna();
          const chiave = chiaveForzata || daChiave <= 0;
          const f = new VideoFrame(canvas, { timestamp: us(data.battito * freq / fps) });
          try {
            ve.encode(f, { keyFrame: chiave });
            chiaveForzata = false;
            daChiave = (chiave ? gop / passo : daChiave) - 1;
            fotogrammi++;
          } catch { }
          f.close();
        }
      }
      if (adesso < prossimoGiro) return;
      prossimoGiro = adesso + 1000;
      const manca = ritmo.secondo() - scarto;
      scarto += manca > 250_000 ? manca : Math.max(-500, Math.min(500, manca));
      male = saltati - saltatiPrima > fps / passo * 0.15 ? male + 1 : 0; saltatiPrima = saltati;
      if (male === 5) { if (fps >= 50 && passo === 1) { passo = 2; male = 0; } quandoCambia && quandoCambia({ kbps: kbpsOra, soloAudio, lento: true, fps: fps / passo }); }
      qualita();
    };
  }

  function qualita() {
    const coda = spedizione.ritardoMs();
    if (coda > 300) calmaDa = performance.now();
    const d = decidi({ codaMs: coda, kbps: kbpsOra, kbpsMeta: kbps, soloAudio, calmaMs: performance.now() - calmaDa, dalCambioMs: performance.now() - ultimoCambio });
    if (!d.cambio) return;
    ultimoCambio = performance.now();
    if (d.kbps !== kbpsOra) { kbpsOra = d.kbps; try { ve.configure({ ...sup.video.cfg, bitrate: kbpsOra * 1000 }); chiaveForzata = true; } catch { } }
    if (d.soloAudio && !soloAudio) spedizione.togliVideo();
    soloAudio = d.soloAudio;
    if (d.chiave) chiaveForzata = true;
    quandoCambia && quandoCambia({ kbps: kbpsOra, soloAudio });
  }

  return {
    config: {
      video: { codec: 'avc1', config: base64(configVideo), larghezza: sup.video.cfg.width, altezza: sup.video.cfg.height, fps },
      audio: { codec: sup.audio.nome, config: configAudio ? base64(configAudio) : '', frequenza: 48000, canali: 2 },
    },
    vod: !!aeVod,
    riserva: scriviPacchi(raccoltaRiserva),
    parti,
    forzaChiave() { chiaveForzata = true; },
    stato() { return { kbps: kbpsOra, soloAudio, ritardoMs: spedizione.ritardoMs(), fotogrammi, saltati, tardi: ritmo.tardi, gop, fps: fps / passo, rifatti }; },
    async ferma() {
      fermato = true;
      if (cattura) {
        try { if (unisci) { for (const [n, sp] of separa) n.disconnect(sp); unisci.disconnect(); } else nodoAudio.disconnect(cattura); cattura.disconnect(); muto.disconnect(); } catch { }
        try { cattura.port.onmessage = null; } catch { }
      }
      try { await ve.flush(); } catch { }
      try { await ae.flush(); } catch { }
      if (aeVod) { try { await aeVod.flush(); } catch { } try { aeVod.close(); } catch { } }
      try { ve.close(); ae.close(); } catch { }
    },
  };
}
