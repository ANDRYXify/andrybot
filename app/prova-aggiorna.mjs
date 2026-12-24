// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LO SCAMBIO VERO, sul sistema vero: si installa il pacchetto appena fatto, gli si
// dice che ne e' uscito uno nuovo (lo stesso) e l'aggiornatore dell'app fa quello
// che fa da chi la usa: lo scarica, lo controlla, mette la nuova al posto della
// vecchia. Alla fine la vecchia non c'e' piu', e quella che c'e' si apre.
//   node app/prova-aggiorna.mjs <pacchetto>      (Windows e macOS)
import http from 'node:http';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apriDmg, creaAggiorna, improntaDi } from './aggiorna.js';

const QUI = dirname(fileURLToPath(import.meta.url)), PACCO = resolve(process.argv[2] || ''), MAC = process.platform === 'darwin';
const { version: V, name: SIGLA, productName: NOME } = JSON.parse(readFileSync(join(QUI, 'package.json'), 'utf8'));
assert.ok(V && SIGLA && NOME, 'in package.json manca versione o nome');
if (!MAC && process.platform !== 'win32') { console.log('Lo scambio vero si prova su Windows e su Mac: qui salto.'); process.exit(0); }
const dormi = (ms) => new Promise((ok) => setTimeout(ok, ms)), passo = (x) => console.log('  ✓ ' + x);
setTimeout(() => { console.error('✗ ferma da troppo'); process.exit(1); }, 8 * 60_000).unref();

const srv = http.createServer((req, res) => { res.writeHead(200, { 'content-length': statSync(PACCO).size }); createReadStream(PACCO).pipe(res); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const banco = mkdtempSync(join(homedir(), 'app-scambio-')), cartella = join(banco, 'dati', 'aggiornamento');
mkdirSync(cartella, { recursive: true });

let exe, segno;
if (MAC) {
  const casa = join(banco, NOME + '.app'), tolta = await apriDmg(PACCO, join(banco, 'dati'), V);
  execFileSync('/bin/mv', [tolta, casa]);
  exe = join(casa, 'Contents', 'MacOS', NOME); segno = join(casa, 'Contents', 'vecchia');
} else {
  spawnSync(PACCO, ['/S'], { timeout: 180_000 });
  const programmi = join(process.env.LOCALAPPDATA, 'Programs');
  const posti = [NOME, SIGLA].map((x) => join(programmi, x, NOME + '.exe'));
  for (let i = 0; i < 60 && !(exe = posti.find(existsSync)); i++) await dormi(1000);
  assert.ok(exe, 'non si e\' installata in ' + posti.join(', '));
  segno = join(dirname(exe), 'resources', 'app.asar'); // la vecchia si riconosce dal suo file, cambiato
}
writeFileSync(segno, 'sono la vecchia');
passo('installata: ' + basename(dirname(exe)));

const memoria = {}, fasi = [];
const nuovo = (versione) => creaAggiorna({ versione, sistema: MAC ? 'macos' : 'windows', cartella, eseguibile: exe, memoria, buono: () => true, scarica: fetch, quando: (x) => { if (fasi.at(-1) !== x.fase) fasi.push(x.fase); },
  chiedi: async () => ({ versione: V, pacchetto: { url: `http://127.0.0.1:${srv.address().port}/`, sha256: await improntaDi(PACCO), peso: statSync(PACCO).size } }) });
const a = nuovo('0.0.1'), s = await a.cerca();
assert.equal(s.fase, 'pronta', JSON.stringify([s, fasi]));
passo('scaricata e controllata: ' + fasi.join(' → '));

const r = await a.installa({ riapri: !MAC });
assert.equal(r.ok, true, JSON.stringify(r));
if (MAC) {
  assert.equal(existsSync(segno), false, 'c\'e\' ancora la vecchia');
  execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', dirname(dirname(dirname(exe)))]);
} else {
  const vecchia = () => { try { return statSync(segno).size < 1000; } catch { return true; } };
  for (let i = 0; i < 150 && vecchia(); i++) await dormi(1000);
  assert.equal(vecchia(), false, 'c\'e\' ancora la vecchia');
  let viva = false;
  for (let i = 0; i < 60 && !viva; i++) { await dormi(1000); viva = spawnSync('tasklist', ['/FI', `IMAGENAME eq ${NOME}.exe`], { encoding: 'utf8' }).stdout.includes(NOME); }
  assert.ok(viva, 'l\'installatore non l\'ha riaperta:\n' + spawnSync('tasklist', [], { encoding: 'utf8' }).stdout.split('\n').filter((x) => /explorer|SocialBot|\.tmp/i.test(x)).join('\n'));
  passo('l\'installatore l\'ha riaperta');
  spawnSync('taskkill', ['/F', '/T', '/IM', NOME + '.exe']);
  await dormi(2000);
}
passo('la nuova e\' al posto della vecchia');
assert.equal(nuovo(V).stato().appena, '0.0.1');
const su = spawnSync(process.execPath, [join(QUI, 'regge.mjs'), exe], { encoding: 'utf8', timeout: 60_000 });
assert.equal(su.status, 0, su.stdout + su.stderr);
passo('e si apre');
srv.close();
console.log('\nL\'app si aggiorna da sola. ✓');
process.exit(0);
