// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL PRIMO MINUTO NELLA DEMO (docs/DEMO.md, «Il primo minuto»): dalla pagina
// iniziale alla demo, e nella demo le prime cose che fa chi arriva.
//
// Ogni passo e' una garanzia che si era rotta, o che non c'era:
//  · l'anteprima dell'import mostra quello che si incolla, non un esempio
//    fisso; «Carica un esempio» e' un tasto a se'; e nella demo non si scrive
//    niente: nessuna richiesta che non sia una lettura del sito stesso;
//  · banner, tasti e nomi della ricerca seguono la lingua, anche se la si
//    cambia dentro la demo, e il tasto del banner porta alla registrazione;
//  · sul telefono la barra in basso porta dritta a Stato, Comandi, Regia,
//    Overlay, con la voce accesa riconoscibile, e «Altro» si apre e si chiude;
//  · in Comandi la scorciatoia apre l'import anche se la carta era ridotta, e
//    porta li' il fuoco;
//  · la ricerca di «importa» e «import» porta all'import prima che agli
//    «importi» delle donazioni, e «migrazione» lo trova;
//  · l'Overlay Studio della demo parte da una scena di tre elementi, e
//    «Morti»: X da 50 a 50,1, Annulla, torna 50;
//  · in verticale lo Studio mostra la scena, non solo «Gira il telefono».
//
// --selftest rompe una garanzia per volta e pretende il rosso.
import './_dati-usa-e-getta.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { apriSito, apriBrowser } from './_sito.mjs';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = {
  '/app.js': 'src/web/public/app.js',
  '/cerca.js': 'src/web/public/cerca.js',
  '/anime.css': 'src/web/public/anime.css',
};
const TESTO = Object.fromEntries(Object.entries(FILE).map(([via, f]) => [via, readFileSync(join(RAD, f), 'utf8')]));
const SELFTEST = process.argv.includes('--selftest');

const ROTTURE = [
  ['l\'anteprima della demo torna l\'esempio fisso', '/app.js', 'const v = I.anteprima(testo, {', 'const v = I.anteprima(IMPORT_DEMO_TESTO, {'],
  ['«Guarda cosa succede» a vuoto carica l\'esempio', '/app.js', "    const testo = (campo?.value || '').trim();\n    if (!testo) { toast(L('Incolla prima qualcosa.'", "    if (DEMO && !(campo.value || '').trim()) campo.value = IMPORT_DEMO_TESTO;\n    const testo = (campo?.value || '').trim();\n    if (!testo) { toast(L('Incolla prima qualcosa.'"],
  ['nella demo «Importa» dice «Fatto»', '/app.js', '      if (r.demo) {', '      if (false) {'],
  ['il banner resta nella lingua di partenza', '/app.js', '  ridisegna();\n  if (DEMO) montaDemo();\n  caricaNotifiche();\n}', '  ridisegna();\n  caricaNotifiche();\n}'],
  ['il tasto del banner torna al sito madre', '/app.js', "metti('registrati', L('Registrati gratis', 'Sign up free', 'Regístrate gratis'), casa + '#comincia');", "metti('registrati', L('Registrati gratis', 'Sign up free', 'Regístrate gratis'), 'https://andryxify.it');"],
  ['i nomi della ricerca restano nella lingua di partenza', '/cerca.js', 'function invalida() { _cache = null; nomi(); }', 'function invalida() { _cache = null; }'],
  ['la barra di serie torna ai gruppi', '/app.js', 'if (dirette.length >= 3) {', 'if (false) {'],
  ['la scorciatoia non apre la carta ridotta', '/app.js', '    if (_cartaPiegata(carta)) _piegaCarta(carta, true);\n', ''],
  ['«importo» passa davanti a «importa»', '/cerca.js', "        if (lab.indexOf(u) >= 0) punti += 40;\n        else if (v._parole && v._parole.indexOf(u) >= 0) punti += 22;", "        if (false) punti += 40;"],
  ['la scena di partenza ha tutto acceso', '/app.js', "{ id: 'ovinizio', nome: 'Per cominciare', mostra: {", "{ id: 'ovinizio', nome: 'Per cominciare', mostraNo: {"],
  ['in verticale la scena sparisce', '/anime.css', '  .carta.banco-vero .carta-corpo-in > :not(.ovl-scena) { display: none; }', '  .carta.banco-vero { display: none; }'],
];

