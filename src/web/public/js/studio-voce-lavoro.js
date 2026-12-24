// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { Catena } from './studio-voce-conti.js';

registerProcessor('studio-voce', class extends AudioWorkletProcessor {
  constructor() {
    super();
    Object.assign(this, { catena: new Catena(sampleRate), vivo: true, detto: false, guarda: false, lascia: false, attende: null, conta: 0 });
    this.port.onmessage = ({ data }) => { if (data.basta) this.vivo = false; else { this.guarda = data.guarda; this.lascia = data.lascia; this.attende = data; } };
  }
  process([entra, chiave], [esce]) {
    if (this.attende && currentTime >= this.attende.da) { this.catena.imposta(this.attende.fx); this.attende = null; }
    this.catena.lavora(entra[0], entra[1], esce[0], esce[1], chiave?.[0]);
    if (!this.detto) { this.detto = true; this.port.postMessage({ pronta: true }); }
    if (this.lascia && !this.attende && this.catena.ferma()) { this.lascia = false; this.port.postMessage({ ferma: true }); }
    this.conta += esce[0].length;
    if (this.conta >= sampleRate / 20) { this.conta = 0; const v = this.catena.leggi(); if (this.guarda) this.port.postMessage(v); }
    return this.vivo;
  }
});
