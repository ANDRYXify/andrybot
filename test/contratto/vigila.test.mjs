// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL BOT «MALATO» SI RIAVVIA DA SOLO (server/vigila.sh): lo script vero, in una
// cartella usa e getta, con un docker finto che dice com'e' la salute. Si
// riavvia solo oltre la soglia, mai mentre l'aggiornamento riavvia lui, e al
// massimo tre volte l'ora; il bot che riparte lo dice all'admin una volta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync, copyFileSync, chmodSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-vigila-');
const allarmi = await import('../../src/allarmi.js');
const { statoVivo } = await import('../../src/db.js');
test.after(() => casa.pulisci());

function banco() {
  const dir = mkdtempSync(join(tmpdir(), 'andrybot-vigila-banco-'));
  mkdirSync(join(dir, 'server')); mkdirSync(join(dir, 'bin')); mkdirSync(join(dir, 'data'));
  copyFileSync(new URL('../../server/vigila.sh', import.meta.url), join(dir, 'server', 'vigila.sh'));
  writeFileSync(join(dir, 'bin', 'docker'), `#!/usr/bin/env bash
echo "$*" >> "${dir}/docker.log"
case "$*" in
  "compose ps -q bot") echo abc123 ;;
  inspect*) cat "${dir}/salute" ;;
esac
exit 0
`);
  chmodSync(join(dir, 'bin', 'docker'), 0o755);
  const gira = (salute, env = {}) => {
    writeFileSync(join(dir, 'salute'), salute);
    return execFileSync('bash', [join(dir, 'server', 'vigila.sh')], { encoding: 'utf8', env: { ...process.env, PATH: `${join(dir, 'bin')}:${process.env.PATH}`, ...env } });
  };
  const riavvii = () => (existsSync(join(dir, 'docker.log')) ? readFileSync(join(dir, 'docker.log'), 'utf8').split('\n').filter((r) => r === 'compose restart bot').length : 0);
  const stato = () => JSON.parse(readFileSync(join(dir, 'data', '.vigila.json'), 'utf8'));
  return { dir, gira, riavvii, stato, via: () => rmSync(dir, { recursive: true, force: true }) };
}

test('sano, o malato da poco: non si tocca', () => {
  const b = banco();
  try {
    b.gira('healthy 0');
    b.gira('unhealthy 5');
    b.gira('');
    assert.equal(b.riavvii(), 0);
    assert.ok(!existsSync(join(b.dir, 'data', '.vigila.json')));
  } finally { b.via(); }
});

test('oltre la soglia si riavvia e si scrive; alla quarta volta in un\'ora si rinuncia', () => {
  const b = banco();
  try {
    assert.match(b.gira('unhealthy 6'), /lo riavvio/);
    assert.equal(b.riavvii(), 1);
    assert.equal(b.stato().ultimo.esito, 'riavviato');
    b.gira('unhealthy 9'); b.gira('unhealthy 9');
    assert.equal(b.riavvii(), 3);
    assert.match(b.gira('unhealthy 12'), /lo lascio com'è/);
    assert.equal(b.riavvii(), 3, 'la quarta volta no');
    const s = b.stato();
    assert.equal(s.ultimo.esito, 'rinuncia');
    assert.equal(s.riavvii.length, 3);
  } finally { b.via(); }
});

test('i riavvii di piu\' di un\'ora fa non contano', () => {
  const b = banco();
  try {
    // l'ora la prende dallo stesso orologio dello script (date), non da Date.now:
    // sono due orologi, e la prova deve restare vera anche con uno spostato
    const vecchio = Number(execFileSync('date', ['+%s'], { encoding: 'utf8' })) - 4000;
    writeFileSync(join(b.dir, 'data', '.vigila.json'), JSON.stringify({ riavvii: [vecchio, vecchio + 1, vecchio + 2], ultimo: { quando: vecchio + 2, striscia: 6, esito: 'riavviato' } }));
    b.gira('unhealthy 6');
    assert.equal(b.riavvii(), 1);
    assert.equal(b.stato().riavvii.length, 1);
  } finally { b.via(); }
});

test('mentre l\'aggiornamento riavvia il bot, il vigile non tocca niente', () => {
  const b = banco();
  try {
    writeFileSync(join(b.dir, 'data', '.riavvio'), '');
    assert.match(b.gira('unhealthy 20'), /lo sta riavviando l'aggiornamento/);
    assert.equal(b.riavvii(), 0);
  } finally { b.via(); }
});

test('il bot che riparte lo dice all\'admin una volta; la rinuncia e\' un allarme che rientra', async () => {
  const detti = [];
  const avvisa = async (m) => { detti.push(m.oggetto); };
  const t = Math.floor(Date.now() / 1000) - 120;
  const d1 = { riavvii: [t], ultimo: { quando: t, striscia: 8, esito: 'riavviato' } };
  await allarmi.vediVigila(d1, { avvisa });
  await allarmi.vediVigila(d1, { avvisa });
  assert.equal(detti.length, 1);
  assert.match(detti[0], /l'ho riavviato/);
  const d2 = { riavvii: [t, t + 1, t + 2], ultimo: { quando: t + 60, striscia: 14, esito: 'rinuncia' } };
  await allarmi.vediVigila(d2, { avvisa });
  assert.ok(allarmi.aperto('vigila-rinuncia'));
  assert.match(detti[1], /non lo riavvio più/);
  await allarmi.vediVigila(d2, { avvisa, ora: Date.now() + 3600_000 });
  assert.ok(!allarmi.aperto('vigila-rinuncia'), 'il bot gira di nuovo: rientra');
  assert.match(detti[2], /risponde di nuovo/);
  assert.equal(allarmi.giudicaVigila(null), null);
  assert.equal(Number(statoVivo.leggi('_server', 'vigila-visto').quando), (t + 60) * 1000);
});

test('--installa scrive il timer di un minuto', () => {
  const b = banco();
  try {
    writeFileSync(join(b.dir, 'bin', 'systemctl'), '#!/usr/bin/env bash\nexit 0\n'); chmodSync(join(b.dir, 'bin', 'systemctl'), 0o755);
    const unita = join(b.dir, 'unita');
    execFileSync('bash', [join(b.dir, 'server', 'vigila.sh'), '--installa'], { encoding: 'utf8', env: { ...process.env, PATH: `${join(b.dir, 'bin')}:${process.env.PATH}`, VIGILA_SYSTEMD_DIR: unita } });
    assert.match(readFileSync(join(unita, 'andrybot-vigila.timer'), 'utf8'), /OnUnitActiveSec=1min/);
    assert.match(readFileSync(join(unita, 'andrybot-vigila.service'), 'utf8'), /ExecStart=\/bin\/bash .*\/server\/vigila\.sh/);
  } finally { b.via(); }
});
