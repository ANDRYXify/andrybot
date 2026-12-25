// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// UNA VERSIONE GRANDE: prima la vede solo chi gestisce il sito, poi tutti, da
// sola, quando arriva la sua data (src/features/uscita.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-uscita-');
const { creaUscita, VERSIONE } = await import('../../src/features/uscita.js');
const novita = await import('../../src/web/novita.js');
const { vetrinaHtml } = await import('../../src/web/vetrina-vista.js');
test.after(() => casa.pulisci());

const ORA = Date.UTC(2026, 11, 26, 8), V = { nome: '1.0', app: '1.0.0', raccontoFino: ORA + 1e9 };
const suo = (settings = {}, requested_at = ORA - 1e9) => ({ requested_at, settings });

test('in prova la vede solo chi gestisce il sito, e passata la data tutti', () => {
  const prova = creaUscita({ ...V, esce: 0 }), fuori = creaUscita({ ...V, esce: ORA });
  assert.equal(prova.daMostrare(suo(), { ora: ORA }), ''); assert.equal(prova.daMostrare(suo(), { admin: true, ora: ORA }), '1.0');
  assert.equal(fuori.aperta(ORA - 1), false); assert.equal(fuori.daMostrare(suo(), { ora: ORA - 1 }), '');
  assert.equal(fuori.aperta(ORA), true); assert.equal(fuori.daMostrare(suo(), { ora: ORA }), '1.0');
});

test('una volta a testa, mai a chi arriva dopo e mai a chi ha detto di no', () => {
  const fuori = creaUscita({ ...V, esce: ORA });
  assert.equal(fuori.daMostrare(suo({ versioneVista: '1.0' }), { admin: true, ora: ORA }), '');
  assert.equal(fuori.daMostrare(suo({}, ORA + 1), { ora: ORA + 2 }), '');
  assert.equal(fuori.daMostrare(suo({ notifiche: { versioni: false } }), { ora: ORA }), '');
  assert.equal(!!fuori.daMostrare(undefined, { admin: true, ora: ORA }), false);
  assert.equal(fuori.siRacconta(V.raccontoFino - 1), true); assert.equal(fuori.siRacconta(V.raccontoFino), false);
});

test('l\'app nuova aspetta con lei, correzioni comprese; quelle di prima no', () => {
  const prova = creaUscita({ ...V, esce: 0 }), fuori = creaUscita({ ...V, esce: ORA });
  assert.deepEqual(['0.7.0', '0.10.0', '1.0.0', '1.0.1'].map((v) => prova.appChiusa(v)), [false, false, true, true]);
  assert.equal(fuori.appChiusa('1.0.0', ORA - 1), true); assert.equal(fuori.appChiusa('1.0.0', ORA), false);
  assert.match(VERSIONE.app, /^\d+\.\d+\.\d+$/);
});

test('la riga [anteprima] esce con lei, e prima la legge solo chi gestisce il sito', () => {
  const g = novita.analizza('## 2026-12-25\n\n- [anteprima] [importante] La grande. [vai: studio]\n  > Titolo\n  > Perché.\n- Una di sempre.\n');
  const chiusa = novita.conAnteprima(g, false), testi = (x) => novita.pubbliche(x).flatMap((d) => d.voci.map((v) => v.testo));
  assert.deepEqual(testi(chiusa), ['Una di sempre.']); assert.deepEqual(testi(novita.conAnteprima(g, true)), ['La grande.', 'Una di sempre.']);
  assert.deepEqual(novita.tutte(chiusa)[0].voci.map((v) => v.privata), [true, false]);
  assert.equal(novita.conAnteprima(g, false), chiusa, 'lo stesso elenco: la pagina non si rifà a ogni visita');
});

test('il film in home esce con lei', () => {
  assert.equal(vetrinaHtml('it', { film: false }).includes('vt-film'), false);
  assert.equal(vetrinaHtml('it', { film: true }).includes('storia-larga.mp4'), true);
});

test('nel server ogni strada dell\'app chiede di chi è il computer', () => {
  const server = readFileSync(new URL('../../src/web/server.js', import.meta.url), 'utf8');
  for (const pezzo of ['scarichi: (login) => rilasci.adesso(provaPrima(login))', 'versioneApp: (login) => rilasci.adesso(provaPrima(login))', 'rilasci.pacchetto(sistema, provaPrima(login))', 'chiusa: uscita.appChiusa', 'film: uscita.aperta()']) assert.ok(server.includes(pezzo), pezzo);
  assert.equal(server.includes('novita.leggi(NOVITA_MD)') && server.split('novita.leggi(NOVITA_MD)').length, 2, 'il file si legge in un posto solo');
});
