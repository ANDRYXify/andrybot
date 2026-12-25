// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { angoloVicino, cartaDavanti, contaPassi, dopoDiSolito, quanteEntrano } from '../../src/web/public/js/app-guscio.js';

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

test('quante voci entrano nella barra, lasciando il posto ad «Altro» solo se serve', () => {
  assert.equal(quanteEntrano(480, 10, 48), 10);
  assert.equal(quanteEntrano(479, 10, 48), 8, 'una riga è per «Altro»');
  assert.equal(quanteEntrano(40, 10, 48), 0);
  assert.equal(quanteEntrano(500, 0, 48), 0);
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
