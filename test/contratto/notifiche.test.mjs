// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La campanella fra il server e il pannello (docs/NOTIFICHE.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const leggi = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const APP = leggi('src/web/public/app.js'), SRV = leggi('src/web/server.js');
const C = APP.slice(APP.indexOf('const CAMPANA = {'), APP.indexOf('function pannelloConsolify('));

test('ogni avviso a uno streamer dice dove si rimedia, o e\' una domanda aperta', () => {
  const file = ['src/bot.js', 'src/web/server.js', 'src/web/rotte-walkon.js', ...readdirSync(new URL('../../src/features/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'recapito.js').map((f) => 'src/features/' + f)];
  let quanti = 0;
  for (const f of file) for (const [, dentro] of leggi(f).matchAll(/avvisaStreamer\([^{\n]*\{([\s\S]*?)\n\s*testo:/g)) {
    quanti++;
    assert.match(dentro, /genere: 'attese'|vai: '|chiave: 'sospeso-/, `${f}: ${dentro.trim().slice(0, 90)}`);
    const vai = dentro.match(/vai: '([a-z]+)'/)?.[1];
    if (vai) assert.ok(APP.includes(`pannello('${vai}'`), `${f}: la scheda «${vai}» esiste`);
    assert.match(dentro, /gruppo: '|chiave: '[a-z]+-/, `${f}: senza gruppo non arriverebbe nella campanella`);
  }
  assert.ok(quanti >= 12, `ne trovo ${quanti}`);
});

test('niente finestra in mezzo all\'ingresso: si apre solo se la tocchi, e il foglietto si sa trattenere', () => {
  const carica = C.slice(C.indexOf('async function caricaNotifiche('), C.indexOf('\n}\n'));
  assert.doesNotMatch(carica, /showModal|apriNotifiche/);
  assert.equal((C.match(/showModal\(\)/g) || []).length, 1);
  const s = C.slice(C.indexOf('function strisciaNotifiche('));
  assert.match(s, /d\.scelte\.striscia === false \|\| d\.inOnda \|\| occupatoPerInvito\(\)/);
});

test('un moderatore non tocca niente, e il server lo ripete', () => {
  assert.match(SRV, /app\.delete\(\['\/api\/notifiche', '\/api\/notifiche\/:id'\], requireOwner,/);
  assert.match(SRV, /notifiche\.elenco\(u\.login, \{ proprietario,/);
  assert.match(C, /CAMPANA\.d\?\.proprietario \? scelteNotificheHtml\(\) : ''/);
});

test('quello che si aggiusta da solo si toglie', () => {
  assert.match(leggi('src/bot.js'), /notifiche\.risolvi\(login, 'chat'\)/);
  assert.match(SRV, /if \(ok\) notifiche\.risolvi\(st\.login, 'spotify'\)/);
  assert.match(SRV, /if \(vivo\) notifiche\.risolvi\(login, 'pagamento'\)/);
});
