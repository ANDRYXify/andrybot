// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import { calamita, conProporzione, iniziaTaglio, riquadroTaglio, ritaglia, taglioDi, tira } from '../../src/web/public/js/studio-tela.js';

const b = { x: 100, y: 100, w: 400, h: 200 };
const circa = (a, v, e = .01) => assert.ok(Math.abs(a - v) <= e, `${a} invece di ${v}`);
// Dove finisce, sulla tela, un punto della fonte ruotata.
const punto = (r, g, fx, fy) => { const a = g * Math.PI / 180, x = (fx - .5) * r.w, y = (fy - .5) * r.h; return [r.x + r.w / 2 + x * Math.cos(a) - y * Math.sin(a), r.y + r.h / 2 + x * Math.sin(a) + y * Math.cos(a)]; };

test('tirare un lato muove solo quello', () => {
  assert.deepEqual(tira(b, 0, 'e', 50, 999), { x: 100, y: 100, w: 450, h: 200 });
  assert.deepEqual(tira(b, 0, 'n', 999, 20), { x: 100, y: 120, w: 400, h: 180 });
  assert.deepEqual(tira(b, 0, 'nw', -10, -20), { x: 90, y: 80, w: 410, h: 220 });
});

test('con la fonte ruotata il lato opposto resta fermo', () => {
  for (const g of [30, 90, -45, 180]) for (const [h, fx, fy] of [['e', 0, .5], ['w', 1, .5], ['se', 0, 0], ['nw', 1, 1]]) {
    const prima = punto(b, g, fx, fy), dopo = punto(tira(b, g, h, 37, -21), g, fx, fy);
    circa(prima[0], dopo[0]); circa(prima[1], dopo[1]);
  }
});

test('non si riduce a niente e non si ribalta', () => {
  assert.deepEqual(tira(b, 0, 'e', -9999, 0), { x: 100, y: 100, w: 40, h: 200 });
  assert.deepEqual(tira(b, 0, 'nw', 9999, 9999), { x: 460, y: 260, w: 40, h: 40 });
});

test('con Maiusc tiene le proporzioni', () => {
  const r = tira(b, 0, 'se', 100, 0, { prop: true }); assert.deepEqual(r, { x: 100, y: 100, w: 500, h: 250 });
  const q = tira(b, 0, 'nw', -40, 0, { prop: true }); circa(q.w / q.h, 2); circa(q.x + q.w, 500); circa(q.y + q.h, 300);
});

test('il ritaglio sposta il bordo e lascia ferma l’immagine', () => {
  const t = iniziaTaglio({ vista: { x: 0, y: 0, w: 1920, h: 960 }, disegnata: b, s: 400 / 1920, vw: 1920, vh: 960 });
  const r = ritaglia(t, 0, 'e', -100, 0);
  assert.deepEqual(r.taglio, { sx: 0, dx: .25, su: 0, giu: 0 }); assert.deepEqual(r.box, { x: 100, y: 100, w: 300, h: 200 });
  // stessa scala prima e dopo
  circa(r.box.w / (1920 * .75), 400 / 1920); circa(r.box.h / 960, 400 / 1920);
  const l = ritaglia(t, 0, 'nw', 40, 20); assert.deepEqual(l.taglio, { sx: .1, dx: 0, su: .1, giu: 0 }); assert.deepEqual(l.box, { x: 140, y: 120, w: 360, h: 180 });
});

test('il ritaglio torna indietro fino al bordo vero, non oltre', () => {
  const t = iniziaTaglio({ vista: { x: 480, y: 0, w: 960, h: 960 }, disegnata: { x: 0, y: 0, w: 200, h: 200 }, s: 200 / 960, vw: 1920, vh: 960 });
  const r = ritaglia(t, 0, 'w', -9999, 0); assert.equal(r.taglio.sx, 0); assert.equal(r.taglio.dx, .25); circa(r.box.w, 300); circa(r.box.x, -100);
});

test('allo specchio, sinistra è quella che si vede a sinistra', () => {
  const t = iniziaTaglio({ vista: { x: 480, y: 0, w: 1440, h: 960 }, disegnata: { x: 0, y: 0, w: 300, h: 200 }, s: 200 / 960, vw: 1920, vh: 960, specchio: true });
  assert.deepEqual(ritaglia(t, 0, 'n', 0, 0).taglio, { sx: 0, dx: .25, su: 0, giu: 0 });
});

test('il ritaglio detto coi numeri dà lo stesso riquadro di quello tirato', () => {
  const t = iniziaTaglio({ vista: { x: 480, y: 0, w: 960, h: 960 }, disegnata: { x: 50, y: 70, w: 200, h: 200 }, s: 200 / 960, vw: 1920, vh: 960 });
  assert.deepEqual(taglioDi(t), { sx: .25, dx: .25, su: 0, giu: 0 });
  for (const giro of [0, 25, -90]) {
    const senza = riquadroTaglio(t, giro, taglioDi(t)); for (const k of ['x', 'y', 'w', 'h']) circa(senza[k], t.box[k]);
    for (const [h, dx, dy] of [['w', 30, 0], ['e', -45, 12], ['ne', -20, 33], ['sw', -40, -25]]) {
      const m = ritaglia(t, giro, h, dx, dy), n = riquadroTaglio(t, giro, m.taglio);
      for (const k of ['x', 'y', 'w', 'h']) circa(n[k], m.box[k], .5);
    }
  }
});

test('il cerchio stringe il riquadro intorno a sé, e tornando indietro ridà quello di prima', () => {
  const tondo = conProporzione(b, 1); assert.deepEqual(tondo, { x: 200, y: 100, w: 200, h: 200 });
  assert.deepEqual(conProporzione(tondo, 2), b);
  assert.deepEqual(conProporzione({ x: 0, y: 0, w: 90, h: 300 }, 1), { x: 0, y: 105, w: 90, h: 90 });
});

test('la calamita: centro, bordi, e le altre fonti', () => {
  const m = (x, y, altri = []) => calamita({ x, y, w: 200, h: 100 }, altri, 1280, 720, 8);
  assert.deepEqual(m(5, 300), { x: 0, y: 300, guide: { x: 0, y: null } });
  assert.deepEqual(m(537, 306), { x: 540, y: 310, guide: { x: 640, y: 360 } });
  assert.deepEqual(m(1086, 40), { x: 1080, y: 40, guide: { x: 1280, y: null } });
  assert.deepEqual(m(403, 200, [{ x: 100, y: 500, w: 300, h: 60 }]), { x: 400, y: 200, guide: { x: 400, y: null } });
  assert.deepEqual(m(50, 200), { x: 50, y: 200, guide: { x: null, y: null } });
});
