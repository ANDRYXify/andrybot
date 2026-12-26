// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import { PENNELLI, creaTratto } from '../../src/web/public/js/grafica-pennello.js';
import { confine, rattoppa, stringi, unione } from '../../src/web/public/js/grafica-pittura.js';
import { allaga, allargata } from '../../src/web/public/js/grafica-selezione.js';
import * as G from '../../src/web/public/js/grafica-modello.js';

const quasi = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} non è ${b}`);
const tratto = (punti, o) => { const t = creaTratto(o); return [...punti.flatMap((p) => t.va(...p)), ...t.fine()]; };

test('un tratto non lascia buchi, a qualunque velocità lo si faccia', () => {
  for (const pennello of Object.keys(PENNELLI)) for (const n of [2, 5, 60]) {
    const s = tratto(Array.from({ length: n }, (_, i) => [i / (n - 1) * 600, Math.sin(i) * 9, 1]), { misura: 40, pennello });
    for (let i = 1; i < s.length; i++) assert.ok(Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y) <= 40 * PENNELLI[pennello].passo + 1.5, `${pennello}: salto al timbro ${i}`);
  }
});

test('un tocco solo lascia un punto, e il tratto arriva dove si alza la mano', () => {
  assert.equal(tratto([[10, 20, 1]], { misura: 12, pennello: 'pennarello' }).length, 1);
  const s = tratto([[0, 0, 1], [80, 0, 1], [160, 60, 1]], { misura: 10, pennello: 'pennarello' }).at(-1);
  assert.ok(Math.hypot(s.x - 160, s.y - 60) < 1.5, JSON.stringify(s));
});

test('la china segue la pressione, il pennarello no', () => {
  const largo = (pennello, f) => tratto([[0, 0, f], [90, 0, f]], { misura: 30, pennello })[3].d;
  assert.ok(largo('penna', .1) < largo('penna', 1) * .4); quasi(largo('pennarello', .1), largo('pennarello', 1));
});

const campo = (w, h, fa) => { const d = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) d.set(fa(i % w, i / w | 0), i * 4); return d; };
const NERO = [0, 0, 0, 255], ROSSO = [220, 30, 30, 255], BIANCO = [255, 255, 255, 255];

test('il secchiello si ferma al bordo; senza «solo la zona toccata» prende tutto quel colore', () => {
  const d = campo(9, 5, (x) => (x === 4 ? NERO : BIANCO)), conta = (m) => m.reduce((n, v) => n + (v > 0), 0);
  assert.equal(conta(allaga(d, 9, 5, 0, 0)), 20); assert.equal(conta(allaga(d, 9, 5, 0, 0, { vicini: false })), 40);
  assert.ok(conta(allargata(allaga(d, 9, 5, 0, 0), 9, 5)) > 20);
});

test('la zona trasparente ha un confine giusto, e i rettangoli restano nel foglio', () => {
  const t = { data: campo(256, 256, (x, y) => (x >= 30 && x < 40 && y >= 7 && y < 9 ? ROSSO : [0, 0, 0, 0])), width: 256, height: 256 };
  assert.deepEqual(confine(t), { x: 30, y: 7, w: 10, h: 2 });
  assert.deepEqual(unione({ x: 0, y: 0, w: 2, h: 2 }, { x: 5, y: 1, w: 1, h: 9 }), { x: 0, y: 0, w: 6, h: 10 });
  assert.equal(stringi({ x: 20, y: 0, w: 5, h: 5 }, 10, 10), null); assert.deepEqual(stringi({ x: -4, y: 2.4, w: 8, h: 90 }, 10, 10), { x: 0, y: 2, w: 4, h: 8 });
});

test('il cerotto toglie il difetto e non tocca il resto', () => {
  const w = 48, h = 48, buco = new Uint8Array(w * h), macchia = (x, y) => Math.hypot(x - 24, y - 24) < 5, pelle = (x, y) => [200 + (x * 7 + y * 3) % 9, 160, 130, 255];
  const d = campo(w, h, (x, y) => (macchia(x, y) ? NERO : pelle(x, y))), prima = d.slice(); for (let i = 0; i < w * h; i++) buco[i] = Math.hypot(i % w - 24, (i / w | 0) - 24) < 7 ? 1 : 0;
  assert.ok(rattoppa(d, w, h, buco));
  for (let i = 0; i < w * h; i++) if (buco[i]) assert.ok(d[i * 4] > 170, `resta la macchia in ${i % w},${i / w | 0}: ${d[i * 4]}`); else assert.equal(d[i * 4], prima[i * 4]);
});

test('dal foglio al livello e ritorno, anche girato, specchiato e tagliato', () => {
  const l = { x: 300, y: 200, w: 400, h: 120, giro: 33, specchio: true, taglio: { x: .1, y: .2, w: .5, h: .4 } }, m = G.matrice(l, 800, 600), inv = G.rovescia(m);
  for (const [x, y] of [[0, 0], [512, 77], [-40, 900]]) { const [a, b] = G.porta(m, ...G.porta(inv, x, y)); quasi(a, x, 1e-6); quasi(b, y, 1e-6); }
  const [cx, cy] = G.porta(m, (.1 + .25) * 800, (.2 + .2) * 600); quasi(cx, 300, 1e-6); quasi(cy, 200, 1e-6);
  const s = G.stretta(l, 800, 600, { x: 100, y: 150, w: 200, h: 90 }), n = G.matrice(s, 800, 600);
  for (const p of [[100, 150], [260, 240]]) { const a = G.porta(m, ...p), b = G.porta(n, ...p); quasi(a[0], b[0], 1e-6); quasi(a[1], b[1], 1e-6); }
});

test('ritagliare il foglio sposta tutto insieme', () => {
  const d = G.normalizza({ w: 1000, h: 800, livelli: [{ tipo: 'forma', forma: 'rettangolo', x: 500, y: 400, w: 100, h: 100 }] }), r = G.rifila(d, { x: 200, y: 100, w: 500, h: 500 });
  assert.deepEqual([r.w, r.h, r.livelli[0].x, r.livelli[0].y], [500, 500, 300, 300]);
});

test('ogni livello aggiunto ha un nome suo: due non si scelgono mai insieme', () => {
  let d = G.normalizza({ w: 500, h: 500, livelli: [] });
  for (let i = 0; i < 3; i++) d = G.aggiungi(d, { tipo: 'forma', forma: 'rettangolo', x: 100, y: 100, w: 50, h: 50 });
  const id = d.livelli.map((l) => l.id); assert.equal(new Set(id).size, 3); assert.ok(id.every((i) => typeof i === 'string' && i.length > 1), String(id));
  assert.deepEqual(G.normalizzaLivello({ tipo: 'forma', forma: 'rettangolo', x: 1, y: 1, w: 5, h: 5 }, 500, 500).id.length > 1, true);
});
