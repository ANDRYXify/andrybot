// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { FASCE, vuota } from './studio-voce.js';

const lin = (db) => 10 ** (db / 20), SPENTO = 4;
const passo = (ms, rate) => Math.exp(-1 / Math.max(1, ms * rate / 1000));

export function coefficienti(tipo, hz, q, db, rate) {
  const w = 2 * Math.PI * Math.min(hz, rate * .45) / rate, c = Math.cos(w), a = Math.sin(w) / (2 * q), A = 10 ** (db / 40), r = 2 * Math.sqrt(A) * a;
  const [b0, b1, b2, a0, a1, a2] = tipo === 'via' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + a, -2 * c, 1 - a]
    : tipo === 'campana' ? [1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A]
      : tipo === 'basso' ? [A * (A + 1 - (A - 1) * c + r), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - r), A + 1 + (A - 1) * c + r, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - r]
        : [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r), A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r];
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
export function risposta(coef, hz, rate) {
  const w = 2 * Math.PI * hz / rate, [b0, b1, b2, a1, a2] = coef;
  const m = (x, y, z) => Math.hypot(x + y * Math.cos(w) + z * Math.cos(2 * w), y * Math.sin(w) + z * Math.sin(2 * w));
  return 20 * Math.log10(Math.max(1e-9, m(b0, b1, b2) / m(1, a1, a2)));
}
export function curva(v, hz, rate = 48000) {
  let s = v.taglio ? risposta(coefficienti('via', v.taglio, .707, 0, rate), hz, rate) : 0;
  for (const [k, [tipo, f, q]] of Object.entries(FASCE)) if (v.toni[k]) s += risposta(coefficienti(tipo, f, q, v.toni[k], rate), hz, rate);
  return s;
}

