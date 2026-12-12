// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La migrazione all'avvio con SEGRETI_RADICE (docs/SEGRETI.md): quello che sta
// nella busta v2 passa nella doppia, e una busta che non si apre resta com'è.
// Riscriverla vuota vorrebbe dire perdere un token per sempre.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('segreti-doppia-migra-');
test.after(() => casa.pulisci());

delete process.env.SEGRETI_RADICE;
const v2 = await import('../../src/segreti.js?prima');
process.env.SEGRETI_RADICE = crypto.randomBytes(64).toString('hex');
const { db, tokens, migraSegreti } = await import('../../src/db.js');
delete process.env.SEGRETI_RADICE;

const grezzo = (login, col) => db.prepare(`SELECT ${col} AS v FROM tokens WHERE kind='twitch' AND login=?`).get(login).v;

test('con la radice i token nuovi vanno nella busta doppia', () => {
  tokens.save('twitch', 'nuovo', { userId: '1', accessToken: 'A-NUOVO', refreshToken: 'R-NUOVO', scopes: [] });
  assert.ok(grezzo('nuovo', 'access_token').startsWith('enc:3:'));
  assert.equal(tokens.get('twitch', 'nuovo').accessToken, 'A-NUOVO');
});

test('la migrazione porta il v2 nella doppia e non cancella quello che non apre', () => {
  tokens.save('twitch', 'vecchio', { userId: '2', accessToken: 'x', refreshToken: 'y', scopes: [] });
  const dove = (colonna) => ({ tabella: 'tokens', colonna, riga: 'twitch/vecchio' });
  const rotta = 'enc:2:1:AAAA:BBBB:CCCC:DDDD';
  db.prepare("UPDATE tokens SET access_token=?, refresh_token=? WHERE kind='twitch' AND login='vecchio'")
    .run(v2.cifra('A-DI-IERI', dove('access_token')), rotta);
  assert.ok(grezzo('vecchio', 'access_token').startsWith('enc:2:'));

  assert.ok(migraSegreti() >= 1);
  assert.ok(grezzo('vecchio', 'access_token').startsWith('enc:3:'));
  assert.equal(tokens.get('twitch', 'vecchio').accessToken, 'A-DI-IERI');
  assert.equal(grezzo('vecchio', 'refresh_token'), rotta, 'una busta che non si apre non si riscrive vuota');
  assert.equal(migraSegreti(), 0, 'ripassare non rifà niente');
});
