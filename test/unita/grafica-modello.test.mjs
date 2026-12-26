// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL TAVOLO (docs/GRAFICA-TAVOLO.md): le garanzie del capitolo 2, provate su
// tanti livelli a tutti i giri, non sull'esempio comodo.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/web/public/js/grafica-modello.js';

const IMP = 'a'.repeat(64);
const forma = (o = {}) => ({ tipo: 'forma', forma: 'rettangolo', riempi: '#ff0000', x: 200, y: 200, w: 100, h: 60, ...o });
const vicino = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('qualunque cosa entri, esce un documento valido e sempre lo stesso', () => {
  for (const d of [null, 3, {}, { w: -4, h: 1e9, livelli: 'no' }, { livelli: [null, { tipo: 'boh' }, { tipo: 'immagine', img: '../../x' }, { tipo: 'testo', corpo: 'grande', x: NaN, colore: 'red;}' }] }]) {
    const n = G.normalizza(d);
    assert.ok(n.w >= 16 && n.w <= 8000 && n.h >= 16 && n.h <= 8000);
    for (const l of n.livelli) for (const k of ['x', 'y', 'w', 'h', 'giro', 'opaco']) assert.ok(Number.isFinite(l[k]), k);
    assert.deepEqual(G.normalizza(n), n);
  }
  const doppi = G.normalizza({ livelli: [forma({ id: 'uno' }), forma({ id: 'uno' })] });
  assert.equal(new Set(doppi.livelli.map((l) => l.id)).size, 2);
});

test('tirare una maniglia lascia ferma quella opposta, a ogni giro', () => {
  for (let giro = 0; giro < 360; giro += 17) for (const m of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1], [-1, 0]]) for (const libero of [false, true]) {
    const l = { x: 300, y: 250, w: 180, h: 90, giro };
    const punto = (q, [a, b]) => { const c = Math.cos(giro * Math.PI / 180), s = Math.sin(giro * Math.PI / 180), x = a * q.w / 2, y = b * q.h / 2; return [q.x + x * c - y * s, q.y + x * s + y * c]; };
    const op = [-m[0], -m[1]], prima = punto(l, op), n = { ...l, ...G.tira(l, m, 477, 91, { libero }) }, dopo = punto(n, op);
    vicino(prima[0], dopo[0]); vicino(prima[1], dopo[1]);
    assert.ok(n.w >= 2 && n.h >= 2);
    if (m[0] && m[1] && !libero) vicino(n.w / n.h, 2);
  }
});

test('tirare fino al punto in cui sta già la maniglia non cambia niente', () => {
  const l = { x: 300, y: 250, w: 180, h: 90, giro: 33 }, [, , c] = G.angoli(l), n = G.tira(l, [1, 1], ...c);
  for (const k of ['x', 'y', 'w', 'h']) vicino(n[k], l[k]);
});

test('cambiare formato: niente si tocca se non si toccava, e chi era dentro resta dentro', () => {
  const livelli = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) livelli.push(forma({ x: 140 + c * 260, y: 120 + r * 220, w: 200 - r * 12, h: 150 - c * 20 }));
  const d = G.normalizza({ w: 1080, h: 1350, livelli });
  const tocca = (a, b) => a.x < b.x + b.w - 1e-6 && b.x < a.x + a.w - 1e-6 && a.y < b.y + b.h - 1e-6 && b.y < a.y + a.h - 1e-6;
  for (const [nome, [w, h]] of Object.entries(G.FORMATI)) {
    const b = G.adatta(d, w, h).livelli.map((l) => G.scatola([l]));
    b.forEach((q, i) => {
      assert.ok(q.x >= -1e-6 && q.y >= -1e-6 && q.x + q.w <= w + 1e-6 && q.y + q.h <= h + 1e-6, `${nome}: fuori`);
      for (let j = 0; j < i; j++) assert.ok(!tocca(q, b[j]), `${nome}: ${i} su ${j}`);
    });
  }
});

