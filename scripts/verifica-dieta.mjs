// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello della DIETA: la vetrina non paga il pannello.
//
// Sono la stessa pagina — stessa testata, stesso pie', stessa filigrana — ma
// chi ci abita dentro no. Il pannello e' un programma: lo Studio, l'editor
// dell'overlay, la ricerca, il ponte con la regia. La vetrina e' un volantino.
// Finche' i due hanno condiviso l'elenco degli script, la vetrina ha pagato il
// conto del pannello: 434 kB di app.js piu' mezzo megabyte di contorno addosso
// a chi era passato solo a leggere, e il velo di caricamento che restava li'
// finche' quel megabyte non aveva finito di girare.
//
// Qui si apre la home in un browser vero, si pesa OGNI cosa che chiede (gzip,
// come esce da Caddy) e si guarda che:
//  · non chieda nessun file del pannello — l'elenco di quel che le spetta sta
//    in `RISORSE_VETRINA`, e tutto il resto e' del pannello per definizione;
//  · il peso resti sotto il tetto;
//  · la demo, che il pannello lo e' davvero, continui ad avercelo tutto.
//
// Uso: node scripts/verifica-dieta.mjs   (--selftest per provare il cancello)

import './_dati-usa-e-getta.mjs';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { guscioVetrina, guscioPannello, RISORSE_VETRINA } from '../src/web/vetrina-vista.js';

import { chromiumQui } from './_sito.mjs';
import { stringiCss } from '../src/web/minifica.js';
const { pianiPubblici } = await import('../src/features/abbonamenti.js');
const PIANI = pianiPubblici();

const RAD = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(RAD, 'src/web/public');
const CHROMIUM = chromiumQui();
const PLAYWRIGHT = process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.mjs';

// L'AUTOPROVA SULLE COPIE. Il resto del cancello si prova da se' (basta servire
// una vetrina ingrassata), ma la parte sulle copie tocca un file: si rompe
// `anime-vetrina.css` in tre modi, si rilancia il cancello e si pretende il
// rosso. Se una rottura passa inosservata, il cancello non protegge quel che
// dice di proteggere.
const ROTTURE_COPIE = [
  ['anime-vetrina.css', 'p, li { line-height: 1.72; }', '', 'una regola che sparisce dalla copia'],
  ['anime-vetrina.css', 'line-height: 1.72', 'line-height: 1.9', 'una regola che nella copia dice un\'altra cosa'],
  ['anime-vetrina.css', '@keyframes respiro', '@keyframes respiro-che-non-esiste', 'i fotogrammi di un\'animazione che non ci sono piu\''],
  ['style-vetrina.css', '.cookie-banner, .aiuto-banner { position: fixed;', '.cookie-banner-sparita { position: fixed;', 'una regola di style.css che sparisce dalla sua copia'],
  ['style-vetrina.css', '--dur-micro: .16s;', '--dur-micro: .5s;', 'una regola di style.css che nella copia dice un\'altra cosa'],
];

if (process.argv.includes('--selftest')) {
  const io = fileURLToPath(import.meta.url);
  let cieche = 0;
  for (const [file, da, a, che] of ROTTURE_COPIE) {
    const via = path.join(RAD, 'src/web/public', file);
    const orig = fs.readFileSync(via, 'utf8');
    if (!orig.includes(da)) { console.log(`  ?  ${che}  → non so piu' come romperlo: l'autoprova e' scaduta`); cieche++; continue; }
    fs.writeFileSync(via, orig.replace(da, a));
    let rosso = false, uscita = '';
    try { uscita = execFileSync(process.execPath, [io], { cwd: RAD, encoding: 'utf8', stdio: 'pipe' }); }
    catch (e) { rosso = true; uscita = String(e.stdout || ''); }
    fs.writeFileSync(via, orig);
    if (/saltato: manca Chromium/.test(uscita)) { console.log('  ✗  senza Chromium l\'autoprova non prova niente'); process.exit(1); }
    console.log((rosso ? '  ✓  ' : '  ✗  ') + che + (rosso ? '' : '  → PASSA INOSSERVATO'));
    if (!rosso) cieche++;
  }
  console.log(cieche ? `\n${cieche} ${cieche === 1 ? 'rottura non vista' : 'rotture non viste'}: le copie possono scollarsi senza che nessuno lo dica.` : "\nOgni rottura e' vista: le copie non possono scollarsi di nascosto. ✓");
  if (cieche) process.exit(1);
}

