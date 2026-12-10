// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// CHI SE NE VA NON LASCIA SOCIALBOT AUTORIZZATO (features/revoca.js): prima di
// cancellare si chiede a ogni piattaforma collegata di ritirare il permesso. Una
// piattaforma che non risponde non ferma niente: l'esito lo dice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-revoca-');
const R = await import('../../src/features/revoca.js');
const { tokens } = await import('../../src/db.js');
test.after(() => casa.pulisci());

const chiamate = [];
const fintoFetch = (giù = []) => async (url, o) => {
  chiamate.push({ url: String(url), corpo: String(o.body) });
  return { ok: !giù.some((g) => String(url).includes(g)) };
};

test('ogni piattaforma collegata riceve la sua richiesta, all\'indirizzo giusto', async () => {
  chiamate.length = 0;
  const leggi = (tipo) => ({ broadcaster: { accessToken: 'tw-a', refreshToken: 'tw-r' }, kick: { accessToken: 'k-a', refreshToken: 'k-r' }, youtube: { accessToken: 'y-a', refreshToken: 'y-r' } }[tipo]);
  const e = await R.ritiraTutto('Mario', { fetchImpl: fintoFetch(), leggi });
  assert.deepEqual(e, { twitch: 'ritirato', kick: 'ritirato', youtube: 'ritirato' });
  const tw = chiamate.filter((c) => c.url === R.DOVE.twitch).map((c) => new URLSearchParams(c.corpo).get('token')).sort();
  assert.deepEqual(tw, ['tw-a', 'tw-r'], 'Twitch: l\'access token e il refresh');
  assert.ok(chiamate.some((c) => c.url.startsWith(R.DOVE.kick + '?') && new URL(c.url).searchParams.get('token') === 'k-r'), 'Kick: il refresh, che ritira tutto');
  assert.ok(chiamate.some((c) => c.url === R.DOVE.youtube && new URLSearchParams(c.corpo).get('token') === 'y-r'), 'Google: il refresh');
});

test('una piattaforma giu\' non ferma le altre, e una non collegata non c\'e\' nell\'esito', async () => {
  const leggi = (tipo) => ({ broadcaster: { accessToken: 'a' }, kick: { refreshToken: 'k' } }[tipo]);
  const e = await R.ritiraTutto('x', { fetchImpl: fintoFetch(['kick.com']), leggi });
  assert.deepEqual(e, { twitch: 'ritirato', kick: 'non risponde' });
  const rotto = async () => { throw new Error('rete giu'); };
  assert.deepEqual(await R.ritiraTutto('x', { fetchImpl: rotto, leggi }), { twitch: 'non risponde', kick: 'non risponde' });
});

test('togliere solo l\'accesso ritira solo Twitch: Kick e YouTube aspettano un ritorno', async () => {
  chiamate.length = 0;
  const leggi = (tipo) => ({ broadcaster: { accessToken: 'a' }, kick: { refreshToken: 'k' }, youtube: { refreshToken: 'y' } }[tipo]);
  assert.deepEqual(await R.ritiraTutto('x', { fetchImpl: fintoFetch(), leggi, solo: ['twitch'] }), { twitch: 'ritirato' });
  assert.ok(chiamate.every((c) => c.url === R.DOVE.twitch));
});

test('legge i token veri dalla tabella, per tipo', async () => {
  tokens.save('kick', 'vero', { accessToken: 'ka', refreshToken: 'kr', scopes: [], expiresAt: 0 });
  chiamate.length = 0;
  assert.deepEqual(await R.ritiraTutto('VERO', { fetchImpl: fintoFetch() }), { kick: 'ritirato' });
  assert.equal(new URL(chiamate[0].url).searchParams.get('token'), 'kr');
});
