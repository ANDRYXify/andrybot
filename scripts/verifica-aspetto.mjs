// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ASPETTO SU MISURA, PROVATO COI GESTI (docs/ASPETTO.md).
//
// La funzione pura la prova il contratto (test/contratto/aspetto.test.mjs). Qui
// si apre il pannello e si fa quello che fa una persona: una veste pronta, un
// colore, il carattere, la grandezza, il proprio CSS, il ritorno alla veste di
// serie. E si guarda quello che il browser ha dipinto davvero, non le scelte.
//
// LE PROMESSE:
//   · senza scelte la radice e' pulita: nessuna variabile scritta, nessun
//     foglio in piu';
//   · con una veste addosso i clic restano clic (colore, casella, link);
//   · ogni veste si legge almeno quanto quella di serie (testo 12);
//   · il tasto nel piede del menu porta alla carta;
//   · ogni veste pronta si dipinge e si legge: pagina, carta, testo e tasto
//     pieno misurati sui colori veri; il tema dipinto segue il colore;
//   · un colore scelto apposta per non leggersi si ritocca, e la carta lo dice;
//   · ogni manopola muove davvero qualcosa sullo schermo, e «di serie» lo
//     rimette com'era;
//   · ogni tema ha la sua veste: il tasto in alto passa dall'una all'altra;
//   · il CSS della persona arriva per ultimo, e `url(` non arriva: nessuna
//     chiamata parte verso un altro sito;
//   · una veste incollata si indossa;
//   · i temi interi si mettono con un tocco, nel pannello e nello Studio: ogni
//     scritta si legge, anche attraverso il vetro, e si torna a com'era;
//   · «Rimetti l'aspetto di serie» ripulisce la radice;
//   · `tema.js` veste il primo disegno, prima che arrivi il resto;
//   · con `?aspetto=serie` si entra con la veste di fabbrica, e la carta lo dice;
//   · la demo si apre con la veste di serie anche su un dispositivo che ne ha
//     una, e non la tocca;
//   · tema, aspetto e menù stanno nella pagina Personalizzazione; «come il
//     dispositivo» segue il dispositivo; il menù a destra non copre niente e
//     non e' coperto; la lingua scelta li' cambia il pannello;
//   · a 130 % nessuna pagina e' piu' larga dello schermo, ne' sul telefono ne'
//     sul computer.
//
// Uso: node scripts/verifica-aspetto.mjs [--foto <cartella>]
//      --selftest serve i file rotti in ventiquattro modi e pretende venticinque rossi.
import './_dati-usa-e-getta.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { apriSito, apriBrowser } from './_sito.mjs';
import { ponteFinto } from './_studio.mjs';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(RAD, 'src/web/public');
const SELFTEST = process.argv.includes('--selftest');
const iFoto = process.argv.indexOf('--foto');
const FOTO = iFoto > 0 ? process.argv[iFoto + 1] : '';

// Le rotture: [nome, file, testo da togliere, testo al suo posto]. Ognuna
// toglie una promessa sola, e il giro deve accorgersene.
const ROTTURE = [
  ['il testo non si ritocca', 'aspetto.js', 'const testo = leggibile(P.testo, fondi, SOGLIE.testo);', 'const testo = P.testo;'],
  ['il tema dipinto resta quello del posto', 'aspetto.js', "tema: (c ? c.scuro : dove === 'scuro') ? 'dark' : 'light',", "tema: dove === 'scuro' ? 'dark' : 'light',"],
  ['gli angoli sono una manopola finta', 'aspetto.js', "vivi: { '--r-xs': '0px', '--r-s': '0px', '--r-m': '0px', '--r-l': '0px', '--ang-mano': '0px', '--ang-mano-l': '0px' },", 'vivi: {},'],
  ['la grandezza non muove la radice', 'aspetto.js', "el.style.fontSize = v.grandezza === GRANDEZZA.serie ? '' : v.grandezza + '%';", "el.style.fontSize = '';"],
  ['il CSS lascia passare url(', 'aspetto.js', '/@import|url\\s*\\(|image-set', '/@import|image-set'],
  ['il CSS della persona non arriva', 'aspetto.js', "scriviCss(o.css ? pulisci(scelte).css : '');", "scriviCss('');"],
  ['il ritorno di serie non toglie niente', 'app.js', "_aspCarta.chiedi = false; _aspCarta.tolto = false;\n    aspettoCambia((s) => { for (const k of Object.keys(s)) delete s[k]; });", '_aspCarta.chiedi = false; _aspCarta.tolto = false;\n    aspettoCambia(() => {});'],
  ['il primo disegno resta di fabbrica', 'tema.js', 'if (!v || !v.vars) return;', 'return;'],
  ['l\'uscita di sicurezza non vale al primo disegno', 'tema.js', '(aspetto=serie|demo=1)', '(demo=1)'],
  ['la demo prende la veste di chi la guarda', 'tema.js', '(aspetto=serie|demo=1)', '(aspetto=serie)'],
  ['le carte restano in Accesso e dati', 'app.js', '    ${pannelloAccount()}\n    ${pannelloPersonalizza()}', '    ${pannelloAccount()}'],
  ['«Come il dispositivo» resta un tema fisso', 'app.js', "try { if (TEMA === 'auto') localStorage.removeItem('tema'); else localStorage.setItem('tema', TEMA); } catch (e) {  }", "TEMA = TEMA === 'auto' ? 'light' : TEMA; try { localStorage.setItem('tema', TEMA); } catch (e) {  }"],
  ['il menù a destra non sposta la lente', 'style.css', 'body.con-nav.menu-destra #cerca-lancia { right: auto; left: calc(18px + env(safe-area-inset-left, 0px)); }', ''],
  ['il lato del menù non si applica', 'app.js', "document.body.classList.toggle('menu-destra', con && menuMio().lato === 'destra');", ''],
  ['il lato scelto aspetta il primo cambio del menù', 'app.js', "  menuVeste();\n  const salta", '  const salta'],
  ['un colore scelto ridisegna la carta', 'app.js', "s[posto][t.dataset.asRuolo] = t.value; }, { carta: false }); aspettoNote(); return; }", "s[posto][t.dataset.asRuolo] = t.value; }); return; }"],
  ['la veste si segna sulla radice con un nome che altri cercano', 'aspetto.js', "FIRMA = 'data-aspetto-firma'", "FIRMA = 'data-veste'"],
  ['le superfici scure possono schiarirsi troppo', 'aspetto.js', 'const LATO = { scuro: 0.035, chiaro: 0.56 }', 'const LATO = { scuro: 0.11, chiaro: 0.56 }'],
  ['l\'uscita di sicurezza non vale nel pannello', 'app.js', 'SB_ASPETTO.dipingi(ASPETTO_FUGA ? {} : scelte,', 'SB_ASPETTO.dipingi(scelte,'],
  // L'ultima parola dice che il difetto riguarda i temi interi: il giro prova solo quelli.
  ['un tema intero si porta via la grandezza', 'aspetto.js', "const SUOI = ['luci', 'ritmo', 'grandezza', 'css',", "const SUOI = ['luci', 'ritmo', 'css',", 'temi'],
  ['provato un tema non si torna indietro', 'app.js', "_aspCarta.prima = JSON.stringify(aspettoScelte());", "_aspCarta.prima = '{}';", 'temi'],
  ['lo Studio resta grigio con ogni tema', 'aspetto.js', "el.toggleAttribute(DELL_APP, !!o.app && mie.studio !== 'serie');", "el.toggleAttribute(DELL_APP, false);", 'temi'],
  ['il tema del sito entra nell\'app', 'app.js', 'app: aspettoInApp() });', 'app: false });', 'temi'],
  ['l\'app prende la scrittura a mano', 'studio-obs.css', '--testo-font: var(--app-lettere); --mano: var(--testo-font);', '', 'temi'],
  ['lo Studio nel browser si veste da app', 'app.js', "const vesteSito = () => !APP_PC && guscioGusto() === 'sito';", 'const vesteSito = () => false;', 'temi'],
  ['il menu\' cambia faccia aprendo lo Studio', 'app-guscio.css', 'body.sito-app:not(.app-sobria) { --rail: 104px; }', 'body.sito-app:not(.app-sobria, .in-studio) { --rail: 104px; }', 'temi'],
  ['il tema in uso non risulta scelto', 'app.js', 'aria-pressed="${qui === id}"', 'aria-pressed="false"', 'temi'],
];

