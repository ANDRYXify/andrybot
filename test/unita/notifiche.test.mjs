// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA CAMPANELLA (src/features/notifiche.js, docs/NOTIFICHE.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('andrybot-notifiche-');
process.on('exit', () => usaEGetta.pulisci());
const { notificheDb, managers, streamers } = await import('../../src/db.js');
const n = await import('../../src/features/notifiche.js');
const { avvisaStreamer } = await import('../../src/features/recapito.js');
const T = (t) => ({ it: t, en: t + ' en', es: t + ' es' });
const ORA = Date.now();

test('la stessa cosa che torna e\' una riga sola, che conta e risale', () => {
  const v = (chiave, ora) => n.registra('anna', { gruppo: 'spotify', titolo: T('Spotify'), testo: T('x'), vai: 'musica', chiave }, { ora });
  v('g1', ORA); v('g1', ORA + 1);
  assert.equal(n.elenco('anna')[0].quante, 1, 'la stessa volta ridetta non conta due');
  n.registra('anna', { gruppo: 'antispam', titolo: 'Spam', chiave: 'a' }, { ora: ORA + 5 });
  v('g2', ORA + 10);
  const [prima, seconda] = n.elenco('anna');
  assert.deepEqual([prima.titolo, prima.quante, prima.letta, seconda.titolo], ['Spotify', 2, false, 'Spam']);
  notificheDb.lette('anna', [prima.id]);
  assert.equal(n.elenco('anna')[0].letta, true);
  v('g3', ORA + 20);
  assert.deepEqual([n.elenco('anna')[0].letta, n.elenco('anna')[0].quante], [false, 1], 'dopo averla letta si ricomincia a contare');
  assert.equal(n.elenco('anna', { lingua: 'es' })[0].titolo, 'Spotify es');
});

test('quello che si aggiusta da solo se ne va', () => {
  n.registra('bea', { gruppo: 'chat', titolo: '⚠️ Il bot non entra' });
  assert.equal(n.elenco('bea')[0].titolo, 'Il bot non entra', 'senza il simbolo di Telegram');
  assert.equal(n.risolvi('BEA', 'chat'), true);
  assert.deepEqual(n.elenco('bea'), []);
});

test('le scelte: si spegne tutto tranne i soldi e l\'account', () => {
  const s = n.normScelte({ canale: 'mai', conto: 'mai', novita: 'boh', piccole: 'mai', striscia: false, altro: 1 });
  assert.deepEqual(s, { attese: 'subito', canale: 'mai', conto: 'subito', novita: 'subito', piccole: 'mai', server: 'subito', striscia: false, versioni: true });
  assert.equal(n.normScelte({ striscia: true }, s).canale, 'mai', 'una scelta nuova non tocca le altre');
  assert.equal(n.registra('ciro', { gruppo: 'x', titolo: 'x' }, { scelte: s }), false);
  assert.equal(n.registra('ciro', { genere: 'conto', gruppo: 'pagamento', titolo: 'x' }, { scelte: s }), true);
});

test('un moderatore non vede i conti, e non decide chi entra nella squadra', () => {
  managers.chiedi('ciro', 'gigi', { display: 'Gigi' });
  assert.equal(n.elenco('ciro').length, 1);
  assert.equal(n.elenco('ciro', { proprietario: false }).length, 0);
  assert.deepEqual(n.attese('ciro').map((a) => [a.tipo, a.quante, a.da]), [['moderatore', 1, 'Gigi']]);
  assert.deepEqual(n.attese('ciro', { proprietario: false }), []);
  managers.rifiuta('ciro', managers.get('ciro', 'gigi').id);
  assert.deepEqual(n.attese('ciro'), [], 'risposto: la domanda non c\'e\' piu\', senza segnare niente');
  assert.deepEqual(n.attese('dora', { gruppo: 2, rapporti: 1, attacchi: 3 }).map((a) => a.tipo + a.quante), ['gruppo2', 'attacco3', 'rapporto1']);
  assert.deepEqual(n.attese('dora', { permesso: { area: 'saluti', volte: 6 } }), [{ tipo: 'permesso', area: 'saluti', volte: 6 }]);
});

test('ogni avviso passa dalla campanella, anche per chi non ha ne\' Telegram ne\' mail; le attese no', async () => {
  const r = await avvisaStreamer('elena', { chiave: 'perso-2026-12-22', oggetto: T('Un avviso perso'), testo: T('su Discord'), vai: 'dirette' });
  assert.deepEqual([r.telegram, r.mail], [false, false]);
  const [v] = n.elenco('elena', { lingua: 'en' });
  assert.deepEqual([v.titolo, v.testo, v.vai, v.genere], ['Un avviso perso en', 'su Discord en', 'dirette', 'canale']);
  await avvisaStreamer('elena', { chiave: 'mod-gigi', genere: 'attese', oggetto: 'x' });
  assert.equal(n.elenco('elena').length, 1, 'una domanda aperta si guarda dov\'e\', non se ne fa una copia');
});

test('non cresce per sempre, e non tocca gli altri canali', () => {
  for (let i = 0; i < 70; i++) n.registra('fabio', { gruppo: 'g' + i, titolo: 'n' + i }, { ora: ORA + i });
  const v = n.elenco('fabio');
  assert.equal(v.length, 60); assert.equal(v[0].titolo, 'n69');
  n.registra('fabio', { gruppo: 'tardi', titolo: 'tardi' }, { ora: ORA + 100 * 24 * 3600_000 });
  assert.deepEqual(n.elenco('fabio').map((x) => x.titolo), ['tardi'], 'dopo tre mesi se ne vanno');
  notificheDb.togli('elena', n.elenco('fabio')[0].id);
  notificheDb.lette('elena', [n.elenco('fabio')[0].id]);
  assert.equal(n.elenco('fabio')[0].letta, false);
  notificheDb.svuota('fabio');
  assert.equal(n.elenco('fabio').length, 1, 'si svuotano solo quelle lette');
});

test('le novità dello Studio: chi usa l\'app le ha fra le altre, chi no in un diario; e la sua scelta vince', async () => {
  assert.equal(n.comeStudio({}, false), 'zitta'); assert.equal(n.comeStudio({}, true), 'subito');
  assert.equal(n.comeStudio({ studio: 'mai' }, true), 'mai'); assert.equal(n.comeStudio({ studio: 'subito' }, false), 'subito');
  assert.equal('studio' in n.normScelte({ canale: 'mai' }), false, 'finche\' non sceglie lui non si salva niente');
  assert.equal(n.normScelte({ studio: 'zitta' }).studio, 'zitta'); assert.equal('studio' in n.normScelte({ studio: 'boh' }), false);
  const app = await import('../../src/features/app-studio.js');
  const { iscritto } = app.iscrizioneDa({ sistemi: ['macos'], impegno: true });
  app.presa('dora'); assert.equal(app.laUsa('dora'), false, 'senza iscrizione lo scarico non conta');
  app.iscrivi('dora', iscritto); assert.equal(app.laUsa('dora'), false, 'iscritta, ma senza l\'app');
  app.presa('dora'); assert.equal(app.laUsa('dora'), true);
  app.esci('dora'); assert.equal(app.laUsa('dora'), false);
});
