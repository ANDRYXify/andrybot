// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il bot non dice due volte la stessa frase, nemmeno cortissima: «ti leggo!»
// due volte di fila alla stessa persona sembrava un disco rotto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('brain-ripeti-');
test.after(() => casa.pulisci());
const { memory } = await import('../../src/db.js');
const { Brain } = await import('../../src/ai/brain.js');
const b = Object.create(Brain.prototype);

test('una frase identica già detta non passa, anche di due parole', () => {
  memory.logMessage('canale', 'bot', 'Bot', 'ti leggo!', true);
  assert.equal(b._eAutoRipetizione('canale', 'Ti leggo!'), true);
  assert.equal(b._eAutoRipetizione('canale', 'ti sento'), false, 'una frase corta diversa passa');
  assert.equal(b._eAutoRipetizione('altro', 'ti leggo!'), false, 'vale per canale');
  memory.logMessage('canale', 'luca', 'Luca', 'ciao a tutti', false);
  assert.equal(b._eAutoRipetizione('canale', 'ciao a tutti'), false, 'conta solo quello che ha detto il bot');
});
