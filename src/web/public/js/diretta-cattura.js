// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
class Cattura extends AudioWorkletProcessor {
  constructor(o) {
    super();
    const p = o?.processorOptions || {};
    this.canali = p.canali === 4 ? 4 : 2; this.fps = Number(p.fps) || 0; this.muto = p.solo === 'battito';
    this.pieni = 0; this.passati = 0; this.battuti = 0; this.nuovo();
  }
  nuovo() { this.pcm = Array.from({ length: this.canali }, () => new Float32Array(1024)); }
  process(ingressi) {
    const ingresso = ingressi[0] || [], lungo = ingresso[0]?.length || 128;
    if (!this.fps) {
      const canali = Array.from({ length: this.canali }, (_, c) => (ingresso[c] || ingresso[c % 2] || ingresso[0])?.slice(0) || new Float32Array(lungo));
      this.port.postMessage(canali, canali.map((c) => c.buffer));
      return true;
    }
    if (this.passati >= this.battuti * sampleRate / this.fps) this.port.postMessage({ battito: this.battuti++, a: this.passati });
    this.passati += lungo;
    if (this.muto) return true;
    for (let i = 0; i < lungo;) {
      const quanti = Math.min(1024 - this.pieni, lungo - i);
      for (let c = 0; c < this.canali; c++) { const da = ingresso[c] || ingresso[c % 2] || ingresso[0]; if (da) this.pcm[c].set(da.subarray(i, i + quanti), this.pieni); }
      this.pieni += quanti; i += quanti;
      if (this.pieni === 1024) { const pcm = this.pcm; this.port.postMessage({ pcm }, pcm.map((x) => x.buffer)); this.pieni = 0; this.nuovo(); }
    }
    return true;
  }
}
registerProcessor('diretta-cattura', Cattura);