export class Catena {
  constructor(rate) {
    this.rate = rate; this.filtri = []; this.v = vuota();
    this.livello = 1; this.recupero = 1; this.cancello = 1; this.segue = 0; this.tiene = 0; this.aperto = true;
    this.schiaccia = 0; this.tetto = 1; this.cede = 1; this.chiave = 0; this.attesa = 0;
    this.giri = [null, null]; this.punto = 0;
    this.visto = { crudo: 0, entra: 0, esce: 0, aperto: true, toglie: 0, cede: 0 };
    this.costanti();
  }
  imposta(v) {
    const prima = this.v; this.v = v && v.acceso ? v : vuota();
    this.mira('taglio', 'via', this.v.taglio || SPENTO, .707, 0, !!this.v.taglio);
    for (const [k, [tipo, hz, q]] of Object.entries(FASCE)) this.mira(k, tipo, hz, q, this.v.toni[k], !!this.v.toni[k]);
    if (this.v.ritardo !== prima.ritardo) { const n = Math.round(this.v.ritardo * this.rate / 1000); this.giri = n ? [new Float32Array(n), new Float32Array(n)] : [null, null]; this.punto = 0; }
    this.costanti();
  }
  mira(nome, tipo, hz, q, db, serve) {
    let f = this.filtri.find((x) => x.nome === nome);
    if (!f) { if (!serve) return; f = { nome, tipo, q, hz: tipo === 'via' ? SPENTO : hz, db: 0, m: [0, 0, 0, 0], c: null }; this.filtri.push(f); }
    f.versoHz = hz; f.versoDb = db; f.serve = serve; f.muove = true;
  }
  scivola(n) {
    const r = Math.exp(-n / (this.rate * .015));
    for (const f of this.filtri) {
      if (!f.muove) continue;
      f.hz = f.versoHz * (f.hz / f.versoHz) ** r; f.db = f.versoDb + (f.db - f.versoDb) * r;
      if (Math.abs(f.hz / f.versoHz - 1) < 1e-3 && Math.abs(f.db - f.versoDb) < 1e-3) { f.hz = f.versoHz; f.db = f.versoDb; f.muove = false; }
      f.c = coefficienti(f.tipo, f.hz, f.q, f.db, this.rate);
    }
    if (this.filtri.some((f) => !f.muove && !f.serve)) this.filtri = this.filtri.filter((f) => f.muove || f.serve);
  }
  costanti() {
    const { v, rate } = this, p = (ms) => passo(ms, rate);
    this.k = {
      liscio: p(12), segueSu: p(1), segueGiu: p(25), apre: p(3), chiude: p(v.cancello.chiude / 3), tiene: Math.round(v.cancello.tiene * rate / 1000),
      soglia: lin(v.cancello.soglia), sotto: lin(v.cancello.soglia - 5), fondo: lin(v.cancello.fondo), attacco: p(v.volume.attacco), rilascio: p(v.volume.rilascio), tetto: lin(v.limite.tetto), torna: p(80),
      giu: p(90), su: p(v.cede.rientro / 2.3), quanto: lin(-v.cede.quanto), sente: lin(v.cede.soglia), attesa: Math.round(.45 * rate), chiaveSu: p(8), chiaveGiu: p(120),
    };
  }
  lavora(e0, e1, u0, u1, chiave) {
    const n = u0.length; this.scivola(n);
    const { v, k, filtri } = this, vuole = lin(v.livello), recupero = v.volume.acceso ? lin(v.volume.recupero) : 1, [g0, g1] = this.giri;
    const pend = v.volume.acceso ? 1 / v.volume.rapporto - 1 : 0;
    let crudo = 0, entra = 0, esce = 0;
    for (let i = 0; i < n; i++) {
      this.livello = vuole + (this.livello - vuole) * k.liscio;
      if (Math.abs(this.livello - vuole) < 1e-7) this.livello = vuole;
      let a = e0 ? e0[i] : 0, b = e1 ? e1[i] : a;
      const nudo = Math.max(Math.abs(a), Math.abs(b)); if (nudo > crudo) crudo = nudo;
      a *= this.livello; b *= this.livello;
      for (const { c, m } of filtri) {
        const x = c[0] * a + m[0], y = c[0] * b + m[2];
        m[0] = c[1] * a - c[3] * x + m[1]; m[1] = c[2] * a - c[4] * x;
        m[2] = c[1] * b - c[3] * y + m[3]; m[3] = c[2] * b - c[4] * y;
        a = x; b = y;
      }
      const forte = Math.max(Math.abs(a), Math.abs(b)); if (forte > entra) entra = forte;
      if (v.cancello.acceso) {
        this.segue = forte + (this.segue - forte) * (forte > this.segue ? k.segueSu : k.segueGiu);
        if (this.segue > k.soglia) { this.aperto = true; this.tiene = k.tiene; } else if (this.segue < k.sotto && this.aperto && --this.tiene <= 0) this.aperto = false;
      } else this.aperto = true;
      const porta = this.aperto ? 1 : k.fondo;
      this.cancello = porta + (this.cancello - porta) * (this.aperto ? k.apre : k.chiude);
      if (this.cancello > .99999) this.cancello = 1;
      let g = this.cancello;
      if (pend || this.schiaccia) {
        const oltre = 20 * Math.log10(forte * this.cancello + 1e-9) - v.volume.soglia, sopra = !pend || oltre <= -3 ? 0 : oltre >= 3 ? oltre : (oltre + 3) ** 2 / 12;
        const meta = sopra * pend; this.schiaccia = meta + (this.schiaccia - meta) * (meta < this.schiaccia ? k.attacco : k.rilascio);
        if (this.schiaccia > -1e-4) this.schiaccia = 0;
        g *= 10 ** (this.schiaccia / 20);
      }
      this.recupero = recupero + (this.recupero - recupero) * k.liscio;
      if (Math.abs(this.recupero - recupero) < 1e-7) this.recupero = recupero;
      g *= this.recupero; a *= g; b *= g;
      if (v.limite.acceso) {
        const alto = Math.max(Math.abs(a), Math.abs(b)), serve = alto > k.tetto ? k.tetto / alto : 1;
        this.tetto = serve < this.tetto ? serve : 1 + (this.tetto - 1) * k.torna;
        if (alto * this.tetto > k.tetto) this.tetto = serve;
        a *= this.tetto; b *= this.tetto;
      }
      if (v.cede.acceso) {
        const c = chiave ? Math.abs(chiave[i]) : 0; this.chiave = c + (this.chiave - c) * (c > this.chiave ? k.chiaveSu : k.chiaveGiu);
        if (this.chiave > k.sente) this.attesa = k.attesa; else if (this.attesa > 0) this.attesa--;
      } else this.attesa = 0;
      const cede = this.attesa ? k.quanto : 1; this.cede = cede + (this.cede - cede) * (cede < this.cede ? k.giu : k.su);
      if (this.cede > .99999) this.cede = 1;
      a *= this.cede; b *= this.cede;
      if (g0) { const x = g0[this.punto], y = g1[this.punto]; g0[this.punto] = a; g1[this.punto] = b; a = x; b = y; if (++this.punto === g0.length) this.punto = 0; }
      u0[i] = a; if (u1) u1[i] = b;
      const f = Math.max(Math.abs(a), Math.abs(b)); if (f > esce) esce = f;
    }
    const o = this.visto; o.crudo = Math.max(o.crudo, crudo); o.entra = Math.max(o.entra, entra); o.esce = Math.max(o.esce, esce); o.aperto = this.aperto; o.toglie = Math.min(o.toglie, this.schiaccia + (this.tetto < 1 && v.limite.acceso ? 20 * Math.log10(this.tetto) : 0)); o.cede = 20 * Math.log10(this.cede);
  }
  leggi() { const o = this.visto; this.visto = { crudo: 0, entra: 0, esce: 0, aperto: this.aperto, toglie: 0, cede: 0 }; return o; }
  ferma() { return !this.filtri.length && this.livello === 1 && this.recupero === 1 && this.cancello === 1 && !this.schiaccia && this.cede === 1 && !this.giri[0]; }
}
