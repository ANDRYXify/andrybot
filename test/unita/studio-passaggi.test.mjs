// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Le transizioni dello Studio, la parte senza schermo: cosa si salva, chi resta
// fermo fra due scene, e come entra ed esce ogni pezzo.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../../src/web/public/js/studio-passaggi.js';
import { normalizza, impronteUsate } from '../../src/web/public/js/studio-modello.js';

const IMP = 'a'.repeat(64), W = 1280, H = 720, p = { x: 100, y: 200, w: 300, h: 100, vis: true };
const fonte = (id, tipo, x, y, w = 100, h = 100, altro = {}) => ({ id, tipo, testo: id, pos: { o: { x, y, w, h, vis: true } }, ...altro });

test('quello che arriva storto torna dentro le misure', () => {
  const x = P.normalizzaPassaggio({ ms: 9e9, forma: 'esplosione', moto: 7, verso: NaN, morbido: -4, tinta: 'red', immagine: { impronta: '../../etc' }, pezzi: { gesto: 'boh', passo: 'x' } });
  assert.deepEqual([x.ms, x.forma, x.moto, x.verso, x.morbido, x.tinta, x.immagine, x.pezzi.gesto, x.pezzi.passo], [5000, 'tutto', 'fermo', 0, 0, '#ffffff', null, 'niente', 120]);
  assert.equal(P.normalizzaGesto({ gesto: 'niente' }), null);
  assert.deepEqual(P.normalizzaPassaggio(P.PRONTE.braci), P.PRONTE.braci, 'normalizzare due volte non cambia niente');
});

test('il documento tiene le tue transizioni, quella della scena e i gesti delle fonti', () => {
  const d = normalizza({
    scene: [{ id: 's1', passaggio: 'p:tuffo', fonti: [{ id: 'f1', tipo: 'testo', testo: 'x', entra: { gesto: 'cade', ms: 700 }, esce: { gesto: '??' } }] }, { id: 's2', passaggio: 'p:mai-vista', fonti: [] }],
    scelte: { transizione: { tipo: 'm:una', ms: 700 }, passaggi: [{ id: 'una', nome: 'La mia', forma: 'immagine', immagine: { impronta: IMP, nome: 'fumo.png' } }, { id: 'una', nome: 'doppia' }, { id: '<b>', nome: 'no' }] },
  });
  assert.deepEqual(d.scene.map((s) => s.passaggio), ['p:tuffo', '']);
  assert.equal(d.scene[0].fonti[0].entra.gesto, 'cade'); assert.equal(d.scene[0].fonti[0].esce, undefined);
  assert.deepEqual(d.scelte.passaggi.map((x) => x.id), ['una']); assert.equal(d.scelte.transizione.tipo, 'm:una');
  assert.ok([...impronteUsate(d)].includes(IMP), 'la pulizia dei file non butta la tua immagine');
  assert.equal(normalizza({ scelte: { transizione: { tipo: 'm:sparita' } } }).scelte.transizione.tipo, 'dissolvenza');
  assert.equal(normalizza({ scelte: { passaggi: Array.from({ length: 60 }, (_, i) => ({ id: 'x' + i })) } }).scelte.passaggi.length, 24);
});

test('ogni andatura parte da 0 e arriva a 1, qualunque cosa le si chieda', () => {
  for (const c of P.CURVE) { assert.equal(P.curva(c, 0), 0, c); assert.equal(P.curva(c, 1), 1, c); assert.equal(P.curva(c, -3), 0); assert.equal(P.curva(c, 9), 1); }
});

test('un pezzo entra da niente al suo posto, ed esce al contrario', () => {
  for (const gesto of P.GESTI) {
    const g = P.normalizzaGesto({ gesto, ritardo: 200, ms: 400 });
    assert.equal(P.posa(g, 100, { p, W, H }), null, gesto + ': prima del suo momento non si vede');
    assert.equal(P.posa(g, 600, { p, W, H }), P.FERMA, gesto + ': alla fine è al suo posto');
    assert.equal(P.posa(g, 100, { p, W, H, esce: true }), P.FERMA, gesto + ': finché non tocca a lui resta');
    assert.equal(P.posa(g, 600, { p, W, H, esce: true }), null, gesto + ': uscito');
  }
});

