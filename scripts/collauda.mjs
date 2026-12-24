// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL COLLAUDO DEL SERVER, UN CONTROLLO ALLA VOLTA (docs/AGGIORNARE.md).
//
// Il server collauda a priorita' bassissima, col bot acceso accanto: una prova
// che misura il tempo vero puo' cadere perche' la macchina era occupata. Prima
// bastava quello a respingere un aggiornamento buono, e l'avviso non diceva
// quale controllo fosse caduto. Ora chi cade si ripete da solo, una volta: un
// difetto vero cade ancora, un rallentamento no. Chi cade due volte lascia il
// suo nome in $CADUTO, e lo legge chi avvisa.
//
// Uso: node scripts/collauda.mjs prove | cancelli
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const passi = (cosa, scripts) => (cosa === 'prove' ? ['npm test --silent'] : String(scripts.cancelli || '').match(/node (?:--[\w=-]+ )*scripts\/[\w-]+\.mjs(?: --[\w=-]+)*/g) || []);

// La prima promessa rotta: «✗ …» dei cancelli, «not ok 3 - …» delle prove.
export function perche(uscita) {
  const r = uscita.split('\n').map((l) => /^\s*✗\s+(.+)/.exec(l)?.[1] || /^not ok \d+ - (.+)/.exec(l)?.[1]).find(Boolean);
  return (r || '').replace(/\s+/g, ' ').trim().slice(0, 160);
}
export const nome = (comando) => comando.replace(/^node (?:scripts\/)?/, '').replace(/^npm test.*/, 'le prove');

const lancia = (comando) => new Promise((ok) => {
  let coda = '';
  const p = spawn(comando, { shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const [da, a] of [[p.stdout, process.stdout], [p.stderr, process.stderr]]) da.setEncoding('utf8').on('data', (t) => { a.write(t); coda = (coda + t).slice(-400_000); });
  p.on('close', (codice) => ok({ codice: codice ?? 1, uscita: coda }));
});

export async function collauda(comandi, { gira = lancia, di = console.log } = {}) {
  for (const c of comandi) {
    const prima = await gira(c);
    if (!prima.codice) continue;
    di(`\nCaduto: ${nome(c)}. Lo ripeto da solo.`);
    const poi = await gira(c);
    if (poi.codice) return { caduto: nome(c), perche: perche(poi.uscita) || perche(prima.uscita) };
    di(`Da solo passa: ${nome(c)}. Era la macchina occupata, vado avanti.`);
  }
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const comandi = passi(process.argv[2], JSON.parse(readFileSync('package.json', 'utf8')).scripts);
  if (!['prove', 'cancelli'].includes(process.argv[2]) || !comandi.length) { console.error('Uso: node scripts/collauda.mjs prove | cancelli'); process.exit(2); }
  // Come in `npm run cancelli`: dati e file provvisori in una cartella che poi sparisce.
  const casa = mkdtempSync(join(tmpdir(), 'cancelli-'));
  Object.assign(process.env, { SB_COLLAUDO: '1', TMPDIR: casa, DATA_DIR: join(casa, 'dati') });
  mkdirSync(process.env.DATA_DIR);
  let r;
  try { r = await collauda(comandi); } finally { rmSync(casa, { recursive: true, force: true }); }
  if (r) {
    if (process.env.CADUTO) writeFileSync(process.env.CADUTO, r.caduto + (r.perche ? `, «${r.perche}»` : '') + '\n');
    process.exit(1);
  }
}
