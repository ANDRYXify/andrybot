// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// TLS 1.2 SI SPEGNE DA SOLO (server/tls13.sh): dopo 24 ore di registro, solo se
// nessuna richiesta che serve al bot e' arrivata in 1.2. Script vero, docker finto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, chmodSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const riga = (v, m, u) => JSON.stringify({ request: { method: m, uri: u, tls: { version: v } } }).replace('"tls":{"version"', '"tls":{"version"');
function giro(registro, { ore = 25, env = 'TLS_MINIMO=tls1.2\n', arg = [] } = {}) {
  const d = mkdtempSync(join(tmpdir(), 'tls13-'));
  try {
    mkdirSync(join(d, 'server')); mkdirSync(join(d, 'data')); mkdirSync(join(d, 'bin'));
    copyFileSync(new URL('../../server/tls13.sh', import.meta.url), join(d, 'server/tls13.sh'));
    writeFileSync(join(d, '.env'), env);
    writeFileSync(join(d, 'data/.tls-osservo-da'), String(Math.floor(Date.now() / 1000) - ore * 3600));
    writeFileSync(join(d, 'registro'), registro.join('\n'));
    writeFileSync(join(d, 'bin/docker'), `#!/usr/bin/env bash\necho "$*" >> "${d}/docker.log"\ncase "$*" in *exec*) cat "${d}/registro" ;; esac\n`);
    chmodSync(join(d, 'bin/docker'), 0o755);
    const r = spawnSync('bash', [join(d, 'server/tls13.sh'), ...arg], { encoding: 'utf8', env: { ...process.env, TLS_ADESSO: String(Math.floor(Date.now() / 1000)), PATH: `${join(d, 'bin')}:${process.env.PATH}` } });
    const docker = existsSync(join(d, 'docker.log')) ? readFileSync(join(d, 'docker.log'), 'utf8') : '';
    return { out: r.stdout + r.stderr, env: readFileSync(join(d, '.env'), 'utf8'), stato: existsSync(join(d, 'data/tls.json')) ? JSON.parse(readFileSync(join(d, 'data/tls.json'), 'utf8')) : null, riparte: /up -d caddy/.test(docker) };
  } finally { rmSync(d, { recursive: true, force: true }); }
}

test('solo pagine in TLS 1.2 per 24 ore: si spegne, e Caddy riparte', () => {
  const r = giro([riga(771, 'GET', '/'), riga(771, 'GET', '/js/app.js'), riga(772, 'POST', '/api/x')]);
  assert.match(r.env, /^TLS_MINIMO=tls1\.3$/m);
  assert.ok(r.riparte);
  assert.equal(r.stato.minimo, 'tls1.3');
});

test('un webhook, un pagamento o un overlay in TLS 1.2: resta acceso, e dice quali', () => {
  for (const [m, u] of [['POST', '/kick/webhook'], ['POST', '/stripe/webhook'], ['GET', '/overlay/abc'], ['GET', '/api/stato']]) {
    const r = giro([riga(771, m, u), riga(771, 'GET', '/')]);
    assert.match(r.env, /^TLS_MINIMO=tls1\.2$/m, `${m} ${u}`);
    assert.ok(!r.riparte);
    assert.match(r.stato.esito, new RegExp(u.replace(/\//g, '\\/')));
  }
});

test('prima delle 24 ore non decide; registro vuoto non decide; --riaccendi torna indietro', () => {
  assert.match(giro([riga(771, 'GET', '/')], { ore: 2 }).env, /tls1\.2/);
  const vuoto = giro([]);
  assert.match(vuoto.env, /tls1\.2/);
  assert.match(vuoto.stato.esito, /vuoto/);
  const r = giro([], { env: 'TLS_MINIMO=tls1.3\n', arg: ['--riaccendi'] });
  assert.match(r.env, /^TLS_MINIMO=tls1\.2$/m);
  assert.ok(r.riparte);
});