test('chi scivola parte da fuori lo schermo, da ogni lato', () => {
  for (const verso of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const s = P.posa({ ...P.normalizzaGesto({ gesto: 'scivola', verso, ms: 1000 }), curva: 'lineare' }, 1, { p, W, H }), x = p.x + s.dx, y = p.y + s.dy;
    assert.ok(x + p.w < 5 || x > W - 5 || y + p.h < 5 || y > H - 5, `${verso}°: ${Math.round(x)}, ${Math.round(y)}`);
  }
});

test('il gesto della fonte vince su quello della transizione, e l’uscita sta nella durata', () => {
  const o = P.normalizzaPassaggio({ ms: 400, pezzi: { gesto: 'cresce', dopo: 100, passo: 50 } }), sua = P.normalizzaGesto({ gesto: 'cade', ms: 900 }), lunga = P.normalizzaGesto({ gesto: 'gira', ritardo: 1000, ms: 3000 });
  const s = { fonti: [fonte('a', 'testo', 0, 0), fonte('ov', 'overlay', 0, 0), fonte('b', 'testo', 0, 0, 9, 9, { entra: sua }), fonte('c', 'testo', 0, 0)] }, g = P.gestiEntrata(o, s, 'o');
  assert.deepEqual([...g].map(([k, v]) => [k, v.gesto, v.ritardo]), [['a', 'cresce', 100], ['b', 'cade', 0], ['c', 'cresce', 200]]);
  assert.ok(Math.abs(P.fineGesto(P.gestoDi({ esce: lunga }, 0, o, true)) - 400) < 1, 'chi esce ha finito quando la scena vecchia non c’è più');
});

test('resta chi è in tutte e due le scene, ma solo se niente gli passa davanti', () => {
  const cam = (id, x) => fonte(id, 'webcam', x, 0), sotto = (id) => fonte(id, 'testo', 0, 0, 900, 900), chi = (a, b) => P.chiResta({ fonti: a }, { fonti: b }, 'o').map((c) => c.da.id + c.a.id);
  assert.deepEqual(chi([sotto('g'), cam('1', 0)], [sotto('h'), cam('2', 500)]), ['12']);
  assert.deepEqual(chi([cam('1', 0), sotto('g')], [sotto('h'), cam('2', 500)]), [], 'coperta da un altro pezzo: se restasse gli salterebbe sopra');
  const scambio = (x) => chi([cam('1', 0), fonte('v', 'schermo', x, 0)], [fonte('w', 'schermo', x, 0), cam('2', 0)]).length;
  assert.equal(scambio(50), 0, 'si coprono e si scambiano l’ordine: nessuna delle due può restare');
  assert.equal(scambio(500), 1, 'lontane, ma nel tragitto una passerebbe dalla parte sbagliata: ne resta una');
  const m = P.fraDue({ x: 0, y: 0, w: 100, h: 100 }, { x: 200, y: 40, w: 300, h: 50 }, .5);
  assert.deepEqual([m.x, m.y, m.w, m.h], [100, 20, 200, 75]);
});

test('le animazioni continue si richiudono: a ogni giro sono dov’erano', () => {
  for (const tipo of P.VIVE) {
    const a = P.normalizzaViva({ tipo, forza: 1, ms: 2000 }), x = P.posaViva(a, 700, p), y = P.posaViva(a, 2700, p);
    for (const k of Object.keys(x)) assert.ok(Math.abs(x[k] - y[k]) < 1e-6, tipo + ' ' + k);
  }
  assert.equal(P.normalizzaViva({ tipo: 'vola' }), null); assert.equal(P.unisci(null, P.FERMA), null, 'chi non è ancora entrato non compare perché si anima');
});

