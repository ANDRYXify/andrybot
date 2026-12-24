// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'app si aggiorna da sola (app/aggiorna.js): cosa scarica, quando, e cosa
// succede se qualcosa va storto. Lo scambio vero, coi pacchetti veri, lo prova
// app/prova-aggiorna.mjs sui sistemi di GitHub.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { casaMac, creaAggiorna, nostra, numero, scambia } from '../../app/aggiorna.js';

const PACCO = randomBytes(300_000), SHA = createHash('sha256').update(PACCO).digest('hex');
async function banco(t, { rompi = () => null, versione = '0.4.0', sistema = 'windows', memoria = {}, altro = {} } = {}) {
  const cartella = mkdtempSync(join(tmpdir(), 'aggiorna-')), chieste = [], detti = [], lanci = [];
  const srv = http.createServer((req, res) => {
    chieste.push(req.headers.range || 'tutto');
    const da = Number(/bytes=(\d+)-/.exec(req.headers.range || '')?.[1] || 0), r = rompi(chieste.length);
    if (r === 'muore') { res.writeHead(200, { 'content-length': PACCO.length }); res.write(PACCO.subarray(0, 100_000), () => setTimeout(() => res.destroy(), 50)); return; }
    if (r === 'lento') { res.writeHead(200); res.write(PACCO.subarray(0, 100_000)); return; }
    const corpo = Buffer.from(PACCO.subarray(da));
    if (r === 'altro') corpo[5] ^= 1;
    res.writeHead(da ? 206 : 200); res.end(corpo);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const sito = { versione: '0.5.0', pacchetto: { url: `http://127.0.0.1:${srv.address().port}/x`, sha256: SHA, peso: PACCO.length } }, qui = { occupata: false };
  const nuovo = (v = versione) => creaAggiorna({ versione: v, sistema, cartella, memoria, chiedi: async () => sito.giu ? null : sito, scarica: fetch, occupata: () => qui.occupata, quando: (x) => detti.push(x),
    buono: () => true, lancia: async (f, riapri) => { if (altro.lancio) throw new Error('no'); lanci.push([f, riapri]); }, ...altro.dipendenze });
  t.after(() => { srv.closeAllConnections(); srv.close(); rmSync(cartella, { recursive: true, force: true }); });
  return { a: nuovo(), nuovo, sito, qui, cartella, chieste, detti, lanci, memoria };
}
const finche = async (vero) => { for (let i = 0; i < 200 && !vero(); i++) await new Promise((ok) => setTimeout(ok, 20)); assert.ok(vero()); };

test('trova la versione nuova, la scarica da sola e la installa alla chiusura', async (t) => {
  const b = await banco(t);
  assert.equal(b.a.pronta(), false);
  const s = await b.a.cerca();
  assert.deepEqual([s.fase, s.nuova, s.parte], ['pronta', '0.5.0', 100]);
  assert.equal(b.a.pronta(), true);
  assert.ok(b.detti.some((x) => x.fase === 'scarico' && x.parte > 0));
  assert.deepEqual(await b.a.installa({ riapri: true }), { ok: true, riapre: true });
  assert.deepEqual(readFileSync(b.lanci[0][0]), PACCO); assert.equal(b.lanci[0][1], true);
  // riaperta, e' quella nuova: lo dice una volta e non lascia niente sul disco
  const n = b.nuovo('0.5.0');
  assert.equal(n.stato().appena, '0.4.0'); assert.deepEqual(readdirSync(b.cartella), []);
  assert.equal((await n.cerca()).fase, 'pari');
  assert.equal(b.nuovo('0.5.0').stato().appena, '');
});

test('in diretta non scarica; se la diretta comincia si ferma, e dopo riprende da dov\'era', async (t) => {
  const b = await banco(t, { rompi: (n) => (n === 1 ? 'lento' : null) });
  b.qui.occupata = true;
  assert.equal((await b.a.cerca()).fase, 'trovata'); assert.equal(b.chieste.length, 0);
  assert.equal((await b.a.scarica()).fase, 'trovata'); assert.equal(b.chieste.length, 0);
  b.qui.occupata = false;
  const giro = b.a.cerca();
  await finche(() => b.a.stato().parte >= 33);
  b.qui.occupata = true; b.a.ferma();
  const s = await giro;
  assert.deepEqual([s.fase, s.perche], ['trovata', 'diretta']);
  b.qui.occupata = false;
  assert.equal((await b.a.cerca()).fase, 'pronta');
  assert.deepEqual(b.chieste, ['tutto', 'bytes=100000-']);
});

test('la linea che cade non rovina niente: riprende, e il file e\' quello giusto', async (t) => {
  const b = await banco(t, { rompi: (n) => (n === 1 ? 'muore' : null) });
  const s = await b.a.cerca();
  assert.deepEqual([s.fase, s.perche], ['trovata', 'rete']);
  assert.equal((await b.a.cerca()).fase, 'pronta');
  assert.match(b.chieste[1], /^bytes=\d+-$/);
});

test('un pacchetto con un\'altra impronta non si installa e non resta', async (t) => {
  const b = await banco(t, { rompi: () => 'altro' });
  const s = await b.a.cerca();
  assert.deepEqual([s.fase, s.perche], ['errore', 'impronta']);
  assert.equal(b.a.pronta(), false); assert.deepEqual(readdirSync(b.cartella), []);
  assert.deepEqual(await b.a.installa(), { ok: false });
});

test('cambiato sul disco dopo il controllo: se ne accorge prima di aprirlo', async (t) => {
  const b = await banco(t);
  await b.a.cerca();
  writeFileSync(b.a.file(), 'altro');
  assert.equal((await b.a.installa()).ok, false); assert.equal(b.lanci.length, 0);
});

test('le tre scelte: da sola, chiedendo, mai', async (t) => {
  const b = await banco(t);
  b.a.scegli('mai');
  assert.equal((await b.a.cerca()).fase, 'ferma'); assert.equal((await b.a.cerca(true)).fase, 'trovata'); assert.equal(b.chieste.length, 0);
  assert.equal((await b.a.scarica()).fase, 'pronta'); assert.equal(b.a.pronta(), true);
  b.a.scegli('storta'); assert.equal(b.memoria.come, 'mai');
  const c = await banco(t, { memoria: { come: 'chiedi' } });
  assert.equal((await c.a.cerca()).fase, 'trovata'); assert.equal(c.chieste.length, 0);
  c.a.scegli('sola'); await finche(() => c.a.stato().fase === 'pronta');
  // chi torna a decidere lui non se la trova installata: la mette quando la vuole
  assert.equal(c.a.pronta(), true); c.a.scegli('chiedi'); assert.equal(c.a.pronta(), false); c.a.voglio(); assert.equal(c.a.pronta(), true);
});

test('una versione ritirata non si installa piu\'', async (t) => {
  const b = await banco(t);
  await b.a.cerca();
  b.sito.versione = '0.4.0';
  assert.equal((await b.a.cerca()).fase, 'pari');
  assert.equal(b.a.pronta(), false); assert.deepEqual(readdirSync(b.cartella), []);
});

test('uno scambio non riuscito non si ritenta da solo: si dice, e a mano si puo\'', async (t) => {
  const b = await banco(t, { altro: { lancio: true } });
  await b.a.cerca();
  assert.equal((await b.a.installa()).ok, false);
  const n = b.nuovo();
  const s = await n.cerca();
  assert.deepEqual([s.fase, s.perche], ['mano', 'tentata']); assert.equal(n.pronta(), false);
  assert.ok(n.file().endsWith('0.5.0.exe'));
  await n.cerca(true); assert.equal((await n.scarica()).fase, 'pronta');
});

test('senza rete: a mano lo dice, da sola sta zitta', async (t) => {
  const b = await banco(t);
  b.sito.giu = true;
  assert.equal((await b.a.cerca()).fase, 'ferma'); assert.equal((await b.a.cerca(true)).perche, 'rete');
});

test('sul Mac: lo scambio e\' tutto o niente, e da un posto sbagliato si fa a mano', async (t) => {
  const d = mkdtempSync(join(tmpdir(), 'scambio-')); t.after(() => rmSync(d, { recursive: true, force: true }));
  const [casa, nuova, vecchia] = ['X.app', 'nuova.app', 'vecchia.app'].map((x) => join(d, x));
  for (const [x, v] of [[casa, 'uno'], [nuova, 'due']]) { mkdirSync(x); writeFileSync(join(x, 'v'), v); }
  scambia(casa, nuova, vecchia);
  assert.equal(readFileSync(join(casa, 'v'), 'utf8'), 'due'); assert.equal(readFileSync(join(vecchia, 'v'), 'utf8'), 'uno');
  assert.throws(() => scambia(casa, join(d, 'manca'), vecchia));
  assert.equal(readFileSync(join(casa, 'v'), 'utf8'), 'due'); assert.equal(existsSync(vecchia), false);
  mkdirSync(join(casa, 'Contents', 'MacOS'), { recursive: true });
  assert.equal(casaMac(join(casa, 'Contents', 'MacOS', 'X')), casa);
  for (const x of ['/Volumes/SocialBot Studio/X.app/Contents/MacOS/X', '/private/var/folders/a/AppTranslocation/b/d/X.app/Contents/MacOS/X', '/usr/bin/electron']) assert.equal(casaMac(x), '');
  const b = await banco(t, { sistema: 'macos', altro: { dipendenze: { casa: () => '' } } });
  const s = await b.a.cerca();
  assert.deepEqual([s.fase, s.perche], ['mano', 'posto']); assert.ok(b.a.file().endsWith('.dmg'));
  // e con la sua casa: prepara, scambia, e la nuova e' al posto della vecchia
  writeFileSync(join(casa, 'v'), 'uno');
  const c = await banco(t, { sistema: 'macos', altro: { dipendenze: { casa: () => casa, prepara: async (f, o) => { const n = join(o, 'nuova.app'); mkdirSync(n, { recursive: true }); writeFileSync(join(n, 'v'), 'tre'); return n; } } } });
  await c.a.cerca();
  assert.deepEqual(await c.a.installa(), { ok: true, riapre: false }); assert.equal(readFileSync(join(casa, 'v'), 'utf8'), 'tre');
});

test('si scarica solo dai nostri rilasci, e della versione detta', () => {
  const u = 'https://github.com/ANDRYXify/andrybot/releases/download/app-v0.5.0/SocialBot-Studio-macos.dmg';
  assert.equal(nostra(u, '0.5.0'), true);
  for (const [x, v] of [[u, '0.6.0'], [u.replace('https', 'http'), '0.5.0'], [u.replace('github.com', 'github.com.altro.it'), '0.5.0'], [u.replace('ANDRYXify', 'altri'), '0.5.0'], [u + '?x', '0.5.0'], [undefined, '0.5.0']]) assert.equal(nostra(x, v), false, x);
  assert.deepEqual(['0.10.0', '0.9.9', '1.0', '', null].map(numero), [10000, 9009, 0, 0, 0]);
});

// Su Linux la prova vera si salta: almeno il nome e la versione che le servono
// ci sono, o si scopre soltanto sui sistemi di GitHub.
test('la prova dello scambio trova nome e versione dell\'app', async () => {
  const { spawnSync } = await import('node:child_process');
  if (process.platform !== 'linux') return;
  const p = spawnSync(process.execPath, [new URL('../../app/prova-aggiorna.mjs', import.meta.url).pathname, 'x'], { encoding: 'utf8' });
  assert.equal(p.status, 0, p.stderr);
  assert.match(p.stdout, /qui salto/);
});