const br = await apriBrowser();
if (!br) { console.log('Playwright non c\'e\': salto.'); process.exit(0); }

async function giro(rottura, dice) {
  const guai = [];
  const chiedi = (ok, t) => { if (!ok) guai.push(t); dice(!!ok, t); };
  const servito = { ...TESTO };
  if (rottura) {
    const [, via, da, a] = rottura;
    if (!servito[via].includes(da)) { guai.push('la rottura non trova piu\' il suo testo'); return guai; }
    servito[via] = servito[via].replace(da, a);
  }
  const fuori = [];
  const sito = await apriSito({
    api: (q) => { fuori.push('GET ' + q); return {}; },
    rotte: (req, res, q) => {
      if (!rottura || q !== rottura[1]) return false;
      res.writeHead(200, { 'content-type': q.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8' });
      res.end(servito[q]); return true;
    },
  });
  const apri = async (vista, lingua = 'it-IT', via = '/?demo=1&lang=it') => {
    const ctx = await br.newContext({ viewport: vista, locale: lingua, reducedMotion: 'reduce' });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => guai.push('pageerror: ' + e.message));
    pg.on('request', (r) => {
      const u = r.url();
      if (u.startsWith('data:') || u.startsWith('blob:')) return;
      if (!u.startsWith(sito.base)) fuori.push('FUORI ' + u);
      else if (r.method() !== 'GET') fuori.push(r.method() + ' ' + u.slice(sito.base.length));
    });
    await pg.goto(sito.base + via, { waitUntil: 'networkidle' });
    await pg.click('#cookie-ok').catch(() => {});
    await pg.addStyleTag({ content: '.giro-velo,.giro-fumetto,.giro-carta,#cookie-banner{display:none!important}' });
    return pg;
  };
  const toast = (pg) => pg.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.innerText).join(' | '));
  try {
    // La pagina iniziale porta alla demo nella sua lingua, anche con un browser in inglese.
    let pg = await apri({ width: 1366, height: 900 }, 'en-US', '/');
    const demo = await pg.$eval('.vt-prova a[href*="demo=1"]', (a) => ({ testo: a.textContent.trim(), via: a.getAttribute('href') })).catch(() => null);
    chiedi(demo && demo.testo === 'Prova la demo' && demo.via === '/?demo=1&lang=it', 'nella pagina iniziale «Prova la demo» porta alla demo in italiano');
    chiedi(await pg.$('.vt-prova a[href^="/manuale/moduli#"]') !== null, 'e «Scopri cosa puoi importare» porta al manuale dell\'import');
    await pg.click('.vt-prova a[href*="demo=1"]');
    await pg.waitForSelector('#demo-barra');
    const banner = await pg.$eval('#demo-barra', (b) => ({ testo: b.innerText, cta: b.querySelector('a.btn')?.getAttribute('href'), nome: b.getAttribute('aria-label') }));
    chiedi(/Demo di SocialBot/.test(banner.testo) && banner.nome === 'Demo di SocialBot', 'la demo aperta dalla pagina italiana parla italiano, anche col browser in inglese');
    chiedi(banner.cta === '/#comincia', `il tasto del banner porta alla registrazione (${banner.cta})`);
    // la lingua sta sotto «Tu», in fondo alla barra (docs/MENU.md)
    await pg.click('[popovertarget="app-io"]');
    await pg.click('#app-io .lingua-sel [data-lingua="en"]');
    await pg.waitForTimeout(200);
    const en = await pg.evaluate(() => ({ banner: document.getElementById('demo-barra')?.innerText || '', lente: document.getElementById('cerca-lancia')?.getAttribute('aria-label'), cta: document.querySelector('#demo-barra a.btn')?.getAttribute('href') }));
    chiedi(/SocialBot demo/.test(en.banner) && /Sign up free/.test(en.banner) && en.cta === '/en#comincia', 'cambiando lingua nella demo il banner cambia con lei');
    chiedi(en.lente === 'Search everything', `e anche il nome della ricerca («${en.lente}»)`);
    await pg.context().close();

    // Comandi: la scorciatoia, l'anteprima di un comando incollato, niente scritture.
    pg = await apri({ width: 1366, height: 900 }, 'it-IT', '/?demo=1&lang=it#moduli');
    const cartaImp = await pg.evaluateHandle(() => document.getElementById('imp-testo').closest('.carta'));
    await pg.evaluate((c) => { const h = c.querySelector(':scope > h2'); if (!c.classList.contains('chiusa')) h.click(); }, cartaImp);
    await pg.waitForTimeout(300);
    chiedi(await pg.evaluate((c) => c.classList.contains('chiusa'), cartaImp), 'la carta dell\'import si riduce (premessa della prova)');
    await pg.click('#imp-scorciatoia');
    await pg.waitForTimeout(400);
    const dopo = await pg.evaluate((c) => ({ aperta: !c.classList.contains('chiusa'), fuoco: document.activeElement === c.querySelector(':scope > h2') }), cartaImp);
    chiedi(dopo.aperta && dopo.fuoco, '«Importa da un altro bot» apre la carta ridotta e ci porta il fuoco');
    await pg.click('#imp-vedi');
    await pg.waitForTimeout(300);
    chiedi(/Incolla prima qualcosa/.test(await toast(pg)) && !(await pg.inputValue('#imp-testo')), 'a riquadro vuoto l\'anteprima dice di incollare, e non carica niente da sola');
    await pg.fill('#imp-testo', '!ciaotest Ciao dalla demo');
    await pg.click('#imp-vedi');
    await pg.waitForSelector('#imp-applica');
    const esito = await pg.$eval('#imp-esito', (e) => e.innerText.replace(/\s+/g, ' '));
    chiedi(/Ho letto 1 comando\b/.test(esito) && /!ciaotest Ciao dalla demo/.test(esito) && !/discord/.test(esito), `l'anteprima e' quella del comando incollato («${esito.slice(0, 70)}»)`);
    await pg.click('#imp-applica');
    await pg.waitForTimeout(300);
    chiedi(/Nella demo non si salva niente\..*1 comando nuovo/.test(await toast(pg)), '«Importa» nella demo dice che non salva, e cosa entrerebbe');
    await pg.click('#imp-esempio');
    chiedi((await pg.inputValue('#imp-testo')).startsWith('{"commands"'), '«Carica un esempio» mette l\'esempio nel riquadro, dove si vede');

    // La ricerca.
    const cerca = async (q) => {
      await pg.evaluate(() => document.getElementById('cerca-lancia').click());
      await pg.fill('#cerca-input', q); await pg.waitForTimeout(150);
      const r = await pg.$$eval('.cerca-voce', (a) => a.slice(0, 3).map((x) => x.innerText.replace(/\s+/g, ' ')));
      await pg.keyboard.press('Escape');
      return r;
    };
    const imp = await cerca('importa');
    chiedi(imp.length && !imp.some((x) => /Import[oi]\b/.test(x)) && imp.some((x) => /altro bot|Porta qui/.test(x)), `«importa»: prima l'import, gli importi dopo (${imp.map((x) => x.slice(0, 24)).join(' | ')})`);
    const imp2 = await cerca('import');
    chiedi(/altro bot|Porta qui/.test(imp2[0] || ''), `«import»: il primo e' l'import (${(imp2[0] || '').slice(0, 30)})`);
    const mig = await cerca('migrazione');
    chiedi(/altro bot|Porta qui/.test(mig[0] || ''), '«migrazione» trova l\'import');
    await pg.context().close();

    // Overlay Studio sul computer.
    pg = await apri({ width: 1366, height: 900 }, 'it-IT', '/?demo=1&lang=it#alert');
    await pg.waitForSelector('#ovl-livelli .ovl-liv');
    const livelli = await pg.$$eval('#ovl-livelli .ovl-liv:not(.via)', (a) => a.map((b) => b.dataset.liv).sort());
    chiedi(livelli.join() === 'alert,chat,cont:morti', `la demo parte da una scena di tre elementi (${livelli.length}: ${livelli.slice(0, 5).join(', ')}…)`);
    chiedi(await pg.$$eval('#ovl-quale option', (o) => o.some((x) => x.textContent.trim() === 'Overlay principale')), 'la scena completa resta da scegliere');
    await pg.click('#ovl-livelli .ovl-liv[data-liv="cont:morti"]');
    const x0 = await pg.inputValue('#insp-x');
    await pg.fill('#insp-x', String(Number(x0) + 0.1)); await pg.waitForTimeout(150);
    const x1 = await pg.inputValue('#insp-x');
    await pg.click('#ovl-annulla'); await pg.waitForTimeout(150);
    const x2 = await pg.inputValue('#insp-x');
    chiedi(x0 === '50' && x1 === '50.1' && x2 === '50', `«Morti»: X ${x0} → ${x1} → Annulla → ${x2}`);
    await pg.context().close();

    // Sul telefono: la barra, «Altro», e lo Studio in verticale.
    pg = await apri({ width: 500, height: 900 });
    const barra = await pg.$$eval('#barra-giu .bg-voce', (a) => a.map((b) => b.innerText.trim()));
    chiedi(barra.join(' / ') === 'Stato / Comandi / Regia / Overlay / Altro', `a 500 px la barra e' Stato / Comandi / Regia / Overlay / Altro (${barra.join(' / ')})`);
    await pg.click('#barra-giu [data-scheda="alert"]');
    const accesa = await pg.waitForSelector('#barra-giu .bg-voce.on[data-scheda="alert"][aria-current="page"]', { timeout: 3000 }).then(() => true, () => false);
    chiedi(accesa && await pg.$$eval('#barra-giu [aria-current]', (a) => a.length === 1), 'la voce accesa si riconosce, anche a chi non la vede');
    await pg.click('#barra-giu [data-apri-menu]'); await pg.waitForTimeout(250);
    const aperto = await pg.evaluate(() => document.body.classList.contains('menu-aperto'));
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);
    chiedi(aperto && !(await pg.evaluate(() => document.body.classList.contains('menu-aperto'))), '«Altro» apre il menu, ed Esc lo chiude');
    chiedi(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'a 500 px niente scorre di lato');
    await pg.context().close();

    pg = await apri({ width: 390, height: 844 }, 'it-IT', '/?demo=1&lang=it#alert');
    await pg.waitForTimeout(300);
    const v = await pg.evaluate(() => ({ gira: !!document.querySelector('.gira-telefono')?.offsetParent, tela: document.getElementById('ovl-tela')?.getBoundingClientRect().width || 0, largo: document.documentElement.scrollWidth <= innerWidth }));
    chiedi(v.gira && v.tela > 200 && v.largo, `a 390 px in verticale: la spiegazione e la scena (${Math.round(v.tela)} px), niente scorre di lato`);
    await pg.context().close();

    const scritte = fuori.filter((x) => !x.startsWith('GET /api/lanci'));
    chiedi(!scritte.length, `nessuna scrittura e nessuna richiesta fuori dal sito (${scritte.slice(0, 3).join(', ')})`);
  } catch (e) {
    guai.push('il giro si e\' fermato: ' + String(e.message || e).split('\n')[0]);
  } finally {
    sito.chiudi();
  }
  return guai;
}

if (SELFTEST) {
  let buoni = 0;
  for (const r of ROTTURE) {
    const guai = await giro(r, () => {});
    const rosso = guai.length > 0 && !guai.includes('la rottura non trova piu\' il suo testo');
    console.log(`${rosso ? '✓' : '✗'} ${r[0]}${rosso ? '' : guai.length ? ' — ' + guai[0] : ' — resta verde'}`);
    if (rosso) buoni++;
  }
  await br.close();
  console.log(`\n${buoni}/${ROTTURE.length} rotture viste.`);
  process.exit(buoni === ROTTURE.length ? 0 : 1);
}

const guai = await giro(null, (ok, t) => console.log(`  ${ok ? '✓' : '✗'} ${t}`));
await br.close();
if (guai.length) { console.log(`\nIl primo minuto nella demo ha ${guai.length} guai:\n  - ${guai.join('\n  - ')}`); process.exit(1); }
console.log('\nIl primo minuto nella demo regge. ✓');