// Le soglie di lettura sono quelle del modulo, non una copia: misurate sulla
// veste di serie (docs/ASPETTO.md, punto 8).
await import('../src/web/public/aspetto.js');
const LEGGE = globalThis.SB_ASPETTO.SOGLIE.testo;
const br = await apriBrowser();
if (!br) { console.log('Playwright non c\'e\': salto.'); process.exit(0); }

async function giro(rottura, dice) {
  const guai = [];
  const chiedi = (ok, t) => { if (!ok) guai.push(t); dice(!!ok, t); };
  let rotto = null;
  if (rottura) {
    const sorgente = readFileSync(join(PUB, rottura[1]), 'utf8');
    if (!sorgente.includes(rottura[2])) { guai.push('la rottura non trova piu\' il suo testo'); return guai; }
    rotto = { via: '/' + rottura[1], testo: sorgente.replace(rottura[2], rottura[3]) };
  }
  const sito = await apriSito({ rotte: (req, res, q) => {
    if (!rotto || q !== rotto.via) return false;
    res.writeHead(200, { 'content-type': (rotto.via.endsWith('.css') ? 'text/css' : 'text/javascript') + '; charset=utf-8', 'cache-control': 'no-store' }); res.end(rotto.testo); return true;
  } });
  const fuori = [];
  const apri = async (vista, { indirizzo = '/?demo=1&lang=it', prima = null, tema = 'light' } = {}) => {
    const ctx = await br.newContext({ viewport: vista, reducedMotion: 'reduce', colorScheme: tema });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => guai.push('pageerror: ' + e.message));
    pg.on('request', (r) => { if (r.url().includes('altrove.example')) fuori.push(r.url()); });
    if (prima) await pg.addInitScript(prima.fn, prima.dato);
    await pg.goto(sito.base + indirizzo, { waitUntil: 'networkidle' });
    await pg.click('#cookie-ok').catch(() => {});
    await pg.addStyleTag({ content: '.giro-velo,.giro-fumetto,.giro-carta,#cookie-banner{display:none!important}' });
    return pg;
  };
  const foto = async (pg, nome) => { if (FOTO && !rottura) { await pg.mouse.move(2, 2); await pg.waitForTimeout(350); await pg.screenshot({ path: join(FOTO, nome + '.png') }); } };
  const carta = async (pg) => {
    await pg.evaluate(() => window.SB_APP.vai('personalizza'));
    await pg.waitForSelector('#aspetto-misura .as-preset', { state: 'attached', timeout: 8000 });
    await pg.evaluate(() => { const c = document.getElementById('carta-aspetto'); c.classList.remove('chiusa'); c.scrollIntoView({ block: 'start' }); });
    await pg.waitForSelector('#aspetto-misura .as-preset', { state: 'visible', timeout: 8000 });
  };
  // Quello che il browser ha dipinto: la radice, e i colori veri di pagina,
  // carta, testo e tasto pieno, coi contrasti misurati sul posto.
  // I colori cambiano con una transizione breve: si misura quando hanno
  // smesso di muoversi, non a meta' strada. E col mouse fuori dalla carta: una
  // carta sotto il mouse diventa un velo sulla pagina (anime.css), che e' un
  // altro colore e non quello che si sta misurando.
  const dipinto = async (pg) => { await pg.mouse.move(2, 2); return pg.evaluate(async () => {
    const A = window.SB_ASPETTO, el = document.documentElement, st = (x) => getComputedStyle(x);
    const segno = () => ['#anime-sfondo', '#carta-aspetto', '#as-copia', '#aspetto-misura .as-temi .btn[aria-pressed="true"]'].map((q) => { const e = document.querySelector(q); return e ? st(e).backgroundColor + st(e).color + st(e).boxShadow + st(e).borderRadius : ''; }).join('|');
    await new Promise((ok) => { let prima = '', uguali = 0, giri = 0; const t = setInterval(() => { const ora = segno(); uguali = ora === prima ? uguali + 1 : 0; prima = ora; if (uguali >= 4 || ++giri > 60) { clearInterval(t); ok(); } }, 50); });
    const esa = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c); return m && (m[4] === undefined || Number(m[4]) === 1) ? '#' + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('') : ''; };
    const c = document.getElementById('carta-aspetto'), pieno = document.querySelector('#aspetto-misura .as-temi .btn[aria-pressed="true"]');
    const h2 = c.querySelector('h2'), intro = c.querySelector('.carta-corpo-in > p:first-child'), tasto = document.getElementById('as-copia');
    const pagina = esa(st(document.getElementById('anime-sfondo')).backgroundColor), foglio = esa(st(c).backgroundColor), testo = esa(st(c).color);
    const pienoFondo = esa(st(pieno).backgroundColor), pienoTesto = esa(st(pieno).color);
    return {
      scritte: A.NOMI.filter((n) => el.style.getPropertyValue(n) !== ''),
      tema: el.getAttribute('data-theme'), veste: el.getAttribute('data-aspetto-firma'), radice: el.style.fontSize,
      css: [...document.adoptedStyleSheets].map((f) => [...f.cssRules].map((r) => r.cssText).join(' ')).join(' ') + (document.getElementById('aspetto-css')?.textContent || ''),
      bg: el.style.getPropertyValue('--bg'), pagina, foglio, testo, pienoFondo, pienoTesto,
      scuro: pagina ? A.luce(pagina) < 0.18 : null,
      cTesto: pagina && foglio && testo ? Math.min(A.contrasto(testo, foglio), A.contrasto(esa(st(document.body).color), pagina)) : 0,
      cPieno: pienoFondo && pienoTesto ? A.contrasto(pienoTesto, pienoFondo) : 0,
      impronta: {
        carattere: st(document.body).fontFamily, titoli: st(h2).fontFamily, grandezza: st(el).fontSize,
        angoli: st(tasto).borderRadius + '|' + st(c).borderRadius, tratto: st(tasto).borderTopWidth + '|' + st(c).borderTopWidth,
        ombre: st(tasto).boxShadow + '|' + st(c).boxShadow, trama: st(intro).backgroundImage, puntatore: st(document.body).cursor,
        moto: String(document.body.classList.contains('leggero')),
      },
    };
  }); };
  // Quello che c'e' scritto adesso, tutto: il colore vero di ogni scritta contro
  // quello che ha sotto. Attraverso il vetro sotto c'e' lo sfondo, che ha piu'
  // colori: vale il peggiore. Le scene finte (aria-hidden) non si leggono.
  const scritte = (pg) => pg.evaluate(async () => {
    // un colore a meta' strada non e' quello che si legge: si aspetta che arrivi
    const inMoto = () => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime < 3000);
    await Promise.race([new Promise((ok) => setTimeout(ok, 2000)), (async () => { while (inMoto().length) await Promise.all(inMoto().map((a) => a.finished.catch(() => {}))); })()]);
    const A = window.SB_ASPETTO, cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const esa = (c) => '#' + c.slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('');
    const posa = (sopra, sotto) => sopra.slice(0, 3).map((n, i) => n * sopra[3] + sotto[i] * (1 - sopra[3])).concat(1);
    const scena = document.documentElement.style.getPropertyValue('--scena');
    const base = (scena.match(/#[0-9a-f]{6}/g) || [getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()]).map(rgba);
    const deboli = new Map(); let quante = 0;
    for (const e of document.body.querySelectorAll('*')) {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.data)) || e.closest('[aria-hidden="true"], [hidden], svg, option, .obs-centro, .studio-palco, [disabled], [inert]')) continue;
      if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const pila = []; let disegno = false;
      for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n), k = rgba(s.backgroundColor); if (/url\(/.test(s.backgroundImage)) disegno = true; if (k[3] > 0.01) pila.push(k); if (k[3] > 0.99) break; }
      if (disegno) continue;
      const pieno = pila.length && pila[pila.length - 1][3] > 0.99, sotto = pieno ? [pila.pop()] : base;
      const testo = rgba(getComputedStyle(e).color); quante++;
      const c = Math.min(...sotto.map((b) => { const f = pila.reduceRight((s, k) => posa(k, s), b); return A.contrasto(esa(posa(testo, f)), esa(f)); }));
      if (c < 4.4) deboli.set((e.id ? '#' + e.id : e.closest('[id]').id + ' ' + e.tagName.toLowerCase() + '.' + String(e.className).trim().split(/\s+/).slice(0, 2).join('.')), c.toFixed(1));
    }
    return { quante, deboli: [...deboli].map(([k, c]) => `${k} ${c}`) };
  });
  const scegli = async (pg, id, valore) => { await pg.selectOption('#' + id, valore); await pg.waitForTimeout(60); };
  // I temi interi: si mettono con un tocco, si leggono dappertutto (nel pannello
  // e nello Studio), lasciano stare quello che e' della persona, e si torna a
  // com'era. Di giorno e di notte insieme, pannello e Studio insieme.
  const temiInteri = async () => {
    const temi = ['', ...Object.keys(globalThis.SB_ASPETTO.COMPLETI)], ore = { light: 'di giorno', dark: 'di notte' };
    const pannello = async (tema) => {
      const pg = await apri({ width: 1366, height: 900 }, { tema }), male = []; let lette = 0;
      await carta(pg);
      await pg.evaluate(() => aspettoCambia((s) => { s.grandezza = 110; s.angoli = 'vivi'; }));
      const mio = await pg.evaluate(() => JSON.stringify(aspettoScelte()));
      await pg.click('[data-as-intero="vetro"]'); await pg.click('#as-prima');
      const tornato = await pg.evaluate(() => JSON.stringify(aspettoScelte()));
      chiedi(tornato === mio, `${ore[tema]}: provato un tema, si torna a com'era`);
      for (const id of temi) {
        await pg.click(`[data-as-intero="${id}"]`);
        const f = await pg.evaluate(() => ({ qui: SB_ASPETTO.qualeCompleto(aspettoScelte()), premuto: [...document.querySelectorAll('[data-as-intero][aria-pressed="true"]')].map((b) => b.dataset.asIntero).join(), fuoco: document.activeElement?.dataset.asIntero, grande: aspettoScelte().grandezza, tema: document.documentElement.getAttribute('data-theme') }));
        if (f.qui !== id || f.premuto !== id || f.fuoco !== id || f.grande !== 110 || f.tema !== tema) male.push(`${id || 'disegnato'}: ${JSON.stringify(f)}`);
        await dipinto(pg);
        for (const pagina of ['personalizza', 'stato']) {
          await pg.evaluate((x) => window.SB_APP.vai(x), pagina); await pg.waitForTimeout(350);
          const s = await scritte(pg); lette += s.quante;
          if (s.deboli.length) male.push(`${id || 'disegnato'} in ${pagina}: ${s.deboli.slice(0, 6).join(', ')}`);
        }
        await carta(pg);
      }
      chiedi(male.length === 0 && lette > temi.length * 150, `i ${temi.length} temi interi ${ore[tema]}: un tocco, si leggono tutte le scritte (${lette}), la grandezza resta${male.length ? ' — ' + male.slice(0, 40).join('; ') : ''}`);
      await pg.context().close();
    };
    const regia = async (tema) => {
      const pg = await apri({ width: 1366, height: 900 }, { tema, indirizzo: '/?demo=1&studio=1&lang=it&finestra=studio', prima: { fn: ponteFinto } }), male = []; let lette = 0;
      await pg.waitForFunction(() => typeof STUDIO !== 'undefined' && !!STUDIO.regia && !!document.querySelector('.obs-corpo'), null, { timeout: 30000 });
      const fondo = () => pg.evaluate(() => { const s = (q) => getComputedStyle(document.querySelector(q)); return [s('.obs-dock').backgroundColor, s('.obs-dock').borderColor, s('.obs-corpo').color, s('body').fontFamily, s('body').backgroundColor].join('|'); });
      const neutro = await fondo(), visti = new Set(), appunto = Object.values(await pg.evaluate(() => SB_ASPETTO.MANOPOLE.studio));
      // Il sito e l'app sono due cose: vestire l'uno non tocca l'altra.
      await pg.evaluate(() => aspettoVesti('lavagna')); await pg.waitForTimeout(300);
      if (await fondo() !== neutro) male.push('il tema del sito entra nell\'app');
      await pg.evaluate(() => { document.querySelector('[data-obs="impostazioni"]').click(); });
      await pg.waitForSelector('#obs-veste', { state: 'attached' });
      for (const id of [...appunto.slice(1), 'serie']) {
        await pg.evaluate((x) => { const s = document.getElementById('obs-veste'); s.value = x; s.dispatchEvent(new Event('change', { bubbles: true })); }, id);
        await pg.waitForTimeout(300);
        const ora = await fondo(); visti.add(ora);
        if (id === 'serie' && ora !== neutro) male.push('tornare di serie non torna');
        const f = await pg.evaluate(() => { const st = (q) => getComputedStyle(document.querySelector(q)); return { elenco: document.getElementById('obs-veste').value, sito: SB_ASPETTO.qualeCompleto(aspettoScelte()), mano: /SocialBot (Mano|Testo)/.test(st('.obs-testa .studio-dock-tit').fontFamily + st('body').fontFamily), alto: document.querySelector('.obs-testa').offsetHeight, ombra: st('.obs-dock').boxShadow }; });
        if (f.elenco !== id || f.sito !== 'lavagna') male.push(`${id}: ${JSON.stringify(f)}`);
        if (f.mano || f.alto > 30 || / [2-9]px [2-9]px 0px/.test(f.ombra)) male.push(`${id}: l'app prende i tratti del sito ${JSON.stringify(f)}`);
        const s = await scritte(pg); lette += s.quante;
        if (s.deboli.length) male.push(`${id}: ${s.deboli.slice(0, 6).join(', ')}`);
      }
      // «i colori del sito» sono quelli della lavagna, che il sito indossa: due uguali apposta
      if (visti.size !== appunto.length - 1) male.push(`solo ${visti.size} vesti diverse`);
      chiedi(male.length === 0 && lette > temi.length * 30, `l'app ${ore[tema]} ha un tema suo: non segue il sito, resta compatto, e si legge (${lette} scritte)${male.length ? ' — ' + male.slice(0, 40).join('; ') : ''}`);
      await pg.context().close();
    };
    // Nel browser invece e' la stessa finestra: da una scheda allo Studio e ritorno non
    // cambia niente di quello che si ha gia' davanti, col tema dell'app scelto diverso apposta.
    const giro = async (tema) => {
      const pg = await apri({ width: 1440, height: 900 }, { tema, indirizzo: '/?demo=1&studio=1&lang=it' }), male = []; let lette = 0;
      const abito = () => pg.evaluate(() => { const v = document.querySelector('.ga-voce:not(.on)'), b = document.querySelector('.ga-barra'), s = getComputedStyle(b), t = getComputedStyle(v), c = getComputedStyle(document.body); return JSON.stringify([s.backgroundColor, s.backgroundImage, s.borderRight, b.offsetWidth, t.fontFamily, t.color, v.offsetWidth, c.fontFamily, ...['--bg', '--surface', '--acc', '--testo'].map((k) => c.getPropertyValue(k).trim())]); });
      // con la macchina carica l'impaginazione puo' arrivare dopo: si aspetta, e se resta diverso e' vero
      const come = async (voluto) => { let ora; for (let i = 0; i < 16; i++) { await pg.waitForTimeout(250); ora = await abito(); if (ora === voluto) break; } return ora; };
      await pg.evaluate(() => aspettoVestiApp(Object.values(SB_ASPETTO.MANOPOLE.studio)[1]));
      for (const id of ['', ...temi]) {
        if (id) await pg.evaluate((x) => aspettoVesti(x), id);
        await pg.evaluate(() => window.SB_APP.vai('grafiche')); await pg.waitForTimeout(250); const prima = await abito();
        await pg.evaluate(() => window.SB_APP.vai('studio')); await pg.waitForSelector('.obs-corpo', { timeout: 30000 }); const li = await come(prima);
        const s = await scritte(pg); lette += s.quante;
        if (s.deboli.length) male.push(`${id || 'disegnato'} nello Studio: ${s.deboli.slice(0, 6).join(', ')}`);
        await pg.evaluate(() => window.SB_APP.vai('grafiche')); const poi = await come(prima);
        if (li !== prima || poi !== prima) male.push(`${id || 'disegnato'}: ${prima} nello Studio diventa ${li}, tornando ${poi}`);
      }
      chiedi(male.length === 0 && lette > temi.length * 30, `sul sito ${ore[tema]} il tema e' uno: aprire lo Studio non lo cambia, menu' compreso, e si legge (${lette} scritte)${male.length ? ' — ' + male.slice(0, 40).join('; ') : ''}`);
      await pg.context().close();
    };
    await Promise.all([pannello('light'), pannello('dark'), regia('light'), regia('dark'), giro('light'), giro('dark')]);
  };
  const larga = (pg) => pg.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

  try {
    if (!rottura || rottura[4]) await temiInteri();
    if (rottura?.[4]) { sito.chiudi(); return guai; }
    const pg = await apri({ width: 1366, height: 900 }, { indirizzo: '/?demo=1&menu=elenco&lang=it' });
    await pg.waitForSelector('#menu-aspetto', { state: 'visible', timeout: 8000 });
    const nuda = await pg.evaluate(() => ({ scritte: window.SB_ASPETTO.NOMI.filter((n) => document.documentElement.style.getPropertyValue(n) !== ''), veste: document.documentElement.getAttribute('data-veste'), fogli: [...document.adoptedStyleSheets].reduce((n, f) => n + f.cssRules.length, 0), radice: document.documentElement.style.fontSize, tema: document.documentElement.getAttribute('data-theme') }));
    chiedi(nuda.scritte.length === 0 && nuda.veste === null && nuda.fogli === 0 && nuda.radice === '' && nuda.tema === 'light', `senza scelte la radice e' pulita (${JSON.stringify(nuda).slice(0, 110)})`);
    await pg.click('#menu-aspetto');
    await pg.waitForSelector('#aspetto-misura .as-preset', { state: 'visible', timeout: 8000 }).catch(() => {});
    chiedi(await pg.evaluate(() => window.SB_APP.schedaAttiva === 'personalizza' && !!document.querySelector('#aspetto-misura .as-preset')), 'il tasto nel piede del menu porta alla carta «Aspetto su misura»');
    await carta(pg);
    const serie = await dipinto(pg);
    chiedi(serie.cTesto >= LEGGE && serie.cPieno >= 4.5, `la veste di serie si legge (testo ${serie.cTesto.toFixed(1)}, tasto pieno ${serie.cPieno.toFixed(1)})`);
    await foto(pg, 'serie');

    // Le vesti pronte, una per una, nel tema chiaro.
    const preset = await pg.evaluate(() => Object.keys(window.SB_ASPETTO.PRESET));
    const male = [];
    for (const p of preset) {
      await pg.click(`[data-as-preset="${p}"]`);
      const d = await dipinto(pg);
      const attesa = await pg.evaluate((x) => window.SB_ASPETTO.veste({ chiaro: { preset: x } }, 'chiaro'), p);
      if (d.bg !== attesa.vars['--bg'] || d.pagina !== attesa.vars['--bg'] || d.foglio !== attesa.vars['--surface']) male.push(`${p}: dipinto ${d.pagina}/${d.foglio}, atteso ${attesa.vars['--bg']}/${attesa.vars['--surface']}`);
      else if (d.cTesto < LEGGE || d.cPieno < 4.5) male.push(`${p}: testo ${d.cTesto.toFixed(2)}, tasto pieno ${d.cPieno.toFixed(2)}`);
      else if ((d.tema === 'dark') !== d.scuro) male.push(`${p}: pagina ${d.pagina} ma tema ${d.tema}`);
      else if (!(await pg.evaluate((x) => document.querySelector(`[data-as-preset="${x}"]`).getAttribute('aria-pressed') === 'true', p))) male.push(`${p}: non risulta scelta`);
      if (p === 'neon' || p === 'retro') await foto(pg, 'veste-' + p);
    }
    chiedi(male.length === 0, `le ${preset.length} vesti pronte si dipingono e si leggono, e il tema dipinto segue il colore${male.length ? ' — ' + male.slice(0, 3).join('; ') : ''}`);
    await pg.click('[data-as-preset="neon"]');
    const neon = await dipinto(pg);
    chiedi(neon.tema === 'dark' && neon.scuro === true, `una veste scura nel tema chiaro si dipinge scura (${neon.tema})`);

    // Con una veste addosso i clic restano clic: il riquadro del colore apre il
    // suo selettore, una casella si spunta, un link porta dove dice. La prima
    // versione segnava la veste sulla radice con un nome che un altro pezzo del
    // pannello cercava risalendo da ogni clic, e li annullava tutti.
    await pg.evaluate(() => { window.__annullati = []; window.addEventListener('click', (e) => { if (e.defaultPrevented) window.__annullati.push(e.target.id || e.target.tagName); }); });
    const clicVero = async (sel) => { const r = await (await pg.$(sel)).boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
    await pg.evaluate(() => document.getElementById('as-col-tenue').scrollIntoView({ block: 'center' }));
    await clicVero('#as-col-tenue');
    await pg.keyboard.press('Escape').catch(() => {});
    const casella = await pg.evaluate(() => {
      const c = document.createElement('input'); c.type = 'checkbox'; c.id = 'prova-casella';
      const a = document.createElement('a'); a.href = '#prova-link'; a.id = 'prova-link'; a.textContent = 'link';
      const box = document.getElementById('aspetto-misura'); box.prepend(c, a); c.scrollIntoView({ block: 'center' }); return true;
    });
    await clicVero('#prova-casella');
    await clicVero('#prova-link');
    const clic = await pg.evaluate(() => ({ annullati: window.__annullati, spuntata: document.getElementById('prova-casella')?.checked, hash: location.hash }));
    chiedi(casella && clic.annullati.length === 0 && clic.spuntata === true && clic.hash === '#prova-link', `con una veste addosso i clic restano clic: colore, casella, link (${JSON.stringify(clic)})`);
    await pg.evaluate(() => { document.getElementById('prova-casella')?.remove(); document.getElementById('prova-link')?.remove(); history.replaceState(null, '', location.pathname + location.search); });

    // Un colore scelto apposta per non leggersi.
    await pg.click('[data-as-preset=""]');
    const carta0 = (await dipinto(pg)).foglio;
    await pg.fill('#as-col-testo', carta0 || '#fdfbf6');
    await pg.dispatchEvent('#as-col-testo', 'change');
    await pg.waitForTimeout(80);
    const illeggibile = await dipinto(pg);
    chiedi(illeggibile.cTesto >= LEGGE, `un testo scelto del colore della carta si ritocca finche' si legge (contrasto ${illeggibile.cTesto.toFixed(2)})`);
    chiedi(await pg.evaluate(() => !!document.querySelector('#aspetto-misura .as-colore small.as-ritocco')), 'e la carta dice quale colore ha ritoccato');
    // Safari manda «change» a ogni passo mentre si sceglie: il riquadro resta lo
    // stesso, se no il selettore aperto resta attaccato a uno che non c'e' piu'.
    const riquadro = await pg.$('#as-col-tenue');
    for (const c of ['#123456', '#654321']) {
      await pg.evaluate(([c]) => { const i = document.getElementById('as-col-tenue'); i.value = c; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [c]);
    }
    chiedi(await pg.evaluate((e) => e.isConnected && document.getElementById('as-col-tenue') === e, riquadro), 'scegliendo un colore il riquadro resta lo stesso, anche con un «change» a ogni passo');
    await pg.click('[data-as-via="tenue"]');
    await pg.click('[data-as-via="testo"]');
    chiedi((await dipinto(pg)).scritte.length === 0, 'tolto il colore, la radice torna pulita');

    // Le manopole: ognuna muove qualcosa che si vede, e «di serie» lo rimette.
    const base = (await dipinto(pg)).impronta;
    const MANOPOLE = [['carattere', 'as-carattere', 'serif'], ['titoli', 'as-titoli', 'mono'], ['angoli', 'as-angoli', 'vivi'], ['angoli', 'as-angoli', 'tondi'],
      ['tratto', 'as-tratto', 'marcato'], ['tratto', 'as-tratto', 'sottile'], ['ombre', 'as-ombre', 'nessuna'], ['ombre', 'as-ombre', 'corte'],
      ['trama', 'as-trama', 'liscia'], ['puntatore', 'as-puntatore', 'sistema'], ['moto', 'as-moto', 'leggero']];
    const finte = [], nonTornano = [];
    for (const [cosa, id, valore] of MANOPOLE) {
      await scegli(pg, id, valore);
      if ((await dipinto(pg)).impronta[cosa] === base[cosa]) finte.push(`${cosa}=${valore}`);
      await scegli(pg, id, cosa === 'moto' ? 'pieno' : 'serie');
      if ((await dipinto(pg)).impronta[cosa] !== base[cosa]) nonTornano.push(cosa);
    }
    await scegli(pg, 'as-moto', 'serie');
    chiedi(finte.length === 0, `ogni manopola muove qualcosa sullo schermo${finte.length ? ' — ferme: ' + finte.join(', ') : ''}`);
    chiedi(nonTornano.length === 0, `e «di serie» lo rimette com'era${nonTornano.length ? ' — non tornano: ' + nonTornano.join(', ') : ''}`);
    await pg.fill('#as-grandezza', '130');
    await pg.dispatchEvent('#as-grandezza', 'change');
    await pg.waitForTimeout(150);
    const grande = await dipinto(pg);
    chiedi(grande.impronta.grandezza === '20.8px' && grande.radice === '130%', `la grandezza a 130 % ingrandisce la radice (${grande.impronta.grandezza})`);
    chiedi((await larga(pg)) <= 0, 'a 130 % la carta non allarga la pagina sul computer');
    await pg.evaluate(() => window.SB_APP.vai('stato'));
    await pg.waitForTimeout(400);
    chiedi((await larga(pg)) <= 0, 'e nemmeno la pagina Stato');
    await foto(pg, 'grande-130');
    await carta(pg);
    await pg.fill('#as-grandezza', '100');
    await pg.dispatchEvent('#as-grandezza', 'change');

    // Ogni tema ha la sua veste.
    await pg.click('[data-as-preset="retro"]');
    const retro = (await dipinto(pg)).bg;
    await pg.click('[data-tema-toggle]');
    await pg.waitForTimeout(80);
    const scuro = await dipinto(pg);
    chiedi(scuro.tema === 'dark' && scuro.scritte.length === 0, 'il tasto in alto passa al tema scuro, che non ha una veste: e\' quello di fabbrica');
    chiedi(await pg.evaluate(() => document.querySelector('[data-as-tema="scuro"]').getAttribute('aria-pressed') === 'true'), 'e la carta mostra il tema che si sta vestendo');
    await pg.click('[data-as-tema="chiaro"]');
    await pg.waitForTimeout(80);
    chiedi((await dipinto(pg)).bg === retro && !!retro, 'tornando al chiaro torna la sua veste');

    // Il CSS della persona.
    await pg.evaluate(() => { document.querySelector('details.as-css').open = true; });
    await pg.fill('#as-css', '#carta-aspetto { outline: 3px dashed rgb(1, 2, 3); }\n.as-preset { background: url(https://altrove.example/p.png); }\n@import "https://altrove.example/f.css";');
    await pg.click('#as-css-applica');
    await pg.waitForTimeout(250);
    const colCss = await dipinto(pg);
    chiedi(await pg.evaluate(() => getComputedStyle(document.getElementById('carta-aspetto')).outlineColor === 'rgb(1, 2, 3)'), 'il CSS della persona arriva per ultimo e vale');
    chiedi(!/url\(|@import/i.test(colCss.css) && fuori.length === 0, `e quello che chiama un altro sito non arriva${fuori.length ? ' — partite: ' + fuori.join(', ') : ''}`);
    chiedi(await pg.evaluate(() => !!document.getElementById('as-css-tolto')), 'la carta dice che ha tolto qualcosa');

    // Una veste incollata.
    await pg.click('#as-incolla');
    await pg.fill('#as-incolla-testo', JSON.stringify({ chiaro: { preset: 'oceano' }, angoli: 'tondi', estranea: 1 }));
    await pg.click('#as-incolla-applica');
    await pg.waitForTimeout(100);
    const incollata = await dipinto(pg);
    const attesaOceano = await pg.evaluate(() => window.SB_ASPETTO.veste({ chiaro: { preset: 'oceano' } }, 'chiaro').vars['--bg']);
    chiedi(incollata.bg === attesaOceano && incollata.css === '' && incollata.impronta.angoli !== base.angoli, 'una veste incollata si indossa, e prende il posto di quella di prima');

    // Il ritorno alla veste di serie.
    await pg.click('#as-di-serie');
    await pg.click('#as-serie-si');
    await pg.waitForTimeout(150);
    const tornata = await dipinto(pg);
    chiedi(tornata.scritte.length === 0 && tornata.veste === null && tornata.css === '' && tornata.radice === '' && tornata.tema === 'light'
      && JSON.stringify(tornata.impronta) === JSON.stringify(base), `«Rimetti l'aspetto di serie» ripulisce la radice (${tornata.scritte.length} variabili rimaste)`);
    const copiaNeon = await pg.evaluate(() => JSON.stringify(window.SB_ASPETTO.copia({ chiaro: { preset: 'neon' }, grandezza: 115 })));
    const bgNeon = await pg.evaluate(() => window.SB_ASPETTO.veste({ chiaro: { preset: 'neon' } }, 'chiaro').vars['--bg']);
    await pg.context().close();

    // Il primo disegno: tema.js, prima che il corpo della pagina esista.
    const primoDisegno = { fn: (copia) => {
      try { localStorage.setItem('aspetto', copia); localStorage.setItem('tema', 'light'); } catch (e) { /* senza memoria non c'e' niente da provare */ }
      new MutationObserver(() => {
        if (document.body && !window.__primo) window.__primo = { bg: document.documentElement.style.getPropertyValue('--bg'), tema: document.documentElement.getAttribute('data-theme'), radice: document.documentElement.style.fontSize };
      }).observe(document, { childList: true, subtree: true });
    }, dato: copiaNeon };
    const p2 = await apri({ width: 1366, height: 900 }, { indirizzo: '/sblocca', prima: primoDisegno });
    const primo = await p2.evaluate(() => window.__primo);
    chiedi(primo && primo.bg === bgNeon && primo.tema === 'dark' && primo.radice === '115%', `tema.js veste il primo disegno, prima che arrivi il resto (${JSON.stringify(primo)})`);
    await p2.context().close();

    // L'uscita di sicurezza, e la demo.
    const p2b = await apri({ width: 1366, height: 900 }, { indirizzo: '/sblocca?aspetto=serie', prima: primoDisegno });
    const primoFuga = await p2b.evaluate(() => window.__primo);
    chiedi(primoFuga && primoFuga.bg === '' && primoFuga.tema === 'light', `con ?aspetto=serie il primo disegno e' di fabbrica (${JSON.stringify(primoFuga)})`);
    await p2b.context().close();
    const p2c = await apri({ width: 1366, height: 900 }, { prima: primoDisegno });
    const primoDemo = await p2c.evaluate(() => ({ primo: window.__primo, copia: localStorage.getItem('aspetto') }));
    chiedi(primoDemo.primo && primoDemo.primo.bg === '' && primoDemo.copia === copiaNeon, `la demo si apre con la veste di serie anche dove c'e' una veste, e non la tocca (${JSON.stringify(primoDemo.primo)})`);
    await p2c.context().close();
    const p3 = await apri({ width: 1366, height: 900 }, { indirizzo: '/?demo=1&lang=it&aspetto=serie' });
    await p3.waitForSelector('#aspetto-misura .as-preset', { state: 'attached', timeout: 8000 }).catch(() => {});
    chiedi(await p3.evaluate(() => window.SB_APP.schedaAttiva === 'personalizza' && !!document.querySelector('#aspetto-misura .riquadro-info a[href="/"]')), 'si arriva alla carta, che dice perche\' e come tornare alla propria veste');
    await carta(p3);
    await p3.click('[data-as-preset="lava"]');
    const fuga = await dipinto(p3);
    chiedi(fuga.scritte.length === 0 && fuga.tema === 'light', 'e finche\' l\'indirizzo lo chiede le scelte non si dipingono');
    chiedi(await p3.evaluate(() => document.querySelector('[data-as-preset="lava"]').getAttribute('aria-pressed') === 'true'), 'ma restano li\' da sistemare');
    await p3.context().close();

    // La pagina «Personalizzazione»: le cose della persona in un posto solo.
    const p4 = await apri({ width: 1366, height: 900 }, { indirizzo: '/?demo=1&menu=elenco&lang=it', tema: 'dark' });
    await p4.evaluate(() => window.SB_APP.vai('personalizza'));
    await p4.waitForSelector('#generali-misura select', { state: 'attached', timeout: 8000 });
    const pagina = await p4.evaluate(() => ({
      voce: [...document.querySelectorAll('#nav-drawer .drawer-voce')].map((b) => b.dataset.scheda).includes('personalizza'),
      qui: ['carta-generali', 'carta-aspetto', 'carta-menu'].every((id) => document.getElementById(id)?.closest('#scheda-personalizza')),
      fuori: !!document.querySelector('#scheda-account #carta-aspetto, #scheda-account #carta-menu'),
    }));
    chiedi(pagina.voce && pagina.qui && !pagina.fuori, `tema, aspetto e menù stanno nella pagina Personalizzazione, e non più in Accesso e dati (${JSON.stringify(pagina)})`);
    await p4.selectOption('#gen-tema', 'light');
    const fisso = await p4.evaluate(() => [document.documentElement.getAttribute('data-theme'), localStorage.getItem('tema')]);
    await p4.selectOption('#gen-tema', 'auto');
    const segue = await p4.evaluate(() => [document.documentElement.getAttribute('data-theme'), localStorage.getItem('tema')]);
    await p4.emulateMedia({ colorScheme: 'light' });
    await p4.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'light', null, { timeout: 5000 }).catch(() => {});
    const cambia = await p4.evaluate(() => document.documentElement.getAttribute('data-theme'));
    chiedi(fisso[0] === 'light' && fisso[1] === 'light' && segue[0] === 'dark' && segue[1] === null && cambia === 'light',
      `«Come il dispositivo» torna a seguire il dispositivo, anche mentre cambia (${JSON.stringify([fisso, segue, cambia])})`);
    await p4.selectOption('#gen-lato', 'destra');
    await p4.waitForTimeout(250);
    const destra = await p4.evaluate(() => {
      const d = document.getElementById('drawer').getBoundingClientRect(), a = document.querySelector('.area-principale').getBoundingClientRect();
      const tondi = [document.getElementById('cerca-lancia')].filter((e) => e && e.offsetWidth).map((e) => e.getBoundingClientRect());
      // Dall'altra parte vuol dire nell'angolo opposto, come a destra stanno di serie: a 18 px dal bordo.
      const tocca = tondi.some((r) => r.right > d.left && r.left < d.right) || tondi.some((r) => Math.round(r.left) !== 18);
      return { menu: Math.round(d.right) === window.innerWidth, area: Math.round(a.right) <= Math.round(d.left) + 1 && a.left < 40, tocca, tondi: tondi.map((r) => Math.round(r.left)), largo: document.documentElement.scrollWidth - window.innerWidth };
    });
    chiedi(destra.menu && destra.area && !destra.tocca && destra.largo <= 0, `col menù a destra la barra sta a destra, la pagina le lascia il posto e lente e plancia non la coprono (${JSON.stringify(destra)})`);
    await foto(p4, 'menu-destra');
    chiedi(await p4.evaluate(() => { document.body.classList.remove('menu-destra'); render(); return document.body.classList.contains('menu-destra'); }), 'e riaprendo la pagina è ancora a destra, senza aspettare che si tocchi il menù');
    await p4.selectOption('#gen-lato', 'sinistra');
    await p4.waitForTimeout(150);
    chiedi(await p4.evaluate(() => Math.round(document.getElementById('drawer').getBoundingClientRect().left) === 0), 'e tornando a sinistra torna dov\'era');
    await p4.selectOption('#gen-lingua', 'en');
    await p4.waitForTimeout(250);
    chiedi(await p4.evaluate(() => document.documentElement.lang === 'en' && /Personalization/.test(document.querySelector('#nav-drawer [data-scheda="personalizza"]')?.textContent || '')), 'la lingua scelta qui cambia tutto il pannello');
    await p4.context().close();

    // Il telefono.
    const t = await apri({ width: 390, height: 844 });
    await carta(t);
    await t.click('[data-as-preset="vapor"]');
    await t.fill('#as-grandezza', '130');
    await t.dispatchEvent('#as-grandezza', 'change');
    await t.waitForTimeout(200);
    const tel = await dipinto(t);
    chiedi(tel.cTesto >= LEGGE && (await larga(t)) <= 0, `sul telefono, a 130 %, la carta si legge e non allarga la pagina (${await larga(t)} px)`);
    await foto(t, 'telefono-carta');
    await t.evaluate(() => window.SB_APP.vai('stato'));
    await t.waitForTimeout(400);
    chiedi((await larga(t)) <= 0, 'e nemmeno la pagina Stato');
    await foto(t, 'telefono-stato');
    await t.context().close();
  } catch (e) {
    guai.push('il giro si e\' fermato: ' + String(e.message).split('\n')[0]);
    dice(false, 'il giro si e\' fermato: ' + String(e.message).split('\n')[0]);
  }
  sito.chiudi();
  return guai;
}

if (SELFTEST) {
  let cieche = 0;
  for (const r of ROTTURE) {
    const guai = await giro(r, () => {});
    const vista = guai.length > 0 && !guai.some((g) => g.startsWith('la rottura non trova'));
    console.log((vista ? '  ✓  ' : '  ✗  ') + r[0] + (vista ? `  → rosso (${guai[0]})` : '  → PASSA INOSSERVATO' + (guai[0] ? ` (${guai[0]})` : '')));
    if (!vista) cieche++;
  }
  await br.close();
  console.log(cieche ? `\n${cieche} ${cieche === 1 ? 'rottura non vista' : 'rotture non viste'}.` : "\nOgni rottura e' vista. ✓");
  process.exit(cieche ? 1 : 0);
}

console.log('\nL\'aspetto su misura, coi gesti.\n');
const guai = await giro(null, (ok, t) => console.log((ok ? '  ✓ ' : '  ✗ ') + t));
await br.close();
if (guai.length) { console.log(`\n${guai.length} ${guai.length === 1 ? 'cosa non torna' : 'cose non tornano'}.`); for (const g of guai) console.log('  ✗ ' + g); process.exit(1); }
console.log('\ncancello verde ✓');