const SELFTEST = process.argv.includes('--selftest');

// Il tetto: quel che la home puo' pesare in HTML, CSS e JS messi insieme, una
// volta compressi. Non e' un numero tondo scelto a caso — e' la misura di oggi
// con un po' d'aria sopra. Se un domani si sfora, la domanda giusta non e'
// «alzo il tetto?»: e' «cosa e' rientrato dalla finestra?».
//
// Il 24 settembre 2026 e' entrato, apposta, il disegno: la vetrina disegna le
// sue carte a matita e china come il pannello (docs/DISEGNO.md). Sono 3,8 kB
// di disegno.js e 0,4 kB di regole in anime-vetrina.css; la home e' passata
// da 73,3 a 77,3 kB. Una versione ridotta solo per la vetrina ci sarebbe stata
// sotto, ma sarebbe stata una seconda copia del disegno da tenere uguale alla
// prima. Il tetto va da 75 a 80: la misura di oggi, con la stessa aria sopra.
//
// Lo stesso giorno la home e' arrivata a 80,0 kB: il carattere di riserva con
// le misure di quello vero (0,2 kB) e il ripasso dei tasti (0,4 kB). Invece di
// alzare il tetto si e' tolta la fetta grossa rimasta: style.css, il foglio del
// pannello, 28 kB compressi, di cui la vetrina usa 143 regole su 1374. Adesso
// porta style-vetrina.css (4,5 kB), scritta da scripts/copia-vetrina.mjs e
// sorvegliata qui come la copia di anime.css. La home e' scesa a 56,9 kB, e il
// tetto scende con lei: 60, la misura di oggi con la stessa aria sopra.
//
// Il 25 settembre la home e' arrivata a 60,4 kB: il disegno era cresciuto per
// il pannello (il menu' in ogni forma, la scena delle sezioni, l'urlo, le
// cornici) e la vetrina se lo portava dietro senza usarne niente. Invece di
// alzare il tetto quella parte e' uscita in disegno-pannello.js, che carica
// solo il pannello: la vetrina porta il nucleo e basta.
//
// Il 27 settembre la home era a 60,0 con 14 byte d'aria. Invece di alzare il
// tetto la pagina ha smesso di spedire il rientro dei suoi template (a capo e
// spazi davanti a ogni riga): 170 byte compressi che non disegnavano niente
// (senzaRientro, in vetrina-vista.js, con la prova che si legge uguale).
//
// Il 1 ottobre sono arrivate le spunte disegnate (docs/DISEGNO.md, «Le
// spunte»). Il motore che disegna caselle e pallini a china sta in
// disegno-pannello.js e non nel nucleo: sulla home non c'e' una casella nativa
// che si veda (quelle del configuratore sono nascoste dietro la loro spunta),
// quindi portarlo qui sarebbe stato peso senza niente da disegnare. La home ha
// preso solo le sue spunte disegnate, chieste apposta come il disegno del 24
// settembre: la «v» piena a pennino, centrata e che esce dalla casella (una
// sagoma sola, a numeri interi, per configuratore e listini), e la casella a
// matita fatta coi bordi e un solo elemento in piu'. Limata fin dove la forma
// reggeva (una «v» piu' corta veniva sottile come un segno di testo; la stessa
// sagoma come maschera nel foglio di stile costava 180 byte in piu', perche'
// ripetuta in ogni riga la compressione la scrive quasi gratis), e' arrivata a
// 61464 byte, 24 sopra il 60. Il tetto va a 61: la misura di oggi con l'aria
// di prima.
//
// Lo stesso giorno, guardate da vicino, le spunte avevano difetti veri: la
// «v» della home stretta a 14 pixel, la casella fatta di quattro righe che
// sembrava l'icona «ritaglia». Ora la home scrive il disegno del pannello, dallo
// stesso file (spunta-forma.js). E poi chiesto: ogni spunta unica, che si veda
// fatta a mano. Le dieci spunte della home (tre caselle e sette voci dei piani)
// sono dieci disegni diversi, e un disegno diverso la compressione non lo
// ripete gratis. Limate fin dove la forma regge: i tracciati si scrivono a
// passi relativi (`compatto`, un terzo in meno), e la «v» non si campiona piu'
// rada di cosi', perche' sugli schermi fitti i lati diventerebbero scalini. La
// home e' arrivata a 61,1 kB. Il tetto va a 62: la misura di oggi con l'aria
// di prima.
//
// Il 22 ottobre e' entrata la voce dei colpi degli spettatori: la home e'
// arrivata a 63489 byte, uno sopra il tetto. Invece di alzarlo, la frase si e'
// accorciata finche' diceva lo stesso (63483). La misura ora si stampa anche in
// byte: con cinque byte d'aria, un decimale di kB non basta a vederla.
//
// Il 4 novembre e' entrata la voce del walk-on (docs/WALKON.md), su una home
// che la subathon accorciata aveva lasciato a 63468 byte, 20 sotto il tetto.
// La frase si e' accorciata finche' diceva ancora cosa e' (titolo «Walk-on» uguale
// nelle tre lingue, una riga sola: 63522 → 63510), ma la carta da sola, coi
// suoi campi e la sua voce nell'elenco, costa piu' dei byte d'aria. Cercato
// cosa potesse uscire dalla home: niente che non sia gia' suo (le altre voci
// sono le schede del prodotto, e la pagina non porta piu' il rientro). Il
// tetto va a 63: la misura di oggi (62,0 kB) con l'aria di prima.
//
// L'11 dicembre e' entrata la calligrafia di casa (SocialBot Mano, regolare e
// grassetto) e il collegamento ai contatti nel piede: 64527 byte, 15 sopra il
// tetto. Invece di alzarlo, lo splash dichiara il suo carattere una volta sola
// su #splash invece che su logo e nome, e font.css non ripete piu'
// `font-style: normal`, che e' gia' il valore da solo: 64484.
//
// Lo stesso giorno il testo del sito e' passato alla calligrafia (la faccia
// 'SocialBot Testo') con le sue riserve metriche: 64518, 6 sopra. Invece di
// alzare il tetto sono uscite le due riserve di Archivo, che servivano solo a
// non far saltare il testo quando era in Archivo: 64482.
//
// Il 22 dicembre e' entrato il tasto «Aa» per chi legge male la calligrafia: 902
// byte, 872 sopra il tetto. Invece di alzarlo, i fogli di stile si servono
// stretti come gli script: 1,2 kB in meno qui e di piu' sul pannello.
const TETTO_KB = 63;

