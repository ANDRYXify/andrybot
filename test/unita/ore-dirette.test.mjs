// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ORA CON MENO DIRETTE (src/ore-dirette.js): la legge aggiorna.sh quando la
// versione nuova aspetta da piu' del tetto. Un'ora mai vista non e' «quieta»,
// a parita' vince la prima, e il file guasto non ferma niente.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as O from '../../src/ore-dirette.js';

const ALLE = (h, giorno = 0) => Date.UTC(2026, 11, 1 + giorno, h, 0, 0);

test('la quieta e\' l\'ora con la media piu\' bassa fra quelle viste, non una mai vista', () => {
  let st = O.vuoto();
  for (let g = 0; g < 7; g++) {
    st = O.campiona(st, 5, ALLE(21, g));
    st = O.campiona(st, 1, ALLE(3, g));
    st = O.campiona(st, 2, ALLE(9, g));
  }
  const q = O.quieta(st);
  assert.equal(q.quieta, 3);
  assert.equal(q.medie[0], null, 'mezzanotte non e\' mai stata vista: niente voto');
  assert.ok(q.medie[21] > q.medie[9] && q.medie[9] > q.medie[3]);
});

test('senza dati la quieta e\' quella di base; a parita\' vince la prima ora del giorno', () => {
  assert.equal(O.quieta(O.vuoto()).quieta, O.QUIETA_DI_BASE);
  let st = O.vuoto();
  st = O.campiona(st, 0, ALLE(14));
  st = O.campiona(st, 0, ALLE(6));
  assert.equal(O.quieta(st).quieta, 6);
});

test('conta di piu\' il recente: un\'ora che e\' cambiata smette di essere la quieta', () => {
  let st = O.vuoto();
  for (let g = 0; g < 30; g++) { st = O.campiona(st, 0, ALLE(4, g)); st = O.campiona(st, 3, ALLE(10, g)); }
  assert.equal(O.quieta(st).quieta, 4);
  for (let i = 0; i < 400; i++) { st = O.campiona(st, 6, ALLE(4, 31 + i)); st = O.campiona(st, 1, ALLE(10, 31 + i)); }
  assert.equal(O.quieta(st).quieta, 10);
});

test('il giro scrive il file che legge aggiorna.sh, e un file guasto si ricomincia da zero', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ore-dirette-'));
  try {
    writeFileSync(join(dir, '.ore-dirette'), '{guasto');
    assert.equal(O.giro({ dataDir: dir, canali: () => ['a', 'b'], ora: ALLE(17) }), 17);
    const d = JSON.parse(readFileSync(join(dir, '.ore-dirette'), 'utf8'));
    assert.equal(d.quieta, 17);
    assert.equal(d.medie[17], 2);
    const riga = readFileSync(join(dir, '.ore-dirette'), 'utf8');
    assert.match(riga, /"quieta":17[,}]/, 'aggiorna.sh legge «"quieta":<ora>» con sed');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
