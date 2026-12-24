// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il giro del suono: fra l'ingresso di un canale e il suo volume c'è sempre una
// strada sola aperta, in ogni istante, qualunque cosa si accenda o si rompa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { creaGiro } from '../../src/web/public/js/studio-voce-giro.js';
import { normalizzaVoce } from '../../src/web/public/js/studio-voce.js';

const VOCE = normalizzaVoce({ livello: 6 }), CEDE = normalizzaVoce({ cede: { acceso: true } }, 'media');
const giro = () => new Promise((ok) => setImmediate(ok));

function banco({ carica = async () => {} } = {}) {
  const archi = [], b = { ac: { currentTime: 0 }, lavori: [], dopo: [], guasti: [] };
  class Nodo {
    constructor() {
      const eventi = [[0, 1]], n = this;
      this.gain = { set value(v) { eventi.push([b.ac.currentTime, v]); }, get value() { return this.a(b.ac.currentTime); }, setValueAtTime: (v, t) => { eventi.push([t, v]); }, a: (t) => eventi.map((e, i) => [...e, i]).filter((e) => e[0] <= t + 1e-9).sort((x, y) => x[0] - y[0] || x[2] - y[2]).at(-1)[1] };
      n.porta = 1;
    }
    connect(a, u = 0, i = 0) { if (!archi.some((x) => x.da === this && x.a === a && x.i === i)) archi.push({ da: this, a, i }); return a; }
    disconnect(a, u, i = 0) {
      const via = archi.filter((x) => x.da === this && (a === undefined || (x.a === a && x.i === i)));
      if (a !== undefined && !via.length) throw new Error('InvalidAccessError'); for (const x of via) archi.splice(archi.indexOf(x), 1);
    }
  }
  b.ac.createGain = () => new Nodo(); b.ac.destination = new Nodo();
  const crea = () => { const n = new Nodo(); n.lavoro = true; n.vivo = false; n.posta = []; n.port = { postMessage: (m) => n.posta.push(m) }; b.lavori.push(n); return n; };
  b.giro = creaGiro(b.ac, { carica, crea, guasto: (e) => b.guasti.push(e.message), dopo: (f) => b.dopo.push(f) });
  b.fader = new Nodo(); b.archi = archi; b.dico = (n, data) => n.port.onmessage({ data }); b.pronta = (n = b.lavori.at(-1)) => { n.vivo = true; b.dico(n, { pronta: true }); };
  // Quanto suono arriva da un nodo a un altro in un istante, contando ogni strada.
  b.arriva = (da, a, t = b.ac.currentTime) => { let s = 0; const va = (n, q) => { if (n === a) { s += q; return; } const g = n.lavoro ? (n.vivo ? 1 : 0) : n === da ? 1 : n.gain.a(t); if (q * g) for (const x of archi) if (x.da === n && !x.i) va(x.a, q * g); }; va(da, 1); return s; };
  b.uno = (che) => { for (const t of [0, .01, .02, .029, .03, .031, .05, .3]) assert.equal(b.arriva(b.entra, b.fader, b.ac.currentTime + t), 1, `${che}, dopo ${t} s`); };
  b.entra = b.giro.entra('mic', b.fader);
  return b;
}

test('senza filtri il suono va dritto e non si accende niente', async () => {
  const b = banco(); b.giro.imposta({}); await giro(); b.uno('dritto'); assert.equal(b.lavori.length, 0);
  assert.equal(b.giro.entra('mic', b.fader), b.entra, 'lo stesso ingresso');
});

test('si entra e si esce dai filtri senza un buco e senza un raddoppio', async () => {
  const b = banco(); b.giro.imposta({ mic: VOCE }); await giro(); const [n] = b.lavori;
  b.uno('montati ma non ancora pronti'); assert.ok(!n.posta.length, 'i filtri si impostano solo dopo lo scambio');
  b.ac.currentTime = 1; b.pronta(); b.uno('durante lo scambio'); assert.ok(n.posta[0].da >= 1.03); assert.deepEqual(n.posta[0].fx, VOCE);
  b.ac.currentTime = 2; assert.equal(b.arriva(n, b.fader), 1, 'adesso passa dai filtri');
  b.giro.imposta({}); assert.deepEqual([n.posta.at(-1).fx, n.posta.at(-1).lascia], [null, true]); b.uno('i filtri tornano neutri');
  b.dico(n, { ferma: true }); b.uno('in uscita'); b.ac.currentTime = 3; b.dopo.shift()(); b.uno('smontati'); assert.ok(n.posta.at(-1).basta);
  assert.equal(b.archi.some((x) => x.da === n || x.a === n), false, 'non resta attaccato niente');
});

test('le scelte ritoccate sul posto si vedono lo stesso', async () => {
  const b = banco(), scelte = {}; b.giro.imposta(scelte); scelte.mic = structuredClone(VOCE); b.giro.imposta(scelte); await giro(); b.ac.currentTime = 1; b.pronta(); const [n] = b.lavori;
  assert.equal(n.posta.at(-1).fx.livello, 6); const quante = n.posta.length; b.giro.imposta(scelte); assert.equal(n.posta.length, quante, 'uguale: non si rimanda niente');
  scelte.mic.livello = 9; b.giro.imposta(scelte); assert.equal(n.posta.at(-1).fx.livello, 9); delete scelte.mic; b.giro.imposta(scelte); assert.ok(n.posta.at(-1).lascia);
});

