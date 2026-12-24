// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../src/web/public/mano.js';

const { traduci, creaOcchio, creaPolso } = globalThis.SB_MANO;
const SI = '(min-width: 0px)', NO = '(max-width: 0px)';

test('le condizioni dei fogli seguono la mano, e il resto della regola non si tocca', () => {
  assert.equal(traduci('(pointer: coarse)', 'dito'), SI);
  assert.equal(traduci('(pointer: coarse)', 'mouse'), NO);
  assert.equal(traduci('(hover: hover) and (pointer: fine) and (min-width: 64rem)', 'mouse'), `${SI} and ${SI} and (min-width: 64rem)`);
  assert.equal(traduci('not all and (any-pointer: fine)', 'dito'), `not all and ${NO}`);
  assert.equal(traduci('(hover: hover)', 'dito'), NO);
  assert.equal(traduci('(hover: hover)', 'pad'), '(hover: hover)');
  assert.equal(traduci('(pointer: coarse)', 'pad'), SI);
});

const ev = (tipo, con, x, ora, tasti = 0) => ({ tipo, con, x, y: 0, ora, tasti });

test('il dito conta quando si è alzato l’ultimo', () => {
  const o = creaOcchio();
  assert.equal(o.vede(ev('pointerdown', 'touch', 0, 0)), '');
  assert.equal(o.vede(ev('pointerdown', 'touch', 9, 5)), '');
  assert.equal(o.vede(ev('pointerup', 'touch', 0, 50)), '');
  assert.equal(o.fermo(), false);
  assert.equal(o.vede(ev('pointerup', 'touch', 9, 60)), 'dito');
});

test('il mouse conta quando si muove davvero: un salto, un tremolio e un trascinamento no', () => {
  const salto = creaOcchio();
  assert.deepEqual([0, 900, 1800, 2700].map((t, i) => salto.vede(ev('pointermove', 'mouse', i * 300, 1000 + t))), ['', '', '', '']);
  const trema = creaOcchio();
  for (let i = 0; i < 20; i++) assert.equal(trema.vede(ev('pointermove', 'mouse', i % 2, 1000 + i * 16)), '');
  const tira = creaOcchio(); tira.vede(ev('pointerdown', 'mouse', 0, 990, 1));
  for (let i = 0; i < 20; i++) assert.equal(tira.vede(ev('pointermove', 'mouse', i * 10, 1000 + i * 16, 1)), '');
  const vero = creaOcchio();
  assert.ok(Array.from({ length: 8 }, (_, i) => vero.vede(ev('pointermove', 'mouse', i * 12, 1000 + i * 16))).includes('mouse'));
});

const pad = (assi = [0, 0], premuto = -1) => ({ axes: assi, buttons: Array.from({ length: 4 }, (_, i) => ({ pressed: i === premuto })) });

test('un controller appoggiato non è usato, qualunque cosa segnino le levette a riposo', () => {
  const p = creaPolso();
  for (let t = 0; t < 3000; t += 16) assert.equal(p(pad([-1, -1, -1]), t), false);
  assert.equal(p(pad([-1, -1], 2), 3000), true);
  assert.equal(p(pad([-1, -1], 2), 3016), false);
});

test('una levetta mossa è uso; acceso con la levetta storta, il riposo si ritrova da solo', () => {
  const p = creaPolso();
  assert.equal(p(pad(), 0), false);
  assert.equal(p(pad([0.9, 0]), 16), true);
  const q = creaPolso(); q(pad([1, 0]), 0);
  assert.equal(q(pad([0, 0]), 16), true);
  for (let t = 32; t < 1100; t += 16) q(pad([0, 0]), t);
  assert.equal(q(pad([0, 0]), 1200), false);
});
