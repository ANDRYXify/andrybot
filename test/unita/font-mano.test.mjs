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
import { inflateSync } from 'node:zlib';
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

// Una tabella di un WOFF, scompressa se serve, e le etichette delle sue tabelle.
const tabella = (woff, tag) => {
  for (let i = 0, n = woff.readUInt16BE(12); i < n; i++) {
    const e = 44 + i * 20;
    if (woff.toString('latin1', e, e + 4) !== tag) continue;
    const da = woff.readUInt32BE(e + 4), stretta = woff.readUInt32BE(e + 8), piena = woff.readUInt32BE(e + 12);
    const b = woff.subarray(da, da + stretta);
    return stretta < piena ? inflateSync(b) : b;
  }
  return null;
};
const etichette = (woff) => Array.from({ length: woff.readUInt16BE(12) }, (_, i) => woff.toString('latin1', 44 + i * 20, 48 + i * 20));

// Si confronta il font, non la compressione: quanto stringe zlib dipende dalla
// sua versione e dal processore, e lo stesso font esce in byte compressi
// diversi. Sul server il confronto dei byte compressi era rosso.
test('i file serviti sono esattamente quelli che il costruttore rifa\'', () => {
  for (const p of PESI) {
    const servito = readFileSync(join(RAD, 'src/web/public/vendor/font', p.file + '.woff'));
    const rifatto = readFileSync(join(casa.dir, p.file + '.woff'));
    assert.deepEqual(etichette(servito), etichette(rifatto), `${p.file}.woff non ha le tabelle che escono da scripts/font-mano/costruisci.cjs`);
    for (const t of etichette(rifatto)) assert.ok(tabella(servito, t).equals(tabella(rifatto, t)), `${p.file}.woff: la tabella ${t} non e' quella che esce da scripts/font-mano/costruisci.cjs`);
  }
});

for (const p of PESI) {
  const m = misure[p.file];
  // Il browser mette la casella «middle» a meta' dell'altezza della x che il
  // font dichiara (OS/2 sxHeight), non di quella disegnata: con 400 dichiarato
  // e 500 disegnato le caselle stavano 2 px sotto il centro della riga.
  test(`${p.file}: le altezze dichiarate (x e maiuscole) sono quelle disegnate`, () => {
    const os2 = tabella(readFileSync(join(RAD, 'src/web/public/vendor/font', p.file + '.woff')), 'OS/2');
    assert.ok(os2 && os2.readUInt16BE(0) >= 2, 'manca la tabella OS/2 versione 2 o piu\'');
    const xh = os2.readInt16BE(86), cap = os2.readInt16BE(88);
    assert.ok(dentro(xh, X), `sxHeight ${xh} non e' l'altezza della x disegnata (${X.join('..')})`);
    assert.ok(dentro(cap, ALTA), `sCapHeight ${cap} non e' l'altezza delle maiuscole disegnate (${ALTA.join('..')})`);
  });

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

// Le lettere che si scambiavano. La z del foglio, piccola, chiudeva il taglio
// e si leggeva a («mizu» → «miau»): ora e' la Z della stessa mano alla x, con
// le sue proporzioni. L'1 col piede obliquo si leggeva «ł»: ora e' asta e
// bandierina, stretto, ma piu' largo della l che e' un'asta sola.
test('la z ha la forma della Z, e l\'1 non ha il piede che lo faceva leggere ł', () => {
  const prop = (g) => (g.bb[2] - g.bb[0]) / (g.bb[3] - g.bb[1]);
  for (const p of PESI) {
    const m = misure[p.file];
    assert.ok(Math.abs(prop(di(m, 'z')) - prop(di(m, 'Z'))) < 0.06, `${p.file}: z ${prop(di(m, 'z')).toFixed(2)} contro Z ${prop(di(m, 'Z')).toFixed(2)}`);
    assert.ok(dentro(di(m, 'z').bb[3], X), `${p.file}: la z sta sulla x`);
    assert.ok(prop(di(m, '1')) < 0.35, `${p.file}: l'1 e' largo ${prop(di(m, '1')).toFixed(2)}: il piede e' tornato`);
    assert.ok(prop(di(m, '1')) > prop(di(m, 'l')) * 1.3, `${p.file}: l'1 ha la sua bandierina, non e' una l`);
  }
});