test('i posti salvati restano dentro le misure, e al massimo otto', () => {
  const d = normalizza({ scene: [{ fonti: [{ id: 'f1', tipo: 'testo', testo: 'x', posti: [{ id: 'a', nome: 'Qui', o: { x: 9e9, y: 0, w: 100, h: 100 }, v: { x: 0, y: 0, w: 100, h: 100 } }, { id: 'b', o: 'x' }, ...Array.from({ length: 20 }, (_, i) => ({ id: 'z' + i, o: { x: 0, y: 0, w: 50, h: 50 }, v: { x: 0, y: 0, w: 50, h: 50 } }))] }, { id: 'ov', tipo: 'overlay', viva: { tipo: 'gira' } }] }] }), [f, ov] = d.scene[0].fonti;
  assert.equal(f.posti.length, 8); assert.ok(f.posti[0].o.x < 1280); assert.equal(f.posti[0].o.vis, undefined); assert.equal(ov.viva, undefined);
  assert.deepEqual(normalizza(d).scene[0].fonti[0].posti, f.posti);
});

test('ogni pronta esiste davvero e si può scegliere', () => {
  for (const k of Object.keys(P.PRONTE)) { assert.ok(P.valida('p:' + k)); assert.equal(P.risolvi('p:' + k), P.PRONTE[k]); }
  assert.equal(P.risolvi('taglio'), null); assert.equal(P.valida('p:constructor'), false); assert.equal(P.risolvi('m:sparita'), P.PRONTE.dissolvenza);
});

test('le tappe: si normalizzano, si sommano, e in ogni istante si sa a che punto si è', () => {
  const o = P.normalizzaPassaggio({ ms: 400, tappe: [{ sosta: 300, testo: '{scena}', poi: { ms: 500, effetto: 'vetro' } }, { sosta: 0, fondo: 'rosso', poi: { ms: 200, effetto: 'inventato' } }] });
  assert.deepEqual([o.tappe[1].fondo, o.tappe[1].poi.effetto, P.durataTutta(o), P.ultimoTratto(o)], ['#ba007a', '', 1400, 1200]);
  assert.deepEqual([0, 200, 399, 500, 700, 950, 1300, 1400, 9e9].map((ms) => { const d = P.dove(o, ms); return [d.i, Math.round(d.t * 100) / 100]; }), [[0, 0], [0, .5], [0, 1], [0, 1], [1, 0], [1, .5], [2, .5], [2, 1], [2, 1]]);
  assert.equal(P.normalizzaPassaggio({ tappe: Array(9).fill({}) }).tappe.length, P.TAPPE);
  for (const [k, x] of Object.entries(P.PRONTE)) assert.deepEqual(P.normalizzaPassaggio(x), x, k + ': normalizzare due volte non cambia niente');
});

test('la strada disegnata a mano resta dentro lo schermo e non pesa', () => {
  const o = P.normalizzaPassaggio({ effetto: 'mano', traccia: [[-3, 2], ['x', 1], [.5, .123456], null, ...Array.from({ length: 500 }, (_, i) => [i / 500, .5])] });
  assert.ok(o.traccia.length <= P.PUNTI && o.traccia.every((q) => q.length === 2 && q.every((v) => v >= 0 && v <= 1 && Math.round(v * 1000) === v * 1000 || Number.isFinite(v))));
  const piena = { effetto: 'mano', traccia: Array.from({ length: P.PUNTI }, (_, i) => [i / 79, .123]) }, tutte = P.normalizzaMie(Array.from({ length: 24 }, (_, i) => ({ id: 'x' + i, ...piena, tappe: Array(P.TAPPE).fill({ testo: 'a'.repeat(60), poi: piena }) })), 24);
  assert.ok(JSON.stringify(tutte).length < 200000, 'ventiquattro transizioni al massimo di tutto stanno nel documento: ' + JSON.stringify(tutte).length);
});

test('le immagini delle tappe contano fra quelle in uso', () => {
  const im = (c) => ({ impronta: c.repeat(64), nome: c }), d = normalizza({ scelte: { passaggi: [{ id: 'una', tappe: [{ immagine: im('b'), poi: { forma: 'immagine', immagine: im('c') } }] }] } }), usate = [...impronteUsate(d)];
  assert.ok(usate.includes('b'.repeat(64)) && usate.includes('c'.repeat(64)));
});
