// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il collaudo del server, un controllo alla volta (scripts/collauda.mjs): chi
// cade si ripete da solo una volta, e chi cade due volte lascia il suo nome.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { collauda, nome, passi, perche } from '../../scripts/collauda.mjs';

const { scripts } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
// Ogni comando ha la sua fila di uscite: 0 passa, 1 cade.
const finto = (esiti, uscita = '') => {
  const lanciati = [];
  return { lanciati, di: () => {}, gira: async (c) => { lanciati.push(c); return { codice: esiti[c]?.shift() ?? 0, uscita }; } };
};

test('i controlli sono tutti quelli di «npm run cancelli», nello stesso ordine', () => {
  const lista = passi('cancelli', scripts);
  assert.equal(lista.length, scripts.cancelli.split('&&').filter((x) => /\bscripts\/[\w-]+\.mjs/.test(x)).length);
  let da = 0;
  for (const c of lista) { const i = scripts.cancelli.indexOf(c, da); assert.ok(i >= da, c); da = i + c.length; }
  assert.deepEqual(passi('prove', scripts), ['npm test --silent']);
  assert.deepEqual(passi('cancelli', {}), []);
});

test('chi cade una volta sola non ferma niente, e gli altri girano una volta', async () => {
  const f = finto({ b: [1, 0] });
  assert.equal(await collauda(['a', 'b', 'c'], f), null);
  assert.deepEqual(f.lanciati, ['a', 'b', 'b', 'c']);
});

test('chi cade due volte ferma tutto col suo nome e la promessa rotta', async () => {
  const c = 'node scripts/verifica-orologio.mjs --selftest', f = finto({ [c]: [1, 1] }, '  ✓ una\n  ✗ la   diretta continua\n  ✗ altra\n');
  assert.deepEqual(await collauda(['a', c, 'z'], f), { caduto: 'verifica-orologio.mjs --selftest', perche: 'la diretta continua' });
  assert.deepEqual(f.lanciati, ['a', c, c], 'dopo un rosso vero non si va avanti');
});

test('la promessa rotta si legge anche dalle prove, e se non c\'e\' non si inventa', () => {
  assert.equal(perche('ok 1 - bene\n    not ok 1 - interna\nnot ok 2 - il conto torna\n'), 'il conto torna');
  assert.equal(perche('Error: boh'), '');
  assert.equal(perche('✗ ' + 'a'.repeat(400)).length, 160);
  assert.equal(nome('npm test --silent'), 'le prove');
});
