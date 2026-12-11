// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL FONT A MANO (scripts/font-mano/costruisci.cjs). Le misure sono quelle di
// un font: le lettere della x arrivano alla x, maiuscole e aste alla loro
// altezza, le code alla riga di sotto, gli accenti restano dentro la riga, il
// tratto e' lo stesso in tutte le lettere, ogni segno sta nella sua zona. E i
// file serviti sono esattamente quelli che il costruttore rifa'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const casa = cartellaUsaEGetta('andrybot-font-');
test.after(() => casa.pulisci());

const PESI = [
  { file: 'socialbot-mano-400', env: { GROSSO: '14' } },
  { file: 'socialbot-mano-800', env: { GROSSO: '25', STILE: 'Bold', PESO: '800' } },
];
const misure = {};
for (const p of PESI) {
  execFileSync(process.execPath, [join(RAD, 'scripts/font-mano/costruisci.cjs')], {
    env: { ...process.env, ...p.env, FILE: p.file, USCITA: casa.dir, MISURE: join(casa.dir, p.file + '.json') }, stdio: 'pipe',
  });
  misure[p.file] = JSON.parse(readFileSync(join(casa.dir, p.file + '.json'), 'utf8'));
}
const di = (m, ch) => m.find((g) => g.cp === ch.codePointAt(0));
const dentro = (v, [a, b]) => v >= a && v <= b;
// l'inchiostro ingrossato sporge dalla linea di qualche decina di unita'
const X = [485, 545], ALTA = [685, 745], BASE = [-45, 15], CODA = [-330, -270];

test('i file serviti sono esattamente quelli che il costruttore rifa\'', () => {
  for (const p of PESI) {
    const servito = readFileSync(join(RAD, 'src/web/public/vendor/font', p.file + '.woff'));
    const rifatto = readFileSync(join(casa.dir, p.file + '.woff'));
    assert.ok(servito.equals(rifatto), `${p.file}.woff non e' quello che esce da scripts/font-mano/costruisci.cjs`);
  }
});

for (const p of PESI) {
  const m = misure[p.file];
  test(`${p.file}: ogni lettera sta sulle linee della sua classe`, () => {
    const storte = [];
    for (const ch of 'aceımnorsuvwxz') { const g = di(m, ch); if (!dentro(g.bb[3], X) || !dentro(g.bb[1], BASE)) storte.push(`${ch} ${g.bb[1]}..${g.bb[3]}`); }
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789bdhklt') { const g = di(m, ch); if (!dentro(g.bb[3], ALTA) || !dentro(g.bb[1], BASE)) storte.push(`${ch} ${g.bb[1]}..${g.bb[3]}`); }
    for (const ch of 'gpqy') { const g = di(m, ch); if (!dentro(g.bb[3], X) || !dentro(g.bb[1], CODA)) storte.push(`${ch} ${g.bb[1]}..${g.bb[3]}`); }
    { const g = di(m, 'f'); if (!dentro(g.bb[3], ALTA) || !dentro(g.bb[1], CODA)) storte.push(`f ${g.bb[1]}..${g.bb[3]}`); }
    { const g = di(m, 'j'); if (!dentro(g.bb[1], CODA)) storte.push(`j ${g.bb[1]}..${g.bb[3]}`); }
    assert.deepEqual(storte, [], 'lettere fuori dalla loro riga');
  });

  test(`${p.file}: accenti e puntini restano dentro la riga (0,95 sopra, 0,35 sotto)`, () => {
    const fuori = m.filter((g) => g.cp != null && g.bb && (g.bb[3] > 960 || g.bb[1] < -350)).map((g) => String.fromCodePoint(g.cp));
    assert.deepEqual(fuori, []);
    // e alla stessa altezza: un accento grave scritto a mano e uno composto non ballano
    const cime = [...'àèìòù'].map((c) => di(m, c).bb[3]);
    assert.ok(Math.max(...cime) - Math.min(...cime) <= 120, `accenti minuscoli a altezze diverse: ${cime.join(' ')}`);
  });

  test(`${p.file}: il tratto e' lo stesso in tutte le lettere (±15% dal mediano)`, () => {
    const l = [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].map((c) => ({ c, t: di(m, c).tratto }));
    const med = l.map((x) => x.t).sort((a, b) => a - b)[Math.floor(l.length / 2)];
    const storte = l.filter((x) => Math.abs(x.t - med) > med * 0.15).map((x) => `${x.c}=${x.t}`);
    assert.deepEqual(storte, [], `mediano ${med}`);
  });

  test(`${p.file}: ogni segno sta nella sua zona`, () => {
    const centro = (ch) => { const g = di(m, ch); return (g.bb[1] + g.bb[3]) / 2; };
    for (const ch of '-–—') assert.ok(dentro(centro(ch), [230, 290]), `${ch} a ${centro(ch)}`);
    for (const ch of '+=×÷') assert.ok(dentro(centro(ch), [300, 360]), `${ch} a ${centro(ch)}`);
    for (const ch of '«»‹›') assert.ok(dentro(centro(ch), [220, 280]), `${ch} a ${centro(ch)}`);
    for (const ch of '\'"‘’“”*°') assert.ok(dentro(di(m, ch).bb[3], [690, 760]), `${ch} in cima a ${di(m, ch).bb[3]}`);
    for (const ch of '()[]{}') assert.ok(di(m, ch).bb[1] < -120 && di(m, ch).bb[3] > 740, `${ch} non va dalla coda a sopra l'asta`);
    for (const ch of '!?%€') assert.ok(dentro(di(m, ch).bb[1], BASE) && dentro(di(m, ch).bb[3], ALTA), `${ch} non sta fra base e maiuscole`);
    assert.ok(dentro(di(m, ':').bb[3], [420, 470]), 'i due punti: quello di sopra poco sotto la x');
  });

  test(`${p.file}: le cifre in colonna sono larghe uguali e ci stanno dentro`, () => {
    const t = [...'0123456789'].map((c) => m.find((g) => g.nome === 'tnum.' + c));
    assert.equal(new Set(t.map((g) => g.avanza)).size, 1, 'larghezze diverse');
    for (const g of t) assert.ok(g.bb[0] >= 0 && g.bb[2] <= g.avanza, `${g.nome} esce dalla sua colonna`);
  });
}
