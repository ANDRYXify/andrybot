// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il pacchetto finito si apre e resta in piedi? Qui non si puo' guardare dentro
// (l'app impacchettata rifiuta gli attrezzi di chi sviluppa): si vede che parte.
//   node app/regge.mjs <eseguibile>
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [exe] = process.argv.slice(2);
const p = spawn(exe, ['--user-data-dir=' + mkdtempSync(join(tmpdir(), 'app-regge-')), ...(process.platform === 'linux' ? ['--no-sandbox'] : [])], { stdio: ['ignore', 'pipe', 'pipe'] });
let detto = '';
p.stdout.on('data', (d) => { detto += d; }); p.stderr.on('data', (d) => { detto += d; });
const fine = await Promise.race([new Promise((ok) => { p.on('exit', (c, s) => ok(`uscita ${c ?? s}`)); p.on('error', (e) => ok(e.message)); }), new Promise((ok) => setTimeout(() => ok(''), 12_000))]);
if (fine || /Error: |Uncaught/.test(detto)) { console.error(`✗ il pacchetto non regge: ${fine}\n${detto.slice(-2000)}`); process.exit(1); }
p.kill();
console.log('Il pacchetto si apre e resta in piedi. ✓');
process.exit(0);
