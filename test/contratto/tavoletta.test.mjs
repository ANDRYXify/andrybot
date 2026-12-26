// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA TAVOLETTA (docs/GRAFICA-TAVOLO.md): le porte da cui passa un tablet che
// disegna sull'editor. Chi non ha un invito resta fuori, ogni persona ha la sua
// stanza, il ponte da fuori casa qui non esiste e niente finisce sul disco.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { classifica } from '../../src/web/argine.js';
import { creaGuscio } from '../../src/web/vetrina.js';
import { archivioDiPassaggio, creaSalotto } from '../../src/features/studio-dispositivi.js';
import { montaTavoletta } from '../../src/web/rotte-tavoletta.js';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '../..'), PUB = join(RAD, 'src/web/public'), SRV = readFileSync(join(RAD, 'src/web/server.js'), 'utf8');

async function banco(salotto = creaSalotto({ archivio: archivioDiPassaggio() })) {
  const app = express(), srv = http.createServer(app); app.use(express.json()); await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${srv.address().port}`;
  montaTavoletta(app, { salotto, requireLogin: (req, res, poi) => (req.get('x-prova') ? poi() : res.status(401).json({})), chiE: (req) => req.get('x-prova'), pagina: join(PUB, 'tavoletta.html'), baseUrl: base });
  const chiama = async (via, corpo, chi) => { const r = await fetch(base + via, { method: corpo ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(chi ? { 'x-prova': chi } : {}) }, body: corpo && JSON.stringify(corpo) }); return { stato: r.status, dati: await r.json().catch(() => null) }; };
  return { salotto, base, chiama, chiudi: () => new Promise((ok) => { srv.closeAllConnections?.(); srv.close(ok); }) };
}

test('dal cancello passano la pagina e le chiamate del tablet, e niente dell’editor', () => {
  assert.match(SRV, /pagina: guscio\.pagina\('tavoletta\.html', '\/tavoletta'\)/); const g = creaGuscio(PUB); g.pagina('tavoletta.html', '/tavoletta');
  for (const via of ['/tavoletta', '/tavoletta/AbC_123', '/api/tavoletta/entra', '/tavoletta.js', '/tavoletta.css', '/js/grafica-pennello.js']) assert.ok(g.aperto(via), `${via} deve aprirsi senza sessione`);
  for (const via of ['/api/tavolo/invito', '/api/tavolo/eventi', '/api/tavolo/segnale', '/js/grafica.js', '/js/grafica-tavoletta.js', '/grafica.css']) assert.equal(g.aperto(via), false, `${via} e' dell'editor: serve la sessione`);
  for (const via of ['/api/tavoletta/segnale', '/api/tavolo/segnale']) assert.equal(classifica('POST', via), 'tempoReale', via);
});

test('la stanza e’ sua: non e’ quella dello Studio, non ha il ponte e cancellando l’account si svuota', () => {
  assert.match(SRV, /const tavolozza = creaSalotto\(\{ archivio: archivioDiPassaggio\(\) \}\);/); assert.match(SRV, /montaTavoletta\(app, \{ salotto: tavolozza, requireLogin, chiE: \(req\) => identitaDi\(currentUser\(req\)\),/, 'la stanza è della persona, non del canale che sta gestendo');
  assert.equal((SRV.match(/salotto\.dimentica\(login\); tavolozza\.dimentica\(login\);/g) || []).length, 2);
});

test('senza sessione l’editor non risponde, e un invito vale una volta', async () => {
  const B = await banco();
  try {
    for (const [via, corpo] of [['/api/tavolo/invito', {}], ['/api/tavolo/segnale', {}], ['/api/tavolo/togli/x', {}], ['/api/tavolo/ice'], ['/api/tavolo/eventi?r=abcdefgh1']]) assert.equal((await B.chiama(via, corpo)).stato, 401, via);
    assert.equal((await B.chiama('/api/tavoletta/entra', { codice: '000000' })).stato, 404);
    const i = (await B.chiama('/api/tavolo/invito', {}, 'andrea')).dati; assert.equal(i.url, `${B.base}/tavoletta/${i.token}`); assert.match(i.codice, /^\d{6}$/);
    const d = (await B.chiama('/api/tavoletta/entra', { token: i.token, nome: 'iPad' })).dati; assert.equal(d.canale, 'andrea'); assert.ok(d.chiave.length > 20);
    assert.equal((await B.chiama('/api/tavoletta/entra', { token: i.token })).stato, 404, 'usato, non vale più'); assert.equal((await B.chiama('/api/tavoletta/entra', { codice: i.codice })).stato, 404, 'e nemmeno il suo codice');
    for (const storto of [{ ...d, chiave: d.chiave + 'x' }, { ...d, canale: 'bea' }, { ...d, canale: 'mai-visto' }, { ...d, id: 'altro' }, {}]) for (const via of ['biglietto', 'segnale', 'ice', 'esci']) assert.equal((await B.chiama('/api/tavoletta/' + via, storto)).stato, 401, via);
    assert.equal((await B.chiama('/api/tavoletta/eventi?b=inventato')).stato, 401);
    const ice = (await B.chiama('/api/tavoletta/ice', d)).dati; assert.equal(ice.turn, false); assert.ok(!JSON.stringify(ice).includes('turn:'));
    assert.equal((await B.chiama('/api/tavolo/togli/' + d.id, {}, 'bea')).stato, 200); assert.equal((await B.chiama('/api/tavoletta/biglietto', d)).stato, 200, 'un altro canale non stacca il mio');
    await B.chiama('/api/tavolo/togli/' + d.id, {}, 'andrea'); assert.equal((await B.chiama('/api/tavoletta/biglietto', d)).stato, 401, 'staccato, la chiave non vale più');
  } finally { await B.chiudi(); }
});

test('chi prova codici a caso si ferma al tetto', async () => {
  const B = await banco();
  try { const stati = []; for (let i = 0; i < 12; i++) stati.push((await B.chiama('/api/tavoletta/entra', { codice: String(100000 + i) })).stato); assert.equal(stati.filter((s) => s === 404).length, 10); assert.equal(stati.at(-1), 429); } finally { await B.chiudi(); }
});

test('l’archivio di passaggio tiene separati i canali e non scrive niente', () => {
  const a = archivioDiPassaggio(); a.salva('Andrea', { id: 'x', nome: 'iPad', impronta: 'i', visto: 1 }); a.visto('andrea', 'x', 9); a.aggiorna('andrea', 'x', { nome: 'Tablet' });
  assert.deepEqual(a.trova('ANDREA', 'x'), { id: 'x', nome: 'Tablet', impronta: 'i', visto: 9 }); assert.equal(a.trova('bea', 'x'), null); assert.equal(a.elenco('andrea').length, 1);
  a.togli('andrea', 'x'); assert.deepEqual(a.elenco('andrea'), []);
  assert.ok(!/studioDispositivi|from '\.\.\/db/.test(readFileSync(join(RAD, 'src/web/rotte-tavoletta.js'), 'utf8')), 'la rotta non conosce il database');
});
