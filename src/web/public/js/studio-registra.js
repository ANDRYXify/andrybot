// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const TIPI = {
  mp4: ['video/mp4;codecs=avc1.640033,mp4a.40.2', 'video/mp4;codecs=avc1.4d0033,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2'],
  webm: ['video/webm;codecs=h264,opus', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'],
};
export const QUALITA = { diretta: 1, alta: 2, massima: 4 };

export function formati(sa = (t) => globalThis.MediaRecorder?.isTypeSupported?.(t)) {
  const out = {};
  for (const [k, lista] of Object.entries(TIPI)) { const t = lista.find((x) => sa(x)); if (t) out[k] = t; }
  return out;
}
export function scelte(s, ci = formati()) {
  const f = ci[s?.formato] ? s.formato : ci.mp4 ? 'mp4' : 'webm';
  return { formato: f, qualita: QUALITA[s?.qualita] ? s.qualita : 'alta', conLive: s?.conLive === true };
}
export const nomeFile = (d, est) => `SocialBot ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}-${String(d.getMinutes()).padStart(2, '0')}-${String(d.getSeconds()).padStart(2, '0')}.${est}`;

export async function dove(est, { app, finestra = globalThis, ora = new Date() } = {}) {
  if (app?.registra) {
    const r = await app.registra('apri', est);
    if (!r?.ok) throw Object.assign(new Error('disco'), { codice: 'disco' });
    return { nome: r.nome, scrivi: async (b) => { const x = await app.registra('pezzo', new Uint8Array(await b.arrayBuffer())); if (!x?.ok) throw Object.assign(new Error('disco'), { codice: 'disco' }); }, chiudi: () => app.registra('chiudi') };
  }
  const nome = nomeFile(ora, est);
  if (finestra.showSaveFilePicker) {
    const h = await finestra.showSaveFilePicker({ id: 'socialbot-registrazioni', startIn: 'videos', suggestedName: nome, types: [{ description: 'Video', accept: { [`video/${est}`]: ['.' + est] } }] });
    const w = await h.createWritable();
    return { nome: h.name, scrivi: (b) => w.write(b), chiudi: () => w.close() };
  }
  const pezzi = [];
  return { nome, scrivi: async (b) => { pezzi.push(b); }, chiudi: async () => {
    if (!pezzi.length) return;
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob(pezzi, { type: 'video/' + est }));
    a.href = u; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60_000);
  } };
}

export async function registra({ canvas, ac, nodo, flusso, fps, kbps, tipo, file, disegna, quandoFinisce }) {
  await ac.audioWorklet.addModule('/js/diretta-cattura.js');
  const Gen = globalThis.MediaStreamTrackGenerator;
  const video = Gen ? new Gen({ kind: 'video' }) : canvas.captureStream(fps).getVideoTracks()[0];
  const penna = Gen ? video.writable.getWriter() : null;
  const orologio = new AudioWorkletNode(ac, 'diretta-cattura', { numberOfInputs: 1, numberOfOutputs: 1, processorOptions: { fps, solo: 'battito' } }), muto = ac.createGain();
  muto.gain.value = 0; nodo.connect(orologio); orologio.connect(muto); muto.connect(ac.destination);
  const da = performance.now(), audio = flusso.getAudioTracks()[0].clone();
  let ultimo = -1e9, coda = Promise.resolve(), guasto = null, chiuso = false, byte = 0;
  orologio.port.onmessage = () => {
    const ora = performance.now();
    if (chiuso || ora - ultimo < 250 / fps) return;
    ultimo = ora;
    disegna(ora);
    if (!penna || penna.desiredSize < 0) return;
    const f = new VideoFrame(canvas, { timestamp: Math.round((ora - da) * 1000) });
    penna.write(f).catch(() => {}).finally(() => f.close());
  };
  const rec = new MediaRecorder(new MediaStream([video, audio]), { mimeType: tipo, videoBitsPerSecond: kbps * 1000, audioBitsPerSecond: 192_000 });
  const ferma = () => { if (rec.state !== 'inactive') rec.stop(); return finita; };
  rec.ondataavailable = (ev) => { byte += ev.data.size; if (ev.data.size) coda = coda.then(() => (guasto ? null : file.scrivi(ev.data))).catch((e) => { guasto = e; ferma(); }); };
  rec.onerror = (ev) => { guasto ||= ev.error || new Error('codificatore'); };
  const finita = new Promise((ok) => {
    rec.onstop = async () => {
      chiuso = true;
      orologio.port.onmessage = null;
      try { nodo.disconnect(orologio); orologio.disconnect(); muto.disconnect(); } catch {}
      try { await penna?.close(); } catch {}
      video.stop(); audio.stop();
      await coda;
      try { await file.chiudi(); } catch (e) { guasto ||= e; }
      const r = { nome: file.nome, ms: performance.now() - da, byte, guasto };
      quandoFinisce(r); ok(r);
    };
  });
  rec.start(1000);
  return { da, ferma };
}
