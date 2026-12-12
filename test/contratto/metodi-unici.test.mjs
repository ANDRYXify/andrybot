// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// UN METODO, UN NOME. In una classe JavaScript due metodi con lo stesso nome non
// sono un errore: vince l'ultimo, in silenzio. È successo in src/bot.js: la
// sveglia del rapporto (`_sveglia(ch)`) e quella della pubblicità
// (`_sveglia(ch, quale, quando, fa)`); la seconda copriva la prima, e il bot
// cadeva a ogni avvio con un'attività in pausa («fa is not a function»).
// Qui si leggono tutte le classi di src/ e un nome ripetuto non passa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';

const RAD = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const SRC = join(RAD, 'src');

function file(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? file(p) : /\.(m?js)$/.test(n) ? [p] : [];
  });
}

function leggi(testo) {
  for (const sourceType of ['module', 'script']) {
    try { return acorn.parse(testo, { ecmaVersion: 'latest', sourceType, allowHashBang: true, locations: true }); } catch { /* prova l'altro modo */ }
  }
  return null;
}

function doppioni(ast) {
  const trovati = [];
  const visita = (n) => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'ClassBody') {
      const visti = new Map();
      for (const m of n.body) {
        if (m.type !== 'MethodDefinition' && m.type !== 'PropertyDefinition') continue;
        if (m.computed || !m.key) continue;
        const nome = m.key.name ?? m.key.value;
        const tipo = m.kind === 'get' || m.kind === 'set' ? m.kind : 'valore';
        const k = (m.static ? 'static ' : '') + (m.key.type === 'PrivateIdentifier' ? '#' : '') + nome;
        const prima = visti.get(k) || [];
        if (prima.includes('valore') || tipo === 'valore' && prima.length || prima.includes(tipo)) trovati.push({ nome: k, riga: m.loc?.start?.line });
        visti.set(k, [...prima, tipo]);
      }
    }
    for (const v of Object.values(n)) {
      if (Array.isArray(v)) v.forEach(visita);
      else if (v && typeof v === 'object' && typeof v.type === 'string') visita(v);
    }
  };
  visita(ast);
  return trovati;
}

test('nessuna classe di src/ ha due metodi con lo stesso nome', () => {
  const tutti = file(SRC);
  assert.ok(tutti.length > 100, `trovo ${tutti.length} file: il test starebbe guardando nel vuoto`);
  const male = [];
  let classi = 0;
  for (const f of tutti) {
    const testo = readFileSync(f, 'utf8');
    if (!/\bclass\s/.test(testo)) continue;
    const ast = leggi(testo);
    if (!ast) continue;
    classi++;
    for (const d of doppioni(ast)) male.push(`${relative(RAD, f)}:${d.riga} ${d.nome}`);
  }
  assert.ok(classi > 5, `leggo ${classi} file con classi: troppo pochi`);
  assert.deepEqual(male, [], 'un nome ripetuto: vince l\'ultimo e il primo sparisce senza dirlo');
});

test('il controllo vede davvero un doppione, e lascia stare getter e setter', () => {
  const ast = leggi('class A { _sveglia(ch) {} get x() {} set x(v) {} static y() {} y() {} _sveglia(ch, quale, quando, fa) {} }');
  assert.deepEqual(doppioni(ast).map((d) => d.nome), ['_sveglia']);
});

// Lo stesso genere di guasto silenzioso: il primo giro dei canali chiamava
// this.chatYT.giri prima che la chat di YouTube nascesse («reading 'giri'»),
// e per il primo minuto nessuna chat di YouTube si accendeva.
test('la chat di YouTube nasce prima del primo giro dei canali', () => {
  const bot = readFileSync(join(SRC, 'bot.js'), 'utf8');
  const nasce = bot.indexOf('this.chatYT = new ChatYoutube(');
  const giro = bot.indexOf('await this.syncChannels();');
  assert.ok(nasce > 0 && giro > 0, 'trovo tutti e due');
  assert.ok(nasce < giro, 'prima nasce, poi il giro la accende');
});
