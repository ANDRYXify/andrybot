// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL CARATTERE PIU' SEMPLICE: un tasto, tutto il sito, e la scelta resta.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const leggi = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

function pagina(salvato) {
  const attr = {}, sul = {}, memoria = new Map(salvato ? [['scrittura', salvato]] : []);
  const documentElement = { lang: 'it', style: { setProperty() {} }, getAttribute: (k) => attr[k] ?? null, setAttribute: (k, v) => { attr[k] = v; }, removeAttribute: (k) => { delete attr[k]; } };
  const window = {};
  vm.runInNewContext(leggi('src/web/public/tema.js'), {
    window, location: { search: '' }, localStorage: { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v) },
    document: { documentElement, addEventListener: (e, f) => { sul[e] = f; }, querySelectorAll: () => [], querySelector: () => null },
  });
  const tocca = () => sul.click({ preventDefault() {}, target: { closest: (s) => (s === '[data-scrittura-toggle]' ? {} : null) } });
  return { window, memoria, tocca, attr };
}

test('un tocco lo semplifica, un altro lo riporta, e la scelta resta', () => {
  const p = pagina();
  assert.equal(p.attr['data-scrittura'], undefined, 'di base c\'e\' quello disegnato');
  p.tocca();
  assert.equal(p.attr['data-scrittura'], 'semplice');
  assert.equal(pagina(p.memoria.get('scrittura')).attr['data-scrittura'], 'semplice', 'la pagina dopo lo trova gia\' fatto');
  p.tocca();
  assert.equal(p.attr['data-scrittura'], undefined);
  assert.equal(pagina(p.memoria.get('scrittura')).attr['data-scrittura'], undefined);
});

test('vince anche su un aspetto personalizzato, e il tasto del pannello c\'e\'', () => {
  const css = leggi('src/web/public/tema.css');
  assert.match(css, /:root\[data-scrittura="semplice"\] \{ --mano: var\(--semplice\) !important; --testo-font: var\(--semplice\) !important; \}/);
  assert.match(leggi('src/web/public/app.js'), /const tema = toggleScritturaHtml\(\) \+ toggleTemaHtml\(\);/);
  assert.match(leggi('src/web/vetrina-vista.js'), /class="lingua-sel"[\s\S]{0,400}data-scrittura-toggle/, 'e sulla pagina iniziale sta accanto alla lingua');
  assert.doesNotMatch(leggi('src/web/public/tema.js'), /app\.js/, 'tema.js e\' di tutti: se nomina il programma del pannello, il cancello lo apre a chiunque');
});
