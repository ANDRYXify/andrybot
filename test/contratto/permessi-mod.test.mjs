// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I PERMESSI DI CHI MODERA (docs/MODERATORI.md). La mappa copre ogni porta del
// pannello, le guardie la fanno rispettare su un express vero, e niente di
// quello che e' dello streamer si puo' dare, nemmeno con «Tutto».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { cartellaUsaEGetta } from '../aiuto.mjs';
import { AREE, DI_SERIE, TUTTO, areaDi, areaVoce, normalizza, puo, ripristinabile, vietate } from '../../src/features/permessi-mod.js';

const usaEGetta = cartellaUsaEGetta('andrybot-permessi-');
const { default: express } = await import('express');
const { managers } = await import('../../src/db.js');
const { creaGuardie } = await import('../../src/web/guardie-permessi.js');
test.after(() => usaEGetta.pulisci());
const leggi = (via) => readFileSync(new URL(`../../${via}`, import.meta.url), 'utf8');

const web = new URL('../../src/web/', import.meta.url);
const porte = readdirSync(web).filter((f) => f.endsWith('.js')).flatMap((f) => [...readFileSync(new URL(f, web), 'utf8')
  .matchAll(/app\.(get|post|put|patch|delete)\(\s*'([^']+)',\s*(?:\.\.\.)?(requireLogin|requireOwner|cancelliRegia)\b/g)].map((m) => ({ metodo: m[1], via: m[2], guardia: m[3] })));

test('ogni porta del pannello ha la sua area', () => {
  assert.ok(porte.length > 450, `ne ho lette solo ${porte.length}`);
  assert.deepEqual(porte.filter((p) => !areaDi(p.metodo, p.via)).map((p) => `${p.metodo} ${p.via}`), []);
  const strane = porte.map((p) => areaDi(p.metodo, p.via)).filter((a) => a !== 'sempre' && a !== 'streamer' && !AREE.some((x) => x.id === a));
  assert.deepEqual(strane, []);
});

test('nessuna porta dello streamer finisce fra le cose aperte a tutti', () => {
  assert.deepEqual(porte.filter((p) => p.guardia !== 'requireLogin' && areaDi(p.metodo, p.via) === 'sempre').map((p) => p.via), []);
});

test('ogni impostazione che si salva ha la sua area', () => {
  const s = leggi('src/web/server.js');
  const i = s.indexOf("app.post('/api/streamer/impostazioni', requireLogin"), da = s.lastIndexOf('comeImpostazioni', i), a = Math.max(i, da);
  const pezzo = s.slice(s.indexOf('const no = vietate(b, permessiMod(req));'), s.indexOf("app.get('/api/streamer/impostazioni/storia'"));
  assert.ok(a > 0 && pezzo.length > 10_000, 'non trovo il salvataggio delle impostazioni');
  const voci = new Set([...pezzo.matchAll(/\bif \(b\.([a-zA-Z]+) !== undefined/g)].map((m) => m[1]));
  assert.ok(voci.size > 50, `ne ho lette solo ${voci.size}`);
  assert.deepEqual([...voci].filter((v) => !areaVoce(v)), []);
});

test('con «Tutto» restano fuori moderatori, pagamenti, dati e account dello streamer', () => {
  for (const [m, v] of [['GET', '/api/moderatori'], ['POST', '/api/moderatori'], ['POST', '/api/moderatori/:id/permessi'], ['POST', '/api/moderatori/:id/accetta'], ['DELETE', '/api/moderatori/:id'],
    ['POST', '/api/abbonamento/portale'], ['GET', '/api/streamer/esporta'], ['POST', '/api/streamer/cancella'], ['POST', '/api/streamer/apikey'], ['GET', '/auth/permessi'],
    ['POST', '/api/bolla/apri'], ['POST', '/api/app/autorizza'], ['GET', '/api/account/collegamenti'], ['POST', '/api/streamer/ascolta']]) {
    assert.equal(areaDi(m, v), 'streamer', v);
    assert.equal(puo(TUTTO, areaDi(m, v), 1), false, v);
  }
  assert.equal(puo(TUTTO, '', 1), false, 'una porta senza area e\' chiusa');
});

test('i permessi scritti male non aprono niente in piu\'', () => {
  assert.deepEqual(normalizza(''), { ...DI_SERIE });
  for (const x of ['{rotto', '[]', 'null', '7', [2, 2], null, undefined]) assert.deepEqual(normalizza(x), { ...DI_SERIE });
  const p = normalizza({ soldi: '2', servizi: 1, diretta: 1, bot: 9, inventata: 2, gioco: true, chat: 2, __proto__: { soldi: 2 } });
  assert.equal(p.soldi, 0); assert.equal(p.servizi, 0); assert.equal(p.diretta, 0); assert.equal(p.bot, 1); assert.equal(p.gioco, 1); assert.equal(p.chat, 2);
  assert.ok(!('inventata' in p));
  assert.equal(normalizza({ chat: 0 }, TUTTO).bot, 2, 'quello che non arriva resta com\'era');
});

test('il salvataggio unico guarda voce per voce', () => {
  const soloChat = normalizza({ ...Object.fromEntries(AREE.map((a) => [a.id, 0])), chat: 1 });
  assert.deepEqual(vietate({ arrivi: {}, donazioni: {}, giochi: true, mainata: 1, tono: undefined }, soloChat), ['donazioni', 'giochi', 'mainata']);
  assert.deepEqual(vietate({ donazioni: {} }, normalizza('')), ['donazioni']);
  assert.deepEqual(vietate({ donazioni: {} }, { ...TUTTO }), []);
  assert.deepEqual(vietate({ donazioni: {}, mainata: 1 }, null), [], 'lo streamer salva tutto');
  const adesso = { donazioni: { kofi: 'mio' }, arrivi: 1, giochi: true };
  assert.deepEqual(ripristinabile({ donazioni: { kofi: 'altro' }, arrivi: 2, tono: 'x' }, adesso, soloChat), { donazioni: { kofi: 'mio' }, arrivi: 2, giochi: true });
});

test('le guardie, su un server vero: valgono subito, e per quel canale solo', async (t) => {
  const app = express(); app.use(express.json());
  const currentUser = (req) => (req.headers['x-chi'] ? JSON.parse(req.headers['x-chi']) : null);
  const { requireLogin, requireOwner } = creaGuardie({ currentUser, identitaDi: (u) => u.identita, managers });
  const si = (req, res) => res.json({ ok: true });
  app.get('/api/streamer/regia', requireLogin, si); app.get('/api/streamer/timer', requireLogin, si); app.get('/api/sondaggi/stato', requireOwner, si);
  app.post('/api/moderatori/:id/permessi', requireOwner, si); app.get('/api/senza-area', requireLogin, si); app.get('/api/notifiche', requireLogin, si);
  const s = app.listen(0); await new Promise((r) => s.once('listening', r)); t.after(() => s.close());
  const chiedi = async (via, chi, method = 'GET') => (await fetch(`http://127.0.0.1:${s.address().port}${via}`, { method, headers: chi ? { 'x-chi': JSON.stringify(chi) } : {} })).status;
  const m = managers.invita('anna', 'luca', { token: 'a', expires: 0 }); managers.attiva('anna', 'luca');
  managers.invita('bea', 'luca', { token: 'b', expires: 0 }); managers.attiva('bea', 'luca');
  const daAnna = { login: 'anna', role: 'moderatore', identita: 'luca' }, daBea = { ...daAnna, login: 'bea' }, anna = { login: 'anna', role: 'proprietario', identita: 'anna' };

  assert.equal(await chiedi('/api/streamer/timer', null), 401);
  assert.equal(await chiedi('/api/streamer/timer', daAnna), 200, 'di serie, come prima');
  assert.equal(await chiedi('/api/sondaggi/stato', daAnna), 403, 'di serie niente sondaggi');
  assert.ok(managers.mettiPermessi('anna', m.id, normalizza({ ...DI_SERIE, gioco: 2, chat: 0 })));
  assert.equal(await chiedi('/api/sondaggi/stato', daAnna), 200, 'glieli ha dati');
  assert.equal(await chiedi('/api/streamer/timer', daAnna), 403, 'e gli ha tolto la chat');
  assert.equal(await chiedi('/api/sondaggi/stato', daBea), 403, 'dall\'altro canale non cambia niente');
  managers.mettiPermessi('anna', m.id, { ...TUTTO });
  assert.equal(await chiedi(`/api/moderatori/${m.id}/permessi`, daAnna, 'POST'), 403, 'i permessi non se li da\' da solo');
  assert.equal(await chiedi('/api/senza-area', daAnna), 403);
  assert.equal(await chiedi('/api/notifiche', daAnna), 200);
  for (const v of ['/api/senza-area', '/api/streamer/regia', '/api/sondaggi/stato']) assert.equal(await chiedi(v, anna), 200, 'lo streamer passa sempre');
  assert.equal(managers.mettiPermessi('bea', m.id, { ...TUTTO }), false, 'un canale non tocca i moderatori di un altro');
  assert.equal(await chiedi('/api/streamer/timer', { login: 'anna', role: 'moderatore', identita: 'sconosciuto' }), 200, 'chi modera davvero lo decide la sessione, non i permessi');
});

test('pannello e server parlano delle stesse aree', () => {
  const app = leggi('src/web/public/app.js');
  const pezzo = app.slice(app.indexOf('const PERMESSI_AREE = ['), app.indexOf('const PERMESSI_DELICATI'));
  const righe = [...pezzo.matchAll(/^ {2}\['([a-z]+)', \(\) => L\([^\n]*\)(, null)?,$/gm)].map((m) => ({ id: m[1], solo: !!m[2] }));
  assert.deepEqual(righe, AREE.map((a) => ({ id: a.id, solo: !!a.solo })));
  const schede = app.slice(app.indexOf('const SCHEDA_PERMESSO = {'), app.indexOf('const puoFare = '));
  for (const [, area] of schede.matchAll(/: \['([a-z]+)', [12]\]/g)) assert.ok(area === 'streamer' || AREE.some((a) => a.id === area), area);
});
