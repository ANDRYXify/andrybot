// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { serveCatena } from './studio-voce.js';

const ANTICIPO = .03;

export function creaGiro(ac, { carica = () => ac.audioWorklet.addModule('/js/studio-voce-lavoro.js'), crea = (o) => new AudioWorkletNode(ac, 'studio-voce', o), guasto = () => {}, dopo = setTimeout } = {}) {
  const canali = new Map(), voci = ac.createGain();
  let modulo = null, filtri = {};
  const acceso = (c) => serveCatena(filtri[c.k]), serve = (c) => acceso(c) || c.ascolta.size > 0;
  const volume = (v) => { const g = ac.createGain(); g.gain.value = v; return g; };

  function entra(k, fader) {
    let c = canali.get(k);
    if (!c) {
      c = { k, fader, entra: volume(1), dritto: volume(1), nodo: null, filtrato: null, dentro: false, lascia: false, chiave: false, ascolta: new Set(), prova: null, scritto: JSON.stringify(filtri[k] || null) };
      c.entra.connect(c.dritto); c.dritto.connect(fader); canali.set(k, c); rivedi(c);
    }
    return c.entra;
  }
  function via(k) { const c = canali.get(k); if (!c) return; prova(k, null); canali.delete(k); if (c.nodo) esci(c, 0); c.entra.disconnect(); c.dritto.disconnect(); }

  async function rivedi(c) {
    if (c.nodo) return void (c.dentro && manda(c));
    if (!serve(c)) return;
    try { await (modulo ||= carica()); } catch (e) { modulo = null; return guasto(e); }
    if (!c.nodo && canali.get(c.k) === c && serve(c)) monta(c);
  }
  function monta(c) {
    const n = c.nodo = crea({ numberOfInputs: 2, numberOfOutputs: 1, outputChannelCount: [2] }), f = c.filtrato = volume(0);
    n.port.onmessage = ({ data }) => {
      if (c.nodo !== n) return;
      if (data.pronta) { c.dentro = true; manda(c, scambia(c, f, true)); }
      else if (data.ferma) { if (c.lascia) esci(c); }
      else for (const dico of c.ascolta) dico(data);
    };
    n.onprocessorerror = () => { if (c.nodo === n) { esci(c, 0); guasto(new Error('filtri')); } };
    c.entra.connect(n); n.connect(f); f.connect(c.fader); if (c.prova) f.connect(c.prova.dopo);
  }
  function scambia(c, f, dentro, fra = ANTICIPO) {
    const t = ac.currentTime + fra;
    f.gain.setValueAtTime(dentro ? 1 : 0, t); c.dritto.gain.setValueAtTime(dentro ? 0 : 1, t);
    return t;
  }
  function manda(c, da = 0) {
    const fx = acceso(c) ? filtri[c.k] : null, chiave = !!fx?.cede.acceso;
    if (chiave !== c.chiave) { if (chiave) voci.connect(c.nodo, 0, 1); else voci.disconnect(c.nodo, 0, 1); c.chiave = chiave; }
    c.lascia = !serve(c);
    c.nodo.port.postMessage({ fx, da, guarda: c.ascolta.size > 0, lascia: c.lascia });
  }
  function esci(c, fra = ANTICIPO) {
    const n = c.nodo, f = c.filtrato, chiave = c.chiave; if (c.dentro) scambia(c, f, false, fra);
    c.nodo = c.filtrato = null; c.dentro = c.chiave = c.lascia = false;
    const smonta = () => { c.entra.disconnect(n); n.disconnect(); f.disconnect(); if (chiave) voci.disconnect(n, 0, 1); n.port.postMessage({ basta: true }); };
    if (fra) dopo(smonta, 200); else smonta();
  }

  function prova(k, dove) {
    const c = canali.get(k); if (!c) return null;
    if (c.prova) { const { prima, dopo: poi } = c.prova; c.prova = null; c.entra.disconnect(prima); c.dritto.disconnect(poi); c.filtrato?.disconnect(poi); prima.disconnect(); poi.disconnect(); }
    if (!dove) return null;
    const p = c.prova = { prima: volume(0), dopo: volume(1) };
    p.prima.connect(dove); p.dopo.connect(dove); c.entra.connect(p.prima); c.dritto.connect(p.dopo); c.filtrato?.connect(p.dopo);
    return (prima) => { p.prima.gain.value = prima ? 1 : 0; p.dopo.gain.value = prima ? 0 : 1; };
  }

  return {
    voci, entra, via, prova,
    imposta(f) {
      filtri = structuredClone(f || {});
      for (const c of canali.values()) { const scritto = JSON.stringify(filtri[c.k] || null); if (scritto !== c.scritto) { c.scritto = scritto; rivedi(c); } }
    },
    ascolta(k, dico) {
      const c = canali.get(k); if (!c) return () => {};
      c.ascolta.add(dico); rivedi(c);
      return () => { if (c.ascolta.delete(dico) && canali.get(k) === c) rivedi(c); };
    },
    dentro: (k) => !!canali.get(k)?.dentro,
  };
}
