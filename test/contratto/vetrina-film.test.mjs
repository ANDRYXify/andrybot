// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { vetrinaHtml, LINGUE, FILE_FILM } from '../../src/web/vetrina-vista.js';
import { creaGuscio } from '../../src/web/vetrina.js';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '../..'), PUB = join(RAD, 'src/web/public');

test('il film in home: ogni file citato c\'è, pesa il giusto e si apre anche a chi non è iscritto', () => {
  const guscio = creaGuscio(PUB);
  assert.match(readFileSync(join(RAD, 'src/web/server.js'), 'utf8'), /for \(const f of FILE_FILM\) guscio\.risorsa\(f\)/);
  for (const f of FILE_FILM) guscio.risorsa(f);
  for (const l of LINGUE) {
    const citati = [...new Set(vetrinaHtml(l).match(/\/img\/versione\/[\w.-]+/g))];
    assert.deepEqual(citati.sort(), FILE_FILM.map((f) => '/' + f).sort());
    for (const f of citati) {
      assert.ok(guscio.aperto(f), `${f} è chiuso a chi arriva`);
      const peso = statSync(join(PUB, f)).size;
      assert.ok(peso > 5000 && peso < (f.endsWith('.mp4') ? 18e6 : 120e3), `${f} pesa ${peso}`);
    }
  }
});

test('il video non si scarica finché non lo si chiede', () => {
  const h = vetrinaHtml('it'), a = h.match(/<a class="vt-film-qui"[^>]*>/)[0];
  assert.match(a, /rel="nofollow"/);
  assert.ok(!/<video|autoplay/.test(h));
  assert.match(h.slice(h.indexOf(a)), /<img src="\/img\/versione\/film-larga\.webp"[^>]*loading="lazy"/);
});
