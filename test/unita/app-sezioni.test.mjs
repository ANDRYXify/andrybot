// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { disponi, quanteColonne } from '../../src/web/public/js/app-bacheca.js';
import { angoloVicino, cartaDavanti, ceAltro, contaPassi, dopoDiSolito } from '../../src/web/public/js/app-guscio.js';

const cammina = (giri) => giri.reduce((p, [da, a]) => contaPassi(p, da, a), {});

test('la prossima scheda si propone solo quando è davvero un\'abitudine', () => {
  assert.equal(dopoDiSolito({}, 'stato'), '');
  assert.equal(dopoDiSolito(cammina([['stato', 'sondaggi'], ['stato', 'sondaggi']]), 'stato'), '', 'due volte non bastano');
  const tre = cammina(Array(3).fill(['stato', 'sondaggi']));
  assert.equal(dopoDiSolito(tre, 'stato'), 'sondaggi');
  assert.equal(dopoDiSolito(tre, 'sondaggi'), '', 'vale solo da dove ci vai');
  const sparsi = cammina(['moduli', 'giochi', 'alert', 'clip', 'qr'].flatMap((x) => Array(3).fill(['stato', x])));
  assert.equal(dopoDiSolito(sparsi, 'stato'), '', 'se vai dappertutto non c\'è un\'abitudine');
});

test('un\'abitudine nuova prende il posto di quella vecchia', () => {
  let p = cammina(Array(60).fill(['stato', 'moduli']));
  for (let i = 0; i < 45; i++) p = contaPassi(p, 'stato', 'alert');
  assert.equal(dopoDiSolito(p, 'stato'), 'alert');
  assert.ok(Object.values(p.stato).reduce((a, b) => a + b, 0) <= 61, 'e i conti non crescono all\'infinito');
});

test('restare fermi, o arrivare la prima volta, non conta', () => {
  assert.deepEqual(contaPassi({}, '', 'stato'), {});
  assert.deepEqual(contaPassi({}, 'stato', 'stato'), {});
  const prima = {}; contaPassi(prima, 'stato', 'moduli');
  assert.deepEqual(prima, {}, 'i conti di prima non si toccano');
});

test('il menu dice da che parte ci sono altre voci', () => {
  assert.deepEqual(ceAltro(0, 480, 480), { su: false, giu: false }, 'ci stanno tutte');
  assert.deepEqual(ceAltro(0, 400, 480), { su: false, giu: true });
  assert.deepEqual(ceAltro(40, 400, 480), { su: true, giu: true });
  assert.deepEqual(ceAltro(79.5, 400, 480), { su: true, giu: false }, 'in fondo, anche col mezzo pixel degli schermi densi');
});

test('le colonne seguono lo spazio, e mai più dei riquadri', () => {
  assert.equal(quanteColonne(900, 6), 1);
  assert.equal(quanteColonne(1100, 6), 2);
  assert.equal(quanteColonne(2300, 6), 3);
  assert.equal(quanteColonne(2300, 2), 2);
  assert.equal(quanteColonne(2300, 1), 1);
});

test('i riquadri si impilano nella colonna più corta senza mai sovrapporsi', () => {
  const pezzi = [300, 100, 100, 0, 250].map((alto) => ({ alto })), posti = disponi(pezzi, 2);
  assert.deepEqual(posti.map((x) => x.col), [1, 2, 2, 0, 2]);
  assert.deepEqual(posti.map((x) => x.y), [0, 0, 118, 0, 236]);
  const lista = disponi([{ alto: 300 }, { alto: 100 }, { alto: 500, intera: true }, { alto: 50 }], 2);
  assert.deepEqual(lista.map((x) => x.y), [0, 0, 318, 836], 'uno largo quanto la pagina va sotto a tutti');
});

test('aprire un riquadro sposta solo quelli della sua colonna', () => {
  const pezzi = [300, 100, 100, 250].map((alto) => ({ alto })), prima = disponi(pezzi, 2);
  const dopo = disponi(pezzi.map((x, i) => (i === 1 ? { alto: 900 } : x)), 2, prima.map((x) => x.col));
  assert.deepEqual(dopo.map((x) => x.col), prima.map((x) => x.col));
  assert.equal(dopo[0].y, prima[0].y);
});

test('il riquadro della diretta si ferma nell\'angolo più vicino', () => {
  assert.equal(angoloVicino(100, 100, 1440, 900), 'su-sx');
  assert.equal(angoloVicino(1300, 100, 1440, 900), 'su-dx');
  assert.equal(angoloVicino(100, 800, 1440, 900), 'giu-sx');
  assert.equal(angoloVicino(721, 451, 1440, 900), 'giu-dx');
});

test('ogni voce del menù «Vai» apre una scheda che esiste', () => {
  const leggi = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8'), app = leggi('app/principale.js'), pannello = leggi('src/web/public/app.js');
  const riga = app.slice(app.indexOf('...Object.entries({ studio:'), app.indexOf("voce(n, 'vai:' + k)")), voci = [...riga.matchAll(/[{,] (\w+): (?:L\(|')/g)].map((m) => m[1]);
  const gruppi = pannello.slice(pannello.indexOf('const GRUPPI = ['), pannello.indexOf('\n];', pannello.indexOf('const GRUPPI = [')));
  assert.ok(voci.length >= 8 && voci[0] === 'studio', voci.join());
  for (const v of voci) assert.ok(gruppi.includes(`['${v}',`), v);
});

test('l\'indice accende la carta che si sta leggendo, e in fondo l\'ultima', () => {
  assert.equal(cartaDavanti([90, 700, 1400], 250, false), 0);
  assert.equal(cartaDavanti([-600, 200, 900], 250, false), 1);
  assert.equal(cartaDavanti([-900, -300, 500], 250, true), 2, 'in fondo vince l\'ultima, anche se e\' bassa');
  assert.equal(cartaDavanti([400, 800], 250, false), 0, 'sopra la prima resta la prima');
});
