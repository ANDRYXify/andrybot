// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il profilo Instagram di SocialBot: lo stesso indirizzo in ogni piede e nei dati per i motori di ricerca.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INSTAGRAM } from '../../src/web/guide.js';
import { guscioVetrina } from '../../src/web/vetrina-vista.js';

const INDEX = readFileSync(new URL('../../src/web/public/index.html', import.meta.url), 'utf8');

test('il piede della home porta a Instagram, uguale nelle tre lingue', () => {
  for (const l of ['it', 'en', 'es']) {
    const h = guscioVetrina(INDEX, l);
    const pie = h.match(/<footer class="pie">[\s\S]*?<\/footer>/)[0];
    assert.deepEqual([...pie.matchAll(/href="(https:\/\/[^"]*instagram[^"]*)"/g)].map((m) => m[1]), [INSTAGRAM], l);
    assert.ok(h.includes(`"${INSTAGRAM}"`), `${l}: anche in sameAs`);
  }
});

test('e quello delle guide pure', () => {
  assert.match(readFileSync(new URL('../../src/web/guide.js', import.meta.url), 'utf8'), /<a href="\$\{INSTAGRAM\}" rel="noopener">Instagram<\/a>\n<\/div><\/footer>/);
});