test('cambiare formato: il fondo copre, la fascia si allunga, un gruppo resta unito', () => {
  const d = G.normalizza({ w: 1080, h: 1080, livelli: [
    { tipo: 'immagine', img: IMP, x: 540, y: 540, w: 1080, h: 1080 }, forma({ x: 540, y: 1000, w: 1080, h: 160 }),
    forma({ x: 230, y: 300, gruppo: 'g' }), forma({ x: 870, y: 520, gruppo: 'g' })] });
  for (const [w, h] of Object.values(G.FORMATI)) {
    const [f, fascia, a, b] = G.adatta(d, w, h).livelli, q = G.scatola([f]), k = Math.min(w, h) / 1080;
    assert.ok(q.x <= 1e-6 && q.y <= 1e-6 && q.x + q.w >= w - 1e-6 && q.y + q.h >= h - 1e-6);
    vicino(f.w, f.h); vicino(fascia.w, w); vicino(fascia.x, w / 2);
    vicino(b.x - a.x, 640 * k); vicino(b.y - a.y, 220 * k);
  }
});

test('cambiare formato: quello che si tocca è una cosa sola, e resta com’era', () => {
  const d = G.normalizza({ w: 1080, h: 1350, livelli: [
    forma({ id: 'biglietto', x: 540, y: 1180, w: 620, h: 170 }), forma({ id: 'ora', x: 462, y: 1178, w: 400, h: 118 }), forma({ id: 'coda', x: 728, y: 1186, w: 88, h: 46 }),
    forma({ id: 'accanto', x: 865, y: 1180, w: 20, h: 100 }), forma({ id: 'sola', x: 90, y: 90, w: 60, h: 60 })] });
  assert.deepEqual(G.famiglie(d).map((f) => f.ids.length).sort(), [1, 4]);
  for (const [w, h] of Object.values(G.FORMATI)) {
    const k = Math.min(w / 1080, h / 1350), n = G.adatta(d, w, h), a = G.prendi(n, 'biglietto');
    for (const id of ['ora', 'coda', 'accanto']) { const q = G.prendi(n, id), v = G.prendi(d, id); vicino(q.x - a.x, (v.x - 540) * k); vicino(q.y - a.y, (v.y - 1180) * k); }
  }
});

test('la foto si allarga senza deformarsi: cambia il taglio, non la faccia', () => {
  const foto = (o) => G.normalizzaLivello({ tipo: 'immagine', img: 'faccia', x: 0, y: 0, w: 300, h: 300, ...o });
  for (const [iw, ih] of [[600, 600], [1600, 900], [400, 1200]]) for (const [w, h] of [[300, 300], [900, 120], [90, 700]]) {
    const l = foto({ w, h }), { taglio: t } = G.ricorta(l, iw, ih);
    vicino(t.w * iw / (t.h * ih), w / h); assert.ok(t.x >= 0 && t.y >= 0 && t.x + t.w <= 1 + 1e-9 && t.y + t.h <= 1 + 1e-9);
  }
  let l = foto({ taglio: { x: .25, y: .25, w: .5, h: .5 } });
  l = { ...l, ...G.inquadra(l, 600, 600, { dx: 150 }) }; vicino(l.taglio.x, 0); vicino(l.taglio.w, .5);
  l = { ...l, ...G.inquadra(l, 600, 600, { zoom: .01 }) }; vicino(l.taglio.w, 1); vicino(l.taglio.x, 0);
});

test('annulla e rifai tornano allo stesso documento; un trascinamento è un passo solo', () => {
  const d0 = G.normalizza({ livelli: [forma({ id: 'aa' })] }), s = G.creaStoria(d0), foto = JSON.stringify(d0);
  for (let i = 1; i <= 30; i++) s.metti(G.cambia(s.ora(), 'aa', { x: 200 + i }), 'trascina');
  s.chiudi(); const d1 = s.ora(); s.metti(G.togli(d1, 'aa'));
  assert.equal(s.annulla(), d1); assert.equal(s.annulla(), d0); assert.equal(JSON.stringify(d0), foto);
  assert.equal(s.annulla(), d0); assert.equal(s.rifai(), d1); assert.deepEqual(s.puo(), { annulla: true, rifai: true });
  s.metti(G.aggiungi(s.ora(), forma())); assert.equal(s.puo().rifai, false);
});

