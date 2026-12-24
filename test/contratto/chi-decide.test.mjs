// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// DOVE ARRIVANO I SOLDI LO DECIDE CHI HA IL CANALE. Un moderatore salva le
// impostazioni dalla stessa porta del proprietario: le donazioni no, da nessuna
// delle tre strade (salvare, caricare un file, tornare indietro).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEL_PROPRIETARIO, salvabile, ripristinabile } from '../../src/web/chi-decide.js';

const SRV = readFileSync(new URL('../../src/web/server.js', import.meta.url), 'utf8');
const APP = readFileSync(new URL('../../src/web/public/app.js', import.meta.url), 'utf8');
const mod = { proprietario: false }, prop = { proprietario: true };

test('un moderatore non cambia le donazioni, chi ha il canale si\'', () => {
  assert.equal(salvabile({ donazioni: { link: 'https://altro.example' } }, mod), false);
  assert.equal(salvabile({ donazioni: null }, mod), false, 'nemmeno svuotarle');
  assert.equal(salvabile({ benvenuto: 'ciao' }, mod), true, 'il resto resta suo');
  const b = { donazioni: { link: 'x' } };
  assert.equal(salvabile(b, prop), true);
  assert.ok(b.donazioni, 'e a lui non si toglie niente');
});

test('da un file il moderatore prende il resto; tornando indietro le donazioni restano quelle di adesso', () => {
  const b = { donazioni: { link: 'x' }, benvenuto: 'ciao' };
  assert.equal(salvabile(b, { ...mod, come: 'importato' }), true);
  assert.deepEqual(b, { benvenuto: 'ciao' });
  assert.deepEqual(ripristinabile({ donazioni: { link: 'vecchio' }, a: 1 }, { donazioni: { link: 'mio' }, a: 2 }, mod), { donazioni: { link: 'mio' }, a: 1 });
  assert.deepEqual(ripristinabile({ donazioni: { link: 'vecchio' }, a: 1 }, { a: 2 }, mod), { a: 1 });
  assert.equal(ripristinabile({ donazioni: { link: 'vecchio' } }, {}, prop).donazioni.link, 'vecchio');
});

test('il server passa da qui, e il pannello di un moderatore non lo offre', () => {
  const corpo = SRV.slice(SRV.indexOf('salvabile(b, '), SRV.indexOf('salvabile(b, ') + 300);
  assert.match(corpo, /proprietario: isOwner\(req\), come: req\.comeImpostazioni/);
  assert.ok(SRV.indexOf('salvabile(b, ') < SRV.indexOf('out.donazioni = '), 'prima di scrivere');
  assert.match(SRV, /ripristinabile\(storiaImp\.comeEra\(.*proprietario: isOwner\(req\)/);
  assert.equal([...SRV.matchAll(/out\.donazioni = /g)].length, 1, 'una porta sola le scrive');
  assert.match(APP.slice(APP.indexOf('function pannelloDonazioni()'), APP.indexOf('function pannelloDonazioni()') + 120), /ruolo === 'moderatore'/);
  assert.deepEqual(DEL_PROPRIETARIO, ['donazioni']);
});
