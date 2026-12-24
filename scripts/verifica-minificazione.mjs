// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello della MINIFICAZIONE.
//
// Quel che il browser scarica esce minificato e coi nomi interni accorciati
// (src/web/minifica.js). Tre cose devono restare vere, e nessuna delle tre si
// puo' verificare a occhio:
//
// 1. OGNI file servito deve passare la minificazione. Se uno non passa il sito
//    non si rompe — si serve il sorgente — ma quel file resta leggibile senza
//    che nessuno se ne accorga. Qui si accorge il cancello.
// 2. La FILIGRANA deve sopravvivere. E' l'unica cosa che deve restare leggibile
//    in quel che si scarica.
// 3. I nomi di PRIMO LIVELLO devono restare. app.js e compagni sono script
//    classici: le funzioni di primo livello sono globali della pagina e un file
//    chiama quelle di un altro. Se un giorno si accendesse `mangle.toplevel`,
//    il sito si romperebbe in modi difficili da capire — e questo lo prende
//    prima, controllando che una manciata di nomi noti sia ancora li'.
//
// 4. I FOGLI DI STILE stretti devono dire LE STESSE COSE: un browser vero legge
//    il sorgente e la versione servita, e le regole devono essere identiche.
//
// Uso: node scripts/verifica-minificazione.mjs
//      node scripts/verifica-minificazione.mjs --selftest   (deve diventare rosso)

import './_dati-usa-e-getta.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { minificaJs, stringiCss } from '../src/web/minifica.js';
import { apriBrowser } from './_sito.mjs';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(RAD, 'src/web/public');
const SELFTEST = process.argv.includes('--selftest');

// nomi che un file passa a un altro: devono sopravvivere alla minificazione
const PONTI = [
  ['app.js', ['SB_APP']],
  ['overlay-app.js', ['trasformaXY', 'posaElemento']],
  ['presets.js', ['SUONI_PRESET', 'ICONE_OVL', 'FONT_CONT', 'PLAYER_VARS']],
  ['plancia.js', ['SB_PLANCIA']],
  ['suono.js', ['SB_SUONO']],
  ['flusso.js', ['SB_FLUSSO']],
  ['riquadro.js', ['SB_RIQUADRO']],
  ['muro.js', ['SB_MURO']],
  ['subathon.js', ['SB_SUBATHON']],
  ['arena.js', ['SB_ARENA']],
  ['arena-tela.js', ['SB_ARENA_TELA']],
  ['penna.js', ['SB_PENNA']],
  ['disegnati.js', ['SB_DISEGNATI']],
  ['disegno.js', ['SB_DISEGNO']],
  ['spunta-forma.js', ['SB_SPUNTA']],
  ['parole.js', ['SB_PAROLE']],
  ['graf-gif.js', ['SB_GIF']],
  ['emote-animate.js', ['SB_EMOTE']],
];

const files = readdirSync(PUB).filter((f) => extname(f) === '.js').sort();
const guai = [];
let byteDentro = 0, byteFuori = 0, fatti = 0;

for (const nome of files) {
  let sorgente = readFileSync(join(PUB, nome), 'utf8');
  if (SELFTEST && nome === files[0]) sorgente += '\nfunction rotta( { return 1;\n';
  let codice;
  try {
    codice = await minificaJs(sorgente);
  } catch (e) {
    guai.push(`${nome}: non passa la minificazione — ${e?.message || e}`);
    continue;
  }
  fatti++;
  byteDentro += sorgente.length;
  byteFuori += codice.length;
  if (!/ANDRYX-IP/.test(codice) || !/Andrea Taliento/.test(codice)) {
    guai.push(`${nome}: la filigrana non sopravvive alla minificazione`);
  }
  if (codice.length >= sorgente.length) {
    guai.push(`${nome}: minificato non e' piu' piccolo dell'originale`);
  }
  const ponti = (PONTI.find(([f]) => f === nome) || [])[1] || [];
  for (const p of ponti) {
    if (!codice.includes(p)) guai.push(`${nome}: il nome «${p}» sparisce, e lo cerca un altro file`);
  }
}