test('riaccesi mentre stavano uscendo, restano', async () => {
  const b = banco(); b.giro.imposta({ mic: VOCE }); await giro(); b.ac.currentTime = 1; b.pronta(); b.ac.currentTime = 2;
  b.giro.imposta({}); b.giro.imposta({ mic: VOCE }); b.dico(b.lavori[0], { ferma: true }); b.uno('il saluto vecchio non conta'); assert.ok(b.giro.dentro('mic'));
  b.giro.imposta({}); b.dico(b.lavori[0], { ferma: true }); b.giro.imposta({ mic: VOCE }); await giro(); assert.equal(b.lavori.length, 2);
  b.ac.currentTime = 2.01; b.pronta(); b.ac.currentTime = 2.01; b.uno('due scambi di fila'); b.ac.currentTime = 4; b.dopo.shift()(); b.uno('smontato il primo');
});

test('se i filtri non partono o si rompono il suono va avanti lo stesso', async () => {
  let volte = 0; const b = banco({ carica: async () => { if (!volte++) throw new Error('manca'); } });
  b.giro.imposta({ mic: VOCE }); await giro(); b.uno('non partiti'); assert.deepEqual(b.guasti, ['manca']);
  b.giro.imposta({ mic: { ...VOCE, livello: 9 } }); await giro(); b.ac.currentTime = 1; b.pronta(); b.ac.currentTime = 2; b.uno('partiti al secondo tentativo');
  const [n] = b.lavori; n.vivo = false; n.onprocessorerror(); assert.equal(b.arriva(b.entra, b.fader), 1, 'rotti, si torna dritti subito'); assert.equal(b.guasti.length, 2);
});

test('la voce arriva solo ai canali che si abbassano', async () => {
  const b = banco(), f2 = b.ac.createGain(); b.giro.entra('media', f2); b.giro.imposta({ mic: VOCE, media: CEDE }); await giro(); b.ac.currentTime = 1; for (const n of b.lavori) b.pronta(n);
  const [mic, media] = b.lavori, chiave = (n) => b.archi.some((x) => x.da === b.giro.voci && x.a === n && x.i === 1);
  assert.deepEqual([chiave(mic), chiave(media)], [false, true]);
  b.giro.imposta({ mic: VOCE, media: normalizzaVoce({ livello: 3 }, 'media') }); assert.equal(chiave(media), false);
});

test('ci si sente in cuffia, prima e dopo, senza toccare quello che va in onda', async () => {
  const b = banco(), cuffia = b.ac.createGain(); let prima = b.giro.prova('mic', cuffia); b.uno('prova da dritti'); assert.equal(b.arriva(b.entra, cuffia), 1);
  b.giro.imposta({ mic: VOCE }); await giro(); b.ac.currentTime = 1; b.pronta(); for (const t of [0, .02, .03, .1]) assert.equal(b.arriva(b.entra, cuffia, 1 + t), 1, 'in cuffia non si interrompe');
  b.ac.currentTime = 2; const [n] = b.lavori; assert.equal(b.arriva(n, cuffia), 1);
  b.ac.currentTime = 3; prima(true); assert.equal(b.arriva(n, cuffia), 0); assert.equal(b.arriva(b.entra, cuffia), 1, 'com’era prima'); b.uno('in onda i filtri restano'); assert.equal(b.arriva(n, b.fader), 1);
  prima = b.giro.prova('mic', null); assert.equal(prima, null); assert.equal(b.arriva(b.entra, cuffia), 0); b.uno('finita la prova');
});

test('chi guarda i livelli tiene accesa la misura, e quando smette si torna dritti', async () => {
  const b = banco(), visti = []; const smetti = b.giro.ascolta('mic', (v) => visti.push(v.entra)); await giro(); b.ac.currentTime = 1; b.pronta(); const [n] = b.lavori;
  assert.deepEqual([n.posta[0].fx, n.posta[0].guarda, n.posta[0].lascia], [null, true, false]); b.dico(n, { entra: .5 }); assert.deepEqual(visti, [.5]);
  smetti(); assert.ok(n.posta.at(-1).lascia); b.ac.currentTime = 2; b.dico(n, { ferma: true }); b.uno('smesso'); assert.equal(b.giro.dentro('mic'), false);
});

test('un canale tolto mentre i filtri si caricano non lascia niente in giro', async () => {
  const b = banco(); b.giro.imposta({ mic: VOCE }); b.giro.via('mic'); await giro(); assert.equal(b.lavori.length, 0); assert.equal(b.arriva(b.entra, b.fader), 0);
  const c = banco(); c.giro.imposta({ mic: VOCE }); await giro(); c.ac.currentTime = 1; c.pronta(); c.giro.prova('mic', c.ac.createGain()); c.giro.via('mic'); assert.equal(c.archi.length, 0); assert.ok(c.lavori[0].posta.at(-1).basta);
});
