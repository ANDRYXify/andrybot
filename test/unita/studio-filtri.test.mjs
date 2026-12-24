// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../../src/web/public/js/studio-filtri.js';

const c255 = (r, g, b) => [r / 255, g / 255, b / 255];

test('una fonte senza effetti non si porta dietro niente', () => {
  assert.equal(F.normalizzaFiltri(null), null);
  assert.equal(F.normalizzaFiltri({}), null);
  assert.equal(F.normalizzaFiltri(F.vuoti()), null);
  assert.equal(F.normalizzaFiltri({ sfondo: 'chiave' }, 'testo'), null, 'una scritta non ha effetti');
});

test('quello che arriva storto rientra nelle misure', () => {
  const r = F.normalizzaFiltri({ sfondo: 'chiave', chiave: { colore: 'verde', simile: 9, morbido: 'x', riflesso: null }, colore: { luce: -7, caldo: '0.25' }, forma: { tipo: 'stella', giro: 999, tintaBordo: '#ABCDEF' }, altro: 1 });
  assert.equal(r.chiave.colore, '#00d23c');
  assert.deepEqual([r.chiave.simile, r.chiave.morbido, r.chiave.riflesso], [1, .12, .5]);
  assert.deepEqual([r.colore.luce, r.colore.caldo], [-1, .25]);
  assert.deepEqual([r.forma.tipo, r.forma.giro, r.forma.tintaBordo], ['riquadro', 180, '#abcdef']);
  assert.ok(!('altro' in r));
  assert.deepEqual(F.normalizzaFiltri(r), r, 'passarci due volte non cambia niente');
});

test('togliere lo sfondo senza telo vale dove può esserci una persona', () => {
  assert.equal(F.normalizzaFiltri({ sfondo: 'via' }, 'webcam').sfondo, 'via');
  assert.equal(F.normalizzaFiltri({ sfondo: 'via' }, 'schermo'), null);
  assert.equal(F.normalizzaFiltri({ sfondo: 'chiave' }, 'schermo').sfondo, 'chiave');
});

test('il telo sparisce anche in ombra, e la pelle resta', () => {
  const k = { colore: '#00d23c', simile: .38, morbido: .12 };
  for (const telo of [c255(0, 210, 60), c255(10, 150, 45), c255(60, 220, 100)]) assert.ok(F.resta(telo, k) < .05, `telo ${telo.map((x) => Math.round(x * 255))}: ${F.resta(telo, k)}`);
  for (const pelle of [c255(224, 172, 140), c255(141, 85, 60), c255(70, 42, 30), c255(255, 255, 255), c255(20, 20, 22), c255(40, 70, 160)]) assert.ok(F.resta(pelle, k) > .95, `resta ${pelle.map((x) => Math.round(x * 255))}: ${F.resta(pelle, k)}`);
});

test('più è alta la somiglianza, più colori se ne vanno', () => {
  const p = c255(120, 190, 120), di = (simile) => F.resta(p, { colore: '#00d23c', simile, morbido: .12 });
  assert.ok(di(.1) >= di(.4) && di(.4) >= di(.8));
  assert.equal(di(1), 0);
});

test('il contagocce prende il telo, non la piega né il puntino', () => {
  const d = []; for (let i = 0; i < 80; i++) d.push(20 + i % 3, 180 + i % 5, 70, 255);
  for (let i = 0; i < 9; i++) d.push(250, 250, 250, 255);
  const [r, g, b] = F.rgb(F.coloreDaPunti(d)).map((x) => Math.round(x * 255));
  assert.ok(Math.abs(r - 21) < 4 && Math.abs(g - 182) < 4 && Math.abs(b - 70) < 4, [r, g, b].join());
  assert.equal(F.coloreDaPunti([0, 0, 0, 0]), '');
});

test('si sa cosa costa: colore e sfondo passano dalla scheda video, la forma no', () => {
  const n = (x) => F.normalizzaFiltri(x);
  assert.equal(F.daLavorare(n({ colore: { luce: .1 } })), true);
  assert.equal(F.daLavorare(n({ forma: { tipo: 'cerchio' } })), false);
  assert.equal(F.conForma(n({ forma: { tipo: 'cerchio' } })), true);
  assert.equal(F.trasparente(n({ sfondo: 'via' })), true);
  assert.equal(F.trasparente(n({ sfondo: 'sfocato' })), false);
  assert.equal(F.conPersona(n({ sfondo: 'chiave' })), false);
  const spenti = n({ acceso: false, sfondo: 'via', colore: { luce: .3 } });
  assert.equal(F.daLavorare(spenti) || F.trasparente(spenti) || F.conForma(spenti), false);
  assert.equal(F.conta(spenti), 0);
  assert.equal(F.conta(n({ sfondo: 'chiave', colore: { luce: .3, caldo: .1 }, forma: { tipo: 'cerchio' }, taglio: { su: .1 } })), 4);
});

test('il ritaglio non si mangia tutto, e allo specchio segue chi guarda', () => {
  const r = F.normalizzaFiltri({ taglio: { sx: .9, dx: .6, su: .2 } });
  assert.ok(r.taglio.sx + r.taglio.dx <= .9 && r.taglio.sx > r.taglio.dx);
  const fx = F.normalizzaFiltri({ taglio: { sx: .25, su: .5 } });
  assert.deepEqual(F.pezzo(1000, 400, fx), { x: 250, y: 200, w: 750, h: 200 });
  assert.deepEqual(F.pezzo(1000, 400, fx, true), { x: 0, y: 200, w: 750, h: 200 });
  assert.deepEqual(F.pezzo(1000, 400, null), { x: 0, y: 0, w: 1000, h: 400 });
});

test('il cerchio resta un cerchio in un riquadro largo', () => {
  assert.deepEqual(F.cornice({ x: 10, y: 20, w: 400, h: 200 }, F.normalizzaFiltri({ forma: { tipo: 'cerchio' } })), { x: 110, y: 20, w: 200, h: 200 });
});

test('una tabella colori si salva col suo nome, senza segni strani', () => {
  const r = F.normalizzaFiltri({ lut: { impronta: 'a'.repeat(64), nome: 'Slog<3>\u0007.cube', forza: 2 } });
  assert.deepEqual(r.lut, { impronta: 'a'.repeat(64), nome: 'Slog3.cube', forza: 1 });
  assert.equal(F.normalizzaFiltri({ lut: { impronta: 'x' } }), null);
});

test('ogni ricetta pronta sta nelle misure', () => {
  for (const [nome, r] of Object.entries(F.RICETTE)) for (const [k, v] of Object.entries(r)) { const m = F.MISURE.colore[k]; assert.ok(m && v >= m[0] && v <= m[1], `${nome}.${k}`); }
});

test('un file .cube si legge, e uno rotto si rifiuta', () => {
  const righe = []; for (let b = 0; b < 2; b++) for (let g = 0; g < 2; g++) for (let r = 0; r < 2; r++) righe.push(`${r} ${g} ${b}`);
  const l = F.leggiCubo(`# prova\nTITLE "x"\nLUT_3D_SIZE 2\n${righe.join('\n')}\n`);
  assert.equal(l.n, 2); assert.deepEqual([...l.dati.slice(0, 6)], [0, 0, 0, 255, 0, 0]);
  assert.equal(F.leggiCubo('LUT_3D_SIZE 2\n0 0 0\n'), null, 'mancano righe');
  assert.equal(F.leggiCubo('LUT_3D_SIZE 200\n'), null, 'troppo grande');
  assert.equal(F.leggiCubo('ciao'), null);
  assert.equal(F.leggiCubo(''), null);
});
