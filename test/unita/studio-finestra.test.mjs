// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LO STUDIO NELLA SUA FINESTRA (docs/DIRETTA.md, «Come OBS, di serie» e
// «Registrare»): la disposizione dei pannelli, i tasti e i formati. Il resto lo
// guarda scripts/verifica-studio-obs.mjs in un browser vero.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DI_SERIE, davanti, normalizza, sposta, unisci } from '../../src/web/public/js/studio-obs.js';
import * as T from '../../src/web/public/js/studio-tasti.js';
import { dove, formati, scelte } from '../../src/web/public/js/studio-registra.js';

const ZONE = ['sx', 'dx', 'giu', 'via'], tutti = (s) => [...ZONE.flatMap((z) => s[z]), ...Object.values(s.sotto).flat()].sort();

test('qualunque cosa ci sia salvata, ogni pannello c\'è una volta sola e le misure stanno in piedi', () => {
  for (const v of [null, 'x', 7, {}, { sx: ['chat', 'chat', 'finto'], giu: ['chat'] }, { mis: { giu: -5, dx: 1e9 }, pesi: { chat: 'x' } }]) {
    const s = normalizza(v);
    assert.deepEqual(tutti(s), tutti(DI_SERIE), JSON.stringify(v));
    assert.ok(Object.values(s.mis).every((n) => n > 50 && n <= 1600) && Object.values(s.pesi).every((n) => n >= 10));
  }
  assert.deepEqual(normalizza({ sx: ['chat', 'finto'] }).sx, ['chat']);
});

test('spostare un pannello non ne perde e non ne tocca altri', () => {
  const s = sposta(DI_SERIE, 'scene', 'giu', 2);
  assert.deepEqual(s.giu.slice(0, 2), ['fonti', 'scene']);
  for (const z of ZONE) for (const n of [0, 1, 99]) assert.deepEqual(tutti(sposta(DI_SERIE, 'mixer', z, n)), tutti(DI_SERIE));
  assert.deepEqual(sposta(DI_SERIE, 'finto', 'dx'), normalizza(DI_SERIE));
  assert.deepEqual(DI_SERIE.via, ['remoti', 'obiettivi'], 'quella di serie resta com\'è');
});

test('due pannelli insieme stanno in un posto solo, e chi se ne va non trascina gli altri', () => {
  const s = unisci(DI_SERIE, 'mixer', 'chat');
  assert.deepEqual(s.sotto.chat, ['attivita', 'numeri', 'mixer']);
  assert.equal(davanti(s, 'chat'), 'mixer', 'quello che sposti si vede');
  assert.deepEqual(tutti(s), tutti(DI_SERIE));
  const via = sposta(s, 'chat', 'via');
  assert.ok(via.dx.includes('attivita') && !via.dx.includes('chat'), 'tolto il primo, il posto passa al secondo');
  assert.deepEqual(via.sotto.attivita, ['numeri', 'mixer']);
  assert.deepEqual(tutti(via), tutti(DI_SERIE));
  for (const a of tutti(DI_SERIE)) for (const b of tutti(DI_SERIE)) assert.deepEqual(tutti(unisci(s, a, b)), tutti(DI_SERIE), `${a} con ${b}`);
  assert.deepEqual(normalizza({ sotto: { chat: ['chat', 'prop', 'finto'], finto: ['mixer'] }, davanti: { chat: 'scene' } }).davanti, {});
});

test('chi aveva già la sua disposizione la ritrova, coi pannelli nuovi a scheda', () => {
  const sua = { sx: ['chat'], dx: ['prop'], giu: ['scene', 'fonti', 'mixer', 'ctrl'], via: ['trans', 'remoti'], mis: { giu: 240 }, pesi: {} };
  const s = normalizza(sua);
  assert.deepEqual([s.sx, s.dx, s.giu, s.mis.giu], [sua.sx, sua.dx, sua.giu, 240]);
  assert.deepEqual(s.sotto, { prop: ['canale'], chat: ['attivita', 'numeri'] });
  assert.ok(['trans', 'remoti', 'tasti', 'azioni', 'obiettivi'].every((d) => s.via.includes(d)));
});

test('un tasto globale non ruba le lettere ne\' il copia e incolla, e ne comanda una sola', () => {
  for (const c of ['F1', 'F24', 'num5', 'Ctrl+Shift+M', 'Alt+1']) assert.ok(T.valido(c), c);
  for (const c of ['', 'A', '7', 'Shift+A', 'Ctrl+C', 'Super+V', 'Ctrl', 'F25', 'Ctrl+Ctrl+M', 'Ctrl+Escape', null, {}]) assert.ok(!T.valido(c), String(c));
  assert.deepEqual(T.normalizza({ mic: 'F5', desk: 'F5', scena1: 'A', altro: 'F6' }), { mic: 'F5' });
  assert.equal(T.daEvento({ code: 'KeyM', ctrlKey: true, shiftKey: true }), 'Ctrl+Shift+M');
  assert.equal(T.daEvento({ code: 'ShiftLeft', shiftKey: true }), '');
  assert.equal(T.trova({ scena2: 'F8' }, 'F8'), 'scena2');
  assert.equal(T.trova({}, ''), '');
  assert.deepEqual([T.mostra('Ctrl+Shift+M'), T.mostra('Shift+Super+M', true), T.mostra('num5'), T.mostra('')], ['Ctrl+Shift+M', '⇧⌘M', 'Num 5', '']);
});

test('si registra in MP4 solo dove c\'è, e un disco pieno si dice', async () => {
  const ci = formati((t) => t.startsWith('video/webm'));
  assert.deepEqual(Object.keys(ci), ['webm']);
  assert.deepEqual(scelte({ formato: 'mp4', qualita: 'boh', conLive: 'si' }, ci), { formato: 'webm', qualita: 'alta', conLive: false });
  assert.equal(scelte(null, formati(() => true)).formato, 'mp4');
  const f = await dove('webm', { app: { registra: async (c) => ({ ok: c === 'apri', nome: 'n' }) } });
  await assert.rejects(f.scrivi(new Blob(['x'])), { codice: 'disco' });
  await assert.rejects(dove('webm', { app: { registra: async () => ({ ok: false }) } }), { codice: 'disco' });
});