const fogli = readdirSync(PUB).filter((f) => extname(f) === '.css').sort();
let stileDentro = 0, stileFuori = 0, confrontati = false;
const b = await apriBrowser();
if (!b) console.log('Chromium non c\'e\' su questa macchina: il confronto dei fogli di stile e\' saltato.');
const pagina = b ? await b.newPage() : null;
for (const nome of fogli) {
  const sorgente = readFileSync(join(PUB, nome), 'utf8');
  let stretto = stringiCss(sorgente);
  if (SELFTEST && nome === fogli[0]) stretto = stretto.replace(/ /g, '');
  stileDentro += sorgente.length; stileFuori += stretto.length;
  if (!/ANDRYX-IP/.test(stretto) || !/Andrea Taliento/.test(stretto)) guai.push(`${nome}: la filigrana non sopravvive alla minificazione`);
  if (stretto.length >= sorgente.length) guai.push(`${nome}: minificato non e' piu' piccolo dell'originale`);
  if (!pagina) continue;
  confrontati = true;
  const diversa = await pagina.evaluate(([a, c]) => {
    const leggi = (t) => { const s = new CSSStyleSheet(); s.replaceSync(t); return [...s.cssRules].map((r) => r.cssText.replace(/\s+/g, ' ').replace(/([,:]) /g, '$1')); };
    const x = leggi(a), y = leggi(c);
    if (x.length !== y.length) return `${x.length} regole contro ${y.length}`;
    const i = x.findIndex((r, n) => r !== y[n]);
    return i < 0 ? '' : `${x[i].slice(0, 120)} → ${y[i].slice(0, 120)}`;
  }, [sorgente, stretto]);
  if (diversa) guai.push(`${nome}: stretto dice altro — ${diversa}`);
}
await b?.close();

const risparmio = byteDentro ? Math.round((1 - byteFuori / byteDentro) * 100) : 0;
const dice = (ok, testo, extra = '') => { console.log(`  ${ok ? '✓' : '✗'} ${testo}${!ok && extra ? ` — ${extra}` : ''}`); return ok; };
console.log('\nQuel che il browser scarica non regala la mappa.\n');
let verde = true;
verde = dice(!guai.some((g) => /non passa/.test(g)), `file serviti minificati: ${fatti} su ${files.length}`,
  guai.filter((g) => /non passa/.test(g)).slice(0, 3).join(' · ')) && verde;
verde = dice(!guai.some((g) => /filigrana/.test(g)), 'la filigrana sopravvive a tutti',
  guai.filter((g) => /filigrana/.test(g)).slice(0, 3).join(' · ')) && verde;
verde = dice(!guai.some((g) => /sparisce|piu' piccolo/.test(g)),
  `${risparmio}% in meno da scaricare, e i nomi che i file si scambiano restano`,
  guai.filter((g) => /sparisce|piu' piccolo/.test(g)).slice(0, 3).join(' · ')) && verde;
const altro = guai.filter((g) => /dice altro/.test(g));
verde = dice(!altro.length, `fogli di stile: ${fogli.length}, ${Math.round((1 - stileFuori / stileDentro) * 100)}% in meno${confrontati ? ', e dicono le stesse cose' : ''}`, altro.slice(0, 3).join(' · ')) && verde;

if (SELFTEST) {
  if (confrontati && !altro.length) { console.log('\nAutoprova FALLITA: un foglio di stile guasto passa.\n'); process.exit(1); }
  if (!verde) { console.log('\nAutoprova: un file che non si minifica fa diventare rosso il cancello. ✓\n'); process.exit(0); }
  console.log('\nAutoprova FALLITA: il cancello non si accorge di un file che non passa.\n');
  process.exit(1);
}
console.log(verde ? '\ncancello verde ✓\n' : '\ncancello ROSSO ✗\n');
process.exit(verde ? 0 : 1);