test('la calamita porta sulla linea più vicina, e lontano non tira', () => {
  const d = { w: 1000, h: 1000 }, r = G.calamita({ x: 446, y: 100, w: 100, h: 50 }, d, [], 6);
  assert.equal(r.dx, 4); assert.equal(r.dy, 0); assert.deepEqual(r.guide, [['x', 500]]);
  assert.equal(G.calamita({ x: 300, y: 300, w: 10, h: 10 }, d, [], 6).guide.length, 0);
  assert.equal(G.calamita({ x: 303, y: 700, w: 20, h: 40 }, d, [{ x: 300, y: 100, w: 90, h: 90 }], 6).dx, -3);
});

test('ordine, copie, gruppi, allineamento e distribuzione', () => {
  let d = G.normalizza({ w: 1000, h: 1000, livelli: ['aa', 'bb', 'cc', 'dd'].map((id, i) => forma({ id, x: [100, 180, 700, 900][i], gruppo: i < 2 ? 'g' : null })) });
  const nomi = (x) => x.livelli.map((l) => l.id).join('');
  assert.equal(nomi(G.ordina(d, ['aa', 'bb'], 'su')), 'ccaabbdd'); assert.equal(nomi(G.ordina(d, ['dd'], 'giu')), 'aabbddcc');
  assert.equal(nomi(G.ordina(d, ['aa'], 'cima')), 'bbccddaa'); assert.equal(nomi(G.ordina(d, ['dd'], 'su')), 'aabbccdd'); assert.equal(nomi(G.sposta(d, 'aa', 2)), 'bbccaadd');
  assert.deepEqual(G.conGruppi(d, ['aa']), ['aa', 'bb']);
  const [c, ids] = G.copia(d, ['aa', 'bb']); assert.equal(c.livelli.length, 6); assert.equal(new Set(c.livelli.map((l) => l.id)).size, 6);
  assert.equal(G.prendi(c, ids[0]).gruppo, G.prendi(c, ids[1]).gruppo); assert.notEqual(G.prendi(c, ids[0]).gruppo, 'g');
  d = G.distribuisci(d, ['aa', 'bb', 'cc', 'dd'], 'x'); const x = d.livelli.map((l) => l.x);
  vicino(x[1] - x[0], x[2] - x[1]); vicino(x[3], 900); assert.equal(x[0], 100);
  assert.equal(G.prendi(G.allineaA(d, ['cc'], 'centro'), 'cc').x, 500);
});

test('si prende quello che sta sopra, il fondo solo se non c’è altro', () => {
  const d = G.normalizza({ w: 1000, h: 1000, livelli: [forma({ id: 'giu', x: 200 }), forma({ id: 'su2', x: 220 }), forma({ id: 'velo', x: 500, y: 500, w: 1000, h: 1000 })] });
  assert.equal(G.sotto(d, 210, 200).id, 'su2'); assert.equal(G.sotto(d, 800, 800).id, 'velo');
  assert.equal(G.sotto(G.cambia(d, 'su2', { fermo: true }), 210, 200).id, 'giu');
});

test('da largo ad alto: quello che stava di fianco si impila e cresce, senza uscire dal foglio', () => {
  const d = G.normalizza({ v: 1, w: 1280, h: 720, livelli: [
    { id: 'scoppio', tipo: 'forma', forma: 'scoppio', x: 940, y: 380, w: 700, h: 700, fondo: '#000000' },
    { id: 'faccia', tipo: 'immagine', x: 940, y: 390, w: 520, h: 520, img: 'faccia' },
    { id: 'titolo', tipo: 'testo', testo: 'NON DOVEVO', x: 330, y: 360, w: 560, h: 560, corpo: 180 },
  ] });
  const n = G.adatta(d, 1080, 1920), di = (id) => n.livelli.find((l) => l.id === id);
  const titolo = G.scatola([di('titolo')]), faccia = G.scatola([di('faccia')]);
  assert.ok(titolo.y + titolo.h <= faccia.y, 'il titolo sta sopra la foto');
  assert.ok(faccia.w > 520 * 1080 / 1280, 'la foto è più grande che rimpicciolendo tutto in fila');
  assert.ok(Math.abs(di('faccia').x - di('scoppio').x) < 1, 'foto e scoppio restano insieme');
  for (const b of [titolo, faccia]) assert.ok(b.x >= 0 && b.x + b.w <= 1080 && b.y >= 0 && b.y + b.h <= 1920);
  assert.equal(G.impila(d, 1080, 1080), null, 'verso il quadrato resta di fianco');
});