let chromium;
if (!CHROMIUM) { console.log('Chromium non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }
try { ({ chromium } = await import(PLAYWRIGHT)); }
catch { console.log('Playwright non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }

const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.woff2': 'font/woff2' };

const GUSCIO = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
const VETRINA = guscioVetrina(GUSCIO, 'it', { kick: true, piani: PIANI });
const PANNELLO = guscioPannello(GUSCIO);

// Le due copie, e i due fogli interi da cui vengono. Per sorvegliarle si
// rimette il foglio intero sulla vetrina, subito prima della sua copia, cioe'
// esattamente dove stava prima: se non cambia niente, la copia e' completa.
const COPIE = [
  { madre: 'anime.css', figlia: 'anime-vetrina.css', chiave: 'conanime' },
  { madre: 'style.css', figlia: 'style-vetrina.css', chiave: 'constyle' },
];
const CON = Object.fromEntries(COPIE.map((c) => [c.chiave, VETRINA.replace(
  `<link rel="stylesheet" href="${c.figlia}">`,
  `<link rel="stylesheet" href="${c.madre}">\n  <link rel="stylesheet" href="${c.figlia}">`)]));
// Il guasto del selftest: la vetrina si riporta in casa il pannello.
const GRASSA = VETRINA.replace('<script src="vetrina-app.js" defer></script>',
  '<script src="app.js" defer></script>\n  <script src="vetrina-app.js" defer></script>');

const srv = http.createServer((req, res) => {
  const via = new URL(req.url, 'http://x');
  const q = decodeURIComponent(via.pathname);
  if (q.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{}'); }
  if (q === '/' || q === '/index.html') {
    const demo = via.searchParams.get('demo') === '1';
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    for (const c of COPIE) if (via.searchParams.get(c.chiave) === '1') return res.end(CON[c.chiave]);
    return res.end(demo ? PANNELLO : (via.searchParams.get('grassa') === '1' ? GRASSA : VETRINA));
  }
  const f = path.join(PUB, q);
  if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TIPI[path.extname(f)] || 'application/octet-stream' });
  // i fogli di stile escono come li serve il sito (minifica.js); gli script no,
  // si pesano i sorgenti: e' una misura piu' severa, e non cambia con terser
  res.end(path.extname(f) === '.css' ? stringiCss(fs.readFileSync(f, 'utf8')) : fs.readFileSync(f));
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const PORTA = srv.address().port;

const b = await chromium.launch({ executablePath: CHROMIUM,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'] });

const nudo = (via) => String(via || '').split('?')[0].replace(/^\.?\//, '');
const gz = (buf) => zlib.gzipSync(buf, { level: 9 }).length;

async function apri(indirizzo) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const chiesti = [];
  p.on('response', async (r) => {
    try {
      const u = new URL(r.url());
      if (u.port !== String(PORTA)) return;
      const corpo = await r.body().catch(() => null);
      chiesti.push({ via: nudo(u.pathname), tipo: path.extname(u.pathname) || '.html', peso: corpo ? gz(corpo) : 0 });
    } catch (e) {  }
  });
  await p.goto(`http://127.0.0.1:${PORTA}${indirizzo}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(700);
  const velo = await p.evaluate(() => !!document.getElementById('splash'));
  await p.close();
  return { chiesti, velo };
}

const guai = [];
const pesoDi = (l, tipi) => l.filter((r) => tipi.includes(r.tipo)).reduce((t, r) => t + r.peso, 0);

// 1) LA VETRINA
const casa = await apri('/');
const ammessi = new Set(RISORSE_VETRINA.map(nudo));
const intrusi = casa.chiesti.filter((r) => ['.js', '.css'].includes(r.tipo) && !ammessi.has(r.via));
for (const i of intrusi) guai.push(`la vetrina chiede ${i.via}, che non e' roba sua (${(i.peso / 1024).toFixed(1)} kB)`);

const peso = pesoDi(casa.chiesti, ['.html', '.js', '.css']);
if (peso > TETTO_KB * 1024) guai.push(`la home pesa ${(peso / 1024).toFixed(1)} kB fra HTML, CSS e JS: il tetto e' ${TETTO_KB}`);
if (casa.velo) guai.push('il velo di caricamento e\' ancora li\' a pagina ferma');

// 2) LA DEMO E' IL PANNELLO, E DEVE AVERLO TUTTO
const demo = await apri('/?demo=1&lang=it');
if (!demo.chiesti.some((r) => r.via === 'app.js')) guai.push('la demo non carica app.js: il pannello non c\'e\'');

// 3) IL SELFTEST: se il pannello rientra dalla finestra, questo cancello deve accorgersene
let selftest = null;
if (SELFTEST) {
  const finta = await apri('/?grassa=1');
  const visti = finta.chiesti.filter((r) => ['.js', '.css'].includes(r.tipo) && !ammessi.has(r.via));
  selftest = visti.some((r) => r.via === 'app.js');
  if (!selftest) guai.push('SELFTEST: ho rimesso app.js nella vetrina e il cancello non se n\'e\' accorto');
}


let misuraCopie = [];
// LA COPIA E' UNA COPIA, PAROLA PER PAROLA. Il confronto a schermo dice se
// manca qualcosa; non dice se una regola copiata e' stata cambiata, perche' una
// regola che la vetrina sovrascrive comunque puo' scollarsi senza spostare un
// pixel. Oggi non si vede, domani — tolta quella che la sovrascriveva — si
// vedrebbe, e nessuno saprebbe perche'. Quindi ogni regola di
// `anime-vetrina.css` deve esistere IDENTICA in `anime.css`.
function regoleDi(css) {
  const pulito = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const norm = (x) => String(x).replace(/\s+/g, ' ').replace(/\s*([{};:,])\s*/g, '$1').trim();
  const fineBlocco = (t, da) => { let liv = 0; for (let k = da; k < t.length; k++) { if (t[k] === '{') liv++; else if (t[k] === '}') { liv--; if (!liv) return k; } } return -1; };
  // Le condizioni di un @media si spezzano e si mettono in ordine: due media
  // annidati e un media solo con la «and» dicono la stessa cosa, e devono dare
  // la stessa chiave. Se no si confronta come e' scritto invece di cosa dice.
  const condizioni = (testa) => norm(testa).replace(/^@(media|supports)/i, '').split(/\band\b/).map((x) => x.trim()).filter(Boolean);
  const fuori = new Set();
  (function gira(testo, dentro) {
    let i = 0;
    while (i < testo.length) {
      const g = testo.indexOf('{', i);
      if (g < 0) break;
      const testa = testo.slice(i, g).trim();
      const fine = fineBlocco(testo, g);
      if (fine < 0) break;
      if (/^@(media|supports)/i.test(testa)) gira(testo.slice(g + 1, fine), dentro.concat(condizioni(testa)));
      else if (testa) fuori.add([...dentro].sort().join(' and ') + '|' + norm(testo.slice(i, fine + 1)));
      i = fine + 1;
    }
  })(pulito, []);
  return fuori;
}
misuraCopie = [];
for (const c of COPIE) {
  const madre = regoleDi(fs.readFileSync(path.join(PUB, c.madre), 'utf8'));
  const figlia = regoleDi(fs.readFileSync(path.join(PUB, c.figlia), 'utf8'));
  const scollate = [...figlia].filter((r) => !madre.has(r));
  if (scollate.length) {
    guai.push(`${scollate.length} regole di ${c.figlia} non esistono piu' uguali in ${c.madre} — la prima: ${scollate[0].slice(0, 120)}`
      + (c.madre === 'style.css' ? ' (rilancia node scripts/copia-vetrina.mjs)' : ''));
  }
  misuraCopie.push({ ...c, quante: figlia.size, scollate: scollate.length });
}

// LE COPIE NON DEVONO SCOLLARSI. `anime-vetrina.css` sono le quarantaquattro
// regole di `anime.css` che la vetrina usa davvero, riscritte nel suo file (piu'
// i fotogrammi delle animazioni che chiamano). Due copie non sorvegliate vanno
// alla deriva in silenzio: qui si rimette `anime.css` sulla vetrina,
// esattamente dove stava prima, e si pretende che NON CAMBI NIENTE.
//
// Si guarda in due modi, e servono tutti e due.
//
//  1. LA PAGINA FERMA. Le animazioni si spengono da tutte e due le parti e si
//     confronta lo stile calcolato di ogni elemento, coi suoi due strati
//     disegnati (::before e ::after) — e' li' che si nascondono le cornici e i
//     riempimenti. Spegnerle non e' una scorciatoia: e' l'unico modo di avere
//     due misure confrontabili, perche' un'animazione fotografata due volte da'
//     due valori diversi anche quando la regola e' identica, e quelle legate
//     allo scorrimento non si fermano nemmeno su un istante preciso.
//  2. QUALI ANIMAZIONI CI SONO. Spente le animazioni, un @keyframes dimenticato
//     nella copia non si vedrebbe piu': la regola `animation: respiro ...` resta
//     scritta uguale, ma senza i suoi fotogrammi non anima niente. Quindi si
//     confronta anche l'ELENCO delle animazioni vive — su quale elemento e con
//     che nome — che e' un dato e non un istante.
//
// Le variabili (--qualcosa) restano fuori: `anime.css` ne dichiara a decine che
// la vetrina non usa, e contarle vorrebbe dire misurare quali variabili
// esistono invece di come si vede la pagina. Una variabile che serve davvero si
// fa sentire nella proprieta' che decide, e quella si confronta.
const CHI = `(el) => el.tagName.toLowerCase()
  + (el.id ? '#' + el.id : '')
  + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : '')`;

// LO STATO DEL DISEGNO NON E' STILE. disegno.js mette «in attesa» i pezzi fuori
// schermo, li traccia quando entrano, e aggiunge le sue tele al corpo della
// pagina: sono fatti di un istante, che dipendono da cosa era sullo schermo in
// quel momento (con l'avviso aggiunto in cima la pagina scende, e un pezzo che
// era dentro finisce fuori). Due caricamenti della stessa pagina li fotografano
// diversi anche con fogli di stile identici. Si tolgono da tutte e due le parti
// prima di misurare: qui si confrontano le regole, non l'orologio.
const SENZA_DISEGNO = `() => {
  document.querySelectorAll('svg.dg-tela').forEach((s) => s.remove());
  document.querySelectorAll('.dg-attesa, .dg-in, .dg-out').forEach((e) => e.classList.remove('dg-attesa', 'dg-in', 'dg-out'));
}`;

const FIRMA = `() => {
  const chi = ${CHI};
  const stile = document.createElement('style');
  stile.textContent = '*, *::before, *::after { animation: none !important; transition: none !important; }';
  document.head.appendChild(stile);
  const uno = (el, pseudo) => {
    const cs = getComputedStyle(el, pseudo || null);
    const righe = [];
    for (let i = 0; i < cs.length; i++) {
      const p = cs[i];
      if (p.startsWith('--')) continue;
      righe.push(p + ':' + cs.getPropertyValue(p));
    }
    return righe.sort().join(';');
  };
  return [...document.querySelectorAll('body *')].map((el) => ({ chi: chi(el), p: [uno(el, null), uno(el, '::before'), uno(el, '::after')] }));
}`;

const ANIMAZIONI = `() => {
  const chi = ${CHI};
  const fuori = [];
  for (const a of document.getAnimations()) {
    const t = a.effect && a.effect.target;
    if (!t || !a.animationName || String(a.animationName).startsWith('dg-')) continue;
    fuori.push(chi(t) + (a.effect.pseudoElement || '') + ' :: ' + a.animationName);
  }
  return fuori.sort();
}`;

// Gli stati che la vetrina sa produrre. A riposo non si vedono: la carta
// d'avviso, il toast, le domande aperte e i pacchetti scelti esistono solo
// quando succede qualcosa, e sono proprio quelli che una copia incompleta
// dimentica.
const ACCENDI = `() => {
  document.querySelectorAll('details').forEach((d) => { d.open = true; });
  document.querySelectorAll('.vt-comp input[type=checkbox]').forEach((c) => { c.checked = true; });
  document.querySelectorAll('[data-pacco]').forEach((b) => b.classList.add('on'));
  const cb = document.getElementById('cookie-banner'); if (cb) cb.hidden = false;
  const t = document.createElement('div'); t.className = 'toast errore'; t.textContent = 'x';
  document.getElementById('toast-box')?.appendChild(t);
  const av = document.createElement('div'); av.className = 'carta avviso blocco pannello';
  av.innerHTML = '<p>x</p><a href="#">y</a><button class="btn">z</button><button class="btn secondario">w</button><button class="btn testo">v</button>';
  document.getElementById('app')?.prepend(av);
}`;

async function guarda(indirizzo, { largo, acceso }) {
  const p = await b.newPage({ viewport: { width: largo, height: 900 } });
  await p.goto(`http://127.0.0.1:${PORTA}${indirizzo}`, { waitUntil: 'networkidle' });
  if (acceso) await p.evaluate(`(${ACCENDI})()`);
  await p.waitForTimeout(500);
  // La pagina mette in attesa del disegno i pezzi fuori schermo quando il
  // browser e' libero (requestIdleCallback in disegno.js). Si aspetta che quel
  // lavoro sia fatto: le code dei momenti liberi vanno in ordine, quindi una
  // chiesta adesso arriva dopo la sua. Senza, le due fotografie da confrontare
  // potevano cadere una prima e una dopo, e differire per l'orologio.
  await p.evaluate(() => new Promise((fatto) => (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(() => requestAnimationFrame(() => fatto()), { timeout: 3000 })));
  await p.evaluate(`(${SENZA_DISEGNO})()`);
  const anim = await p.evaluate(`(${ANIMAZIONI})()`);
  const stile = await p.evaluate(`(${FIRMA})()`);
  await p.close();
  return { anim, stile };
}

const copie = [];
for (const casoBase of [
  { nome: 'a riposo', largo: 1280, acceso: false },
  { nome: 'con tutto acceso (avviso, toast, domande aperte, pacchetti)', largo: 1280, acceso: true },
  { nome: 'sul telefono', largo: 390, acceso: false },
]) for (const copia of COPIE) {
  const caso = { ...casoBase, madre: copia.madre };
  const senza = await guarda('/', caso);
  const con = await guarda(`/?${copia.chiave}=1`, caso);
  let diverse = 0;
  let primo = '';
  if (senza.stile.length !== con.stile.length) {
    guai.push(`${caso.nome}: la pagina ha un numero diverso di elementi (${senza.stile.length} contro ${con.stile.length})`);
  } else {
    for (let i = 0; i < senza.stile.length; i++) {
      for (let k = 0; k < 3; k++) {
        if (senza.stile[i].p[k] === con.stile[i].p[k]) continue;
        diverse++;
        if (!primo) {
          const a = senza.stile[i].p[k].split(';'), c = con.stile[i].p[k].split(';');
          primo = `${senza.stile[i].chi}${['', ' ::before', ' ::after'][k]} → ${(a.find((x, j) => x !== c[j]) || '').slice(0, 70)} invece di ${(c.find((x, j) => x !== a[j]) || '').slice(0, 70)}`;
        }
      }
    }
    if (diverse) guai.push(`${caso.nome}: ${diverse} differenze rimettendo ${caso.madre} — la prima: ${primo}`);
  }
  const mancanti = con.anim.filter((x) => !senza.anim.includes(x));
  const doppie = senza.anim.filter((x) => !con.anim.includes(x));
  if (mancanti.length) guai.push(`${caso.nome}: ${mancanti.length} animazioni che la copia non fa partire — la prima: ${mancanti[0]}`);
  if (doppie.length) guai.push(`${caso.nome}: ${doppie.length} animazioni che la copia fa partire in piu' — la prima: ${doppie[0]}`);
  copie.push({ nome: caso.nome, madre: caso.madre, diverse: diverse + mancanti.length + doppie.length, animazioni: senza.anim.length });
}

await b.close();
srv.close();

const dice = (ok, testo, extra = '') => { console.log(`  ${ok ? '✓' : '✗'} ${testo}${!ok && extra ? ` — ${extra}` : ''}`); return ok; };
console.log('\nLa vetrina non paga il conto del pannello.\n');
const perTipo = (l, t) => (pesoDi(l, [t]) / 1024).toFixed(1);
console.log(`  · home:  ${perTipo(casa.chiesti, '.html')} kB di pagina, ${perTipo(casa.chiesti, '.css')} kB di stile, ${perTipo(casa.chiesti, '.js')} kB di script — ${(peso / 1024).toFixed(1)} kB in tutto (gzip, ${peso} byte su ${TETTO_KB * 1024})`);
console.log(`  · script: ${casa.chiesti.filter((r) => r.tipo === '.js').map((r) => r.via).join(', ') || 'nessuno'}`);
for (const m of misuraCopie) console.log(`  · copie: ${m.quante} regole prese da ${m.madre}, ${m.scollate ? m.scollate + ' scollate' : 'tutte uguali all\'originale'}`);
for (const c of copie) console.log(`  · copie: rimettendo ${c.madre} ${c.nome}, ${c.diverse === 0 ? 'non cambia niente' : c.diverse + ' differenze'}`);
console.log(`  · demo:  ${(pesoDi(demo.chiesti, ['.html', '.js', '.css']) / 1024).toFixed(1)} kB, col pannello intero\n`);
if (SELFTEST) dice(selftest === true, 'il cancello vede il pannello che rientra dalla finestra');
const verde = dice(guai.length === 0, 'la home porta solo la sua roba, e sta sotto il tetto', guai.join(' · '));
console.log(verde ? '\ncollaudo verde ✓\n' : '\ncollaudo ROSSO ✗\n');
process.exit(verde ? 0 : 1);
