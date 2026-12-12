// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PAROLA DELLO STREAMER (docs/COLPI.md, «La parola»): «Pew» è la funzione,
// come la chiama la pagina lo decide lo streamer. Dalla sua parola escono gli
// articoli e gli accordi giusti in italiano e in spagnolo, e la pagina la usa
// ovunque, a cominciare dalla scheda «I tuoi …».
import test from 'node:test';
import assert from 'node:assert/strict';

const { cartellaUsaEGetta } = await import('../aiuto.mjs');
const usaEGetta = cartellaUsaEGetta('andrybot-colpi-parola-');
process.on('exit', () => usaEGetta.pulisci());
const { htmlPaginaColpo, parole, T } = await import('../../src/features/colpi-pagina.js');
const { normalizza } = await import('../../src/features/colpi.js');

test('senza parola, quella di serie nella lingua di chi legge', () => {
  assert.deepEqual([parole('it').il_uno, parole('en').un_uno, parole('es').i_tanti], ['il colpo', 'a hit', 'los golpes']);
});

test('gli articoli e gli accordi seguono la parola e il suo genere', () => {
  const it = (uno, tanti, genere) => parole('it', { uno, tanti, genere });
  assert.deepEqual([it('attacco', 'attacchi').il_uno, it('attacco', 'attacchi').i_tanti, it('attacco', 'attacchi').un_uno], ["l'attacco", 'gli attacchi', 'un attacco']);
  assert.deepEqual([it('torta', 'torte', 'f').il_uno, it('torta', 'torte', 'f').un_uno, it('torta', 'torte', 'f').o, it('torta', 'torte', 'f').quest_uno], ['la torta', 'una torta', 'a', 'questa torta']);
  assert.deepEqual([it('arma', 'armi', 'f').il_uno, it('arma', 'armi', 'f').un_uno], ["l'arma", "un'arma"]);
  assert.deepEqual([it('scherzo', 'scherzi').il_uno, it('scherzo', 'scherzi').un_uno, it('scherzo', 'scherzi').i_tanti], ['lo scherzo', 'uno scherzo', 'gli scherzi']);
  assert.deepEqual([it('pew', 'pew').il_uno, it('pew', 'pew').I_tanti], ['il pew', 'I pew']);
  assert.deepEqual([parole('es', { uno: 'tarta', tanti: 'tartas', genere: 'f' }).il_uno, parole('es', { uno: 'tarta', genere: 'f' }).tanti], ['la tarta', 'tarta'], 'senza plurale, il singolare');
  assert.equal(parole('en', { uno: 'egg', tanti: 'eggs' }).un_uno, 'an egg');
  assert.deepEqual(['colpo', 'scherzo', 'attacco'].map((w) => it(w, w).al_uno).concat(it('torta', 'torte', 'f').al_uno), ['al colpo', 'allo scherzo', "all'attacco", 'alla torta'],
    'a + articolo si scrive unito: «accanto al colpo», mai «a il colpo»');
  assert.deepEqual([parole('es').al_uno, parole('es', { uno: 'tarta', genere: 'f' }).al_uno], ['al golpe', 'a la tarta']);
});

test('l\'impostazione si normalizza: testo corto, genere m o f', () => {
  assert.deepEqual(normalizza({}).parola, { uno: '', tanti: '', genere: 'm' });
  assert.deepEqual(normalizza({ parola: { uno: '  torta ', tanti: 'torte', genere: 'f' } }).parola, { uno: 'torta', tanti: 'torte', genere: 'f' });
  assert.deepEqual(normalizza({ parola: { uno: 'x'.repeat(50), genere: 'boh' } }).parola, { uno: 'x'.repeat(30), tanti: 'x'.repeat(30), genere: 'm' });
});

test('la pagina usa la parola: la scheda, le istruzioni, i dati per lo script; mai come HTML', () => {
  const base = { login: 'canale', display: 'Canale', baseUrl: 'https://socialbot.live' };
  const h = htmlPaginaColpo({ ...base, testi: { parola: { uno: 'torta', tanti: 'torte', genere: 'f' } } });
  assert.match(h, /id="cp-tab-miei"[^>]*>I tuoi torte/);
  assert.match(h, /Scegli una torta dall’elenco\./);
  assert.match(h, /data-parola="[^"]*&quot;il_uno&quot;:&quot;la torta&quot;/);
  const s = htmlPaginaColpo({ ...base, testi: { parola: { uno: '<b>x</b>' } } });
  assert.ok(!s.includes('<b>x</b>'), 'la parola dello streamer non diventa HTML');
  const di = htmlPaginaColpo(base);
  assert.match(di, />I tuoi colpi /);
  for (const via of ['cp-p1', 'cp-p2', 'cp-p3', 'cp-conferma', 'cp-zaino']) assert.ok(!di.includes(`id="${via}"`), `niente piu' «${via}»: la pagina e' a schede`);
});

test('ogni testo che nomina la cosa la nomina con la parola: nessun «colpo» scritto a mano', () => {
  const rimasti = [];
  const giro = (o, via) => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'string') { if (/\b(colp[oi]|golpes?|hits?)\b/i.test(v.replace(/Colpisci|Golpea|Hit \{canale\}/g, ''))) rimasti.push(via + k); } else if (v && typeof v === 'object') giro(v, via + k + '.'); } };
  for (const l of ['it', 'en', 'es']) giro(T[l], l + '.');
  assert.deepEqual(rimasti, []);
});
